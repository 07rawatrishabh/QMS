import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'bpr_templates',
  module: 'BPRTemplate',
  searchCols: ['bpr_templates.template_code', 'bpr_templates.product_name'],
  filterCols: ['status', 'organization_id'],
});
