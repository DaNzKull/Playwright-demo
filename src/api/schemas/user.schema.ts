/**
 * User Profile Schema
 *
 * Expected structure from:
 * - POST /users/register (response)
 * - GET /users/me (response)
 * - PUT /users/me (response)
 */
export const UserProfileSchema = {
  type: 'object',
  properties: {
    id: {
      type: 'string',
      description: 'Unique user identifier',
    },
    first_name: {
      type: 'string',
      description: 'User first name',
      minLength: 1,
    },
    last_name: {
      type: 'string',
      description: 'User last name',
      minLength: 1,
    },
    email: {
      type: 'string',
      description: 'User email address',
      format: 'email',
    },
    address: {
      type: ['string', 'null'],
      description: 'Street address',
    },
    city: {
      type: ['string', 'null'],
      description: 'City',
    },
    state: {
      type: ['string', 'null'],
      description: 'State/Province',
    },
    country: {
      type: ['string', 'null'],
      description: 'Country',
    },
    postcode: {
      type: ['string', 'null'],
      description: 'Postal/ZIP code',
    },
    phone: {
      type: ['string', 'null'],
      description: 'Phone number',
    },
    dob: {
      type: ['string', 'null'],
      description: 'Date of birth (YYYY-MM-DD)',
      // format: 'date', // Uncomment if API enforces date format
    },
    created_at: {
      type: 'string',
      description: 'Account creation timestamp',
    },
    updated_at: {
      type: 'string',
      description: 'Last update timestamp',
    },
  },
  required: ['id', 'first_name', 'last_name', 'email'],
  additionalProperties: true,
};

/**
 * Login Response Schema
 * Expected structure from POST /users/login
 */
export const LoginResponseSchema = {
  type: 'object',
  properties: {
    access_token: {
      type: 'string',
      description: 'JWT access token',
      minLength: 10,
    },
    token_type: {
      type: 'string',
      description: 'Token type (usually "bearer")',
      enum: ['bearer', 'Bearer'],
    },
    expires_in: {
      type: 'number',
      description: 'Token expiration time in seconds',
      minimum: 0,
    },
  },
  required: ['access_token', 'token_type'],
  additionalProperties: true,
};

/**
 * Registration Error Schema
 * Expected structure for validation errors (422 status)
 */
export const ValidationErrorSchema = {
  type: 'object',
  properties: {
    message: {
      type: 'string',
      description: 'Error message',
    },
    errors: {
      type: 'object',
      description: 'Field-specific errors',
      additionalProperties: {
        type: 'array',
        items: { type: 'string' },
      },
    },
  },
  required: ['message'],
  additionalProperties: true,
};

/**
 * Unauthorized Error Schema
 * Expected structure for 401 errors
 */
export const UnauthorizedErrorSchema = {
  type: 'object',
  properties: {
    message: {
      type: 'string',
      description: 'Error message',
    },
  },
  required: ['message'],
  additionalProperties: true,
};
