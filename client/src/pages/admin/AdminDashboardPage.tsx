import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Users,
  ShoppingBag,
  Package,
  AlertTriangle,
  Tag,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  adminService,
  AdminMetrics,
  SalesAnalyticsPoint,
  PlatformUser,
} from '../../services/admin.service';
import { Role } from '../../types';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import toast from 'react-hot-toast';

export function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [analytics, setAnalytics] = useState<SalesAnalyticsPoint[]>([]);
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'ANALYTICS' | 'USERS' | 'COUPONS'>('ANALYTICS');
  const [isLoading, setIsLoading] = useState(true);

  // Coupon Creation Modal
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('');
  const [minOrderValue, setMinOrderValue] = useState('');
  const [validDays, setValidDays] = useState('30');
  const [isCreatingCoupon, setIsCreatingCoupon] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [mRes, aRes, uRes, cRes] = await Promise.all([
        adminService.getMetrics(),
        adminService.getSalesAnalytics(7),
        adminService.getAllUsers(),
        adminService.getAllCoupons(),
      ]);

      if (mRes.success) setMetrics(mRes.data);
      if (aRes.success) setAnalytics(aRes.data);
      if (uRes.success) setUsers(uRes.data);
      if (cRes.success) setCoupons(cRes.data);
    } catch {
      toast.error('Failed to load admin telemetry');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    try {
      await adminService.updateUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      toast.success(`User role updated to ${newRole}`);
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode || !discountValue) return;

    setIsCreatingCoupon(true);
    try {
      const validUntil = new Date(
        Date.now() + parseInt(validDays, 10) * 24 * 60 * 60 * 1000
      ).toISOString();

      const res = await adminService.createCoupon({
        code: couponCode,
        description: description || `${discountValue}% off promo`,
        discountType,
        discountValue: parseFloat(discountValue),
        minOrderValue: minOrderValue ? parseFloat(minOrderValue) : undefined,
        validUntil,
      });

      if (res.success && res.data) {
        toast.success(`Coupon "${couponCode.toUpperCase()}" created!`);
        setCoupons((prev) => [res.data, ...prev]);
        setIsCouponModalOpen(false);
        setCouponCode('');
        setDescription('');
        setDiscountValue('');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create coupon');
    } finally {
      setIsCreatingCoupon(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-400">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black">Apex Platform Control Panel</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-400 text-slate-950 text-[10px] font-black uppercase">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Real-time platform telemetry, user management, and discount engines
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsCouponModalOpen(true)}
            className="btn-primary bg-purple-500 hover:bg-purple-400 text-white py-3 px-6 text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-500/25"
          >
            <Plus className="w-4 h-4" />
            <span>Create Discount Coupon</span>
          </button>
        </div>

        {/* 5 Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Gross Platform Revenue</span>
            <p className="text-xl font-black text-slate-900">
              ₹{(metrics?.totalRevenue || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +18.4% this week
            </span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Total Orders</span>
            <p className="text-xl font-black text-slate-900">{metrics?.totalOrders || 0}</p>
            <span className="text-[10px] text-slate-400">All payment channels</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Active Customers</span>
            <p className="text-xl font-black text-slate-900">{metrics?.totalCustomers || 0}</p>
            <span className="text-[10px] text-slate-400">Registered users</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Active Products</span>
            <p className="text-xl font-black text-slate-900">{metrics?.totalProducts || 0}</p>
            <span className="text-[10px] text-slate-400">Live catalog SKUs</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Low Stock Alerts</span>
            <p className="text-xl font-black text-amber-600">{metrics?.lowStockCount || 0}</p>
            <span className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5">
              <AlertTriangle className="w-3 h-3" /> &lt; 10 units left
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('ANALYTICS')}
            className={`pb-3 px-4 text-xs font-black border-b-2 transition-all ${
              activeTab === 'ANALYTICS'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Sales & Revenue Analytics
          </button>
          <button
            onClick={() => setActiveTab('USERS')}
            className={`pb-3 px-4 text-xs font-black border-b-2 transition-all ${
              activeTab === 'USERS'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            User Management ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('COUPONS')}
            className={`pb-3 px-4 text-xs font-black border-b-2 transition-all ${
              activeTab === 'COUPONS'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Platform Coupons ({coupons.length})
          </button>
        </div>

        {/* Tab 1: Recharts Visualizations */}
        {activeTab === 'ANALYTICS' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Revenue Area Chart */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-black text-slate-900">7-Day Gross Revenue Trend (₹)</h3>
                <p className="text-xs text-slate-500">Daily revenue across all merchant transactions</p>
              </div>

              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#0284c7"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Orders Bar Chart */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-black text-slate-900">Daily Order Volume</h3>
                <p className="text-xs text-slate-500">Number of confirmed orders placed</p>
              </div>

              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Users Management Table */}
        {activeTab === 'USERS' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">User Details</th>
                    <th className="p-4">Current Role</th>
                    <th className="p-4">Store Info</th>
                    <th className="p-4">Activity</th>
                    <th className="p-4 text-right">Role Promotion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=0e8ce7&color=fff`}
                            alt=""
                            className="w-9 h-9 rounded-xl object-cover"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block">{u.name}</span>
                            <span className="text-[11px] text-slate-400">{u.email}</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            u.role === 'ADMIN'
                              ? 'bg-purple-100 text-purple-800'
                              : u.role === 'SELLER'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="p-4">
                        {u.sellerProfile ? (
                          <span className="font-bold text-slate-800">{u.sellerProfile.storeName}</span>
                        ) : (
                          <span className="text-slate-400">Regular Buyer</span>
                        )}
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-slate-700">{u._count.orders} Orders</span>
                      </td>

                      <td className="p-4 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-primary-500"
                        >
                          <option value="CUSTOMER">CUSTOMER</option>
                          <option value="SELLER">SELLER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Coupons Table */}
        {activeTab === 'COUPONS' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Code & Description</th>
                    <th className="p-4">Discount</th>
                    <th className="p-4">Min. Order Value</th>
                    <th className="p-4">Valid Until</th>
                    <th className="p-4">Redemptions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {coupons.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4 text-primary-600" />
                          <span className="font-mono font-black text-sm text-slate-900">{c.code}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{c.description}</p>
                      </td>

                      <td className="p-4 font-bold text-emerald-700">
                        {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% OFF` : `₹${c.discountValue} FLAT`}
                      </td>

                      <td className="p-4 font-semibold text-slate-800">
                        ₹{c.minOrderValue || 0}
                      </td>

                      <td className="p-4 text-slate-600 font-medium">
                        {new Date(c.validUntil).toLocaleDateString()}
                      </td>

                      <td className="p-4 font-black text-slate-900">
                        {c.usageCount} Times
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Create Coupon Modal */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900">Create Promotional Coupon</h3>
              <button onClick={() => setIsCouponModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. FESTIVE25"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="25% discount for festive celebration"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value="PERCENTAGE">PERCENTAGE (%)</option>
                    <option value="FIXED">FIXED AMOUNT (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Value *</label>
                  <input
                    type="number"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder="25"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={minOrderValue}
                    onChange={(e) => setMinOrderValue(e.target.value)}
                    placeholder="999"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Valid Days</label>
                  <input
                    type="number"
                    value={validDays}
                    onChange={(e) => setValidDays(e.target.value)}
                    placeholder="30"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCouponModalOpen(false)}
                  className="btn-secondary py-2.5 px-4 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingCoupon}
                  className="btn-primary py-2.5 px-6 text-xs font-bold"
                >
                  {isCreatingCoupon ? 'Creating...' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
