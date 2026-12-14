/**
 * KAWN API integration tests.
 *
 * These are NOT mocks. The suite boots the real Express app on an ephemeral
 * port, talks to it over real HTTP, and reads and writes the real PostgreSQL
 * database through Prisma.
 *
 * Run with:  npm test
 *
 * Everything it creates is namespaced with a per-run suffix and removed in the
 * final teardown step, so it can be run against a seeded development database
 * without disturbing the catalogue.
 */

import test, { after, before, describe } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
process.env.NODE_ENV = process.env.NODE_ENV ?? 'test'
const { default: app } = await import('../src/app.js')
const { prisma } = await import('../src/config/database.js')

/**
 * The KAWN response envelope, as these tests read it.
 *
 * Every field is declared present and `data` is `any` on purpose. A test that
 * reaches for `body.data.user.id` is asserting that the endpoint returned it -
 * if it did not, the assertion on the next line is what should fail, with a
 * useful message, rather than the whole file drowning in optional chaining
 * that would mask the very thing under test.
 */

// --------------------------------------------------------------------------
// Harness
// --------------------------------------------------------------------------

const RUN = crypto.randomBytes(4).toString('hex')
let baseUrl
let server

/** Tracks everything created so teardown can remove exactly that. */
const created = {
  userIds: [],
  categoryIds: [],
  productIds: [],
  orderIds: [],
}
const state = {
  customer: {
    email: `customer-${RUN}@kawn.test`,
    password: 'Str0ngPass!23',
    token: null,
    id: null,
  },
  admin: {
    email: null,
    password: null,
    token: null,
    id: null,
  },
  categoryId: null,
  categorySlug: null,
  productId: null,
  productSlug: null,
  cartItemId: null,
  orderId: null,
}

/** Minimal HTTP client that understands the KAWN response envelope. */

async function api(method, path, { body, token, raw = false } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = null
  }
  if (raw)
    return {
      status: response.status,
      json,
      text,
      response,
    }
  // Cast, not a guard: see the note on `Envelope` above.
  return {
    status: response.status,
    body: json,
    response,
  }
}
before(async () => {
  await prisma.$queryRaw`SELECT 1`
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', () => resolve()))

  // `address()` is a string only for a unix socket; this listener is TCP.
  const address = server.address()
  if (!address || typeof address === 'string') {
    throw new Error('Test server did not bind to a TCP port.')
  }
  baseUrl = `http://127.0.0.1:${address.port}`

  // The admin account comes from the seeded development admin.
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const adminPassword = process.env.SEED_ADMIN_PASSWORD
  if (!adminEmail || !adminPassword) {
    throw new Error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in backend/.env to run the admin tests.')
  }
  const adminRow = await prisma.user.findUnique({
    where: {
      email: adminEmail,
    },
    select: {
      id: true,
      role: true,
    },
  })
  if (!adminRow || adminRow.role !== 'ADMIN') {
    throw new Error(`No ADMIN user found for ${adminEmail}. Run \`npm run db:seed\` first.`)
  }
  state.admin.email = adminEmail
  state.admin.password = adminPassword
  state.admin.id = adminRow.id
})
after(async () => {
  // Order of deletion respects the foreign keys: order items and cart items
  // cascade, orders are Restrict-protected so they go before their user.
  try {
    if (created.orderIds.length) {
      await prisma.order.deleteMany({
        where: {
          id: {
            in: created.orderIds,
          },
        },
      })
    }
    if (created.userIds.length) {
      await prisma.order.deleteMany({
        where: {
          userId: {
            in: created.userIds,
          },
        },
      })
      await prisma.cartItem.deleteMany({
        where: {
          userId: {
            in: created.userIds,
          },
        },
      })
    }
    if (created.productIds.length) {
      await prisma.cartItem.deleteMany({
        where: {
          productId: {
            in: created.productIds,
          },
        },
      })
      await prisma.orderItem.deleteMany({
        where: {
          productId: {
            in: created.productIds,
          },
        },
      })
      await prisma.product.deleteMany({
        where: {
          id: {
            in: created.productIds,
          },
        },
      })
    }
    if (created.categoryIds.length) {
      await prisma.category.deleteMany({
        where: {
          id: {
            in: created.categoryIds,
          },
        },
      })
    }
    if (created.userIds.length) {
      await prisma.user.deleteMany({
        where: {
          id: {
            in: created.userIds,
          },
        },
      })
    }
  } finally {
    await new Promise((resolve) => server.close(resolve))
    await prisma.$disconnect()
  }
})

// --------------------------------------------------------------------------
// 1. Health and envelope
// --------------------------------------------------------------------------

describe('1. Health and response envelope', () => {
  test('GET /api/health reports a live database', async () => {
    const { status, body } = await api('GET', '/api/health')
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.data.database.status, 'up')
  })
  test('unknown routes return a 404 in the standard error envelope', async () => {
    const { status, body } = await api('GET', '/api/does-not-exist')
    assert.equal(status, 404)
    assert.equal(body.success, false)
    assert.ok(Array.isArray(body.errors))
    assert.match(body.message, /Route not found/)
  })
  test('malformed JSON is rejected with 400, not a crash', async () => {
    const response = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: '{"email": broken',
    })
    const body = await response.json()
    assert.equal(response.status, 400)
    assert.equal(body.success, false)
  })
})

