import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'mbr',
  module: 'MBR',
  searchCols: ['mbr.mbr_number', 'mbr.period'],
  filterCols: ['status', 'organization_id'],
});
