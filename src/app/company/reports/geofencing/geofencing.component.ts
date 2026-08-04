import { Component, OnInit } from '@angular/core';
import { ToastrService } from "ngx-toastr";
import { OrderPipe } from 'src/app/common/order.pipe';
import { Globals } from 'src/app/globals';
import { CompanyService } from '../../service/company.service';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { error } from 'console';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import * as moment from 'moment';
@Component({
  selector: 'app-geofencing',
  templateUrl: './geofencing.component.html',
  styleUrls: ['./geofencing.component.css']
})
export class GeofencingComponent implements OnInit {

  startDate = moment(new Date()).subtract(7, 'days').format("YYYY-MM-DD");
  endDate = moment(new Date()).format("YYYY-MM-DD");
  data: any;
  searchText = "";
  sortedCollection: any[];
  order: string = "result.createdAt";
  reverse: boolean = false
  result: any = [];
  deletedMsg: string = null;
  featureId: any = [];
  p;

  levelName = {
    'P': "Primary",
    'S': "Secondaruy",
    'T': "Teritary",
    'O': "Outer",
  }

  currentLimit;

  pageLimits;

  loader: boolean = false;
  reportForm: FormGroup;
  submitted = false;
  constructor(
    private globals: Globals,
    private toastr: ToastrService,
    public companyService: CompanyService,
    private orderPipe: OrderPipe,
    private apiService: ApiService,
    private formBuilder: FormBuilder,
  ) {
    this.sortedCollection = orderPipe.transform(this.result, "result.id");
  }

  ngOnInit(): void {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    this.reportForm = this.formBuilder.group({
      fromDate: [this.startDate, Validators.required],
      toDate: [this.endDate, Validators.required]
    });
    this.exportReport();
  }

  get f() {
    return this.reportForm.controls;
  }

  async getAllCounterfeits() {
    this.loader = true;
    let obj = {
      fromDate: this.reportForm.value.fromDate,
      toDate: this.reportForm.value.toDate,
      type: 2
    }

    console.log("Sanjay>>>>", obj)

    await this.apiService.post(ENDPOINTS.dashboardMaster.counterfitList, obj, true).subscribe((res: any) => {
      this.loader = false;
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        this.result = res.body.data;
        console.log("this.result>>>>>>>>>", this.result)
      } else {
        this.toastr.error(res.body.message);
        this.result = []
      }

    },
      (error) => {
        this.loader = false;
      }
    );
    // this.companyService.dashboardMaster().subscribe(
    //   (res: any) => {
    //     this.loader = false;
    //     this.result = res.data;
    //   },
    //   (err) => {
    //     this.loader = false;
    //   }
    // );


  }


  setOrder(value: string) {
    if (this.order === value) {
      this.reverse = !this.reverse;
    }

    this.order = value;
  }

  exportReport() {
    // this.reportForm.patchValue({ fromDate: document.getElementById("fromDate")["value"] });
    // this.reportForm.patchValue({ toDate: document.getElementById("toDate")["value"] });
    console.log("report form ", this.reportForm.value);

    this.submitted = true;
    if (this.reportForm.invalid) {
      return;
    }
    this.getAllCounterfeits();
  }

  onReportFormReset() {
    this.submitted = false;
    this.reportForm.reset();
  }
}
