import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import HomePage from '@/pages/HomePage';

/**
 * App shell and routing.
 *
 * Every route except the homepage is lazy: the 3D house is what the visitor
 * came for, and the checkout or admin bundles have no business in that first
 * download.
 */
const DepartmentPage = lazy(() => import('@/pages/DepartmentPage'));
const ProductPage = lazy(() => import('@/pages/ProductPage'));
const ComparePage = lazy(() => import('@/pages/ComparePage'));
const HelpMeChoosePage = lazy(() => import('@/pages/HelpMeChoosePage'));
const CartPage = lazy(() => import('@/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'));
const OrdersPage = lazy(() => import('@/pages/OrdersPage'));
const AdminPage = lazy(() => import('@/pages/AdminPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export default function App() {
  const { t } = useTranslation();

  return (
    <BrowserRouter>
      <a className="sr-only-focusable" href="#main">
        {t('nav.skipToContent')}
      </a>

      <Header />

      <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/d/:slug" element={<DepartmentPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/help-me-choose" element={<HelpMeChoosePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrdersPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      <Footer />
    </BrowserRouter>
  );
}
