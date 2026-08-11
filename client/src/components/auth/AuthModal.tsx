import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User as UserIcon, Store, Phone, ArrowRight, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/authStore';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'register';
}

export function AuthModal({ isOpen, onClose, defaultTab = 'login' }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>(defaultTab);
  const [role, setRole] = useState<'CUSTOMER' | 'SELLER'>('CUSTOMER');
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [storeName, setStoreName] = useState('');

  const { setAuth } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.login({ email, password });
      if (res.success && res.data) {
        setAuth(res.data.user, res.data.accessToken);
        toast.success(`Welcome back, ${res.data.user.name}!`);
        onClose();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error('Please fill in required fields');
      return;
    }
    if (role === 'SELLER' && !storeName) {
      toast.error('Store name is required for seller registration');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.register({
        name,
        email,
        password,
        phoneNumber: phoneNumber || undefined,
        role,
        storeName: role === 'SELLER' ? storeName : undefined,
      });

      if (res.success && res.data) {
        setAuth(res.data.user, res.data.accessToken);
        toast.success(`Account created! Welcome to ApexMart, ${res.data.user.name}`);
        onClose();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const quickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setTab('login');
    toast.success('Demo credentials loaded!');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-primary-900 via-primary-800 to-indigo-900 p-6 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black uppercase tracking-wider">
                ApexMart Auth
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tight">
              {tab === 'login' ? 'Welcome Back to ApexMart' : 'Join ApexMart Platform'}
            </h2>
            <p className="text-xs text-primary-200 mt-1">
              {tab === 'login'
                ? 'Sign in to access your orders, wishlist, and recommendations'
                : 'Create an account as a buyer or start selling today'}
            </p>

            {/* Tab switchers */}
            <div className="flex bg-white/10 p-1 rounded-xl mt-5">
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  tab === 'login' ? 'bg-white text-primary-900 shadow-sm' : 'text-white/80 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setTab('register')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  tab === 'register' ? 'bg-white text-primary-900 shadow-sm' : 'text-white/80 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto space-y-6">
            {/* Quick Demo Login Pill Bar */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5 text-primary-700">
                  <Sparkles className="w-4 h-4 text-amber-500" /> One-Click Demo Logins
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Auto-fill credentials</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => quickFill('customer@shop.com', 'Customer@123456')}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 hover:border-primary-500 rounded-xl text-[11px] font-bold text-slate-700 hover:text-primary-600 transition-all text-center shadow-xs"
                >
                  🛍️ Customer
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('seller@shop.com', 'Seller@123456')}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 hover:border-primary-500 rounded-xl text-[11px] font-bold text-slate-700 hover:text-primary-600 transition-all text-center shadow-xs"
                >
                  ⚡ Tech Seller
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('fashion_seller@shop.com', 'Seller@123456')}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 hover:border-primary-500 rounded-xl text-[11px] font-bold text-slate-700 hover:text-primary-600 transition-all text-center shadow-xs"
                >
                  👗 Style Seller
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('admin@shop.com', 'Admin@123456')}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 hover:border-purple-500 rounded-xl text-[11px] font-bold text-purple-700 hover:text-purple-900 transition-all text-center shadow-xs"
                >
                  👑 Admin
                </button>
              </div>
            </div>

            {/* Login Form */}
            {tab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. customer@shop.com"
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    />
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => toast('Password reset link sent to demo account inbox', { icon: '📧' })}
                      className="text-xs font-semibold text-primary-600 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    />
                    <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary py-3 text-sm font-bold flex items-center justify-center gap-2 mt-2"
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Registration Form */}
            {tab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                {/* Role Switcher */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    I want to register as
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('CUSTOMER')}
                      className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-left ${
                        role === 'CUSTOMER'
                          ? 'border-primary-600 bg-primary-50/60 text-primary-900 font-bold ring-2 ring-primary-500/20'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <UserIcon className="w-5 h-5 text-primary-600 flex-shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Buyer / Customer</div>
                        <div className="text-[10px] text-slate-500 font-normal">Shop flagship products</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('SELLER')}
                      className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-left ${
                        role === 'SELLER'
                          ? 'border-amber-600 bg-amber-50/60 text-amber-900 font-bold ring-2 ring-amber-500/20'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <Store className="w-5 h-5 text-amber-600 flex-shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Merchant / Seller</div>
                        <div className="text-[10px] text-slate-500 font-normal">Sell & manage orders</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vaibhav Yadav"
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    />
                    <UserIcon className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                  </div>
                </div>

                {role === 'SELLER' && (
                  <div>
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">
                      Store Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="e.g. Apex Tech Essentials"
                        className="w-full pl-11 pr-4 py-2.5 bg-amber-50/30 border border-amber-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all"
                      />
                      <Store className="w-5 h-5 text-amber-500 absolute left-3.5 top-3" />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. you@domain.com"
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    />
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 chars"
                        className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                      />
                      <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Phone Number (Optional)
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+91 9876543210"
                        className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                      />
                      <Phone className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3 text-sm font-bold flex items-center justify-center gap-2 mt-2 rounded-xl text-white shadow-md transition-all ${
                    role === 'SELLER'
                      ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20'
                      : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/20'
                  }`}
                >
                  {isLoading ? 'Creating Account...' : role === 'SELLER' ? 'Register as Seller' : 'Create Customer Account'}
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
