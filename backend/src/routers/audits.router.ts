import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'audits',
  module: 'Audit',
  joins: 'LEFT JOIN departments d ON audits.department_id = d.id',
  extraSelect: ', d.name as department_name',
  searchCols: ['audits.audit_number', 'audits.title', 'audits.lead_auditor_name'],
  filterCols: ['status', 'type', 'organization_id', 'site_id', 'department_id'],
});
