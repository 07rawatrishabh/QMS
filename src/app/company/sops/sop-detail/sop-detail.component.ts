import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { ApiService } from '../../../service/api.service';

@Component({
  selector: 'app-sop-detail',
  templateUrl: './sop-detail.component.html',
  styleUrl: './sop-detail.component.scss',
})
export class SopDetailComponent implements OnInit {
  sop: any = null;
  loading = true;
  businessUsers: { value: string; label: string }[] = [];

  constructor(private api: ApiService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.api.getFromRoot<any>('company/businessuser/dropdown').subscribe({
      next: (res) => {
        const users = res?.data ?? res?.items ?? res ?? [];
        this.businessUsers = users.map((u: any) => ({
          value: String(u.id),
          label: u.name || u.user_name || u.employee_name || `User ${u.id}`,
        }));
      },
      error: () => {
        this.businessUsers = [];
      }
    });

    const id = this.route.snapshot.paramMap.get('id');
    this.api.get<any>(`sops/${id}`).subscribe({
      next: (data) => { this.sop = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  get procedureSteps(): any[] {
    return this.parseArray(this.sop?.procedure_steps);
  }

  get versionHistory(): any[] {
    return this.parseArray(this.sop?.version_history ?? this.sop?.change_history);
  }

  private parseArray(value: unknown): any[] {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string' && value.trim()) {
      try { const p = JSON.parse(value); return Array.isArray(p) ? p : []; } catch { return []; }
    }
    return [];
  }

  getStatusClass(status: string) {
    if (!status) return '';
    return 'status-' + status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  statusLabel(status?: string) {
    const map: Record<string, string> = {
      Draft: 'Draft', UnderReview: 'Under Review', Approved: 'Approved',
      Effective: 'Effective', Obsolete: 'Obsolete',
    };
    return map[status || ''] || status || 'Draft';
  }

  formatUser(value: any): string {
    if (!value) return '-';
    
    // If it's a string (e.g. a UUID or JSON string)
    if (typeof value === 'string') {
      if (value.startsWith('[') || value.startsWith('{')) {
        try {
          const parsed = JSON.parse(value);
          return this.formatUser(parsed);
        } catch (e) {
          // Fall through to lookup
        }
      }
      
      // Try to find the user in our businessUsers list
      const found = this.businessUsers.find(u => u.value === value);
      if (found) return found.label;
      
      return value;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return '-';
      return value.map((v: any) => {
        if (typeof v === 'object' && v !== null) {
          return v.label || v.name || v.value || JSON.stringify(v);
        }
        // If it's an ID inside an array
        const found = this.businessUsers.find(u => u.value === String(v));
        return found ? found.label : String(v);
      }).join(', ');
    }

    if (typeof value === 'object' && value !== null) {
      if ('label' in value) return value.label;
      if ('name' in value) return value.name;
      if ('value' in value) {
        const found = this.businessUsers.find(u => u.value === String(value.value));
        return found ? found.label : value.value;
      }
      return JSON.stringify(value);
    }

    return String(value);
  }

  get selectedDepartmentKey(): string {
    const type = this.sop?.department_type || this.sop?.department_name || '';
    if (type.includes('Production')) return 'Production';
    if (type.includes('QC') || type.includes('Quality Control')) return 'QC';
    if (type.includes('QA') || type.includes('Quality Assurance')) return 'QA';
    if (type.includes('Warehouse') || type.includes('Store')) return 'Warehouse';
    if (type.includes('Engineering') || type.includes('Maintenance')) return 'Engineering';
    if (type.includes('Cleaning')) return 'Cleaning';
    if (type.includes('Training')) return 'Training';
    return 'General';
  }

  get departmentSections(): any[] {
    const sections: Record<string, any[]> = {
      Production: [
        {
          title: 'Production Data',
          fields: [
            { label: 'Batch Number', control: 'batch_number' },
            { label: 'Equipment ID', control: 'equipment_id' },
            { label: 'Process Parameters', control: 'process_parameters' },
            { label: 'Yield', control: 'yield' },
          ],
        },
      ],
      QC: [
        {
          title: 'QC Data',
          fields: [
            { label: 'Test Method', control: 'test_method' },
            { label: 'Instrument Used', control: 'instrument_used' },
            { label: 'Calibration Status', control: 'calibration_status' },
            { label: 'Result Format', control: 'result_format' },
          ],
        },
      ],
      QA: [
        {
          title: 'QA Data',
          fields: [
            { label: 'Deviation ID', control: 'deviation_id' },
            { label: 'CAPA', control: 'capa' },
            { label: 'Risk Level', control: 'risk_level' },
            { label: 'Audit Findings', control: 'audit_findings' },
          ],
        },
      ],
      Warehouse: [
        {
          title: 'Warehouse Data',
          fields: [
            { label: 'Storage Location', control: 'storage_location' },
            { label: 'Temperature', control: 'temperature' },
            { label: 'Material Code', control: 'material_code' },
            { label: 'FEFO / FIFO', control: 'fefo_fifo' },
          ],
        },
      ],
      Engineering: [
        {
          title: 'Engineering Data',
          fields: [
            { label: 'Machine ID', control: 'machine_id' },
            { label: 'Maintenance Schedule', control: 'maintenance_schedule' },
            { label: 'Calibration Frequency', control: 'calibration_frequency' },
            { label: 'Remarks', control: 'additional_notes' },
          ],
        },
      ],
      Cleaning: [
        {
          title: 'Cleaning Data',
          fields: [
            { label: 'Cleaning Agent', control: 'cleaning_agent' },
            { label: 'Contact Time', control: 'contact_time' },
            { label: 'Cleaning Validation', control: 'cleaning_validation' },
            { label: 'Remarks', control: 'additional_notes' },
          ],
        },
      ],
      Training: [
        {
          title: 'Training Data',
          fields: [
            { label: 'Employee Name', control: 'employee_name' },
            { label: 'Training Status', control: 'training_status' },
            { label: 'Certification Date', control: 'certification_date', type: 'date' },
            { label: 'Remarks', control: 'additional_notes' },
          ],
        },
      ],
      General: [
        {
          title: 'General Department Data',
          fields: [
            { label: 'Remarks', control: 'additional_notes' },
            { label: 'Department Head', control: 'department_head_name' },
            { label: 'Responsible Person', control: 'prepared_by_name' },
            { label: 'Review Owner', control: 'reviewed_by_name' },
          ],
        },
      ],
    };

    return sections[this.selectedDepartmentKey] || sections['General'];
  }
}
