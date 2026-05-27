import { Component, Inject, OnInit, Renderer2 } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { AdminService } from 'src/app/service/admin.service';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { HttpParams } from '@angular/common/http';
import * as pluginDataLabels from 'chartjs-plugin-datalabels';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { CompanyService } from '../../service/company.service';
declare var jQuery: any

@Component({
  selector: 'app-marketing-dashboard',
  templateUrl: './marketing-dashboard.component.html',
  styleUrls: ['./marketing-dashboard.component.css']
})
export class MarketingDashboardComponent implements OnInit {

  searchForm: FormGroup;

  startDate: Date;
  endDate: Date;
  dailyVerifiedProductCount = null;
  dailyRegisterProductsCount = null;
  WeeklyBrandVerifiedDemoLoader = false;
  WeeklyBrandVerifiedlineLoader = false;
  WeeklyBrandVerifiedLoader = false;
  WeeklyBrandVerifiedMapLoader = false;


  selectedDurationTitle = "Weekly";
  type;

  //pie chart 
  doughnutChartData1: number[] = [25, 45, 30];
  doughnutChartLabels1: string[] = ['Label 1', 'Label 2', 'Label 3'];

  doughnutChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'left',
        labels: {
          boxWidth: 15,
          padding: 15,
        },
        datalabels: {
          anchor: 'end',
          align: 'start',
          color: 'white',
          formatter: (value, ctx) => {
            // let sum = ctx.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
            let percentage = 'x';
            return percentage;
          },
        },
      },
    },
    layout: {
      padding: {
        left: 40,
        right: 20,
        top: 20,
        bottom: 20,
      },
    },
  };

  public chartPlugins = [pluginDataLabels];

  public pieChartOptions: any = {
    maintainAspectRatio: false,
    responsive: true,
    height: 800,
    width: '100%',
    plugins: {
      legend: {
        position: 'left',
        labels: {
          boxWidth: 15,
          padding: 15,
        },
        datalabels: {
          formatter: (value, ctx) => {
            let sum = 0;
            let dataArr: any[] = ctx.chart.data.datasets[0].data;
            dataArr.map((data: number) => {
              sum += data;
            });
            let percentage = (value * 100 / sum).toFixed(2) + "%";
            return percentage;
          },
          color: '#fff',
        }
      },
      tooltips: {
        enabled: true,
        callbacks: {
          label: function (tooltipItem, data) {
            let label = data.labels[tooltipItem.index];
            let count: any = data
              .datasets[tooltipItem.datasetIndex]
              .data[tooltipItem.index];
            return label + ": " + new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(count);
          },
        },
      },
      datalabels: {
        display: true,
        color: 'white',
        formatter: (value, ctx) => {
          let sum = ctx.dataset.data.reduce((a, b) => a + b, 0);
          let percentage = ((value / sum) * 100).toFixed(2) + '%';
          return percentage;
        },
      },
    },
    layout: {
      padding: {
        left: 40,
        right: 20,
        top: 20,
        bottom: 20,
      },
    },
  };





  //Line Chart Data Start

  public lineChartData: Array<any> = [];

  public lineChartLabels: Array<any> = [];
  public lineChartOptions: any = {
    maintainAspectRatio: false, // Disable aspect ratio to set fixed height
    responsive: false, // Disable responsiveness
    height: 300,
    width: '100%', // Set width to 100%
  };
  public lineChartLegend: boolean = true;


  //Line Chart Data Finish

  // Doughnut
  public doughnutChartLabels: string[] = [];
  public doughnutChartData: any = [];

  //bar chart 
  public barChartData: Array<any> = [];

  public barChartLabels: Array<any> = [];
  public barChartLegend: boolean = true;
  public barChartOptions: any = {
    scales: {
      xAxes: [{ stacked: true }],
      yAxes: [{ stacked: true }]
    },
    maintainAspectRatio: false, // Disable aspect ratio to set fixed height
    responsive: false, // Disable responsiveness
    height: 300,
    width: '100%', // Set width to 100%
  };
  // public donutColors = [
  //   {
  //     backgroundColor: ,
  //   },
  // ];

  public donutColors: Array<any> = [
    { // all colors in order
      backgroundColor: ["#8226f5", "#e625ea", "#007bff", "#00d0ff"]
    }
  ]


  appliedBrand = 0;
  appliedDuration;

  //Heat Map Data Finish
  loader: boolean = false;
  mapdata: any;
  cityCount = null;


  filterStartDate: Date = null;
  filterEndDate: Date = null;

  brandsList = [];

  dailyVerifiedProductCountDemo = null;
  dailyVerifiedProductCountDemoPer = { m: 0, f: 0 };

  selectedFilter = "w";

  queryString = "?duration=w";

  //Filter Selection 


  //Filter Objects
  filterType: any = [{ id: 0, name: "SKUs Wise", headerName: 'SKUs' },
  { id: 1, name: "Scheme Wise", headerName: 'Schemes' },
    // { id: 2, name: "Consumer Wise", headerName: 'Consumers' },
    // { id: 3, name: "Region Wise", headerName: 'Regions' },
  ];//1

  baseType: any = [{ id: 0, name: "Claim Rewards" }];//2

  filterObjectList: any = [];

  SKUsList: any = [];//3

  customerList: any = [{ id: 0, name: "Farmer" },
  { id: 1, name: "Dealer" },
  { id: 3, name: "Retailer" }];//4


  schemeList: any = [];

  //Store Selected Object
  selectedFilterType: any = 0;//1
  selectType = 0;//2
  selectedObject: any = [];//3

  selectedSKUs: any = [];//3
  selectedCustomer: any = [];
  selectedRegion = 0;
  selectedScheme: any = [];

  selectedBrand = 0;


  //ngfilter Setting
  singleDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    itemsShowLimit: 1,
    allowSearchFilter: true
  };
  multiDropdownSettings = {
    singleSelection: false,
    idField: 'id',
    textField: 'name',
    itemsShowLimit: 1,
    allowSearchFilter: true
  };

  ZRTdropdownSettings = {
    idField: 'id',
    textField: 'name',
    singleSelection: false,
    allowSearchFilter: true,
    itemsShowLimit: 2,
    closeDropDownOnSelection: true
  };

  durationSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    itemsShowLimit: 1,
    closeDropDownOnSelection: true,
    allowSearchFilter: false
  };

  durationList = [
    { id: 'w', name: 'Weekly' },
    { id: 'm', name: 'Monthly' },
    { id: 'y', name: 'Yearly' },
    { id: 'c', name: 'Custom' }
  ];

  selectedDurationData = [];
  defaultConsumerType = [this.customerList[0]];
  //error
  msg: any;
  constructor(
    public adminService: AdminService,
    // private companyService: CompanyService,
    private apiService: ApiService,
    private _renderer2: Renderer2,
    private toastr: ToastrService,
    private formBuilder: FormBuilder,
    @Inject(DOCUMENT) private _document: Document,
  ) {
    //sourceFiles.files = [ 'india-population.json', 'india.json'];
  }

  public globalThis = this;

  async ngOnInit() {
    this.searchForm = this.formBuilder.group({
      // productId: ["", Validators.required],
      // batchId: ["", Validators.required],
      // locationId: ["", Validators.required],
      startDate: [""],
      endDate: [""],
      // schemeId: ["", Validators.required],
      skus: [""],
      consumerType: [""],
      zones: [""],
      regions: [""],
      territories: [""]
    });
    // await this.dailyScan();
    this.getSkusList();
    // this.getSchemeList();
    // await this.brandScan();
    // await this.getBrandsList();
    this.onSelectedType(0);
    this.getManufacturerDetails();
    this.getPointsOutFlow();
    this.loadHeadMap([10, 20]);
    this.selectedDurationData = this.durationList.filter(x => x.id == this.selectedFilter);
  }
  get f() {
    return this.searchForm.controls;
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
        }
      );

    });
  }

  onFilterChange(event) {
    if (event.target.value === "c") {
      this.loadDatePickerScript();
    }
  }

  onDurationSelect(item: any) {
    this.selectedFilter = item.id;
    this.onFilterClick(); // Using onFilterClick logic if needed, or just setting appliedDuration?
    // The original template had (change)="onFilterChange($event)".
    // onFilterChange checks event.target.value == 'c' -> loadDatePickerScript()
    if (this.selectedFilter === "c") {
      this.loadDatePickerScript();
    }
  }
  onDurationDeSelect(item: any) {
    // If deselected, maybe default to Weekly?
    this.selectedFilter = 'w';
    this.selectedDurationData = this.durationList.filter(x => x.id == this.selectedFilter);
  }

  onFilterClick() {
    this.selectedFilter = this.appliedDuration || "w";
    this.selectedBrand = this.appliedBrand || this.selectedBrand;
  }

  onApplyFilter() {
    this.appliedBrand = this.selectedBrand;
    this.appliedDuration = this.selectedFilter;
    this.submitted1 = true;
    console.log(this.filterStartDate)
    if ((this.selectedFilter == 'c') && (this.filterStartDate == null || this.filterEndDate == null)) {
      return;
    }
    if ((new Date(this.filterEndDate).getTime() - new Date(this.filterStartDate).getTime()) < 0) {
      this.toastr.error("EndDate Shold Be Greater Then StartDate");
      return;
    }
    this.loadCharts();
  }

  getDailyCityCount() {
    this.apiService.get("cityCount" + this.queryString, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == "1") {
          this.cityCount = response.body.data.count;
        }
      },
      (err) => {
        console.error(err);
      }
    );
  }

  getWeeklyVerifiedProductDemo() {
    this.WeeklyBrandVerifiedDemoLoader = true;
    this.apiService
      .get("demographicUser" + this.queryString, true)
      .subscribe((response: any) => {
        this.WeeklyBrandVerifiedDemoLoader = false;
        if (response.status === 200 && response.body.success == "1") {
          let data = response.body.data;
        }
      }, err => {
        this.WeeklyBrandVerifiedDemoLoader = false;
      });
  }

  loadHeadMap(data) {

    jQuery("#mapindiawrap").empty();
    jQuery("#mapindiawrap").vectorMap({
      map: "in_mill",
      regionStyle: {
        initial: {
          fill: "#b7c8ff",
        },
      },
      series: {
        regions: [
          {
            values: data,
            scale: ["#4169E1", "#FF69B4"],
            normalizeFunction: "polynomial",
            legend: {
              vertical: true,
              labelRender: function (v) {
                return v.toString().indexOf(".") != -1 ? v.toFixed(1) : v;
              },
            },
          },
        ],
      },
      onRegionTipShow: function (e, el, code) {
        el.html(
          el.html() + ` ( Registrations - ` + (data[code] || 0) + ")"
        );
      },
    });
  }



  // async ngAfterViewInit() {
  //   // await this.getPrtoductRegistrationsMapData();
  // }

  async getMFCount() {
    this.apiService
      .get("dailyUser" + this.queryString, true)
      .subscribe((response: any) => {
        if (response.status === 200 && response.body.success == "1") {
          this.dailyVerifiedProductCountDemo = response.body.data;

          if (
            this.dailyVerifiedProductCountDemo.f >
            this.dailyVerifiedProductCountDemo.m
          ) {
            this.dailyVerifiedProductCountDemoPer.f = 60;
            this.dailyVerifiedProductCountDemoPer.m =
              (this.dailyVerifiedProductCountDemo.m * 60) /
              this.dailyVerifiedProductCountDemo.f;
          } else if (
            this.dailyVerifiedProductCountDemo.f ==
            this.dailyVerifiedProductCountDemo.m
          ) {
            let per = 0;
            if (this.dailyVerifiedProductCountDemo.f != 0) {
              per = 60;
            }
            this.dailyVerifiedProductCountDemoPer.f = per;
            this.dailyVerifiedProductCountDemoPer.m = per;
          } else {
            this.dailyVerifiedProductCountDemoPer.m = 60;
            this.dailyVerifiedProductCountDemoPer.f =
              (this.dailyVerifiedProductCountDemo.f * 60) /
              this.dailyVerifiedProductCountDemo.m;
          }

        }
      });
  }



  getBrandsList() {
    // this.companyService.getBrands().subscribe((response: any) => {
    //   this.brandsList = response.data.brands;
    //   this.queryString = `?duration=w&brandId=${this.selectedBrand}`;
    //   this.loadCharts();
    // });
  }

  submitted: boolean = false;
  submitted1: boolean = false;
  async loadCharts() {
    if (this.selectedScheme.length == 0) {
      return;
    }

    await this.getProductRegistrationsDoughnutChartData();
    await this.getProductRegistrationsLineChartData();
    await this.getPrtoductRegistrationsMapData();
    this.submitted1 = false;
  }

  random() {
    return Math.floor(Math.random() * (100 - 1 + 1) + 1)
  }

  doughnutLoader: Boolean = false;
  async getProductRegistrationsDoughnutChartData() {
    console.log(this.filterEndDate);
    console.log(this.filterStartDate);

    let scheme = this.schemeList.filter(x => x.id == this.selectedScheme[0].id);
    console.log(scheme);
    this.type = 'Product';
    this.doughnutLoader = true;
    this.apiService.post(`company/dashboard/Doughnut`, { id: this.selectedScheme[0].id, filterType: this.selectedFilter, start: this.filterStartDate, end: this.filterEndDate }, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == "1") {
          this.doughnutChartData = response.body.data;
        } else {
          this.doughnutChartData = [];
        }
        this.doughnutLoader = false;
      },
      (error) => {
        console.error(error);
        this.doughnutLoader = false;
        this.loader = false;
        this.msg =
          "Server Error";
      }
    );
  }
  graphLoader: boolean = false;
  async getProductRegistrationsLineChartData() {
    this.graphLoader = true;
    this.apiService.post(`company/dashboard/lineChart`, { id: this.selectedScheme[0].id, filterType: this.selectedFilter, start: this.filterStartDate, end: this.filterEndDate }, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == "1") {
          this.doughnutChartData = response.body.data;
          this.lineChartLabels = response.body.data.lineChartDataGroup.lineChartLabels;
          this.lineChartData = response.body.data.lineChartDataGroup.lineChartData;
          this.barChartLabels = response.body.data.barChartDataGroup.barChartLabels;
          this.barChartData = response.body.data.barChartDataGroup.barChartData;
        } else {
          this.lineChartLabels = [];
          this.lineChartData = [];
          this.barChartLabels = [];
          this.barChartData = [];
        }
        this.graphLoader = false;
      },
      (error) => {
        console.error(error);
        this.graphLoader = false;
        this.loader = false;
        this.msg =
          "Server Error";
      }
    );
  }
  mapLoader: Boolean = false;
  async getPrtoductRegistrationsMapData() {
    this.mapLoader = true;
    this.apiService.post(`company/dashboard/map`, { id: this.selectedScheme[0].id, filterType: this.selectedFilter, start: this.filterStartDate, end: this.filterEndDate }, true).subscribe(
      (response: any) => {
        this.mapLoader = false;
        if (response.status === 200 && response.body.success == "1") {
          this.loadHeadMap(response.body.data);

        } else {
          this.loadHeadMap([]);

        }
      },
      (error) => {
        console.error(error);
        this.mapLoader = false;
        this.loader = false;
        this.msg =
          "Server Error";
      }
    );
    //   .get("prtoductRegistrationsMapData" + this.queryString, true)
    //   .subscribe(
    //     (response: any) => {
    //       this.WeeklyBrandVerifiedMapLoader = false;
    //       if (response.status === 200 && response.body.success == "1") {
    //         this.loadHeadMap(response.body.data);
    //       } else {
    //         this.loadHeadMap({});
    //       }
    //     },
    //     (err) => {
    //       this.loadHeadMap({});
    //       console.error(err);
    //       this.WeeklyBrandVerifiedMapLoader = false;
    //     }
    //   );
  }

  // ----------------Get warranty Registrations Data
  async getWarrantyRegistrationsDoughnutChartData() {
    // await this.doughnutChartLabels.splice(0, this.doughnutChartLabels.length);
    // await this.doughnutChartData.splice(0, this.doughnutChartData.length);

    this.apiService
      .get("warrantyRegistrations" + this.queryString, true)
      .subscribe((response: any) => {
        if (response.status === 200 && response.body.success == "1") {
          this.doughnutChartLabels.length = 0;
          this.doughnutChartData.length = 0;

          if (this.appliedBrand == 0) {
            let labelArr = [], dataArr = [];

            response.body.data.forEach((item, index) => {
              labelArr.push(item.company_brand.name);
              dataArr.push(parseInt(item.count));
            });

            this.doughnutChartData = {
              labels: labelArr,
              datasets: [
                { data: dataArr }
              ]
            }
          }
          else {
            let labelArr = [], dataArr = [];
            response.body.data.forEach((item, index) => {
              if (item.product_category.name) {
                labelArr.push(item.product_category.name.toUpperCase());
              }
              dataArr.push(item.count);
            });
            this.doughnutChartData = {
              labels: labelArr,
              datasets: [
                { data: dataArr }
              ]
            }
          }

        }
      });
  }
  async getWarrantyRegistrationsLineChartData() {
    this.WeeklyBrandVerifiedlineLoader = true;

    let dataSet = [];
    let labels = [];
    this.apiService
      .get("warrantyRegisteredLineChartData" + this.queryString, true)
      .subscribe((response: any) => {
        this.WeeklyBrandVerifiedlineLoader = false;
        if (response.status === 200 && response.body.success == "1") {
          let data = response.body.data;

          for (let i = data.length - 1; i >= 0; i--) {
            labels.push(data[i].date);

            if (i === data.length - 1) {
              data[i].brand.forEach((ele) => {
                dataSet.push({ label: ele.name, data: [ele.count] });
              });
            } else {
              data[i].brand.forEach((ele) => {
                dataSet.forEach((subItem, subIndex) => {
                  if (subItem.label == ele.name) {
                    dataSet[subIndex].data.push(ele.count);
                  }
                });
              });
            }
          }

          this.lineChartLabels = labels;
          this.lineChartData = dataSet;
        }
      }, err => {
        this.WeeklyBrandVerifiedlineLoader = false;
      });
  }

  async getWarrantyRegistrationsMapData() {
    this.WeeklyBrandVerifiedMapLoader = true;
    this.apiService
      .get("warrantyRegistrationsMapData" + this.queryString, true)
      .subscribe(
        (response: any) => {
          this.WeeklyBrandVerifiedMapLoader = false;
          if (response.status === 200 && response.body.success == "1") {
            this.loadHeadMap(response.body.data);
          } else {
            this.loadHeadMap({});
          }
        },
        (err) => {
          this.loadHeadMap({});
          console.error(err);
          this.WeeklyBrandVerifiedMapLoader = false;
        }
      );
  }

  getDailyRegisterProductCount() {
    this.apiService
      .get("dailyRegisterCount" + this.queryString, true)
      .subscribe((response: any) => {
        if (response.status === 200 && response.body.success == "1") {
          this.dailyRegisterProductsCount = response.body.data.count;
        }
      });
  }

  getBaseTypeName() {
    // if (this.appliedBrand > 0) {
    //   return this.brandsList[this.appliedBrand - 1].name
    // } else {
    //   return 'All Brands'
    // }
    return this.filterType[0].headerName;
  }

  getSkusList() {
    this.loader = true;
    this.apiService.get(`${ENDPOINTS.reward.productListSkuNames}`, true).subscribe(
      (response: any) => {
        // this.apiService
        //   .get("company/product/list/sku-names", true)
        //   .subscribe(
        //     (response: any) => {
        this.loader = false;
        if (response.status == 200 && response.body.success == 1) {
          //this.skus = response.body.data;
          let data = response.body.data
          let list = [];
          for (let i = 0; i < data.length; i++) {
            let sku = data[i].sku + " (" + data[i].name + ")";
            data[i].id = data[i].id;
            data[i].name = sku;
            list.push(data[i]);
          }
          list.sort((a, b) => a.name.localeCompare(b.name));
          this.SKUsList = list;

        } else {
          this.msg = response.body.message;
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

  getSchemeList() {

    this.apiService.post(`${ENDPOINTS.reward.pointAllocationLists}`, { searchForm: this.searchForm.value }, true).subscribe(
      (response: any) => {
        // this.apiService
        //   .get("company/product/list/sku-names", true)
        //   .subscribe(
        //     (response: any) => {
        this.loader = false;
        if (response.status == 200 && response.body.success == 1) {
          //this.skus = response.body.data;
          let data = response.body.data
          this.schemeList = data;
          this.selectedScheme = [data[0]];
          this.onApplyFilter();
        } else {
          this.msg = response.body.message;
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

  //-----------------------------------------Filter Selection-----------------------------------------
  schemeResetFilters() {
    this.searchForm.controls['startDate'].reset();
    this.searchForm.controls['endDate'].reset();
    this.searchForm.controls['consumerType'].reset();
    this.searchForm.controls['zones'].reset();
    this.searchForm.controls['regions'].reset();
    this.searchForm.controls['territories'].reset();
    this.regionData = [];
    this.territoryData = [];
  }

  resetFilters(filter = false) {
    this.searchForm.controls['startDate'].reset();
    this.searchForm.controls['endDate'].reset();
    this.searchForm.controls['consumerType'].reset();
    this.searchForm.controls['zones'].reset();
    this.searchForm.controls['skus'].reset();
    this.searchForm.controls['regions'].reset();
    this.searchForm.controls['territories'].reset();
    this.regionData = [];
    this.territoryData = [];
    this.startDate = null;
    this.endDate = null;
    this.selectedCustomer = [];
    this.selectedSKUs = [];
    this.selectedScheme = [];
    this.selectedFilter = 'w';
    this.filterStartDate = null;
    this.filterEndDate = null;
    this.submitted = false;
    this.getPointsOutFlow(filter);
  }

  async onSelectedType(e: number) {

    console.log(e);
    this.selectedObject = [];
    if (e == 0) {
      this.filterObjectList = this.SKUsList;
    }
    else if (e == 1) {
      this.filterObjectList = this.schemeList;
    }
    else if (e == 2) {
      this.filterObjectList = this.regionList;
    }
    else if (e == 3) {
      this.filterObjectList = this.customerList;
    }
    else {
      this.filterObjectList = this.SKUsList;
    }
  }

  async OnSelectEndDate(e) {
    this.selectedScheme = [];
    this.getSchemeList();
  }

  async OnchageCustomerType(type = 1) {
    this.selectedScheme = [];
    if (type == 2) {
      this.selectedCustomer = this.customerList;
    }
    if (type == 3) {
      this.selectedCustomer = [];
    }
    this.getSchemeList();
  }

  async OnSelectSkus(type = 1) {
    this.selectedScheme = [];
    if (type == 2) {
      this.selectedSKUs = this.SKUsList;
    }
    if (type == 3) {
      this.selectedSKUs = [];
    }
    this.getSchemeList();
  }

  //ZRT Filters
  zoneList = [];
  zoneData = [];
  regionList = [];
  regionData = [];
  territoryData = [];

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

  //point allocation
  getPointsOutFlow(filter = false) {
    console.log("this.searchForm>>>>", this.searchForm.value);
    this.submitted = true;
    if (this.searchForm.invalid) {
      return;
    }
    this.getList(filter);
  }


  getList(filter = false) {
    // console.log("this.searchForm.value.consumerType>>>>>>",this.searchForm.value.consumerType['0']['id']);
    // if(this.searchForm.value.consumerType['0']['id'] >= 0) {
    //   this.consumerType = this.searchForm.value.consumerType['0']['id'];
    // }

    if ((this.searchForm.value.startDate) && (this.searchForm.value.endDate)) {
      // this.startDate = moment(new Date()).subtract(7, 'days').format("YYYY-MM-DD")
      // this.endDate = moment(new Date()).format("YYYY-MM-DD")
      console.log("startDate>>>>>>>", this.startDate);
      console.log("endDate>>>>>>>", this.endDate);
      console.log((new Date(this.searchForm.value.endDate).getTime() - new Date(this.searchForm.value.startDate).getTime()))
      if ((new Date(this.searchForm.value.endDate).getTime() - new Date(this.searchForm.value.startDate).getTime()) < 0) {
        this.toastr.error("Invalid Date Selection.")
        return;
      }
    }

    // this.searchForm.patchValue({
    //   startDate: this.startDate,
    //   endDate: this.endDate,
    // });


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
          this.schemeList = response.body.data
          console.log(this.schemeList);
          if (filter != true) {
            this.selectedScheme = this.schemeList.length > 0 ? [this.schemeList[0]] : [];
          }
          this.onApplyFilter();
          // this.dropdownListScheme = this.schemeList;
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
}
