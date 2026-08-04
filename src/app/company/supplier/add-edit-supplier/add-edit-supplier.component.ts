import { Component, OnInit, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { ToastrService } from 'ngx-toastr';
import { Globals } from 'src/app/globals';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { GLOBAL_CONSTANT } from 'src/globalConstant';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from "src/environments/environment";
import * as moment from 'moment';

@Component({
  selector: 'app-add-edit-supplier',
  templateUrl: './add-edit-supplier.component.html',
  styleUrls: ['./add-edit-supplier.component.css']
})
export class AddEditSupplierComponent implements OnInit {
  registerForm!: FormGroup;
  submitted = false;
  loader = false;
  supplierIdToEdit: string | null = null;
  isEditMode = false;
  permittedModulesList: any;
  moduleIds: any;
  esign_status: any = 1;

  // Cascading lists
  countryList: any[] = [];
  stateList: any[] = [];
  districtList: any[] = [];
  talukaList: any[] = [];
  cityList: any[] = [];
  resetId: string;
  dropdownSettingsLocation = {
    singleSelection: true,
    idField: 'item_id',
    textField: 'item_text',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };
  result: any;
  localData: any;
  sortedCollection: any;
  ExcelService: any;
  roleId: number;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private apiService: ApiService,
    private toastr: ToastrService,
    private globals: Globals,
    private ngZone: NgZone,
    private localStorageService: LocalService
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble)


  }



  ngOnInit(): void {
    this.registerForm = this.fb.group({
      supplierId: ['', [
        Validators.required,
        Validators.maxLength(20),
        Validators.pattern(/^[a-zA-Z0-9_/-]+$/)  // only alphanumeric, -, _, /
      ]],

      name: ['', [
        Validators.required,
        Validators.maxLength(20),
        // Validators.pattern(/^[a-zA-Z0-9_/-]+$/)  // only alphanumeric, -, _, /
        Validators.pattern(/^(?!\s)(?!.*\s$).+$/)  // this is for the trailing whitespaces
      ]],

      address: ['', [
        Validators.required,
        Validators.maxLength(255),
        Validators.pattern(/^[A-Za-z0-9\-_,./\s]+$/)
      ]],
      contactNum: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]],

      state: ['', [Validators.required]],
      district: ['', [Validators.required]],
      taluka: ['', [Validators.required]],
      city: ['', [Validators.required]]
    });

    this.supplierIdToEdit = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.supplierIdToEdit;
    this.getEsignAccessModules();
    // this.fetchCountryList();
    this.fetchStateList();

    if (this.isEditMode) {
      this.registerForm.get('supplierId')?.disable();
      this.fetchSupplierDetails(this.supplierIdToEdit!);
    }

  }

  get f() {
    return this.registerForm.controls;
  }

  // Prefill for edit
  prefillForm(supplier: any): void {
    this.registerForm.patchValue({
      supplierId: supplier.supplier_id || '',
      name: supplier.name || '',
      address: supplier.address || '',
      contactNum: supplier.contact_no || '',
      // country: supplier.country_id ? [{ item_id: supplier.country_id, item_text: supplier.country }] : [],
      state: supplier.state_id ? [{ item_id: supplier.state_id, item_text: supplier.state }] : [],
      district: supplier.district_id ? [{ item_id: supplier.district_id, item_text: supplier.district }] : [],
      taluka: supplier.taluka_id ? [{ item_id: supplier.taluka_id, item_text: supplier.taluka }] : [],
      city: supplier.city_id ? [{ item_id: supplier.city_id, item_text: supplier.city }] : []
    });
  }

  fetchSupplierDetails(id: string): void {
    this.loader = true;
    this.apiService.get(`suppliers/${id}`).subscribe({
      next: (res: any) => {
        this.loader = false;
        if (res.body.success && res.body.data) {
          this.prefillForm(res.body.data);
        }
      },
      error: (err) => {
        this.loader = false;
        console.error('Error fetching supplier:', err);
        this.toastr.error('Failed to fetch supplier details.', 'Error');
      }
    });
  }

  // Save / Update supplier
  onSubmit(): void {
    this.submitted = true;
    if (this.registerForm.invalid) return;

    this.loader = true;
    if (!(this.hasEsignModule(7))) {
      this.esign_status = 2
    }

    if (this.localData?.role_id == 1 || this.localData?.role_id == 2) {
      this.esign_status = 2;
    }


    const formValue = this.registerForm.getRawValue(); // works even if supplierId is disabled

    const getItem = (val: any) => Array.isArray(val) ? val[0] : val;

    const stateItem = getItem(formValue.state);
    const districtItem = getItem(formValue.district);
    const talukaItem = getItem(formValue.taluka);
    const cityItem = getItem(formValue.city);

    const payload = {
      supplier_id: formValue.supplierId,
      name: formValue.name,
      address: formValue.address,
      contact_no: Number(formValue.contactNum),
      // country_id: formValue.country[0]?.item_id || '',
      // country: formValue.country[0]?.item_text || '',

      country: 'India',
      country_id: 101,
      state_id: stateItem?.item_id || '',
      state: stateItem?.item_text || '',
      district_id: districtItem?.item_id || '',
      district: districtItem?.item_text || '',
      taluka_id: talukaItem?.item_id || '',
      taluka: talukaItem?.item_text || '',
      city_id: cityItem?.item_id || '',
      city: cityItem?.item_text || '',
      esign_status: this.esign_status

    };

    if (this.isEditMode && this.supplierIdToEdit) {
      this.apiService.put(`suppliers/${this.supplierIdToEdit}`, payload, true).subscribe({
        next: (res: any) => {
          this.loader = false;
          if (res.body.success == 1) {
            this.toastr.success(res.body.message);

            this.result = res.body.data
            if (this.hasEsignModule(7)) {
              this.processId = res.body.process_id;
              if (![1, 2].includes(this.localData?.role_id)) {
                this.getPendingSignatureDetails(this.processId)
                // this.getPendingSignatureDetails();
              } else {
                this.router.navigate(["/suppliers"]);
              }
            } else {
              this.router.navigate(["/suppliers"]);
            }
          } else {
            this.toastr.error(res.message || 'Failed to update supplier.', 'Error');
          }
        },
        error: () => {
          this.loader = false;
          this.toastr.error('Internal Server Error', 'Error');
        }
      });
    } else {
      this.apiService.post('suppliers', payload, true).subscribe({
        next: (res: any) => {
          console.log(res);
          this.loader = false;
          if (res.body.success == 1) {
            this.toastr.success(res.message || 'Supplier added successfully.', 'Success');
            this.result = res.body.data
            if (this.hasEsignModule(7)) {
              this.processId = res.body.process_id;
              if (![1, 2].includes(this.localData?.role_id)) {
                this.getPendingSignatureDetails(this.processId)
                // this.getPendingSignatureDetails();
              } else {
                this.router.navigate(["/suppliers"]);
              }
            } else {
              this.router.navigate(["/suppliers"]);
            }
          } else {
            this.toastr.error(res.body.message || 'Failed to save supplier.', 'Error');
          }
        },
        error: () => {
          this.loader = false;
          this.toastr.error('Internal Server Error', 'Error');
        }
      });
    }
  }

  onRegisterFormReset(): void {
    this.submitted = false;

    if (this.isEditMode) {
      this.resetId = this.route.snapshot.paramMap.get('id');
      const currentSupplierId = this.registerForm.getRawValue().supplierId;
      const supId = this.registerForm.getRawValue().weight;
      this.fetchSupplierDetails(this.resetId)
      this.registerForm.patchValue({ supplierId: supId })
      // this.registerForm.reset({
      //   supplierId: currentSupplierId,
      //   name: '',
      //   address: '',
      //   contactNum: '',
      //   state: [],
      //   district: [],
      //   taluka: [],
      //   city: []
      // });
      this.registerForm.get('supplierId')?.disable();
    } else {
      this.registerForm.reset();
    }
  }


  // number restiction function 
  onlyNumberKey(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    // Allow only numbers (0–9)
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
      return false;
    }
    return true;
  }


  // ================== Cascading Dropdown APIs ==================
  fetchCountryList(): void {
    this.apiService.get(ENDPOINTS.common.country, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == '1') {
          this.countryList = response.body.data.map((c: any) => ({
            item_id: c.id,
            item_text: c.name
          }));
        }
      },
      (err) => console.error("Error fetching countries:", err)
    );
  }

  // onCountryChange(event: any) {
  //   const countryId = event.item_id;
  //   this.registerForm.patchValue({ state: '', district: '', taluka: '', city: '' });
  //   this.stateList = [];
  //   this.districtList = [];
  //   this.talukaList = [];
  //   this.cityList = [];
  //   // this.fetchStateList(countryId);
  // }


  onStateChange(event: any) {
    const stateId = event.item_id;
    this.registerForm.patchValue({ district: '', taluka: '', city: '' });
    this.districtList = [];
    this.talukaList = [];
    this.cityList = [];
    this.fetchDistrictList(stateId);
  }

  onDistrictChange(event: any) {
    const districtId = event.item_id;
    this.registerForm.patchValue({ taluka: '', city: '' });
    this.talukaList = [];
    this.cityList = [];
    this.fetchTalukaList(districtId);
  }

  onTalukaChange(event: any) {
    const talukaId = event.item_id;
    this.registerForm.patchValue({ city: '' });
    this.cityList = [];
    this.fetchCityList(talukaId);
  }

  fetchStateList(): void {
    // this.apiService.get(`${ENDPOINTS.common.state}/${countryId}`, true).subscribe(
    let countryId = 101
    this.apiService.get(`${ENDPOINTS.common.state}/${countryId}`, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == '1') {
          this.stateList = response.body.data.map((s: any) => ({ item_id: s.id, item_text: s.name }));
        }
      }
    );
  }

  fetchDistrictList(stateId: string): void {
    this.apiService.get(`${ENDPOINTS.common.district}/${stateId}`, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == '1') {
          this.districtList = response.body.data.map((d: any) => ({ item_id: d.id, item_text: d.name }));
        }
      }
    );
  }

  fetchTalukaList(districtId: string): void {
    this.apiService.get(`${ENDPOINTS.common.taluka}/${districtId}`, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == '1') {
          this.talukaList = response.body.data.map((t: any) => ({ item_id: t.id, item_text: t.name }));
        }
      }
    );
  }

  fetchCityList(talukaId: string): void {
    this.apiService.get(`${ENDPOINTS.common.cities}/${talukaId}`, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == '1') {
          this.cityList = response.body.data.map((c: any) => ({ item_id: c.id, item_text: c.name }));
        }
      }
    );
  }

  // -----------------------Signature Config Code
  signData: any = null;
  processId: any = null;

  getPendingSignatureDetails(process_id) {
    if (this.processId) {
      process_id = this.processId
    }

    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.SUPPLIER_MASTER,
      process_id: process_id
    }
  }



  sign_error = null;
  async exporExceltList() {
    try {
      // this.submitted = true;
      if (this.eSignForm.invalid) {
        if (this.eSignForm.controls['userEmail'].errors || this.eSignForm.controls['userPassword'].errors) {
          this.eSignForm.patchValue({ userEmail: '' });
          this.eSignForm.patchValue({ userPassword: '' });
          this.currentTab = 0;
        }
        //  else if (this.eSignForm.controls['approverEmail'].errors || this.eSignForm.controls['approverPassword'].errors) {
        //    this.eSignForm.patchValue({approverEmail: ''});
        //    this.eSignForm.patchValue({approverPassword: ''});
        //    this.currentTab = 1;
        //  }
        this.openESignForm();
        return
      }

      this.loader = true;
      this.apiService.post('company/export/masterLogs', { ...this.eSignForm.value, featureId: GLOBAL_CONSTANT.FEATURES.UOM }, true).subscribe((response: any) => {
        this.loader = false;
        if (response.status == 200 && response.body.success == 1) {
          this.submitted = false;
          this.eSignForm.reset();
          this.changeTab(0);
          this.closeESignForm();
          this.esignReset();
          //download excel
          let list = this.sortedCollection.map((x, index) => {
            return {
              "Sr": index + 1,
              "Name": x.name,
              "Created By	": x.company_user.name,
              "CreatedAt": moment(x.createdAt).format("DD-MM-YYYY:HH:mm"),
              "E-sign Status": x.esign_status == 2 ? "Approved" : "Pending"
            }
          })
          // console.log(list)
          this.ExcelService.XlsxDownload(list, "UOM List", [5, 15, 15, 20, 15]);
          // console.log(this.tempData);
        } else {
          this.loader = false;
          this.sign_error = response.body.message;
          // this.toastr.error(response.body.message);
          this.esignReset();
        }
      })
    } catch (error) {
      console.log(error.message);
      this.loader = false;
      this.sign_error = "Some Error while Exporting data";
      this.esignReset();
      this.toastr.error("Some Error while Exporting data")
    }
  }
  onModalClosed(e) {
    console.log(e)
    this.signData = null
    this.router.navigate(["/suppliers"]);
  }

  userName = '';
  Incharge: any = 'Approver';
  submittedd = false;
  currentTab = 0;
  eSignForm: FormGroup;
  get ff() {
    return this.eSignForm.controls;
  }

  esignReset() {
    this.eSignForm = this.fb.group({
      userEmail: ["", Validators.required],
      userPassword: ["", Validators.required],
      // approverEmail: ["", Validators.required],
      // approverPassword: ["", Validators.required]
    });
  }

  openESignForm() {
    if (this.result.length > 0) {
      $('#open_e_sign').click();
    }
    else {
      this.toastr.error("No data to export")
    }
  }
  closeESignForm() {
    $('#close_e_sign').click();
  }
  changeTab(tab) {
    this.currentTab = tab
  }



  // esign dynamic
  getEsignAccessModules() {

    this.apiService.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe((response: any) => {
      if (response.status == 200 && response.body.success == 1) {
        this.permittedModulesList = response.body.data;
        this.moduleIds = this.permittedModulesList.map((m: any) => m.id);
      }
    }, error => {
      console.error(error);
    });
  }
  hasEsignModule(...ids: number[]): Boolean {

    if (!this.moduleIds) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }

}
