# SOP Form — Complete Guide
# SOP Form — Complete Guide

## What is an SOP?

A Standard Operating Procedure (SOP) is a documented, step-by-step instruction that describes how a specific task or process must be carried out. SOPs exist to ensure consistency, safety, and compliance — every person performing the same task should follow the same procedure and produce the same result.

In this system, an SOP is a controlled document. That means it goes through a formal lifecycle (Draft → Review → Approved → Effective), it is versioned, and once approved it cannot be changed without creating a new revision.

---

## Before You Start — New SOP or Revision?

When you open the form to create a new SOP, the first thing you see is a choice:

**New SOP** — Use this when you are documenting a procedure that does not exist yet. The version starts at 1 and there is no parent reference.

**Revision of Existing SOP** — Use this when an existing SOP needs to be updated, corrected, or replaced. This unlocks the "Replaces / Supersedes SOP" field so you can link the new SOP to the old one. The old SOP should eventually be marked Obsolete once the new one is Effective.

> If you are editing an existing SOP record, this toggle does not appear. The form opens directly with the saved data.

---

## A. Document Control

This section captures the identity and lifecycle metadata of the SOP. It is the most important section — get these right first.

**SOP Number** (`document_id`) — Required
The unique code that identifies this SOP across the system. Use a consistent naming convention for your organisation, for example `SOP-QA-001` or `SOP-PROD-012`. This number is used when referencing the SOP in other documents, audits, and training records.

**SOP Title** (`title`) — Required
A short, clear name for the procedure. It should describe what the SOP covers without being vague. Good example: "Cleaning of Tablet Compression Equipment". Bad example: "Cleaning Procedure".

**Version Number** (`version`) — Required
Starts at 1 for a new SOP. Each time a revision is approved and replaces the previous version, this number increases by 1. Do not skip numbers or use decimals — keep it simple and sequential.

**Status** (`status`) — Required
The current lifecycle state of the SOP. The available states are:

- `Draft` — The SOP is being written. It is not yet in use. Fully editable.
- `Under Review` — The SOP has been submitted for technical or quality review. Still editable.
- `Approved` — The SOP has been formally signed off. The record is now locked. No further edits are allowed.
- `Effective` — The SOP is live and being actively used. Also locked.
- `Obsolete` — The SOP has been retired and is no longer in use.

Once a record reaches Approved or Effective status, the entire form is locked. To make any change, you must create a new revision.

**Department** (`department_id`) — Required
The department that owns and is responsible for this SOP. This also controls which department-specific fields appear in Section J. Choose carefully — changing the department later will reset those fields.

**Effective Date** (`effective_from`)
The date from which this SOP is considered active and must be followed. Leave blank if the SOP is still in Draft or Review.

**Review Date** (`review_due_on`)
The date by which this SOP must be reviewed again to confirm it is still accurate and relevant. This is typically calculated from the Effective Date plus the Review Frequency set in Section K.

**Page Number** (`page_number`)
The total number of pages in the printed version of this SOP. Used for physical document control — if a printed copy has fewer pages than this number, it is incomplete.

**Replaces / Supersedes SOP** (`supersedes`) — Revision mode only
Search for and select the previous SOP that this new version replaces. The system stores the SOP Number of the parent. This creates a traceable chain between versions so auditors can follow the history of a procedure over time.

**Purpose** (`description`) — Required
Explain why this SOP exists. What problem does it solve? What outcome does it ensure? This is not a description of the steps — it is the reason the procedure was written. Example: "To ensure that all tablet compression equipment is cleaned to a validated standard between product batches, preventing cross-contamination."

**Scope** (`applicable_to`)
Define the boundaries of this SOP. Where does it apply? Who must follow it? What equipment, products, or processes does it cover? Example: "Applies to all operators in the Production department working with tablet compression machines. Does not apply to granulation or coating equipment."

---

## B. Responsibility

This section records the people involved in creating and approving this SOP. These names appear on the printed document and are part of the audit trail.

**Prepared By** (`prepared_by`) — The person who wrote the SOP. Usually the process owner or a subject matter expert.

**Reviewed By** (`reviewed_by`) — The person who checked the SOP for technical accuracy. Usually a senior colleague or QA representative.

**Approved By** (`approved_by`) — The person with the authority to formally release this SOP. Usually a department head or QA manager.

**Department Head** (`department_head`) — The head of the department that owns this SOP. May be the same as Approved By in smaller organisations.

---

## C. Definitions

