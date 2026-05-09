import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'departments',
  module: 'Department',
  joins: 'LEFT JOIN organizations o ON departments.organization_id = o.id LEFT JOIN sites s ON departments.site_id = s.id',
  extraSelect: ', o.name as organization_name, s.name as site_name',
  searchCols: ['departments.name', 'departments.code', 'departments.head'],
  filterCols: ['status', 'organization_id', 'site_id'],
});
