import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'complaints',
  module: 'Complaint',
  searchCols: ['complaints.complaint_number', 'complaints.title', 'complaints.complainant_name', 'complaints.product', 'complaints.batch_number'],
  filterCols: ['status', 'severity', 'organization_id', 'site_id'],
});
