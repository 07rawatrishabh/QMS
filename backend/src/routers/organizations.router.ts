import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'organizations',
  module: 'Organization',
  searchCols: ['organizations.name', 'organizations.code'],
  filterCols: ['status'],
});
