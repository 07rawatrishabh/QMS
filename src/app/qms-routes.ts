import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth-guard.service';
import { ModulePageComponent } from './company/module-pages/module-page.component';
import { QmsDashboardComponent } from './company/qms-dashboard/qms-dashboard.component';
import { LocationListComponent } from './company/locations/location-list/location-list.component';
import { LocationFormComponent } from './company/locations/location-form/location-form.component';
import { ProcessListComponent } from './company/processes/process-list/process-list.component';
import { ProcessFormComponent } from './company/processes/process-form/process-form.component';
import { AssetListComponent } from './company/assets/asset-list/asset-list.component';
import { AssetFormComponent } from './company/assets/asset-form/asset-form.component';
import { MaterialListComponent } from './company/materials/material-list/material-list.component';
import { MaterialFormComponent } from './company/materials/material-form/material-form.component';
import { ChangeListComponent } from './company/changes/change-list/change-list.component';
import { ChangeFormComponent } from './company/changes/change-form/change-form.component';
import { ChangeDetailComponent } from './company/changes/change-detail/change-detail.component';
import { DeviationListComponent } from './company/deviations/deviation-list/deviation-list.component';
import { DeviationFormComponent } from './company/deviations/deviation-form/deviation-form.component';
import { DeviationDetailComponent } from './company/deviations/deviation-detail/deviation-detail.component';
import { CapaListComponent } from './company/capas/capa-list/capa-list.component';
import { CapaFormComponent } from './company/capas/capa-form/capa-form.component';
import { CapaDetailComponent } from './company/capas/capa-detail/capa-detail.component';
import { TrainingListComponent } from './company/trainings/training-list/training-list.component';
import { TrainingFormComponent } from './company/trainings/training-form/training-form.component';
import { TrainingRecordListComponent } from './company/trainings/training-record-list/training-record-list.component';
import { TrainingRecordFormComponent } from './company/trainings/training-record-form/training-record-form.component';
import { AssessmentListComponent } from './company/trainings/assessment-list/assessment-list.component';
import { AssessmentFormComponent } from './company/trainings/assessment-form/assessment-form.component';
import { RiskListComponent } from './company/risks/risk-list/risk-list.component';
import { RiskFormComponent } from './company/risks/risk-form/risk-form.component';
import { RiskAssessmentListComponent } from './company/risk-assessment/risk-assessment-list/risk-assessment-list.component';
import { RiskAssessmentFormComponent } from './company/risk-assessment/risk-assessment-form/risk-assessment-form.component';
import { RiskAssessmentDetailComponent } from './company/risk-assessment/risk-assessment-detail/risk-assessment-detail.component';
import { AuditListComponent } from './company/audits/audit-list/audit-list.component';
import { AuditFormComponent } from './company/audits/audit-form/audit-form.component';
import { ComplaintListComponent } from './company/complaints/complaint-list/complaint-list.component';
import { ComplaintFormComponent } from './company/complaints/complaint-form/complaint-form.component';
import { ComplaintDetailComponent } from './company/complaints/complaint-detail/complaint-detail.component';
import { QualityEventListComponent } from './company/quality-events/quality-event-list/quality-event-list.component';
import { QualityEventFormComponent } from './company/quality-events/quality-event-form/quality-event-form.component';
import { MaintenanceListComponent } from './company/maintenance/maintenance-list/maintenance-list.component';
import { MaintenanceFormComponent } from './company/maintenance/maintenance-form/maintenance-form.component';
import { MaintenanceDetailComponent } from './company/maintenance/maintenance-detail/maintenance-detail.component';
import { CourseListComponent } from './company/courses/course-list/course-list.component';
import { CourseFormComponent } from './company/courses/course-form/course-form.component';
import { CurriculaListComponent } from './company/curricula/curricula-list/curricula-list.component';
import { CurriculumFormComponent } from './company/curricula/curriculum-form/curriculum-form.component';
import { OrgListComponent } from './company/organizations/org-list/org-list.component';
import { OrgFormComponent } from './company/organizations/org-form/org-form.component';
import { SiteListComponent } from './company/sites/site-list/site-list.component';
import { SiteFormComponent } from './company/sites/site-form/site-form.component';
import { DepartmentListComponent } from './company/departments/department-list/department-list.component';
import { DepartmentFormComponent } from './company/departments/department-form/department-form.component';
import { UserListComponent } from './company/users/user-list/user-list.component';
import { UserFormComponent } from './company/users/user-form/user-form.component';
import { RoleListComponent } from './company/roles/role-list/role-list.component';
import { RoleFormComponent } from './company/roles/role-form/role-form.component';
import { AccessControlComponent } from './company/access-control/access-control.component';
import { AuditTrailComponent } from './company/audit-trail/audit-trail.component';
import { OosOotListComponent } from './company/oos-oot/oos-oot-list/oos-oot-list.component';
import { OosOotFormComponent } from './company/oos-oot/oos-oot-form/oos-oot-form.component';
import { OosOotDetailComponent } from './company/oos-oot/oos-oot-detail/oos-oot-detail.component';
import { ApprovalChainListComponent } from './company/approval-chains/approval-chain-list/approval-chain-list.component';
import { ApprovalChainFormComponent } from './company/approval-chains/approval-chain-form/approval-chain-form.component';
import { SopListComponent } from './company/sops/sop-list/sop-list.component';
import { SopFormComponent } from './company/sops/sop-form/sop-form.component';
import { SopHistoryComponent } from './company/sops/sop-history/sop-history.component';
import { BmrTemplateListComponent } from './company/bmr-templates/bmr-template-list/bmr-template-list.component';
import { BmrTemplateFormComponent } from './company/bmr-templates/bmr-template-form/bmr-template-form.component';
import { BmrTemplateDetailComponent } from './company/bmr-templates/bmr-template-detail/bmr-template-detail.component';
import { MbrListComponent } from './company/mbr/mbr-list/mbr-list.component';
import { MbrFormComponent } from './company/mbr/mbr-form/mbr-form.component';
import { MbrDetailComponent } from './company/mbr/mbr-detail/mbr-detail.component';
import { BmrExecListComponent } from './company/bmr-execution/bmr-list/bmr-list.component';
import { BmrCreateComponent } from './company/bmr-execution/bmr-create/bmr-create.component';
import { BmrExecutionComponent } from './company/bmr-execution/bmr-execution/bmr-execution.component';
import { BprTemplateListComponent } from './company/bpr-templates/bpr-template-list/bpr-template-list.component';
import { BprTemplateFormComponent } from './company/bpr-templates/bpr-template-form/bpr-template-form.component';
import { SopDetailComponent } from './company/sops/sop-detail/sop-detail.component';
import { EmailSmsFormComponent } from './company/email-sms/email-sms-form/email-sms-form.component';
import { EmailSmsListComponent } from './company/email-sms/email-sms-list/email-sms-list.component';
import { IncidentDetailComponent } from './company/incident-management/incident-management/incident-detail/incident-detail.component';
import { IncidentFormComponent } from './company/incident-management/incident-management/incident-form/incident-form.component';
import { ScadaPlcMesDashboardComponent } from './company/scada-plc-mes-dashboard/scada-plc-mes-dashboard.component';

