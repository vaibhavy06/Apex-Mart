import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Check } from 'lucide-react';
import { Product } from '../../types';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const [isAdded, setIsAdded] = React.useState(false);
  const isWishlisted = isInWishlist(product.id);

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1, product.variants?.[0] || null);
    setIsAdded(true);
    toast.success(`Added "${product.title.slice(0, 24)}..." to cart!`);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product);
  };

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(product.discountPrice || product.price);

  const formattedOriginalPrice = product.discountPrice
    ? new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(product.price)
    : null;

  return (
    <div className="group relative bg-white rounded-3xl border border-slate-200/90 hover:border-primary-400 p-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between">
      <div>
        {/* Image Container with Badges */}
        <div className="relative aspect-square w-full rounded-2xl bg-slate-100 overflow-hidden mb-4">
          <Link to={`/products/${product.slug}`}>
            <img
              src={primaryImage}
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          </Link>

          {/* Discount Badge */}
          {product.discountPercentage && (
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-rose-500 text-white font-black text-[10px] uppercase rounded-full shadow-md">
              {Math.round(product.discountPercentage)}% OFF
            </span>
          )}

          {/* Wishlist Button */}
          <button
            onClick={handleToggleWishlist}
            className={`absolute top-3 right-3 p-2 rounded-full transition-all ${
              isWishlisted
                ? 'bg-rose-50 text-rose-500 shadow-md'
                : 'bg-white/80 backdrop-blur-md text-slate-600 hover:bg-white hover:text-rose-500 shadow-sm'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        {/* Brand & Category Tag */}
        <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="text-primary-600 font-extrabold">{product.brand}</span>
          {product.category && <span className="truncate">{product.category.name}</span>}
        </div>

        {/* Title */}
        <Link to={`/products/${product.slug}`}>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-2 mb-2 leading-snug">
            {product.title}
          </h3>
        </Link>
      </div>

      <div>
        {/* Rating & Review Count */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">
            <span>{product.rating.toFixed(1)}</span>
            <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
          </div>
          <span className="text-xs text-slate-400 font-medium">({product.numReviews} reviews)</span>
        </div>

        {/* Price & Action Button */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div>
            <div className="text-base sm:text-lg font-black text-slate-900 leading-none">
              {formattedPrice}
            </div>
            {formattedOriginalPrice && (
              <span className="text-xs text-slate-400 line-through font-semibold">
                {formattedOriginalPrice}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            className={`p-2.5 rounded-xl font-bold transition-all ${
              isAdded
                ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                : 'bg-primary-50 text-primary-600 hover:bg-primary-600 hover:text-white shadow-sm'
            }`}
            title="Add to Cart"
          >
            {isAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
