import { crudRouter } from './crud.factory';
export default crudRouter({
  table: 'email_sms_templates',
  module: 'EmailSMS',
  searchCols: ['email_sms_templates.name', 'email_sms_templates.event', 'email_sms_templates.subject'],
  filterCols: ['status', 'type', 'organization_id'],
});
