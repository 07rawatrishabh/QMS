import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { Globals } from '../../../globals';


@Component({
  selector: 'app-user-access',
  templateUrl: './user-access.component.html',
  styleUrls: ['./user-access.component.css']
})
export class UserAccessComponent implements OnInit {
  loader: boolean = false;
  submitted = false;
  isFormSubmitted = false;

  isduplicatedept: boolean = false;
  isduplicate: boolean = false;

  departmentlist = []
  deptRoleList = []

  // isRoleDesignation: boolean = false;
  DepartmentType: String = "";
  searchText = "";
  deptdata = {}

  order: string;
  orders: string;
  reverse: boolean = true;
  reverses: boolean = true;

  isLocation: boolean = false

  constructor(
    private toastr: ToastrService,
    private apiService: ApiService,
    private formBuilder: FormBuilder,
    private globals: Globals,
  ) {
  }
  isToolTip;
  addDepartmentForm: FormGroup;

  addDesignationForm: FormGroup;

  // onEnter(event: KeyboardEvent) {
  //   event.preventDefault();
  // }

  onClickSwitch(event) {
    this.addDepartmentForm.patchValue({ location: event.target.checked })
  }
  ngOnInit(): void {
    this.isToolTip = this.globals.toolTipIntegration;
    this.addDepartmentForm = this.formBuilder.group({
      deptName: ["", [Validators.required, Validators.maxLength(30), Validators.minLength(2), Validators.pattern('^$|^[A-Za-z0-9_]+')]],
      location: [false, []]
    });
    this.addDesignationForm = this.formBuilder.group({
      designationName: ["", [Validators.required, Validators.maxLength(30), Validators.minLength(2)]]
    });
    this.updateDepartmentForm = this.formBuilder.group({
      deptName: ["", [Validators.required, Validators.maxLength(30), Validators.minLength(2), Validators.pattern('^$|^[A-Za-z0-9_]+')]]
    });
    this.updateDesignationForm = this.formBuilder.group({
      designationName: ["", [Validators.required, Validators.maxLength(30), Validators.minLength(2)]]
    });

    this.getUserRoles()

  }
  get f() {
    return this.addDepartmentForm.controls;
  }

  get designation() {
    return this.addDesignationForm.controls;
  }


  setOrder(value: string) {
    console.log(value);
    if (this.order === value) {
      this.reverse = !this.reverse;
    }
    this.order = value;
  }
  setOrderDesg(value: string) {
    if (this.orders === value) {
      this.reverses = !this.reverses;
    }
    this.orders = value;
  }
  onSubmit() {
    this.submitted = true;
    if (this.addDepartmentForm.invalid) return

    else {
      let lowercaserole = this.departmentlist.filter(ele => ele.name.toLowerCase() == this.addDepartmentForm.value.deptName.toLowerCase())
      if (lowercaserole.length != 0) {
        this.toastr.error("Department Already Present")
        this.isFormSubmitted = false;
        return;
      }
      this.addUserRoles(this.addDepartmentForm)
    }
  }
  onCreate() {
    this.isFormSubmitted = true;
    if (this.addDesignationForm.invalid) {
      return
    }
    else {
      console.log("hello", this.addDesignationForm.value, this.deptdata["id"])
      let lowercaserole = this.deptRoleList.filter(ele => ele.name.toLowerCase() == this.addDesignationForm.value.designationName.toLowerCase())
      if (lowercaserole.length != 0) {
        this.toastr.error("Role Already Present")
        this.isFormSubmitted = false;
        return;
      }
      this.adduserChildRole(this.addDesignationForm, this.deptdata["id"])
    }
  }

  addRoleCard(dept) {
    // setting department field and buton to default
    this.deptdata = dept
    this.submitted = false;
    this.addDepartmentForm.patchValue({ deptName: null })
    this.isDeptSelected = false
    this.DepartmentType = dept.name

    this.getUserChildRole(dept.id)

  }

  isDeptSelected: boolean = true;

  // opening Popup for update
  updateEnable(dept, type) {
    this.isduplicatedept = false;
    $('#open_info_modal').click();
    if (type === 'Department') {
      this.submitted = false;
      this.addDepartmentForm.patchValue({ deptName: null })
      this.updateForm = type
      this.updateDepartmentForm.patchValue({ deptName: dept.name })
      this.deptdata = dept
    } else {
      this.updateForm = type
      this.updateDesignationForm.patchValue({ designationName: dept.name })
      this.deptdata = dept

    }
  }

  reset() {
    this.isduplicatedept = false;
    this.isduplicate = false;
  }

