export interface Product {
  id: number; product_id: string; name: string; description: string;
  product_type?: string; product_group?: string; dosage_form?: string; strength?: string;
  pack_size?: string; base_uom?: string; market?: string; gtin?: string;
  lifecycle_phase?: string; shelf_life_days?: number; storage_condition?: string;
  location_id?: string; location_name?: string;
  version: number; edited_by?: string; edited_on?: string;
  approved_by?: string; approved_on?: string; is_locked?: boolean;
  status: 'Draft' | 'Approved' | 'Obsolete';
}

export interface Process {
  id: number; process_id: string; name: string; description: string;
  version: number; product_id?: number; product_name?: string;
  edited_by?: string; approved_by?: string; is_locked?: boolean;
  status: 'Draft' | 'Approved' | 'Obsolete';
}

export interface Asset {
  id: number; asset_id: string; name: string; description: string;
  equipment_type?: string; equipment_category?: string; manufacturer?: string;
  model_number?: string; serial_number?: string; install_date?: string;
  qualification_status?: string; calibration_required?: boolean;
  maintenance_frequency_days?: number; criticality?: string;
  location_id?: string; location_name?: string;
  version: number; process_id?: number; process_name?: string;
  edited_by?: string; approved_by?: string; is_locked?: boolean;
  status: 'Draft' | 'Approved' | 'Obsolete';
}

export interface Material {
  id: number; material_id: string; name: string; description: string;
  material_type?: string; material_group?: string; base_uom?: string; purchase_uom?: string;
  batch_managed?: boolean; shelf_life_days?: number; storage_condition?: string;
  potency?: string; specification_no?: string; supplier_id?: number; supplier_name?: string;
  location_id?: string; location_name?: string;
  version: number; process_id?: number; process_name?: string;
  edited_by?: string; approved_by?: string; is_locked?: boolean;
  status: 'Draft' | 'Approved' | 'Obsolete';
}

export interface Change {
  id: number; change_id: string; title: string; proposal: string;
  proposed_by: string; proposed_on: string;
  change_type?: string; department?: string; affected_item?: string;
  current_state?: string; proposed_state?: string; reason?: string;
  regulatory_impact?: string; effective_date?: string;
  validation_required?: boolean; training_required?: boolean;
  impact_on_quality?: string; impact_on_safety?: string; impact_on_product?: string;
  impact_on_documentation?: string; impact_on_environment?: string; impact_on_other?: string;
  assessment?: string; risk_level?: string; risk_justification?: string; review_committee?: string;
  assessed_by?: string; assessed_on?: string;
  acceptance_conditions?: string; rejection_reason?: string;
  accepted_by?: string; accepted_on?: string;
  implementation?: string; sop_references?: string; validation_summary?: string; implementation_notes?: string;
  implemented_by?: string; implemented_on?: string;
  closure_comments?: string; post_change_review_date?: string;
  approved_by?: string; approved_on?: string;
  product_id?: number; product_name?: string;
  process_id?: number; process_name?: string;
  capa_id?: number;
  status: 'Proposal' | 'Assessment' | 'Accepted' | 'Implementation' | 'Approved' | 'Rejected';
  pending_esign?: boolean;
  pendingesignId?: string;
  esign_status?: number;
}

export interface Deviation {
  id: number; deviation_id: string; title: string; identification: string;
  identified_by: string; identified_on: string;
  severity?: string; deviation_type?: string; batch_no?: string; department?: string;
  immediate_action?: string;
  // Phase 2: Classification
  classified_by?: string; classified_on?: string; classification_notes?: string;
  // Phase 3: Investigation
  root_cause_category?: string; root_cause_detail?: string; investigation_method?: string;
  investigation_owner?: string; investigation_team?: string;
  due_date?: string; qa_reviewer?: string;
  evaluation?: string; evaluated_by?: string; evaluated_on?: string;
  investigation_summary?: string;
  // Phase 4: Impact Assessment
  product_impact?: string; material_impact?: string; regulatory_impact?: string;
  market_impact?: string; patient_safety_impact?: string;
  batch_disposition?: string; batches_affected?: string;
  impact_assessed_by?: string; impact_assessed_on?: string;
  // Phase 5: CAPA & Acceptance
  capa_required?: boolean; capa_justification?: string;
  accepted_by?: string; accepted_on?: string;
  // Phase 6: Resolution
  resolution?: string; corrective_action?: string; preventive_action?: string;
  resolved_by?: string; resolved_on?: string;
  effectiveness_check_required?: boolean; effectiveness_check_date?: string;
  // Phase 7: QA Review
  qa_review_comments?: string; qa_reviewed_by?: string; qa_reviewed_on?: string;
  // Phase 8: Approved
  approved_by?: string; approved_on?: string; closure_comments?: string;
  product_id?: number; product_name?: string;
  status: 'Identification' | 'Classification' | 'Investigation' | 'Impact Assessment' | 'CAPA & Acceptance' | 'Resolution' | 'QA Review' | 'Approved';
  pending_esign?: boolean;
  pendingesignId?: string;
  esign_status?: number;
}

