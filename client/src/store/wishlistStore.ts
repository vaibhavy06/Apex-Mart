import { create } from 'zustand';
import { Product } from '../types';
import { wishlistService, WishlistItemData } from '../services/wishlist.service';
import { useAuthStore } from './authStore';
import { useCartStore } from './cartStore';
import toast from 'react-hot-toast';

interface WishlistState {
  items: WishlistItemData[];
  wishlistIds: string[];
  isLoading: boolean;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
  removeFromWishlist: (productId: string) => Promise<void>;
  moveToCart: (item: WishlistItemData) => Promise<void>;
  clearWishlist: () => void;
}

const LOCAL_STORAGE_KEY = 'apex_guest_wishlist';

function getGuestWishlist(): WishlistItemData[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveGuestWishlist(items: WishlistItemData[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: getGuestWishlist(),
  wishlistIds: getGuestWishlist().map((i) => i.productId),
  isLoading: false,

  isInWishlist: (productId: string) => {
    return get().wishlistIds.includes(productId);
  },

  fetchWishlist: async () => {
    const { isAuthenticated } = useAuthStore.getState();

    if (!isAuthenticated) {
      const guestItems = getGuestWishlist();
      set({ items: guestItems, wishlistIds: guestItems.map((i) => i.productId) });
      return;
    }

    set({ isLoading: true });
    try {
      const res = await wishlistService.getWishlist();
      if (res.success && res.data) {
        set({
          items: res.data,
          wishlistIds: res.data.map((item) => item.productId),
        });
      }
    } catch (error) {
      console.warn('Failed to fetch user wishlist from server', error);
    } finally {
      set({ isLoading: false });
    }
  },

  toggleWishlist: async (product: Product) => {
    const { isAuthenticated } = useAuthStore.getState();
    const isCurrentlyWishlisted = get().isInWishlist(product.id);

    if (isAuthenticated) {
      // Optimistic update
      const prevItems = get().items;
      const prevIds = get().wishlistIds;

      if (isCurrentlyWishlisted) {
        const nextItems = prevItems.filter((i) => i.productId !== product.id);
        set({ items: nextItems, wishlistIds: nextItems.map((i) => i.productId) });
      } else {
        const newItem: WishlistItemData = {
          id: `temp-${Date.now()}`,
          productId: product.id,
          product,
          createdAt: new Date().toISOString(),
        };
        const nextItems = [newItem, ...prevItems];
        set({ items: nextItems, wishlistIds: nextItems.map((i) => i.productId) });
      }

      try {
        const res = await wishlistService.toggleWishlist(product.id);
        if (res.inWishlist) {
          toast.success(`Saved "${product.title.slice(0, 24)}..." to wishlist ❤️`);
          // Re-fetch in background to sync IDs from DB
          get().fetchWishlist();
          return true;
        } else {
          toast(`Removed from wishlist`, { icon: '🗑️' });
          return false;
        }
      } catch (err: any) {
        // Rollback
        set({ items: prevItems, wishlistIds: prevIds });
        toast.error(err.response?.data?.message || 'Failed to update wishlist');
        return isCurrentlyWishlisted;
      }
    } else {
      // Guest local wishlist
      let currentItems = getGuestWishlist();
      if (isCurrentlyWishlisted) {
        currentItems = currentItems.filter((i) => i.productId !== product.id);
        saveGuestWishlist(currentItems);
        set({ items: currentItems, wishlistIds: currentItems.map((i) => i.productId) });
        toast(`Removed from wishlist`, { icon: '🗑️' });
        return false;
      } else {
        const newItem: WishlistItemData = {
          id: `guest-${Date.now()}`,
          productId: product.id,
          product,
          createdAt: new Date().toISOString(),
        };
        currentItems = [newItem, ...currentItems];
        saveGuestWishlist(currentItems);
        set({ items: currentItems, wishlistIds: currentItems.map((i) => i.productId) });
        toast.success(`Saved "${product.title.slice(0, 24)}..." to wishlist ❤️`);
        return true;
      }
    }
  },

  removeFromWishlist: async (productId: string) => {
    const { isAuthenticated } = useAuthStore.getState();

    if (isAuthenticated) {
      try {
        await wishlistService.toggleWishlist(productId);
      } catch {}
    }

    const nextItems = get().items.filter((i) => i.productId !== productId);
    saveGuestWishlist(nextItems);
    set({ items: nextItems, wishlistIds: nextItems.map((i) => i.productId) });
    toast.success('Removed from wishlist');
  },

  moveToCart: async (item: WishlistItemData) => {
    const { isAuthenticated } = useAuthStore.getState();
    const { addItem } = useCartStore.getState();

    addItem(item.product, 1, item.product.variants?.[0] || null);

    if (isAuthenticated) {
      try {
        await wishlistService.moveToCart(item.productId);
      } catch {}
    }

    const nextItems = get().items.filter((i) => i.productId !== item.productId);
    saveGuestWishlist(nextItems);
    set({ items: nextItems, wishlistIds: nextItems.map((i) => i.productId) });
    toast.success(`Moved "${item.product.title.slice(0, 20)}..." to your shopping cart!`);
  },

  clearWishlist: () => {
    saveGuestWishlist([]);
    set({ items: [], wishlistIds: [] });
  },
}));
