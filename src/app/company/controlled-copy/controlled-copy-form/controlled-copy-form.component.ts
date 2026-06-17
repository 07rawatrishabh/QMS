import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ControlledCopyService } from '../../../service/controlled-copy.service';
import { ControlledCopy } from '../../models/controlled-copy.model';
import { DepartmentLookupService } from '../../../service/department-lookup.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-controlled-copy-form',
  templateUrl: './controlled-copy-form.component.html',
  styleUrls: ['./controlled-copy-form.component.scss']
})
export class ControlledCopyFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  isLoading = false;
  submitting = false;
  controlledCopyId: string | null = null;
  departmentList: any[] = [];
  
  // E-Sign
  signData: any = null;
  processId: string | null = null;
  roleId: number = parseInt(localStorage.getItem('roleId') || '0');

  singleDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'text',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelectedChange: true
  };

  documentTypesList = [
    { id: 1, text: 'SOP' },
    { id: 2, text: 'BMR' },
    { id: 3, text: 'BPR' },
    { id: 4, text: 'Specification' }
  ];

  distributionModesList = [
    { id: 1, text: 'Physical' },
    { id: 2, text: 'Electronic' }
  ];

  returnReasonsList = [
    { id: 1, text: 'New Version' },
    { id: 2, text: 'Obsolete' },
    { id: 3, text: 'Transfer' },
    { id: 4, text: 'Other' }
  ];

  statusesList = [
    { id: 1, text: 'Active' },
    { id: 2, text: 'Recalled' },
    { id: 3, text: 'Obsolete' }
  ];

  destroyedArchivedStatusesList = [
    { id: 1, text: 'Destroyed' },
    { id: 2, text: 'Archived' },
    { id: 3, text: 'Active' }
  ];

  constructor(
    private fb: FormBuilder,
    private controlledCopyService: ControlledCopyService,
    private departmentLookup: DepartmentLookupService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.createForm();
  }

  ngOnInit(): void {
    this.departmentLookup.getDepartments().subscribe((departments) => {
      this.departmentList = departments.map((department) => ({
        ...department,
        id: department.name,
        text: department.name,
      }));
    });
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEdit = true;
        this.controlledCopyId = params['id'];
        this.loadControlledCopy(params['id']);
      }
    });
  }

  createForm(): FormGroup {
    return this.fb.group({
      // Document Information
      documentNumber: ['', Validators.required],
      documentTitle: ['', Validators.required],
      documentType: [[], Validators.required],
      versionRevisionNumber: ['', Validators.required],
      effectiveDate: ['', Validators.required],
      reviewDueDate: ['', Validators.required],

      // Copy Details
      controlledCopyNumber: ['', Validators.required],
      totalNoOfCopiesIssued: ['', [Validators.required, Validators.min(1)]],
      copyIssuedTo: ['', Validators.required],
      designationOfReceiver: ['', Validators.required],
      departmentLocation: [[], Validators.required],
      issueDate: ['', Validators.required],

      // Acknowledgement & Tracking
      dateOfAcknowledgement: ['', Validators.required],
      modeOfDistribution: [[], Validators.required],

      // Return / Retrieval
      returnDate: [''],
      returnedBy: [''],
      reasonForReturn: [[]],
      conditionOfReturnedCopy: [''],
      destroyedArchivedStatus: [''],

      // Status & Control
      currentStatus: ['', Validators.required],
      supersededBy: [''],
      remarksNotes: ['']
    });
  }

  loadControlledCopy(id: string): void {
    this.isLoading = true;
    this.controlledCopyService.getById(id).subscribe(
      (data: ControlledCopy) => {
        this.populateForm(data);
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading controlled copy:', error);
        this.isLoading = false;
      }
    );
  }

  populateForm(data: ControlledCopy): void {
    this.form.patchValue({
      // Document Information
      documentNumber: data.documentInfo.documentNumber,
      documentTitle: data.documentInfo.documentTitle,
      documentType: this.getDropdownItem(data.documentInfo.documentType, this.documentTypesList),
      versionRevisionNumber: data.documentInfo.versionRevisionNumber,
      effectiveDate: this.formatDate(data.documentInfo.effectiveDate),
      reviewDueDate: this.formatDate(data.documentInfo.reviewDueDate),

      // Copy Details
      controlledCopyNumber: data.copyDetails.controlledCopyNumber,
      totalNoOfCopiesIssued: data.copyDetails.totalNoOfCopiesIssued,
      copyIssuedTo: data.copyDetails.copyIssuedTo,
      designationOfReceiver: data.copyDetails.designationOfReceiver,
      departmentLocation: this.getDepartmentItem(data.copyDetails.departmentLocation),
      issueDate: this.formatDate(data.copyDetails.issueDate),

      // Acknowledgement & Tracking
      dateOfAcknowledgement: this.formatDate(data.acknowledgementTracking.dateOfAcknowledgement),
      modeOfDistribution: this.getDropdownItem(data.acknowledgementTracking.modeOfDistribution, this.distributionModesList),

      // Return / Retrieval
      returnDate: data.returnRetrieval?.returnDate ? this.formatDate(data.returnRetrieval.returnDate) : '',
      returnedBy: data.returnRetrieval?.returnedBy || '',
      reasonForReturn: data.returnRetrieval?.reasonForReturn ? this.getDropdownItem(data.returnRetrieval.reasonForReturn, this.returnReasonsList) : [],
      conditionOfReturnedCopy: data.returnRetrieval?.conditionOfReturnedCopy || '',
      destroyedArchivedStatus: data.returnRetrieval?.destroyedArchivedStatus || '',

      // Status & Control
      currentStatus: data.statusControl.currentStatus || '',
      supersededBy: data.statusControl.supersededBy || '',
      remarksNotes: data.statusControl.remarksNotes || ''
    });
  }

  getDropdownItem(value: string, list: any[]): any[] {
    const item = list.find(l => l.text === value);
    return item ? [item] : [];
  }

  getDepartmentItem(value: string): any[] {
    if (!value) return [];
    const item = this.departmentList.find(l => l.text === value || String(l.id) === String(value));
    return item ? [item] : [{ id: value, text: value }];
  }

  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
  }

  submit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched(this.form);
      return;
    }

    this.submitting = true;
    const formData = this.buildFormData();

    if (this.isEdit && this.controlledCopyId) {
      this.controlledCopyService.update(this.controlledCopyId, formData).subscribe(
        (response: any) => {
          this.submitting = false;
          this.processId = response.process_id || null;
          
          // Show e-sign modal for approved items
          if (this.processId && ![1, 2].includes(this.roleId)) {
            this.signData = {
              feature_id: GLOBAL_CONSTANT.FEATURES.CONTROLLED_COPIES,
              process_id: this.processId,
            };
          } else {
            this.router.navigate(['/qms/controlled-copies']);
          }
        },
        (error) => {
          console.error('Error updating controlled copy:', error);
          this.submitting = false;
        }
      );
    } else {
      this.controlledCopyService.create(formData).subscribe(
        (response: any) => {
          this.submitting = false;
          this.processId = response.process_id || null;
          
          // Show e-sign modal
          if (this.processId && ![1, 2].includes(this.roleId)) {
            this.signData = {
              feature_id: GLOBAL_CONSTANT.FEATURES.CONTROLLED_COPIES,
              process_id: this.processId,
            };
          } else {
            this.router.navigate(['/qms/controlled-copies']);
          }
        },
        (error) => {
          console.error('Error creating controlled copy:', error);
          this.submitting = false;
        }
      );
    }
  }

  // E-Sign modal closed handler
  onModalClosed(event: any): void {
    this.signData = null;
    this.router.navigate(['/qms/controlled-copies']);
  }

  buildFormData(): any {
    const formValue = this.form.value;
    return {
      documentInfo: {
        documentNumber: formValue.documentNumber,
        documentTitle: formValue.documentTitle,
        documentType: formValue.documentType?.[0]?.text || '',
        versionRevisionNumber: formValue.versionRevisionNumber,
        effectiveDate: formValue.effectiveDate,
        reviewDueDate: formValue.reviewDueDate
      },
      copyDetails: {
        controlledCopyNumber: formValue.controlledCopyNumber,
        totalNoOfCopiesIssued: formValue.totalNoOfCopiesIssued,
        copyIssuedTo: formValue.copyIssuedTo,
        designationOfReceiver: formValue.designationOfReceiver,
        departmentLocation: formValue.departmentLocation?.[0]?.text || '',
        issueDate: formValue.issueDate
      },
      acknowledgementTracking: {
        receiverSignature: '',
        issuedBy: '',
        dateOfAcknowledgement: formValue.dateOfAcknowledgement,
        modeOfDistribution: formValue.modeOfDistribution?.[0]?.text || ''
      },
      returnRetrieval: {
        returnDate: formValue.returnDate || null,
        returnedBy: formValue.returnedBy || null,
        reasonForReturn: formValue.reasonForReturn?.[0]?.text || null,
        conditionOfReturnedCopy: formValue.conditionOfReturnedCopy || null,
        destroyedArchivedStatus: formValue.destroyedArchivedStatus || null
      },
      statusControl: {
        currentStatus: formValue.currentStatus || '',
        supersededBy: formValue.supersededBy || null,
        remarksNotes: formValue.remarksNotes || null,
        qaApprovalSignature: ''
      },
      esign_status: 1
    };
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  goBack(): void {
    this.router.navigate(['/qms/controlled-copies']);
  }

  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      documentNumber: 'Document Number',
      documentTitle: 'Document Title',
      documentType: 'Document Type',
      versionRevisionNumber: 'Version / Revision Number',
      effectiveDate: 'Effective Date',
      reviewDueDate: 'Review Due Date',
      controlledCopyNumber: 'Controlled Copy Number',
      totalNoOfCopiesIssued: 'Total No. of Copies Issued',
      copyIssuedTo: 'Copy Issued To',
      designationOfReceiver: 'Designation of Receiver',
      departmentLocation: 'Department / Location',
      issueDate: 'Issue Date',
      dateOfAcknowledgement: 'Date of Acknowledgement',
      modeOfDistribution: 'Mode of Distribution',
      returnDate: 'Return Date',
      returnedBy: 'Returned By',
      reasonForReturn: 'Reason for Return',
      conditionOfReturnedCopy: 'Condition of Returned Copy',
      destroyedArchivedStatus: 'Destroyed / Archived Status',
      currentStatus: 'Current Status',
      supersededBy: 'Superseded By',
      remarksNotes: 'Remarks / Notes'
    };
    return labels[fieldName] || fieldName;
  }
}
