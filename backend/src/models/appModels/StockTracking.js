const mongoose = require('mongoose');

const stockTrackingSchema = new mongoose.Schema({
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
  warehouse: {
    type: mongoose.Schema.ObjectId,
    ref: 'Warehouse',
    required: true,
    autopopulate: true,
  },
  quantity: {
    type: Number,
    default: 0,
    min: 0,
    required: true,
  },
  minQuantity: {
    type: Number,
    default: 0,
    min: 0,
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

stockTrackingSchema.plugin(require('mongoose-autopopulate'));

// MongoDB partial indexes do not support $ne; false indexes active documents
// while allowing a soft-deleted pair to be recreated.
stockTrackingSchema.index(
  { product: 1, warehouse: 1 },
  { unique: true, partialFilterExpression: { removed: false } }
);

module.exports = mongoose.model('StockTracking', stockTrackingSchema);
