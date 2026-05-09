import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'bmr_templates',
  module: 'BMRTemplate',
  searchCols: ['bmr_templates.template_code', 'bmr_templates.product_name', 'bmr_templates.product_code'],
  filterCols: ['status', 'organization_id'],
});
