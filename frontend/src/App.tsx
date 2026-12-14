import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import SplashScreen from './components/common/SplashScreen'
import Home from './pages/Home'
import Categories from './pages/Categories'
import ProductListing from './pages/ProductListing'
import ProductDetails from './pages/ProductDetails'
import NotFound from './pages/NotFound'

/* Auth is its own full-bleed brand page, so it is split out of the main
   bundle with the other routes nobody needs on a first visit. */
const Login = lazy(() => import('./pages/Login'))
const SignUp = lazy(() => import('./pages/SignUp'))

// Heavier routes are code-split so the Three.js bundle only loads when needed.
const Exhibition = lazy(() => import('./pages/Exhibition'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'))
const Dashboard = lazy(() => import('./pages/Dashboard'))

function RouteFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-32 sm:px-6" role="status" aria-label="Loading">
      <div className="skeleton mb-6 h-10 w-64 rounded-2xl" />
      <div className="skeleton h-[50vh] rounded-3xl" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SplashScreen />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="categories" element={<Categories />} />
            <Route path="category/:slug" element={<ProductListing />} />
            <Route path="products" element={<ProductListing />} />
            <Route path="product/:slug" element={<ProductDetails />} />
            <Route path="exhibition" element={<Exhibition />} />
            <Route path="exhibition/:slug" element={<Exhibition />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order-success/:orderId" element={<OrderSuccess />} />
            <Route path="dashboard/*" element={<Dashboard />} />
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<SignUp />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
