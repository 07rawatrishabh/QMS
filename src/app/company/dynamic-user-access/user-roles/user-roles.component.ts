import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom } from 'rxjs';
import { ApiService } from 'src/app/service/api-service/api-service.service';

@Component({
  selector: 'app-user-roles',
  templateUrl: './user-roles.component.html',
  styleUrls: ['./user-roles.component.css']
})
export class UserRolesComponent implements OnInit {

  /* ---------------- MODAL HANDLING (Angular 18) ---------------- */
  @ViewChild('openInfoModal') openInfoModal!: ElementRef<HTMLButtonElement>;
  @ViewChild('closePopup') closePopup!: ElementRef<HTMLButtonElement>;

  /* ---------------- STATE ---------------- */
  loader = false;
  submitted = false;
  singleRow = false;
  isReset = false;

  /* ---------------- DROPDOWN ARROW VISUAL STATE (UI only) ---------------- */
  featureOpen = false;
  departmentOpen = false;
  platformOpen = false;

  toggleDropdown(field: 'feature' | 'department' | 'platform'): void {
    if (field === 'feature')    { this.featureOpen    = !this.featureOpen; }
    if (field === 'department') { this.departmentOpen = !this.departmentOpen; }
    if (field === 'platform')   { this.platformOpen   = !this.platformOpen; }
  }

  closeDropdown(field: 'feature' | 'department' | 'platform'): void {
    if (field === 'feature')    { this.featureOpen    = false; }
    if (field === 'department') { this.departmentOpen = false; }
    if (field === 'platform')   { this.platformOpen   = false; }
  }

  registerForm!: FormGroup;

  departmentList: any[] = [];
  mergeDeptChildRole: any[] = [];
  mergefeatureSignature: any[] = [];

  featureList: any[] = [];
  departmentChildData: any[] = [];
  groupList: any[] = [];

  constructor(
    private apiService: ApiService,
    private toastr: ToastrService,
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    this.loader = true;
    this.getUserRoles();
    this.getUserChildRoleWithDepartment();
    this.getFeatureListWithSignConfiguration();
  }

  async ngOnInit(): Promise<void> {
    this.registerForm = this.formBuilder.group({
      featureData: [''],
      departmentData: [''],
      platformData: ['']
    });

    await this.getFeatureGroup();

    setTimeout(() => {
      this.loader = false;
    }, 3000);
  }

  get f() {
    return this.registerForm.controls;
  }

  /* ---------------- FILTER ---------------- */
  syncing(): void {
    this.submitted = true;
    if (this.registerForm.invalid) return;

    this.mergefeatureSignature = this.featureList;
    this.mergeDeptChildRole = this.departmentChildData;

    if (this.registerForm.value.departmentData) {
      this.singleRow = true;
      this.mergeDeptChildRole = this.mergeDeptChildRole.filter(
        x => x.id == this.registerForm.value.departmentData
      );
    }

    if (this.registerForm.value.featureData) {
      this.mergefeatureSignature = this.mergefeatureSignature.filter(
        x => x.feature_id == this.registerForm.value.featureData
      );
    }

    if (this.registerForm.value.platformData) {
      this.mergefeatureSignature = this.mergefeatureSignature.filter(
        x => x.plateform == this.registerForm.value.platformData
      );
    }
  }

  /* ---------------- RESET ---------------- */
  reset(): void {
    this.isReset = true;
    this.mergefeatureSignature = [];
    this.mergeDeptChildRole = [];
    this.loader = true;

    this.getFeatureListWithSignConfiguration();
    this.getUserChildRoleWithDepartment();

    this.registerForm.patchValue({
      featureData: '',
      departmentData: '',
      platformData: ''
    });

    this.singleRow = false;
    this.submitted = false;

    setTimeout(() => {
      this.isReset = false;
      this.loader = false;
    }, 2000);
  }

