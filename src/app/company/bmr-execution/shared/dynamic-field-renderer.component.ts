import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dynamic-field',
  template: `
<div class="dyn-field">
  <label class="dyn-label">
    {{ field.label }}
    <span *ngIf="field.required" class="req-star">*</span>
    <span *ngIf="field.readOnly" class="ro-badge">Read-only</span>
  </label>
  <small *ngIf="field.helpText" class="dyn-help">{{ field.helpText }}</small>

  <!-- text / textarea / number / decimal / date / datetime -->
  <ng-container [ngSwitch]="field.controlType">

    <input *ngSwitchCase="'text'" type="text" class="form-control"
           [placeholder]="field.placeholder || ''" [value]="value || ''"
           [readOnly]="field.readOnly || readonly" (input)="emit($event)" />

    <textarea *ngSwitchCase="'textarea'" class="form-control" rows="3"
              [placeholder]="field.placeholder || ''" [readOnly]="field.readOnly || readonly"
              (input)="emit($event)">{{ value || '' }}</textarea>

    <input *ngSwitchCase="'number'" type="number" class="form-control"
           [value]="value ?? ''" [readOnly]="field.readOnly || readonly" (input)="emit($event)" />

    <input *ngSwitchCase="'decimal'" type="number" step="0.01" class="form-control"
           [value]="value ?? ''" [readOnly]="field.readOnly || readonly" (input)="emit($event)" />

    <input *ngSwitchCase="'date'" type="date" class="form-control"
           [value]="value || ''" [readOnly]="field.readOnly || readonly" (change)="emitChange($event)" />

    <input *ngSwitchCase="'datetime'" type="datetime-local" class="form-control"
           [value]="value || ''" [readOnly]="field.readOnly || readonly" (change)="emitChange($event)" />

    <!-- dropdown -->
    <select *ngSwitchCase="'dropdown'" class="form-control"
            [disabled]="field.readOnly || readonly" (change)="emitChange($event)">
      <option value="">— Select —</option>
      <option *ngFor="let opt of field.options" [value]="opt.value" [selected]="value === opt.value">
        {{ opt.label }}
      </option>
    </select>

    <!-- radio -->
    <div *ngSwitchCase="'radio'" class="dyn-radio-group">
      <label *ngFor="let opt of field.options" class="dyn-radio-label">
        <input type="radio" [name]="field.fieldKey" [value]="opt.value"
               [checked]="value === opt.value" [disabled]="field.readOnly || readonly"
               (change)="valueChange.emit(opt.value)" />
        {{ opt.label }}
      </label>
    </div>

    <!-- checkbox -->
    <div *ngSwitchCase="'checkbox'" class="dyn-checkbox-wrap">
      <input type="checkbox" [checked]="value === true || value === 'true'"
             [disabled]="field.readOnly || readonly"
             (change)="emitChecked($event)" />
    </div>

    <!-- yes_no -->
    <div *ngSwitchCase="'yes_no'" class="dyn-yn-group">
      <button type="button" class="yn-btn" [class.active]="value === 'yes'"
              [disabled]="field.readOnly || readonly" (click)="valueChange.emit('yes')">Yes</button>
      <button type="button" class="yn-btn" [class.active]="value === 'no'"
              [disabled]="field.readOnly || readonly" (click)="valueChange.emit('no')">No</button>
    </div>

    <!-- pass_fail -->
    <div *ngSwitchCase="'pass_fail'" class="dyn-yn-group">
      <button type="button" class="yn-btn pass" [class.active]="value === 'pass'"
              [disabled]="field.readOnly || readonly" (click)="valueChange.emit('pass')">Pass</button>
      <button type="button" class="yn-btn fail" [class.active]="value === 'fail'"
              [disabled]="field.readOnly || readonly" (click)="valueChange.emit('fail')">Fail</button>
    </div>

    <!-- signature -->
    <div *ngSwitchCase="'signature'" class="dyn-sig-box">
      <span *ngIf="value">✓ Signed</span>
      <button *ngIf="!value && !(field.readOnly || readonly)" type="button"
              class="btn btn-sm btn-outline-primary" (click)="valueChange.emit('signed')">
        Sign Here
      </button>
    </div>

    <!-- file -->
    <input *ngSwitchCase="'file'" type="file" class="form-control"
           [disabled]="field.readOnly || readonly"
           (change)="emitFile($event)" />

    <!-- fallback -->
    <input *ngSwitchDefault type="text" class="form-control"
           [value]="value || ''" [readOnly]="field.readOnly || readonly" (input)="emit($event)" />

  </ng-container>
</div>
  `,
  styles: [`
    .dyn-field { margin-bottom:14px; }
    .dyn-label { font-size:12px; font-weight:600; color:#4b5563; display:block; margin-bottom:4px; }
    .req-star { color:#ef4444; margin-left:2px; }
    .ro-badge { font-size:10px; background:#f3f4f6; color:#9ca3af; border-radius:8px; padding:1px 6px; margin-left:6px; }
    .dyn-help { font-size:11px; color:#9ca3af; display:block; margin-bottom:4px; }
    .dyn-radio-group { display:flex; flex-wrap:wrap; gap:12px; }
    .dyn-radio-label { display:flex; align-items:center; gap:5px; font-size:13px; cursor:pointer; }
    .dyn-checkbox-wrap { padding:4px 0; }
    .dyn-yn-group { display:flex; gap:8px; }
    .yn-btn {
      padding:6px 20px; border-radius:20px; border:2px solid #d1d5db;
      background:#fff; font-size:13px; font-weight:600; cursor:pointer; transition:all 0.15s;
      &.active { background:#7b61ff; color:#fff; border-color:#7b61ff; }
      &.pass.active { background:#16a34a; border-color:#16a34a; }
      &.fail.active { background:#dc2626; border-color:#dc2626; }
      &:disabled { opacity:0.5; cursor:not-allowed; }
    }
    .dyn-sig-box { padding:8px; border:2px dashed #d1d5db; border-radius:8px; text-align:center; font-size:13px; }
  `],
})
export class DynamicFieldComponent {
  @Input() field: any;
  @Input() value: any = null;
  @Input() readonly = false;
  @Output() valueChange = new EventEmitter<any>();

  emit(e: Event) { this.valueChange.emit((e.target as HTMLInputElement).value); }
  emitChange(e: Event) { this.valueChange.emit((e.target as HTMLInputElement | HTMLSelectElement).value); }
  emitChecked(e: Event) { this.valueChange.emit((e.target as HTMLInputElement).checked); }
  emitFile(e: Event) { this.valueChange.emit((e.target as HTMLInputElement).files?.[0]?.name || null); }
}
