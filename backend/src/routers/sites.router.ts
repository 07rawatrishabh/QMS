import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'sites',
  module: 'Site',
  joins: 'LEFT JOIN organizations o ON sites.organization_id = o.id',
  extraSelect: ', o.name as organization_name',
  searchCols: ['sites.name', 'sites.code', 'sites.city'],
  filterCols: ['status', 'organization_id'],
});
