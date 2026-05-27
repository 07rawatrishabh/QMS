import { Component, OnInit } from '@angular/core';
import { OrderPipe } from 'src/app/common/order.pipe';
import { ToastrService } from 'ngx-toastr';
import { Globals } from 'src/app/globals';
import { ApiService } from 'src/app/service/api-service/api-service.service';

import * as pluginDataLabels from "chartjs-plugin-datalabels";
declare var jQuery: any;
declare var $: any;

@Component({
  selector: 'app-authentication-dashboard',
  templateUrl: './authentication-dashboard.component.html',
  styleUrls: ['./authentication-dashboard.component.css']
})
export class AuthenticationDashboardComponent implements OnInit {
  expCodesTemp = [];
  sameLocationDiffCodeTemp = [];
  complaintReportData = [];
  complaintReportType = "Complaints";
  order: string = "createdAt";
  reverse: boolean = false;
  result = {};
  p;
  currentLimit;
  pageLimits;
  pagination: true;
  latitude = 43.879078;
  longitude = -103.4615581;
  productResults: any = [];
  selectedExpCode: any;
  selectedFilter = "7d";
  selectedProduct: any = "";
  appliedDuration: any;
  selectedDurationTitle = "Weekly";
  queryString = "?duration=7d";
  filterStartDate;
  filterEndDate;
  sameCodeDiffCityResult: any = [];
  sameLocationDiffCodeResult: any = [];
  expCodesFromAnyLocResult: any = [];
  displayReport: any = {
    status: false,
    sameCodeDiffCity: false,
    sameNoDiffCode: false,
    sameLocationDiffCode: false,
    expCodeAnyLoc: false,
    complaints: false,
  };
  markers = {
    sameCodeDiffCity: [],
    sameNoDiffCode: [],
    expCodesFromAnyLoc: [],
    sameLocationDiffCode: [],
  };
  public images = [];
  selectedMarker;
  mobileNumber = [];
  mobileOptions: any[] = [];
  selectedCodeIndex = 0;
  codeOptions: any[] = [];
  selectedCityIndex = 0;
  selectedSameNo = null;
  storeSelect;
  selectedMobileNumber: any;
  point: any;
  selectedCity: any = 57606;
  selectedCode: any;
  storeNames = [];
  storeData = [];
  storeReportData = [];
  showSameNumberLoader: boolean = false;
  showSameCodeDiffCityLoader: boolean = false;
  sameLocationDiffCodeLoader: boolean = false;
  expCodeLoader: boolean = false
  loader: boolean = false;
  public complaintLegends = true;
  public complaintChartPlugin = [pluginDataLabels];
  // public complaintChartOptions: ChartOptions = {
  //   responsive: true,
  //   // We use these empty structures as placeholders for dynamic theming.
  //   scales: { xAxes: {}, yAxes: {} },
  //   plugins: {
  //     datalabels: {
  //       anchor: "end",
  //       align: "end",
  //     },
  //   },
  // };
  //public complaintChartType: ChartType = "bar";
  //public complaintChartLabels: Label[] = [];
  //sameLocationDiffCodeResult: any = [];
  // public complaintChartDataSet: ChartDataset[] = [
  //   {
  //     data: [],
  //     label: "Complaint",
  //     borderColor: "#e625ea",
  //     backgroundColor: "#e625ea90",
  //     hoverBackgroundColor: "#e625ea95",
  //     hoverBorderColor: "#e625ea99",
  //   },
  // {
  //   data: [],
  //   label: "Multiple Verified",
  //   borderColor: "#8226f5",
  //   backgroundColor: "#8226f590",
  //   hoverBackgroundColor: "#8226f595",
  //   hoverBorderColor: "#8226f599",
  // },
  //];
  constructor(private apiService: ApiService,
    private orderPipe: OrderPipe,
    public toastr: ToastrService,
    private globals: Globals) {
    // orderPipe.transform(this.result, this.order);
  }


  ngOnInit(): void {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    //this.loadCharts();
    //this.getmap();
    // this.getProducts();
    //this.loadDatePickerScript();
    //console.log("------------------------------check", this.selectedProduct);
    this.onApplyClick()
  }

