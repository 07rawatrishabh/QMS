import { Component, OnInit } from '@angular/core';
import { ApiService } from "src/app/service/api-service/api-service.service";
import { Globals } from "./../../../globals";
import { Router, ActivatedRoute } from "@angular/router";
import { ENDPOINTS } from 'src/app/common/endpoints';
import { FormBuilder, FormGroup, Validators, FormControl } from "@angular/forms";

import * as moment from 'moment';
import * as XLSX from 'xlsx'
import { PdfServiceService } from 'src/app/service/pdf-service/pdf-service.service';

@Component({
  selector: 'app-points-outflow-report',
  templateUrl: './points-outflow-report.component.html',
  styleUrls: ['./points-outflow-report.component.css']
})
export class PointsOutflowReportComponent implements OnInit {

  loader = false;
  msg: string = "";
  errors: any = "";
  submitted: boolean = false;
  order: string = "createdAt";
  reverse: boolean = true;
  p;
  currentLimit;
  pageLimits;
  filterOptions = ["Consumer", "Retailer", "Wholesaler"]
  filterOption = "";
  editForm: FormGroup;
  reward_id = null;
  image;
  image_name;
  allocated_points = [];
  searchText = ''
  Reportdata = [];

  popoverMessage = "Are You Sure?"


  cancelClicked: any;
  confirmClicked: any;
  topoverTitle;

  confirmationPopoverTitle = 'Confirm Deletion';
  confirmationPopoverMessage = 'Are you sure you want to delete this item?';

  zoneList = [];
  zoneData = [];
  regionList = [];
  regionData = [];
  territoryData = [];
  consumerType: number = 0;
  searchForm: FormGroup;
  consumerTypes = [{
    id: 0,
    name: "Farmer"
  }, {
    id: 1,
    name: "Dealer"
  },
  // }, {
  //   id: 2,
  //   name: "Wholesaler"
  // }, {
  {
    id: 3,
    name: "Retailer"
  }];
  schemeTypes = [{
    id: 0,
    name: "Loyalty Program"
  }, {
    id: 1,
    name: "Lucky Draw"
  },
  ];