// --------------------------------------------------------------------------
// 2. Registration
// --------------------------------------------------------------------------

describe('2. Registration', () => {
  test('registers a new user and returns a token without the password hash', async () => {
    const { status, body } = await api('POST', '/api/auth/register', {
      body: {
        fullName: 'KAWN Test Customer',
        email: state.customer.email,
        password: state.customer.password,
        phone: '+201234567890',
      },
    })
    assert.equal(status, 201)
    assert.equal(body.success, true)
    assert.ok(body.data.token, 'a token should be returned')
    assert.equal(body.data.user.email, state.customer.email)
    assert.equal(body.data.user.role, 'USER', 'self-registration must never grant ADMIN')
    assert.equal(body.data.user.password, undefined, 'password hash must never be returned')
    assert.ok(!JSON.stringify(body).includes('$2b$'), 'no bcrypt hash anywhere in the response')
    state.customer.token = body.data.token
    state.customer.id = body.data.user.id
    created.userIds.push(body.data.user.id)
  })
  test('sets an httpOnly authentication cookie', async () => {
    const email = `cookie-${RUN}@kawn.test`
    const { response, body } = await api('POST', '/api/auth/register', {
      body: {
        fullName: 'Cookie Probe',
        email,
        password: 'Str0ngPass!23',
      },
    })
    const setCookie = response.headers.getSetCookie?.() ?? []
    const authCookie = setCookie.find((cookie) => cookie.startsWith('kawn_token='))
    assert.ok(authCookie, 'an auth cookie should be set')
    assert.match(authCookie, /HttpOnly/i, 'the cookie must be httpOnly')
    assert.match(authCookie, /SameSite=Lax/i)
    created.userIds.push(body.data.user.id)
  })
  test('rejects a duplicate email with 409', async () => {
    const { status, body } = await api('POST', '/api/auth/register', {
      body: {
        fullName: 'Duplicate',
        email: state.customer.email,
        password: 'Str0ngPass!23',
      },
    })
    assert.equal(status, 409)
    assert.equal(body.success, false)
  })
  test('rejects a weak password and an invalid email with field-level errors', async () => {
    const { status, body } = await api('POST', '/api/auth/register', {
      body: {
        fullName: 'X',
        email: 'not-an-email',
        password: 'weak',
      },
    })
    assert.equal(status, 422)
    assert.equal(body.success, false)
    const fields = body.errors.map((error) => error.field)
    assert.ok(fields.includes('email'))
    assert.ok(fields.includes('password'))
    assert.ok(fields.includes('fullName'))
  })
  test('ignores a role field supplied by the client (no privilege escalation)', async () => {
    const { status, body } = await api('POST', '/api/auth/register', {
      body: {
        fullName: 'Would Be Admin',
        email: `escalate-${RUN}@kawn.test`,
        password: 'Str0ngPass!23',
        role: 'ADMIN',
      },
    })

    // The schema is strict, so an unexpected key is rejected outright.
    assert.equal(status, 422)
    assert.equal(body.success, false)
  })
})

// --------------------------------------------------------------------------
// 3. Login and invalid credentials
// --------------------------------------------------------------------------

describe('3. Login', () => {
  test('logs in with correct credentials', async () => {
    const { status, body } = await api('POST', '/api/auth/login', {
      body: {
        email: state.customer.email,
        password: state.customer.password,
      },
    })
    assert.equal(status, 200)
    assert.ok(body.data.token)
    assert.equal(body.data.user.password, undefined)
    state.customer.token = body.data.token
  })
  test('rejects a wrong password with 401', async () => {
    const { status, body } = await api('POST', '/api/auth/login', {
      body: {
        email: state.customer.email,
        password: 'WrongPass!23',
      },
    })
    assert.equal(status, 401)
    assert.equal(body.success, false)
  })
  test('gives an identical message for an unknown email (no user enumeration)', async () => {
    const wrongPassword = await api('POST', '/api/auth/login', {
      body: {
        email: state.customer.email,
        password: 'WrongPass!23',
      },
    })
    const unknownEmail = await api('POST', '/api/auth/login', {
      body: {
        email: `ghost-${RUN}@kawn.test`,
        password: 'WrongPass!23',
      },
    })
    assert.equal(unknownEmail.status, wrongPassword.status)
    assert.equal(unknownEmail.body.message, wrongPassword.body.message)
  })
  test('logs in the seeded admin', async () => {
    const { status, body } = await api('POST', '/api/auth/login', {
      body: {
        email: state.admin.email,
        password: state.admin.password,
      },
    })
    assert.equal(status, 200)
    assert.equal(body.data.user.role, 'ADMIN')
    state.admin.token = body.data.token
  })
  test('GET /api/auth/me returns the current user', async () => {
    const { status, body } = await api('GET', '/api/auth/me', {
      token: state.customer.token,
    })
    assert.equal(status, 200)
    assert.equal(body.data.user.id, state.customer.id)
  })
})

// --------------------------------------------------------------------------
// 4. Unauthorized and admin-only access
// --------------------------------------------------------------------------

