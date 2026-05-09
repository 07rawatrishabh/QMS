import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'courses',
  module: 'Course',
  searchCols: ['courses.course_code', 'courses.title', 'courses.category'],
  filterCols: ['status', 'organization_id'],
});
