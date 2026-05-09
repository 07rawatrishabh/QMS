import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'curricula',
  module: 'Curriculum',
  searchCols: ['curricula.curriculum_code', 'curricula.title', 'curricula.target_role'],
  filterCols: ['status', 'organization_id'],
});
