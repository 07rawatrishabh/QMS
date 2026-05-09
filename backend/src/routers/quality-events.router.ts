import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'quality_events',
  module: 'QualityEvent',
  searchCols: ['quality_events.event_number', 'quality_events.title'],
  filterCols: ['status', 'type', 'severity', 'organization_id', 'site_id'],
});