export interface Capa {
  id: number; capa_id: string; title: string;
  corrective_action: string; preventive_action: string;
  determined_by: string; determined_on: string;
  assessment?: string; assessed_by?: string; assessed_on?: string;
  accepted_by?: string; accepted_on?: string;
  implementation?: string; implemented_by?: string; implemented_on?: string;
  effectiveness_check?: string; checked_by?: string; checked_on?: string;
  approved_by?: string; approved_on?: string;
  product_id?: number; deviation_id?: number; deviation_title?: string;
  complaint_id?: number;
  source_type?: string; source_no?: string;
  root_cause?: string; owner?: string; due_date?: string;
  status: 'Determination' | 'Assessment' | 'Accepted' | 'Implementation' | 'Approved';
  // E-sign fields
  esign_status?: number;
  pending_esign?: boolean;
  pendingesignId?: string;
}

export interface AppDocument {
  id: number; document_id: string; title: string; description: string;
  document_type?: string; template_category?: string; department_id?: number; department_name?: string;
  effective_from?: string; review_due_on?: string; applicable_to?: string;
  supersedes?: string; page_number?: number;
  prepared_by?: string; reviewed_by?: string; department_head?: string;
  training_required?: boolean; controlled_copy_required?: boolean;
  print_issue_log_required?: boolean; retention_years?: number;
  review_frequency_months?: number; additional_notes?: string;
  version: number; file_path?: string; file_type?: string;
  authored_by: string; authored_on: string;
  approved_by?: string; approved_on?: string;
  is_locked?: boolean;
  status: 'Draft' | 'Approved' | 'Rejected' | 'Obsolete' | 'UnderReview' | 'Effective';
}

export interface Training {
  id: number; training_id: string; name: string; description: string;
  date: string; policy_title?: string; trainer_id?: string; trainer_name?: string;
  trainer_designation?: string; trainer_department?: string; trainer_email?: string; trainer_signature?: string;
  completed_by?: number; completed_on?: string;
  change_id?: number;
  trainees?: User[];
  status: 'Scheduled' | 'Completed';
}

export interface Risk {
  id: number; risk_id: string; title: string; description: string;
  product_id?: number; product_name?: string;
  likelihood?: string; impact?: string; mitigation?: string;
  identified_by: string; identified_on: string;
  reviewed_by?: string; reviewed_on?: string;
  status: 'Identified' | 'UnderReview' | 'Mitigated' | 'Accepted' | 'Closed';
}

export interface Audit {
  id: number; audit_id: string; title: string; type?: string;
  product_id?: number; process_id?: number;
  department?: string; standard_reference?: string; audit_team?: string;
  planned_date: string; actual_date?: string; lead_auditor: string;
  scope?: string; objective?: string;
  observations?: string; findings_summary?: string;
  nc_count?: number; major_nc_count?: number; minor_nc_count?: number;
  recommendations?: string; capa_required?: boolean; capa_id?: number;
  review_comments?: string; reviewed_by?: string; reviewed_on?: string;
  closure_comments?: string;
  started_by?: string; started_on?: string;
  completed_by?: string; completed_on?: string;
  closed_by?: string; closed_on?: string;
  approved_by?: string; approved_on?: string;
  status: 'Planned' | 'In Progress' | 'Findings Recorded' | 'Under Review' | 'Approved' | 'Closed';
  // E-sign fields
  esign_status?: number;
  pending_esign?: boolean;
  pendingesignId?: string;
}

export interface Incident {
  id: number;
  incident_id: string;
  incident_title: string;
  incident_datetime: string;
  reported_by?: string;
  department?: string;
  incident_type?: string;
  severity?: string;
  product_id?: string;
  batch_no?: string;
  what_happened?: string;
  immediate_action?: string;
  root_cause?: string;
  corrective_action?: string;
  preventive_action?: string;
  assigned_to?: string;
  due_date?: string;
  closed_by?: string;
  closed_on?: string;
  status: 'Open' | 'Under Investigation' | 'Pending Closure' | 'Closed';
  // E-sign fields
  esign_status?: number;
  pending_esign?: boolean;
  pendingesignId?: string;
}

export interface Complaint {
  id: number; complaint_id: string; title: string; description: string;
  customer_name?: string; customer_contact?: string; product_id?: number;
  received_by: string; received_on: string;
  resolution?: string; resolved_by?: string; resolved_on?: string;
  closed_by?: string; closed_on?: string;
  severity?: string;
  status: 'Received' | 'UnderInvestigation' | 'Resolved' | 'Closed';
  // E-sign fields
  esign_status?: number;
  pending_esign?: boolean;
  pendingesignId?: string;
}

