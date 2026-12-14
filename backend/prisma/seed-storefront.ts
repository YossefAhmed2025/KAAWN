/**
 * Seeds the database with the catalogue the storefront actually shows.
 *
 * Why this exists
 * ---------------
 * The React app ships a hand-authored catalogue in `frontend/src/data` - 22
 * products, each with the GLB the 3D viewer loads - while `seed.js` planted a
 * completely different set of 24 demo products. Nothing matched: not a slug,
 * not an id. A customer could not place an order for anything they could see,
 * because the thing they were looking at did not exist server-side.
 *
 * Rather than maintain the same catalogue twice, this reads the frontend's
 * TypeScript data files directly (through jiti, which the frontend already
 * depends on) and mirrors them into Postgres. The storefront stays the single
 * source of truth for the catalogue, and `products[i].id` is used verbatim as
 * the primary key, so a product id in the browser is the same string the API
 * and the database know it by. No slug-to-id translation anywhere.
 *
 * Usage
 * -----
 *   node prisma/seed-storefront.js            # mirror + prune what is stale
 *   node prisma/seed-storefront.js --no-prune # mirror only, leave extras
 *
 * It is idempotent: run it as often as you like.
 */

import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import type { Model3DFormat } from '@prisma/client';
import { prisma } from '../src/config/database.js';

/**
 * The slices of the frontend catalogue this script reads.
 *
 * Declared here rather than imported from the frontend: these files are loaded
 * at runtime through jiti, so there is no compile-time link to their types.
 * Keeping the shape explicit means a field renamed on the frontend shows up as
 * a null column here instead of silently disappearing.
 */
interface StorefrontCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  tagline?: string | null;
  image?: string | null;
}

interface StorefrontProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  tagline?: string | null;
  price: number;
  originalPrice?: number | null;
  categoryId: string;
  glbUrl?: string | null;
  badge?: string | null;
  specs?: { label: string; value: string }[];
  hotspots?: { title: string }[];
}

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..');
const frontendSrc = path.join(repoRoot, 'frontend', 'src');

const prune = !process.argv.includes('--no-prune');

/**
 * Stock is not something the storefront data carries, so it is derived from
 * price: a 2.7M pod is not held in the same depth as a 2.5k drone. Deterministic
 * on purpose - re-running the seed must not reshuffle inventory.
 */
function stockFor(price: number): number {
  if (price >= 1_000_000) return 4;
  if (price >= 250_000) return 9;
  if (price >= 50_000) return 26;
  if (price >= 10_000) return 75;
  return 180;
}

function modelFormat(url: string | null | undefined): Model3DFormat | null {
  if (!url) return null;
  const ext = url.split('.').pop()?.toLowerCase();
  const byExt: Record<string, Model3DFormat> = { glb: 'GLB', gltf: 'GLTF', usdz: 'USDZ', fbx: 'FBX', obj: 'OBJ' };
  return ext ? (byExt[ext] ?? null) : null;
}

/** Loads the frontend's .ts data files without a build step. */
async function loadStorefront(): Promise<{ products: StorefrontProduct[]; categories: StorefrontCategory[] }> {
  // pathToFileURL, not the bare path: on Windows an absolute path starts with
  // a drive letter, which `import()` reads as an unknown URL scheme ("c:").
  const { createJiti } = (await import(
    pathToFileURL(path.join(repoRoot, 'frontend', 'node_modules', 'jiti', 'lib', 'jiti.mjs')).href
  )) as { createJiti: (id: string, opts: { interopDefault: boolean }) => {
    import: (id: string) => Promise<unknown>;
  } };
  const jiti = createJiti(path.join(frontendSrc, 'seed-entry.js'), { interopDefault: true });

  const [productModule, categoryModule] = (await Promise.all([
    jiti.import(path.join(frontendSrc, 'data', 'products.ts')),
    jiti.import(path.join(frontendSrc, 'data', 'categories.ts')),
  ])) as [{ products?: StorefrontProduct[] }, { categories?: StorefrontCategory[] }];

  const { products } = productModule;
  const { categories } = categoryModule;

  if (!Array.isArray(products) || !products.length) throw new Error('No products found in the storefront catalogue.');
  if (!Array.isArray(categories) || !categories.length) throw new Error('No categories found in the storefront catalogue.');

  return { products, categories };
}

