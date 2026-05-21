/**
 * @fileoverview User API Service
 * Handles all user-related API calls
 * Uses HttpClientService for HTTP operations
 */

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService, ApiResponse } from './http-client.service';

export interface User {
  id?: number;
  email: string;
  username?: string;
  first_name: string;
  last_name: string;
  employee_code?: string;
  job_title?: string;
  phone?: string;
  time_zone?: string;
  site_id?: number;
  site_name?: string;
  department_id?: number;
  department_name?: string;
  is_active?: boolean;
  roles?: string[];

  // Extended (aligned with dharmaj company_users — all optional)
  random_id?: string;
  role_id?: number;
  company_id?: number;
  mobile_no?: string;
  is_email_verified?: boolean;
  address?: string;
  city_id?: number;
  state_id?: number;
  country_id?: number;
  pin_code?: number;
  location_id?: number;
  zone_id?: number;
  region_id?: number;
  territory_id?: number;
  is_approved?: boolean;
  is_blocked?: boolean;
  is_deleted?: boolean;
  is_updated_profile?: boolean;
  is_password_updated?: boolean;
  pending_esign?: boolean;
  esign_status?: number;
  last_activity_at?: string;
  password_expire_on?: string;
  points?: number;
  available_points?: number;
  blocked_points?: number;
  utilize_points?: number;
  bonus_points?: number;
  profile_picture?: string;
  parent_role_id?: number;
  parent_user_id?: number;
}

export interface UserListResponse {
  total: number;
  items: User[];
  page: number;
  totalPages: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private endpoint = '/users';
  private authEndpoint = '/auth';

  constructor(private http: HttpClientService) {}

  /**
   * Login user
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.authEndpoint}/login`,
      credentials
    ) as Observable<LoginResponse>;
  }

  /**
   * Logout user
   */
  logout(): Observable<ApiResponse<any>> {
    return this.http.post<any>(`${this.authEndpoint}/logout`) as Observable<ApiResponse<any>>;
  }

  /**
   * Refresh token
   */
  refreshToken(): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(
      `${this.authEndpoint}/refresh`
    ) as Observable<{ token: string }>;
  }

  /**
   * Get all users
   */
  listUsers(
    page: number = 1,
    limit: number = 10,
    search?: string
  ): Observable<UserListResponse> {
    const params: any = { page, limit };
    if (search) {
      params.search = search;
    }

    return this.http.get<UserListResponse>(
      this.endpoint,
      { params }
    ) as Observable<UserListResponse>;
  }

  /**
   * Get user by ID
   */
  getUserById(userId: number): Observable<User> {
    return this.http.get<User>(
      `${this.endpoint}/${userId}`
    ) as Observable<User>;
  }

  /**
   * Create new user
   */
  createUser(userData: User): Observable<User> {
    return this.http.post<User>(
      this.endpoint,
      userData
    ) as Observable<User>;
  }

  /**
   * Update user
   */
  updateUser(userId: number, userData: Partial<User>): Observable<User> {
    return this.http.put<User>(
      `${this.endpoint}/${userId}`,
      userData
    ) as Observable<User>;
  }

  /**
   * Delete user
   */
  deleteUser(userId: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.endpoint}/${userId}`
    ) as Observable<{ deleted: boolean }>;
  }

  /**
   * Check if current user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.http.getToken();
  }

  /**
   * Get current token
   */
  getToken(): string | null {
    return this.http.getToken();
  }

  /**
   * Set token
   */
  setToken(token: string): void {
    this.http.setToken(token);
  }

  /**
   * Clear token
   */
  clearToken(): void {
    this.http.clearToken();
  }
}
