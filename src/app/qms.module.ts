import { PaginationComponent } from './components/pagination/pagination.component';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatStepperModule } from '@angular/material/stepper';
import { MatRadioModule } from '@angular/material/radio';
import { NgxPaginationModule } from 'ngx-pagination';
import { QmsDashboardComponent } from './company/qms-dashboard/qms-dashboard.component';
import { AccessControlComponent } from './company/access-control/access-control.component';
import { ApprovalChainFormComponent } from './company/approval-chains/approval-chain-form/approval-chain-form.component';
import { ApprovalChainListComponent } from './company/approval-chains/approval-chain-list/approval-chain-list.component';
import { AssetFormComponent } from './company/assets/asset-form/asset-form.component';
import { AssetListComponent } from './company/assets/asset-list/asset-list.component';
import { AuditTrailComponent } from './company/audit-trail/audit-trail.component';
import { AuditDetailComponent } from './company/audits/audit-detail/audit-detail.component';
import { AuditFormComponent } from './company/audits/audit-form/audit-form.component';
import { AuditListComponent } from './company/audits/audit-list/audit-list.component';
import { CapaDetailComponent } from './company/capas/capa-detail/capa-detail.component';
import { CapaFormComponent } from './company/capas/capa-form/capa-form.component';
import { CapaListComponent } from './company/capas/capa-list/capa-list.component';
import { ChangeDetailComponent } from './company/changes/change-detail/change-detail.component';
import { ChangeFormComponent } from './company/changes/change-form/change-form.component';
import { ChangeListComponent } from './company/changes/change-list/change-list.component';
import { ComplaintDetailComponent } from './company/complaints/complaint-detail/complaint-detail.component';
import { ComplaintFormComponent } from './company/complaints/complaint-form/complaint-form.component';
import { ComplaintListComponent } from './company/complaints/complaint-list/complaint-list.component';
import { CourseFormComponent } from './company/courses/course-form/course-form.component';
import { CourseListComponent } from './company/courses/course-list/course-list.component';
import { CurriculaListComponent } from './company/curricula/curricula-list/curricula-list.component';
import { CurriculumFormComponent } from './company/curricula/curriculum-form/curriculum-form.component';
import { DepartmentFormComponent } from './company/departments/department-form/department-form.component';
import { DepartmentListComponent } from './company/departments/department-list/department-list.component';
import { DeviationDetailComponent } from './company/deviations/deviation-detail/deviation-detail.component';
import { DeviationFormComponent } from './company/deviations/deviation-form/deviation-form.component';
import { DeviationListComponent } from './company/deviations/deviation-list/deviation-list.component';
import { LocationFormComponent } from './company/locations/location-form/location-form.component';
import { LocationListComponent } from './company/locations/location-list/location-list.component';
import { MaintenanceFormComponent } from './company/maintenance/maintenance-form/maintenance-form.component';
import { MaintenanceListComponent } from './company/maintenance/maintenance-list/maintenance-list.component';
import { LocationMasterComponent } from './company/master-data/location-master/location-master.component';
import { PlantMasterComponent } from './company/master-data/plant-master/plant-master.component';
import { TemplateMasterComponent } from './company/master-data/template-master/template-master.component';
import { UserRoleMasterComponent } from './company/master-data/user-role-master/user-role-master.component';
import { MaterialFormComponent } from './company/materials/material-form/material-form.component';
import { ModulePageComponent } from './company/module-pages/module-page.component';
import { OosOotDetailComponent } from './company/oos-oot/oos-oot-detail/oos-oot-detail.component';
import { OosOotFormComponent } from './company/oos-oot/oos-oot-form/oos-oot-form.component';
import { StatusLabelPipe } from './company/oos-oot/oos-oot-list/oos-oot-list.component';
import { OosOotListComponent } from './company/oos-oot/oos-oot-list/oos-oot-list.component';
import { OrgFormComponent } from './company/organizations/org-form/org-form.component';
import { OrgListComponent } from './company/organizations/org-list/org-list.component';
import { ProcessFormComponent } from './company/processes/process-form/process-form.component';
import { ProcessListComponent } from './company/processes/process-list/process-list.component';
import { QualityEventFormComponent } from './company/quality-events/quality-event-form/quality-event-form.component';
import { QualityEventListComponent } from './company/quality-events/quality-event-list/quality-event-list.component';
import { RiskFormComponent } from './company/risks/risk-form/risk-form.component';
import { RiskListComponent } from './company/risks/risk-list/risk-list.component';
import { RoleFormComponent } from './company/roles/role-form/role-form.component';
import { RoleListComponent } from './company/roles/role-list/role-list.component';
import { SiteFormComponent } from './company/sites/site-form/site-form.component';
import { SiteListComponent } from './company/sites/site-list/site-list.component';
import { TrainingFormComponent } from './company/trainings/training-form/training-form.component';
import { TrainingListComponent } from './company/trainings/training-list/training-list.component';
import { UserFormComponent } from './company/users/user-form/user-form.component';
import { UserListComponent } from './company/users/user-list/user-list.component';
import { SopListComponent } from './company/sops/sop-list/sop-list.component';
import { SopFormComponent } from './company/sops/sop-form/sop-form.component';
import { BmrTemplateListComponent } from './company/bmr-templates/bmr-template-list/bmr-template-list.component';
import { BmrTemplateFormComponent } from './company/bmr-templates/bmr-template-form/bmr-template-form.component';
import { BmrTemplateDetailComponent } from './company/bmr-templates/bmr-template-detail/bmr-template-detail.component';
import { BprTemplateListComponent } from './company/bpr-templates/bpr-template-list/bpr-template-list.component';
import { BprTemplateFormComponent } from './company/bpr-templates/bpr-template-form/bpr-template-form.component';
import { SopDetailComponent } from './company/sops/sop-detail/sop-detail.component';
import { AuditTrailWidgetComponent } from './components/audit-trail/audit-trail.component';
import { RelatedRecordsComponent } from './components/related-records/related-records.component';
import { AiPanelComponent } from './components/ai-panel/ai-panel.component';
import { NgMultiselectDropdownModule } from './ng-multiselect-dropdown/ng-multiselect-dropdown.module';
import { MaterialListComponent } from './company/materials/material-list/material-list.component';

