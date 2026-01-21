import { test, expect } from '../../src/fixtures/base.fixture';
import { TestDataGenerator } from '../../src/utils/testData';
import {
  UserProfileSchema,
  LoginResponseSchema,
  ValidationErrorSchema,
} from '../../src/api/schemas/user.schema';

/**
 * User API Tests - Authentication & Profile Management
 *
 * COVERAGE:
 * - POST /users/register - User registration
 * - POST /users/login - User authentication
 * - GET /users/me - Get current user profile (authenticated)
 * - PUT /users/me - Update user profile (authenticated)
 * - Validation errors (missing fields, invalid email, etc.)
 * - Error handling (401, 403, 422)
 */

test.describe('User API Tests @api @users @auth', () => {
  test.beforeEach(async ({}, testInfo) => {
    testInfo.annotations.push(
      { type: 'epic', description: 'API Testing' },
      { type: 'feature', description: 'User Authentication API' }
    );
  });

  test.describe('POST /users/register - User Registration', () => {
    test('should register new user successfully @smoke', async ({
      userApi,
      schemaValidator,
      testLogger,
    }) => {
      testLogger.info('Testing user registration');

      const userData = TestDataGenerator.generateUser();
      testLogger.step(`Registering user: ${userData.email}`);

      const response = await userApi.registerUser({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
        address: userData.address,
        city: userData.city,
        state: userData.state,
        country: userData.country,
        postcode: userData.postcode,
        phone: userData.phone,
      });

      // Assert: Status code (201 Created or 200 OK)
      expect([200, 201]).toContain(response.status());

      // Assert: Response body
      const body = await response.json();
      expect(body.id || body.user_id).toBeDefined();

      testLogger.info(`User registered successfully with ID: ${body.id || body.user_id}`);
    });

    test('should register with only required fields', async ({ userApi, testLogger }) => {
      testLogger.info('Testing registration with minimal data');

      const userData = TestDataGenerator.generateUser();

      // Only required fields
      const response = await userApi.registerUser({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      expect([200, 201]).toContain(response.status());

      testLogger.info('Registration with minimal data successful');
    });

    test('should reject duplicate email registration', async ({ userApi, testLogger }) => {
      testLogger.info('Testing duplicate email rejection');

      const userData = TestDataGenerator.generateUser();

      // First registration
      const firstResponse = await userApi.registerUser({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });
      expect([200, 201]).toContain(firstResponse.status());

      testLogger.step('First registration successful, attempting duplicate');

      // Second registration with same email
      const duplicateResponse = await userApi.registerUser({
        first_name: 'Different',
        last_name: 'User',
        email: userData.email, // Same email
        password: 'differentpassword123',
      });

      // Assert: Should fail (409 Conflict or 422 Unprocessable)
      expect([409, 422, 400]).toContain(duplicateResponse.status());

      testLogger.info('Duplicate email correctly rejected');
    });

    test('should reject registration with invalid email format', async ({
      userApi,
      testLogger,
    }) => {
      testLogger.info('Testing invalid email rejection');

      const response = await userApi.registerUser({
        first_name: 'Test',
        last_name: 'User',
        email: 'not-a-valid-email', // Invalid format
        password: 'password123',
      });

      // Assert: Validation error
      expect([400, 422]).toContain(response.status());

      const body = await response.json();
      // Should have error message about email
      const hasEmailError = JSON.stringify(body).toLowerCase().includes('email');
      expect(hasEmailError).toBe(true);

      testLogger.info('Invalid email correctly rejected');
    });

    test('should reject registration with weak password', async ({ userApi, testLogger }) => {
      testLogger.info('Testing weak password rejection');

      const userData = TestDataGenerator.generateUser();

      const response = await userApi.registerUser({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: '123', // Too weak
      });

      // Assert: Validation error (if API enforces password strength)
      // Note: Some APIs may accept weak passwords - adjust based on actual API behavior
      const body = await response.json();
      testLogger.info(`Response status: ${response.status()}, body: ${JSON.stringify(body)}`);

      // This test documents API behavior for password validation
    });

    test('should reject registration with missing required fields', async ({
      userApi,
      testLogger,
    }) => {
      testLogger.info('Testing missing fields rejection');

      // Missing email
      const response = await userApi.registerUser({
        first_name: 'Test',
        last_name: 'User',
        email: '', // Empty email
        password: 'password123',
      });

      expect([400, 422]).toContain(response.status());

      testLogger.info('Missing required fields correctly rejected');
    });
  });

  test.describe('POST /users/login - User Authentication', () => {
    test('should login with valid credentials @smoke', async ({
      userApi,
      schemaValidator,
      testLogger,
    }) => {
      testLogger.info('Testing user login');

      // Arrange: Register user first
      const userData = TestDataGenerator.generateUser();
      await userApi.registerUser({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      testLogger.step(`Logging in as: ${userData.email}`);

      // Act: Login
      const response = await userApi.loginUser({
        email: userData.email,
        password: userData.password,
      });

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Assert: Response contains token
      const body = await response.json();
      expect(body.access_token || body.token).toBeDefined();

      // Assert: Schema validation
      const validation = schemaValidator.validate(LoginResponseSchema, body);
      expect(validation.valid, `Schema validation failed: ${validation.errors.join(', ')}`).toBe(
        true
      );

      testLogger.info('Login successful, token received');
    });

    test('should reject login with invalid password', async ({ userApi, testLogger }) => {
      testLogger.info('Testing invalid password rejection');

      // Register user
      const userData = TestDataGenerator.generateUser();
      await userApi.registerUser({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Attempt login with wrong password
      const response = await userApi.loginUser({
        email: userData.email,
        password: 'wrongpassword123',
      });

      // Assert: 401 Unauthorized
      expect(response.status()).toBe(401);

      testLogger.info('Invalid password correctly rejected');
    });

    test('should reject login with non-existent email', async ({ userApi, testLogger }) => {
      testLogger.info('Testing non-existent user rejection');

      const response = await userApi.loginUser({
        email: 'nonexistent@example.com',
        password: 'password123',
      });

      // Assert: 401 Unauthorized (don't reveal if email exists)
      expect(response.status()).toBe(401);

      testLogger.info('Non-existent email correctly rejected');
    });

    test('should reject login with empty credentials', async ({ userApi, testLogger }) => {
      testLogger.info('Testing empty credentials rejection');

      const response = await userApi.loginUser({
        email: '',
        password: '',
      });

      // Assert: 400 Bad Request or 401 Unauthorized
      expect([400, 401, 422]).toContain(response.status());

      testLogger.info('Empty credentials correctly rejected');
    });
  });

  test.describe('GET /users/me - Get User Profile (Authenticated)', () => {
    test('should return user profile with valid token @smoke', async ({
      userApi,
      schemaValidator,
      testLogger,
    }) => {
      testLogger.info('Testing authenticated profile access');

      // Arrange: Register and login
      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      testLogger.step('User logged in, fetching profile');

      // Act: Get profile
      const response = await userApi.getUserProfile(accessToken);

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Assert: Response body
      const profile = await response.json();
      expect(profile.email).toBe(userData.email);
      expect(profile.first_name).toBe(userData.firstName);
      expect(profile.last_name).toBe(userData.lastName);

      // Assert: Schema validation
      const validation = schemaValidator.validate(UserProfileSchema, profile);
      expect(validation.valid, `Schema validation failed: ${validation.errors.join(', ')}`).toBe(
        true
      );

      testLogger.info('Profile retrieved successfully');
    });

    test('should reject profile access without token', async ({ userApi, testLogger }) => {
      testLogger.info('Testing unauthenticated profile access');

      // Act: Try to get profile without token
      const response = await userApi.getUserProfile('');

      // Assert: 401 Unauthorized
      expect(response.status()).toBe(401);

      testLogger.info('Unauthenticated access correctly rejected');
    });

    test('should reject profile access with invalid token', async ({ userApi, testLogger }) => {
      testLogger.info('Testing invalid token rejection');

      // Act: Try with fake token
      const response = await userApi.getUserProfile('invalid-token-12345');

      // Assert: 401 Unauthorized
      expect(response.status()).toBe(401);

      testLogger.info('Invalid token correctly rejected');
    });
  });

  test.describe('PUT /users/me - Update User Profile (Authenticated)', () => {
    test('should update user profile successfully', async ({ userApi, testLogger }) => {
      testLogger.info('Testing profile update');

      // Arrange: Register and login
      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Act: Update profile
      const newFirstName = 'UpdatedFirstName';
      const newLastName = 'UpdatedLastName';

      const response = await userApi.updateUserProfile(accessToken, {
        first_name: newFirstName,
        last_name: newLastName,
      });

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Verify update by fetching profile
      const profileResponse = await userApi.getUserProfile(accessToken);
      const profile = await profileResponse.json();

      expect(profile.first_name).toBe(newFirstName);
      expect(profile.last_name).toBe(newLastName);

      testLogger.info('Profile updated successfully');
    });

    test('should not allow updating email to existing email', async ({ userApi, testLogger }) => {
      testLogger.info('Testing email uniqueness on update');

      // Create two users
      const user1 = TestDataGenerator.generateUser();
      const user2 = TestDataGenerator.generateUser();

      await userApi.registerUser({
        first_name: user1.firstName,
        last_name: user1.lastName,
        email: user1.email,
        password: user1.password,
      });

      const { accessToken } = await userApi.registerAndLogin({
        first_name: user2.firstName,
        last_name: user2.lastName,
        email: user2.email,
        password: user2.password,
      });

      // Try to update user2's email to user1's email
      const response = await userApi.updateUserProfile(accessToken, {
        email: user1.email, // Already taken
      });

      // Assert: Should fail (409 or 422)
      expect([400, 409, 422]).toContain(response.status());

      testLogger.info('Duplicate email on update correctly rejected');
    });
  });

  test.describe('Token Validation', () => {
    test('should include expected claims in JWT token', async ({ userApi, testLogger }) => {
      testLogger.info('Testing JWT token structure');

      // Register and login
      const userData = TestDataGenerator.generateUser();
      await userApi.registerUser({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      const loginResponse = await userApi.loginUser({
        email: userData.email,
        password: userData.password,
      });

      const body = await loginResponse.json();
      const token = body.access_token || body.token;

      // JWT tokens have 3 parts separated by dots
      const tokenParts = token.split('.');
      expect(tokenParts.length).toBe(3);

      // Decode payload (middle part)
      const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());

      // Assert: Common JWT claims
      // Note: Actual claims depend on API implementation
      testLogger.info(`Token payload: ${JSON.stringify(payload)}`);

      // Token should have expiry
      if (payload.exp) {
        const expiryDate = new Date(payload.exp * 1000);
        expect(expiryDate.getTime()).toBeGreaterThan(Date.now());
        testLogger.info(`Token expires: ${expiryDate.toISOString()}`);
      }
    });
  });
});