export interface QualityEvent {
  id: number; event_id: string; title: string; description: string;
  event_type?: string; product_id?: number;
  identified_by: string; identified_on: string;
  closed_by?: string; closed_on?: string;
  status: 'Open' | 'UnderReview' | 'Closed';
}

export interface MaintenanceRecord {
  id: number; maintenance_id: string; title: string; type?: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Critical';
  asset_id?: number; asset_name?: string; scheduled_date: string;
  planned_start?: string; planned_end?: string; actual_start?: string; actual_end?: string;
  description?: string; performed_by?: string; performed_on?: string;
  work_order_source?: string; department?: string; requested_by?: string; assigned_to?: string; supervisor?: string;
  sop_reference?: string; procedure_version?: string;
  equipment_status_before?: string; equipment_status_after?: string; production_impact?: string;
  product_name?: string; batch_no?: string; lot_number?: string;
  shutdown_required?: boolean; estimated_downtime_minutes?: number; actual_downtime_minutes?: number;
  safety_permit_required?: boolean; loto_required?: boolean; ppe_required?: string; tools_required?: string;
  spare_parts_required?: string; estimated_cost?: number; actual_cost?: number; labor_hours?: number;
  cleaning_required?: boolean; cleaning_verified_by?: string; calibration_required?: boolean;
  calibration_reference?: string; calibration_due_date?: string;
  checklist?: string; acceptance_criteria?: string; completion_result?: string;
  next_due_date?: string; notes?: string; spare_parts_used?: string;
  failure_code?: string; root_cause?: string; corrective_action?: string; preventive_action?: string;
  qa_review_required?: boolean; qa_reviewer?: string; qa_reviewed_on?: string; qa_disposition?: string;
  attachment_reference?: string;
  // Phase audit stamps
  planned_by?: string; planned_on?: string;
  safety_assessed_by?: string; safety_assessed_on?: string;
  gmp_approved_by?: string; gmp_approved_on?: string;
  qa_closed_by?: string; qa_closed_on?: string;
  rejection_reason?: string;
  status: 'Scheduled' | 'ImpactSafety' | 'GmpControls' | 'Execution' | 'QAReview'
        | 'OnHold' | 'Completed' | 'Cancelled' | 'Overdue';
  // E-sign fields
  esign_status?: number;
  pending_esign?: boolean;
  pendingesignId?: string;
}

export interface Course {
  id: number; course_id: string; name: string; description?: string;
  duration_hours?: number; curriculum_id?: number; curriculum_name?: string;
  created_by?: string; status: 'Draft' | 'Active' | 'Obsolete';
}

export interface Curriculum {
  id: number; curriculum_id: string; name: string; description?: string;
  target_role?: string; created_by?: string;
  status: 'Draft' | 'Active' | 'Obsolete'; courses?: Course[];
}

export interface Organization {
  id: number; organization_id: string; name: string; description?: string; country?: string;
  legal_entity_name?: string; company_code?: string; regulatory_license_no?: string;
  time_zone?: string; status?: 'Active' | 'Inactive';
}

export interface Site {
  id: number; site_id: string; name: string; address?: string;
  organization_id?: number; organization_name?: string;
  site_type?: string; city?: string; state?: string; postal_code?: string;
  country?: string; time_zone?: string; gmp_license_no?: string;
  manufacturing_calendar?: string; status?: 'Active' | 'Inactive';
}

export interface Department {
  id: number; department_id: string; name: string; description?: string; head?: string;
  location_id?: string; location_name?: string; department_type?: string; cost_center?: string;
  contact_email?: string; status?: 'Active' | 'Inactive';
}

export interface Supplier {
  id: number; supplier_id: string; name: string; category?: string;
  supplied_materials?: string; contact_name?: string; contact_email?: string; contact_phone?: string;
  country?: string; qualification_status: 'Pending' | 'Approved' | 'Conditional' | 'Disqualified';
  risk_rating: 'Low' | 'Medium' | 'High';
  last_audit_date?: string; next_review_date?: string; notes?: string;
  approved_by?: string; approved_on?: string; created_by?: string; created_on?: string;
}

export interface User {
  id: number; email: string; username?: string;
  first_name: string; last_name: string;
  employee_code?: string; job_title?: string; phone?: string; time_zone?: string;
  location_id?: string; location_name?: string; department_id?: number; department_name?: string;
  is_active?: boolean; last_login_at?: string; roles?: string[];

