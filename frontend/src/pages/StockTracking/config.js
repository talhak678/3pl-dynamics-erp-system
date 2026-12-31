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
  quantity: {
    type: 'number',
    label: 'Quantity',
    min: 0,
    required: true,
  },
  minQuantity: {
    type: 'number',
    label: 'Min Quantity',
    min: 0,
  },
  enabled: {
    type: 'boolean',
    label: 'Enabled',
    defaultValue: true,
    required: true,
  },
};
