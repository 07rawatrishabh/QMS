import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'roles',
  module: 'Role',
  searchCols: ['roles.name', 'roles.description'],
  filterCols: ['status'],
});
