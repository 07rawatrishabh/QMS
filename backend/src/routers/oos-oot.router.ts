import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'oos_oot',
  module: 'OOS/OOT',
  joins: 'LEFT JOIN materials m ON oos_oot.material_id = m.id',
  extraSelect: ', m.material_code',
  searchCols: ['oos_oot.oos_number', 'oos_oot.material_name', 'oos_oot.batch_number', 'oos_oot.test_parameter'],
  filterCols: ['status', 'type', 'organization_id', 'site_id'],
});
