import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

import { ApiService } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { Department, Location, Site } from '../../../models';

@Component({
  selector: 'app-location-master',
  templateUrl: './location-master.component.html',
  styleUrl: './location-master.component.scss',
})
export class LocationMasterComponent implements OnInit {
  sites: Site[] = [];
  departments: Department[] = [];
  locations: Location[] = [];

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit() {
    forkJoin({
      sites: this.api.get<any>('sites', { pageSize: 1000 }),
      departments: this.api.get<any>('departments', { pageSize: 1000 }),
      locations: this.api.get<any>('locations', { pageSize: 1000 }),
    }).subscribe(({ sites, departments, locations }) => {
      this.sites = sites.items ?? sites;
      this.departments = departments.items ?? departments;
      this.locations = locations.items ?? locations;
    });
  }

  get quarantineCount() {
    return this.locations.filter((location) => location.is_quarantine).length;
  }

  get conditionedCount() {
    return this.locations.filter((location) => !!location.temperature_range || !!location.storage_condition).length;
  }

  get inactiveCount() {
    return this.locations.filter((location) => location.status === 'Inactive').length;
  }

  get locationsWithoutDepartment() {
    return this.locations.filter((location) => !location.department_id).length;
  }

  get topLevelLocations() {
    return this.locations.filter((location) => !location.parent_location_id).length;
  }
}
