import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'maintenance',
  module: 'Maintenance',
  joins: 'LEFT JOIN assets a ON maintenance.asset_id = a.id',
  extraSelect: ', a.name as asset_name, a.asset_code',
  searchCols: ['maintenance.maintenance_number', 'maintenance.title'],
  filterCols: ['status', 'type', 'organization_id', 'site_id', 'asset_id'],
});
