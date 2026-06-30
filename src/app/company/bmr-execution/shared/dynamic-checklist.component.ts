import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dynamic-checklist',
  template: `
<div class="checklist-wrap">
  <table class="checklist-table">
    <thead>
      <tr>
        <th style="width:40px;">Sr</th>
        <th>Item</th>
        <th style="width:130px;">Response</th>
        <th style="width:160px;">Remarks</th>
      </tr>
    </thead>
    <tbody>
      @for (item of items; track item.id; let i = $index) {
        <tr [class.row-fail]="getResponse(item.id) === 'fail' || getResponse(item.id) === 'no'">
          <td class="text-center text-muted">{{ i+1 }}</td>
          <td>
            {{ item.text }}
            <span *ngIf="item.required" style="color:#ef4444;margin-left:3px;">*</span>
          </td>
          <td>
            <!-- checkbox -->
            <ng-container *ngIf="item.expectedResponseType === 'checkbox'">
              <input type="checkbox" [checked]="getResponse(item.id) === 'true' || getResponse(item.id) === true"
                     [disabled]="readonly" (change)="setResponse(item.id, getChecked($event) ? 'true' : 'false')" />
            </ng-container>
            <!-- yes_no -->
            <div *ngIf="item.expectedResponseType === 'yes_no'" class="yn-grp">
              <button type="button" class="yn-btn" [class.active-yes]="getResponse(item.id)==='yes'"
                      [disabled]="readonly" (click)="setResponse(item.id,'yes')">Y</button>
              <button type="button" class="yn-btn" [class.active-no]="getResponse(item.id)==='no'"
                      [disabled]="readonly" (click)="setResponse(item.id,'no')">N</button>
            </div>
            <!-- pass_fail -->
            <div *ngIf="item.expectedResponseType === 'pass_fail'" class="yn-grp">
              <button type="button" class="yn-btn" [class.active-yes]="getResponse(item.id)==='pass'"
                      [disabled]="readonly" (click)="setResponse(item.id,'pass')">P</button>
              <button type="button" class="yn-btn" [class.active-no]="getResponse(item.id)==='fail'"
                      [disabled]="readonly" (click)="setResponse(item.id,'fail')">F</button>
            </div>
          </td>
          <td>
            <input type="text" class="form-control form-control-sm" placeholder="Remarks"
                   [value]="getRemarks(item.id)" [readOnly]="readonly"
                   (input)="setRemarks(item.id, getInputValue($event))" />
          </td>
        </tr>
      }
    </tbody>
  </table>
</div>
  `,
  styles: [`
    .checklist-wrap { overflow-x:auto; }
    .checklist-table { width:100%; border-collapse:collapse; font-size:13px; }
    .checklist-table th { background:#f5f3ff; color:#4b5563; font-weight:600; font-size:11px;
      text-transform:uppercase; letter-spacing:0.04em; padding:8px 10px; border-bottom:2px solid #e0d9f9; }
    .checklist-table td { padding:8px 10px; border-bottom:1px solid #f5f3ff; vertical-align:middle; }
    .row-fail td { background:#fff5f5; }
    .yn-grp { display:flex; gap:4px; }
    .yn-btn { width:28px; height:28px; border-radius:50%; border:1px solid #d1d5db;
      background:#fff; font-size:11px; font-weight:700; cursor:pointer; transition:all 0.12s;
      &.active-yes { background:#16a34a; color:#fff; border-color:#16a34a; }
      &.active-no  { background:#dc2626; color:#fff; border-color:#dc2626; }
      &:disabled { opacity:0.4; cursor:not-allowed; }
    }
  `],
})
export class DynamicChecklistComponent {
  @Input() items: any[] = [];
  @Input() responses: any[] = [];
  @Input() readonly = false;
  @Output() responsesChange = new EventEmitter<any[]>();

  getResponse(itemId: number): any {
    return this.responses.find(r => r.mbr_checklist_item_id === itemId)?.response_value ?? null;
  }

  getRemarks(itemId: number): string {
    return this.responses.find(r => r.mbr_checklist_item_id === itemId)?.remarks ?? '';
  }

  setResponse(itemId: number, val: any) {
    const updated = this.responses.filter(r => r.mbr_checklist_item_id !== itemId);
    const existing = this.responses.find(r => r.mbr_checklist_item_id === itemId);
    updated.push({ mbr_checklist_item_id: itemId, response_value: val, remarks: existing?.remarks || null });
    this.responsesChange.emit(updated);
  }

  getChecked(e: Event): boolean { return (e.target as HTMLInputElement).checked; }
  getInputValue(e: Event): string { return (e.target as HTMLInputElement).value; }

  setRemarks(itemId: number, remarks: string) {
    const updated = this.responses.filter(r => r.mbr_checklist_item_id !== itemId);
    const existing = this.responses.find(r => r.mbr_checklist_item_id === itemId);
    updated.push({ mbr_checklist_item_id: itemId, response_value: existing?.response_value || null, remarks });
    this.responsesChange.emit(updated);
  }
}
