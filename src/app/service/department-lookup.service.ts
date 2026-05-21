import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface DepartmentLookupItem {
  id: number | string;
  name: string;
  is_location?: boolean;
  have_child_roles?: boolean;
  department_id?: string;
  department_type?: string;
  itemName?: string;
}

@Injectable({ providedIn: 'root' })
export class DepartmentLookupService {
  private departments$?: Observable<DepartmentLookupItem[]>;

  constructor(private api: ApiService) {}

  getDepartments(): Observable<DepartmentLookupItem[]> {
    if (!this.departments$) {
      this.departments$ = this.api
        .getFromRoot<any>('company/user-access/department-list', { all: true })
        .pipe(
          map((response) => {
            const rows = response?.data ?? response?.body?.data ?? response?.items ?? response ?? [];
            return (Array.isArray(rows) ? rows : []).map((department: any) => ({
              ...department,
              id: department.id,
              name: department.name,
              department_id: department.department_id ?? String(department.id),
              department_type: department.is_location ? 'Location' : 'Department',
              itemName: department.name,
            }));
          }),
          catchError(() => of([])),
          shareReplay(1)
        );
    }
    return this.departments$;
  }

  getDropdownOptions(valueKey: 'id' | 'name' = 'id'): Observable<DepartmentLookupItem[]> {
    return this.getDepartments().pipe(
      map((departments) =>
        departments.map((department) => ({
          ...department,
          id: valueKey === 'name' ? department.name : department.id,
          itemName: department.name,
        }))
      )
    );
  }

  getNames(): Observable<string[]> {
    return this.getDepartments().pipe(map((departments) => departments.map((department) => department.name)));
  }
}
