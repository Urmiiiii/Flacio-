import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

const readLocalWishlist = () => {
  try { return JSON.parse(localStorage.getItem('flacio_wishlist') || '[]'); }
  catch { return []; }
};

const initialState = { items: readLocalWishlist(), loading: false };

const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_WISHLIST': return { ...state, items: action.payload, loading: false };
    case 'SET_LOADING': return { ...state, loading: action.payload };
    default: return state;
  }
};

export function WishlistProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      let active = true;
      const syncWishlist = async () => {
        try {
          let { data } = await api.get('/wishlist');
          const existing = new Set(data.map((product) => product._id));
          for (const product of readLocalWishlist()) {
            if (!product?._id || existing.has(product._id)) continue;
            const response = await api.post(`/wishlist/${product._id}`);
            data = response.data.wishlist;
            existing.add(product._id);
          }
          localStorage.removeItem('flacio_wishlist');
          if (active) dispatch({ type: 'SET_WISHLIST', payload: data });
        } catch {
          api.get('/wishlist').then(({ data }) => { if (active) dispatch({ type: 'SET_WISHLIST', payload: data }); }).catch(() => {});
        }
      };
      syncWishlist();
      return () => { active = false; };
    } else {
      dispatch({ type: 'SET_WISHLIST', payload: readLocalWishlist() });
    }
  }, [user]);

  useEffect(() => {
    if (!user) localStorage.setItem('flacio_wishlist', JSON.stringify(state.items));
  }, [state.items, user]);

  const isWishlisted = (productId) => state.items.some((i) => (i._id || i) === productId);

  const toggleWishlist = async (product) => {
    if (!user) {
      const exists = state.items.some((item) => item._id === product._id);
      dispatch({ type: 'SET_WISHLIST', payload: exists ? state.items.filter((item) => item._id !== product._id) : [...state.items, product] });
      toast.success(exists ? 'Removed from wishlist' : 'Added to wishlist');
      return;
    }
    try {
      const { data } = await api.post(`/wishlist/${product._id}`);
      dispatch({ type: 'SET_WISHLIST', payload: data.wishlist });
      toast.success(data.action === 'added' ? '❤️ Added to wishlist' : 'Removed from wishlist');
    } catch (error) { toast.error(error.response?.data?.message || 'Failed to update wishlist'); }
  };

  return (
    <WishlistContext.Provider value={{ items: state.items, loading: state.loading, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be inside WishlistProvider');
  return ctx;
};
