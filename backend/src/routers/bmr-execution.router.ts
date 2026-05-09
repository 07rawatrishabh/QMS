import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'bmr_execution',
  module: 'BMRExecution',
  joins: 'LEFT JOIN bmr_templates t ON bmr_execution.template_id = t.id',
  extraSelect: ', t.product_name, t.template_code',
  searchCols: ['bmr_execution.batch_number', 'bmr_execution.product_name'],
  filterCols: ['status', 'organization_id', 'template_id'],
});
