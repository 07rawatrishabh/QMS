import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { ApiService } from '../../service/api.service';
import { Department, Role } from '../../models';
import { DepartmentLookupService } from '../../service/department-lookup.service';

interface Feature {
  key: string;
  label: string;
  platform: string;
  service: string;
}

interface Permission {
  view: boolean;
  create: boolean;
  approve: boolean;
}

interface Cell {
  deptId: number;
  roleId: number;
  perm: Permission;
}

interface Row {
  feature: Feature;
  cells: Cell[];
}

interface DeptGroup {
  dept: Department;
  roles: Role[];
}

@Component({
  selector: 'app-access-control',
  templateUrl: './access-control.component.html',
  styleUrl: './access-control.component.scss',
})
export class AccessControlComponent implements OnInit {
  readonly ALL_FEATURES: Feature[] = [
    { key: 'WEB|ORGANIZATIONS',      label: 'WEB - ORGANIZATIONS',      platform: 'WEB', service: 'Master Data Service' },
    { key: 'WEB|SITES',              label: 'WEB - SITES',              platform: 'WEB', service: 'Master Data Service' },
    { key: 'WEB|DEPARTMENTS',        label: 'WEB - DEPARTMENTS',        platform: 'WEB', service: 'Master Data Service' },
    { key: 'WEB|MATERIALS',          label: 'WEB - MATERIALS',          platform: 'WEB', service: 'Master Data Service' },
    { key: 'WEB|PROCESSES',          label: 'WEB - PROCESSES',          platform: 'WEB', service: 'Master Data Service' },
    { key: 'WEB|EQUIPMENT',          label: 'WEB - EQUIPMENT',          platform: 'WEB', service: 'Master Data Service' },
    { key: 'WEB|USERS',              label: 'WEB - USERS',              platform: 'WEB', service: 'Master Data Service' },
    { key: 'WEB|ROLES',              label: 'WEB - ROLES',              platform: 'WEB', service: 'Master Data Service' },
    { key: 'WEB|PURCHASE',           label: 'WEB - PURCHASE',           platform: 'WEB', service: 'Transaction Service' },
    { key: 'WEB|GRN',                label: 'WEB - GRN',                platform: 'WEB', service: 'Transaction Service' },
    { key: 'WEB|DISPENSING',         label: 'WEB - DISPENSING',         platform: 'WEB', service: 'Transaction Service' },
    { key: 'WEB|BATCH MANUFACTURING',label: 'WEB - BATCH MANUFACTURING',platform: 'WEB', service: 'Transaction Service' },
    { key: 'WEB|PACKING',            label: 'WEB - PACKING',            platform: 'WEB', service: 'Transaction Service' },
    { key: 'WEB|TRANSFERS',          label: 'WEB - TRANSFERS',          platform: 'WEB', service: 'Transaction Service' },
    { key: 'WEB|RELEASE',            label: 'WEB - RELEASE',            platform: 'WEB', service: 'Transaction Service' },
    { key: 'WEB|DISPATCH',           label: 'WEB - DISPATCH',           platform: 'WEB', service: 'Transaction Service' },
    { key: 'WEB|DEVIATION',          label: 'WEB - DEVIATION',          platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|CAPA',               label: 'WEB - CAPA',               platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|CHANGE CONTROL',     label: 'WEB - CHANGE CONTROL',     platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|OOS OOT',            label: 'WEB - OOS/OOT',            platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|COMPLAINTS',         label: 'WEB - COMPLAINTS',         platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|RECALL',             label: 'WEB - RECALL',             platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|AUDIT MANAGEMENT',   label: 'WEB - AUDIT MANAGEMENT',   platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|RISK MANAGEMENT',    label: 'WEB - RISK MANAGEMENT',    platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|QUALITY EVENTS',     label: 'WEB - QUALITY EVENTS',     platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|MAINTENANCE',        label: 'WEB - MAINTENANCE',        platform: 'WEB', service: 'QMS Service' },
    { key: 'WEB|AUDIT TRAIL',        label: 'WEB - AUDIT TRAIL',        platform: 'WEB', service: 'Compliance Service' },
    { key: 'WEB|ACCESS CONTROL',     label: 'WEB - ACCESS CONTROL',     platform: 'WEB', service: 'Compliance Service' },
    { key: 'WEB|RETENTION',          label: 'WEB - RETENTION',          platform: 'WEB', service: 'Compliance Service' },
    { key: 'WEB|VALIDATION STATE',   label: 'WEB - VALIDATION STATE',   platform: 'WEB', service: 'Compliance Service' },
    { key: 'WEB|TRAINING GATE',      label: 'WEB - TRAINING GATE',      platform: 'WEB', service: 'Compliance Service' },
    { key: 'WEB|SPECIFICATIONS',     label: 'WEB - SPECIFICATIONS',     platform: 'WEB', service: 'Document Service' },
    { key: 'WEB|BMR BPR TEMPLATES',  label: 'WEB - BMR/BPR TEMPLATES',  platform: 'WEB', service: 'Document Service' },
    { key: 'WEB|CONTROLLED COPIES',  label: 'WEB - CONTROLLED COPIES',  platform: 'WEB', service: 'Document Service' },
  ];

  departments: Department[] = [];
  roles: Role[] = [];
  allGroups: DeptGroup[] = [];
  permMap = new Map<string, Permission>();

  filterFeature = '';
  filterDeptId: number | null = null;

  displayedFeatures: Feature[] = [];
  displayedGroups: DeptGroup[] = [];
  rows: Row[] = [];
  loading = true;
  page = 1;
  pageSize = 5;

  get paginatedRows(): Row[] {
    const start = (this.page - 1) * this.pageSize;
    return this.rows.slice(start, start + this.pageSize);
  }

  constructor(
    private api: ApiService,
    private snack: MatSnackBar,
    private departmentLookup: DepartmentLookupService
  ) {}

  ngOnInit() {
    this.displayedFeatures = [...this.ALL_FEATURES];
    this.departmentLookup.getDepartments().subscribe({
      next: res => {
        this.departments = res as Department[];
        this.api.get<any>('roles').subscribe({
          next: res2 => {
            this.roles = Array.isArray(res2) ? res2 : (res2.items ?? []);
            this.allGroups = this.departments.map(d => ({ dept: d, roles: this.roles }));
            this.displayedGroups = [...this.allGroups];
            this.loadPermissions();
          },
          error: () => { this.buildRows(); this.loading = false; },
        });
      },
      error: () => { this.buildRows(); this.loading = false; },
    });
  }

  private loadPermissions() {
    this.api.get<any[]>('access-privileges').subscribe({
      next: data => {
        data.forEach(p => {
          this.permMap.set(
            this.makeKey(p.feature_key, p.department_id, p.role_id),
            { view: p.view, create: p.create, approve: p.approve }
          );
        });
        this.buildRows();
        this.loading = false;
      },
      error: () => { this.buildRows(); this.loading = false; },
    });
  }

  private makeKey(featureKey: string, deptId: number, roleId: number): string {
    return `${featureKey}::${deptId}::${roleId}`;
  }

  private getOrCreate(featureKey: string, deptId: number, roleId: number): Permission {
    const k = this.makeKey(featureKey, deptId, roleId);
    if (!this.permMap.has(k)) {
      this.permMap.set(k, { view: false, create: false, approve: false });
    }
    return this.permMap.get(k)!;
  }

  private buildRows() {
    this.rows = this.displayedFeatures.map(feature => ({
      feature,
      cells: this.displayedGroups.flatMap(g =>
        g.roles.map(role => ({
          deptId: g.dept.id,
          roleId: role.id,
          perm: this.getOrCreate(feature.key, g.dept.id, role.id),
        }))
      ),
    }));
  }

  get totalCols(): number {
    return this.displayedGroups.reduce((s, g) => s + g.roles.length * 3, 0);
  }

  applyFilter() {
    this.displayedFeatures = this.ALL_FEATURES.filter(f =>
      !this.filterFeature || f.key === this.filterFeature
    );
    this.displayedGroups = this.filterDeptId
      ? this.allGroups.filter(g => g.dept.id === this.filterDeptId)
      : [...this.allGroups];
    this.page = 1;
    this.buildRows();
  }

  reset() {
    this.filterFeature = '';
    this.filterDeptId = null;
    this.displayedFeatures = [...this.ALL_FEATURES];
    this.displayedGroups = [...this.allGroups];
    this.page = 1;
    this.buildRows();
  }

  onPage(event: any) {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
  }

  save() {
    const payload: any[] = [];
    this.permMap.forEach((perm, key) => {
      const parts = key.split('::');
      payload.push({
        feature_key: parts[0],
        department_id: parseInt(parts[1], 10),
        role_id: parseInt(parts[2], 10),
        view: perm.view,
        create: perm.create,
        approve: perm.approve,
      });
    });
    this.api.post('access-privileges/bulk', payload).subscribe({
      next: () => this.snack.open('Permissions saved successfully', '', { duration: 2000 }),
      error: () => this.snack.open('Failed to save permissions', '', { duration: 3000 }),
    });
  }
}
