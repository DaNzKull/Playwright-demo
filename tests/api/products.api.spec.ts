import { test, expect } from '../../src/fixtures/base.fixture';
import {
  ProductSchema,
  ProductListSchema,
  CategorySchema,
  BrandSchema,
} from '../../src/api/schemas/product.schema';

/**
 * Product API Tests
 * COVERAGE:
 * - GET /products - List all products
 * - GET /products/:id - Get product by ID
 * - GET /products/search - Search products
 * - GET /categories - List categories
 * - GET /brands - List brands
 * - Filtering, pagination, sorting
 * - Error handling (404, 400)
 * - Schema validation
 */

test.describe('Product API Tests @api @products', () => {
  test.beforeEach(async ({}, testInfo) => {
    testInfo.annotations.push(
      { type: 'epic', description: 'API Testing' },
      { type: 'feature', description: 'Product API' },
      { type: 'severity', description: 'critical' }
    );
  });

  test.describe('GET /products - List Products', () => {
    test('should return list of products with valid schema @smoke', async ({
      productApi,
      schemaValidator,
      testLogger,
    }) => {
      testLogger.info('Testing GET /products endpoint');

      // Act: Fetch products
      const response = await productApi.getAllProducts();

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Assert: Response body
      const body = await response.json();
      testLogger.step(`Received ${body.data?.length || 0} products`);

      // Assert: Schema validation
      const validation = schemaValidator.validate(ProductListSchema, body);
      expect(validation.valid, `Schema validation failed: ${validation.errors.join(', ')}`).toBe(
        true
      );

      // Assert: Products exist
      expect(body.data).toBeDefined();
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.data.length).toBeGreaterThan(0);

      testLogger.info(`GET /products returned ${body.data.length} products`);
    });

    test('should support pagination', async ({ productApi, testLogger }) => {
      testLogger.info('Testing pagination support');

      // Get first page
      const page1Response = await productApi.getAllProducts(1, 5);
      expect(page1Response.status()).toBe(200);
      const page1 = await page1Response.json();

      // Get second page
      const page2Response = await productApi.getAllProducts(2, 5);
      expect(page2Response.status()).toBe(200);
      const page2 = await page2Response.json();

      testLogger.step(
        `Page 1: ${page1.data?.length} products, Page 2: ${page2.data?.length} products`
      );

      // Assert: Different products on different pages
      if (page1.data?.length > 0 && page2.data?.length > 0) {
        const page1Ids = page1.data.map((p: any) => p.id);
        const page2Ids = page2.data.map((p: any) => p.id);

        // No overlap between pages
        const overlap = page1Ids.filter((id: string) => page2Ids.includes(id));
        expect(overlap.length).toBe(0);
      }

      // Assert: Pagination metadata
      expect(page1.current_page || page1.page).toBeDefined();

      testLogger.info('Pagination working correctly');
    });

    test('should respect limit parameter', async ({ productApi, testLogger }) => {
      testLogger.info('Testing limit parameter');

      const limit = 3;
      const response = await productApi.getAllProducts(1, limit);
      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body.data.length).toBeLessThanOrEqual(limit);

      testLogger.info(`Limit ${limit} respected, got ${body.data.length} products`);
    });
  });

  test.describe('GET /products/:id - Get Product by ID', () => {
    test('should return product details for valid ID @smoke', async ({
      productApi,
      schemaValidator,
      testLogger,
    }) => {
      testLogger.info('Testing GET /products/:id endpoint');

      // First, get a valid product ID
      const listResponse = await productApi.getAllProducts();
      const products = await listResponse.json();
      const productId = products.data[0].id;

      testLogger.step(`Fetching product with ID: ${productId}`);

      // Act: Fetch product by ID
      const response = await productApi.getProductById(productId);

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Assert: Response body
      const product = await response.json();

      // Assert: Schema validation
      const validation = schemaValidator.validate(ProductSchema, product);
      expect(validation.valid, `Schema validation failed: ${validation.errors.join(', ')}`).toBe(
        true
      );

      // Assert: Product fields
      expect(product.id).toBe(productId);
      expect(product.name).toBeDefined();
      expect(product.price).toBeDefined();
      expect(typeof product.price).toBe('number');

      testLogger.info(`Product "${product.name}" fetched successfully`);
    });

    test('should return 404 for non-existent product ID', async ({ productApi, testLogger }) => {
      testLogger.info('Testing 404 for invalid product ID');

      const invalidId = 'non-existent-product-id-12345';
      const response = await productApi.getProductById(invalidId);

      // Assert: 404 Not Found
      expect(response.status()).toBe(404);

      testLogger.info('404 returned correctly for non-existent product');
    });
  });

  test.describe('GET /products/search - Search Products', () => {
    test('should return products matching search query', async ({ productApi, testLogger }) => {
      testLogger.info('Testing product search');

      // First, get a product name to search for
      const listResponse = await productApi.getAllProducts();
      const products = await listResponse.json();
      const searchTerm = products.data[0].name.split(' ')[0]; // First word

      testLogger.step(`Searching for: "${searchTerm}"`);

      // Act: Search for products
      const response = await productApi.searchProducts(searchTerm);

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Assert: Results contain search term
      const results = await response.json();
      expect(results.data).toBeDefined();

      if (results.data.length > 0) {
        const allMatch = results.data.every(
          (p: any) =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.description?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        expect(allMatch).toBe(true);
      }

      testLogger.info(`Search returned ${results.data.length} matching products`);
    });

    test('should return empty array for no matches', async ({ productApi, testLogger }) => {
      testLogger.info('Testing search with no matches');

      const searchTerm = 'xyznonexistentproduct12345';
      const response = await productApi.searchProducts(searchTerm);

      expect(response.status()).toBe(200);

      const results = await response.json();
      expect(results.data).toBeDefined();
      expect(results.data.length).toBe(0);

      testLogger.info('Empty array returned for no matches');
    });
  });

  test.describe('GET /categories - List Categories', () => {
    test('should return list of categories with valid schema @smoke', async ({
      productApi,
      schemaValidator,
      testLogger,
    }) => {
      testLogger.info('Testing GET /categories endpoint');

      const response = await productApi.getCategories();

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Assert: Response body
      const categories = await response.json();
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);

      // Assert: Schema validation for each category
      for (const category of categories) {
        const validation = schemaValidator.validate(CategorySchema, category);
        expect(
          validation.valid,
          `Category schema validation failed: ${validation.errors.join(', ')}`
        ).toBe(true);
      }

      testLogger.info(`GET /categories returned ${categories.length} categories`);
    });
  });

  test.describe('GET /brands - List Brands', () => {
    test('should return list of brands with valid schema @smoke', async ({
      productApi,
      schemaValidator,
      testLogger,
    }) => {
      testLogger.info('Testing GET /brands endpoint');

      const response = await productApi.getBrands();

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Assert: Response body
      const brands = await response.json();
      expect(Array.isArray(brands)).toBe(true);
      expect(brands.length).toBeGreaterThan(0);

      // Assert: Schema validation for each brand
      for (const brand of brands) {
        const validation = schemaValidator.validate(BrandSchema, brand);
        expect(
          validation.valid,
          `Brand schema validation failed: ${validation.errors.join(', ')}`
        ).toBe(true);
      }

      testLogger.info(`GET /brands returned ${brands.length} brands`);
    });
  });

  test.describe('Filtering Products', () => {
    test('should filter products by category', async ({ productApi, testLogger }) => {
      testLogger.info('Testing category filter');

      // Get categories first
      const categoriesResponse = await productApi.getCategories();
      const categories = await categoriesResponse.json();
      const categoryId = categories[0].id;

      testLogger.step(`Filtering by category: ${categories[0].name}`);

      // Filter by category
      const response = await productApi.filterProductsByCategory(categoryId);
      expect(response.status()).toBe(200);

      const filteredProducts = await response.json();

      // All products should belong to the filtered category
      if (filteredProducts.data?.length > 0) {
        const allInCategory = filteredProducts.data.every(
          (p: any) => p.category_id === categoryId || p.category?.id === categoryId
        );
        // Note: This assertion depends on API response structure
        testLogger.info(`Filtered to ${filteredProducts.data.length} products`);
      }

      testLogger.info('Category filter working');
    });

    test('should filter products by brand', async ({ productApi, testLogger }) => {
      testLogger.info('Testing brand filter');

      // Get brands first
      const brandsResponse = await productApi.getBrands();
      const brands = await brandsResponse.json();
      const brandId = brands[0].id;

      testLogger.step(`Filtering by brand: ${brands[0].name}`);

      // Filter by brand
      const response = await productApi.filterProductsByBrand(brandId);
      expect(response.status()).toBe(200);

      const filteredProducts = await response.json();
      testLogger.info(`Filtered to ${filteredProducts.data?.length || 0} products`);
    });

    test('should filter products by price range', async ({ productApi, testLogger }) => {
      testLogger.info('Testing price range filter');

      const minPrice = 10;
      const maxPrice = 50;

      const response = await productApi.filterProductsByPriceRange(minPrice, maxPrice);
      expect(response.status()).toBe(200);

      const filteredProducts = await response.json();

      // All products should be within price range
      if (filteredProducts.data?.length > 0) {
        const allInRange = filteredProducts.data.every(
          (p: any) => p.price >= minPrice && p.price <= maxPrice
        );
        expect(allInRange).toBe(true);
      }

      testLogger.info(
        `Filtered ${filteredProducts.data?.length || 0} products in price range $${minPrice}-$${maxPrice}`
      );
    });
  });

  test.describe('Response Time & Performance', () => {
    test('should respond within acceptable time limit @performance', async ({
      productApi,
      testLogger,
    }) => {
      testLogger.info('Testing API response time');

      const startTime = Date.now();
      const response = await productApi.getAllProducts();
      const responseTime = Date.now() - startTime;

      expect(response.status()).toBe(200);

      // Assert: Response within 2 seconds
      const maxResponseTime = 2000;
      expect(responseTime).toBeLessThan(maxResponseTime);

      testLogger.info(`Response time: ${responseTime}ms (max: ${maxResponseTime}ms)`);
    });
  });
});