  async getProducts() {
    this.apiService.get('counterfeiting/getProductDetails', true).subscribe((res: any) => {
      if (res.status == 200 && res.body.success == 1) {
        this.productResults = res.body.data;
        //console.log("Avail Products", this.productResults)
      }
    }, (error: any) => {
      console.error(error);
    }
    )
  };

  singleDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  filterList = [
    { id: '7d', name: 'Weekly' },
    { id: 'm', name: 'Monthly' },
    { id: 'y', name: 'Yearly' },
    { id: 'c', name: 'Custom' }
  ];

  selectedFilterItems: any[] = [{ id: '7d', name: 'Weekly' }];

  onBackClick() {
    this.displayReport.status = false;
  }

  setOrder(value: string) {
    if (this.order === value) {
      this.reverse = !this.reverse;
    }
    this.order = value;
  }

  onChangeCodeIndex(item: any) {
    //console.log(this.sameCodeDiffCityResult);
    this.selectedCodeIndex = item.id;
    // console.log(this.selectedCodeIndex)
  }

  onChangeMobileNo(item: any) {
    //console.log(num);
    this.selectedSameNo = item.id;
    this.selectedMobileNumber = item.id;
  }

  onChartClick(v) {
    //console.log(v);
    this.selectedCityIndex = v.active[0]._index;
    this.viewReport("sameLocationDiffCode");
  }

  async onApplyClick() {
    this.appliedDuration = this.selectedFilter;

    if (this.selectedFilter === "7d") {
      this.selectedDurationTitle = "Weekly";
      this.queryString = `?duration=7d`;
    } else if (this.selectedFilter === "m") {
      this.selectedDurationTitle = "Monthly";
      this.queryString = `?duration=m`;
    } else if (this.selectedFilter === "y") {
      this.selectedDurationTitle = "Yearly";
      this.queryString = `?duration=y`;
    } else {
      this.selectedDurationTitle = "Custom";
      this.filterStartDate = document.getElementById("startDate")["value"];
      this.filterEndDate = document.getElementById("endDate")["value"];
      let splitedStartDate = this.filterStartDate.split("/");
      let splitedEndDate = this.filterEndDate.split("/");
      let startDate =
        splitedStartDate[2] +
        "-" +
        splitedStartDate[1] +
        "-" +
        splitedStartDate[0];
      let endDate =
        splitedEndDate[2] + "-" + splitedEndDate[1] + "-" + splitedEndDate[0];
      this.queryString = `?duration=c&start=${startDate}&end=${endDate}`;
    }
    this.displayReport.status = false;
    this.loadCharts();
  }

  onFilterChange(item: any) {
    this.selectedFilter = item.id;
    if (this.selectedFilter === "c") {
      console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> in the func.")
      this.loadDatePickerScript();
    }
    this.onApplyClick();
  }

  loadDatePickerScript() {
    jQuery(document).ready(function () {
      jQuery("#startDate").daterangepicker(
        {
          singleDatePicker: true,
          showDropdowns: true,
          locale: {
            format: "DD/MM/YYYY",
          },
          maxDate: new Date(),
          autoclose: true,
          minYear: 1901,
        },
        function (start, end, label) {
          console.log("s: ", start, "e: ", end, "l: ", label);

          jQuery("#endDate").daterangepicker(
            {
              singleDatePicker: true,
              showDropdowns: true,
              locale: {
                format: "DD/MM/YYYY",
              },
              maxDate: new Date(),
              minDate: start,
              autoclose: true,
              minYear: 1901,
            },
            function (start, end, label) {
              console.log(start, end, label);
            }
          );
        }
      );

      jQuery("#endDate").daterangepicker(
        {
          singleDatePicker: true,
          showDropdowns: true,
          locale: {
            format: "DD/MM/YYYY",
          },
          maxDate: new Date(),
          minDate: new Date(),
          autoclose: true,
          minYear: 1901,
        },
        function (start, end, label) {
          console.log(start, end, label);
        }
      );
    });
  }

  loadCharts() {
    this.getmap();
    this.loadSameNoMultipleCodes();
    // this.loadSameLocationDiffCode();
    // this.expiredProductsFromAnyLoc();
  }

