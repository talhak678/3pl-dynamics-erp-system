export const fields = {
  product: {
    type: 'async',
    label: 'Product',
    displayLabels: ['name'],
    dataIndex: ['product', 'name'],
    entity: 'product',
    required: true,
  },
  warehouse: {
    type: 'async',
    label: 'Warehouse',
    displayLabels: ['name'],
    dataIndex: ['warehouse', 'name'],
    entity: 'warehouse',
    required: true,
  },
  adjustmentType: {
    type: 'selectWithTranslation',
    label: 'Adjustment Type',
    defaultValue: 'increase',
    required: true,
    options: [
      { value: 'increase', label: 'Increase', color: 'green' },
      { value: 'decrease', label: 'Decrease', color: 'red' },
    ],
  },
  quantity: {
    type: 'number',
    label: 'Quantity',
    min: 1,
    required: true,
  },
  reason: {
    type: 'textarea',
    label: 'Reason',
  },
  adjustmentDate: {
    type: 'date',
    label: 'Adjustment Date',
  },
  enabled: {
    type: 'boolean',
    label: 'Enabled',
    defaultValue: true,
    required: true,
  },
};