**Technical Terms and Abbreviations** (`definitions`)
List any acronyms, abbreviations, or technical terms used in this SOP that a reader might not know. Write each one on a new line or separated by semicolons. Example: `FEFO = First Expiry First Out; PPE = Personal Protective Equipment; IPA = Isopropyl Alcohol`.

This section is especially important for SOPs that will be read by new staff or people from other departments.

---

## D. Procedure Steps

This is the core of the SOP — the actual instructions. Each step is a separate entry. You can add as many steps as needed and remove any that are not required. Steps are numbered automatically but you can edit the number.

Each step has four fields:

**Step Number** (`step_number`) — The sequence number of this step. Steps are renumbered automatically when one is removed.

**Responsible Role** (`responsible_role`) — The job role that must carry out this step. Use role names, not personal names, so the SOP remains valid even when staff change. Example: `Operator`, `QA Officer`, `Warehouse Supervisor`.

**Expected Output** (`expected_output`) — What should be true or observable after this step is completed? This is how you verify the step was done correctly. Example: `Equipment surface is visually clean with no residue`, `Batch record entry is signed and dated`.

**Step Description** (`step_description`) — The full instruction for this step. Be specific. Include quantities, times, temperatures, equipment settings, and any critical parameters. Avoid vague language like "clean thoroughly" — instead write "wipe all surfaces with a lint-free cloth soaked in 70% IPA, allow 5 minutes contact time".

> Tip: Write steps in the order they must be performed. If a step must not be skipped or reordered, say so explicitly in the description.

---

## E. Precautions / Safety

**Precautions / PPE / Safety Measures** (`precautions`)
List everything the operator must know or do before starting the procedure to protect themselves and others. Include:
- Required PPE (gloves, goggles, lab coat, respirator, etc.)
- Hazardous materials warnings
- Environmental controls (ventilation, temperature, humidity)
- Equipment safety checks

Example: "Wear nitrile gloves and safety goggles at all times. Ensure the extraction fan is running before handling cleaning agents. Do not mix IPA with bleach-based products."

---

## F. Deviations / Exceptions

**Deviation Handling** (`deviations_exceptions`)
Describe what should happen if something goes wrong or the process cannot be followed as written. This is not about fixing the SOP — it is about what the operator should do in the moment. Include:
- Who to notify (supervisor, QA)
- How to document the deviation
- Whether to stop the process or continue with caution
- Any immediate corrective actions

Example: "If the equipment fails the pre-use check, stop the process immediately, tag the equipment as Out of Service, and notify the Engineering department. Raise a deviation report in the QMS before resuming."

---

## G. Records / Logs

**Records to Be Generated** (`records_logs`)
List every record that must be created as evidence that this SOP was followed. This is critical for regulatory compliance and internal audits. Include:
- Batch records or logbook entries
- Electronic system entries
- Labels or tags applied to equipment or materials
- Signatures required

Example: "Complete the Equipment Cleaning Log (Form QA-012). Enter the cleaning date, operator name, and batch number in the Production System. Attach the completed log to the batch record."

---

## H. Attachments / References

**Attachments and Related References** (`attachments_references`)
List any documents that support this SOP or that the operator should refer to. Include:
- Related SOPs (e.g. the SOP for equipment setup that must be completed before this one)
- Regulatory guidelines or standards this SOP complies with
- Forms or templates referenced in the procedure
- Validation reports or qualification documents

Example: "SOP-ENG-004 Equipment Qualification; Form QA-012 Cleaning Log; ICH Q7 GMP Guidelines Section 6."

---

## I. Change Control / Version History

Every time this SOP is saved or revised, a version history entry is recorded. This creates a complete audit trail of every change ever made to the document.

**Previous versions** are shown as a read-only list at the top of this section. You cannot edit them.

**The current entry** (the editable row at the bottom) captures the change being made right now:

- **Version** — The version number of this entry. Should match the Version Number in Section A.
- **Change Summary** — A clear description of what changed and why. Be specific. "Updated step 3 to reflect new cleaning agent following supplier change" is good. "Minor updates" is not acceptable.
- **Date** — The date this version was created or approved.
- **Approved By** — The person who approved this version.

> The version history is permanent. Once saved, entries cannot be deleted or modified.

---

## J. Department-Specific Data

This section adapts based on the department selected in Section A. It captures additional data that is relevant to that department's regulatory or operational requirements.

