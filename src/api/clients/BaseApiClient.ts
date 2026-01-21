import { APIRequestContext, APIResponse } from '@playwright/test';
import { logger } from '../../utils/logger';

export interface IApiRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  data?: any;
}

export class BaseApiClient {
  protected request: APIRequestContext;
  protected baseUrl: string;

  constructor(request: APIRequestContext, baseUrl: string) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  /**
   * GET Request
   * @param endpoint - API endpoint (e.g., '/products')
   * @param options - Request options (headers, params)
   */
  protected async get(endpoint: string, options?: IApiRequestOptions): Promise<APIResponse> {
    const url = this.buildUrl(endpoint, options?.params);
    const startTime = Date.now();

    logger.info(`API GET: ${url}`, { endpoint, params: options?.params });

    const response = await this.request.get(url, {
      headers: options?.headers,
    });

    await this.logResponse(response, startTime);
    return response;
  }

  /**
   * POST Request
   * @param endpoint - API endpoint
   * @param options - Request options (headers, data, params)
   */
  protected async post(endpoint: string, options?: IApiRequestOptions): Promise<APIResponse> {
    const url = this.buildUrl(endpoint, options?.params);
    const startTime = Date.now();

    logger.info(`API POST: ${url}`, {
      endpoint,
      params: options?.params,
      dataKeys: options?.data ? Object.keys(options.data) : [],
    });

    const response = await this.request.post(url, {
      headers: options?.headers,
      data: options?.data,
    });

    await this.logResponse(response, startTime);
    return response;
  }

  /**
   * PUT Request
   * @param endpoint - API endpoint
   * @param options - Request options (headers, data, params)
   */
  protected async put(endpoint: string, options?: IApiRequestOptions): Promise<APIResponse> {
    const url = this.buildUrl(endpoint, options?.params);
    const startTime = Date.now();

    logger.info(`API PUT: ${url}`, {
      endpoint,
      params: options?.params,
      dataKeys: options?.data ? Object.keys(options.data) : [],
    });

    const response = await this.request.put(url, {
      headers: options?.headers,
      data: options?.data,
    });

    await this.logResponse(response, startTime);
    return response;
  }

  /**
   * DELETE Request
   * @param endpoint - API endpoint
   * @param options - Request options (headers, params)
   */
  protected async delete(endpoint: string, options?: IApiRequestOptions): Promise<APIResponse> {
    const url = this.buildUrl(endpoint, options?.params);
    const startTime = Date.now();

    logger.info(`API DELETE: ${url}`, { endpoint, params: options?.params });

    const response = await this.request.delete(url, {
      headers: options?.headers,
    });

    await this.logResponse(response, startTime);
    return response;
  }

  /**
   * Build full URL with query parameters
   * @param endpoint - API endpoint
   * @param params - Query parameters
   * @private
   */
  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
    const url = new URL(endpoint, this.baseUrl);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }

    return url.toString();
  }

  /**
   * Log API response details
   * @param response - API response
   * @param startTime - Request start timestamp
   * @private
   */
  private async logResponse(response: APIResponse, startTime: number): Promise<void> {
    const status = response.status();
    const responseTime = Date.now() - startTime;
    const url = response.url();

    // Success responses (2xx)
    if (status >= 200 && status < 300) {
      logger.info(`API Response: ${status} (${responseTime}ms)`, {
        url,
        status,
        responseTime,
      });
    }
    // Client errors (4xx) or Server errors (5xx)
    else {
      const body = await response.text();
      logger.error(`API Error: ${status} (${responseTime}ms)`, {
        url,
        status,
        responseTime,
        body: body.substring(0, 500), // Log first 500 chars of error
      });
    }
  }

  /**
   * Parse JSON response with error handling
   * @param response - API response
   */
  protected async getJson<T = any>(response: APIResponse): Promise<T> {
    try {
      return await response.json();
    } catch (error) {
      logger.error('Failed to parse JSON response', { error });
      throw new Error(`Failed to parse JSON response: ${error}`);
    }
  }
}
