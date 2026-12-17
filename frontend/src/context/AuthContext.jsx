import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const initialState = {
  user: JSON.parse(localStorage.getItem('flacio_user') || 'null'),
  loading: false,
  error: null,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START': return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS': return { ...state, loading: false, user: action.payload, error: null };
    case 'AUTH_FAIL': return { ...state, loading: false, error: action.payload };
    case 'LOGOUT': return { ...state, user: null };
    case 'UPDATE_USER': return { ...state, user: { ...state.user, ...action.payload } };
    default: return state;
  }
};

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (state.user) localStorage.setItem('flacio_user', JSON.stringify(state.user));
    else localStorage.removeItem('flacio_user');
  }, [state.user]);

  const register = async (name, email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: data });
      toast.success(`Welcome, ${data.name}! 🌿`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const login = async (email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: data });
      toast.success(`Welcome back, ${data.name}! 🌿`);
      return { success: true, role: data.role };
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Login failed';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ ...state, register, login, logout, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