describe('4. Authorization', () => {
  test('protected routes reject a missing token with 401', async () => {
    for (const [method, path] of [
      ['GET', '/api/auth/me'],
      ['GET', '/api/users/profile'],
      ['GET', '/api/cart'],
      ['GET', '/api/orders/my-orders'],
      ['POST', '/api/orders'],
    ]) {
      const { status } = await api(method, path, {
        body: method === 'POST' ? {} : undefined,
      })
      assert.equal(status, 401, `${method} ${path} should be 401 without a token`)
    }
  })
  test('a tampered token is rejected with 401', async () => {
    const { status } = await api('GET', '/api/auth/me', {
      token: `${state.customer.token.slice(0, -4)}aaaa`,
    })
    assert.equal(status, 401)
  })
  test('admin routes reject an authenticated non-admin with 403', async () => {
    for (const [method, path] of [
      ['GET', '/api/admin/dashboard/stats'],
      ['GET', '/api/admin/orders'],
      ['GET', '/api/admin/users'],
      ['POST', '/api/admin/categories'],
      ['POST', '/api/admin/products'],
    ]) {
      const { status, body } = await api(method, path, {
        token: state.customer.token,
        body: method === 'POST' ? {} : undefined,
      })
      assert.equal(status, 403, `${method} ${path} should be 403 for a USER`)
      assert.equal(body.success, false)
    }
  })
  test('admin routes accept the admin token', async () => {
    const { status, body } = await api('GET', '/api/admin/dashboard/stats', {
      token: state.admin.token,
    })
    assert.equal(status, 200)
    assert.ok(typeof body.data.totals.users === 'number')
  })
})

// --------------------------------------------------------------------------
// 5. Category CRUD
// --------------------------------------------------------------------------

describe('5. Category CRUD', () => {
  test('admin creates a category and the slug is derived from the name', async () => {
    const { status, body } = await api('POST', '/api/admin/categories', {
      token: state.admin.token,
      body: {
        name: `Test Quantum Systems ${RUN}`,
        description: 'Temporary category created by the integration test suite.',
      },
    })
    assert.equal(status, 201)
    assert.ok(body.data.slug.startsWith('test-quantum-systems'))
    state.categoryId = body.data.id
    state.categorySlug = body.data.slug
    created.categoryIds.push(body.data.id)
  })
  test('the new category is listed publicly', async () => {
    const { status, body } = await api('GET', '/api/categories?limit=100')
    assert.equal(status, 200)
    assert.ok(body.pagination, 'a pagination block should be present')
    assert.ok(body.data.some((category) => category.id === state.categoryId))
  })
  test('reads the category by slug', async () => {
    const { status, body } = await api('GET', `/api/categories/${state.categorySlug}`)
    assert.equal(status, 200)
    assert.equal(body.data.id, state.categoryId)
    assert.ok(Array.isArray(body.data.products))
  })
  test('admin updates the category', async () => {
    const { status, body } = await api('PATCH', `/api/admin/categories/${state.categoryId}`, {
      token: state.admin.token,
      body: {
        description: 'Updated by the test suite.',
      },
    })
    assert.equal(status, 200)
    assert.equal(body.data.description, 'Updated by the test suite.')
  })
  test('an unknown category slug returns 404', async () => {
    const { status } = await api('GET', `/api/categories/nope-${RUN}`)
    assert.equal(status, 404)
  })
  test('an inactive category is hidden from the public listing', async () => {
    await api('PATCH', `/api/admin/categories/${state.categoryId}`, {
      token: state.admin.token,
      body: {
        isActive: false,
      },
    })
    const anonymous = await api('GET', '/api/categories?limit=100')
    assert.ok(
      !anonymous.body.data.some((category) => category.id === state.categoryId),
      'an inactive category must not appear publicly',
    )
    const asAdmin = await api('GET', '/api/categories?limit=100&includeInactive=true', {
      token: state.admin.token,
    })
    assert.ok(
      asAdmin.body.data.some((category) => category.id === state.categoryId),
      'an admin should still see it',
    )

    // Restore for the product tests that follow.
    await api('PATCH', `/api/admin/categories/${state.categoryId}`, {
      token: state.admin.token,
      body: {
        isActive: true,
      },
    })
  })
})

// --------------------------------------------------------------------------
// 6. Product CRUD and 3D assets
// --------------------------------------------------------------------------

