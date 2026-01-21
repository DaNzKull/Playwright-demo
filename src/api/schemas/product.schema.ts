export const ProductSchema = {
  type: 'object',
  properties: {
    id: {
      type: 'string',
      description: 'Unique product identifier',
    },
    name: {
      type: 'string',
      description: 'Product name',
      minLength: 1,
    },
    description: {
      type: 'string',
      description: 'Product description',
    },
    price: {
      type: 'number',
      description: 'Product price',
      minimum: 0,
    },
    category_id: {
      type: 'string',
      description: 'Category ID',
    },
    category_name: {
      type: 'string',
      description: 'Category name',
    },
    brand_id: {
      type: 'string',
      description: 'Brand ID',
    },
    brand_name: {
      type: 'string',
      description: 'Brand name',
    },
    in_stock: {
      type: 'boolean',
      description: 'Stock availability',
    },
    product_image: {
      type: 'string',
      description: 'Product image URL',
      // format: 'uri', // Uncomment if API always returns valid URL
    },
    is_location_offer: {
      type: 'boolean',
      description: 'Location-specific offer flag',
    },
    is_rental: {
      type: 'boolean',
      description: 'Rental product flag',
    },
  },
  required: ['id', 'name', 'price'],
  additionalProperties: true, // Allow extra fields for flexibility
};

/**
 * Product List Schema
 * Expected structure from GET /products (paginated)
 */
export const ProductListSchema = {
  type: 'object',
  properties: {
    data: {
      type: 'array',
      description: 'Array of products',
      items: ProductSchema,
    },
    current_page: {
      type: 'number',
      description: 'Current page number',
      minimum: 1,
    },
    from: {
      type: ['number', 'null'],
      description: 'Starting record number',
    },
    to: {
      type: ['number', 'null'],
      description: 'Ending record number',
    },
    last_page: {
      type: 'number',
      description: 'Total number of pages',
      minimum: 1,
    },
    per_page: {
      type: 'number',
      description: 'Items per page',
      minimum: 1,
    },
    total: {
      type: 'number',
      description: 'Total number of items',
      minimum: 0,
    },
  },
  required: ['data', 'current_page', 'total'],
  additionalProperties: true,
};

/**
 * Product Summary Schema (for list views)
 * Lighter version of ProductSchema used in lists
 */
export const ProductSummarySchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string', minLength: 1 },
    price: { type: 'number', minimum: 0 },
    product_image: { type: 'string' },
    in_stock: { type: 'boolean' },
  },
  required: ['id', 'name', 'price'],
  additionalProperties: true,
};

/**
 * Category Schema
 * Expected structure from GET /categories
 */
export const CategorySchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string', minLength: 1 },
    slug: { type: 'string' },
    parent_id: { type: ['string', 'null'] },
  },
  required: ['id', 'name'],
  additionalProperties: true,
};

/**
 * Brand Schema
 * Expected structure from GET /brands
 */
export const BrandSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string', minLength: 1 },
    slug: { type: 'string' },
  },
  required: ['id', 'name'],
  additionalProperties: true,
};

/**
 * Product Search Result Schema
 * Expected structure from GET /products/search
 */
export const ProductSearchResultSchema = {
  type: 'array',
  items: ProductSummarySchema,
};
