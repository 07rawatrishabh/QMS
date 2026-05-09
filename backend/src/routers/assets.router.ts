import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'assets',
  module: 'Asset',
  joins: 'LEFT JOIN sites s ON assets.site_id = s.id LEFT JOIN locations l ON assets.location_id = l.id',
  extraSelect: ', s.name as site_name, l.name as location_name',
  searchCols: ['assets.name', 'assets.asset_code', 'assets.manufacturer', 'assets.model'],
  filterCols: ['status', 'organization_id', 'site_id', 'type'],
});