describe('6. Product CRUD', () => {
  test('admin creates a product with specifications, features and a gallery', async () => {
    const { status, body } = await api('POST', '/api/admin/products', {
      token: state.admin.token,
      body: {
        name: `Quantum Test Rig ${RUN}`,
        description: 'A temporary product created by the KAWN integration test suite.',
        shortDescription: 'Temporary test product.',
        price: 1500.5,
        compareAtPrice: 1800,
        stock: 10,
        categoryId: state.categoryId,
        mainImage: 'https://placehold.co/900x900/070b16/38bdf8/png?text=Test',
        specifications: {
          Qubits: 64,
          Cooling: 'Dilution refrigerator',
        },
        features: ['Temporary', 'Created by tests'],
        images: [
          {
            imageUrl: 'https://placehold.co/900x900/png?text=G1',
            altText: 'Gallery 1',
          },
        ],
        isFeatured: true,
      },
    })
    assert.equal(status, 201)
    assert.equal(body.data.price, 1500.5, 'Decimal should serialize to a number')
    assert.equal(body.data.stock, 10)
    assert.equal(body.data.specifications.Qubits, 64)
    assert.equal(body.data.images.length, 1)
    state.productId = body.data.id
    state.productSlug = body.data.slug
    created.productIds.push(body.data.id)
  })
  test('rejects a product whose compareAtPrice is below its price', async () => {
    const { status, body } = await api('POST', '/api/admin/products', {
      token: state.admin.token,
      body: {
        name: `Bad Price ${RUN}`,
        description: 'This product should never be created.',
        price: 100,
        compareAtPrice: 50,
        categoryId: state.categoryId,
        mainImage: 'https://placehold.co/900x900/png?text=X',
      },
    })
    assert.equal(status, 422)
    assert.ok(body.errors.some((error) => error.field === 'compareAtPrice'))
  })
  test('rejects a 3D model URL without a format, and accepts the pair together', async () => {
    const missingFormat = await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        model3DUrl: 'https://cdn.example.com/models/test.glb',
      },
    })
    assert.equal(missingFormat.status, 422)
    const withFormat = await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        model3DUrl: 'https://cdn.example.com/models/test.glb',
        model3DFormat: 'GLB',
      },
    })
    assert.equal(withFormat.status, 200)
    assert.equal(withFormat.body.data.model3DFormat, 'GLB')

    // Clear it again - no real asset exists.
    await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        model3DUrl: '',
        model3DFormat: '',
      },
    })
  })
  test('rejects an unknown categoryId', async () => {
    const { status } = await api('POST', '/api/admin/products', {
      token: state.admin.token,
      body: {
        name: `Orphan ${RUN}`,
        description: 'Should be rejected for an unknown category.',
        price: 10,
        categoryId: 'does-not-exist',
        mainImage: 'https://placehold.co/900x900/png?text=X',
      },
    })
    assert.equal(status, 400)
  })
  test('reads the product by slug with its full detail payload', async () => {
    const { status, body } = await api('GET', `/api/products/${state.productSlug}`)
    assert.equal(status, 200)
    assert.equal(body.data.id, state.productId)
    assert.ok(body.data.description)
    assert.ok(Array.isArray(body.data.features))
    assert.ok(body.data.category.slug)
  })
  test('admin updates the product', async () => {
    const { status, body } = await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        price: 1600,
        stock: 10,
      },
    })
    assert.equal(status, 200)
    assert.equal(body.data.price, 1600)
  })
  test('an inactive product is hidden from the public detail route', async () => {
    await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        isActive: false,
      },
    })
    const anonymous = await api('GET', `/api/products/${state.productSlug}`)
    assert.equal(anonymous.status, 404, 'an inactive product must be invisible publicly')
    const asAdmin = await api('GET', `/api/products/${state.productSlug}`, {
      token: state.admin.token,
    })
    assert.equal(asAdmin.status, 200, 'an admin should still be able to read it')
    await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        isActive: true,
      },
    })
  })
})

// --------------------------------------------------------------------------
// 7. Product filtering, sorting, pagination
// --------------------------------------------------------------------------

describe('7. Product filtering', () => {
  test('paginates with a complete pagination block', async () => {
    const { status, body } = await api('GET', '/api/products?page=1&limit=5')
    assert.equal(status, 200)
    assert.ok(body.data.length <= 5)
    assert.equal(body.pagination.page, 1)
    assert.equal(body.pagination.limit, 5)
    assert.equal(typeof body.pagination.total, 'number')
    assert.equal(typeof body.pagination.totalPages, 'number')
    assert.equal(body.pagination.hasPrevPage, false)
  })
  test('searches by name', async () => {
    const { status, body } = await api('GET', `/api/products?search=${encodeURIComponent(`Quantum Test Rig ${RUN}`)}`)
    assert.equal(status, 200)
    assert.ok(body.data.some((product) => product.id === state.productId))
  })
  test('filters by category slug', async () => {
    const { status, body } = await api('GET', `/api/products?category=${state.categorySlug}`)
    assert.equal(status, 200)
    assert.ok(body.data.length >= 1)
    assert.ok(body.data.every((product) => product.category.slug === state.categorySlug))
  })
  test('filters by price range', async () => {
    const inRange = await api('GET', '/api/products?minPrice=1550&maxPrice=1650')
    assert.ok(inRange.body.data.some((product) => product.id === state.productId))
    const outOfRange = await api('GET', '/api/products?minPrice=0&maxPrice=10')
    assert.ok(!outOfRange.body.data.some((product) => product.id === state.productId))
  })
  test('rejects an inverted price range with 422', async () => {
    const { status } = await api('GET', '/api/products?minPrice=900&maxPrice=100')
    assert.equal(status, 422)
  })
  test('sorts by price ascending and descending', async () => {
    const ascending = await api('GET', '/api/products?sort=price_asc&limit=50')
    const prices = ascending.body.data.map((product) => product.price)
    const sorted = [...prices].sort((a, b) => a - b)
    assert.deepEqual(prices, sorted, 'price_asc should return ascending prices')
    const descending = await api('GET', '/api/products?sort=price_desc&limit=50')
    const descendingPrices = descending.body.data.map((product) => product.price)
    assert.deepEqual(
      descendingPrices,
      [...descendingPrices].sort((a, b) => b - a),
      'price_desc should return descending prices',
    )
  })
  test('filters featured products', async () => {
    const { status, body } = await api('GET', '/api/products/featured?limit=50')
    assert.equal(status, 200)
    assert.ok(body.data.every((product) => product.isFeatured === true))
  })
  test('rejects an unknown sort value', async () => {
    const { status } = await api('GET', '/api/products?sort=cheapest')
    assert.equal(status, 422)
  })
  test('includeInactive is ignored for anonymous callers', async () => {
    await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        isActive: false,
      },
    })
    const anonymous = await api('GET', '/api/products?includeInactive=true&limit=100')
    assert.ok(
      !anonymous.body.data.some((product) => product.id === state.productId),
      'a USER must not be able to reveal inactive products through a query flag',
    )
    await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        isActive: true,
      },
    })
  })
})

