import { Hero } from '@/components/hero/Hero.jsx';
import { CategoriesSection } from '@/components/categories/CategoriesSection.jsx';
import { FeaturedProducts } from '@/components/products/FeaturedProducts.jsx';
import { ProductShowcase } from '@/components/products/ProductShowcase.jsx';
import { EcosystemSection } from '@/components/ecosystem/EcosystemSection.jsx';
import { FutureSection } from '@/components/future/FutureSection.jsx';
import { CTASection } from '@/components/cta/CTASection.jsx';

/**
 * The homepage.
 *
 * This file is the narrative and nothing else - no markup, no styling, no
 * content. The story the page tells reads straight down the list:
 *
 *   ENTER KAWN              Hero
 *   EXPLORE THE FUTURE  ->  CategoriesSection
 *   MEET THE PRODUCTS   ->  FeaturedProducts + ProductShowcase
 *   SEE HOW THEY CONNECT -> EcosystemSection
 *   ENTER THE FUTURE    ->  FutureSection + CTASection
 *
 * Reordering the page means reordering these lines. Every section owns its own
 * background, spacing and motion, so none of them depend on their neighbours.
 */
export default function Home() {
  return (
    <main id="main">
      <Hero />
      <CategoriesSection />
      <FeaturedProducts />
      <ProductShowcase />
      <EcosystemSection />
      <FutureSection />
      <CTASection />
    </main>
  );
}
