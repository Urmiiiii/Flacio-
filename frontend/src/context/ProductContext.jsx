import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import api from '../utils/api';

const ProductContext = createContext();

const initialState = {
  products: [],
  total: 0,
  pages: 1,
  page: 1,
  loading: false,
  error: null,
  filters: {
    keyword: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
  },
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'FETCH_START': return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS': return { ...state, loading: false, products: action.payload.products, total: action.payload.total, pages: action.payload.pages, page: action.payload.page };
    case 'FETCH_FAIL': return { ...state, loading: false, error: action.payload };
    case 'SET_FILTER': return { ...state, filters: { ...state.filters, ...action.payload }, page: 1 };
    case 'SET_PAGE': return { ...state, page: action.payload };
    case 'RESET_FILTERS': return { ...state, filters: initialState.filters, page: 1 };
    default: return state;
  }
};

export function ProductProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchProducts = useCallback(async (params = {}) => {
    dispatch({ type: 'FETCH_START' });
    try {
      const query = new URLSearchParams({
        keyword: state.filters.keyword,
        category: state.filters.category,
        minPrice: state.filters.minPrice,
        maxPrice: state.filters.maxPrice,
        sort: state.filters.sort,
        page: state.page,
        limit: 12,
        ...params,
      }).toString();
      const { data } = await api.get(`/products?${query}`);
      dispatch({ type: 'FETCH_SUCCESS', payload: data });
    } catch (err) {
      dispatch({ type: 'FETCH_FAIL', payload: err.response?.data?.message || 'Failed to load products' });
    }
  }, [state.filters, state.page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const setFilter = (filterUpdate) => dispatch({ type: 'SET_FILTER', payload: filterUpdate });
  const resetFilters = () => dispatch({ type: 'RESET_FILTERS' });
  const setPage = (page) => dispatch({ type: 'SET_PAGE', payload: page });

  return (
    <ProductContext.Provider value={{ ...state, fetchProducts, setFilter, resetFilters, setPage }}>
      {children}
    </ProductContext.Provider>
  );
}

export const useProducts = () => {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error('useProducts must be inside ProductProvider');
  return ctx;
};
