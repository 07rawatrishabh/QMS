import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../../service/api.service';

export interface MasterItem {
  id: number | string;
  label: string;
  meta?: string;
}

@Injectable({ providedIn: 'root' })
export class MasterDataService {
  constructor(private api: ApiService) {}

  private assets$?: Observable<MasterItem[]>;
  private materials$?: Observable<MasterItem[]>;
  private roles$?: Observable<MasterItem[]>;
  private locations$?: Observable<MasterItem[]>;
  private sops$?: Observable<MasterItem[]>;

  getAssets(): Observable<MasterItem[]> {
    if (!this.assets$) {
      this.assets$ = this.api.get<any>('assets').pipe(
        map((res: any) => {
          const list = res?.data ?? res?.items ?? res ?? [];
          return (list as any[]).map(a => ({
            id: a.id,
            label: a.name,
            meta: [a.asset_id, a.equipment_type].filter(Boolean).join(' · '),
          }));
        }),
        shareReplay(1),
      );
    }
    return this.assets$;
  }

  getMaterials(): Observable<MasterItem[]> {
    if (!this.materials$) {
      this.materials$ = this.api.get<any>('materials').pipe(
        map((res: any) => {
          const list = res?.data ?? res?.items ?? res ?? [];
          return (list as any[]).map(m => ({
            id: m.id,
            label: m.name,
            meta: [m.material_id, m.material_type, m.base_uom].filter(Boolean).join(' · '),
          }));
        }),
        shareReplay(1),
      );
    }
    return this.materials$;
  }

  getRoles(): Observable<MasterItem[]> {
    if (!this.roles$) {
      this.roles$ = this.api.get<any>('roles').pipe(
        map((res: any) => {
          const list = res?.data ?? res?.items ?? res ?? [];
          return (list as any[]).map(r => ({
            id: r.id,
            label: r.name,
            meta: r.role_code,
          }));
        }),
        shareReplay(1),
      );
    }
    return this.roles$;
  }

  getLocations(): Observable<MasterItem[]> {
    if (!this.locations$) {
      this.locations$ = this.api.get<any>('locations').pipe(
        map((res: any) => {
          const list = res?.data ?? res?.items ?? res ?? [];
          return (list as any[]).map(l => ({
            id: l.id,
            label: l.name,
            meta: [l.location_type, l.department_name].filter(Boolean).join(' · '),
          }));
        }),
        shareReplay(1),
      );
    }
    return this.locations$;
  }

  getSops(): Observable<MasterItem[]> {
    if (!this.sops$) {
      this.sops$ = this.api.get<any>('sops').pipe(
        map((res: any) => {
          const list = res?.data ?? res?.items ?? res ?? [];
          return (list as any[]).map(s => ({
            id: s.id,
            label: s.title ?? s.name,
            meta: [s.sop_number ?? s.doc_number, s.version ? 'v' + s.version : ''].filter(Boolean).join(' '),
          }));
        }),
        shareReplay(1),
      );
    }
    return this.sops$;
  }

  /** Call when user navigates away — clears cache so fresh data on next visit */
  clearCache(): void {
    this.assets$ = undefined;
    this.materials$ = undefined;
    this.roles$ = undefined;
    this.locations$ = undefined;
    this.sops$ = undefined;
  }
}
