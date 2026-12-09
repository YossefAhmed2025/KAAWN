import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Navbar } from '@/components/navbar/Navbar.jsx';
import { Footer } from '@/components/footer/Footer.jsx';
import Home from '@/pages/Home.jsx';

/**
 * Lazily loaded, because the catch-all is not part of the first paint. The
 * homepage is what the visitor came for; everything else can arrive on demand.
 */
const NotFound = lazy(() => import('@/pages/NotFound.jsx'));

/**
 * App shell.
 *
 * The router is already in place so that /product/:id, /category/:slug, /cart,
 * /orders and /dashboard become a single <Route> line each when they are built.
 * Until then they fall through to NotFound, which resolves the id against the
 * data and tells the visitor what it found.
 *
 * `MotionConfig reducedMotion="user"` is the global accessibility guarantee: it
 * makes Framer Motion skip transform and layout animations for anyone with the
 * OS-level reduced-motion preference set, across every component at once,
 * rather than relying on each one to remember.
 */
export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <Navbar />

        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />

            {/*
              Reserved. Replace each element as the page is built:
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/category/:slug" element={<CategoryListing />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/dashboard" element={<Dashboard />} />
            */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>

        <Footer />
      </MotionConfig>
    </BrowserRouter>
  );
}