**Production** — Batch Number, Equipment ID, Process Parameters, Yield
Used to link the SOP to specific production equipment and batch outputs.

**QC (Quality Control)** — Test Method, Instrument Used, Calibration Status, Result Format
Used to document the analytical method and instrument details for testing procedures.

**QA (Quality Assurance)** — Deviation ID, CAPA, Risk Level, Audit Findings
Used to link the SOP to quality events, corrective actions, and risk assessments.

**Warehouse** — Storage Location, Temperature, Material Code, FEFO/FIFO
Used to capture storage conditions and material handling rules.

**Engineering** — Machine ID, Maintenance Schedule, Calibration Frequency, Remarks
Used to link the SOP to specific equipment and its maintenance programme.

**Cleaning** — Cleaning Agent, Contact Time, Cleaning Validation, Remarks
Used to document validated cleaning parameters for compliance purposes.

**Training** — Employee Name, Training Status, Certification Date, Remarks
Used when the SOP itself is a training record or competency assessment.

**General** — Remarks, Department Head, Responsible Person, Review Owner
A catch-all for departments that do not fit the above categories.

---

## K. Control Settings

These three settings control how the SOP is managed after it is published.

**Training Required** (`training_required`)
When this is turned on, the system will require that any user be marked as trained on this SOP before they are allowed to issue or use it. Turn this on for any procedure where untrained use could cause harm, contamination, or regulatory non-compliance.

**Review Frequency** (`review_frequency_months`)
How often this SOP must be reviewed and reconfirmed as current and accurate. The default is 12 months (annually). High-risk or frequently changing procedures may need a shorter cycle (e.g. 6 months). Stable, low-risk procedures may be reviewed every 24 months. This value is used to calculate the Review Date in Section A.

**Issue Log Required** (`print_issue_log_required`)
When this is turned on, every time a copy of this SOP is printed or issued to a user, the system logs it. This creates a traceable record of who has a copy, when they received it, and which version they are working from. Required for controlled document environments and GMP compliance.

---

## L. Attachments

**Supporting File** (file upload)
Upload a single file that accompanies this SOP. This could be a PDF of the full printed document, a diagram, a form template, a photo of equipment setup, or any other supporting material. The file is stored against this SOP record and is accessible from the SOP detail view.

Accepted formats depend on your system configuration. Keep file sizes reasonable — large files slow down the system for all users.

---

## How the Workflow Works

### Creating a new SOP

1. Select "New SOP" at the top of the form.
2. Fill in Section A — at minimum the SOP Number, Title, Version (1), Status (Draft), Department, and Purpose.
3. Complete the remaining sections relevant to your procedure.
4. Add at least one procedure step in Section D.
5. Fill in the version history entry in Section I with a summary like "Initial version".
6. Save as Draft. You can return and edit it at any time while it is in Draft or Under Review.
7. When ready, change the status to Under Review and save. A reviewer will check the content.
8. Once reviewed and approved, change the status to Approved. The record locks.
9. When the SOP goes live, change the status to Effective.

### Revising an existing SOP

1. Open the Add SOP form and select "Revision of Existing SOP".
2. In the "Replaces / Supersedes SOP" field, search for and select the SOP being replaced.
3. Use the same SOP Number as the original (or your organisation's convention for revised documents).
4. Set the Version Number to the next number (e.g. if the old SOP was version 2, set this to 3).
5. Copy or rewrite the content with the required changes.
6. In Section I, describe exactly what changed and why.
7. Follow the same approval workflow as a new SOP.
8. Once the new revision is Effective, go back to the old SOP and change its status to Obsolete.

### What happens when an SOP is locked?

Once an SOP reaches Approved or Effective status, the entire form becomes read-only. You will see a lock banner at the top of the form. You cannot edit any field, add steps, or change settings. This is intentional — it protects the integrity of approved documents.

The only way to make changes is to create a new revision as described above.

---

## Common Mistakes to Avoid

- Using personal names instead of role names in procedure steps — staff change, roles do not.
- Leaving the Purpose field vague — "To describe the cleaning process" is not a purpose, it is a description of the document itself.
- Not filling in the Change Summary in version history — "Updated" tells an auditor nothing.
- Setting the status to Approved before the content is actually reviewed — once locked, you cannot fix typos without a full revision.
- Forgetting to mark the old SOP as Obsolete after a revision goes Effective — this leaves two active versions in the system.
- Uploading a file and assuming it replaces the form fields — the file is a supplement, not a substitute. All key information must be in the form fields.
