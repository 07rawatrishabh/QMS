import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { ToastrService } from 'ngx-toastr';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { Router } from '@angular/router';
@Component({
  selector: 'app-dynamic-forms-l',
  templateUrl: './dynamic-forms-l.component.html',
  styleUrls: ['./dynamic-forms-l.component.css']
})
export class DynamicFormsLComponent implements OnInit {

  loader = false;

  searchText = "";
  order = "createdAt";
  reverse = false;

  p = 1;
  currentLimit = 10;
  pageLimits = [
    { id: 10, name: 10 },
    { id: 25, name: 25 },
    { id: 50, name: 50 }
  ];

  formList: any[] = [];

  constructor(private apiService: ApiService, private toastr: ToastrService, private router: Router) { }
  ngOnInit() {
    this.getForms();
  }

  setOrder(value: string) {
    if (this.order === value) {
      this.reverse = !this.reverse;
    } else {
      this.reverse = false;
    }
    this.order = value;
  }

  getForms() {
    this.loader = true;

    this.apiService.get(ENDPOINTS.dynamicform.getforms, false).subscribe(
      (res: any) => {

        // Case 1: API returns inside body
        if (res?.body?.data) {
          this.formList = res.body.data;
        }

        // Case 2: API returns directly (most common)
        else if (res?.data) {
          this.formList = res.data;
        }

        // Backup
        else {
          this.formList = [];
        }

        console.log("Forms:", this.formList);
        this.loader = false;
      },
      () => {
        this.toastr.error("Unable to fetch forms");
        this.loader = false;
      }
    );
  }


  get filteredEmpty() {
    return this.formList.length === 0;
  }

  openForm(id: string) {
    console.log("Open form:", id);
    this.router.navigate(['/view-form', id]);
  }

  viewResponses(id: string) {
    this.router.navigate(['/view-responses', id]);
  }

  copyFormUrl(id: string) {
    const url = `${window.location.origin}/fill-form/${id}`;

    navigator.clipboard.writeText(url).then(() => {
      console.log("URL copied:", url);
      alert("URL copied to clipboard!");
    }).catch(err => {
      console.error("Could not copy URL:", err);
    });
  }


  showHistory(id: string) {
    // Navigate to history
    console.log("History:", id);
  }

}