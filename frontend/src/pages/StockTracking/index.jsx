import { Tag } from 'antd';

import CrudModule from '@/modules/CrudModule/CrudModule';
import DynamicForm from '@/forms/DynamicForm';

import useLanguage from '@/locale/useLanguage';
import { fields } from './config';

const stockColumns = (translate) => [
  {
    title: translate('Product'),
    dataIndex: ['product', 'name'],
  },
  {
    title: translate('Warehouse'),
    dataIndex: ['warehouse', 'name'],
  },
  {
    title: translate('Quantity'),
    dataIndex: 'quantity',
  },
  {
    title: translate('Min Quantity'),
    dataIndex: 'minQuantity',
  },
  {
    title: translate('Stock Status'),
    key: 'stockStatus',
    render: (_, record) => {
      const isLowStock = record.quantity <= (record.minQuantity ?? 0);

      return (
        <Tag color={isLowStock ? 'error' : 'success'}>
          {translate(isLowStock ? 'Low Stock' : 'In Stock')}
        </Tag>
      );
    },
  },
  {
    title: translate('Enabled'),
    dataIndex: 'enabled',
    render: (enabled) => (
      <Tag color={enabled ? 'success' : 'default'}>
        {translate(enabled ? 'Enabled' : 'Disabled')}
      </Tag>
    ),
  },
];

export default function StockTracking() {
  const translate = useLanguage();
  const entity = 'stocktracking';
  const searchConfig = {
    displayLabels: ['product.name', 'warehouse.name'],
    searchFields: 'product,warehouse',
  };
  const deleteModalLabels = ['_id'];

  const Labels = {
    PANEL_TITLE: translate('Stock Tracking'),
    DATATABLE_TITLE: translate('Stock Tracking List'),
    ADD_NEW_ENTITY: translate('Add Stock Tracking'),
    ENTITY_NAME: translate('Stock Tracking'),
  };
  const config = {
    entity,
    ...Labels,
    fields,
    dataTableColumns: stockColumns(translate),
    searchConfig,
    deleteModalLabels,
  };

  return (
    <CrudModule
      createForm={<DynamicForm fields={fields} />}
      updateForm={<DynamicForm fields={fields} isUpdateForm />}
      config={config}
    />
  );
}
