import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'changes',
  module: 'Change',
  searchCols: ['changes.change_number', 'changes.title', 'changes.reason'],
  filterCols: ['status', 'type', 'organization_id', 'site_id'],
});