async function main(): Promise<void> {
  const { products, categories } = await loadStorefront();
  const imageByCategory = new Map(categories.map((c) => [c.id, c.image ?? '']));

  console.log(`Mirroring ${categories.length} categories and ${products.length} products from the storefront.`);

  // --- categories ----------------------------------------------------------
  for (const category of categories) {
    const data = {
      name: category.name,
      slug: category.slug,
      description: category.description ?? category.tagline ?? null,
      image: category.image ?? null,
      isActive: true,
    };
    await prisma.category.upsert({
      where: { id: category.id },
      create: { id: category.id, ...data },
      update: data,
    });
  }

  // --- products ------------------------------------------------------------
  let created = 0;
  let updated = 0;

  for (const product of products) {
    const specifications = Object.fromEntries((product.specs ?? []).map((s) => [s.label, s.value]));
    const features = (product.hotspots ?? []).map((h) => h.title);

    const data = {
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDescription: (product.tagline ?? '').slice(0, 300) || null,
      price: product.price,
      compareAtPrice: product.originalPrice ?? null,
      categoryId: product.categoryId,
      // The catalogue is model-first: the card renders the GLB, and the only
      // still image on file is the one the category is illustrated with.
      mainImage: imageByCategory.get(product.categoryId) ?? '',
      model3DUrl: product.glbUrl ?? null,
      model3DFormat: modelFormat(product.glbUrl),
      specifications,
      features,
      isFeatured: Boolean(product.badge),
      isActive: true,
    };

    const existing = await prisma.product.findUnique({ where: { id: product.id }, select: { id: true } });

    if (existing) {
      // Stock is deliberately left alone on update: it moves as orders are
      // placed, and a re-seed must not quietly restock the shop.
      await prisma.product.update({ where: { id: product.id }, data });
      updated += 1;
    } else {
      await prisma.product.create({ data: { id: product.id, ...data, stock: stockFor(product.price) } });
      created += 1;
    }
  }

  console.log(`  products: ${created} created, ${updated} updated`);

  // --- prune whatever the storefront no longer shows ------------------------
  if (!prune) {
    console.log('Skipping prune (--no-prune).');
    return;
  }

  const keepProductIds = new Set(products.map((p) => p.id));
  const stale = await prisma.product.findMany({
    where: { id: { notIn: [...keepProductIds] } },
    select: { id: true, name: true, _count: { select: { orderItems: true } } },
  });

  let deleted = 0;
  let retired = 0;

  for (const item of stale) {
    if (item._count.orderItems > 0) {
      // An order is a financial record. A product it points at is never
      // deleted out from under it - it is taken off sale instead.
      await prisma.product.update({ where: { id: item.id }, data: { isActive: false } });
      retired += 1;
    } else {
      await prisma.product.delete({ where: { id: item.id } });
      deleted += 1;
    }
  }

  const keepCategoryIds = new Set(categories.map((c) => c.id));
  const staleCategories = await prisma.category.findMany({
    where: { id: { notIn: [...keepCategoryIds] } },
    select: { id: true, name: true, _count: { select: { products: true } } },
  });

  let categoriesDeleted = 0;
  for (const category of staleCategories) {
    if (category._count.products > 0) {
      await prisma.category.update({ where: { id: category.id }, data: { isActive: false } });
    } else {
      await prisma.category.delete({ where: { id: category.id } });
      categoriesDeleted += 1;
    }
  }

  console.log(`  pruned: ${deleted} product(s) removed, ${retired} retired, ${categoriesDeleted} category(ies) removed`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Storefront catalogue is in sync.');
  })
  .catch(async (error: unknown) => {
    console.error('Storefront seed failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  });
