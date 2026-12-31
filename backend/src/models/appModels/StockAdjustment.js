const mongoose = require('mongoose');

const stockAdjustmentSchema = new mongoose.Schema({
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
  adjustmentType: {
    type: String,
    enum: ['increase', 'decrease'],
    required: true,
    default: 'increase',
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  reason: {
    type: String,
    trim: true,
    default: '',
  },
  adjustmentDate: {
    type: Date,
    default: Date.now,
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

stockAdjustmentSchema.plugin(require('mongoose-autopopulate'));

module.exports = mongoose.model('StockAdjustment', stockAdjustmentSchema);
