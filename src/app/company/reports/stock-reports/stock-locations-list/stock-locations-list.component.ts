import { Component, OnInit } from '@angular/core';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { Globals } from "src/app/globals";
import { ApiService } from "src/app/service/api-service/api-service.service";

@Component({
  selector: 'app-stock-locations-list',
  templateUrl: './stock-locations-list.component.html',
  styleUrls: ['./stock-locations-list.component.css']
})
export class StockLocationsListComponent implements OnInit {
  loader = true;
  searchText = "";
  sortedCollection: any[];
  p;
  currentLimit
  display: string = "none";
  pageLimits;

  displayFactoryList = true;
  order: 'name'
  reverse: Boolean = false;
  locations = [];

  constructor(private globals: Globals, private apiService: ApiService) { }

  ngOnInit() {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    this.getLocations();
  }

  onChangeType(data) {
    this.getLocations();
  }

  getLocations() {
    this.loader = true;
    this.apiService.get(ENDPOINTS.location.getLocations, true).subscribe((response: any) => {
      this.loader = false;
      if (response.status == 200 && response.body.success == 1) {
        this.locations = response.body.data;
      }
    }, error => {
      console.error(error);
      this.loader = false;
    });
  }

}