@NgModule({
  declarations: [
    QmsDashboardComponent,
    AccessControlComponent,
    ApprovalChainFormComponent,
    ApprovalChainListComponent,
    AssetFormComponent,
    AssetListComponent,
    AuditDetailComponent,
    AuditFormComponent,
    AuditListComponent,
    CapaDetailComponent,
    CapaFormComponent,
    CapaListComponent,
    ChangeDetailComponent,
    ChangeFormComponent,
    ChangeListComponent,
    ComplaintDetailComponent,
    ComplaintFormComponent,
    ComplaintListComponent,
    CourseFormComponent,
    CourseListComponent,
    CurriculaListComponent,
    CurriculumFormComponent,
    DepartmentFormComponent,
    DepartmentListComponent,
    DeviationDetailComponent,
    DeviationFormComponent,
    DeviationListComponent,
    LocationFormComponent,
    LocationListComponent,
    MaintenanceFormComponent,
    MaintenanceListComponent,
    LocationMasterComponent,
    PlantMasterComponent,
    TemplateMasterComponent,
    UserRoleMasterComponent,
    MaterialFormComponent,
    ModulePageComponent,
    OosOotDetailComponent,
    OosOotFormComponent,
    StatusLabelPipe,
    OosOotListComponent,
    OrgFormComponent,
    OrgListComponent,
    ProcessFormComponent,
    ProcessListComponent,
    QualityEventFormComponent,
    QualityEventListComponent,
    RiskFormComponent,
    RiskListComponent,
    RoleFormComponent,
    RoleListComponent,
    SiteFormComponent,
    SiteListComponent,
    TrainingFormComponent,
    TrainingListComponent,
    UserFormComponent,
    UserListComponent,
    BmrTemplateListComponent,
    BmrTemplateFormComponent,
    BmrTemplateDetailComponent,
    BprTemplateListComponent,
    BprTemplateFormComponent,
    AuditTrailComponent,
    AuditTrailWidgetComponent,
    RelatedRecordsComponent,
    SopListComponent,
    SopFormComponent,
    SopDetailComponent,
  ],
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    MatSnackBarModule,
    MatDialogModule,
    MatMenuModule,
    MatSelectModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatExpansionModule,
    MatStepperModule,
    MatRadioModule,
    NgxPaginationModule,
    NgMultiselectDropdownModule,
    PaginationComponent,
    MaterialListComponent,
    AiPanelComponent
  ],
  providers: []
})
export class QmsModule { }
