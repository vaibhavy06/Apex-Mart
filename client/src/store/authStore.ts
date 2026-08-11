import { create } from 'zustand';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, token: string) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

const savedUser = localStorage.getItem('user_info');
const savedToken = localStorage.getItem('access_token');

export const useAuthStore = create<AuthState>((set) => ({
  user: savedUser ? JSON.parse(savedUser) : null,
  token: savedToken || null,
  isAuthenticated: !!savedToken,
  isLoading: false,

  setAuth: (user, token) => {
    localStorage.setItem('user_info', JSON.stringify(user));
    localStorage.setItem('access_token', token);
    set({ user, token, isAuthenticated: true });
    // Dynamic import to avoid circular dependency
    import('./wishlistStore').then((m) => m.useWishlistStore.getState().fetchWishlist());
  },

  updateUser: (updatedFields) => {
    set((state) => {
      if (!state.user) return state;
      const updated = { ...state.user, ...updatedFields };
      localStorage.setItem('user_info', JSON.stringify(updated));
      return { user: updated };
    });
  },

  logout: () => {
    localStorage.removeItem('user_info');
    localStorage.removeItem('access_token');
    set({ user: null, token: null, isAuthenticated: false });
    import('./wishlistStore').then((m) => m.useWishlistStore.getState().fetchWishlist());
  },

  setLoading: (isLoading) => set({ isLoading }),
}));
