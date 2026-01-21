import Ajv, { ValidateFunction, ErrorObject } from 'ajv';
import addFormats from 'ajv-formats';
import { logger } from '../../utils/logger';

/**
 * SchemaValidator - JSON Schema Validation using AJV
 */

export interface IValidationResult {
  valid: boolean;
  errors: string[];
}

export class SchemaValidator {
  private ajv: Ajv;

  constructor() {
    // Initialize AJV with options
    this.ajv = new Ajv({
      allErrors: true, // Collect all errors
      strict: false,
      verbose: true, // Include schema and data in errors
    });

    addFormats(this.ajv);
  }

  /**
   * Validate data against JSON schema
   * @param schema - JSON Schema object
   * @param data - Data to validate
   * @returns Validation result with errors if any
   */
  validate(schema: object, data: unknown): IValidationResult {
    try {
      const validateFn: ValidateFunction = this.ajv.compile(schema);
      const valid = validateFn(data);

      if (!valid && validateFn.errors) {
        const errors = this.formatErrors(validateFn.errors);
        logger.error('Schema validation failed', {
          errors,
          data: JSON.stringify(data).substring(0, 500),
        });
        return { valid: false, errors };
      }

      logger.debug('Schema validation passed');
      return { valid: true, errors: [] };
    } catch (error) {
      logger.error('Schema validation error', { error });
      return {
        valid: false,
        errors: [`Schema validation error: ${error}`],
      };
    }
  }

  /**
   * Validate data and throw error if invalid
   * @param schema - JSON Schema object
   * @param data - Data to validate
   * @throws Error if validation fails
   */
  validateOrThrow(schema: object, data: unknown): void {
    const result = this.validate(schema, data);
    if (!result.valid) {
      throw new Error(`Schema validation failed:\n${result.errors.join('\n')}`);
    }
  }

  /**
   * Add schema to validator with an ID for reuse
   * @param schemaId - Unique ID for the schema
   * @param schema - JSON Schema object
   */
  addSchema(schemaId: string, schema: object): void {
    try {
      this.ajv.addSchema(schema, schemaId);
      logger.debug(`Schema added: ${schemaId}`);
    } catch (error) {
      logger.error(`Failed to add schema: ${schemaId}`, { error });
      throw error;
    }
  }

  /**
   * Remove schema from validator
   * @param schemaId - Schema ID to remove
   */
  removeSchema(schemaId: string): void {
    this.ajv.removeSchema(schemaId);
    logger.debug(`Schema removed: ${schemaId}`);
  }

  /**
   * Format AJV errors into readable strings
   * @param errors - AJV error objects
   * @returns Array of formatted error messages
   * @private
   */
  private formatErrors(errors: ErrorObject[]): string[] {
    return errors.map((err) => {
      const path = err.instancePath || 'root';
      const message = err.message || 'validation failed';

      // Add additional info for specific error types
      switch (err.keyword) {
        case 'required':
          return `${path}: missing required property '${err.params.missingProperty}'`;
        case 'type':
          return `${path}: should be ${err.params.type}, got ${typeof err.data}`;
        case 'enum':
          return `${path}: should be one of [${err.params.allowedValues.join(', ')}]`;
        case 'minimum':
          return `${path}: should be >= ${err.params.limit}, got ${err.data}`;
        case 'maximum':
          return `${path}: should be <= ${err.params.limit}, got ${err.data}`;
        case 'minLength':
          return `${path}: should have minimum length ${err.params.limit}`;
        case 'maxLength':
          return `${path}: should have maximum length ${err.params.limit}`;
        case 'pattern':
          return `${path}: should match pattern ${err.params.pattern}`;
        case 'format':
          return `${path}: should match format '${err.params.format}'`;
        default:
          return `${path}: ${message}`;
      }
    });
  }

  /**
   * Validate array of objects against schema
   * @param schema - JSON Schema for single object
   * @param dataArray - Array of objects to validate
   * @returns Validation result
   */
  validateArray(schema: object, dataArray: unknown[]): IValidationResult {
    if (!Array.isArray(dataArray)) {
      return {
        valid: false,
        errors: ['Expected an array but got ' + typeof dataArray],
      };
    }

    const allErrors: string[] = [];
    let allValid = true;

    dataArray.forEach((item, index) => {
      const result = this.validate(schema, item);
      if (!result.valid) {
        allValid = false;
        allErrors.push(`Item [${index}]: ${result.errors.join(', ')}`);
      }
    });

    return {
      valid: allValid,
      errors: allErrors,
    };
  }
}