// --------------------------------------------------------------------------
// 8. Cart
// --------------------------------------------------------------------------

describe('8. Cart operations', () => {
  test('a new cart is empty with a zero subtotal', async () => {
    const { status, body } = await api('GET', '/api/cart', {
      token: state.customer.token,
    })
    assert.equal(status, 200)
    assert.equal(body.data.items.length, 0)
    assert.equal(body.data.summary.subtotal, 0)
  })
  test('adds an item and computes the subtotal server-side', async () => {
    const { status, body } = await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: state.productId,
        quantity: 2,
      },
    })
    assert.equal(status, 201)
    assert.equal(body.data.items.length, 1)
    assert.equal(body.data.summary.totalQuantity, 2)
    assert.equal(body.data.summary.subtotal, 3200, '2 x 1600 must be computed by the server')
    state.cartItemId = body.data.items[0].id
  })
  test('adding the same product again increments rather than duplicating', async () => {
    const { status, body } = await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: state.productId,
        quantity: 1,
      },
    })
    assert.equal(status, 201)
    assert.equal(body.data.items.length, 1, 'the unique (user, product) index must prevent duplicates')
    assert.equal(body.data.summary.totalQuantity, 3)
  })
  test('rejects a quantity beyond available stock', async () => {
    const { status, body } = await api('PATCH', `/api/cart/items/${state.cartItemId}`, {
      token: state.customer.token,
      body: {
        quantity: 999,
      },
    })
    assert.equal(status, 409)
    assert.match(body.message, /available/i)
  })
  test('rejects a zero or negative quantity', async () => {
    for (const quantity of [0, -3]) {
      const { status } = await api('PATCH', `/api/cart/items/${state.cartItemId}`, {
        token: state.customer.token,
        body: {
          quantity,
        },
      })
      assert.equal(status, 422, `quantity ${quantity} should be rejected`)
    }
  })
  test('updates the quantity to an allowed value', async () => {
    const { status, body } = await api('PATCH', `/api/cart/items/${state.cartItemId}`, {
      token: state.customer.token,
      body: {
        quantity: 2,
      },
    })
    assert.equal(status, 200)
    assert.equal(body.data.summary.totalQuantity, 2)
    assert.equal(body.data.summary.subtotal, 3200)
  })
  test("one user cannot touch another user's cart item", async () => {
    const intruder = await api('POST', '/api/auth/register', {
      body: {
        fullName: 'Intruder',
        email: `intruder-${RUN}@kawn.test`,
        password: 'Str0ngPass!23',
      },
    })
    created.userIds.push(intruder.body.data.user.id)
    const update = await api('PATCH', `/api/cart/items/${state.cartItemId}`, {
      token: intruder.body.data.token,
      body: {
        quantity: 1,
      },
    })
    assert.equal(update.status, 404, "another user's cart item must look non-existent")
    const remove = await api('DELETE', `/api/cart/items/${state.cartItemId}`, {
      token: intruder.body.data.token,
    })
    assert.equal(remove.status, 404)
  })
  test('rejects an unknown product', async () => {
    const { status } = await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: 'no-such-product',
        quantity: 1,
      },
    })
    assert.equal(status, 404)
  })
  test('removes an item and clears the cart', async () => {
    const removed = await api('DELETE', `/api/cart/items/${state.cartItemId}`, {
      token: state.customer.token,
    })
    assert.equal(removed.status, 200)
    assert.equal(removed.body.data.items.length, 0)
    await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: state.productId,
        quantity: 1,
      },
    })
    const cleared = await api('DELETE', '/api/cart', {
      token: state.customer.token,
    })
    assert.equal(cleared.status, 200)
    assert.equal(cleared.body.data.removed, 1)
    const after = await api('GET', '/api/cart', {
      token: state.customer.token,
    })
    assert.equal(after.body.data.items.length, 0)
  })
})

// --------------------------------------------------------------------------
// 9. Order creation and stock
// --------------------------------------------------------------------------

