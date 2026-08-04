import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EmailSmsService } from '../../../service/email-sms.service';
import { NgMultiselectDropdownModule } from '../../../ng-multiselect-dropdown/ng-multiselect-dropdown.module';

@Component({
  selector: 'app-email-sms-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatIconModule, MatSnackBarModule, NgMultiselectDropdownModule],
  templateUrl: './email-sms-form.component.html',
  styleUrls: ['./email-sms-form.component.css']
})
export class EmailSmsFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;
  selectedFile: File | null = null;
  fileError: string | null = null;

  singleDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };

  regs = ['21 CFR Part 11', 'EU GMP Annex 11', 'ICH Q10', 'ICH Q9', 'ISO 9001:2015', 'Schedule M', 'WHO GMP'];
  frequencies = ['One-time only', 'Every 4 hours until closed', 'Every 8 hours until closed', 'Daily reminder until closed', 'Weekly digest', 'On each status change'];
  autoDocOptions = ['None', 'SOP-DEV-001: Deviation Handling', 'SOP-QC-004: OOS Investigation', 'Form-QA-012: Deviation Report'];

  moduleList = [
    { id: 'Deviation', itemName: 'Deviation' },
    { id: 'CAPA', itemName: 'CAPA' },
    { id: 'Audit', itemName: 'Audit' },
    { id: 'Change Control', itemName: 'Change Control' },
  ];

  recipientGroupList = [
    { id: 'QA Head', itemName: 'QA Head' },
    { id: 'Production Head', itemName: 'Production Head' },
    { id: 'Admin', itemName: 'Admin' },
    { id: 'QA Manager', itemName: 'QA Manager' },
  ];

  regList = this.regs.map(r => ({ id: r, itemName: r }));
  frequencyList = this.frequencies.map(f => ({ id: f, itemName: f }));
  autoAttachList = this.autoDocOptions.map(o => ({ id: o, itemName: o }));

  constructor(
    private fb: FormBuilder,
    private service: EmailSmsService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      ems_id: [{ value: 'EMS-001', disabled: true }],
      event_name: ['', Validators.required],
      module: [[], Validators.required],
      channel: ['Both', Validators.required],
      recipient_group: [[], Validators.required],
      trigger_condition: ['On Create', Validators.required],
      status: ['Active', Validators.required],
      priority: ['Medium', Validators.required],
      template: ['', Validators.required],
      regulatory_reference: [[], Validators.required],
      frequency: [[], Validators.required],
      approval_required: [true, Validators.required],
      auto_attach: [[]],
      attachment_name: ['']
    });

    this.form.get('trigger_condition')?.valueChanges.subscribe(val => {
      if (val === 'On Overdue') {
        this.form.get('frequency')?.setValue([{ id: 'Every 8 hours until closed', itemName: 'Every 8 hours until closed' }]);
      }
    });

    this.form.get('approval_required')?.valueChanges.subscribe(val => {
      if (val) {
        this.form.get('status')?.setValue('Pending Approval');
      } else {
        this.form.get('status')?.setValue('Active');
      }
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.isEdit) {
      this.service.getNotification(Number(this.id)).subscribe(p => {
        this.form.patchValue({
          ...p,
          module: p.module ? [{ id: p.module, itemName: p.module }] : [],
          recipient_group: p.recipient_group ? [{ id: p.recipient_group, itemName: p.recipient_group }] : [],
          regulatory_reference: p.regulatory_reference ? [{ id: p.regulatory_reference, itemName: p.regulatory_reference }] : [],
          frequency: p.frequency ? [{ id: p.frequency, itemName: p.frequency }] : [],
          auto_attach: p.auto_attach ? [{ id: p.auto_attach, itemName: p.auto_attach }] : [],
        });
      });
    }
  }

  private extractVal(val: any): string | null {
    if (Array.isArray(val) && val.length > 0) return val[0].id;
    if (val && val.id) return val.id;
    return val ?? null;
  }

  submit() {
    if (this.form.invalid) {
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }
    this.loading = true;
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      module: this.extractVal(raw.module),
      recipient_group: this.extractVal(raw.recipient_group),
      regulatory_reference: this.extractVal(raw.regulatory_reference),
      frequency: this.extractVal(raw.frequency),
      auto_attach: this.extractVal(raw.auto_attach),
    };
    this.service.save(payload).subscribe({
      next: () => {
        this.snack.open('Saved successfully!', '', { duration: 2000 });
        this.router.navigate(['/qms/email-sms']);
      },
      error: () => {
        this.loading = false;
        this.snack.open('Error saving notification', '', { duration: 3000 });
      }
    });
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.fileError = null;
      const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
      if (!allowedTypes.includes(file.type)) {
        this.fileError = 'Invalid file type. Only .pdf, .docx, and .xlsx are allowed.';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        this.fileError = 'File size exceeds 5MB.';
        return;
      }
      this.selectedFile = file;
      this.form.get('attachment_name')?.setValue(file.name);
    }
  }

  removeFile() {
    this.selectedFile = null;
    this.form.get('attachment_name')?.setValue('');
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
