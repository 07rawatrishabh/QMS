import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'approval_chains',
  module: 'ApprovalChain',
  searchCols: ['approval_chains.name', 'approval_chains.module'],
  filterCols: ['status', 'module', 'organization_id'],
});
