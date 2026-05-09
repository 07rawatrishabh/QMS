import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'incidents',
  module: 'Incident',
  searchCols: ['incidents.incident_number', 'incidents.title', 'incidents.location'],
  filterCols: ['status', 'type', 'severity', 'organization_id', 'site_id'],
});
