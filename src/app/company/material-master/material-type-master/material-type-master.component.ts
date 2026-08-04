import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from "@angular/router";
import { CompanyService } from "../../service/company.service";
import { ApiService } from "src/app/service/api-service/api-service.service";
import { LocalService } from "src/app/service/storage/local.service";
import { environment } from "src/environments/environment";
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-material-type-master',
  templateUrl: './material-type-master.component.html',
  styleUrls: ['./material-type-master.component.css']
})
export class MaterialTypeMasterComponent {

}
