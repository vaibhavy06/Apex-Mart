import React, { useState, useEffect } from 'react';
import {
  Store,
  DollarSign,
  Package,
  ShoppingBag,
  Plus,
  Trash2,
  Edit,
  CheckCircle2,
  Truck,
  TrendingUp,
  Sparkles,
  X,
} from 'lucide-react';
import { sellerService, SellerDashboardData } from '../../services/seller.service';
import { catalogService } from '../../services/catalog.service';
import { Product, Order, Category } from '../../types';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import toast from 'react-hot-toast';

export function SellerDashboardPage() {
  const [dashboard, setDashboard] = useState<SellerDashboardData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<'PRODUCTS' | 'ORDERS'>('PRODUCTS');
  const [isLoading, setIsLoading] = useState(true);

  // New Product Modal State
  const [isNewProductOpen, setIsNewProductOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [sku, setSku] = useState('');
  const [variantTitle, setVariantTitle] = useState('Default Edition');
  const [stock, setStock] = useState('50');

  useEffect(() => {
    loadData();
    catalogService.getCategories().then((res) => {
      if (res.success && res.data) setCategories(res.data);
    });
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [dashRes, prodRes, ordRes] = await Promise.all([
        sellerService.getDashboard(),
        sellerService.getProducts(),
        sellerService.getOrders(),
      ]);

      if (dashRes.success) setDashboard(dashRes.data);
      if (prodRes.success) setProducts(prodRes.data);
      if (ordRes.success) setOrders(ordRes.data);
    } catch {
      toast.error('Failed to load seller dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !categoryId || !imageUrl) {
      toast.error('Please fill all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await sellerService.createProduct({
        title,
        brand,
        price: parseFloat(price),
        discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
        categoryId,
        description,
        images: [{ url: imageUrl, isPrimary: true }],
        variants: [
          {
            sku: sku || `SKU-${Date.now().toString().slice(-6)}`,
            title: variantTitle,
            price: parseFloat(price),
            discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
            stock: parseInt(stock, 10) || 50,
            attributes: { Standard: 'Default' },
          },
        ],
      });

      if (res.success && res.data) {
        toast.success('🎉 Product published to marketplace successfully!');
        setProducts((prev) => [res.data, ...prev]);
        setIsNewProductOpen(false);

        // Reset form
        setTitle('');
        setBrand('');
        setPrice('');
        setDiscountPrice('');
        setImageUrl('');
        setDescription('');
        setSku('');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to archive this product?')) return;
    try {
      await sellerService.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success('Product archived');
    } catch {
      toast.error('Failed to archive product');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: string) => {
    try {
      await sellerService.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: nextStatus as any } : ord))
      );
      toast.success(`Order status updated to ${nextStatus}!`);
    } catch {
      toast.error('Failed to update order status');
    }
  };

  if (isLoading && !dashboard) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Seller Banner Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
          <div className="flex items-center gap-4 z-10">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 font-bold">
              <Store className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black">{dashboard?.profile.storeName || 'Seller Store'}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase">
                  Verified Merchant
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {dashboard?.profile.storeDescription || 'Official ApexMart Merchant Partner'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsNewProductOpen(true)}
            className="btn-primary bg-amber-400 hover:bg-amber-300 text-slate-950 py-3 px-6 text-xs font-black flex items-center gap-2 shadow-lg shadow-amber-400/20 z-10"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Product</span>
          </button>
        </div>

        {/* 4 Performance Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase">Gross Sales</span>
              <p className="text-xl font-black text-slate-900">
                ₹{(dashboard?.metrics.totalSales || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase">Store Orders</span>
              <p className="text-xl font-black text-slate-900">{dashboard?.metrics.totalOrders || 0}</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase">Active Catalog</span>
              <p className="text-xl font-black text-slate-900">{products.length} Products</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase">Store Rating</span>
              <p className="text-xl font-black text-slate-900">
                {(dashboard?.metrics.storeRating || 4.9).toFixed(1)} ★
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('PRODUCTS')}
            className={`pb-3 px-4 text-xs font-black border-b-2 transition-all ${
              activeTab === 'PRODUCTS'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            My Product Inventory ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('ORDERS')}
            className={`pb-3 px-4 text-xs font-black border-b-2 transition-all ${
              activeTab === 'ORDERS'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Fulfillment Orders ({orders.length})
          </button>
        </div>

        {/* Tab Content: Products Table */}
        {activeTab === 'PRODUCTS' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Product Details</th>
                    <th className="p-4">Brand & Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock Levels</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => {
                    const totalStock = prod.variants?.reduce((sum, v) => sum + v.stock, 0) || 50;

                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.images?.[0]?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100'}
                              alt=""
                              className="w-12 h-12 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                            />
                            <div>
                              <span className="font-bold text-slate-900 line-clamp-1 block">{prod.title}</span>
                              <span className="text-[11px] text-slate-400 font-mono">Slug: {prod.slug}</span>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className="font-bold text-slate-800 block">{prod.brand}</span>
                          <span className="text-[11px] text-slate-400">{prod.category?.name || 'General'}</span>
                        </td>

                        <td className="p-4">
                          <span className="font-black text-slate-900 block">₹{prod.price.toLocaleString('en-IN')}</span>
                          {prod.discountPrice && (
                            <span className="text-[10px] text-emerald-600 font-bold">
                              Sale: ₹{prod.discountPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </td>

                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              totalStock > 10
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {totalStock} In Stock
                          </span>
                        </td>

                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                            title="Archive Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Content: Orders Table */}
        {activeTab === 'ORDERS' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Order ID & Date</th>
                    <th className="p-4">Customer & Location</th>
                    <th className="p-4">Sold Items</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Quick Transition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <span className="font-mono font-bold text-slate-900 block">{ord.orderNumber}</span>
                        <span className="text-[11px] text-slate-400">{new Date(ord.createdAt).toLocaleDateString()}</span>
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-slate-800 block">{ord.shippingAddress?.fullName}</span>
                        <span className="text-[11px] text-slate-500">
                          {ord.shippingAddress?.city}, {ord.shippingAddress?.state}
                        </span>
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-slate-900">{ord.items?.length || 1} Item(s)</span>
                      </td>

                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-[10px] font-bold">
                          {ord.status}
                        </span>
                      </td>

                      <td className="p-4 text-right space-x-2">
                        {ord.status === 'CONFIRMED' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(ord.id, 'SHIPPED')}
                            className="px-3 py-1 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg text-xs font-bold"
                          >
                            Mark Shipped
                          </button>
                        )}
                        {ord.status === 'SHIPPED' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(ord.id, 'DELIVERED')}
                            className="px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold"
                          >
                            Mark Delivered
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* New Product Modal */}
      {isNewProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">Publish New Catalog Product</h3>
              <button onClick={() => setIsNewProductOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Sony WH-1000XM5 Headphones"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Sony"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Original Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="34990"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Sale Price (₹)</label>
                  <input
                    type="number"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder="28990"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Category *</label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">High-Res Image URL *</label>
                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-1505740420928-5e560c06d30e"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Comprehensive features, technical highlights..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Variant Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">Variant & Stock Matrix</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500">Edition / Title</label>
                    <input
                      type="text"
                      value={variantTitle}
                      onChange={(e) => setVariantTitle(e.target.value)}
                      placeholder="Silver / 256GB"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500">SKU Code</label>
                    <input
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="SONY-WH1000-BLK"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500">Stock Units</label>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      placeholder="50"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewProductOpen(false)}
                  className="btn-secondary py-2.5 px-5 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary py-2.5 px-6 text-xs font-bold"
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Product'}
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
