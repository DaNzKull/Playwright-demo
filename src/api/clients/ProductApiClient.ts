import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './BaseApiClient';

/**
 * ProductApiClient - Product API endpoints
 *
 * EXTENDS: BaseApiClient
 * - Automatikus logging
 * - Error handling
 * - Request/response tracking
 *
 * ENDPOINTS COVERED:
 * - GET /products - List all products (with pagination)
 * - GET /products/:id - Get single product
 * - GET /products/search - Search products
 * - GET /products (filtered) - Filter by category/brand
 * - GET /categories - List categories
 * - GET /brands - List brands
 */

export class ProductApiClient extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, baseUrl);
  }

  /**
   * Get all products with pagination
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 9)
   * @returns API Response
   */
  async getAllProducts(page: number = 1, limit: number = 9): Promise<APIResponse> {
    return this.get('/products', {
      params: { page, limit },
    });
  }

  /**
   * Get single product by ID
   * @param productId - Product ID
   * @returns API Response
   */
  async getProductById(productId: string): Promise<APIResponse> {
    return this.get(`/products/${productId}`);
  }

  /**
   * Search products by query
   * @param query - Search query string
   * @returns API Response
   */
  async searchProducts(query: string): Promise<APIResponse> {
    return this.get('/products/search', {
      params: { q: query },
    });
  }

  /**
   * Filter products by category
   * @param categoryId - Category ID
   * @param page - Page number (optional)
   * @param limit - Items per page (optional)
   * @returns API Response
   */
  async filterProductsByCategory(
    categoryId: string,
    page?: number,
    limit?: number
  ): Promise<APIResponse> {
    const params: Record<string, string | number> = { by_category: categoryId };
    if (page !== undefined) params.page = page;
    if (limit !== undefined) params.limit = limit;

    return this.get('/products', { params });
  }

  /**
   * Filter products by brand
   * @param brandId - Brand ID
   * @param page - Page number (optional)
   * @param limit - Items per page (optional)
   * @returns API Response
   */
  async filterProductsByBrand(
    brandId: string,
    page?: number,
    limit?: number
  ): Promise<APIResponse> {
    const params: Record<string, string | number> = { by_brand: brandId };
    if (page !== undefined) params.page = page;
    if (limit !== undefined) params.limit = limit;

    return this.get('/products', { params });
  }

  /**
   * Get all product categories
   * @returns API Response
   */
  async getCategories(): Promise<APIResponse> {
    return this.get('/categories');
  }

  /**
   * Get all product brands
   * @returns API Response
   */
  async getBrands(): Promise<APIResponse> {
    return this.get('/brands');
  }

  /**
   * Get products with combined filters
   * @param filters - Filter options
   * @returns API Response
   */
  async getProductsWithFilters(filters: {
    by_category?: string;
    by_brand?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }): Promise<APIResponse> {
    return this.get('/products', { params: filters });
  }
}
