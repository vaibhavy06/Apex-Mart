import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { catalogService } from '../services/catalog.service';
import { reviewService } from '../services/review.service';
import { Product, ProductVariant, Review } from '../types';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useWishlistStore } from '../store/wishlistStore';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { ProductCard } from '../components/catalog/ProductCard';
import { WriteReviewModal } from '../components/reviews/WriteReviewModal';
import {
  Star,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  MapPin,
  ChevronRight,
  Sparkles,
  ThumbsUp,
  Share2,
  PenTool,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { SEO } from '../components/seo/SEO';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const [product, setProduct] = useState<(Product & { relatedProducts?: Product[]; reviews?: Review[] }) | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeEstimatedDays, setPincodeEstimatedDays] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isWishlisted = product ? isInWishlist(product.id) : false;
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    catalogService.getProductBySlug(slug).then((res) => {
      if (res.success && res.data) {
        const prod = res.data;
        setProduct(prod);
        setSelectedVariant(prod.variants?.[0] || null);
        const primary = prod.images?.find((i) => i.isPrimary)?.url || prod.images?.[0]?.url || '';
        setActiveImage(primary);
      }
    }).catch(() => {
      toast.error('Product not found');
      navigate('/products');
    }).finally(() => {
      setIsLoading(false);
    });
  }, [slug]);

  if (isLoading || !product) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-16 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
        <Footer />
      </div>
    );
  }

  const currentPrice = selectedVariant?.discountPrice || selectedVariant?.price || product.discountPrice || product.price;
  const originalPrice = selectedVariant?.discountPrice ? selectedVariant.price : product.discountPrice ? product.price : null;
  const currentStock = selectedVariant ? selectedVariant.stock : (product.variants?.[0]?.stock || 25);

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(currentPrice);

  const formattedOriginalPrice = originalPrice
    ? new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(originalPrice)
    : null;

  const handleAddToCart = () => {
    addItem(product, quantity, selectedVariant);
    toast.success(`Added ${quantity} × ${product.title.slice(0, 20)}... to cart!`);
  };

  const handleBuyNow = () => {
    addItem(product, quantity, selectedVariant);
    navigate('/checkout');
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setPincodeEstimatedDays(2);
      toast.success('Express delivery available at this location! (Estimated: 2 business days)');
    } else {
      toast.error('Please enter a valid 6-digit postal code');
    }
  };

  const handleMarkHelpful = async (reviewId: string) => {
    try {
      const res = await reviewService.markHelpful(reviewId);
      if (res.success) {
        setProduct((prev) => {
          if (!prev || !prev.reviews) return prev;
          return {
            ...prev,
            reviews: prev.reviews.map((r) =>
              r.id === reviewId ? { ...r, helpfulCount: res.data.helpfulCount } : r
            ),
          };
        });
        toast.success('Marked review as helpful 👍');
      }
    } catch {
      toast.error('Unable to record vote');
    }
  };

  const handleReviewSubmitted = (newReview: Review) => {
    setProduct((prev) => {
      if (!prev) return prev;
      const currentReviews = prev.reviews || [];
      const newReviews = [newReview, ...currentReviews];
      const newRating =
        newReviews.reduce((sum, r) => sum + r.rating, 0) / newReviews.length;
      return {
        ...prev,
        reviews: newReviews,
        rating: Math.round(newRating * 10) / 10,
        numReviews: prev.numReviews + 1,
      };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SEO
        title={product.title}
        description={product.shortDescription || product.description}
        image={product.images?.[0]?.url}
        productData={{
          name: product.title,
          description: product.description,
          image: product.images?.[0]?.url || '',
          price: currentPrice,
          brand: product.brand,
          rating: product.rating,
          reviewCount: product.numReviews,
          inStock: currentStock > 0,
        }}
      />

      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-10">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/products" className="hover:text-primary-600">Catalog</Link>
          {product.category && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link to={`/products?category=${product.category.slug}`} className="hover:text-primary-600">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-bold truncate max-w-[200px] sm:max-w-md">{product.title}</span>
        </nav>

        {/* Product Overview Section (Gallery + Purchase Box) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm">
          {/* Left: Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-square rounded-3xl bg-slate-100 overflow-hidden border border-slate-200/80 shadow-inner group">
              <img
                src={activeImage || product.images?.[0]?.url}
                alt={product.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {product.discountPercentage && (
                <span className="absolute top-4 left-4 px-3 py-1 bg-rose-500 text-white font-black text-xs uppercase rounded-full shadow-md">
                  {Math.round(product.discountPercentage)}% OFF
                </span>
              )}
            </div>

            {/* Thumbnail Row */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(img.url)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                      activeImage === img.url
                        ? 'border-primary-600 ring-2 ring-primary-500/20 shadow-md'
                        : 'border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Details & Buying Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-black uppercase tracking-wider">
                  {product.brand}
                </span>
                <button
                  onClick={() => {
                    if (product) toggleWishlist(product);
                  }}
                  className={`p-2.5 rounded-full border transition-colors ${
                    isWishlisted
                      ? 'bg-rose-50 border-rose-200 text-rose-500 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                  title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {product.title}
              </h1>

              {/* Ratings and reviews bar */}
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 font-black text-xs rounded-xl">
                  <span>{product.rating.toFixed(1)}</span>
                  <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                </div>
                <span className="text-xs text-slate-400 font-semibold">
                  {product.numReviews} Verified Buyer Ratings & Reviews
                </span>
              </div>
            </div>

            {/* Price Section */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-900">{formattedPrice}</span>
              {formattedOriginalPrice && (
                <span className="text-base text-slate-400 line-through font-bold">
                  {formattedOriginalPrice}
                </span>
              )}
              <span className="text-xs text-emerald-700 font-bold ml-auto">
                Inclusive of all taxes
              </span>
            </div>

            {/* Variants Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-3">
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wider">
                  Select Variant: <span className="text-primary-600 font-bold">{selectedVariant?.title}</span>
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border ${
                          isSelected
                            ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-600/20 ring-2 ring-primary-500/30'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {variant.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock Level Warning */}
            <div>
              {currentStock > 0 ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>In Stock ({currentStock} units available)</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold">
                  <span>Currently Out of Stock</span>
                </div>
              )}
            </div>

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-slate-200 rounded-2xl bg-slate-50 p-1">
                  <button
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center font-black text-slate-700 hover:bg-white rounded-xl disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-slate-900">{quantity}</span>
                  <button
                    disabled={quantity >= currentStock}
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center font-black text-slate-700 hover:bg-white rounded-xl disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={currentStock <= 0}
                  className="flex-1 btn-primary py-3.5 text-sm font-bold flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>Add to Cart</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={currentStock <= 0}
                  className="flex-1 btn-accent py-3.5 text-sm font-bold flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>

            {/* Delivery Pincode Estimator */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <MapPin className="w-4 h-4 text-primary-600" />
                <span>Delivery & Service Availability</span>
              </div>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter 6-digit postal pincode"
                  value={pincode}
                  maxLength={6}
                  onChange={(e) => setPincode(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
                >
                  Check
                </button>
              </form>
              {pincodeEstimatedDays && (
                <p className="text-xs text-emerald-700 font-semibold pt-1">
                  ⚡ Free Express Delivery by {new Date(Date.now() + pincodeEstimatedDays * 24 * 60 * 60 * 1000).toDateString()}
                </p>
              )}
            </div>

            {/* Seller Information */}
            {product.seller && (
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 font-bold block uppercase text-[10px]">Sold By</span>
                  <span className="font-bold text-slate-900 text-sm">{product.seller.storeName}</span>
                </div>
                <div className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-xl">
                  <span>{product.seller.rating ? product.seller.rating.toFixed(1) : '4.8'} ★</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Specifications & Description Section */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-xl font-black text-slate-900 pb-3 border-b border-slate-100">
            Product Specifications & Overview
          </h2>

          <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-600 leading-relaxed">
            <p>{product.description}</p>
          </div>

          {/* Specs Table */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div className="pt-4">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Technical Specifications</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(product.specs as Record<string, string>).map(([key, val]) => (
                  <div key={key} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[11px] font-bold text-slate-400 block">{key}</span>
                    <span className="text-xs font-bold text-slate-800">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Customer Reviews Section */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-black text-slate-900">Ratings & Customer Reviews</h2>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">
                Verified feedback from real customers
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-2xl font-black text-lg">
                <span>{product.rating.toFixed(1)}</span>
                <Star className="w-5 h-5 fill-emerald-600 text-emerald-600" />
              </div>

              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    toast.error('Please sign in to write a review');
                    return;
                  }
                  setIsReviewModalOpen(true);
                }}
                className="btn-primary py-2.5 px-4 text-xs font-bold flex items-center gap-2 shadow-xs"
              >
                <PenTool className="w-4 h-4" />
                <span>Write a Review</span>
              </button>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div key={rev.id} className="p-5 rounded-2xl border border-slate-100 bg-slate-50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-xs text-slate-900">{rev.title}</span>
                    </div>
                    {rev.isVerifiedPurchase && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        ✓ Verified Buyer
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{rev.comment}</p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>{rev.user?.name || 'Customer'} • {new Date(rev.createdAt).toLocaleDateString()}</span>
                    <button
                      onClick={() => handleMarkHelpful(rev.id)}
                      className="flex items-center gap-1 hover:text-slate-700 font-bold transition-colors"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>Helpful ({rev.helpfulCount})</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 text-center py-6">No customer reviews yet. Be the first to review this product!</p>
            )}
          </div>
        </div>

        {/* Similar Products Recommendation Carousel */}
        {product.relatedProducts && product.relatedProducts.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-black text-slate-900">Similar Products You Might Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {product.relatedProducts.map((relProd) => (
                <ProductCard key={relProd.id} product={relProd} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Write Review Modal */}
      <WriteReviewModal
        productId={product.id}
        productTitle={product.title}
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onReviewSubmitted={handleReviewSubmitted}
      />

      <Footer />
    </div>
  );
}
