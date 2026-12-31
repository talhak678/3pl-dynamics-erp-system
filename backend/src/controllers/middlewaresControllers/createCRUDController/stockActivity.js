const mongoose = require('mongoose');
const { scopedFilter } = require('../../../middlewares/ownership');

const ACTIVITY_MODELS = new Set(['StockAdjustment', 'StockTransfer']);

class StockInventoryError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'StockInventoryError';
    this.statusCode = statusCode;
  }
}

const isStockActivity = (Model) => ACTIVITY_MODELS.has(Model.modelName);

const idOf = (value) => (value && value._id ? value._id : value);

const stockFilter = ({ product, warehouse }) => ({
  removed: false,
  product: idOf(product),
  warehouse: idOf(warehouse),
});

const stockMetadata = (activity) => ({
  createdBy: activity.createdBy,
  createdByUser: activity.createdByUser,
  isPublic: activity.isPublic,
});

const adjustStock = async (StockTracking, activity, product, warehouse, delta, session, message) => {
  const filter = stockFilter({ product, warehouse });

  if (delta < 0) {
    const result = await StockTracking.updateOne(
      { ...filter, quantity: { $gte: -delta } },
      { $inc: { quantity: delta }, $set: { updated: new Date() } },
      { session }
    ).exec();

    if (result.modifiedCount !== 1) {
      throw new StockInventoryError(message);
    }

    return;
  }

  await StockTracking.findOneAndUpdate(
    filter,
    {
      $inc: { quantity: delta },
      $set: { updated: new Date() },
      $setOnInsert: {
        product: idOf(product),
        warehouse: idOf(warehouse),
        removed: false,
        enabled: true,
        minQuantity: 0,
        created: new Date(),
        ...stockMetadata(activity),
      },
    },
    {
      session,
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
      autopopulate: false,
    }
  ).exec();
};

const applyAdjustment = async (StockTracking, adjustment, direction, session) => {
  const multiplier = adjustment.adjustmentType === 'increase' ? 1 : -1;
  const delta = multiplier * adjustment.quantity * direction;
  const message =
    adjustment.adjustmentType === 'increase'
      ? 'Insufficient stock to reverse the previous increase adjustment'
      : 'Insufficient stock in the selected warehouse';

  await adjustStock(
    StockTracking,
    adjustment,
    adjustment.product,
    adjustment.warehouse,
    delta,
    session,
    message
  );
};

const applyTransfer = async (StockTracking, transfer, direction, session) => {
  if (String(idOf(transfer.fromWarehouse)) === String(idOf(transfer.toWarehouse))) {
    throw new StockInventoryError('Source and destination warehouses must be different');
  }

  const sourceDelta = -transfer.quantity * direction;
  const destinationDelta = transfer.quantity * direction;
  const sourceMessage =
    direction === 1
      ? 'Insufficient stock in source warehouse'
      : 'Insufficient stock to reverse the previous transfer';
  const destinationMessage =
    'Insufficient stock in the destination warehouse to reverse the previous transfer';

  await adjustStock(
    StockTracking,
    transfer,
    transfer.product,
    transfer.fromWarehouse,
    sourceDelta,
    session,
    sourceMessage
  );
  await adjustStock(
    StockTracking,
    transfer,
    transfer.product,
    transfer.toWarehouse,
    destinationDelta,
    session,
    destinationMessage
  );
};

const applyEffect = async (Model, StockTracking, activity, direction, session) => {
  if (Model.modelName === 'StockAdjustment') {
    return applyAdjustment(StockTracking, activity, direction, session);
  }
  return applyTransfer(StockTracking, activity, direction, session);
};

const stockEffects = (Model, activity) => {
  const effects = new Map();
  const addEffect = (warehouse, quantity) => {
    const product = idOf(activity.product);
    const warehouseId = idOf(warehouse);
    const key = `${String(product)}:${String(warehouseId)}`;
    const current = effects.get(key);
    effects.set(key, {
      product,
      warehouse: warehouseId,
      quantity: (current ? current.quantity : 0) + quantity,
    });
  };

  if (Model.modelName === 'StockAdjustment') {
    const multiplier = activity.adjustmentType === 'increase' ? 1 : -1;
    addEffect(activity.warehouse, multiplier * activity.quantity);
    return effects;
  }

  if (String(idOf(activity.fromWarehouse)) === String(idOf(activity.toWarehouse))) {
    throw new StockInventoryError('Source and destination warehouses must be different');
  }

  addEffect(activity.fromWarehouse, -activity.quantity);
  addEffect(activity.toWarehouse, activity.quantity);
  return effects;
};

const applyUpdatedEffect = async (Model, StockTracking, previous, updated, session) => {
  const previousEffects = stockEffects(Model, previous);
  const updatedEffects = stockEffects(Model, updated);
  const effectKeys = new Set([...previousEffects.keys(), ...updatedEffects.keys()]);

  for (const key of effectKeys) {
    const previousEffect = previousEffects.get(key);
    const updatedEffect = updatedEffects.get(key);
    const quantity = (updatedEffect ? updatedEffect.quantity : 0) -
      (previousEffect ? previousEffect.quantity : 0);

    if (quantity === 0) continue;

    const effect = updatedEffect || previousEffect;
    const message =
      Model.modelName === 'StockAdjustment'
        ? 'Insufficient stock in the selected warehouse to apply the adjustment changes'
        : 'Insufficient stock in an affected warehouse to apply the transfer changes';
    await adjustStock(
      StockTracking,
      updated,
      effect.product,
      effect.warehouse,
      quantity,
      session,
      message
    );
  }
};

const inTransaction = async (callback) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await callback(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

const createStockActivity = async (Model, StockTracking, data) =>
  inTransaction(async (session) => {
    const activity = new Model(data);
    await activity.save({ session });
    await applyEffect(Model, StockTracking, activity, 1, session);
    return activity;
  });

const updateStockActivity = async (Model, StockTracking, req, data) =>
  inTransaction(async (session) => {
    const activity = await Model.findOne({
      _id: req.params.id,
      removed: false,
      ...scopedFilter(Model, req),
    })
      .setOptions({ autopopulate: false })
      .session(session)
      .exec();

    if (!activity) {
      throw new StockInventoryError('No document found', 404);
    }

    const previous = activity.toObject({ depopulate: true });
    activity.set(data);
    await activity.validate();
    await applyUpdatedEffect(Model, StockTracking, previous, activity, session);
    await activity.save({ session });
    return activity;
  });

const removeStockActivity = async (Model, StockTracking, req) =>
  inTransaction(async (session) => {
    const activity = await Model.findOne({
      _id: req.params.id,
      removed: false,
      ...scopedFilter(Model, req),
    })
      .setOptions({ autopopulate: false })
      .session(session)
      .exec();

    if (!activity) {
      throw new StockInventoryError('No document found', 404);
    }

    await applyEffect(Model, StockTracking, activity, -1, session);
    activity.removed = true;
    activity.updated = new Date();
    await activity.save({ session });
    return activity;
  });

module.exports = {
  StockInventoryError,
  isStockActivity,
  createStockActivity,
  updateStockActivity,
  removeStockActivity,
};