const scaffoldRoute = (
  path: string,
  title: string,
  service: string,
  description: string,
  quickLinks: Array<{ label: string; route: string; icon: string }> = [],
  highlights: string[] = []
) => ({
  path,
  component: ModulePageComponent,
  data: {
    title,
    service,
    description,
    quickLinks: quickLinks.map((link) => ({
      ...link,
      route: link.route.startsWith('/qms') ? link.route : `/qms${link.route}`,
    })),
    highlights,
  },
});

const scaffoldRoutes: Routes = [
  scaffoldRoute('purchase', 'Purchase', 'Transaction Service', 'Capture purchase requests, approvals, and supplier order execution.', [], ['Purchase initiation', 'Supplier ordering', 'Receipt handoff']),
  scaffoldRoute('grn', 'GRN', 'Transaction Service', 'Record goods receipt and inward verification before inventory release.', [], ['Goods receipt note', 'Inbound quality checks', 'Material availability']),
  scaffoldRoute('dispensing', 'Dispensing', 'Transaction Service', 'Control weighed and issued materials for manufacturing execution.', [], ['Material issue control', 'Weighment traceability', 'Operator accountability']),
  scaffoldRoute(
    'batch-manufacturing',
    'Batch Manufacturing',
    'Transaction Service',
    'Execute and record manufacturing batches with guided production steps and traceability.',
    [
      { label: 'Materials', route: '/materials', icon: 'science' },
      { label: 'Processes', route: '/processes', icon: 'account_tree' },
    ],
    ['Execution steps', 'Yield recording', 'Batch genealogy']
  ),
  scaffoldRoute('packing', 'Packing', 'Transaction Service', 'Manage packing operations, line clearance, and finished goods packaging records.', [], ['Packaging instructions', 'Packing verification', 'Line clearance']),
  scaffoldRoute('transfers', 'Transfers', 'Transaction Service', 'Track inter-location and inter-stage material movements with approval control.', [], ['Store transfers', 'Plant transfers', 'Traceable handover']),
  scaffoldRoute('release', 'Release', 'Transaction Service', 'Support batch disposition and market release decisions after quality review.', [], ['Quality disposition', 'Release decision', 'Hold/release workflow']),
  scaffoldRoute('dispatch', 'Dispatch', 'Transaction Service', 'Manage final dispatch, shipment readiness, and outbound traceability.', [], ['Shipment confirmation', 'Distribution records', 'Outbound accountability']),
  scaffoldRoute(
    'recall',
    'Recall',
    'QMS Service',
    'Coordinate product recall execution, communication, and traceable closure.',
    [
      { label: 'Complaints', route: '/complaints', icon: 'report_problem' },
      { label: 'Audits', route: '/audits', icon: 'checklist' },
    ],
    ['Recall classification', 'Distribution traceability', 'Customer communication']
  ),
  scaffoldRoute(
    'e-sign',
    'E-Sign',
    'Compliance Service',
    'Introduce electronic signatures for critical review, approval, and release decisions.',
    [
      { label: 'CAPAs', route: '/capas', icon: 'healing' },
      { label: 'Changes', route: '/changes', icon: 'change_circle' },
    ],
    ['Step-up confirmation', 'Signer identity', 'Reason for signature']
  ),
  scaffoldRoute('session-control', 'Session Control', 'Compliance Service', 'Apply idle timeout, re-authentication, and concurrent session controls.', [], ['Session timeout', 'Forced logout', 'Re-authentication']),
  scaffoldRoute(
    'record-lock-finalization',
    'Record Lock/Finalization',
    'Compliance Service',
    'Finalize records after approval and prevent uncontrolled post-approval editing.',
    [
      { label: 'Materials', route: '/materials', icon: 'science' },
      { label: 'Assets', route: '/assets', icon: 'precision_manufacturing' },
    ],
    ['Finalized records', 'Edit lock enforcement', 'Controlled revisioning']
  ),
  scaffoldRoute('retention', 'Retention', 'Compliance Service', 'Define retention policies and retention clocks for regulated records.', [], ['Retention schedule', 'Retention triggers', 'Regulatory policy mapping']),
  scaffoldRoute(
    'archival',
    'Archival',
    'Compliance Service',
    'Move inactive records into governed archival storage with retrieval controls.',
    [
      { label: 'Audits', route: '/audits', icon: 'inventory' },
    ],
    ['Archive workflow', 'Controlled retrieval', 'Long-term preservation']
  ),
  scaffoldRoute(
    'validation-state',
    'Validation State',
    'Compliance Service',
    'Track validated versus draft system behavior and module readiness for regulated release.',
    [
      { label: 'Trainings', route: '/trainings', icon: 'school' },
      { label: 'Audits', route: '/audits', icon: 'checklist' },
    ],
    ['Module qualification', 'Validation evidence', 'Release readiness']
  ),
  scaffoldRoute(
    'plant-specific-routing',
    'Plant-Specific Routing',
    'Workflow/Rules Service',
    'Allow workflows and execution paths to vary based on plant, site, or operating unit.',
    [
      { label: 'Sites', route: '/sites', icon: 'apartment' },
      { label: 'Departments', route: '/departments', icon: 'domain' },
      { label: 'Changes', route: '/changes', icon: 'change_circle' },
      { label: 'Deviations', route: '/deviations', icon: 'warning' },
    ],
    ['Site-aware workflow', 'Routing variation', 'Plant-specific ownership']
  ),
  scaffoldRoute('approval-chains', 'Approval Chains', 'Workflow/Rules Service', 'Define multi-step approval sequencing by record type and business rule.', [], ['Parallel approvals', 'Escalation stages', 'Approver hierarchy']),
  scaffoldRoute('conditional-tasks', 'Conditional Tasks', 'Workflow/Rules Service', 'Trigger additional tasks only when defined data or status conditions are met.', [], ['Rule-based task generation', 'Optional stage activation', 'Dynamic workflow branching']),
  scaffoldRoute('exception-triggers', 'Exception Triggers', 'Workflow/Rules Service', 'Fire predefined responses when exception thresholds or workflow failures occur.', [], ['Threshold alerts', 'Exception escalation', 'Triggered investigations']),
  scaffoldRoute('segregation-rules', 'Segregation Rules', 'Workflow/Rules Service', 'Enforce separation of duties across initiation, review, approval, and release actions.', [], ['Maker-checker controls', 'Restricted dual responsibility', 'Conflict prevention']),
  scaffoldRoute(
    'specifications',
    'Specifications',
    'Document Service',
    'Control material, product, and process specifications with revision and approval oversight.',
    [
      { label: 'Materials', route: '/materials', icon: 'science' },
    ],
    ['Specification issue', 'Controlled revision', 'Approval visibility']
  ),
  scaffoldRoute(
    'bmr-bpr-templates',
    'BMR/BPR Templates',
    'Document Service',
    'Prepare batch manufacturing and batch packing record templates for execution control.',
    [
      { label: 'Processes', route: '/processes', icon: 'account_tree' },
    ],
    ['BMR templates', 'BPR templates', 'Execution-ready production records']
  ),
  scaffoldRoute(
    'controlled-copies',
    'Controlled Copies',
    'Document Service',
    'Track document issue points and controlled copy circulation.',
    [],
    ['Controlled distribution', 'Issue location tracking', 'Copy accountability']
  ),
  scaffoldRoute(
    'print-issue-logs',
    'Print/Issue Logs',
    'Document Service',
    'Maintain issuance history for printed documents and controlled record copies.',
    [],
    ['Printed issue history', 'Copy logbook', 'Traceable distribution']
  ),
  scaffoldRoute('scada-plc-mes', 'SCADA / PLC / MES', 'Integration Service', 'Exchange manufacturing execution and machine-state data with production systems.', [], ['Machine integration', 'Execution sync', 'Equipment data capture']),
  scaffoldRoute('lims', 'LIMS', 'Integration Service', 'Integrate laboratory workflows and quality results with LIMS platforms.', [], ['Lab results sync', 'Sample status exchange', 'Release readiness inputs']),
  scaffoldRoute('wms', 'WMS', 'Integration Service', 'Integrate warehouse activity, storage state, and dispatch readiness with WMS platforms.', [], ['Inventory sync', 'Location movement', 'Dispatch readiness']),
  scaffoldRoute('serialization', 'Serialization', 'Integration Service', 'Connect serialization repositories and outbound product identity workflows.', [], ['Code assignment', 'Serialization traceability', 'Aggregation events']),
  scaffoldRoute('printer-vision-systems', 'Printer/Vision Systems', 'Integration Service', 'Connect print inspection and vision verification systems into controlled manufacturing flows.', [], ['Print verification', 'Label inspection', 'Vision system events']),
  scaffoldRoute('sap-finance', 'SAP/Finance', 'Integration Service', 'Synchronize operational and quality data with ERP and finance platforms.', [], ['ERP integration', 'Material sync', 'Business transaction alignment']),
  scaffoldRoute('email-sms', 'Email/SMS', 'Integration Service', 'Support automated notifications, escalations, and external communication channels.', [], ['Event alerts', 'Escalation notifications', 'Reminder delivery']),
  scaffoldRoute('regulatory-exports', 'Regulatory Exports', 'Integration Service', 'Prepare structured exports for regulatory reporting and inspection support.', [], ['Regulated report export', 'Inspection support extracts', 'Submission-ready outputs']),
];

