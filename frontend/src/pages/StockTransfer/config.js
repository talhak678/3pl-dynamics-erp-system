export const fields = {
  product: {
    type: 'async',
    label: 'Product',
    displayLabels: ['name'],
    dataIndex: ['product', 'name'],
    entity: 'product',
    required: true,
  },
  fromWarehouse: {
    type: 'async',
    label: 'From Warehouse',
    displayLabels: ['name'],
    dataIndex: ['fromWarehouse', 'name'],
    entity: 'warehouse',
    required: true,
  },
  toWarehouse: {
    type: 'async',
    label: 'To Warehouse',
    displayLabels: ['name'],
    dataIndex: ['toWarehouse', 'name'],
    entity: 'warehouse',
    required: true,
  },
  quantity: {
    type: 'number',
    label: 'Quantity',
    min: 1,
    required: true,
  },
  transferDate: {
    type: 'date',
    label: 'Transfer Date',
  },
  notes: {
    type: 'string',
    label: 'Notes',
  },
  enabled: {
    type: 'boolean',
    label: 'Enabled',
    defaultValue: true,
    required: true,
  },
};
