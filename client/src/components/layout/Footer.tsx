import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Truck, RotateCcw, Headphones, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      {/* Top Value Propositions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-slate-800/80">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-primary-400 flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-xs">Free Lightning Shipping</p>
              <p className="text-[11px] text-slate-400">On all orders over ₹499</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-xs">100% Genuine Guarantee</p>
              <p className="text-[11px] text-slate-400">Verified seller catalog</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-amber-400 flex-shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-xs">Hassle-Free Returns</p>
              <p className="text-[11px] text-slate-400">7-day replacement policy</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-purple-400 flex-shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-xs">24x7 Priority Support</p>
              <p className="text-[11px] text-slate-400">Live assistance whenever needed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 space-y-3">
            <Link to="/" className="flex items-center gap-2.5 text-white group">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-xl font-black tracking-tight">
                Apex<span className="text-primary-400">Mart</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              ApexMart is a high-performance, production-grade e-commerce application powered by React, Express, PostgreSQL Prisma, Redis, and Socket.io.
            </p>
            <div className="pt-2 text-[11px] text-slate-500">
              API Documentation: <a href="http://localhost:5000/api/docs" target="_blank" rel="noreferrer" className="text-primary-400 hover:underline">/api/docs (OpenAPI 3.0)</a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Shop Categories</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/products?category=smartphones" className="hover:text-white transition-colors">Smartphones</Link></li>
              <li><Link to="/products?category=laptops" className="hover:text-white transition-colors">Laptops & Desktops</Link></li>
              <li><Link to="/products?category=audio" className="hover:text-white transition-colors">Audio & Sound</Link></li>
              <li><Link to="/products?category=fashion" className="hover:text-white transition-colors">Fashion & Apparel</Link></li>
              <li><Link to="/products?category=home-kitchen" className="hover:text-white transition-colors">Home & Kitchen</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Customer Care</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/orders" className="hover:text-white transition-colors">Track Orders</Link></li>
              <li><Link to="/profile" className="hover:text-white transition-colors">Saved Addresses</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">Returns & Refunds</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Portals</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/seller" className="hover:text-white transition-colors">Seller Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Dashboard</Link></li>
              <li><a href="http://localhost:5000/api/health" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">API System Health</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} ApexMart Inc. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>for Full-Stack Production Engineering</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