  /* ---------------- ACCESS CHANGE ---------------- */
  changeAccess(featureId: any, role: any, index: number, event: any, permissionType: string): void {

    if (permissionType === 'V') {
      if (event.target.checked) {
        this.mergefeatureSignature[index].view_child.push(role.id);
      } else {
        this.mergefeatureSignature[index].view_child =
          this.mergefeatureSignature[index].view_child.filter((e: any) => e != role.id);
        this.mergefeatureSignature[index].create_child =
          this.mergefeatureSignature[index].create_child.filter((e: any) => e != role.id);
        this.mergefeatureSignature[index].child_signatures =
          this.mergefeatureSignature[index].child_signatures.filter((e: any) => e != role.id);
      }
    }

    if (permissionType === 'C') {
      if (event.target.checked) {
        this.mergefeatureSignature[index].create_child.push(role.id);
        if (!this.mergefeatureSignature[index].view_child.includes(role.id)) {
          this.mergefeatureSignature[index].view_child.push(role.id);
        }
      } else {
        this.mergefeatureSignature[index].create_child =
          this.mergefeatureSignature[index].create_child.filter((e: any) => e != role.id);
      }
    }

    if (permissionType === 'A') {
      if (event.target.checked) {
        this.mergefeatureSignature[index].child_signatures.push(role.id);
        if (!this.mergefeatureSignature[index].view_child.includes(role.id)) {
          this.mergefeatureSignature[index].view_child.push(role.id);
        }
      } else {
        this.mergefeatureSignature[index].child_signatures =
          this.mergefeatureSignature[index].child_signatures.filter((e: any) => e != role.id);
      }
    }
  }

  /* ---------------- SUBMIT ---------------- */
  onSubmit(): void {
    this.loader = true;
    this.updateSignatureConfigPrivileges(this.mergefeatureSignature);
  }

  /* ---------------- API CALLS ---------------- */
  getUserRoles(): void {
    this.apiService.get('company/user-access/department-list', true)
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.body.success === 1) {
            this.departmentList = res.body.data;
          }
        },
        error: (err: any) => {
          this.loader = false;
          this.toastr.error(err.message);
        }
      });
  }

  getUserChildRoleWithDepartment(): void {
    this.apiService.get('company/user-access/linked/department', true)
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.body.success === 1) {
            this.departmentChildData = res.body.data;
            this.mergeDeptChildRole = res.body.data;
          }
        },
        error: (err: any) => {
          this.loader = false;
          this.toastr.error(err.message);
        }
      });
  }

  getFeatureListWithSignConfiguration(): void {
    this.apiService.get('company/user-access/signature-config-with-feature', true)
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.body.success === 1) {
            this.featureList = res.body.data;
          }
        },
        error: (err: any) => {
          this.loader = false;
          this.toastr.error(err.message);
        }
      });
  }

  updateSignatureConfigPrivileges(permissionData: any): void {
    this.apiService.post(
      'company/user-access/update-access-permission',
      { permissionData },
      true
    ).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.body.success == 1) {
          this.mergefeatureSignature = res.body.data;
          this.loader = false;
          this.closeForm();
          setTimeout(() => this.toastr.success('Successfully updated'), 500);
        } else {
          this.toastr.error(res.body.message);
        }
      },
      error: (err: any) => {
        this.loader = false;
        this.toastr.error(err.message);
      }
    });
  }

  async getFeatureGroup(): Promise<void> {
    try {
      const res: any = await firstValueFrom(
        this.apiService.get('company/user-access/feature-group', true)
      );
      if (res.status === 200 && res.body.success === 1) {
        this.groupList = res.body.data;
      }
    } catch (err: any) {
      this.loader = false;
      this.toastr.error(err.message);
    }
  }

  /* ---------------- MODAL CONTROL (NO jQuery) ---------------- */
  openForm(): void {
    this.openInfoModal?.nativeElement.click();
  }

  closeForm(): void {
    this.closePopup?.nativeElement.click();
  }
}
