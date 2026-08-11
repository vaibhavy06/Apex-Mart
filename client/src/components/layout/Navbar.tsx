import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  Heart,
  User as UserIcon,
  LogOut,
  Package,
  Store,
  ShieldCheck,
  ChevronDown,
  Menu,
  X,
  Sparkles,
  MapPin,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { AuthModal } from '../auth/AuthModal';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import toast from 'react-hot-toast';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { getTotalItemCount, setIsOpen: setCartOpen } = useCartStore();
  const { items: wishlistItems, fetchWishlist } = useWishlistStore();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    fetchWishlist();
  }, [isAuthenticated, fetchWishlist]);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <>
      {/* Top Banner Announcement */}
      <div className="bg-gradient-to-r from-primary-950 via-primary-900 to-indigo-950 text-white text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-2 border-b border-primary-800/40">
        <span className="bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider shadow-xs">
          Exclusive Deal
        </span>
        <span className="truncate">
          Get 15% instant discount with coupon <strong className="text-amber-300 font-mono">APEXFIRST</strong> + Free express delivery over ₹499
        </span>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary-600 to-primary-400 flex items-center justify-center text-white shadow-lg shadow-primary-500/25 group-hover:scale-105 transition-transform duration-200">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-slate-900 flex items-center">
                Apex<span className="text-primary-600">Mart</span>
              </span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-400">
                Enterprise Store
              </span>
            </div>
          </Link>

          {/* Search Bar (Desktop) */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl relative">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands, smartphones, audio, sneakers..."
                className="w-full pl-12 pr-28 py-3 bg-slate-100/90 border border-slate-200/90 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all shadow-inner"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
              <button
                type="submit"
                className="absolute right-2 top-2 px-4 py-1.5 bg-primary-600 text-white rounded-xl text-xs font-bold hover:bg-primary-700 active:scale-95 transition-all shadow-sm"
              >
                Search
              </button>
            </div>
          </form>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* User Account / Auth Dropdown */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-200/70"
                >
                  <img
                    src={user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0e8ce7&color=fff`}
                    alt={user.name}
                    className="w-7 h-7 rounded-xl object-cover"
                  />
                  <div className="text-left hidden lg:block">
                    <span className="block text-xs font-bold text-slate-800 truncate max-w-[100px]">
                      {user.name}
                    </span>
                    <span className="block text-[10px] font-semibold text-primary-600 uppercase">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-primary-50 text-primary-700 text-[10px] font-bold rounded-md">
                        Role: {user.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/orders"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Package className="w-4 h-4 text-slate-500" />
                        My Orders & Tracking
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <UserIcon className="w-4 h-4 text-slate-500" />
                        Account Settings & Addresses
                      </Link>

                      {/* Seller Link */}
                      {user.role === 'SELLER' && (
                        <Link
                          to="/seller"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-xs font-bold text-amber-700 bg-amber-50/60 hover:bg-amber-100/60"
                        >
                          <Store className="w-4 h-4 text-amber-600" />
                          Seller Merchant Portal
                        </Link>
                      )}

                      {/* Admin Link */}
                      {user.role === 'ADMIN' && (
                        <Link
                          to="/admin"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-xs font-bold text-purple-700 bg-purple-50/60 hover:bg-purple-100/60"
                        >
                          <ShieldCheck className="w-4 h-4 text-purple-600" />
                          Apex Admin Control Panel
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 transition-colors text-xs font-bold text-slate-800"
              >
                <UserIcon className="w-4 h-4 text-slate-600" />
                <span>Sign In</span>
              </button>
            )}

            {/* Notifications Bell Dropdown */}
            <NotificationDropdown />

            {/* Wishlist Button */}
            <Link
              to="/wishlist"
              className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors relative"
              title="My Wishlist"
            >
              <Heart className="w-5 h-5 text-slate-600" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white font-black text-[10px] rounded-full flex items-center justify-center shadow-sm">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <button
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-primary-600/25 active:scale-95 transition-all"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-white/25 text-white text-[11px] font-black px-2 py-0.5 rounded-full">
                {getTotalItemCount()}
              </span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search and Links dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden px-4 pb-4 border-t border-slate-100 bg-white space-y-3">
            <form onSubmit={handleSearch} className="pt-3">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-20 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 px-3 py-1 bg-primary-600 text-white rounded-lg text-xs font-bold"
                >
                  Search
                </button>
              </div>
            </form>

            <div className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <Link to="/products" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-3 rounded-lg hover:bg-slate-50">
                Explore All Products
              </Link>
              <Link to="/products?category=electronics" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-3 rounded-lg hover:bg-slate-50">
                Electronics & Gadgets
              </Link>
              <Link to="/products?category=fashion" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-3 rounded-lg hover:bg-slate-50">
                Fashion & Footwear
              </Link>
              <Link to="/products?category=home-kitchen" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-3 rounded-lg hover:bg-slate-50">
                Home & Kitchen
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Auth Modal Component */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}
