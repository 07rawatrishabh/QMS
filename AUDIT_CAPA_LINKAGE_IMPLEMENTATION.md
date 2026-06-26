# Audit Finding → CAPA Linkage Implementation

## Overview
Implemented bidirectional linkage between Audit Findings and CAPAs to ensure proper tracking and closure of audit nonconformities.

## Changes Made

### 1. Frontend Changes

#### A. Audit Detail Component (`audit-detail.component.ts`)
**Added:**
- `capa_id` and `capa_title` fields to `Finding` interface
- `createCapaFromFinding(finding: Finding)` method - Creates CAPA with pre-filled data from audit finding
- `viewCapa(capaId: number)` method - Navigate to linked CAPA

**Functionality:**
- When creating CAPA from finding, passes query parameters:
  - `source_type`: 'Audit'
  - `source_no`: audit_id
  - `title`: Auto-generated title with finding type and clause
  - `root_cause`: Finding description
  - `owner`: Lead auditor
  - `audit_id`: Audit record ID
  - `audit_finding_id`: Finding record ID

#### B. Audit Detail Template (`audit-detail.component.html`)
**Added:**
- "Create CAPA" button for Major NC and Minor NC findings (only if no CAPA linked yet)
- Visual indicator showing linked CAPA with clickable link
- "View CAPA" button when finding is already linked to a CAPA
- Link icon and styling to show connection status

**UI Features:**
- Button only appears for Major NC and Minor NC (not for Observations or OFI)
- Once CAPA is created, button is replaced with link to view the CAPA
- Green link indicator shows "Linked to CAPA: [CAPA Title]"

#### C. CAPA Form Component (`capa-form.component.ts`)
**Enhanced:**
- Added handling for `audit_id` and `audit_finding_id` query parameters
- Dynamically adds form controls when creating CAPA from audit finding
- Pre-fills all relevant fields from audit finding data

#### D. CAPA Detail Component (`capa-detail.component.ts`)
**Enhanced:**
- Added logic to load and display source audit in related records
- Shows audit linkage in the related records section
- Bidirectional navigation between Audit and CAPA

## Backend Requirements

To complete this implementation, the backend needs to:

### 1. Database Schema Updates

#### Audit Findings Table
```sql
ALTER TABLE audit_findings ADD COLUMN capa_id INTEGER;
ALTER TABLE audit_findings ADD COLUMN capa_title VARCHAR(500);
ALTER TABLE audit_findings ADD CONSTRAINT fk_audit_finding_capa 
  FOREIGN KEY (capa_id) REFERENCES capas(id) ON DELETE SET NULL;
```

#### CAPAs Table
```sql
ALTER TABLE capas ADD COLUMN audit_id INTEGER;
ALTER TABLE capas ADD COLUMN audit_finding_id INTEGER;
ALTER TABLE capas ADD CONSTRAINT fk_capa_audit 
  FOREIGN KEY (audit_id) REFERENCES audits(id) ON DELETE SET NULL;
ALTER TABLE capas ADD CONSTRAINT fk_capa_audit_finding 
  FOREIGN KEY (audit_finding_id) REFERENCES audit_findings(id) ON DELETE SET NULL;
```

### 2. API Endpoints to Update

#### POST /api/capas
**Update to:**
- Accept `audit_id` and `audit_finding_id` in request body
- When CAPA is created with `audit_finding_id`, automatically update the finding record:
  ```javascript
  if (audit_finding_id) {
    await AuditFinding.update(
      { 
        capa_id: newCapa.id,
        capa_title: newCapa.title 
      },
      { where: { id: audit_finding_id } }
    );
  }
  ```

#### GET /api/capas/:id
**Update to:**
- Include `audit_id` and `audit_finding_id` in response
- Optionally include audit details in response

#### GET /api/audits/:id
**Update to:**
- Include `capa_id` and `capa_title` in findings array

#### PUT /api/audits/:id/findings/:findingId
**Update to:**
- Return updated finding with `capa_id` and `capa_title` if linked

## User Workflow

### Creating CAPA from Audit Finding

1. **Auditor records findings** during audit execution (Phase 2: In Progress)
2. **For Major NC or Minor NC**, auditor clicks "Create CAPA" button
3. **System navigates** to CAPA form with pre-filled data:
   - Title: "CAPA for Audit Finding: Major NC - 8.4.1"
   - Source Type: Audit
   - Source No: AUD-2024-001
   - Root Cause: [Finding description]
   - Owner: [Lead Auditor]
4. **User completes** remaining CAPA fields (corrective action, preventive action, due date)
5. **On save**, backend:
   - Creates CAPA record
   - Updates audit finding with `capa_id` and `capa_title`
6. **Finding now shows** green link: "Linked to CAPA: [CAPA Title]"

### Viewing Linked Records

**From Audit:**
- Each finding shows linked CAPA with clickable link
- Click "View CAPA" button or link to navigate to CAPA detail

**From CAPA:**
- Related Records section shows source audit
- Click audit link to navigate back to audit detail

## Benefits

1. **Traceability**: Complete audit trail from finding to CAPA to closure
2. **Compliance**: Ensures all Major/Minor NCs have documented corrective actions
3. **Efficiency**: Auto-population reduces data entry and errors
4. **Visibility**: Clear visual indicators of linkage status
5. **Navigation**: Easy bidirectional navigation between related records

## Testing Checklist

- [ ] Create audit and add findings
- [ ] Click "Create CAPA" on Major NC finding
- [ ] Verify CAPA form is pre-filled correctly
- [ ] Save CAPA and verify finding shows link
- [ ] Click CAPA link from finding and verify navigation
- [ ] View CAPA detail and verify audit appears in related records
- [ ] Verify "Create CAPA" button disappears after CAPA is linked
- [ ] Verify button only appears for Major NC and Minor NC
- [ ] Test with multiple findings and multiple CAPAs
- [ ] Verify backend updates both tables correctly

## Future Enhancements

1. **Auto-close finding** when linked CAPA is approved
2. **Prevent audit closure** if Major NCs don't have linked CAPAs
3. **CAPA effectiveness check** linked back to audit finding closure
4. **Bulk CAPA creation** from multiple findings
5. **Dashboard widget** showing open findings without CAPAs
6. **Email notifications** when CAPA is created from finding
7. **Audit report** showing all findings with CAPA status

## Notes

- Only Major NC and Minor NC findings show "Create CAPA" button
- Observations and OFI can optionally have CAPAs but button is not shown by default
- Multiple CAPAs can reference the same audit, but each finding can only link to one CAPA
- If CAPA is deleted, finding's `capa_id` should be set to NULL (ON DELETE SET NULL)