  isLp: boolean = true;
  dropdownSettingsScheme = {
    idField: 'id',
    textField: 'name',
    singleSelection: true,
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  dropdownSettingsConsumer = {
    idField: 'id',
    textField: 'name',
    singleSelection: true,
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  dropdownSettingsZone = {
    idField: 'id',
    textField: 'name',
    singleSelection: false,
    allowSearchFilter: true,
    itemsShowLimit: 2,
    closeDropDownOnSelection: true
  };

  dropdownSettingsRegion = {
    idField: 'id',
    textField: 'name',
    singleSelection: false,
    allowSearchFilter: true,
    itemsShowLimit: 2,
    closeDropDownOnSelection: true
  };

  dropdownSettingsTerritory = {
    idField: 'id',
    textField: 'name',
    singleSelection: false,
    allowSearchFilter: true,
    itemsShowLimit: 2,
    closeDropDownOnSelection: true
  };

  dropdownListScheme: any;
  startDate = moment(new Date()).subtract(7, 'days').format("YYYY-MM-DD");
  endDate = moment(new Date()).format("YYYY-MM-DD");
  defaultProgramType = [this.schemeTypes[0]];
  defaultConsumerType = [this.consumerTypes[0]];
  userRegisterData = [];
  // formBuilder: any;
  constructor(
    private globals: Globals,
    private apiService: ApiService,
    private formBuilder: FormBuilder,

    private pdfExporter: PdfServiceService) { }

  ngOnInit(): void {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    this.searchForm = this.formBuilder.group({
      // productId: ["", Validators.required],
      // batchId: ["", Validators.required],
      // locationId: ["", Validators.required],
      startDate: ["", Validators.required],
      endDate: ["", Validators.required],
      // schemeId: ["", Validators.required],
      programType: [this.defaultProgramType, Validators.required],
      consumerType: [this.defaultConsumerType, Validators.required],
      zones: [""],
      regions: [""],
      territories: [""]
    });
    // { id: 0, name: "Farmer" }
    this.getManufacturerDetails();
    this.getList();
  }

  get f() {
    return this.searchForm.controls;
  }

  getList() {
    // console.log("this.searchForm.value.consumerType>>>>>>",this.searchForm.value.consumerType['0']['id']);
    // if(this.searchForm.value.consumerType['0']['id'] >= 0) {
    //   this.consumerType = this.searchForm.value.consumerType['0']['id'];
    // }

    if (!(this.searchForm.value.startDate) && !(this.searchForm.value.endDate)) {
      this.startDate = moment(new Date()).subtract(7, 'days').format("YYYY-MM-DD")
      this.endDate = moment(new Date()).format("YYYY-MM-DD")
      console.log("startDate>>>>>>>", this.startDate);
      console.log("endDate>>>>>>>", this.endDate);
    }

    this.searchForm.patchValue({
      startDate: this.startDate,
      endDate: this.endDate,
      // consumerType: this.consumerTypes[this.consumerType]
    });

    console.log("this.searchForm", this.consumerTypes[this.consumerType])

    this.apiService.post(`${ENDPOINTS.reward.pointAllocationLists}`, { searchForm: this.searchForm.value }, true).subscribe(

      // this.apiService.get(`${ENDPOINTS.reward.pointAllocationList}?consumerType=${this.consumerType}&startDate=${this.startDate}&endDate=${this.endDate}`, true).subscribe(
      (response: any) => {
        this.loader = true;
        // this.apiService
        //   .get("company/pointAllocation/list", true)
        //   .subscribe(
        //     (response: any) => {
        this.loader = false;
        if (response.status == 200 && response.body.success == 1) {
          this.allocated_points = response.body.data
          this.dropdownListScheme = this.allocated_points;
          // this.getOutflowReport();
        }
      },
      (error) => {
        console.error(error);
        this.loader = false;
        this.msg =
          "Server Error";
      }
    );
  }

  getLuckyDrawList() {
    if (!(this.searchForm.value.startDate) && !(this.searchForm.value.endDate)) {
      this.startDate = moment(new Date()).subtract(7, 'days').format("YYYY-MM-DD")
      this.endDate = moment(new Date()).format("YYYY-MM-DD")
      console.log("startDate>>>>>>>", this.startDate);
      console.log("endDate>>>>>>>", this.endDate);
    }

    this.searchForm.patchValue({
      startDate: this.startDate,
      endDate: this.endDate,
      // consumerType: this.consumerTypes[this.consumerType]
    });

    console.log("this.searchForm", this.consumerTypes[this.consumerType]);

    this.apiService.post(`${ENDPOINTS.reward.luckyDrawsList}`, { searchForm: this.searchForm.value }, true).subscribe(
      (response: any) => {
        this.loader = true;
        // this.apiService
        //   .get("company/pointAllocation/list", true)
        //   .subscribe(
        //     (response: any) => {
        this.loader = false;
        if (response.status == 200 && response.body.success == 1) {
          this.allocated_points = response.body.data;
        }
      },
      (error) => {
        console.error(error);
        this.loader = false;
        this.msg =
          "Server Error";
      }
    );
  }

  editAllocation(id) {

  }

  // Method triggered when the user confirms the action
  delItem;
  handleConfirmClick(itemId: number): void {
    this.confirmClicked = true;
    // this.deleteAllocation(itemId);
    this.delItem = itemId;
    var OpenmodalButton = document.getElementById('openModel');
    OpenmodalButton.click();
  }

  // Method triggered when the user cancels the action
  handleCancelClick(): void {
    this.cancelClicked = true;
  }

  deleteAllocation(id) {
    this.apiService.delete(`${ENDPOINTS.reward.pointAllocationDelete}?id=` + id, true).subscribe(
      (response: any) => {
        // this.apiService
        //   .delete("company/pointAllocation/delete?id=" + id, true)
        //   .subscribe(
        //     (response: any) => {
        this.loader = false;
        if (response.status == 200 && response.body.success == 1) {
          this.getList();
        } else {
          this.msg = response.body.message;
        }
        var closemodalButton = document.getElementById('closeModel');
        closemodalButton.click();

      },
      (error) => {
        console.error(error);
        this.loader = false;
        this.msg =
          "Server Error";
      }
    );
  }

  setOrder(value: string) {

    if (this.order === value) {
      this.reverse = !this.reverse;
    }
    this.order = value;
  }

  getPointsOutFlow() {
    console.log("this.searchForm>>>>", this.searchForm.value);
    this.submitted = true;
    if (this.searchForm.invalid) {
      return;
    }
    let programFilter = this.searchForm.value.programType[0].id;

    if (programFilter == 1) {
      this.isLp = false;
      this.startDate = moment(this.searchForm.value.startDate, "YYYY-MM-DD").format("YYYY-MM-DD");
      this.endDate = moment(this.searchForm.value.endDate, "YYYY-MM-DD").format("YYYY-MM-DD");
      console.log("start date >>>>>>", this.startDate);
      console.log("end date >>>>>>", this.endDate);

      console.log("this.searchForm.value.consumerType>>>>>>", this.searchForm.value.consumerType['0']['id']);
      if (this.searchForm.value.consumerType['0']['id'] >= 0) {
        this.consumerType = this.searchForm.value.consumerType['0']['id'];
      }

      this.getLuckyDrawList();
    } else if (programFilter == 0) {
      this.isLp = true;
      // add time
      // this.startDate = moment(this.searchForm.value.startDate, "YYYY-MM-DD").format("YYYY-MM-DD") + " 00:00:00";
      // this.endDate = moment(this.searchForm.value.endDate, "YYYY-MM-DD").format("YYYY-MM-DD") + " 23:59:59";
      this.startDate = moment(this.searchForm.value.startDate, "YYYY-MM-DD").format("YYYY-MM-DD");
      this.endDate = moment(this.searchForm.value.endDate, "YYYY-MM-DD").format("YYYY-MM-DD");
      console.log("start date >>>>>>", this.startDate);
      console.log("end date >>>>>>", this.endDate);

      console.log("this.searchForm.value.consumerType>>>>>>", this.searchForm.value.consumerType['0']['id']);
      if (this.searchForm.value.consumerType['0']['id'] >= 0) {
        this.consumerType = this.searchForm.value.consumerType['0']['id'];
      }

      this.getList();
    }
  }

  getManufacturerDetails() {
    this.loader = true;
    this.apiService.get(ENDPOINTS.parentZoneMaster.zoneList, true).subscribe((response: any) => {
      this.loader = false;
      if (response.status == 200 && response.body.success == 1) {
        this.zoneList = response.body.data;
        this.zoneData = this.zoneList;
        console.log(this.zoneList)
      }
    }, error => {
      console.error(error);
      this.loader = false;
    });
  }

  onSelectZone() {
    this.searchForm.controls['regions'].reset();
    this.searchForm.controls['territories'].reset();
    this.regionData = [];
    this.territoryData = [];
    let zones = this.searchForm.value.zones.map(x => x.id);
    console.log("zone ids>>>>>", zones);
    this.getRegionList(zones);
  }

  onSelectAllZone() {
    this.searchForm.controls['regions'].reset();
    this.searchForm.controls['territories'].reset();
    this.regionData = [];
    this.territoryData = [];
    let zones = this.zoneData.map(x => x.id);
    console.log("zone ids>>>>>", zones);
    this.getRegionList(zones);
  }

  onDeSelectAllZone() {
    this.searchForm.controls['zones'].reset();
    this.searchForm.controls['regions'].reset();
    this.searchForm.controls['territories'].reset();
    this.regionData = [];
    this.territoryData = [];
  }

  onSelectRegion() {
    this.searchForm.controls['territories'].reset();
    // this.regionData = [];
    let regions = this.searchForm.value.regions.map(x => x.id);
    console.log("region ids>>>>>", regions);
    this.getTerritoryList(regions);
  }
  // onAllSelectZone(){
  // }

  onSelectAllRegion() {
    this.searchForm.controls['territories'].reset();
    this.territoryData = [];
    let regions = this.regionData.map(x => x.id);
    console.log("region ids>>>>>", regions);
    this.getTerritoryList(regions);
  }

  onDeSelectAllRegion() {
    this.searchForm.controls['regions'].reset();
    this.searchForm.controls['territories'].reset();
    this.territoryData = [];
  }

  onDeSelectZone() {
    this.searchForm.controls['regions'].reset();
    this.searchForm.controls['territories'].reset();
    this.regionData = [];
    this.territoryData = [];
    let zones = this.searchForm.value.zones.map(x => x.id);
    console.log("zone ids>>>>>", zones);
    this.getRegionList(zones);
  }

  onDeSelectRegion() {
    this.searchForm.controls['territories'].reset();
    this.territoryData = [];
    let regions = this.searchForm.value.regions.map(x => x.id);
    console.log("region ids>>>>>", regions);
    this.getTerritoryList(regions);
  }

  onSelectAllTerritory() {

  }

  onDeSelectAllTerritory() {
    this.searchForm.controls['territories'].reset();
  }

  getRegionList(zoneIds) {
    // /regionList/ByZone/:id
    // let parentZone = {};
    // parentZone = zoneIds;
    this.apiService.post(`company/zone/multiRegions/ByParents`, { parentZone: zoneIds }, true).subscribe(
      (response: any) => {
        if (response.status == 200 && response.body.success == 1) {
          this.regionData = response.body.data;
          this.territoryData = [];
          console.log("regionData>>>>", this.regionData)
        }
      },
      (err) => {
        console.error(err);
      }
    );
  }

  getTerritoryList(regionIds) {
    this.apiService.post(`company/zone/territory/ByRegions`, { territoryIds: regionIds }, true).subscribe(
      (response: any) => {
        if (response.status == 200 && response.body.success == 1) {
          this.territoryData = response.body.data;
          console.log("territoryData>>>>", this.territoryData)
        }
      },
      (err) => {
        console.error(err);
      }
    );
  }

  getOutflowReport(reportType = 'excel') {
    if (this.allocated_points.length > 0) {
      // this.disableButton = false;
      console.log("Report");
      console.log("", this.allocated_points);

      this.Reportdata = this.allocated_points.map(x => {

        let allZones = x.zoneNames.join(', ');
        let allRegions = x.regionNames.join(', ');
        let allTerritories = x.territoryNames.join(', ');
        let allItemCodes = x.product.join(', ');

        return {
          "Scheme Name": x.name,
          "Zone": allZones,
          "Region": allRegions,
          "Territory": allTerritories,
          "Consumer Type": x.consumer_type == 0 ? "Farmer" : (x.consumer_type == 1 ? "Dealer" : (x.consumer_type == 2 ? "Wholesaler" : "Retailer")),
          "Item Code": allItemCodes,
          "Scheme type": x.type == 1 ? "Period" : "Infinite",
          "Start Date": x.start_date != null ? moment(new Date(x.start_date)).format("YYYY-MM-DD") : '-',
          "End Date": x.end_date != null ? moment(new Date()).format("YYYY-MM-DD") : "-",
          "Planned Points": x.reference_points,
          "Redeemed Points": x.redeemed_points
        }
      });

      let date = moment(new Date()).format("YYYY-MM-DD");
      let fileName = 'Points_Outflow_Report_' + date + '.xlsx';

      if (reportType == 'excel') {
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.Reportdata);
        ws['!cols'] = [{ width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
        XLSX.writeFile(wb, fileName);
      }
      else if (reportType = 'pdf') {
        let columnStyles = {
          0: { cellWidth: 30 },
          1: { cellWidth: 70 },
          2: { cellWidth: 35 },
          3: { cellWidth: 70 },
          4: { cellWidth: 100 },
          5: { cellWidth: 45 },
          6: { cellWidth: 60 },
          7: { cellWidth: 40 },
          8: { cellWidth: 40 },
          9: { cellWidth: 40 },
          10: { cellWidth: 40 },
          11: { cellWidth: 45 },
        }
        let header = ['Points Outflow Report', 200];
        this.pdfExporter.exportPDFHorizonal(this.Reportdata, '', '', 'Points_Outflow_Report_' + date, columnStyles, header);
      }


      console.log("d", this.Reportdata);
    }
    else {
      this.msg = "No Details To Export";
    }
  }


  getLuckyDrawOutflowReport(reportType = 'excel') {
    if (this.allocated_points.length > 0) {
      // this.disableButton = false;
      console.log("Report");
      console.log("", this.allocated_points);

      this.Reportdata = this.allocated_points.map(x => {

        let allZones = x.zoneNames.join(', ');
        let allRegions = x.regionNames.join(', ');
        let allTerritories = x.territoryNames.join(', ');
        let allItemCodes = x.skus.join(', ');

        return {
          "Scheme Name": x.draw_name,
          "Zone": allZones,
          "Region": allRegions,
          "Territory": allTerritories,
          "Consumer Type": x.consumer_type == 0 ? "Farmer" : (x.consumer_type == 1 ? "Dealer" : (x.consumer_type == 2 ? "Wholesaler" : "Retailer")),
          "Item Code": allItemCodes,
          "Scheme type": x.type == 1 ? "Period" : "One Time",
          "Start Date": x.start_date != null ? moment(new Date(x.start_date)).format("YYYY-MM-DD") : '-',
          "End Date": x.end_date != null ? moment(new Date()).format("YYYY-MM-DD") : "-",
          "Reward": x.reward,
          "No of Winners": x.no_of_winners,
          "Current Winners": x.currentWinners
        }
      });

      let date = moment(new Date()).format("YYYY-MM-DD");
      let fileName = 'Lucky_Draw_Report_' + date + '.xlsx';


      if (reportType == 'excel') {
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.Reportdata);
        ws['!cols'] = [{ width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
        XLSX.writeFile(wb, fileName);
      }
      else if (reportType == 'pdf') {
        let columnStyles = {
          0: { cellWidth: 20 },
          1: { cellWidth: 60 },
          2: { cellWidth: 35 },
          3: { cellWidth: 60 },
          4: { cellWidth: 90 },
          5: { cellWidth: 45 },
          6: { cellWidth: 60 },
          7: { cellWidth: 40 },
          8: { cellWidth: 40 },
          9: { cellWidth: 40 },
          10: { cellWidth: 40 },
          11: { cellWidth: 40 },
          12: { cellWidth: 45 },
        }
        let header = ['Lucky Draw Report', 210];
        this.pdfExporter.exportPDFHorizonal(this.Reportdata, '', '', 'Lucky_Draw_Report_' + date, columnStyles, header);

      }


      console.log("d", this.Reportdata);
    }
    else {
      this.msg = "No Details To Export";
    }
  }
  exportUserRegister(schemId, startDate, endDate, reportType = 'excel') {
    this.loader = true;
    console.log("s>>>", startDate);
    console.log("e", endDate);
    this.apiService.post(`company/stockReport/userRegisterInfo`, { id: schemId, start: startDate, end: endDate }, true).subscribe(
      (response: any) => {
        this.loader = false;
        if (response.status === 200 && response.body.success == "1") {
          this.userRegisterData = response.body.data;
          console.log("userRegisterData", this.userRegisterData);

        } else {
          this.userRegisterData = [];

        }

        if (this.userRegisterData.length == 0) {
          this.msg = "No Details To Export";
        } else {
          if (reportType == 'excel') {
            console.log(this.userRegisterData);
            const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.userRegisterData);
            ws['!cols'] = [{ width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
            const wb: XLSX.WorkBook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
            XLSX.writeFile(wb, response.body.fileName);
          }
          else if (reportType == 'pdf') {
            let columnStyles = {
              0: { cellWidth: 20 },
              1: { cellWidth: 60 },
              2: { cellWidth: 50 },
              3: { cellWidth: 60 },
              4: { cellWidth: 60 },
              5: { cellWidth: 60 },
              6: { cellWidth: 60 },
              7: { cellWidth: 60 },
              8: { cellWidth: 60 },
              9: { cellWidth: 60 },
              10: { cellWidth: 60 },
              11: { cellWidth: 60 },
              12: { cellWidth: 50 },
            }

            console.log("userRegisterData...", this.userRegisterData)

            let header = ['Points Outflow Report', 200];
            this.pdfExporter.exportPDFHorizonal(this.userRegisterData, '', '', response.body.fileName.replace('.xlsx', ''), columnStyles, header);
          }

        }

      },
      (error) => {
        console.error(error);
        this.loader = false;
        this.msg =
          "Server Error";
      });
  }

  exportLuckyDrawUserRegister(schemId, startDate, endDate, reportType = 'excel') {
    this.loader = true;
    console.log("s>>>", startDate);
    console.log("e", endDate);

    this.apiService.post(`company/stockReport/luckyDrawUserRegisterInfo`, { id: schemId, start: startDate, end: endDate }, true).subscribe(
      (response: any) => {
        this.loader = false;
        if (response.status === 200 && response.body.success == "1") {
          this.userRegisterData = response.body.data;
          console.log("userRegisterData", this.userRegisterData);

        } else {
          this.userRegisterData = [];

        }

        if (this.userRegisterData.length == 0) {
          this.msg = "No Details To Export";
        } else {
          if (reportType == 'excel') {
            console.log(this.userRegisterData)
            const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.userRegisterData);
            ws['!cols'] = [{ width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
            const wb: XLSX.WorkBook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
            XLSX.writeFile(wb, response.body.fileName);
          }
          else if (reportType == 'pdf') {
            let columnStyles = {
              0: { cellWidth: 20 },
              1: { cellWidth: 85 },
              2: { cellWidth: 50 },
              3: { cellWidth: 40 },
              4: { cellWidth: 40 },
              5: { cellWidth: 40 },
              6: { cellWidth: 50 },
              7: { cellWidth: 50 },
              8: { cellWidth: 65 },
              9: { cellWidth: 75 },
              10: { cellWidth: 45 },
              11: { cellWidth: 60 },
              12: { cellWidth: 50 },
            }
            let header = ['Lucky Draw Report', 210];
            this.pdfExporter.exportPDFHorizonal(this.userRegisterData, '', '', response.body.fileName.replace('.xlsx', ''), columnStyles, header);
          }

        }

      },
      (error) => {
        console.error(error);
        this.loader = false;
        this.msg =
          "Server Error";
      });
  }

  resetFilters() {
    this.searchForm.controls['startDate'].reset();
    this.searchForm.controls['endDate'].reset();
    this.searchForm.controls['programType'].reset();
    this.searchForm.controls['consumerType'].reset();
    this.searchForm.controls['zones'].reset();
    this.searchForm.controls['regions'].reset();
    this.searchForm.controls['territories'].reset();
    this.regionData = [];
    this.territoryData = [];
  }

}
