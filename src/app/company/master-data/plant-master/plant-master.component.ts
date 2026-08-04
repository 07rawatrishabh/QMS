import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

import { ApiService } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { Department, Organization, Site } from '../../../models';

@Component({
  selector: 'app-plant-master',
  templateUrl: './plant-master.component.html',
  styleUrl: './plant-master.component.scss',
})
export class PlantMasterComponent implements OnInit {
  organizations: Organization[] = [];
  sites: Site[] = [];
  departments: Department[] = [];

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit() {
    forkJoin({
      organizations: this.api.get<any>('organizations', { pageSize: 1000 }),
      sites: this.api.get<any>('sites', { pageSize: 1000 }),
      departments: this.api.get<any>('departments', { pageSize: 1000 }),
    }).subscribe(({ organizations, sites, departments }) => {
      this.organizations = organizations.items ?? organizations;
      this.sites = sites.items ?? sites;
      this.departments = departments.items ?? departments;
    });
  }

  get unmappedSites() {
    return this.sites.filter((site) => !site.organization_id).length;
  }

  get departmentsWithoutHead() {
    return this.departments.filter((department) => !department.head?.trim()).length;
  }

  get averageSitesPerOrganization() {
    if (!this.organizations.length) {
      return '0.0';
    }

    return (this.sites.length / this.organizations.length).toFixed(1);
  }

  get summaryCards() {
    return [
      {
        label: 'Organizations Configured',
        value: this.organizations.length,
        icon: 'business',
        color: 'linear-gradient(135deg, #7c3aed, #a855f7)',
      },
      {
        label: 'Sites Registered',
        value: this.sites.length,
        icon: 'factory',
        color: 'linear-gradient(135deg, #5d2cb4, #7b61ff)',
      },
      {
        label: 'Departments Available',
        value: this.departments.length,
        icon: 'groups',
        color: 'linear-gradient(135deg, #9333ea, #d946ef)',
      },
      {
        label: 'Departments Without Head',
        value: this.departmentsWithoutHead,
        icon: 'manage_accounts',
        color: 'linear-gradient(135deg, #f43f5e, #fb7185)',
      },
    ];
  }
}
