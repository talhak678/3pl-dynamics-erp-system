import dayjs from 'dayjs';
import { Tag } from 'antd';

import CrudModule from '@/modules/CrudModule/CrudModule';
import DynamicForm from '@/forms/DynamicForm';

import useLanguage from '@/locale/useLanguage';
import { useDate } from '@/settings';
import { fields } from './config';

const transferColumns = (translate, dateFormat) => [
  {
    title: translate('Product'),
    dataIndex: ['product', 'name'],
  },
  {
    title: translate('From Warehouse'),
    dataIndex: ['fromWarehouse', 'name'],
  },
  {
    title: translate('To Warehouse'),
    dataIndex: ['toWarehouse', 'name'],
  },
  {
    title: translate('Quantity'),
    dataIndex: 'quantity',
  },
  {
    title: translate('Transfer Date'),
    dataIndex: 'transferDate',
    render: (date) => (date ? dayjs(date).format(dateFormat) : ''),
  },
  {
    title: translate('Notes'),
    dataIndex: 'notes',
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

export default function StockTransfer() {
  const translate = useLanguage();
  const { dateFormat } = useDate();
  const entity = 'stocktransfer';
  const searchConfig = {
    displayLabels: ['product.name', 'fromWarehouse.name', 'toWarehouse.name'],
    searchFields: 'product,fromWarehouse,toWarehouse',
  };
  const deleteModalLabels = ['_id'];

  const Labels = {
    PANEL_TITLE: translate('Stock Transfer'),
    DATATABLE_TITLE: translate('Stock Transfers List'),
    ADD_NEW_ENTITY: translate('Add Stock Transfer'),
    ENTITY_NAME: translate('Stock Transfer'),
  };
  const config = {
    entity,
    ...Labels,
    fields,
    dataTableColumns: transferColumns(translate, dateFormat),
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
