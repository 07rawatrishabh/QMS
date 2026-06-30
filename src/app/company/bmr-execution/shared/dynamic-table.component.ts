import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dynamic-table',
  template: `
<div class="dyn-table-wrap">
  <div class="table-responsive">
    <table class="dyn-table">
      <thead>
        <tr>
          <th style="width:40px;">#</th>
          <th *ngFor="let col of columns">{{ col.columnLabel }}<span *ngIf="col.required" style="color:#ef4444;">*</span></th>
          <th *ngIf="!readonly" style="width:50px;"></th>
        </tr>
      </thead>
      <tbody>
        @for (row of rows; track $index; let i = $index) {
          <tr>
            <td class="text-center text-muted">{{ i+1 }}</td>
            <td *ngFor="let col of columns">
              <!-- dropdown -->
              <select *ngIf="col.controlType === 'dropdown'" class="form-control form-control-sm"
                      [disabled]="readonly" [value]="row[col.columnKey] ?? ''"
                      (change)="setCellValue(i, col.columnKey, getEvtValue($event))">
                <option value="">—</option>
                <option *ngFor="let opt of col.options" [value]="opt.value">{{ opt.label }}</option>
              </select>
              <!-- yes_no / pass_fail -->
              <div *ngIf="col.controlType === 'yes_no' || col.controlType === 'pass_fail'" class="yn-grp">
                <button type="button" class="yn-sm" [class.active-yes]="row[col.columnKey]==='yes'||row[col.columnKey]==='pass'"
                        [disabled]="readonly" (click)="setCellValue(i,col.columnKey,col.controlType==='yes_no'?'yes':'pass')">
                  {{ col.controlType === 'yes_no' ? 'Y' : 'P' }}
                </button>
                <button type="button" class="yn-sm" [class.active-no]="row[col.columnKey]==='no'||row[col.columnKey]==='fail'"
                        [disabled]="readonly" (click)="setCellValue(i,col.columnKey,col.controlType==='yes_no'?'no':'fail')">
                  {{ col.controlType === 'yes_no' ? 'N' : 'F' }}
                </button>
              </div>
              <!-- number / decimal -->
              <input *ngIf="col.controlType === 'number' || col.controlType === 'decimal'"
                     type="number" [step]="col.controlType==='decimal'?'0.01':'1'" class="form-control form-control-sm"
                     [value]="row[col.columnKey] ?? ''" [readOnly]="readonly"
                     (input)="setCellValue(i, col.columnKey, getEvtValue($event))" />
              <!-- date -->
              <input *ngIf="col.controlType === 'date'" type="date" class="form-control form-control-sm"
                     [value]="row[col.columnKey] ?? ''" [readOnly]="readonly"
                     (change)="setCellValue(i, col.columnKey, getEvtValue($event))" />
              <!-- default text -->
              <input *ngIf="!['dropdown','yes_no','pass_fail','number','decimal','date'].includes(col.controlType)"
                     type="text" class="form-control form-control-sm"
                     [value]="row[col.columnKey] ?? ''" [readOnly]="readonly"
                     (input)="setCellValue(i, col.columnKey, getEvtValue($event))" />
            </td>
            <td *ngIf="!readonly" class="text-center">
              <button type="button" class="btn btn-sm btn-link text-danger" (click)="removeRow(i)">
                <i class="fa fa-trash"></i>
              </button>
            </td>
          </tr>
        }
        @if (!rows.length) {
          <tr><td [attr.colspan]="columns.length + 2" class="text-center text-muted py-3">No rows yet.</td></tr>
        }
      </tbody>
    </table>
  </div>
  <button *ngIf="!readonly && rows.length < maxRows" type="button"
          class="btn btn-sm btn-outline-primary mt-2" (click)="addRow()">
    <i class="fa fa-plus mr-1"></i> Add Row
  </button>
</div>
  `,
  styles: [`
    .dyn-table-wrap { }
    .dyn-table { width:100%; border-collapse:collapse; font-size:13px; }
    .dyn-table th { background:#f5f3ff; color:#4b5563; font-weight:600; font-size:11px;
      text-transform:uppercase; padding:8px 8px; border-bottom:2px solid #e0d9f9; white-space:nowrap; }
    .dyn-table td { padding:5px 8px; border-bottom:1px solid #f5f3ff; vertical-align:middle; }
    .yn-grp { display:flex; gap:3px; }
    .yn-sm { width:24px; height:24px; border-radius:50%; border:1px solid #d1d5db;
      background:#fff; font-size:10px; font-weight:700; cursor:pointer;
      &.active-yes { background:#16a34a; color:#fff; border-color:#16a34a; }
      &.active-no  { background:#dc2626; color:#fff; border-color:#dc2626; }
      &:disabled { opacity:0.4; }
    }
  `],
})
export class DynamicTableComponent {
  @Input() columns: any[] = [];
  @Input() rows: any[] = [];
  @Input() maxRows = 100;
  @Input() readonly = false;
  @Output() rowsChange = new EventEmitter<any[]>();

  getEvtValue(e: Event): string { return (e.target as HTMLInputElement | HTMLSelectElement).value; }

  addRow() {
    const newRow: any = {};
    this.columns.forEach(c => newRow[c.columnKey] = null);
    const updated = [...this.rows, newRow];
    this.rowsChange.emit(updated);
  }

  removeRow(index: number) {
    const updated = this.rows.filter((_, i) => i !== index);
    this.rowsChange.emit(updated);
  }

  setCellValue(rowIndex: number, key: string, value: any) {
    const updated = this.rows.map((r, i) => i === rowIndex ? { ...r, [key]: value } : r);
    this.rowsChange.emit(updated);
  }
}