const shippingAddress = {
  fullName: 'KAWN Test Customer',
  phone: '+201234567890',
  country: 'Egypt',
  city: 'Cairo',
  street: '12 Innovation Street, New Cairo',
  buildingNumber: '7B',
  postalCode: '11835',
}
describe('9. Order creation, pricing and stock', () => {
  test('refuses to place an order from an empty cart', async () => {
    const { status, body } = await api('POST', '/api/orders', {
      token: state.customer.token,
      body: {
        shippingAddress,
        paymentMethod: 'CASH_ON_DELIVERY',
      },
    })
    assert.equal(status, 400)
    assert.match(body.message, /empty/i)
  })
  test('places an order, snapshots the line items and decrements stock', async () => {
    const before = await prisma.product.findUnique({
      where: {
        id: state.productId,
      },
      select: {
        stock: true,
        name: true,
        price: true,
      },
    })
    await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: state.productId,
        quantity: 3,
      },
    })
    const { status, body } = await api('POST', '/api/orders', {
      token: state.customer.token,
      body: {
        shippingAddress,
        paymentMethod: 'CASH_ON_DELIVERY',
        notes: 'Test order',
      },
    })
    assert.equal(status, 201)
    assert.match(body.data.orderNumber, /^KAWN-\d{8}-[0-9A-F]{6}$/)

    // Server-side money: 3 x 1600 = 4800, below the 5000 free-shipping
    // threshold, so the 50 flat rate applies.
    assert.equal(body.data.subtotal, 4800)
    assert.equal(body.data.shippingCost, 50)
    assert.equal(body.data.total, 4850)
    assert.equal(body.data.status, 'PENDING')
    assert.equal(body.data.paymentStatus, 'PENDING')

    // Historical snapshot.
    assert.equal(body.data.items.length, 1)
    assert.equal(body.data.items[0].productName, before.name)
    assert.equal(body.data.items[0].unitPrice, 1600)
    assert.equal(body.data.items[0].quantity, 3)
    assert.equal(body.data.items[0].subtotal, 4800)
    state.orderId = body.data.id
    created.orderIds.push(body.data.id)
    const after = await prisma.product.findUnique({
      where: {
        id: state.productId,
      },
      select: {
        stock: true,
      },
    })
    assert.equal(after.stock, before.stock - 3, 'stock must be decremented by the ordered quantity')
    const cart = await api('GET', '/api/cart', {
      token: state.customer.token,
    })
    assert.equal(cart.body.data.items.length, 0, 'the cart must be emptied by a successful order')
  })
  test('a client-supplied total is rejected outright', async () => {
    await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: state.productId,
        quantity: 1,
      },
    })
    const { status, body } = await api('POST', '/api/orders', {
      token: state.customer.token,
      body: {
        shippingAddress,
        paymentMethod: 'CASH_ON_DELIVERY',
        total: 1,
        subtotal: 1,
      },
    })
    assert.equal(status, 422, 'the strict schema must refuse client-supplied money fields')
    assert.ok(body.errors.length > 0)
    await api('DELETE', '/api/cart', {
      token: state.customer.token,
    })
  })
  test('rejects an incomplete shipping address', async () => {
    await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: state.productId,
        quantity: 1,
      },
    })
    const { status, body } = await api('POST', '/api/orders', {
      token: state.customer.token,
      body: {
        shippingAddress: {
          fullName: 'Only A Name',
        },
      },
    })
    assert.equal(status, 422)
    assert.ok(body.errors.some((error) => error.field.startsWith('shippingAddress.')))
    await api('DELETE', '/api/cart', {
      token: state.customer.token,
    })
  })
  test('free shipping applies above the configured threshold', async () => {
    await api('PATCH', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
      body: {
        stock: 20,
      },
    })
    await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: state.productId,
        quantity: 4,
      },
    })
    const { status, body } = await api('POST', '/api/orders', {
      token: state.customer.token,
      body: {
        shippingAddress,
        paymentMethod: 'MOCK_PAYMENT',
      },
    })
    assert.equal(status, 201)
    assert.equal(body.data.subtotal, 6400)
    assert.equal(body.data.shippingCost, 0, '6400 is above the 5000 threshold')
    assert.equal(body.data.total, 6400)
    assert.equal(body.data.paymentStatus, 'PAID', 'the mock gateway settles immediately')
    created.orderIds.push(body.data.id)
  })
  test('a customer sees only their own orders', async () => {
    const mine = await api('GET', '/api/orders/my-orders', {
      token: state.customer.token,
    })
    assert.equal(mine.status, 200)
    assert.ok(mine.body.data.length >= 2)
    assert.ok(mine.body.pagination)
    const intruder = await api('POST', '/api/auth/register', {
      body: {
        fullName: 'Nosy',
        email: `nosy-${RUN}@kawn.test`,
        password: 'Str0ngPass!23',
      },
    })
    created.userIds.push(intruder.body.data.user.id)
    const stolen = await api('GET', `/api/orders/${state.orderId}`, {
      token: intruder.body.data.token,
    })
    assert.equal(stolen.status, 404, "another customer's order must look non-existent")
    const own = await api('GET', `/api/orders/${state.orderId}`, {
      token: state.customer.token,
    })
    assert.equal(own.status, 200)
    assert.equal(own.body.data.id, state.orderId)
  })
})

// --------------------------------------------------------------------------
// 10. Transaction rollback
// --------------------------------------------------------------------------