  // updating department
  updateDepartmentbyId() {
    this.isduplicatedept = false;
    this.updateDeptSubmitted = true

    if (this.updateDepartmentForm.invalid) {
      console.log("Invalid", this.updateDepartmentForm);
      return;
    }
    else {
      let formdata = this.updateDepartmentForm.value.deptName
      let roleId = this.deptdata["id"]
      if (this.deptdata["name"] === formdata) {
        this.isduplicatedept = true;
      }
      else {
        this.updateDeptSubmitted = false;
        this.loader = true
        // update Department API
        this.apiService.post("company/user-access/update-role", { "deptName": formdata, "roleId": roleId }, true).subscribe((response: any) => {
          if (response.status == 200 && response.body.success == 1) {
            this.departmentlist = response.body.data
            this.loader = false
            this.toastr.success("Successfully Update")
            // this.addDepartmentForm.patchValue({deptName:null})
            $('#close_info_modal').click();

          }
          if (response.status == 200 && response.body.success == 0) {
            this.loader = false
            this.toastr.error(response.body.message)
          }

        }, (err: any) => {
          this.loader = false
          console.log("error", err);
          this.toastr.error(err.error.message)
        })
      }
    }

  }

  // update designation
  updateDesignationbyId() {
    this.isduplicate = false;
    this.updateDesSubmitted = true

    if (this.updateDesignationForm.invalid) {
      console.log("Invalid", this.updateDesignationForm);
      return;
    }
    else {
      let formdata = this.updateDesignationForm.value.designationName
      let roleId = this.deptdata["id"]
      if (this.deptdata["name"] === formdata) {
        this.isduplicate = true;
      }
      else {
        console.log(formdata, this.deptdata["id"])
        this.updateDeptSubmitted = false;
        this.loader = true
        // update Designation API
        this.apiService.post("company/user-access/update-child-role/child", { "designationName": formdata, "roleId": roleId }, true).subscribe((response: any) => {
          if (response.status == 200 && response.body.success == 1) {
            this.deptRoleList = response.body.data
            this.loader = false
            this.toastr.success("Successfully Update")
            $('#close_info_modal').click();

            // this.addDesignationForm.patchValue({designationName:null})

          }
          if (response.status == 200 && response.body.success == 0) {
            this.loader = false
            this.toastr.error(response.body.message)
          }

        }, (err: any) => {
          this.loader = false
          console.log("error", err);
          this.toastr.error(err.error.message)
        })
      }
    }
  }

  // API Calling functions
  // CRUD Department Api's
  getUserRoles() {
    this.apiService.get("company/user-access/department-list?&all=true", true).subscribe((response: any) => {
      if (response.status == 200 && response.body.success == 1) {
        this.departmentlist = response.body.data.map(x => x);
        console.log(this.departmentlist)
      }

    }, (err: any) => {
      console.log("error", err);
      this.toastr.error(err.error.message)
    })
  }
  // add department
  async addUserRoles(form) {
    console.log(form)
    this.loader = true
    this.apiService.post("company/user-access/add", form.value, true).subscribe((response: any) => {
      if (response.status == 200 && response.body.success == 1) {
        this.departmentlist.push(response.body.data)
        this.loader = false;
        this.toastr.success("Successfully Added")
        this.addDepartmentForm.patchValue({ deptName: null })
        this.submitted = false;

      }
      if (response.status == 200 && response.body.success == 0) {
        this.toastr.error(response.body.message)
        this.loader = false
      }

    }, (err: any) => {
      this.loader = false
      console.log("error", err);
      this.toastr.error(err.error.message)
    })
  }


  // CRUD Designation API'S child-roles-list by department(parent_roleId)
  getUserChildRole(roleId) {
    this.apiService.get("company/user-access/child-roles-list?roleId=" + roleId, true).subscribe((response: any) => {
      if (response.status == 200 && response.body.success == 1) {
        this.deptRoleList = response.body.data.map(x => x);
        console.log(this.deptRoleList)
      }

    }, (err: any) => {
      console.log("error", err);
      this.toastr.error(err.error.message)
    })
  }

  // add designation
  adduserChildRole(designationform, parentRoleId) {
    this.loader = true
    var details = { "designationName": designationform.value.designationName, "parentRoleId": parentRoleId }
    console.log(designationform, parentRoleId)
    this.apiService.post("company/user-access/add-child-role", details, true).subscribe((response: any) => {
      if (response.status == 200 && response.body.success == 1) {
        this.deptRoleList.push(response.body.data)
        this.loader = false
        this.toastr.success("Successfully Added")
        this.addDesignationForm.patchValue({ designationName: null })
        this.isFormSubmitted = false;



      }
      if (response.status == 200 && response.body.success == 0) {
        this.loader = false
        this.toastr.error(response.body.message)

      }

    }, (err: any) => {
      this.loader = false
      console.log("error", err);
      this.toastr.error(err.error.message)
    })
  }


  // update part for dept and designation
  updateForm: any;
  updateDeptSubmitted = false
  updateDesSubmitted = false
  type: any;
  design: boolean = false;
  department: boolean = false;
  updateDepartmentForm: FormGroup;

  updateDesignationForm: FormGroup;

  get f1() {
    return this.updateDepartmentForm.controls;
  }
  get f2() {
    return this.updateDesignationForm.controls;
  }
}
