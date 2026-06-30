import { Component, OnInit, ViewChild, ElementRef, NgZone } from '@angular/core';
import { NgForm, Validators, FormGroup, FormBuilder, FormControl } from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { CompanyService } from "../../../company/service/company.service";
import { ApiService } from "src/app/service/api-service/api-service.service";
import * as $ from "jquery";
import { Globals } from "./../../../globals";
import { ToastrService } from 'ngx-toastr';
declare var jQuery: any;

@Component({
  selector: 'app-addbatch',
  templateUrl: './addbatch.component.html',
  styleUrls: ['./addbatch.component.css']
})
export class AddBatchComponent implements OnInit {

  public current = new Date();
  public errors: any = "";
  public model: any = {};
  public result: any;
  public skuOptions: any;
  public skuData: any;
  public minDate: any;
  userRole = localStorage.getItem('role_id');
  manufacturerList: any = [];
  registerForm: FormGroup;
  submitted = false;

  numberOnly(event): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }
  loader: boolean = false;
  searchText = "";
  order: string = "requestedOn";
  reverse: boolean = true;
  setOrder(value: string) {
    if (this.order === value) {
      this.reverse = !this.reverse;
    }
    this.order = value;
  }


  constructor(
    private ngZone: NgZone,
    private toastr: ToastrService,
    public companyService: CompanyService,
    private route: ActivatedRoute,
    private router: Router,
    private globals: Globals,
    private formBuilder: FormBuilder,
    private apiService: ApiService
  ) {
  }
  currentDate = new Date();

  async ngOnInit() {
    // Get the date 3 years from today
    const threeYearsFromNow = new Date();
    threeYearsFromNow.setFullYear(this.currentDate.getFullYear() + 3);


    this.registerForm = this.formBuilder.group({
      productId: ["", Validators.required],
      batchNo: ["", Validators.required],
      mfgDate: [new Date().toISOString().substring(0, 10), Validators.required],
      expDate: [threeYearsFromNow.toISOString().substring(0, 10), Validators.required],
      // mrp: ["", Validators.pattern("^[0-9]*$")]
    });

    await this.getSkuData();
  }

  get f() {
    return this.registerForm.controls;
  }


  async getSkuData() {
    this.loader = true;
    await this.companyService.product_list().subscribe((response: any) => {
      this.loader = false;
      console.log(response.data)
      this.skuData = response.data;
    }, error => {
      console.error(error);
      this.loader = false;
    });
  }



  async getManufacturerDetails() {
    this.loader = true;
    await this.apiService.get('company/location/get_locations?roleId=4', true).subscribe((response: any) => {
      this.loader = false;
      console.log(response.body)
      if (response.status == 200 && response.body.success == 1) {
        this.manufacturerList = response.body.data;
      }
    }, error => {
      console.error(error);
      this.loader = false;
    });
  }

  onSubmit(form?: NgForm) {
    console.log("add called bbb")

    let f = form.value;
    this.submitted = true;
    console.log(this.registerForm.invalid);
    if (this.registerForm.invalid) {
      console.log("invalid", this.registerForm)
      return;
    }

    this.loader = true;
    console.log("add called")
    this.apiService.post('company/product-batch', this.registerForm.value, true)
      .subscribe(
        (res: any) => {
          this.loader = false;
          this.result = res.data;
          console.log("ress", res)
          if (res.status == 200 && res.body.success == 1) {
            this.toastr.success("Batch Added successfully");
            setTimeout(() => {
              this.router.navigate(["/product-batch"]);
            }, 3000);
          } else {
            this.errors = res.body.message;
            this.toastr.error(this.errors);
          }
        },
        (err) => {
          this.loader = false;
          this.errors = err.error.message;
          this.toastr.error(this.errors);
        }
      );
  }

}