  async getmap() {
    this.showSameCodeDiffCityLoader = true;
    this.apiService
      .get(
        `company/dashboard/authenticationGetFrequency${this.queryString}&productId=${this.selectedProduct}`,
        true
      )
      .subscribe(
        (response: any) => {
          this.showSameCodeDiffCityLoader = false;
          //console.log(response, ">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>")
          if (response.status == 200 && response.body.success == 1) {
            this.sameCodeDiffCityResult = response.body.data;
            this.codeOptions = this.sameCodeDiffCityResult.map((_, i) => ({ id: i, name: (i + 1).toString() }));
            console.log("data is here::::", this.sameCodeDiffCityResult);
            this.markers.sameCodeDiffCity.length = 0;
            if (response.body.data.length > 0) {
              response.body.data[response.body.data.length - 1].data.forEach(
                (item) => {
                  this.markers.sameCodeDiffCity.push({
                    lat: Number(item.latitude),
                    lng: Number(item.longitude),
                    alpha: 1,
                    data: item,
                  });
                }
              );
            }
          }
          console.log(this.markers.sameCodeDiffCity);
        },
        (err) => {
          this.showSameCodeDiffCityLoader = false;
          console.error(err);
        }
      );
  }

  onSetComplainImage(frontImg, backImg, purchaseImg) {
    this.images.length = 0;

    // this.images = [
    //   { src: Config.API_LOGIN_URL + 'reports/' + frontImg, caption: "Front Image" },
    //   { src: Config.API_LOGIN_URL + 'reports/' + backImg, caption: "Back Image" },
    //   { src: Config.API_LOGIN_URL + 'reports/' + purchaseImg, caption: "Purchase Bill Image" }
    // ]
  }

  async viewReport(key, identity = null) {
    this.selectedCodeIndex = 0;
    //this.complaintReportData.length = 0;
    this.displayReport.status = true;
    this.displayReport[key] = true;

    if (identity == '1') {
      this.sameLocationDiffCodeTemp = this.sameLocationDiffCodeResult
      console.log(this.sameLocationDiffCodeTemp)
    }

    if (identity = '3') {
      this.expCodesTemp = this.expCodesFromAnyLocResult;
    }

    Object.keys(this.displayReport).forEach((item) => {
      if (item != "status" && item != key) {
        this.displayReport[item] = false;
      }
    });

    if (key == "complaints") {
      //this.complaintReportType = 'Complaints';
      //this.onChangeReportType(this.complaintReportType);
    }
  }

  selectMarker(event, v, key, identity = null) {
    console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> check 123", v, ">>>>>>>>>>>>>>>", event.title);
    this.viewReport(key);

    this.selectedMarker = {
      lat: event.latitude,
      lng: event.longitude,
    };

    this.mobileNumber.length = 0;
    if (identity == "1") {
      this.mobileNumber = Object.keys(v.phoneNumber);
    } else if (identity == "2") {
      console.log("=======================", this.sameLocationDiffCodeResult)
      this.sameLocationDiffCodeTemp = this.sameLocationDiffCodeResult.filter(value => value.city_id == v.city_id)
      console.log(this.sameLocationDiffCodeTemp)
    } else if (identity == "3") {
      this.expCodesTemp = [];
      this.expCodesTemp.push(v);
    } else {
      this.mobileNumber = Object.keys(this.result[v].data);
      let index = this.mobileNumber.indexOf(event.title);
      console.log('----', this.mobileNumber, index)

      index = (index == -1) ? 0 : index;

      this.selectedMobileNumber = event.title;

      this.selectedCity = v;
      this.selectedSameNo = this.mobileNumber[index];
    }
    this.mobileOptions = this.mobileNumber.map(num => ({ id: num, name: num }));
  }

