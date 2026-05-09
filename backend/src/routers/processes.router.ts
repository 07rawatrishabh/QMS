import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'processes',
  module: 'Process',
  joins: 'LEFT JOIN sites s ON processes.site_id = s.id',
  extraSelect: ', s.name as site_name',
  searchCols: ['processes.name', 'processes.process_code'],
  filterCols: ['status', 'organization_id', 'site_id'],
});
