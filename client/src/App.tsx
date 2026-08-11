import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { ShoppingBag, Zap, ShieldCheck, Truck, Headphones, Search, Heart, ArrowRight, Sparkles, Star, ChevronRight, Flame } from 'lucide-react';
import { api } from './services/api';
import { catalogService } from './services/catalog.service';
import { Product, Category, Role } from './types';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { ProductCard } from './components/catalog/ProductCard';
import { CategoryBar } from './components/catalog/CategoryBar';
import { ProductListPage } from './pages/ProductListPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { WishlistPage } from './pages/WishlistPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { InvoicePage } from './pages/InvoicePage';
import { SellerDashboardPage } from './pages/seller/SellerDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthModal } from './components/auth/AuthModal';
import { SEO } from './components/seo/SEO';

function HomePage() {
  const [health, setHealth] = useState<{ success: boolean; services?: any } | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api.get('/health')
      .then((res) => setHealth(res.data))
      .catch(() => setHealth({ success: false }));

    catalogService.getFeaturedProducts(4).then((res) => {
      if (res.success) setFeaturedProducts(res.data);
    });

    catalogService.getTrendingProducts(4).then((res) => {
      if (res.success) setTrendingProducts(res.data);
    });

    catalogService.getCategories().then((res) => {
      if (res.success) setCategories(res.data);
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SEO
        title="ApexMart — Next-Gen Production E-Commerce Platform"
        description="Shop flagship electronics, fashion, and home goods with same-day express delivery, genuine warranties, and verified checkout."
      />
      <Navbar />

      {/* Category Pills Bar */}
      <CategoryBar categories={categories} />

      <main className="flex-1 space-y-16 pb-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-10 pb-16 bg-gradient-to-b from-slate-100/70 via-slate-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-200/80 text-primary-700 text-xs font-bold tracking-wide uppercase">
                  <Zap className="w-4 h-4 text-amber-500" /> Next-Gen Production Commerce
                </div>
                <h1 className="text-4xl sm:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
                  Everything You Love. <br />
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600">
                    Delivered In Lightning Speed.
                  </span>
                </h1>
                <p className="text-base sm:text-lg text-slate-600 font-medium max-w-xl">
                  Explore flagship tech, trendsetting fashion, and premium home goods with full end-to-end order tracking, instant verified checkout, and role-based portals.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to="/products"
                    className="btn-primary text-sm sm:text-base px-8 py-3.5 shadow-lg shadow-primary-600/30 flex items-center gap-2"
                  >
                    Start Shopping Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => setIsAuthOpen(true)}
                    className="btn-secondary text-sm sm:text-base px-6 py-3.5 flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    Demo 1-Click Login
                  </button>
                </div>

                {/* System Status Pill */}
                <div className="pt-4 flex items-center gap-3 text-xs text-slate-500 font-medium">
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${health?.success ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                    <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${health?.success ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                  </span>
                  <span>
                    Backend API Status: <strong className="text-slate-800">{health?.success ? 'Operational (Healthy)' : 'Connecting to API...'}</strong>
                  </span>
                  <span className="text-slate-300">|</span>
                  <a href="http://localhost:5000/api/docs" target="_blank" rel="noreferrer" className="text-primary-600 hover:underline">
                    OpenAPI Docs ↗
                  </a>
                </div>
              </div>

              {/* Showcase Card Preview */}
              <div className="lg:col-span-5">
                <div className="glass-card rounded-3xl p-6 shadow-premium border border-white/60 space-y-5 relative">
                  <div className="absolute -top-3 -right-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs px-3 py-1 rounded-full shadow-lg">
                    Phase 10 Portals Active
                  </div>

                  <div className="h-64 rounded-2xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-center text-white p-8 text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary-500/20 via-transparent to-transparent"></div>
                    <ShoppingBag className="w-16 h-16 text-primary-400 mb-4 animate-float" />
                    <h3 className="text-xl font-bold text-white mb-1">Seller & Admin Portals</h3>
                    <p className="text-xs text-slate-300">Recharts Analytics • Role Promotion • Inventory Builder</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[11px] font-bold text-slate-400 uppercase">Seller Hub</span>
                      <p className="text-sm font-bold text-slate-800">Order Fulfillment</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[11px] font-bold text-slate-400 uppercase">Admin Panel</span>
                      <p className="text-sm font-bold text-slate-800">Sales Telemetry</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Flagship Products Section */}
        {featuredProducts.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 text-primary-600 text-xs font-bold uppercase tracking-wider">
                  <Flame className="w-4 h-4 text-amber-500" /> Curated Flagships
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Featured Products
                </h2>
              </div>
              <Link
                to="/products"
                className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 group"
              >
                <span>View All Products</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Trending & Best Sellers Section */}
        {trendingProducts.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-emerald-500" /> Customer Favorites
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Trending Top Sellers
                </h2>
              </div>
              <Link
                to="/products"
                className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 group"
              >
                <span>Browse All</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Value Highlights */}
        <section className="py-10 bg-white border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center text-primary-600 flex-shrink-0">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Lightning Express</h4>
                  <p className="text-xs text-slate-500">Same-day delivery in metro cities</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">100% Genuine</h4>
                  <p className="text-xs text-slate-500">Verified seller authentication</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 flex-shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Secure Payments</h4>
                  <p className="text-xs text-slate-500">Stripe & Razorpay integrated</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 flex-shrink-0">
                  <Headphones className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">24/7 Dedicated Care</h4>
                  <p className="text-xs text-slate-500">Live order support anytime</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Cart Drawer Component */}
      <CartDrawer />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-confirmation"
          element={
            <ProtectedRoute>
              <OrderConfirmationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:orderNumber"
          element={
            <ProtectedRoute>
              <OrderTrackingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:orderNumber/invoice"
          element={
            <ProtectedRoute>
              <InvoicePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller"
          element={
            <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
              <SellerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <WishlistPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <CartDrawer />
    </BrowserRouter>
  );
}
