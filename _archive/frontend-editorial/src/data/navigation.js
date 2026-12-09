/**
 * Navigation content and the route map.
 *
 * Route paths live here as builder functions so that when /product/:id and
 * friends are implemented, the links across the app do not need touching -
 * only this file and the router in App.jsx.
 */

export const routes = {
  home: '/',
  product: (id) => `/product/${id}`,
  category: (slug) => `/category/${slug}`,
  cart: '/cart',
  orders: '/orders',
  dashboard: '/dashboard',
};

/**
 * Primary navbar links.
 *
 * `href` values are in-page anchors because every one of these destinations is
 * a section of the homepage today. Give an item a `to` instead and the navbar
 * renders a router Link - that is the migration path when real pages land.
 */
export const navLinks = [
  { id: 'explore', label: 'Explore', href: '#showcase' },
  { id: 'products', label: 'Products', href: '#products' },
  { id: 'categories', label: 'Categories', href: '#categories' },
  { id: 'about', label: 'About', href: '#about' },
];

export const footerColumns = [
  {
    id: 'navigate',
    title: 'Navigate',
    links: [
      { label: 'Explore', href: '#showcase' },
      { label: 'Products', href: '#products' },
      { label: 'Categories', href: '#categories' },
      { label: 'About', href: '#about' },
    ],
  },
  {
    id: 'worlds',
    title: 'Worlds',
    links: [
      { label: 'Robotics', to: routes.category('robotics') },
      { label: 'Clean Energy', to: routes.category('clean-energy') },
      { label: 'Electric Mobility', to: routes.category('electric-mobility') },
      { label: 'Smart Living', to: routes.category('smart-living') },
    ],
  },
  {
    id: 'platform',
    title: 'Platform',
    links: [
      { label: 'Cart', to: routes.cart },
      { label: 'Orders', to: routes.orders },
      { label: 'Dashboard', to: routes.dashboard },
    ],
  },
];
