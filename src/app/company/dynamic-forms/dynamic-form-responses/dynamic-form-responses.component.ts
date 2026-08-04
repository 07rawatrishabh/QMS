import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { ToastrService } from 'ngx-toastr';
import { ENDPOINTS } from 'src/app/common/endpoints';

@Component({
  selector: 'app-dynamic-form-responses',
  templateUrl: './dynamic-form-responses.component.html',
  styleUrls: ['./dynamic-form-responses.component.css']
})
export class DynamicFormResponsesComponent implements OnInit {
  loader = false;
  formId: string;
  responses: any[] = [];
  formName: string = '';

  // Pagination
  p = 1;
  currentLimit = 10;
  pageLimits = [
    { id: 10, name: 10 },
    { id: 25, name: 25 },
    { id: 50, name: 50 }
  ];

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private toastr: ToastrService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.formId = this.route.snapshot.paramMap.get('id');
    if (this.formId) {
      this.getResponses();
    }
  }

  getResponses() {
    this.loader = true;
    this.apiService.get(`${ENDPOINTS.dynamicform.getResponses}/${this.formId}`, false).subscribe(
      (res: any) => {
        if (res?.data) {
          this.responses = res.data;
          if (res.form_name) {
            this.formName = res.form_name;
          }
        } else {
          this.responses = [];
        }
        this.loader = false;
      },
      (err) => {
        this.toastr.error("Unable to fetch responses");
        this.loader = false;
        console.error(err);
      }
    );
  }

  viewResponse(response: any) {
    console.log("View response:", response);
    // Placeholder for viewing response details
    alert(JSON.stringify(response, null, 2));
  }

  get filteredEmpty() {
    return this.responses.length === 0;
  }
}
