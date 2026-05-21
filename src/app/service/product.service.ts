/**
 * @fileoverview Product API Service
 * Handles all product-related API calls
 * Uses HttpClientService for HTTP operations
 */

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService, ApiResponse } from './http-client.service';

export interface Product {
  id?: number;
  code: string;
  name: string;
  description?: string;
  specification?: string;
  shelf_life_months?: number;
  organization_id: number;
  organization_name?: string;
  site_id?: number;
  site_name?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductListResponse {
  total: number;
  items: Product[];
  page: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private endpoint = '/products';

  constructor(private http: HttpClientService) {}

  /**
   * Get all products
   */
  listProducts(
    page: number = 1,
    limit: number = 10,
    search?: string,
    organizationId?: number
  ): Observable<ProductListResponse> {
    const params: any = { page, limit };
    if (search) {
      params.search = search;
    }
    if (organizationId) {
      params.organization_id = organizationId;
    }

    return this.http.get<ProductListResponse>(
      this.endpoint,
      { params }
    ) as Observable<ProductListResponse>;
  }

  /**
   * Get product by ID
   */
  getProductById(productId: number): Observable<Product> {
    return this.http.get<Product>(
      `${this.endpoint}/${productId}`
    ) as Observable<Product>;
  }

  /**
   * Create new product
   */
  createProduct(productData: Product): Observable<Product> {
    return this.http.post<Product>(
      this.endpoint,
      productData
    ) as Observable<Product>;
  }

  /**
   * Update product
   */
  updateProduct(productId: number, productData: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(
      `${this.endpoint}/${productId}`,
      productData
    ) as Observable<Product>;
  }

  /**
   * Delete product
   */
  deleteProduct(productId: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.endpoint}/${productId}`
    ) as Observable<{ deleted: boolean }>;
  }

  /**
   * Get products by organization
   */
  getProductsByOrganization(
    organizationId: number,
    page: number = 1,
    limit: number = 10
  ): Observable<ProductListResponse> {
    return this.listProducts(page, limit, undefined, organizationId);
  }

  /**
   * Bulk create products
   */
  bulkCreateProducts(products: Product[]): Observable<Product[]> {
    return this.http.post<Product[]>(
      `${this.endpoint}/bulk`,
      { products }
    ) as Observable<Product[]>;
  }
}