export const qmsRoutes: Routes = [
  {
    path: 'qms',
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: QmsDashboardComponent },
      { path: 'plant-master', redirectTo: 'sites', pathMatch: 'full' },
      { path: 'location-master', redirectTo: 'sites', pathMatch: 'full' },
      { path: 'user-role-master', redirectTo: 'users', pathMatch: 'full' },
      { path: 'template-master', redirectTo: 'bmr-templates', pathMatch: 'full' },
      { path: 'locations', component: LocationListComponent },
      { path: 'locations/new', component: LocationFormComponent },
      { path: 'locations/:id', component: LocationFormComponent },
      { path: 'processes', component: ProcessListComponent },
      { path: 'processes/new', component: ProcessFormComponent },
      { path: 'processes/:id', component: ProcessFormComponent },
      { path: 'assets', component: AssetListComponent },
      { path: 'assets/new', component: AssetFormComponent },
      { path: 'assets/:id', component: AssetFormComponent },
      { path: 'materials', component: MaterialListComponent },
      { path: 'materials/new', component: MaterialFormComponent },
      { path: 'materials/:id', component: MaterialFormComponent },
      { path: 'changes', component: ChangeListComponent },
      { path: 'changes/new', component: ChangeFormComponent },
      { path: 'changes/:id/edit', component: ChangeFormComponent },
      { path: 'changes/:id', component: ChangeDetailComponent },
      { path: 'deviations', component: DeviationListComponent },
      { path: 'deviations/new', component: DeviationFormComponent },
      { path: 'deviations/:id/edit', component: DeviationFormComponent },
      { path: 'deviations/:id', component: DeviationDetailComponent },
      { path: 'capas', component: CapaListComponent },
      { path: 'capas/new', component: CapaFormComponent },
      { path: 'capas/:id/edit', component: CapaFormComponent },
      { path: 'capas/:id', component: CapaDetailComponent },
      { path: 'trainings', component: TrainingListComponent },
      { path: 'trainings/new', component: TrainingFormComponent },
      { path: 'trainings/:id', component: TrainingFormComponent },
      { path: 'training-records', component: TrainingRecordListComponent },
      { path: 'training-records/new', component: TrainingRecordFormComponent },
      { path: 'training-records/:id', component: TrainingRecordFormComponent },
      { path: 'assessments', component: AssessmentListComponent },
      { path: 'assessments/new', component: AssessmentFormComponent },
      { path: 'assessments/:id', component: AssessmentFormComponent },
      { path: 'risk-assessments', component: RiskAssessmentListComponent },
      { path: 'risk-assessments/new', component: RiskAssessmentFormComponent },
      { path: 'risk-assessments/:id/edit', component: RiskAssessmentFormComponent },
      { path: 'risk-assessments/:id', component: RiskAssessmentDetailComponent },
      { path: 'risks', component: RiskAssessmentListComponent },
      { path: 'risks/new', component: RiskFormComponent },
      { path: 'risks/:id', component: RiskFormComponent },
      { path: 'audits', component: AuditListComponent },
      { path: 'audits/new', component: AuditFormComponent },
      { path: 'audits/:id', component: AuditFormComponent },
      { path: 'complaints', component: ComplaintListComponent },
      { path: 'complaints/new', component: ComplaintFormComponent },
      { path: 'complaints/:id', component: ComplaintDetailComponent },
      { path: 'complaints/:id/edit', component: ComplaintFormComponent },
      { path: 'quality-events', component: QualityEventListComponent },
      { path: 'quality-events/new', component: QualityEventFormComponent },
      { path: 'quality-events/:id', component: QualityEventFormComponent },
      { path: 'maintenance', component: MaintenanceListComponent },
      { path: 'maintenance/new', component: MaintenanceFormComponent },
      { path: 'maintenance/:id/edit', component: MaintenanceFormComponent },
      { path: 'maintenance/:id', component: MaintenanceDetailComponent },
      { path: 'incident-detail', component: IncidentDetailComponent },
      { path: 'incident-detail/new', component: IncidentFormComponent },
      { path: 'incident-detail/:id/edit', component: IncidentFormComponent },
      { path: 'incident-detail/:id', component: IncidentDetailComponent },
      { path: 'courses', component: CourseListComponent },
      { path: 'courses/new', component: CourseFormComponent },
      { path: 'courses/:id', component: CourseFormComponent },
      { path: 'curricula', component: CurriculaListComponent },
      { path: 'curricula/new', component: CurriculumFormComponent },
      { path: 'curricula/:id', component: CurriculumFormComponent },
      { path: 'organizations', component: OrgListComponent },
      { path: 'organizations/new', component: OrgFormComponent },
      { path: 'organizations/:id', component: OrgFormComponent },
      { path: 'sites', component: SiteListComponent },
      { path: 'sites/new', component: SiteFormComponent },
      { path: 'sites/:id', component: SiteFormComponent },
      { path: 'departments', component: DepartmentListComponent },
      { path: 'departments/new', component: DepartmentFormComponent },
      { path: 'departments/:id', component: DepartmentFormComponent },
      { path: 'users', component: UserListComponent },
      { path: 'users/new', component: UserFormComponent },
      { path: 'users/:id', component: UserFormComponent },
      { path: 'roles', component: RoleListComponent },
      { path: 'roles/new', component: RoleFormComponent },
      { path: 'roles/:id', component: RoleFormComponent },
      { path: 'access-control', component: AccessControlComponent },
      { path: 'audit-trail', component: AuditTrailComponent },
      { path: 'oos-oot', component: OosOotListComponent },
      { path: 'oos-oot/new', component: OosOotFormComponent },
      { path: 'oos-oot/:id/edit', component: OosOotFormComponent },
      { path: 'oos-oot/:id', component: OosOotDetailComponent },
      { path: 'approval-chains', component: ApprovalChainListComponent },
      { path: 'approval-chains/new', component: ApprovalChainFormComponent },
      { path: 'approval-chains/:id/edit', component: ApprovalChainFormComponent },
      { path: 'sops', component: SopListComponent },
      { path: 'sops/new', component: SopFormComponent },
      { path: 'sops/:id/edit', component: SopFormComponent },
      { path: 'sops-history/:id', component: SopHistoryComponent },
      { path: 'sops/:id', component: SopDetailComponent },
      { path: 'mbr', component: MbrListComponent },
      { path: 'mbr/new', component: MbrFormComponent },
      { path: 'mbr/:id/edit', component: MbrFormComponent },
      { path: 'mbr/:id', component: MbrDetailComponent },
      { path: 'bmr-execution', component: BmrExecListComponent },
      { path: 'bmr-execution/new', component: BmrCreateComponent },
      { path: 'bmr-execution/:id', component: BmrExecutionComponent },
      { path: 'bmr-templates', component: BmrTemplateListComponent },
      { path: 'bmr-templates/new', component: BmrTemplateFormComponent },
      { path: 'bmr-templates/:id/edit', component: BmrTemplateFormComponent },
      { path: 'bmr-templates/:id', component: BmrTemplateDetailComponent },
      { path: 'bpr-templates', component: BprTemplateListComponent },
      { path: 'bpr-templates/new', component: BprTemplateFormComponent },
      { path: 'bpr-templates/:id', component: BprTemplateFormComponent },
      { path: 'email-sms', component: EmailSmsListComponent },
      { path: 'email-sms/add', component: EmailSmsFormComponent },
      { path: 'email-sms/edit/:id', component: EmailSmsFormComponent },
      { path: 'scada-plc-mes', component: ScadaPlcMesDashboardComponent },
      ...scaffoldRoutes,
    ],
  },
];
