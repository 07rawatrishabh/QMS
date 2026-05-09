import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'locations',
  module: 'Location',
  joins: 'LEFT JOIN sites s ON locations.site_id = s.id',
  extraSelect: ', s.name as site_name',
  searchCols: ['locations.name', 'locations.code'],
  filterCols: ['status', 'organization_id', 'site_id', 'type'],
});