  // Extended (aligned with dharmaj company_users — all optional)
  random_id?: string; role_id?: number; company_id?: number;
  mobile_no?: string; is_email_verified?: boolean;
  address?: string; city_id?: number; state_id?: number; country_id?: number; pin_code?: number;
  zone_id?: number; region_id?: number; territory_id?: number;
  is_approved?: boolean; is_blocked?: boolean; is_deleted?: boolean;
  is_updated_profile?: boolean; is_password_updated?: boolean;
  pending_esign?: boolean; esign_status?: number;
  last_activity_at?: string; password_expire_on?: string;
  points?: number; available_points?: number; blocked_points?: number;
  utilize_points?: number; bonus_points?: number;
  profile_picture?: string;
  parent_role_id?: number; parent_user_id?: number;
}

export interface Role {
  id: number; name: string; role_code?: string; scope_type?: string;
  approval_level?: string; requires_esign?: boolean; description?: string;

  // Extended (aligned with dharmaj company_roles — all optional)
  company_id?: number; status?: boolean; is_deleted?: boolean;
  parent_role_id?: number; created_by?: number; updated_by?: number;
}

export interface OosOot {
  id: number; event_id: string; event_type: 'OOS' | 'OOT';
  title: string; severity: string;
  product_id?: number; product_name?: string;
  material_id?: number; material_name?: string;
  batch_no?: string; test_name: string; test_method?: string;
  specification_min?: number; specification_max?: number; specification_unit?: string;
  observed_result: number; result_unit?: string;
  date_of_analysis: string; laboratory?: string; department?: string;
  analyst_name: string; instrument_id?: string; description?: string;
  trend_limit_min?: number; trend_limit_max?: number;
  // Phase I
  phase1_review?: string; phase1_calibration_ok?: boolean;
  phase1_method_ok?: boolean; phase1_analyst_error?: boolean;
  phase1_conclusion?: string; phase1_completed_by?: string; phase1_completed_on?: string;
  // Phase II
  phase2_manufacturing_review?: string; phase2_batch_record_review?: string;
  phase2_root_cause?: string; phase2_root_cause_method?: string;
  phase2_impact_assessment?: string; phase2_other_batches_affected?: boolean;
  phase2_completed_by?: string; phase2_completed_on?: string;
  // Links
  deviation_id?: number; capa_id?: number; risk_id?: number;
  // Approval
  reviewer?: string; reviewed_on?: string;
  qa_approver?: string; qa_approved_on?: string;
  // Closure
  disposition?: string; closure_comments?: string;
  closed_by?: string; closed_on?: string;
  created_by: string; created_on: string;
  status: 'Draft' | 'Phase1Investigation' | 'Phase2Investigation' | 'PendingApproval' | 'Closed' | 'Invalidated';
}

export interface AuditLog {
  id: number;
  user_id?: number;
  user_email?: string;
  user_name?: string;
  action: string;
  module: string;
  record_id?: number;
  record_identifier?: string;
  description?: string;
  ip_address?: string;
  created_at: string;
}

export interface Location {
  id: string; location_id: string; name: string; site_id?: number; site_name?: string;
  department_id?: number; department_name?: string; parent_location_id?: string;
  parent_location_name?: string; location_type?: string; area_code?: string;
  company_id?: string;
  description?: string; storage_condition?: string; temperature_range?: string;
  humidity_range?: string; area_classification?: string; picking_order?: number;
  is_quarantine?: boolean; status?: 'Active' | 'Inactive' | 'UnderQualification' | string;

  // Extended (aligned with dharmaj locations — all optional)
  unique_name?: string; firm_name?: string; code?: string;
  address?: string; city_id?: number; state_id?: number; pin_code?: number;
  city_name?: string; country_code?: string;
  zone_id?: number; region_id?: number; territory_id?: number;
  latitude?: string; longitude?: string;
  email?: string; phone?: string; upi_no?: string;
  gst_no?: string; pan_no?: string; license_no?: string;
  license_expiry?: string; license_img?: string; est_date?: string;
  profile_picture?: string; dob?: string;
  is_customer?: boolean; is_third_party?: boolean; is_deleted?: boolean;
  is_blocked?: boolean; is_uploaded?: boolean; is_updated_profile?: boolean;
  is_self_onboarding?: boolean; customer_status?: boolean;
  transfer_validator?: boolean; sales_validator?: boolean;
  return_validator?: boolean; allow_sync?: boolean;
  points?: number; available_points?: number; blocked_points?: number;
  utilize_points?: number; bonus_points?: number;
  type?: number; remarks?: string;
  billing_address1?: string; billing_address2?: string;
  billing_city_id?: number; billing_state_id?: number; billing_pin_code?: number;
  shipping_address1?: string; shipping_address2?: string;
  shipping_city_id?: number; shipping_state_id?: number; shipping_pin_code?: number;
  is_rsm_approved?: boolean | null;
}

export interface Uom {
  id: number;
  name: string;
  unit: string;
  createdAt?: string;
  updatedAt?: string;
  esign_status?: number;
}
