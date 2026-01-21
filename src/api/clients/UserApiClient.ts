import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './BaseApiClient';

/**
 * UserApiClient - User & Authentication API endpoints
 *
 * ENDPOINTS COVERED:
 * - POST /users/register - Register new user
 * - POST /users/login - Login user
 * - GET /users/me - Get current user profile
 * - PUT /users/me - Update user profile
 */

export interface IRegisterUserPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postcode?: string;
  phone?: string;
  dob?: string; // Date of birth (format: YYYY-MM-DD)
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface IUpdateUserPayload {
  first_name?: string;
  last_name?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postcode?: string;
  phone?: string;
  dob?: string;
}

export class UserApiClient extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, baseUrl);
  }

  /**
   * Register a new user
   * @param userData - User registration data
   * @returns API Response with user object
   *
   * Expected Response (201):
   * {
   *   id: string,
   *   first_name: string,
   *   last_name: string,
   *   email: string,
   *   ...
   * }
   *
   * Expected Errors:
   * - 422: Validation error (duplicate email, invalid format)
   *
   */
  async registerUser(userData: IRegisterUserPayload): Promise<APIResponse> {
    return this.post('/users/register', { data: userData });
  }

  /**
   * Login user
   * @param credentials - Email and password
   * @returns API Response with access token
   *
   * Expected Response (200):
   * {
   *   access_token: string,
   *   token_type: 'bearer',
   *   expires_in: number
   * }
   *
   * Expected Errors:
   * - 401: Invalid credentials
   * - 422: Validation error
   */
  async loginUser(credentials: ILoginPayload): Promise<APIResponse> {
    return this.post('/users/login', { data: credentials });
  }

  /**
   * Get current user profile
   * @param token - Bearer access token
   * @returns API Response with user profile
   *
   * Expected Response (200):
   * {
   *   id: string,
   *   first_name: string,
   *   last_name: string,
   *   email: string,
   *   ...
   * }
   *
   * Expected Errors:
   * - 401: Unauthorized (invalid/expired token)
   */
  async getUserProfile(token: string): Promise<APIResponse> {
    return this.get('/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  /**
   * Update user profile
   * @param token - Bearer access token
   * @param userData - Updated user data (partial)
   * @returns API Response with updated user profile
   *
   * Expected Response (200):
   * {
   *   id: string,
   *   first_name: string,
   *   last_name: string,
   *   ...
   * }
   *
   * Expected Errors:
   * - 401: Unauthorized
   * - 422: Validation error
   */
  async updateUserProfile(token: string, userData: IUpdateUserPayload): Promise<APIResponse> {
    return this.put('/users/me', {
      headers: { Authorization: `Bearer ${token}` },
      data: userData,
    });
  }

  /**
   * Helper: Register and login user in one call
   * Returns both user data and access token
   *
   * @param userData - User registration data
   * @returns Object with user and token
   */
  async registerAndLogin(
    userData: IRegisterUserPayload
  ): Promise<{ userData: any; accessToken: string }> {
    // Register
    const registerResponse = await this.registerUser(userData);
    if (!registerResponse.ok()) {
      throw new Error('User registration failed');
    }
    const registeredUser = await registerResponse.json();

    // Login
    const loginResponse = await this.loginUser({
      email: userData.email,
      password: userData.password,
    });
    if (!loginResponse.ok()) {
      throw new Error('User login failed');
    }
    const { access_token } = await loginResponse.json();

    return {
      userData: registeredUser,
      accessToken: access_token,
    };
  }
}
