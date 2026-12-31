const mongoose = require('mongoose');

const stockTransferSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  enabled: {
    type: Boolean,
    default: true,
  },

  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'Admin',
  },
  createdByUser: {
    type: mongoose.Schema.ObjectId,
    ref: 'Admin',
  },

  product: {
    type: mongoose.Schema.ObjectId,
    ref: 'Product',
    required: true,
    autopopulate: true,
  },
  fromWarehouse: {
    type: mongoose.Schema.ObjectId,
    ref: 'Warehouse',
    required: true,
    autopopulate: true,
  },
  toWarehouse: {
    type: mongoose.Schema.ObjectId,
    ref: 'Warehouse',
    required: true,
    autopopulate: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  transferDate: {
    type: Date,
    default: Date.now,
  },
  notes: {
    type: String,
    trim: true,
    default: '',
  },

  created: {
    type: Date,
    default: Date.now,
  },
  updated: {
    type: Date,
    default: Date.now,
  },
  isPublic: {
    type: Boolean,
    default: true,
  },
});

stockTransferSchema.plugin(require('mongoose-autopopulate'));

const idString = (value) => String(value && value._id ? value._id : value);
const warehousesMatch = (fromWarehouse, toWarehouse) =>
  Boolean(fromWarehouse && toWarehouse) && idString(fromWarehouse) === idString(toWarehouse);

const addWarehouseValidationError = (error, toWarehouse) => {
  error.addError(
    'toWarehouse',
    new mongoose.Error.ValidatorError({
      message: 'Source and destination warehouses must be different',
      path: 'toWarehouse',
      value: toWarehouse,
    })
  );
};

stockTransferSchema.pre('validate', function validateWarehouses() {
  if (warehousesMatch(this.fromWarehouse, this.toWarehouse)) {
    this.invalidate(
      'toWarehouse',
      'Source and destination warehouses must be different',
      this.toWarehouse
    );
  }
});

stockTransferSchema.pre('findOneAndUpdate', async function validateUpdatedWarehouses() {
  const update = this.getUpdate() || {};
  const values = { ...update, ...(update.$set || {}) };
  const hasFromWarehouse = values.fromWarehouse !== undefined;
  const hasToWarehouse = values.toWarehouse !== undefined;

  if (!hasFromWarehouse && !hasToWarehouse) return;

  const current = await this.model
    .findOne(this.getQuery())
    .select('fromWarehouse toWarehouse')
    .setOptions({ autopopulate: false })
    .lean()
    .exec();

  if (!current) return;

  const fromWarehouse = hasFromWarehouse ? values.fromWarehouse : current.fromWarehouse;
  const toWarehouse = hasToWarehouse ? values.toWarehouse : current.toWarehouse;

  if (warehousesMatch(fromWarehouse, toWarehouse)) {
    const error = new mongoose.Error.ValidationError();
    addWarehouseValidationError(error, toWarehouse);
    throw error;
  }
});

module.exports = mongoose.model('StockTransfer', stockTransferSchema);
