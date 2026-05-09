import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'capas',
  module: 'CAPA',
  searchCols: ['capas.capa_number', 'capas.description', 'capas.root_cause'],
  filterCols: ['status', 'priority', 'organization_id', 'site_id'],
});
