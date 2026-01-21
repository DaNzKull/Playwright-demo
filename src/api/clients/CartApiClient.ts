import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './BaseApiClient';

/**
 * CartApiClient - Shopping Cart API endpoints

 * ENDPOINTS COVERED:
 * - POST /cart - Add item to cart
 * - GET /cart - Get cart contents
 * - PUT /cart/{id} - Update cart item quantity
 * - DELETE /cart/{id} - Remove item from cart
 *
 * AUTHENTICATION:
 * All cart operations require Bearer token in Authorization header
 */

export interface IAddToCartPayload {
  product_id: string;
  quantity: number;
}

export interface IUpdateCartItemPayload {
  quantity: number;
}

export class CartApiClient extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, baseUrl);
  }

  /**
   * Add item to cart
   * @param token - Bearer access token
   * @param productId - Product ID to add
   * @param quantity - Quantity to add (default: 1)
   * @returns API Response
   *
   * Expected Response (201):
   * {
   *   id: string,
   *   product_id: string,
   *   quantity: number,
   *   product: { name, price, ... }
   * }
   *
   * Expected Errors:
   * - 401: Unauthorized
   * - 404: Product not found
   * - 422: Validation error (invalid quantity)
   */
  async addToCart(token: string, productId: string, quantity: number = 1): Promise<APIResponse> {
    return this.post('/cart', {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        product_id: productId,
        quantity,
      },
    });
  }

  /**
   * Get cart contents
   * @param token - Bearer access token
   * @returns API Response with cart items
   *
   * Expected Response (200):
   * [
   *   {
   *     id: string,
   *     product_id: string,
   *     quantity: number,
   *     product: { name, price, image_url, ... }
   *   },
   *   ...
   * ]
   *
   * Expected Errors:
   * - 401: Unauthorized
   */
  async getCart(token: string): Promise<APIResponse> {
    return this.get('/cart', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  /**
   * Update cart item quantity
   * @param token - Bearer access token
   * @param cartItemId - Cart item ID (not product ID!)
   * @param quantity - New quantity
   * @returns API Response
   *
   * Expected Response (200):
   * {
   *   id: string,
   *   product_id: string,
   *   quantity: number,
   *   ...
   * }
   *
   * Expected Errors:
   * - 401: Unauthorized
   * - 404: Cart item not found
   * - 422: Validation error
   */
  async updateCartItem(token: string, cartItemId: string, quantity: number): Promise<APIResponse> {
    return this.put(`/cart/${cartItemId}`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { quantity },
    });
  }

  /**
   * Remove item from cart
   * @param token - Bearer access token
   * @param cartItemId - Cart item ID to remove
   * @returns API Response
   *
   * Expected Response (204):
   * No content
   *
   * Expected Errors:
   * - 401: Unauthorized
   * - 404: Cart item not found
   */
  async removeFromCart(token: string, cartItemId: string): Promise<APIResponse> {
    return this.delete(`/cart/${cartItemId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  /**
   * Clear entire cart (remove all items)
   * @param token - Bearer access token
   * @returns Promise that resolves when all items are removed
   */
  async clearCart(token: string): Promise<void> {
    const cartResponse = await this.getCart(token);
    const cartItems = await cartResponse.json();

    if (Array.isArray(cartItems)) {
      for (const item of cartItems) {
        await this.removeFromCart(token, item.id);
      }
    }
  }

  /**
   * Get cart total price
   * @param token - Bearer access token
   * @returns Total cart price
   */
  async getCartTotal(token: string): Promise<number> {
    const cartResponse = await this.getCart(token);
    const cartItems = await cartResponse.json();

    if (!Array.isArray(cartItems)) {
      return 0;
    }

    return cartItems.reduce((total, item) => {
      const price = item.product?.price || 0;
      const quantity = item.quantity || 0;
      return total + price * quantity;
    }, 0);
  }

  /**
   * Get cart item count
   * @param token - Bearer access token
   * @returns Number of items in cart
   */
  async getCartItemCount(token: string): Promise<number> {
    const cartResponse = await this.getCart(token);
    const cartItems = await cartResponse.json();

    if (!Array.isArray(cartItems)) {
      return 0;
    }

    return cartItems.reduce((count, item) => count + (item.quantity || 0), 0);
  }
}
