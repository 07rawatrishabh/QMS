import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { RuntimeConfigService } from './config/runtime-config.service';
import { SKIP_AUTH, SKIP_UNAUTHORIZED_REDIRECT } from './http/http-context.tokens';

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

interface JwtPayload {
  exp?: number;
  sub?: string;
  email?: string;
  given_name?: string;
  family_name?: string;
  firstName?: string;
  lastName?: string;
  id?: number | string;
  userId?: number | string;
  roles?: string[] | string;
  role?: string[] | string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<AuthUser | null>(null);

  constructor(
    private http: HttpClient,
    private router: Router,
    private runtimeConfig: RuntimeConfigService
  ) {
    this.restoreSession();
  }

  login(email: string, password: string) {
    return this.http.post<{ token: string; user: AuthUser }>(
      this.runtimeConfig.buildApiUrl('/api/auth/login'),
      { email, password },
      {
        context: new HttpContext()
          .set(SKIP_AUTH, true)
          .set(SKIP_UNAUTHORIZED_REDIRECT, true),
      }
    ).pipe(
      tap(res => {
        this.setToken(res.token);
        this.currentUser.set(this.normalizeUser(res.user));
      })
    );
  }

  logout() {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  handleUnauthorized() {
    this.clearSession();

    if (this.router.url !== '/login') {
      this.router.navigate(['/login'], { queryParams: { sessionExpired: 'true' } });
    }
  }

  getToken(): string | null {
    return this.readStorage(this.tokenStorageKey);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    const payload = this.parseToken(token);
    if (!payload?.exp) return false;
    return payload.exp * 1000 > Date.now();
  }

  hasRole(...roles: string[]): boolean {
    const user = this.currentUser();
    if (!user) return true;
    if (!user.roles || user.roles.length === 0) return true;
    return roles.some(r => user.roles.includes(r));
  }

  canApproveWorkflow(): boolean {
    return this.isLoggedIn();
  }

  private get tokenStorageKey(): string {
    return this.runtimeConfig.snapshot.authTokenStorageKey;
  }

  private restoreSession(): void {
    const token = this.getToken();
    if (!token) {
      return;
    }

    const payload = this.parseToken(token);
    if (!payload?.exp || payload.exp * 1000 <= Date.now()) {
      this.clearSession();
      return;
    }

    this.currentUser.set(this.getUserFromToken(payload));
  }

  private clearSession(): void {
    this.removeStorage(this.tokenStorageKey);
    this.currentUser.set(null);
  }

  private setToken(token: string): void {
    this.writeStorage(this.tokenStorageKey, token);
  }

  private parseToken(token: string): JwtPayload | null {
    try {
      const tokenPayload = token.split('.')[1];
      if (!tokenPayload) {
        return null;
      }

      const normalized = tokenPayload.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), '=');
      return JSON.parse(atob(padded)) as JwtPayload;
    } catch {
      return null;
    }
  }

  private getUserFromToken(payload: JwtPayload): AuthUser | null {
    const email = this.asString(payload.email ?? payload.sub);
    if (!email) {
      return null;
    }

    return {
      id: this.asNumber(payload.id ?? payload.userId),
      email,
      firstName: this.asString(payload.firstName ?? payload.given_name),
      lastName: this.asString(payload.lastName ?? payload.family_name),
      roles: this.normalizeRoles(payload.roles ?? payload.role),
    };
  }

  private normalizeRoles(roles: JwtPayload['roles'] | JwtPayload['role']): string[] {
    const qmsRoles = this.extractRoles(roles);
    if (qmsRoles.length > 0) {
      return qmsRoles;
    }

    // Fallback: Check ERP's native storage for role information if JWT doesn't have it yet
    try {
      const erpDataStr = localStorage.getItem('A87dsjnjeFGs');
      if (erpDataStr) {
        const erpData = JSON.parse(erpDataStr);
        const roleName = erpData.role_name || '';
        if (['Super-Admin', 'Admin', 'TT-Admin(SA)'].includes(roleName)) {
          return ['Administrator', 'Manager', 'Author'];
        } else if (['Manager', 'Supervisor'].includes(roleName)) {
          return ['Manager', 'Author'];
        }
      }
    } catch (e) {
      console.error('Fallback role mapping failed', e);
    }

    return [];
  }

  private extractRoles(roles: JwtPayload['roles'] | JwtPayload['role']): string[] {
    if (Array.isArray(roles)) {
      return roles.map(role => String(role));
    }

    if (typeof roles === 'string' && roles.trim()) {
      return roles.split(',').map(role => role.trim()).filter(Boolean);
    }

    return [];
  }

  private normalizeUser(user: AuthUser): AuthUser {
    return {
      id: Number(user.id) || 0,
      email: user.email ?? '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      roles: Array.isArray(user.roles) ? user.roles : [],
    };
  }

  private asNumber(value: number | string | undefined): number {
    return Number(value) || 0;
  }

  private asString(value: string | undefined): string {
    return value?.trim() ?? '';
  }

  private readStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage write failures; the app will continue without persistence.
    }
  }

  private removeStorage(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage cleanup failures.
    }
  }
}
