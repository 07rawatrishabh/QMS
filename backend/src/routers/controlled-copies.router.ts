import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'controlled_copies',
  module: 'ControlledCopy',
  joins: 'LEFT JOIN sops s ON controlled_copies.sop_id = s.id',
  extraSelect: ', s.sop_number, s.title as sop_title',
  searchCols: ['controlled_copies.copy_number', 'controlled_copies.holder_name'],
  filterCols: ['status', 'organization_id', 'sop_id'],
});
