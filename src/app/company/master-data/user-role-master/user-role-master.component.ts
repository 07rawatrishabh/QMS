import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

import { ApiService } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { Role, User } from '../../../models';

@Component({
  selector: 'app-user-role-master',
  templateUrl: './user-role-master.component.html',
  styleUrl: './user-role-master.component.scss',
})
export class UserRoleMasterComponent implements OnInit {
  users: User[] = [];
  roles: Role[] = [];

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit() {
    forkJoin({
      users: this.api.get<any>('users', { pageSize: 1000 }),
      roles: this.api.get<any>('roles', { pageSize: 1000 }),
    }).subscribe(({ users, roles }) => {
      this.users = users.items ?? users;
      this.roles = roles.items ?? roles;
    });
  }

  get inactiveUsers() {
    return this.users.filter((user) => user.is_active === false).length;
  }

  get unassignedUsers() {
    return this.users.filter((user) => !(user.roles || []).length).length;
  }
}