describe('10. Transaction rollback', () => {
  test('an order that fails mid-flight leaves no order and no stock change', async () => {
    // Two products in one cart. The second has deliberately insufficient stock,
    // so the transaction must abort AFTER the first one looked fine.
    const good = await api('POST', '/api/admin/products', {
      token: state.admin.token,
      body: {
        name: `Rollback Good ${RUN}`,
        description: 'Plenty of stock. Its stock must NOT change when the order fails.',
        price: 100,
        stock: 50,
        categoryId: state.categoryId,
        mainImage: 'https://placehold.co/900x900/png?text=Good',
      },
    })
    const scarce = await api('POST', '/api/admin/products', {
      token: state.admin.token,
      body: {
        name: `Rollback Scarce ${RUN}`,
        description: 'Only a single unit exists, which makes the order fail.',
        price: 200,
        stock: 5,
        categoryId: state.categoryId,
        mainImage: 'https://placehold.co/900x900/png?text=Scarce',
      },
    })
    const goodId = good.body.data.id
    const scarceId = scarce.body.data.id
    created.productIds.push(goodId, scarceId)
    await api('DELETE', '/api/cart', {
      token: state.customer.token,
    })
    await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: goodId,
        quantity: 4,
      },
    })
    await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: scarceId,
        quantity: 5,
      },
    })

    // Drop the scarce product's stock behind the cart's back, exactly as a
    // concurrent order would. The cart still asks for 5.
    await prisma.product.update({
      where: {
        id: scarceId,
      },
      data: {
        stock: 1,
      },
    })
    const ordersBefore = await prisma.order.count({
      where: {
        userId: state.customer.id,
      },
    })
    const { status, body } = await api('POST', '/api/orders', {
      token: state.customer.token,
      body: {
        shippingAddress,
        paymentMethod: 'CASH_ON_DELIVERY',
      },
    })
    assert.equal(status, 409, 'the order must be refused')
    assert.equal(body.success, false)

    // --- the actual rollback assertions ---
    const ordersAfter = await prisma.order.count({
      where: {
        userId: state.customer.id,
      },
    })
    assert.equal(ordersAfter, ordersBefore, 'no order row may survive a failed checkout')
    const goodAfter = await prisma.product.findUnique({
      where: {
        id: goodId,
      },
      select: {
        stock: true,
      },
    })
    assert.equal(goodAfter.stock, 50, "the healthy product's stock must be rolled back untouched")
    const scarceAfter = await prisma.product.findUnique({
      where: {
        id: scarceId,
      },
      select: {
        stock: true,
      },
    })
    assert.equal(scarceAfter.stock, 1, "the scarce product's stock must be unchanged")
    const cart = await api('GET', '/api/cart', {
      token: state.customer.token,
    })
    assert.equal(cart.body.data.items.length, 2, 'the cart must NOT be cleared by a failed order')
    await api('DELETE', '/api/cart', {
      token: state.customer.token,
    })
  })
})

// --------------------------------------------------------------------------
// 11. Admin orders and dashboard
// --------------------------------------------------------------------------

describe('11. Admin orders and dashboard', () => {
  test('admin lists every order with customer details', async () => {
    const { status, body } = await api('GET', '/api/admin/orders?limit=50', {
      token: state.admin.token,
    })
    assert.equal(status, 200)
    assert.ok(body.data.some((order) => order.id === state.orderId))
    const order = body.data.find((item) => item.id === state.orderId)
    assert.ok(order.user.email, 'the admin view should include the customer')
  })
  test('admin reads one order by id', async () => {
    const { status, body } = await api('GET', `/api/admin/orders/${state.orderId}`, {
      token: state.admin.token,
    })
    assert.equal(status, 200)
    assert.equal(body.data.id, state.orderId)
  })
  test('admin advances the order status through a valid transition', async () => {
    const { status, body } = await api('PATCH', `/api/admin/orders/${state.orderId}/status`, {
      token: state.admin.token,
      body: {
        status: 'CONFIRMED',
      },
    })
    assert.equal(status, 200)
    assert.equal(body.data.status, 'CONFIRMED')
  })
  test('rejects an invalid status transition', async () => {
    const { status, body } = await api('PATCH', `/api/admin/orders/${state.orderId}/status`, {
      token: state.admin.token,
      body: {
        status: 'DELIVERED',
      },
    })
    assert.equal(status, 400, 'CONFIRMED cannot jump straight to DELIVERED')
    assert.match(body.message, /cannot move/i)
  })
  test('rejects an unknown status value', async () => {
    const { status } = await api('PATCH', `/api/admin/orders/${state.orderId}/status`, {
      token: state.admin.token,
      body: {
        status: 'TELEPORTED',
      },
    })
    assert.equal(status, 422)
  })
  test('cancelling an order returns its units to stock', async () => {
    const cancellable = await api('POST', '/api/admin/products', {
      token: state.admin.token,
      body: {
        name: `Restock Probe ${RUN}`,
        description: 'Used to verify that cancelling an order restores inventory.',
        price: 300,
        stock: 10,
        categoryId: state.categoryId,
        mainImage: 'https://placehold.co/900x900/png?text=Restock',
      },
    })
    const probeId = cancellable.body.data.id
    created.productIds.push(probeId)
    await api('DELETE', '/api/cart', {
      token: state.customer.token,
    })
    await api('POST', '/api/cart/items', {
      token: state.customer.token,
      body: {
        productId: probeId,
        quantity: 4,
      },
    })
    const order = await api('POST', '/api/orders', {
      token: state.customer.token,
      body: {
        shippingAddress,
        paymentMethod: 'CASH_ON_DELIVERY',
      },
    })
    created.orderIds.push(order.body.data.id)
    const afterOrder = await prisma.product.findUnique({
      where: {
        id: probeId,
      },
      select: {
        stock: true,
      },
    })
    assert.equal(afterOrder.stock, 6)
    const cancelled = await api('PATCH', `/api/admin/orders/${order.body.data.id}/status`, {
      token: state.admin.token,
      body: {
        status: 'CANCELLED',
      },
    })
    assert.equal(cancelled.status, 200)
    assert.equal(cancelled.body.data.status, 'CANCELLED')
    const afterCancel = await prisma.product.findUnique({
      where: {
        id: probeId,
      },
      select: {
        stock: true,
      },
    })
    assert.equal(afterCancel.stock, 10, 'cancelling must restore the stock')
  })
  test('dashboard stats report real aggregates', async () => {
    const { status, body } = await api('GET', '/api/admin/dashboard/stats', {
      token: state.admin.token,
    })
    assert.equal(status, 200)
    const { totals, revenue, recentOrders, bestSellingProducts, statusBreakdown } = body.data
    assert.ok(totals.users >= 1)
    assert.ok(totals.products >= 1)
    assert.ok(totals.orders >= 1)
    assert.equal(typeof totals.pendingOrders, 'number')
    assert.equal(typeof revenue.total, 'number')
    assert.ok(Array.isArray(recentOrders))
    assert.ok(Array.isArray(bestSellingProducts))
    assert.ok(Array.isArray(statusBreakdown))
  })
})

