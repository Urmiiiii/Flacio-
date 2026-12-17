import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const CartContext = createContext();

const getLocalCart = () => {
  try { return JSON.parse(localStorage.getItem('flacio_cart') || '[]'); }
  catch { return []; }
};

const initialState = { items: getLocalCart(), loading: false };

const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART': return { ...state, items: action.payload, loading: false };
    case 'SET_LOADING': return { ...state, loading: action.payload };
    default: return state;
  }
};

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { user } = useAuth();

  // Sync cart from server when user logs in
  useEffect(() => {
    if (user) {
      let active = true;
      const syncCart = async () => {
        try {
          let { data } = await api.get('/cart');
          for (const item of getLocalCart()) {
            const product = item.product || item;
            const productId = product._id || item._id;
            if (!productId || data.some((serverItem) => serverItem.product?._id === productId)) continue;
            const response = await api.post('/cart', { productId, quantity: item.quantity || 1 });
            data = response.data;
          }
          localStorage.removeItem('flacio_cart');
          if (active) dispatch({ type: 'SET_CART', payload: data });
        } catch {
          try {
            const { data } = await api.get('/cart');
            if (active) dispatch({ type: 'SET_CART', payload: data });
          } catch { if (active) dispatch({ type: 'SET_CART', payload: [] }); }
        }
      };
      syncCart();
      return () => { active = false; };
    } else {
      dispatch({ type: 'SET_CART', payload: getLocalCart() });
    }
  }, [user]);

  // Persist to localStorage for guests
  useEffect(() => {
    if (!user) localStorage.setItem('flacio_cart', JSON.stringify(state.items));
  }, [state.items, user]);

  const cartTotal = state.items.reduce((sum, item) => {
    const price = item.product?.discountPrice || item.product?.price || item.discountPrice || item.price || 0;
    return sum + price * item.quantity;
  }, 0);

  const cartCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = async (product, quantity = 1) => {
    if (!product || product.stock <= 0) {
      toast.error('This plant is currently out of stock');
      return;
    }
    if (user) {
      try {
        const { data } = await api.post('/cart', { productId: product._id, quantity });
        dispatch({ type: 'SET_CART', payload: data });
        toast.success('Added to cart! 🛒');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to add to cart');
      }
    } else {
      const existing = state.items.find((i) => (i.product?._id || i._id) === product._id);
      let newCart;
      if (existing) {
        newCart = state.items.map((i) =>
          (i.product?._id || i._id) === product._id ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) } : i
        );
      } else {
        newCart = [...state.items, { product, quantity: Math.min(quantity, product.stock), _id: product._id }];
      }
      dispatch({ type: 'SET_CART', payload: newCart });
      toast.success('Added to cart! 🛒');
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (user) {
      try {
        const { data } = await api.put(`/cart/${productId}`, { quantity });
        dispatch({ type: 'SET_CART', payload: data });
      } catch (err) { toast.error(err.response?.data?.message || 'Failed to update cart'); }
    } else {
      if (quantity <= 0) {
        dispatch({ type: 'SET_CART', payload: state.items.filter((i) => (i.product?._id || i._id) !== productId) });
      } else {
        dispatch({ type: 'SET_CART', payload: state.items.map((i) => {
          if ((i.product?._id || i._id) !== productId) return i;
          const product = i.product || i;
          return { ...i, quantity: Math.min(quantity, product.stock ?? quantity) };
        }) });
      }
    }
  };

  const removeFromCart = async (productId) => {
    if (user) {
      try {
        const { data } = await api.delete(`/cart/${productId}`);
        dispatch({ type: 'SET_CART', payload: data });
        toast.success('Removed from cart');
      } catch (err) { toast.error(err.response?.data?.message || 'Failed to remove item'); }
    } else {
      dispatch({ type: 'SET_CART', payload: state.items.filter((i) => (i.product?._id || i._id) !== productId) });
      toast.success('Removed from cart');
    }
  };

  const clearCart = async () => {
    if (user) await api.delete('/cart').catch(() => {});
    dispatch({ type: 'SET_CART', payload: [] });
  };

  return (
    <CartContext.Provider value={{ items: state.items, loading: state.loading, cartTotal, cartCount, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