  loadSameNoMultipleCodes() {
    this.showSameNumberLoader = true;
    this.apiService
      .get(
        `company/dashboard/sameNumberAuthenticateMultipleCodes${this.queryString}&productId=${this.selectedProduct}`,
        true
      )
      .subscribe(
        (response: any) => {
          this.mobileNumber = [];
          this.showSameNumberLoader = false;
          if (response.status == 200 && response.body.success == 1) {
            this.result = response.body.data;
            this.markers.sameNoDiffCode.length = 0;
            Object.keys(response.body.data).forEach((item) => {
              Object.keys(response.body.data[item].data).forEach((subItem: any) => {
                if (!this.mobileNumber.includes(response.body.data[item].data[subItem].phone)) {
                  this.mobileNumber.push(response.body.data[item].data[subItem].phone);
                }
                this.mobileOptions = this.mobileNumber.map(num => ({ id: num, name: num }));
                this.markers.sameNoDiffCode.push({
                  lat: Number(response.body.data[item]?.data[subItem]?.latitude ?? '0.00'),
                  lng: Number(response.body.data[item]?.data[subItem]?.longitude ?? '0.00'),
                  alpha: 1,
                  title: subItem,
                  data: item,
                });
              })
            });
          }

          console.log("Multiple Codes Scanned By Same Number");
        },
        (err) => {
          this.showSameNumberLoader = false;
          console.error(err);
        }
      );
  }

  loadSameLocationDiffCode() {
    this.sameLocationDiffCodeLoader = true;
    this.apiService
      .get(
        `company/dashboard/multiple-codes-scanned-in-same-location${this.queryString}&productId=${this.selectedProduct}`,
        true
      )
      .subscribe(
        (response: any) => {
          this.sameLocationDiffCodeLoader = false;
          if (response.status == 200 && response.body.success == 1) {
            this.sameLocationDiffCodeResult = [];
            // this.sameLocationDiffCodeResult = response.body.data;
            this.markers.sameLocationDiffCode.length = 0;
            if (response.body.data.length > 0) {
              for (let i = 0; i < response.body.data.length; i++) {
                response.body.data[i].data.forEach(
                  (item) => {
                    this.sameLocationDiffCodeResult.push(item)
                    this.markers.sameLocationDiffCode.push({
                      lat: Number(item.latitude),
                      lng: Number(item.longitude),
                      alpha: 1,
                      data: item,
                    });
                  }
                );
              }
              console.log("Same Code Scanned From Different Cities");
            }
            console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> output", this.sameLocationDiffCodeResult);
            if (this.sameLocationDiffCodeResult) {
              //this.toastr.warning("Warning: Multiple instances of same codes are getting scanned from same location - see multiple codes scanned from same location map for details", 'click to dismiss', { timeOut: 20000 });
            }
            let d = [];
            //this.radarChartData.length = 0;
            //this.radarChartLabels.length = 0;
            this.sameLocationDiffCodeResult.forEach((element) => {
              // d.push(element.data.length);
              //this.radarChartData.push(element.data.length);
              //this.radarChartLabels.push(element.cityName);
            });

            // console.log("d: ", d);
            // this.radarChartData.push({ label: "city", data: d });
          }
          //console.log(response);
        },
        (err) => {
          this.sameLocationDiffCodeLoader = false;
          console.error(err);
        }
      );
  }

  expiredProductsFromAnyLoc() {
    this.expCodeLoader = true;
    this.apiService
      .get(
        `company/dashboard/expired-codes-scanned-in-any-location${this.queryString}&productId=${this.selectedProduct}`,
        true
      )
      .subscribe(
        (response: any) => {
          this.expCodeLoader = false;
          if (response.status == 200 && response.body.success == 1) {
            this.expCodesFromAnyLocResult = response.body.data;
            this.expCodesTemp = this.expCodesFromAnyLocResult;
            this.markers.expCodesFromAnyLoc.length = 0;
            if (response.body.data.length > 0) {
              response.body.data.forEach(
                (item) => {
                  this.markers.expCodesFromAnyLoc.push({
                    lat: Number(item.latitude),
                    lng: Number(item.longitude),
                    alpha: 1,
                    data: item,
                  });
                }
              );
            }
            console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>random", this.markers.expCodesFromAnyLoc)
            let d = [];
            //this.radarChartData.length = 0;
            //this.radarChartLabels.length = 0;
            this.sameLocationDiffCodeResult.forEach((element) => {
              // d.push(element.data.length);
              //this.radarChartData.push(element.data.length);
              //this.radarChartLabels.push(element.cityName);
            });

            // console.log("d: ", d);
            // this.radarChartData.push({ label: "city", data: d });
          }
          //console.log(response);
        },
        (err) => {
          this.expCodeLoader = false;
          console.error(err);
        }
      );

  }

}
