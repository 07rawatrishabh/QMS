import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface AiSuggestion {
  field: string;
  label: string;
  value: string;
}

export interface AiResponse {
  suggestions: AiSuggestion[];
  summary: string;
}

const STATIC_RESPONSES: Record<string, AiResponse> = {

  deviation: {
    summary: 'AI analysed the deviation context and generated suggestions based on pharma GMP guidelines and historical deviation patterns.',
    suggestions: [
      { field: 'title',            label: 'Deviation Title',        value: 'Process Deviation — Blend Uniformity Out of Specification During Granulation Stage' },
      { field: 'identification',   label: 'Description',            value: 'During routine in-process monitoring of batch granulation, blend uniformity results were observed outside the approved specification range (RSD > 5%). The deviation was identified at the sampling stage before compression. All affected intermediate material has been quarantined. Preliminary review suggests potential link to impeller speed variation or raw material particle size distribution. A full investigation including equipment calibration check, raw material CoA review, and process parameter analysis is required to determine root cause and impact on product quality.' },
      { field: 'immediate_action', label: 'Immediate Action Taken', value: '1. Quarantined the affected intermediate batch immediately.\n2. Notified QA Manager and Production Head within 30 minutes of detection.\n3. Placed a hold on all downstream processing (compression, coating).\n4. Collected additional samples from the top, middle, and bottom of the blender for re-testing.\n5. Verified and documented current equipment settings and calibration status.\n6. Secured all batch manufacturing records and logbooks for investigation.\n7. Initiated a preliminary 24-hour assessment report as per SOP-DEV-001.' },
    ]
  },

  capa: {
    summary: 'AI generated a comprehensive CAPA action plan based on ICH Q10 pharmaceutical quality system guidelines and root cause analysis best practices.',
    suggestions: [
      { field: 'title',               label: 'CAPA Title',              value: 'CAPA for Blend Uniformity Deviation — Equipment Calibration Drift in Granulation Area' },
      { field: 'owner',               label: 'Owner',                   value: 'QA Manager — Production Quality Team' },
      { field: 'root_cause',          label: 'Root Cause',              value: 'Root cause analysis using the 5-Why methodology and Ishikawa (fishbone) diagram identified that the primary cause was equipment calibration drift in the V-blender impeller speed controller. The weighing balance used for raw material dispensing had not been re-calibrated within the prescribed interval (quarterly), leading to variance in excipient quantities. Contributing factors include: (a) lack of automated calibration alerts, (b) manual logbook tracking susceptible to human error, and (c) insufficient cross-verification of dispensed weights by a second operator.' },
      { field: 'corrective_action',   label: 'Corrective Action',       value: '1. Re-calibrate all weighing balances and V-blender impeller speed controller immediately.\n2. Quarantine and re-test the affected batch for blend uniformity.\n3. Review and re-verify the last 5 batches manufactured using the same equipment.\n4. Conduct root cause investigation with cross-functional team (Production, QC, Engineering).\n5. Issue a formal deviation report linking to this CAPA for traceability.' },
      { field: 'preventive_action',   label: 'Preventive Action',       value: '1. Implement an automated calibration tracking system with email/SMS alerts 7 days before due date.\n2. Update SOP-CAL-003 to include mandatory dual-verification for critical weighing operations.\n3. Introduce monthly calibration spot-checks for high-impact equipment.\n4. Conduct refresher training for all production and QC staff on calibration verification procedures.\n5. Add calibration status as a mandatory check in the Batch Manufacturing Record (BMR) pre-start checklist.\n6. Perform a facility-wide calibration audit within 60 days.' },
      { field: 'checked_by',          label: 'Checked By',              value: 'Head of Quality Assurance' },
      { field: 'effectiveness_check', label: 'Effectiveness Check',     value: 'Effectiveness verification to be conducted 90 days after CAPA closure:\n1. Zero recurrence of calibration-related deviations for all affected equipment.\n2. 100% compliance with new calibration tracking system — no overdue calibrations.\n3. Audit of last 10 batches produced post-CAPA shows all blend uniformity results within specification.\n4. Training completion rate verified at 100% for all affected personnel.\n5. Monthly management review to include calibration compliance as a standing agenda item for 6 months.' },
    ]
  },

  complaint: {
    summary: 'AI classified the complaint and suggested investigation steps per ICH Q10 and WHO complaint handling guidelines.',
    suggestions: [
      { field: 'title',            label: 'Complaint Title',     value: 'Product Quality Complaint — Tablet Discolouration Reported by Customer (Batch TBL-2026-0412)' },
      { field: 'description',      label: 'Description',         value: 'Customer reported receiving tablets with visible brown discolouration on the coating surface. Affected pack noted during routine quality inspection at the distribution centre before dispensing to patients. The complaint was received via the customer quality hotline on the date of this record. The customer confirmed that storage conditions were maintained as per label requirements (15-25 degrees C, dry conditions). Preliminary classification: Product Quality Complaint requiring full investigation within 30 days per internal SOP-COM-001 and regulatory requirements.\n\nInvestigation to include:\n1. Review of batch manufacturing and coating records.\n2. Examination of retention samples for the reported batch.\n3. Stability data review for the product.\n4. Cross-check with environmental monitoring records during manufacture.\n5. Trend analysis of similar complaints for this product over the last 12 months.' },
      { field: 'customer_name',    label: 'Customer Name',       value: 'Apollo Hospital Pharmacy — Central Distribution' },
      { field: 'customer_contact', label: 'Customer Contact',    value: 'pharmacy.quality@apollohospitals.com | +91 44 2829 3333' },
    ]
  },

  risk: {
    summary: 'AI assessed risk using ICH Q9 risk management framework and FMEA methodology.',
    suggestions: [
      { field: 'title',       label: 'Risk Title',          value: 'Risk of Equipment Calibration Drift in Critical Weighing and In-Process Monitoring Equipment' },
      { field: 'description', label: 'Risk Description',    value: 'There is a risk that critical manufacturing equipment (weighing balances, V-blenders, compression machines) may experience calibration drift outside acceptable tolerance ranges between scheduled calibration intervals. This risk is compounded by the current reliance on manual logbook tracking for calibration due dates, which is susceptible to human error and oversight.\n\nPotential consequences include:\n— Out-of-specification product attributes (weight variation, blend uniformity, hardness)\n— Batch rejection or product recall\n— Regulatory non-compliance citations during inspections\n— Patient safety impact if undetected defective product reaches the market\n\nFMEA Severity: 8/10 | Occurrence: 5/10 | Detection: 6/10 | RPN: 240 (High).' },
      { field: 'mitigation',  label: 'Mitigation Strategy', value: '1. Implement automated calibration management system with proactive alerts (7-day and 1-day reminders).\n2. Introduce redundant in-process checks at all critical control points with dual sign-off.\n3. Conduct quarterly risk reviews with cross-functional team (Production, QC, Engineering, QA).\n4. Add calibration verification as a mandatory step in BMR pre-start checklist.\n5. Establish equipment life-cycle management program to replace aging instruments.\n6. Update FMEA register quarterly and validate all control measures through internal audit.\n7. Target RPN reduction to less than 100 within 6 months through combined corrective and preventive measures.' },
    ]
  },

  audit: {
    summary: 'AI generated an audit plan based on GMP compliance requirements and previous audit findings.',
    suggestions: [
      { field: 'title',        label: 'Audit Title',    value: 'Annual GMP Compliance Audit — Production and Quality Control Departments (Q2 2026)' },
      { field: 'audit_team',   label: 'Audit Team',     value: 'Lead Auditor: Senior QA Manager\nAuditor 1: QC Supervisor — Analytical Methods\nAuditor 2: Production Manager — Process Controls\nAuditor 3: Engineering Head — Equipment Qualification\nObserver: Regulatory Affairs Coordinator' },
      { field: 'lead_auditor', label: 'Lead Auditor',   value: 'Senior QA Manager — Internal Audit Division' },
      { field: 'scope',        label: 'Audit Scope',    value: 'Full GMP compliance audit covering:\n1. Batch manufacturing record (BMR) completeness and accuracy\n2. Equipment qualification, calibration, and maintenance logs\n3. Environmental monitoring records and trending\n4. Training records for production and QC staff\n5. Raw material COAs and vendor qualification\n6. Deviation and CAPA closure timeliness and effectiveness\n7. SOP revision history, distribution, and training effectiveness\n8. Cleaning validation records\n9. Stability program compliance\n10. Data integrity practices (ALCOA+ principles)' },
      { field: 'objective',    label: 'Audit Objective', value: 'To evaluate the effectiveness of the Quality Management System in the Production and Quality Control departments, identify areas of non-compliance with GMP regulations, verify the implementation of previous audit recommendations, and provide actionable findings that drive continuous improvement in product quality and patient safety.' },
    ]
  },

  oos: {
    summary: 'AI generated an OOS investigation plan per USP and FDA OOS guidance.',
    suggestions: [
      { field: 'title',         label: 'Event Title',       value: 'OOS Result — Assay Below Specification for Batch API-2026-0523 (Observed: 94.2%, Specification: 95.0–105.0%)' },
      { field: 'batch_no',      label: 'Batch Number',      value: 'API-2026-0523' },
      { field: 'test_method',   label: 'Test Method',       value: 'USP HPLC Method — Reverse Phase C18, Mobile Phase: Acetonitrile:Water (60:40), Flow Rate: 1.0 mL/min, Detection: UV 254 nm' },
      { field: 'laboratory',    label: 'Laboratory',        value: 'Quality Control Analytical Laboratory — Building A, Room 204' },
      { field: 'analyst_name',  label: 'Analyst Name',      value: 'Analyst ID: QC-AN-047 (Qualified and competency-verified per SOP-TRN-012)' },
      { field: 'instrument_id', label: 'Instrument ID',     value: 'HPLC-007 (Agilent 1260 Infinity II) — Last Calibrated: 2026-03-15, Next Due: 2026-06-15' },
      { field: 'description',   label: 'Event Description', value: 'During routine release testing of batch API-2026-0523, the assay result was observed at 94.2%, which is below the lower specification limit of 95.0%. The analysis was performed in duplicate and both results confirmed the OOS finding (94.2% and 94.5%). Phase 1 laboratory investigation to be initiated immediately per SOP-OOS-001, including: (a) review of analyst technique and calculation, (b) instrument suitability check, (c) reagent and standard verification, (d) re-injection of original sample preparation if stability allows.' },
    ]
  },

  quality_event: {
    summary: 'AI classified the quality event and recommended actions per GMP event management guidelines.',
    suggestions: [
      { field: 'title',       label: 'Event Title',       value: 'Quality Event — Unplanned Power Interruption During Coating Operation (Batch CTG-2026-0891)' },
      { field: 'description', label: 'Event Description', value: 'An unplanned power interruption lasting approximately 12 minutes occurred during the film coating operation of batch CTG-2026-0891. The coating machine (Accela Cota 48, Equipment ID: CT-003) stopped mid-cycle at approximately 65% coat weight gain. The event was detected immediately by the production operator on duty.\n\nImmediate actions taken:\n1. Documented the exact time of power loss and restoration in the batch record.\n2. Recorded environmental conditions (temperature, humidity) at the time of the event.\n3. Inspected the partially coated tablets for visual defects (peeling, sticking, orange peel effect).\n4. Notified QA for assessment of impact on product quality.\n5. Placed the batch on QA hold pending investigation.\n\nPotential impact assessment:\n— Coating thickness non-uniformity may affect dissolution profile\n— Extended exposure to elevated temperature during coating pan idle time\n— Modified release characteristics may be compromised\n\nRecommended follow-up: Perform dissolution testing (USP Stage 1) and visual inspection before batch disposition decision.' },
    ]
  },

  change: {
    summary: 'AI evaluated the change request against change control procedures and regulatory impact criteria.',
    suggestions: [
      { field: 'title',                   label: 'Change Title',            value: 'Change Control — Upgrade V-Blender Impeller Speed Controller from Manual to PLC-Automated System' },
      { field: 'affected_item',           label: 'Affected Item',           value: 'V-Blender Equipment (EQ-VB-003) — Impeller Speed Controller Module' },
      { field: 'current_state',           label: 'Current State',           value: 'Manual impeller speed adjustment via analog dial. Speed verification performed by tachometer reading during pre-start check. Current calibration: quarterly cycle, tracked via manual logbook. Known issues: speed drift observed between calibration intervals, contributing to blend uniformity deviations (3 incidents in last 12 months).' },
      { field: 'proposed_state',          label: 'Proposed State',          value: 'PLC-based digital speed controller with real-time RPM display, automatic speed regulation, integrated alarm for out-of-range conditions, and electronic logging of all speed changes. Self-calibration verification at each batch start-up. Data sent to SCADA for trending and audit trail.' },
      { field: 'reason',                  label: 'Reason for Change',       value: 'To eliminate recurring blend uniformity deviations linked to impeller speed drift. The upgrade will reduce process variability, improve batch consistency, enhance data integrity through electronic records, and reduce calibration-related CAPA frequency. Cost-benefit analysis shows ROI within 8 months through reduced batch rejections.' },
      { field: 'proposal',                label: 'Proposal / Background',   value: 'Proposed upgrade from manual analog speed control to PLC-based automated system. The change involves: (1) hardware replacement of the speed controller unit, (2) installation of PLC and HMI interface, (3) integration with existing SCADA system, (4) IQ/OQ/PQ qualification per SOP-VAL-007, (5) updated BMR to reference new equipment configuration, and (6) training for production and engineering staff. Timeline: 4 weeks for installation, 2 weeks for qualification, 1 week for training.' },
      { field: 'impact_on_quality',       label: 'Impact on Quality',       value: 'POSITIVE — Improved blend uniformity consistency with tighter process control. Expected reduction in blend uniformity deviations by more than 90%. Enhanced data integrity through electronic batch records.' },
      { field: 'impact_on_safety',        label: 'Impact on Safety',        value: 'LOW RISK — No change to product formulation or human exposure. Equipment safety interlocks will be upgraded as part of PLC installation. LOTO procedures to be updated for new electronic components.' },
      { field: 'impact_on_product',       label: 'Impact on Product',       value: 'INDIRECT POSITIVE — No change to product formula, but improved process control will result in more consistent product quality attributes. Three validation batches required to demonstrate equivalence.' },
      { field: 'impact_on_documentation', label: 'Impact on Documentation', value: 'MODERATE — Requires update to: BMR (batch manufacturing record), SOP-PRD-015 (Blending Procedure), SOP-CAL-003 (Calibration), Equipment Qualification Protocol, and Training Matrix.' },
      { field: 'impact_on_environment',   label: 'Impact on Environment',   value: 'NONE — No change to emissions, waste streams, or environmental controls. Old analog controller to be disposed per e-waste SOP.' },
      { field: 'impact_on_other',         label: 'Other Impact',            value: 'IT/SCADA team involvement required for network integration. Budget approval needed for hardware procurement. Regulatory notification may be needed if process validation package is part of current ANDA submission.' },
    ]
  },

  sop: {
    summary: 'AI generated SOP content structure based on GMP documentation standards (ICH Q7, WHO TRS).',
    suggestions: [
      { field: 'description',            label: 'Purpose',                     value: 'To define the standard procedure for performing the activity in a consistent, controlled, and compliant manner to ensure product quality, patient safety, and regulatory compliance. This SOP establishes the minimum requirements for execution, documentation, and review of the process, ensuring reproducibility across batches and shifts.' },
      { field: 'applicable_to',          label: 'Scope',                       value: 'This SOP applies to all personnel in the Production, Quality Control, and Quality Assurance departments who are involved in performing, supervising, reviewing, or approving this activity. It covers all product lines manufactured at this facility and applies to both routine and non-routine operations. Contract manufacturers performing this activity under our quality agreement must also comply with this SOP.' },
      { field: 'definitions',            label: 'Definitions & Abbreviations', value: 'GMP — Good Manufacturing Practice\nBMR — Batch Manufacturing Record\nSOP — Standard Operating Procedure\nQA — Quality Assurance\nQC — Quality Control\nCAPA — Corrective and Preventive Action\nIPC — In-Process Control\nOOS — Out of Specification\nOOT — Out of Trend\nLOTO — Lock Out Tag Out\nPPE — Personal Protective Equipment\nRSD — Relative Standard Deviation\nCoA — Certificate of Analysis\nFEFO — First Expiry First Out' },
      { field: 'precautions',            label: 'Precautions / PPE / Safety',  value: '1. Wear appropriate PPE at all times: safety goggles, powder-handling mask (N95 minimum), nitrile gloves, and anti-static lab coat.\n2. Ensure all equipment has been cleaned and released by QA before use (check "CLEANED" status tag).\n3. Verify LOTO procedure has been followed before any equipment maintenance.\n4. Do not proceed if environmental monitoring alarms are active.\n5. Report any spills, exposure incidents, or equipment malfunctions immediately to the shift supervisor.\n6. Handle potent compounds in designated containment areas with appropriate engineering controls.' },
      { field: 'deviations_exceptions',  label: 'Deviation Handling',          value: 'Any deviation from this SOP must be documented immediately in the deviation log and reported to the QA department within 1 hour of occurrence. Do NOT proceed with the next step until QA provides written disposition.\n\nDeviation categories:\n— Minor: Documentation error, recoverable without impact on product quality.\n— Major: Process parameter excursion, equipment failure, or contamination risk.\n— Critical: Any deviation that directly impacts product safety or efficacy.\n\nAll deviations must reference this SOP number and version in the deviation report.' },
      { field: 'records_logs',           label: 'Records to Be Generated',     value: '1. Batch Manufacturing Record (BMR) — completed in real-time during execution.\n2. Equipment Usage Logbook — entry before and after each use.\n3. In-Process Control (IPC) Results Sheet — at each defined sampling point.\n4. Environmental Monitoring Log — temperature and humidity at start and end.\n5. Cleaning Record — post-activity cleaning verification.\n6. Training Acknowledgement Form — for any new or revised procedure.\n\nAll records must be retained as per the document retention SOP (minimum 5 years or product shelf life + 1 year, whichever is longer).' },
      { field: 'attachments_references', label: 'Attachments & References',    value: 'Related Documents:\n— SOP-PRD-001: General Production Procedures\n— SOP-CAL-003: Equipment Calibration and Verification\n— SOP-CLN-007: Cleaning Validation Protocol\n— SOP-TRN-012: Training and Competency Assessment\n— BMR Template: Current approved version\n— Risk Assessment: RA-2026-015\n— Annexure A: Process Flow Diagram\n— Annexure B: Equipment Layout Drawing\n— Annexure C: Sampling Plan Template' },
    ]
  },

  document: {
    summary: 'AI suggested document metadata and content based on GMP documentation hierarchy and controlled document best practices.',
    suggestions: [
      { field: 'title',         label: 'Document Title', value: 'Equipment Calibration and Preventive Maintenance Program — Quality Control Laboratory' },
      { field: 'description',   label: 'Description',    value: 'This document establishes the calibration and preventive maintenance program for all quality control laboratory instruments including HPLC systems, UV-Vis spectrophotometers, analytical balances, dissolution apparatus, and pH meters. It defines calibration intervals, acceptance criteria, out-of-tolerance procedures, and documentation requirements to ensure all instruments are maintained in a qualified state for GMP testing activities.' },
      { field: 'applicable_to', label: 'Applicable To',  value: 'Quality Control Laboratory, Microbiology Laboratory, Stability Chamber Operations, Instrument Calibration Team, and all analysts using laboratory instruments for GMP testing. Also applicable to contract laboratories performing testing on behalf of this facility under an approved quality agreement.' },
    ]
  },

  /* ============================================================
   * WMS — Smart Pharma Warehouse Insights
   * ============================================================ */
  wms: {
    summary: 'AI analysed your warehouse data and generated actionable insights to improve inventory efficiency, GMP storage compliance, and dispatch readiness.',
    suggestions: [
      {
        field: 'inventory_optimization',
        label: 'Inventory Optimisation',
        value: 'Apply FEFO — dispatch materials with nearest expiry date first to reduce waste and ensure patient safety|Separate API, excipients, and packaging materials in dedicated GMP-compliant zones|Consolidate partial pallets in Zone 3 and Zone 4 to free up 12–15% rack space|Flag materials with QC test pending — do not issue to production until QA clearance is received|Review BOM-based RM requirement weekly against current stock to avoid production stoppages'
      },
      {
        field: 'smart_alerts',
        label: 'Smart Alerts',
        value: 'AGING: Paracetamol API (RM001) and Starch Excipient (RM003) stored beyond 30 days — schedule re-test before next batch issuance|CAPACITY: Warehouse nearing 80% utilisation — plan inter-warehouse transfer or dispatch within 48 hours|TEMPERATURE RISK: Materials in Zone 2 are outside cold-chain area — verify storage conditions meet stability requirements|REPLENISHMENT: Alu-Alu foil and carton stock running low — verify against upcoming batch packaging plan'
      },
      {
        field: 'workflow_suggestions',
        label: 'Workflow Suggestions',
        value: 'Putaway: API and potent materials to Zone A (temperature controlled), Excipients to Zone B, Packaging to Zone C|Group materials by batch number and product for faster picking during dispensing operations|Cross-dock inward materials already linked to a batch manufacturing order — skip storage, route directly to dispensing area|Run daily cycle counts on high-movement zones (API, excipients) and weekly on packaging zones|Scan material barcodes at GRN to auto-assign WMS location and update batch traceability records'
      },
      {
        field: 'ai_forecast',
        label: 'Demand and Capacity Forecast',
        value: 'Projected warehouse capacity in 7 days: ~87% — plan outward movement or transfer now|Top moving materials: Paracetamol API (RM001), Microcrystalline Cellulose (RM002), Alu-Alu Foil (PM005)|Estimated batch output from current RM stock: ~3.2 Lakh tablets (Paracetamol), ~1.8 Lakh capsules (Amoxicillin)|WH002 (Surat plant) has oldest material lots — prioritise for dispensing or inter-plant transfer|Suggest transferring 15% of WH001 (Ahmedabad) stock to WH003 (Rajkot) to balance warehouse utilisation'
      },
    ]
  },

  maintenance: {
    summary: 'AI generated a preventive maintenance plan based on equipment type and GMP maintenance requirements.',
    suggestions: [
      { field: 'title',       label: 'Maintenance Title',     value: 'Preventive Maintenance — V-Blender (EQ-VB-003) — Monthly PM Cycle' },
      { field: 'description', label: 'Maintenance Procedure', value: '1. Isolate equipment from power supply following LOTO procedure (SOP-ENG-004).\n2. Clean all accessible surfaces with approved cleaning agent (IPA 70%).\n3. Inspect wear parts: impeller seals, bearing assemblies, discharge valve gaskets, safety interlocks.\n4. Lubricate all moving parts with food-grade lubricant as per manufacturer specification (see equipment manual Section 7.3).\n5. Check and verify impeller speed using calibrated tachometer — must be within tolerance of set point.\n6. Inspect electrical connections, control panel, and emergency stop function.\n7. Verify safety guard interlocks are functional.\n8. Perform functional test run (empty) for 5 minutes at low, medium, and high speed.\n9. Record all observations in the equipment maintenance logbook.\n10. Update preventive maintenance tracker and schedule next PM date.\n11. Affix "MAINTAINED" status tag with date, technician name, and next due date.\n12. Release equipment for production use after QA sign-off on maintenance record.' },
    ]
  },

  bmr: {
    summary: 'AI analysed the recipe and product specifications to auto-populate BMR parameters based on historical batch data and GMP requirements.',
    suggestions: [
      { field: 'yield_check',    label: 'Yield Expectation',           value: 'Based on historical batch data for this product, expected yield is 96–99%. Yield below 95% should trigger a formal deviation investigation per SOP-DEV-001. Yield above 101% should also be investigated for potential dispensing or calculation errors.' },
      { field: 'critical_steps', label: 'Critical Process Parameters', value: '1. Granulation: Water addition rate controlled, granulation time within approved range, impeller speed 150 RPM nominal.\n2. Blending: Blender RPM 25 nominal, blend time 20 minutes nominal, load capacity 50–70%.\n3. Compression: Tablet weight 500 mg nominal, hardness 80–120 N, thickness 5.0 mm nominal, friability NMT 1.0%.\n4. Coating: Inlet temperature 55 degrees C nominal, spray rate 8.0 g/min nominal, pan speed 8 RPM nominal, outlet temperature 40 degrees C nominal.' },
      { field: 'ipc_notes',      label: 'IPC Recommendations',         value: 'In-Process Checks Schedule:\n— During compression: Sample 20 tablets every 30 minutes for weight variation, hardness, thickness, and friability.\n— During blending: Collect 10 samples (stratified) at the end of blend time for blend uniformity (RSD NMT 5%).\n— During coating: Check weight gain every 15 minutes (target: 3% nominal).\n— During granulation: Monitor LOD every 10 minutes (target: 1.5–2.5%).\n\nAll IPC results to be recorded in the BMR in real-time. Any result outside the specification triggers an immediate hold and QA notification.' },
    ]
  },

  training: {
    summary: 'AI generated training content recommendations based on GMP training requirements (21 CFR Part 211, EU GMP Annex).',
    suggestions: [
      { field: 'learning_objectives', label: 'Learning Objectives',  value: '1. Understand the regulatory requirements applicable to this role (21 CFR 211, EU GMP, ICH Q7).\n2. Demonstrate correct execution of the procedure as per the latest approved SOP version.\n3. Identify and immediately report any deviations, non-conformances, or safety incidents.\n4. Complete all documentation accurately, legibly, and in real-time (Good Documentation Practices).\n5. Understand data integrity principles (ALCOA+) and their application in daily tasks.' },
      { field: 'assessment_criteria', label: 'Assessment Criteria',  value: 'Written Assessment: Pass mark 80% (minimum). Practical Assessment: Demonstrate competency in all critical steps under supervisor observation. Re-training: Mandatory if score below threshold, or if a deviation related to this topic occurs within the role. Annual refresher: All personnel must complete within 30 days of anniversary.' },
      { field: 'training_frequency',  label: 'Training Frequency',   value: 'Initial: On hire, before performing any GMP activity unsupervised. Annual refresher: Within 30 days of training anniversary. SOP revision: Within 14 days of effective date of revised SOP. Post-deviation: Within 7 days of deviation closure if training gap identified as contributing factor. New equipment/process: Before first use.' },
    ]
  },
};

@Injectable({ providedIn: 'root' })
export class AiAssistantService {

  getSuggestions(context: string, _input?: any): Observable<AiResponse> {
    const response = STATIC_RESPONSES[context] ?? {
      summary: 'AI analysed the context and generated recommendations based on industry best practices and GMP guidelines.',
      suggestions: [
        { field: 'recommendation', label: 'AI Recommendation', value: 'Based on the provided context, the AI suggests reviewing the relevant SOPs, historical records, and regulatory guidelines before proceeding. Consult the QA team for any clarifications.' }
      ]
    };
    return of(response).pipe(delay(1500));
  }
}
