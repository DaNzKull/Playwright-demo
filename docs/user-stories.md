# User Stories – Practice Software Testing

## Authentication

### US-001 – Successful login

**As** a registered user
**I want** to log in with valid credentials
**So that** I can access my account

**Acceptance Criteria**

- Login page is accessible
- Valid credentials allow login
- User is redirected to the home page
- Authenticated session is created

**Test Coverage**

- `tests/integration/authentication/login.integ.spec.ts` - Login page loads, valid credentials

---

### US-002 – Login with invalid credentials

**As** a user
**I want** to see an error message when credentials are invalid
**So that** I understand why login failed

**Acceptance Criteria**

- Invalid credentials are rejected
- Error message is displayed
- User remains on login page

**Test Coverage**

- `tests/integration/authentication/login.integ.spec.ts` - Invalid password, invalid email format

---

## Product Browsing

### US-003 – View product list

**As** a user
**I want** to see a list of available products
**So that** I can browse items

**Acceptance Criteria**

- Product list is displayed
- Each product shows name, price, image
- Product list loads successfully from backend

**Test Coverage**

- `tests/api/products.api.spec.ts` - Product list API
- `tests/integration/product/product-detail.integ.spec.ts` - UI product display

---

### US-004 – View product details

**As** a user
**I want** to view product details
**So that** I can decide whether to buy it

**Acceptance Criteria**

- Clicking a product opens details page
- Product details include description, price, image
- "Add to cart" button is visible

**Test Coverage**

- `tests/integration/product/product-detail.integ.spec.ts` - Product detail page tests

---

## Cart

### US-005 – Add product to cart

**As** a logged-in user
**I want** to add a product to my cart
**So that** I can purchase it later

**Acceptance Criteria**

- Product can be added to cart
- Cart counter is updated
- Product appears in cart page

**Test Coverage**

- `tests/api/cart.api.spec.ts` - Add to cart API
- `tests/integration/cart/cart-operations.integ.spec.ts` - UI add to cart
- `tests/e2e/purchase-flow.e2e.spec.ts` - E2E purchase flow

---

### US-006 – Remove product from cart

**As** a user
**I want** to remove products from my cart
**So that** I can update my purchase

**Acceptance Criteria**

- Product can be removed from cart
- Cart is updated accordingly
- Empty cart state is handled

**Test Coverage**

- `tests/api/cart.api.spec.ts` - Remove from cart API
- `tests/integration/cart/cart-operations.integ.spec.ts` - Empty cart handling

---

## Registration & Profile

### US-007 – User registration

**As** a new user
**I want** to register an account
**So that** I can log in later

**Acceptance Criteria**

- Registration form validates input
- Successful registration creates user
- Duplicate email is rejected

**Test Coverage**

- `tests/api/users.api.spec.ts` - Registration API
- `tests/integration/authentication/login.integ.spec.ts` - Register link accessible
- `tests/e2e/purchase-flow.e2e.spec.ts` - New user registration flow

---

## Validation & Errors

### US-008 – Form validation feedback

**As** a user
**I want** to receive validation feedback
**So that** I can correct my input

**Acceptance Criteria**

- Required fields are validated
- Invalid email format is rejected
- Clear error messages are shown

**Test Coverage**

- `tests/api/users.api.spec.ts` - Invalid email, weak password rejection
- `tests/integration/authentication/login.integ.spec.ts` - Invalid email format validation

---

## API & Integration

### US-009 – Cart API integration

**As** a system
**I want** the UI cart to reflect backend state
**So that** data is consistent

**Acceptance Criteria**

- Cart state can be created via API
- UI reflects backend cart data
- UI updates after backend changes

**Test Coverage**

- `tests/api/cart.api.spec.ts` - Full cart API suite
- `tests/integration/cart/cart-operations.integ.spec.ts` - Cart persistence, total calculation

---

## Security

### US-010 – Unauthorized access protection

**As** a system
**I want** to block unauthorized access
**So that** protected resources remain secure

**Acceptance Criteria**

- Unauthorized API requests are rejected
- Protected pages are not accessible without login

**Test Coverage**

- `tests/api/cart.api.spec.ts` - Reject without authentication
- `tests/api/users.api.spec.ts` - Reject profile access without token

---

## Performance (optional)

### US-011 – Product list performance

**As** a user
**I want** the product list to load quickly
**So that** the site feels responsive

**Acceptance Criteria**

- Product list API responds within acceptable time

**Test Coverage**

- `tests/api/products.api.spec.ts` - Response time performance test (@performance tag)

---

## Requirement Traceability Summary

| ID     | Requirement          | Test Files                                         |
| ------ | -------------------- | -------------------------------------------------- |
| US-001 | Successful login     | login.integ.spec.ts                                |
| US-002 | Invalid login        | login.integ.spec.ts                                |
| US-003 | View product list    | products.api.spec.ts, product-detail.integ.spec.ts |
| US-004 | View product details | product-detail.integ.spec.ts                       |
| US-005 | Add to cart          | cart.api.spec.ts, cart-operations.integ.spec.ts    |
| US-006 | Remove from cart     | cart.api.spec.ts, cart-operations.integ.spec.ts    |
| US-007 | User registration    | users.api.spec.ts, login.integ.spec.ts             |
| US-008 | Form validation      | users.api.spec.ts, login.integ.spec.ts             |
| US-009 | Cart API integration | cart.api.spec.ts, cart-operations.integ.spec.ts    |
| US-010 | Security             | cart.api.spec.ts, users.api.spec.ts                |
| US-011 | Performance          | products.api.spec.ts                               |
