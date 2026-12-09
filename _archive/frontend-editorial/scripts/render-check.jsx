/**
 * Render verification. Run with: npm run verify
 *
 * Renders the full component tree through react-dom/server so every component
 * actually executes in Node. This catches bad imports, undefined data access
 * and broken props, which a bundler build alone will not.
 */

import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Navbar } from '@/components/navbar/Navbar.jsx';
import { Footer } from '@/components/footer/Footer.jsx';
import Home from '@/pages/Home.jsx';
import NotFound from '@/pages/NotFound.jsx';

function render(label, node) {
  try {
    const html = renderToString(node);
    console.log(`PASS  ${label} (${html.length} chars)`);
    return html;
  } catch (error) {
    console.log(`FAIL  ${label}: ${error.message}`);
    console.log(error.stack?.split('\n').slice(1, 5).join('\n'));
    process.exitCode = 1;
    return '';
  }
}

const shell = (children, path = '/') => (
  <MemoryRouter initialEntries={[path]}>
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
  </MemoryRouter>
);

console.log('--- rendering ---');
const home = render('Navbar + Home + Footer', shell(
  <>
    <Navbar />
    <Home />
    <Footer />
  </>,
));
const missing = render('NotFound (unknown path)', shell(<NotFound />, '/nope'));
const product = render('NotFound (/product/k-01)', shell(<NotFound />, '/product/k-01'));
const category = render('NotFound (/category/robotics)', shell(<NotFound />, '/category/robotics'));

console.log('\n--- content assertions ---');
const checks = [
  ['hero headline', home.includes('is already here')],
  ['hero lead', home.includes('Discover intelligent machines')],
  ['hero CTA', home.includes('Explore the future')],
  ['categories heading', home.includes('the future.')],
  ['all 4 category titles', ['ROBOTICS', 'CLEAN ENERGY', 'ELECTRIC MOBILITY', 'SMART LIVING']
    .every((t) => home.includes(t))],
  ['featured heading', home.includes('Featured')],
  ['all 4 featured products', ['K-01', 'SOL-01', 'EON-X', 'HOME-01']
    .every((n) => home.includes(n))],
  ['non-featured excluded from grid', !home.includes('Autonomous Logistics Rover')],
  ['showcase headline', home.includes('in motion.')],
  ['showcase tech labels', ['AI CORE', '360° VISION', 'AUTONOMOUS SYSTEM', '48H BATTERY']
    .every((l) => home.includes(l))],
  ['ecosystem nodes', ['ROBOT', 'SMART HOME', 'SOLAR ENERGY', 'ELECTRIC MOBILITY']
    .every((n) => home.includes(n))],
  ['future headline', home.includes('is already taking shape.')],
  ['future CTA', home.includes('Explore KAWN')],
  ['cta band', home.includes('Enter the future')],
  ['footer copyright', home.includes('© 2026 KAWN')],
  ['product links point at /product/:id', home.includes('/product/k-01')],
  ['category links point at /category/:slug', home.includes('/category/robotics')],
  ['no price placeholder leaked', !home.includes('NaN') && !home.includes('undefined')],
  ['prices formatted', home.includes('$18,500')],
  ['svg artwork present', (home.match(/<svg/g) ?? []).length > 10],
  ['404 resolves product', product.includes('Route reserved') && product.includes('K-01')],
  ['404 resolves category', category.includes('Route reserved') && category.includes('Robotics')],
  ['404 unknown is a real 404', missing.includes('Error 404')],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(`${ok ? 'PASS ' : 'FAIL '} ${label}`);
  if (!ok) failed += 1;
}

console.log(`\n${checks.length - failed}/${checks.length} assertions passed`);
if (failed) process.exitCode = 1;
