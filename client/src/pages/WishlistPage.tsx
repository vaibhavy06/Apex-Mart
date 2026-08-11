import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { WishlistItemData } from '../services/wishlist.service';
import { useWishlistStore } from '../store/wishlistStore';
import { useAuthStore } from '../store/authStore';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

export function WishlistPage() {
  const { isAuthenticated } = useAuthStore();
  const { items: wishlistItems, isLoading, fetchWishlist, removeFromWishlist, moveToCart } = useWishlistStore();

  useEffect(() => {
    fetchWishlist();
  }, [isAuthenticated, fetchWishlist]);

  const handleRemove = async (productId: string) => {
    await removeFromWishlist(productId);
  };

  const handleMoveToCart = async (item: WishlistItemData) => {
    await moveToCart(item);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <Heart className="w-7 h-7 text-rose-500 fill-rose-500" />
            <span>My Wishlist ({wishlistItems.length} Items)</span>
          </h1>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Items you have saved for later. Move them to your cart whenever you are ready to order.
          </p>
        </div>

        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistItems.map((item) => {
              const imgUrl =
                item.product.images?.find((i) => i.isPrimary)?.url ||
                item.product.images?.[0]?.url ||
                'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80';

              const price = item.product.discountPrice || item.product.price;

              return (
                <div key={item.id} className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                  <div>
                    <div className="aspect-square w-full rounded-2xl bg-slate-100 overflow-hidden mb-3 relative">
                      <Link to={`/products/${item.product.slug}`}>
                        <img src={imgUrl} alt={item.product.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                      </Link>
                      <button
                        onClick={() => handleRemove(item.productId)}
                        className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 text-slate-500 hover:text-red-600 shadow-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <Link to={`/products/${item.product.slug}`}>
                      <h3 className="font-bold text-xs text-slate-900 line-clamp-2 hover:text-primary-600">
                        {item.product.title}
                      </h3>
                    </Link>

                    <div className="text-sm font-black text-slate-900 mt-2">
                      ₹{price.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <button
                    onClick={() => handleMoveToCart(item)}
                    className="btn-primary w-full py-2.5 text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Move to Cart</span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 space-y-4">
            <div className="w-20 h-20 rounded-3xl bg-rose-50 flex items-center justify-center text-rose-500 mx-auto">
              <Heart className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Your wishlist is currently empty</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Save your favorite smartphones, headphones, shoes, and appliances to easily find them later.
            </p>
            <Link to="/products" className="btn-primary py-3 px-8 text-xs font-bold inline-flex">
              Discover Products
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
