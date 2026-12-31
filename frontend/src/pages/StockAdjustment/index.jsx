import dayjs from 'dayjs';
import { Tag } from 'antd';

import CrudModule from '@/modules/CrudModule/CrudModule';
import DynamicForm from '@/forms/DynamicForm';

import useLanguage from '@/locale/useLanguage';
import { useDate } from '@/settings';
import { fields } from './config';

const adjustmentColumns = (translate, dateFormat) => [
  {
    title: translate('Product'),
    dataIndex: ['product', 'name'],
  },
  {
    title: translate('Warehouse'),
    dataIndex: ['warehouse', 'name'],
  },
  {
    title: translate('Adjustment Type'),
    dataIndex: 'adjustmentType',
    render: (type) => {
      const isIncrease = type === 'increase';

      return (
        <Tag color={isIncrease ? 'success' : 'error'}>
          {translate(isIncrease ? 'Increase' : 'Decrease')}
        </Tag>
      );
    },
  },
  {
    title: translate('Quantity'),
    dataIndex: 'quantity',
  },
  {
    title: translate('Reason'),
    dataIndex: 'reason',
  },
  {
    title: translate('Adjustment Date'),
    dataIndex: 'adjustmentDate',
    render: (date) => (date ? dayjs(date).format(dateFormat) : ''),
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

export default function StockAdjustment() {
  const translate = useLanguage();
  const { dateFormat } = useDate();
  const entity = 'stockadjustment';
  const searchConfig = {
    displayLabels: ['product.name', 'warehouse.name'],
    searchFields: 'product,warehouse',
  };
  const deleteModalLabels = ['_id'];

  const Labels = {
    PANEL_TITLE: translate('Stock Adjustment'),
    DATATABLE_TITLE: translate('Stock Adjustments List'),
    ADD_NEW_ENTITY: translate('Add Stock Adjustment'),
    ENTITY_NAME: translate('Stock Adjustment'),
  };
  const config = {
    entity,
    ...Labels,
    fields,
    dataTableColumns: adjustmentColumns(translate, dateFormat),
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
