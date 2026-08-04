import { Component, OnInit } from "@angular/core";
import { NgForm } from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { BusinessService } from "src/app/company/business/service/business.service";
declare var $: any;
import { OrderPipe } from "src/app/common/order.pipe";
import { ToastrService } from "ngx-toastr";
import { Globals } from "./../../globals";
import { ApiService } from "src/app/service/api-service/api-service.service";
// import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-company-user-history',
  templateUrl: './company-user-history.component.html',
  styleUrls: ['./company-user-history.component.css']
})
export class CompanyUserHistoryComponent implements OnInit {
  data: any;
  searchText = "";
  sortedCollection: any[];
  filteredList = [];
  order: string = "";
  reverse: boolean = true;
  result: any = [];
  arr: any = [];
  errors: any = "";
  deletedMsg: string = null;
  p;
  currentLimit;
  deleteId: any;
  pageLimits;
  loader: boolean = false;

  userId: any;
  roleId: any;
  multiData: any = [];
  model: any;
  roleOptions: any;
  resultdetails: any;
  resultUser: any = [];
  filterOptions = [];
  filterOption: String = ""

  constructor(
    private globals: Globals,
    private toastr: ToastrService,
    public businessService: BusinessService,
    private route: ActivatedRoute,
    private router: Router,
    private orderPipe: OrderPipe,
    private apiService: ApiService
  ) {
    this.sortedCollection = orderPipe.transform(this.result, this.order);

  }

  ngOnInit() {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    this.userData();
    this.roleOptions = {
      multiple: true,
      placeholder: { id: "", text: "Select Users" },
    };
    this.getComapnyRoles()
  }

  userData() {
    this.loader = true;

    // ✅ Get userId from route params
    this.route.paramMap.subscribe((params) => {
      const userId = params.get('id'); // or whatever your param name is in the route

      if (userId) {
        this.businessService.businessUser_history(userId).subscribe(
          (res: any) => {
            this.loader = false;
            this.filteredList = res.data;
            this.result = res.data;
            console.log('User History:', this.result);
          },
          (err) => {
            this.loader = false;
            console.error('Error fetching user history:', err);
          }
        );
      } else {
        this.loader = false;
        console.warn('No userId found in route params');
      }
    });
  }


  onFilterChange() {
    this.filteredList = this.result.filter(item => {
      return !this.filterOption || (item.company_role.name == this.filterOption)
    })
  }

  setOrder(value: string) {
    console.log(value);
    if (this.order === value) {
      this.reverse = !this.reverse;
    }
    this.order = value;
  }


  onSubmit(form?: NgForm) {
    let f = form.value;
    f.child_user_ids = this.resultUser.child_user_ids;

    f.user_id = this.userId;
    console.log(f);

    this.businessService.businessRole_parentdatadd(f).subscribe(
      (res: any) => {
        console.log(res);
        this.resultdetails = res;
        if (this.resultdetails.success == 1) {
          this.toastr.success("User added Suceessfully");
          this.userData();
          setTimeout(() => {
            this.router.navigate(["/user"]);
            this.userData();
          }, 2000);
        } else {
          this.errors = res.message;
          setTimeout(() => {
            this.errors.child_user_ids = false;
          }, 3000);
        }
      },
      (err) => { }
    );
  }

  getComapnyRoles() {
    this.apiService.get("company/common/company-roles", true).subscribe(
      (response: any) => {
        if (response.status == 200 && response.body.success == 1) {
          console.log("response.body.dat", response.body.data);

          response.body.data.forEach(element => {
            this.filterOptions.push(element.name)
          });
        }
      },
      (err) => {
        console.error(err);
      }
    );
  }
}
