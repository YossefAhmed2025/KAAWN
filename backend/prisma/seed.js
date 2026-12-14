/**
 * KAWN database seed.
 *
 * Safe to run repeatedly: every write is an upsert keyed on a unique column
 * (category slug, product slug, user email), so re-running updates the existing
 * rows instead of creating duplicates.
 *
 * The development admin account is created ONLY from environment variables.
 * No password is hardcoded here, and if SEED_ADMIN_PASSWORD is absent the admin
 * step is skipped with a clear explanation rather than inventing a credential.
 *
 * Run with:  npm run db:seed
 */

import bcrypt from 'bcrypt'
import { PrismaClient } from '@prisma/client'
import { env } from '../src/config/env.js'
import { categories, productsWithImages } from './seed-data.js'
const prisma = new PrismaClient()
const BCRYPT_ROUNDS = 12
function line(label, value) {
  console.log(`  ${label.padEnd(26)} ${value}`)
}

/** Upserts the eight KAWN categories. */
async function seedCategories() {
  console.log('\nSeeding categories...')
  const bySlug = new Map()
  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {
        name: category.name,
        description: category.description,
        image: category.image,
        isActive: true,
      },
      create: {
        ...category,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    })
    bySlug.set(record.slug, record.id)
  }
  line('categories upserted', bySlug.size)
  return bySlug
}

/**
 * Upserts every product and replaces its gallery.
 *
 * `stock` is only set when the product is first created: overwriting it on a
 * re-run would wipe out inventory changes made through the admin API, and
 * would silently undo the stock decrements real orders have applied.
 */
async function seedProducts(categoryIdBySlug) {
  console.log('\nSeeding products...')
  let created = 0
  let updated = 0
  for (const product of productsWithImages) {
    const { categorySlug, images, stock, ...fields } = product
    const categoryId = categoryIdBySlug.get(categorySlug)
    if (!categoryId) {
      throw new Error(`Product "${product.name}" references unknown category "${categorySlug}"`)
    }
    const existing = await prisma.product.findUnique({
      where: {
        slug: product.slug,
      },
      select: {
        id: true,
      },
    })
    const record = await prisma.product.upsert({
      where: {
        slug: product.slug,
      },
      update: {
        ...fields,
        categoryId,
        isActive: true,
      },
      create: {
        ...fields,
        categoryId,
        stock,
        isActive: true,
      },
      select: {
        id: true,
      },
    })

    // Replace the gallery so re-seeding does not accumulate duplicate images.
    await prisma.productImage.deleteMany({
      where: {
        productId: record.id,
      },
    })
    if (images?.length) {
      await prisma.productImage.createMany({
        data: images.map((image, index) => ({
          productId: record.id,
          imageUrl: image.imageUrl,
          altText: image.altText ?? null,
          sortOrder: image.sortOrder ?? index,
        })),
      })
    }
    if (existing) updated += 1
    else created += 1
  }
  line('products created', created)
  line('products updated', updated)
  line('(stock preserved on update)', 'yes')
}

/** Creates or updates the development admin, strictly from environment variables. */
async function seedAdmin() {
  console.log('\nSeeding development admin...')
  const email = env.seed.adminEmail?.trim().toLowerCase()
  const password = env.seed.adminPassword
  const fullName = env.seed.adminName?.trim() || 'KAWN Administrator'
  if (!email || !password) {
    console.log('  SKIPPED - SEED_ADMIN_EMAIL and/or SEED_ADMIN_PASSWORD are not set in backend/.env.')
    console.log('  No admin account was created. No password is ever hardcoded in this script.')
    console.log('  Set both variables and re-run `npm run db:seed` to create one.')
    return
  }
  if (password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters long.')
  }
  const hash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  const admin = await prisma.user.upsert({
    where: {
      email,
    },
    // Re-running resets the password to whatever .env currently holds, which is
    // the useful behaviour for a development account.
    update: {
      fullName,
      password: hash,
      role: 'ADMIN',
    },
    create: {
      fullName,
      email,
      password: hash,
      role: 'ADMIN',
    },
    select: {
      id: true,
      email: true,
      role: true,
    },
  })
  line('admin email', admin.email)
  line('admin role', admin.role)
  console.log('  (password taken from SEED_ADMIN_PASSWORD - not printed)')
}
async function main() {
  console.log('='.repeat(64))
  console.log('  KAWN database seed')
  console.log('='.repeat(64))
  const categoryIdBySlug = await seedCategories()
  await seedProducts(categoryIdBySlug)
  await seedAdmin()
  const [categoryCount, productCount, imageCount, userCount, featuredCount] = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
    prisma.productImage.count(),
    prisma.user.count(),
    prisma.product.count({
      where: {
        isFeatured: true,
      },
    }),
  ])
  console.log('\n' + '-'.repeat(64))
  console.log('  Final database state')
  console.log('-'.repeat(64))
  line('categories', categoryCount)
  line('products', productCount)
  line('featured products', featuredCount)
  line('product images', imageCount)
  line('users', userCount)
  console.log('\nSeed completed successfully.\n')
}
main()
  .catch((error) => {
    const err = error
    console.error('\nSeed failed:', err.message ?? String(error))
    if (err.code) console.error('Prisma error code:', err.code)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
