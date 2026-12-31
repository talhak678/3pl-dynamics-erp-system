import CrudModule from '@/modules/CrudModule/CrudModule';
import DynamicForm from '@/forms/DynamicForm';
import { fields } from './config';

import useLanguage from '@/locale/useLanguage';

export default function Warehouse() {
  const translate = useLanguage();
  const entity = 'warehouse';
  const searchConfig = {
    displayLabels: ['name', 'code'],
    searchFields: 'name,code',
  };
  const deleteModalLabels = ['name'];

  const Labels = {
    PANEL_TITLE: translate('Warehouse'),
    DATATABLE_TITLE: translate('Warehouse List'),
    ADD_NEW_ENTITY: translate('Add New Warehouse'),
    ENTITY_NAME: translate('Warehouse'),
  };
  const configPage = {
    entity,
    ...Labels,
  };
  const config = {
    ...configPage,
    fields,
    searchConfig,
    deleteModalLabels,
  };
  return (
    <CrudModule
      createForm={<DynamicForm fields={fields} />}
      updateForm={<DynamicForm fields={fields} />}
      config={config}
    />
  );
}
