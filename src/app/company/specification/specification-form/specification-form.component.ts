import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SpecificationService } from '../../../service/specification.service';
import { Specification } from '../../../models/specification.model';
import { DepartmentLookupService } from '../../../service/department-lookup.service';
import { ApiService } from '../../../service/api.service';
import { ApiService as ErpApiService } from 'src/app/service/api-service/api-service.service';
import { GLOBAL_CONSTANT } from 'src/globalConstant';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-specification-form',
  templateUrl: './specification-form.component.html',
  styleUrls: ['./specification-form.component.scss']
})
export class SpecificationFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  isView = false;
  isLoading = false;
  submitting = false;
  specificationId: string | null = null;
  departmentList: any[] = [];
  businessUsers: any[] = [];

  // Material / Product choice
  materialProductChoice: 'material' | 'product' = 'material';
  materialList: { id: string; text: string; code: string; type: string }[] = [];
  productList: { id: string; text: string; code: string }[] = [];
  selectedMaterialItem: any[] = [];
  selectedProductItem: any[] = [];

  materialDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'text',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  productDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'text',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };
  specSearchTerm = '';
  showSpecDropdown = false;
  selectedParentSpec: { id: number; specification_id: string; specification_name: string; version_number: string; status: string } | null = null;

  existingSpecs: { id: number; specification_id: string; specification_name: string; version_number: string; status: string }[] = [];

  // ── E-Sign ──────────────────────────────────────────────────────────────────
  signData: any = null;
  permittedModulesList: any[] = [];
  moduleIds: number[] = [];
  localData: any;
  // ────────────────────────────────────────────────────────────────────────────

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

  userDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'fullName',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelectedChange: true
  };

  specTypesList = [
    { id: 1, text: 'RM' },
    { id: 2, text: 'PM' },
    { id: 3, text: 'IP' },
    { id: 4, text: 'FG' }
  ];

  testCategoryList = [
    { id: 1, text: 'Physical' },
    { id: 2, text: 'Chemical' },
    { id: 3, text: 'Microbial' }
  ];

  limitTypeList = [
    { id: 1, text: 'Range' },
    { id: 2, text: 'Minimum' },
    { id: 3, text: 'Maximum' },
    { id: 4, text: 'Pass/Fail' }
  ];

  statusList = [
    { id: 1, text: 'Draft' },
    { id: 2, text: 'Under Review' },
    { id: 3, text: 'Approved' },
    { id: 4, text: 'Obsolete' }
  ];

  pharmacopoeiaList = [
    { id: 1, text: 'IP' },
    { id: 2, text: 'BP' },
    { id: 3, text: 'USP' },
    { id: 4, text: 'In-house' }
  ];

  regulatoryMarketList = [
    { id: 1, text: 'US' },
    { id: 2, text: 'EU' },
    { id: 3, text: 'India' }
  ];

  constructor(
    private fb: FormBuilder,
    private specificationService: SpecificationService,
    private departmentLookup: DepartmentLookupService,
    private api: ApiService,
    private erpApi: ErpApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar,
    private localStorageService: LocalService
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.createForm();
  }

  ngOnInit(): void {
    this.getEsignAccessModules();
    this.departmentLookup.getDepartments().subscribe((departments) => {
      this.departmentList = departments.map((department) => ({
        ...department,
        id: department.name,
        text: department.name,
      }));
    });

    this.loadBusinessUsers();

    // Pre-load materials (default choice)
    this.loadMaterials('');

    // Load Approved + Obsolete specifications for Supersedes dropdown
    this.api.get<any>('specifications', { pageSize: 1000 }).subscribe({
      next: (res) => {
        const all = res.items ?? [];
        this.existingSpecs = all
          .filter((s: any) => s.versionControl?.status === 'Approved' || s.versionControl?.status === 'Obsolete')
          .map((s: any) => ({
            id: s.id,
            specification_id: s.header?.specificationId,
            specification_name: s.header?.specificationName,
            version_number: s.versionControl?.versionNumber,
            status: s.versionControl?.status,
          }));
      },
      error: () => {}
    });

    // Auto-generate Specification ID for new records
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.specificationId = params['id'];
        // Detect mode from URL segment
        const url = this.router.url;
        this.isView = url.includes('/view');
        this.isEdit = !this.isView;
        this.loadSpecification(params['id']);
      } else {
        // Fetch next spec number from backend
        this.api.get<any>('specifications/next-number').subscribe({
          next: (res) => {
            this.form.get('specificationId')?.setValue(res?.specification_id ?? '');
            this.form.get('specificationId')?.disable();
          },
          error: () => {}
        });
      }
    });
  }

  loadBusinessUsers(): void {
    this.api.getFromRoot<any>('company/businessuser/dropdown').subscribe({
      next: (res) => {
        const userList = this.extractUsers(res);
        this.businessUsers = userList.map((user: any) => this.mapBusinessUser(user));
      },
      error: () => {
        this.businessUsers = [];
      }
    });
  }

  private extractUsers(response: any): any[] {
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    if (Array.isArray(response?.body?.data)) {
      return response.body.data;
    }
    if (Array.isArray(response?.items)) {
      return response.items;
    }
    return Array.isArray(response) ? response : [];
  }

  private mapBusinessUser(user: any) {
    const employeeCode = user.employee_code || user.random_id || '';
    const employeeName =
      user.name ||
      `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
      user.email ||
      'Unknown User';
    const codeSuffix = employeeCode ? ` (${employeeCode})` : '';

    return {
      ...user,
      id: user.id || user.user_id,
      fullName: `${employeeName}${codeSuffix}`,
      employee_code: employeeCode
    };
  }

  createForm(): FormGroup {
    return this.fb.group({
      // Header
      specificationId: ['', Validators.required],
      specificationName: ['', Validators.required],
      specType: [[], Validators.required],
      materialProduct: ['', Validators.required],
      materialCode: [''],
      department: [[], Validators.required],
      site: ['', Validators.required],

      // Version Control
      versionNumber: ['1.0', Validators.required],
      status: [[], Validators.required],
      effectiveDate: ['', Validators.required],
      versionReviewDate: ['', Validators.required],
      supersedesVersion: [''],

      // Test Parameters
      testParameters: this.fb.array([]),

      // Stability
      shelfLife: [''],
      storageCondition: [''],
      retestPeriod: [''],

      // Approval Workflow
      preparedBy: [[], Validators.required],
      preparedDate: ['', Validators.required],
      reviewedBy: [[]],
      reviewDate: [''],
      approvedBy: [[]],
      approvalDate: [''],
      comments: [''],

      // Additional
      pharmacopoeia: [[]],
      regulatoryMarket: [[]],
      changeReason: ['']
    });
  }

  get testParameters(): FormArray {
    return this.form.get('testParameters') as FormArray;
  }

  createTestParameter(): FormGroup {
    return this.fb.group({
      testName: ['', Validators.required],
      testCategory: [[], Validators.required],
      limitType: [[], Validators.required],
      lowerLimit: [''],
      upperLimit: [''],
      standardValue: [''],
      unit: ['', Validators.required],
      testMethod: ['', Validators.required],
      mandatory: [true],
      sequenceNo: [this.testParameters.length + 1]
    });
  }

  addTestParameter(): void {
    this.testParameters.push(this.createTestParameter());
  }

  removeTestParameter(index: number): void {
    this.testParameters.removeAt(index);
  }

  loadSpecification(id: string): void {
    this.isLoading = true;
    this.specificationService.getById(id).subscribe(
      (data: Specification) => {
        this.populateForm(data);
        // Lock form in view mode
        if (this.isView) {
          this.form.disable({ emitEvent: false });
        }
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading specification:', error);
        this.isLoading = false;
      }
    );
  }

  populateForm(data: Specification): void {
    this.form.patchValue({
      specificationId: data.header.specificationId,
      specificationName: data.header.specificationName,
      specType: this.getDropdownItem(data.header.specType, this.specTypesList),
      materialProduct: data.header.materialProduct,
      materialCode: data.header.materialCode,
      department: this.getDepartmentItem(data.header.department),
      site: data.header.site,

      versionNumber: data.versionControl.versionNumber,
      status: this.getDropdownItem(data.versionControl.status, this.statusList),
      effectiveDate: this.formatDate(data.versionControl.effectiveDate),
      versionReviewDate: this.formatDate(data.versionControl.reviewDate),
      supersedesVersion: data.versionControl.supersedesVersion || '',

      shelfLife: data.stability?.shelfLife || '',
      storageCondition: data.stability?.storageCondition || '',
      retestPeriod: data.stability?.retestPeriod || '',

      preparedBy: this.getUserItem(data.approvalWorkflow?.preparedBy),
      preparedDate: data.approvalWorkflow?.preparedDate ? this.formatDate(data.approvalWorkflow.preparedDate) : '',
      reviewedBy: this.getUserItem(data.approvalWorkflow?.reviewedBy),
      reviewDate: data.approvalWorkflow?.reviewDate ? this.formatDate(data.approvalWorkflow.reviewDate) : '',
      approvedBy: this.getUserItem(data.approvalWorkflow?.approvedBy),
      approvalDate: data.approvalWorkflow?.approvalDate ? this.formatDate(data.approvalWorkflow.approvalDate) : '',
      comments: data.approvalWorkflow?.comments || '',

      pharmacopoeia: data.pharmacopoeia ? this.getDropdownItem(data.pharmacopoeia, this.pharmacopoeiaList) : [],
      regulatoryMarket: data.regulatoryMarket ? this.getDropdownItem(data.regulatoryMarket, this.regulatoryMarketList) : [],
      changeReason: data.changeReason || ''
    });

    // Populate test parameters
    if (data.testParameters && data.testParameters.length > 0) {
      data.testParameters.forEach(param => {
        const testForm = this.createTestParameter();
        testForm.patchValue({
          testName: param.testName,
          testCategory: this.getDropdownItem(param.testCategory, this.testCategoryList),
          limitType: this.getDropdownItem(param.limitType, this.limitTypeList),
          lowerLimit: param.lowerLimit,
          upperLimit: param.upperLimit,
          standardValue: param.standardValue,
          unit: param.unit,
          testMethod: param.testMethod,
          mandatory: param.mandatory,
          sequenceNo: param.sequenceNo
        });
        this.testParameters.push(testForm);
      });
    }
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

  getUserItem(value: string | undefined): any[] {
    if (!value) return [];
    const user = this.businessUsers.find(u => u.id === value || u.fullName === value);
    return user ? [user] : [];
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
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      // Mark test parameters form array controls as touched
      this.testParameters.controls.forEach(group => {
        if (group instanceof FormGroup) {
          Object.keys(group.controls).forEach(k => {
            group.get(k)?.markAsTouched();
          });
        }
      });
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }

    this.submitting = true;
    const formData = this.buildFormData();

    const action = this.isEdit
      ? this.specificationService.update(this.specificationId!, formData)
      : this.specificationService.create(formData);

    action.subscribe({
      next: (res: any) => {
        this.snack.open('Specification saved successfully', '', { duration: 2000 });
        this.submitting = false;
        const processId = res?.process_id ?? null;
        const roleId = this.localData?.role_id;
        if (processId && ![1, 2].includes(roleId)) {
          this.signData = {
            feature_id: GLOBAL_CONSTANT.FEATURES.SPECIFICATIONS,
            process_id: processId,
          };
        } else {
          this.router.navigate(['/qms/specifications']);
        }
      },
      error: (err) => {
        this.snack.open(err.error?.message || 'Error saving specification', '', { duration: 3000 });
        this.submitting = false;
      }
    });
  }

  private getFormErrors(form: FormGroup | FormArray): any {
    const errors: any = {};
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      if (control instanceof FormGroup || control instanceof FormArray) {
        errors[key] = this.getFormErrors(control);
      } else if (control?.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }

  buildFormData(): Specification {
    const formValue = this.form.value;
    const testParams = formValue.testParameters.map((param: any) => ({
      testName: param.testName,
      testCategory: param.testCategory?.[0]?.text || '',
      limitType: param.limitType?.[0]?.text || '',
      lowerLimit: param.lowerLimit,
      upperLimit: param.upperLimit,
      standardValue: param.standardValue,
      unit: param.unit,
      testMethod: param.testMethod,
      mandatory: param.mandatory,
      sequenceNo: param.sequenceNo
    }));

    return {
      header: {
        specificationId: formValue.specificationId,
        specificationName: formValue.specificationName,
        specType: formValue.specType?.[0]?.text || '',
        materialProduct: formValue.materialProduct,
        materialCode: formValue.materialCode,
        department: formValue.department?.[0]?.text || '',
        site: formValue.site
      },
      versionControl: {
        versionNumber: formValue.versionNumber,
        status: formValue.status?.[0]?.text || 'Draft',
        effectiveDate: formValue.effectiveDate,
        reviewDate: formValue.versionReviewDate,
        supersedesVersion: formValue.supersedesVersion || undefined
      },
      testParameters: testParams,
      stability: {
        shelfLife: formValue.shelfLife,
        storageCondition: formValue.storageCondition,
        retestPeriod: formValue.retestPeriod
      },
      approvalWorkflow: {
        preparedBy: formValue.preparedBy?.[0]?.id || '',
        preparedDate: formValue.preparedDate,
        reviewedBy: formValue.reviewedBy?.[0]?.id || '',
        reviewDate: formValue.reviewDate,
        approvedBy: formValue.approvedBy?.[0]?.id || '',
        approvalDate: formValue.approvalDate,
        comments: formValue.comments
      },
      pharmacopoeia: formValue.pharmacopoeia?.[0]?.text,
      regulatoryMarket: formValue.regulatoryMarket?.[0]?.text,
      changeReason: formValue.changeReason,
      esign_status: 1
    };
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  setMaterialProductChoice(choice: 'material' | 'product') {
    this.materialProductChoice = choice;
    this.selectedMaterialItem = [];
    this.selectedProductItem = [];
    this.form.patchValue({ materialProduct: '', materialCode: '', specType: [] });
    if (choice === 'material' && !this.materialList.length) this.loadMaterials('');
    if (choice === 'product' && !this.productList.length) this.loadProducts('');
  }

  loadMaterials(search: string) {
    this.api.get<any>('materials', { page: 1, pageSize: 100, search }).subscribe({
      next: (res) => {
        this.materialList = (res.items ?? []).map((m: any) => ({
          id: String(m.id),
          text: m.name,
          code: m.material_id || '',
          type: m.material_type || '',
        }));
      },
      error: () => { this.materialList = []; }
    });
  }

  loadProducts(search: string) {
    this.api.getFromRoot<any>('company/product/esign').subscribe({
      next: (res) => {
        const products = res?.data ?? res?.items ?? res ?? [];
        this.productList = products
          .filter((p: any) => !search || (p.name || p.product_name || '').toLowerCase().includes(search.toLowerCase()))
          .map((p: any) => ({
            id: String(p.id ?? p.product_id),
            text: p.name || p.product_name || p.product_id || `Product ${p.id}`,
            code: p.sku || p.u_id || p.product_id || '',
          }));
      },
      error: () => { this.productList = []; }
    });
  }

  onMaterialSelect(item: any) {
    const mat = this.materialList.find(m => m.id === item.id);
    if (!mat) return;

    // Map material_type to specTypesList values
    const typeMap: Record<string, string> = {
      'raw material': 'RM', 'rm': 'RM',
      'packaging material': 'PM', 'pm': 'PM',
      'in-process': 'IP', 'ip': 'IP', 'in process': 'IP',
      'finished goods': 'FG', 'fg': 'FG', 'finished good': 'FG',
    };
    const mappedType = mat.type ? (typeMap[mat.type.toLowerCase()] ?? mat.type) : null;
    const specTypeVal = mappedType
      ? this.specTypesList.find(s => String(s.id) === mappedType || s.text === mappedType) ?? { id: mappedType, text: mappedType }
      : null;

    this.form.patchValue({
      materialProduct: mat.text,
      materialCode:    mat.code,
      specType:        specTypeVal ? [specTypeVal] : [],
    });

    // Disable specType if auto-filled
    if (specTypeVal) {
      this.form.get('specType')?.disable({ emitEvent: false });
    }
  }

  onMaterialDeselect() {
    this.form.patchValue({ materialProduct: '', materialCode: '', specType: [] });
    this.form.get('specType')?.enable({ emitEvent: false });
  }

  onProductSelect(item: any) {
    const prod = this.productList.find(p => p.id === item.id);
    if (!prod) return;
    this.form.patchValue({
      materialProduct: prod.text,
      materialCode:    prod.code,
    });
    // Products don't have a type — keep specType editable
    this.form.get('specType')?.enable({ emitEvent: false });
  }

  onProductDeselect() {
    this.form.patchValue({ materialProduct: '', materialCode: '' });
  }

  get filteredSpecs() {
    const term = this.specSearchTerm.toLowerCase();
    return this.existingSpecs
      .filter(s => !this.specificationId || String(s.id) !== String(this.specificationId))
      .filter(s => s.specification_id?.toLowerCase().includes(term) || s.specification_name?.toLowerCase().includes(term))
      .slice(0, 10);
  }

  selectParentSpec(spec: typeof this.existingSpecs[0]) {
    this.selectedParentSpec = spec;
    this.form.get('supersedesVersion')?.setValue(spec.specification_id);
    this.showSpecDropdown = false;
    this.specSearchTerm = '';
  }

  clearParentSpec() {
    this.selectedParentSpec = null;
    this.form.get('supersedesVersion')?.setValue('');
    this.specSearchTerm = '';
  }

  // ── E-Sign helpers ───────────────────────────────────────────────────────────
  getEsignAccessModules() {
    this.erpApi.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == 1) {
          this.permittedModulesList = response.body.data;
          this.moduleIds = this.permittedModulesList.map((m: any) => m.id);
        }
      },
      (error) => console.error(error)
    );
  }

  hasEsignModule(...ids: number[]): boolean {
    if (!this.moduleIds?.length) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }

  onESignModalClosed(_event: any) {
    this.signData = null;
    this.router.navigate(['/qms/specifications']);
  }
  // ─────────────────────────────────────────────────────────────────────────────

  goBack(): void {
    this.router.navigate(['/qms/specifications']);
  }
}
