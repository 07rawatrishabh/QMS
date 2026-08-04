import { Component, OnInit } from '@angular/core';

import { ToastrService } from 'ngx-toastr';
import { OrderPipe } from 'src/app/common/order.pipe';
import { Globals } from 'src/app/globals';
import { CompanyService } from '../../service/company.service';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { error } from 'console';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import * as moment from 'moment';
import * as XLSX from 'xlsx'
@Component({
  selector: 'app-consumer-scan-history',
  templateUrl: './consumer-scan-history.component.html',
  styleUrls: ['./consumer-scan-history.component.css']
})
export class ConsumerScanHistoryComponent implements OnInit {
  isReset = false;
  startDate = moment(new Date()).subtract(7, 'days').format("YYYY-MM-DD");
  endDate = moment(new Date()).format("YYYY-MM-DD");
  data: any;
  searchText = "";
  order: string = "result.createdAt";
  reverse: boolean = false
  result: any = [];
  featureId: any = [];
  p;
  scanHistory;
  registration;
  disbursement;
  luckyDraw;
  loyaltyScheme;
  levelName = {
    'P': "Primary",
    'S': "Secondaruy",
    'T': "Teritary",
    'O': "Outer",
  }

  transactionTypes: any = [
    { id: 1, name: 'Scan History' },
    { id: 2, name: 'Registration' },
    // { id: 3, name: 'Disbursement' },
    { id: 4, name: 'Lucky Draw' },
    { id: 5, name: 'Loyalty Scheme' },
  ]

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
  }

  reportType = 1
  ngOnInit(): void {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    this.reportForm = this.formBuilder.group({
      transactionType: ["1", [Validators.required]],
      startDate: [this.startDate, Validators.required],
      endDate: [this.endDate, Validators.required],

    });
    this.getScanHistory();
  }

  get f() {
    return this.reportForm.controls;
  }


  async getScanHistory() {
    this.loader = true;
    let obj = {
      startDate: this.reportForm.value.startDate,
      endDate: this.reportForm.value.endDate,
      type: 1
    }
    this.scanHistory = []
    await this.apiService.post(ENDPOINTS.report.scanHistory, obj, true).subscribe((res: any) => {
      this.loader = false;
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        this.scanHistory = res.body.data;
      } else {
        this.toastr.error(res.body.message);
      }
    },
      (error) => {
        this.loader = false;
      }
    );
  }

  changeTransaction(e) {

    // this.isReset = false;

    console.log("transactionType.....", this.reportForm.value.transactionType)
    if (this.reportForm.value.transactionType == 1) {
      this.getScanHistory();
    }
    else if (this.reportForm.value.transactionType == 2) {
      this.getRegistration();
    }
    else if (this.reportForm.value.transactionType == 3) {
      this.getDisbursement();
    }
    else if (this.reportForm.value.transactionType == 4) {
      this.getLuckyDrawReport();
    }
    else if (this.reportForm.value.transactionType == 5) {
      this.getLoyaltyScheme();
    }


    this.reportType = this.reportForm.value.transactionType
  }

  async download() {

    console.log("report form ", this.reportForm.value);

    this.submitted = true;
    if (this.reportForm.invalid) {
      return;
    }

    let s = moment(this.reportForm.value.startDate, "YYYY-MM-DD");
    let e = moment(this.reportForm.value.endDate, "YYYY-MM-DD");
    let differenceInDays = e.diff(s, 'days');
    console.log("diff days>>>>>>>>", differenceInDays)

    if (differenceInDays < 0) {
      this.loader = false;
      this.toastr.error("Start date cannot be greater than end date");
      return;
    }

    if (differenceInDays > 7) {
      this.toastr.error("Select 7 Days only");
      return;
    }

    this.loader = true;
    let obj = {
      startDate: this.reportForm.value.startDate,
      endDate: this.reportForm.value.endDate,
      type: 1
    }

    if (this.reportForm.value.transactionType == 1) {
      await this.apiService.post(ENDPOINTS.report.scanHistoryDownload, obj, true).subscribe((res: any) => {
        this.loader = false;
        if (res.status == 200 && res.body.success == 1) {
          let date = moment(new Date()).format("YYYY-MM-DD");
          let fileName = `Scaning_Data_${date}.xlsx`;
          this.exportData(res.body.data, fileName);
        } else {
          this.toastr.error(res.body.message);
        }

      },
        (error) => {
          this.loader = false;
        }
      );
    }
    else if (this.reportForm.value.transactionType == 2) {
      await this.apiService.post(ENDPOINTS.report.registrationHistoryDownload, obj, true).subscribe((res: any) => {
        this.loader = false;
        if (res.status == 200 && res.body.success == 1) {
          let date = moment(new Date()).format("YYYY-MM-DD");
          let fileName = `Registration_Data_${date}.xlsx`;
          this.exportData(res.body.data, fileName);
        } else {
          this.toastr.error(res.body.message);
        }

      },
        (error) => {
          this.loader = false;
        }
      );
    }
    else if (this.reportForm.value.transactionType == 3) {
      await this.apiService.post(ENDPOINTS.report.disbursementHistoryDownload, obj, true).subscribe((res: any) => {
        this.loader = false;
        if (res.status == 200 && res.body.success == 1) {
          let date = moment(new Date()).format("YYYY-MM-DD");
          let fileName = `Disbursement_Data_${date}.xlsx`;
          this.exportData(res.body.data, fileName);
        } else {
          this.toastr.error(res.body.message);
        }

      },
        (error) => {
          this.loader = false;
        }
      );
    }
    else if (this.reportForm.value.transactionType == 4) {
      await this.apiService.post(ENDPOINTS.report.luckyDrawHistoryDownload, obj, true).subscribe((res: any) => {
        this.loader = false;
        if (res.status == 200 && res.body.success == 1) {
          let date = moment(new Date()).format("YYYY-MM-DD");
          let fileName = `Lucky_Draw_Report_${date}.xlsx`;
          this.exportData(res.body.data, fileName);
        } else {
          this.toastr.error(res.body.message);
        }

      },
        (error) => {
          this.loader = false;
        }
      );
    } else if (this.reportForm.value.transactionType == 5) {
      await this.apiService.post(ENDPOINTS.report.loyaltySchemeHistoryDownload, obj, true).subscribe((res: any) => {
        this.loader = false;
        if (res.status == 200 && res.body.success == 1) {
          let date = moment(new Date()).format("YYYY-MM-DD");
          let fileName = `Loyalty_Scheme_Report_${date}.xlsx`;
          this.exportData(res.body.data, fileName);
        } else {
          this.toastr.error(res.body.message);
        }

      },
        (error) => {
          this.loader = false;
        }
      );
    }
    else {
      this.loader = false;
    }

  }


  setOrder(value: string) {
    if (this.order === value) {
      this.reverse = !this.reverse;
    }

    this.order = value;
  }

  exportReport() {
    console.log("report form ", this.reportForm.value);

    this.submitted = true;
    if (this.reportForm.invalid) {
      return;
    }

    let s = moment(this.reportForm.value.startDate, "YYYY-MM-DD");
    let e = moment(this.reportForm.value.endDate, "YYYY-MM-DD");
    let differenceInDays = e.diff(s, 'days');
    console.log("diff days>>>>>>>>", differenceInDays)

    if (differenceInDays > 7) {
      this.toastr.error("Select 7 Days only");
      return;
    }

  }

  onReportFormReset() {
    // this.isReset = true;
    this.submitted = false;
    this.reportForm.reset();
    this.loader = true;
    setTimeout(() => {
      this.reportType = 1
      this.reportForm.patchValue({
        transactionType: 1,
        startDate: this.startDate,
        endDate: this.endDate,
      });
      this.getScanHistory();
    }, 500);

  }

  exportData(data, fileName) {
    if (data.length > 0) {

      // let date = moment(new Date()).format("YYYY-MM-DD");
      // let fileName = `Scaning_Data_${date}.xlsx`;

      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);

      if (fileName.includes('Scaning_Data')) {
        for (let i = 2; i <= data.length + 1; i++) {
          ws[`D${i}`].t = 'd';
          ws[`D${i}`].z = 'yyyy-mm-dd';
        }
      }

      ws['!cols'] = [{ width: 20 }, { width: 20 }, { width: 20 }, { width: 15 }, { width: 30 }, { width: 15 }, { width: 15 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 15 }, { width: 20 }, { width: 30 }, { width: 15 }, { width: 15 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 30 }]
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      XLSX.writeFile(wb, fileName);

    }
    else {
      this.toastr.error("No Details To Export");
    }
  }

  async getRegistration() {
    this.loader = true;
    let obj = {
      startDate: this.reportForm.value.startDate,
      endDate: this.reportForm.value.endDate,
      type: 1
    }
    this.registration = []

    await this.apiService.post(ENDPOINTS.report.registrationHistory, obj, true).subscribe((res: any) => {
      this.loader = false;
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        this.registration = res.body.data;
      } else {
        this.toastr.error(res.body.message);
      }
    },
      (error) => {
        this.loader = false;
      }
    );
  }
  async getLuckyDrawReport() {
    this.loader = true;
    let obj = {
      startDate: this.reportForm.value.startDate,
      endDate: this.reportForm.value.endDate,
      type: 1
    }
    this.luckyDraw = []

    await this.apiService.post(ENDPOINTS.report.luckyDrawHistory, obj, true).subscribe((res: any) => {
      this.loader = false;
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        this.luckyDraw = res.body.data;
      } else {
        this.toastr.error(res.body.message);
      }
    },
      (error) => {
        this.loader = false;
      }
    );
  }

  async getLoyaltyScheme() {
    this.loader = true;
    let obj = {
      startDate: this.reportForm.value.startDate,
      endDate: this.reportForm.value.endDate,
      type: 1
    }
    this.loyaltyScheme = []

    await this.apiService.post(ENDPOINTS.report.loyaltySchemeHistory, obj, true).subscribe((res: any) => {
      this.loader = false;
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        this.loyaltyScheme = res.body.data;
      } else {
        this.toastr.error(res.body.message);
      }
    },
      (error) => {
        this.loader = false;
      }
    );
  }

  async getDisbursement() {
    this.loader = true;
    let obj = {
      startDate: this.reportForm.value.startDate,
      endDate: this.reportForm.value.endDate,
      type: 1
    }
    this.disbursement = []
    await this.apiService.post(ENDPOINTS.report.disbursementHistory, obj, true).subscribe((res: any) => {
      this.loader = false;
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        this.disbursement = res.body.data;
      } else {
        this.toastr.error(res.body.message);
      }
    },
      (error) => {
        this.loader = false;
      }
    );
  }

}