// --------------------------------------------------------------------------
// 12. Profile and password
// --------------------------------------------------------------------------

describe('12. Profile and password management', () => {
  test('reads and updates the profile', async () => {
    const read = await api('GET', '/api/users/profile', {
      token: state.customer.token,
    })
    assert.equal(read.status, 200)
    assert.equal(read.body.data.user.email, state.customer.email)
    const updated = await api('PATCH', '/api/users/profile', {
      token: state.customer.token,
      body: {
        fullName: 'Renamed Customer',
        phone: '+201111111111',
      },
    })
    assert.equal(updated.status, 200)
    assert.equal(updated.body.data.user.fullName, 'Renamed Customer')
    assert.equal(updated.body.data.user.password, undefined)
  })
  test('refuses to change the email or role through the profile endpoint', async () => {
    for (const body of [
      {
        email: 'new@kawn.test',
      },
      {
        role: 'ADMIN',
      },
    ]) {
      const { status } = await api('PATCH', '/api/users/profile', {
        token: state.customer.token,
        body,
      })
      assert.equal(status, 422, `${JSON.stringify(body)} must be rejected`)
    }
  })
  test('rejects a password change with the wrong current password', async () => {
    const { status } = await api('PATCH', '/api/users/change-password', {
      token: state.customer.token,
      body: {
        currentPassword: 'TotallyWrong!1',
        newPassword: 'BrandNewPass!99',
      },
    })
    assert.equal(status, 401)
  })
  test('changes the password and invalidates the old one', async () => {
    const newPassword = 'BrandNewPass!99'
    const changed = await api('PATCH', '/api/users/change-password', {
      token: state.customer.token,
      body: {
        currentPassword: state.customer.password,
        newPassword,
      },
    })
    assert.equal(changed.status, 200)
    const oldLogin = await api('POST', '/api/auth/login', {
      body: {
        email: state.customer.email,
        password: state.customer.password,
      },
    })
    assert.equal(oldLogin.status, 401, 'the old password must stop working')
    const newLogin = await api('POST', '/api/auth/login', {
      body: {
        email: state.customer.email,
        password: newPassword,
      },
    })
    assert.equal(newLogin.status, 200)
    state.customer.password = newPassword
    state.customer.token = newLogin.body.data.token
  })
})

// --------------------------------------------------------------------------
// 13. Admin delete semantics
// --------------------------------------------------------------------------

describe('13. Delete semantics', () => {
  test('a category holding products cannot be deleted', async () => {
    const { status, body } = await api('DELETE', `/api/admin/categories/${state.categoryId}`, {
      token: state.admin.token,
    })
    assert.equal(status, 409)
    assert.match(body.message, /still contains/i)
  })
  test('a product that appears in an order is archived rather than deleted', async () => {
    const { status, body } = await api('DELETE', `/api/admin/products/${state.productId}`, {
      token: state.admin.token,
    })
    assert.equal(status, 200)
    assert.equal(body.data.archived, true, 'it must be deactivated, not deleted')
    assert.equal(body.data.deleted, false)
    const stillThere = await prisma.product.findUnique({
      where: {
        id: state.productId,
      },
      select: {
        isActive: true,
      },
    })
    assert.equal(stillThere.isActive, false, 'order history must keep a resolvable product')
  })
  test('a product never ordered is deleted outright', async () => {
    const throwaway = await api('POST', '/api/admin/products', {
      token: state.admin.token,
      body: {
        name: `Throwaway ${RUN}`,
        description: 'Never ordered, so a hard delete is safe.',
        price: 10,
        stock: 1,
        categoryId: state.categoryId,
        mainImage: 'https://placehold.co/900x900/png?text=Tmp',
      },
    })
    const id = throwaway.body.data.id
    const { status, body } = await api('DELETE', `/api/admin/products/${id}`, {
      token: state.admin.token,
    })
    assert.equal(status, 200)
    assert.equal(body.data.deleted, true)
    const gone = await prisma.product.findUnique({
      where: {
        id,
      },
    })
    assert.equal(gone, null)
  })
})

// --------------------------------------------------------------------------
// 14. Logout
// --------------------------------------------------------------------------

describe('14. Logout', () => {
  test('logout clears the auth cookie', async () => {
    const { response, status } = await api('POST', '/api/auth/logout', {
      token: state.customer.token,
    })
    assert.equal(status, 200)
    const setCookie = response.headers.getSetCookie?.() ?? []
    assert.ok(
      setCookie.some((cookie) => /^kawn_token=;/.test(cookie) || /Expires=Thu, 01 Jan 1970/.test(cookie)),
      'the auth cookie should be cleared',
    )
  })
})
