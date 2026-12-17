import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ui/ProductCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import api from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Indoor Plants', 'Outdoor Plants', 'Air Purifying', 'Succulents', 'Ceramic Pots', 'Plant Care', 'Accessories'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popularity', label: 'Most Popular' },
];

const C = { green: '#224229', greenLt: '#e8f0e9', border: '#e5e7eb', gray: '#6b7280' };

export default function ShopPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { products, total, pages, page, loading, error, fetchProducts, filters, setFilter, resetFilters, setPage } = useProducts();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [localMin, setLocalMin] = useState('');
  const [localMax, setLocalMax] = useState('');
  const [localSearch, setLocalSearch] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.map((category) => category.name))).catch(() => setCategories(CATEGORIES));
  }, []);

  // Keep filters in step with navigation links and browser history.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const next = {
      category: params.get('category') || '',
      keyword: params.get('keyword') || '',
      minPrice: params.get('minPrice') || '',
      maxPrice: params.get('maxPrice') || '',
      sort: params.get('sort') || 'newest',
    };
    setFilter(next);
    setLocalSearch(next.keyword);
    setLocalMin(next.minPrice);
    setLocalMax(next.maxPrice);
  }, [location.search]);

  const applyPrice = () => {
    const min = localMin === '' ? null : Number(localMin);
    const max = localMax === '' ? null : Number(localMax);
    if ((min !== null && min < 0) || (max !== null && max < 0) || (min !== null && max !== null && min > max)) {
      toast.error('Enter a valid price range');
      return;
    }
    setFilter({ minPrice: localMin, maxPrice: localMax });
  };

  const handleClearAll = () => {
    resetFilters();
    setLocalMin(''); setLocalMax(''); setLocalSearch('');
    navigate('/shop', { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(location.search);
    if (localSearch.trim()) params.set('keyword', localSearch.trim());
    else params.delete('keyword');
    navigate(`/shop?${params.toString()}`, { replace: true });
  };

  const activeFilterCount = [filters.category, filters.keyword, filters.minPrice, filters.maxPrice].filter(Boolean).length;

  const FilterPanel = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Search */}
      <div>
        <h3 style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#1a1a1a', marginBottom: '12px' }}>Search</h3>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px' }}>
          <input value={localSearch} onChange={e => setLocalSearch(e.target.value)} placeholder="Search plants…"
            style={{ flex: 1, padding: '9px 12px', border: `1.5px solid ${C.border}`, fontSize: '13px', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = C.green}
            onBlur={e => e.target.style.borderColor = C.border} />
          <button type="submit" style={{ padding: '9px 12px', backgroundColor: C.green, color: 'white', border: 'none', cursor: 'pointer' }}>
            <Search size={15} />
          </button>
        </form>
      </div>

      {/* Category */}
      <div>
        <h3 style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#1a1a1a', marginBottom: '12px' }}>Category</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <button onClick={() => { setFilter({ category: '' }); setSidebarOpen(false); }}
            style={{ textAlign: 'left', padding: '8px 12px', fontSize: '13px', border: 'none', cursor: 'pointer', backgroundColor: !filters.category ? C.greenLt : 'transparent', color: !filters.category ? C.green : '#374151', fontWeight: !filters.category ? 600 : 400, borderLeft: `3px solid ${!filters.category ? C.green : 'transparent'}` }}>
            All Plants
          </button>
          {(categories.length ? categories : CATEGORIES).map(cat => (
            <button key={cat} onClick={() => { setFilter({ category: cat }); setSidebarOpen(false); }}
              style={{ textAlign: 'left', padding: '8px 12px', fontSize: '13px', border: 'none', cursor: 'pointer', backgroundColor: filters.category === cat ? C.greenLt : 'transparent', color: filters.category === cat ? C.green : '#374151', fontWeight: filters.category === cat ? 600 : 400, borderLeft: `3px solid ${filters.category === cat ? C.green : 'transparent'}` }}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#1a1a1a', marginBottom: '12px' }}>Price Range</h3>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
          <input type="number" placeholder="Min ₹" value={localMin} onChange={e => setLocalMin(e.target.value)}
            style={{ width: '50%', padding: '8px 10px', border: `1.5px solid ${C.border}`, fontSize: '13px', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = C.green}
            onBlur={e => e.target.style.borderColor = C.border} />
          <input type="number" placeholder="Max ₹" value={localMax} onChange={e => setLocalMax(e.target.value)}
            style={{ width: '50%', padding: '8px 10px', border: `1.5px solid ${C.border}`, fontSize: '13px', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = C.green}
            onBlur={e => e.target.style.borderColor = C.border} />
        </div>
        <button onClick={applyPrice}
          style={{ width: '100%', padding: '9px', backgroundColor: C.green, color: 'white', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
          Apply Price
        </button>
      </div>

      {/* Clear */}
      {activeFilterCount > 0 && (
        <button onClick={handleClearAll}
          style={{ padding: '9px', border: `1.5px solid ${C.border}`, background: 'white', cursor: 'pointer', fontSize: '13px', color: C.gray, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <X size={13} /> Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Page header */}
      <div style={{ marginBottom: '28px' }}>
        <p style={{ fontSize: '12px', color: C.green, letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '6px' }}>Flacio Shop</p>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: '#1a1a1a' }}>
          {filters.category || 'All Plants'}
        </h1>
      </div>

      <div className="shop-layout" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '32px', alignItems: 'start' }}>
        {/* Desktop Sidebar */}
        <aside style={{ position: 'sticky', top: '90px' }} className="shop-sidebar">
          <FilterPanel />
        </aside>

        {/* Main content */}
        <div>
          {/* Controls bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button onClick={() => setSidebarOpen(true)} className="shop-filter-btn"
                style={{ display: 'none', alignItems: 'center', gap: '8px', padding: '10px 16px', border: `1.5px solid ${C.border}`, background: 'none', cursor: 'pointer', fontSize: '13px', color: '#374151' }}>
                <SlidersHorizontal size={15} />
                Filters {activeFilterCount > 0 && <span style={{ backgroundColor: C.green, color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{activeFilterCount}</span>}
              </button>
              <span style={{ fontSize: '14px', color: C.gray }}>
                {loading ? '…' : `${total} products`}
                {filters.keyword && ` for "${filters.keyword}"`}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: C.gray }}>Sort by:</span>
              <select value={filters.sort} onChange={e => setFilter({ sort: e.target.value })}
                style={{ padding: '8px 12px', border: `1.5px solid ${C.border}`, fontSize: '13px', backgroundColor: 'white', cursor: 'pointer', outline: 'none' }}>
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Active Filter Tags */}
          {activeFilterCount > 0 && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {filters.category && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', backgroundColor: C.greenLt, color: C.green, fontSize: '12px', fontWeight: 500 }}>
                  {filters.category}
                  <button onClick={() => setFilter({ category: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.green, display: 'flex' }}><X size={12} /></button>
                </span>
              )}
              {filters.keyword && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', backgroundColor: C.greenLt, color: C.green, fontSize: '12px', fontWeight: 500 }}>
                  "{filters.keyword}"
                  <button onClick={() => { setFilter({ keyword: '' }); setLocalSearch(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.green, display: 'flex' }}><X size={12} /></button>
                </span>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', backgroundColor: C.greenLt, color: C.green, fontSize: '12px', fontWeight: 500 }}>
                  ₹{filters.minPrice || '0'} – ₹{filters.maxPrice || '∞'}
                  <button onClick={() => { setFilter({ minPrice: '', maxPrice: '' }); setLocalMin(''); setLocalMax(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.green, display: 'flex' }}><X size={12} /></button>
                </span>
              )}
            </div>
          )}

          {/* Grid */}
          {loading ? <LoadingSpinner /> : error ? (
            <div role="alert" style={{ textAlign: 'center', padding: '72px 24px', color: C.gray }}>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', color: '#1a1a1a', marginBottom: 8 }}>We couldn’t load the collection</h3>
              <p style={{ marginBottom: 20 }}>{error}</p>
              <button onClick={() => fetchProducts()} className="btn-outline">Try again</button>
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 24px', color: C.gray }}>
              <p style={{ fontSize: '48px', marginBottom: '16px' }}>🌱</p>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', color: '#1a1a1a', marginBottom: '8px' }}>No plants found</h3>
              <p style={{ fontSize: '14px', marginBottom: '24px' }}>Try adjusting your filters or search term</p>
              <button onClick={handleClearAll} style={{ padding: '12px 28px', backgroundColor: C.green, color: 'white', border: 'none', cursor: 'pointer', fontSize: '14px' }}>
                Clear Filters
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '48px', flexWrap: 'wrap' }}>
              {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  style={{ width: '40px', height: '40px', border: n === page ? `2px solid ${C.green}` : `1px solid ${C.border}`, backgroundColor: n === page ? C.green : 'white', color: n === page ? 'white' : '#374151', fontSize: '13px', fontWeight: n === page ? 700 : 400, cursor: 'pointer' }}>
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {sidebarOpen && (
        <>
          <div onClick={() => setSidebarOpen(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 400 }} />
          <div style={{ position: 'fixed', left: 0, top: 0, bottom: 0, width: '300px', backgroundColor: 'white', zIndex: 500, padding: '24px', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Filters</h2>
              <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.gray }}><X size={20} /></button>
            </div>
            <FilterPanel />
          </div>
        </>
      )}
    </div>
  );
}
