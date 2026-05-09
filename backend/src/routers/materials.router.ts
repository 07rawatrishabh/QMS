import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'materials',
  module: 'Material',
  joins: 'LEFT JOIN sites s ON materials.site_id = s.id',
  extraSelect: ', s.name as site_name',
  searchCols: ['materials.name', 'materials.material_code', 'materials.supplier'],
  filterCols: ['status', 'organization_id', 'site_id', 'type'],
});
