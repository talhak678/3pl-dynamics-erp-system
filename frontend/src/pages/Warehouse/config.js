export const fields = {
  name: {
    type: 'string',
    label: 'Name',
    required: true,
  },
  code: {
    type: 'string',
    label: 'Code',
  },
  address: {
    type: 'textarea',
    label: 'Address',
  },
  enabled: {
    type: 'boolean',
    label: 'Enabled',
    defaultValue: true,
    required: true,
  },
};
