// & 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe' --config 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.cfg'
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  LogOut,
  RefreshCw,
  Package,
  Tag,
  Image,
  ClipboardList,
} from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/helpers';
import { getProductImages } from '../../utils/referenceImages';
import toast from 'react-hot-toast';

/* ── Palette & Shared Editorial Tokens ─────────────────────── */
const G = '#224229';
const BORDER = '#e6e4de';

const cardStyle = {
  background: '#ffffff',
  border: `1px solid ${BORDER}`,
  padding: '24px',
};

const inp = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #d9d7d0',
  fontSize: '13.5px',
  color: '#1f2937',
  outline: 'none',
  borderRadius: '0',
  boxSizing: 'border-box',
  backgroundColor: '#ffffff',
};

const labelStyle = {
  display: 'block',
  fontSize: '12.5px',
  fontWeight: 500,
  color: '#374151',
  marginBottom: '6px',
};

const headingStyle = {
  fontFamily: '"Playfair Display", Georgia, serif',
  fontSize: '24px',
  fontWeight: 400,
  color: '#1a1a1a',
  margin: '0 0 18px',
};

const linkBtnGreen = {
  background: 'none',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
  fontSize: '12.5px',
  color: G,
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
};

const linkBtnRed = {
  ...linkBtnGreen,
  color: '#b91c1c',
};

/* ════════════════════════════════════════════════════════════
   PRODUCTS TAB  (Split Form + Catalog Table)
   ════════════════════════════════════════════════════════════ */
const CATEGORIES = [
  'Indoor Plants',
  'Outdoor Plants',
  'Air Purifying',
  'Succulents',
  'Ceramic Pots',
  'Plant Care',
  'Accessories',
];

const EMPTY_PRODUCT_FORM = {
  name: '',
  description: '',
  imageUrl: '',
  price: '',
  compareAtPrice: '',
  stock: '',
  category: 'Indoor Plants',
  visibleInStorefront: true,
};

function ProductsTab({ products, categories, onRefresh, onSavedBanner }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    ...EMPTY_PRODUCT_FORM,
    category: categories[0]?.name || EMPTY_PRODUCT_FORM.category,
  });
  const [selectedFileName, setSelectedFileName] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [stockEditId, setStockEditId] = useState(null);
  const [stockEditVal, setStockEditVal] = useState('');
  const fileInputRef = useRef(null);

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const resetForm = useCallback(() => {
    setEditing(null);
    setForm({
      ...EMPTY_PRODUCT_FORM,
      category: categories[0]?.name || EMPTY_PRODUCT_FORM.category,
    });
    setSelectedFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [categories]);

  const startEdit = (product) => {
    const hasDiscount = product.discountPrice && product.price > product.discountPrice;
    setEditing(product);
    setForm({
      name: product.name || '',
      description: product.description || '',
      imageUrl: product.images?.join(', ') || '',
      price: hasDiscount ? String(product.discountPrice) : String(product.price ?? ''),
      compareAtPrice: hasDiscount ? String(product.price) : '',
      stock: String(product.stock ?? 0),
      category: product.category || categories[0]?.name || 'Indoor Plants',
      visibleInStorefront: product.isFeatured ?? true,
    });
    setSelectedFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Please select a JPEG, PNG, or WebP image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5 MB or smaller');
      return;
    }
    setSelectedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setField('imageUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || form.price === '' || form.stock === '') {
      toast.error('Please fill Name, Description, Price, and Inventory');
      return;
    }

    const sellingPrice = Number(form.price);
    const compareAt = form.compareAtPrice !== '' ? Number(form.compareAtPrice) : null;
    if (sellingPrice < 0 || Number(form.stock) < 0 || (compareAt !== null && compareAt < 0)) {
      toast.error('Price and inventory values must be non-negative');
      return;
    }

    const finalPrice = compareAt && compareAt > sellingPrice ? compareAt : sellingPrice;
    const finalDiscount = compareAt && compareAt > sellingPrice ? sellingPrice : null;

    const images = form.imageUrl
      ? form.imageUrl
          .split(/,(?![^;]*;base64)/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: finalPrice,
      discountPrice: finalDiscount,
      stock: Number(form.stock),
      category: form.category,
      images,
      isFeatured: form.visibleInStorefront,
    };

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      onSavedBanner('Changes saved.');
      resetForm();
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStockSave = async (product) => {
    const nextStock = Number(stockEditVal);
    if (!Number.isFinite(nextStock) || nextStock < 0) {
      toast.error('Enter a valid stock count');
      return;
    }
    try {
      await api.put(`/products/${product._id}`, { stock: nextStock });
      setStockEditId(null);
      onSavedBanner('Changes saved.');
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update stock');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      if (editing?._id === product._id) resetForm();
      onSavedBanner('Product deleted.');
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const categoryOptions = [
    ...new Set([
      ...(categories.length ? categories.map((c) => c.name) : CATEGORIES),
      ...(form.category ? [form.category] : []),
    ]),
  ];

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="admin-products-layout"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(290px, 340px) 1fr',
        gap: '24px',
        alignItems: 'start',
      }}
    >
      {/* Left: Add / Edit Product Form */}
      <div style={cardStyle}>
        <h2 style={headingStyle}>{editing ? 'Edit product' : 'Add product'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={labelStyle}>Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Product name"
              style={inp}
            />
          </div>

          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="A distinctive tropical plant with lush leaves."
              style={{ ...inp, resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={labelStyle}>Image URL</label>
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setField('imageUrl', e.target.value)}
              placeholder="https://… or /image.png"
              style={inp}
            />
          </div>

          <div>
            <label style={labelStyle}>Upload image</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                id="admin-product-file-upload"
              />
              <label
                htmlFor="admin-product-file-upload"
                style={{
                  display: 'inline-block',
                  padding: '7px 14px',
                  backgroundColor: '#eef3ec',
                  border: '1px solid #d5ded2',
                  fontSize: '13px',
                  color: '#223326',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                Choose File
              </label>
              <span style={{ fontSize: '12.5px', color: '#6b7280' }}>
                {selectedFileName || 'No file chosen'}
              </span>
            </div>
            <p style={{ fontSize: '11.5px', color: '#6b7280', marginTop: '6px', lineHeight: 1.45 }}>
              Supports JPEG, PNG, WebP (max 5 MB) or paste an image URL above.
            </p>
          </div>

          <div className="admin-form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
                placeholder="0.00"
                style={inp}
              />
            </div>
            <div>
              <label style={labelStyle}>Compare-at price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.compareAtPrice}
                onChange={(e) => setField('compareAtPrice', e.target.value)}
                placeholder=""
                style={inp}
              />
            </div>
          </div>

          <div className="admin-form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Inventory</label>
              <input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setField('stock', e.target.value)}
                placeholder="0"
                style={inp}
              />
            </div>
            <div>
              <label style={labelStyle}>Category</label>
              <select
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                style={inp}
              >
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#374151', marginTop: '2px' }}>
            <input
              type="checkbox"
              checked={form.visibleInStorefront}
              onChange={(e) => setField('visibleInStorefront', e.target.checked)}
              style={{ width: '15px', height: '15px', accentColor: G }}
            />
            Visible in storefront
          </label>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '10px 20px',
                backgroundColor: saving ? '#6b7280' : G,
                color: '#ffffff',
                border: 'none',
                cursor: saving ? 'not-allowed' : 'pointer',
                fontSize: '13.5px',
                fontWeight: 500,
              }}
            >
              {saving ? 'Saving…' : 'Save product'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              style={{
                padding: '9px 18px',
                backgroundColor: '#ffffff',
                color: '#374151',
                border: '1px solid #d9d7d0',
                cursor: 'pointer',
                fontSize: '13.5px',
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* Right: Products Table */}
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          <h2 style={{ ...headingStyle, margin: 0 }}>Products</h2>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            style={{ ...inp, maxWidth: '220px', padding: '8px 12px' }}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px', minWidth: '620px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                {['PRODUCT', 'CATEGORY', 'PRICE', 'STOCK', 'STATUS', 'ACTIONS'].map((col) => (
                  <th
                    key={col}
                    style={{
                      padding: '10px 10px 12px 0',
                      textAlign: 'left',
                      fontSize: '11px',
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      color: '#6b7280',
                      textTransform: 'uppercase',
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const thumb = getProductImages(p, 0);
                const isEditingStock = stockEditId === p._id;
                const activePrice = p.discountPrice && p.price > p.discountPrice ? p.discountPrice : p.price;

                return (
                  <tr key={p._id} style={{ borderBottom: '1px solid #f0efe9' }}>
                    <td style={{ padding: '14px 12px 14px 0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '42px',
                            height: '42px',
                            backgroundColor: '#f5f4f0',
                            flexShrink: 0,
                            overflow: 'hidden',
                          }}
                        >
                          <img
                            src={thumb}
                            alt={p.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                        <span style={{ fontWeight: 500, color: '#1f2937' }}>{p.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 10px 14px 0', color: '#6b7280', whiteSpace: 'nowrap' }}>
                      {p.category}
                    </td>
                    <td style={{ padding: '14px 10px 14px 0', color: '#1f2937', whiteSpace: 'nowrap' }}>
                      {formatPrice(activePrice)}
                    </td>
                    <td style={{ padding: '14px 10px 14px 0', color: '#1f2937', whiteSpace: 'nowrap' }}>
                      {isEditingStock ? (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <input
                            type="number"
                            min="0"
                            value={stockEditVal}
                            onChange={(e) => setStockEditVal(e.target.value)}
                            style={{ ...inp, width: '64px', padding: '4px 6px', fontSize: '12.5px' }}
                          />
                          <button
                            type="button"
                            onClick={() => handleQuickStockSave(p)}
                            style={linkBtnGreen}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setStockEditId(null)}
                            style={{ ...linkBtnGreen, color: '#6b7280' }}
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        p.stock
                      )}
                    </td>
                    <td style={{ padding: '14px 10px 14px 0', color: p.stock > 0 ? '#1f2937' : '#b91c1c', whiteSpace: 'nowrap' }}>
                      {p.stock > 0 ? 'Active' : 'Out of stock'}
                    </td>
                    <td style={{ padding: '14px 0', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button type="button" onClick={() => startEdit(p)} style={linkBtnGreen}>
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStockEditId(p._id);
                            setStockEditVal(String(p.stock ?? 0));
                          }}
                          style={linkBtnGreen}
                        >
                          Stock
                        </button>
                        <button type="button" onClick={() => handleDelete(p)} style={linkBtnRed}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div style={{ padding: '36px 0', textAlign: 'center', color: '#6b7280', fontSize: '13.5px' }}>
              {search ? `No products matching "${search}"` : 'No products yet.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   CATEGORIES TAB
   ════════════════════════════════════════════════════════════ */
function CategoriesTab({ categories, refresh, onSavedBanner }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditing(null);
    setName('');
    setDescription('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { name, description };
      if (editing) await api.put(`/categories/${editing._id}`, payload);
      else await api.post('/categories', payload);
      onSavedBanner('Changes saved.');
      reset();
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save category');
    } finally {
      setSaving(false);
    }
  };

  const edit = (category) => {
    setEditing(category);
    setName(category.name);
    setDescription(category.description || '');
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete “${category.name}”?`)) return;
    try {
      await api.delete(`/categories/${category._id}`);
      onSavedBanner('Category deleted.');
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete category');
    }
  };

  return (
    <div
      className="admin-categories-layout"
      style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: '24px', alignItems: 'start' }}
    >
      <form onSubmit={submit} style={{ ...cardStyle, display: 'grid', gap: '14px' }}>
        <h2 style={{ ...headingStyle, marginBottom: '4px' }}>{editing ? 'Edit category' : 'Add category'}</h2>
        <div>
          <label style={labelStyle}>Name</label>
          <input
            required
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Category name"
            style={inp}
          />
        </div>
        <div>
          <label style={labelStyle}>Description</label>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Short description (optional)"
            rows={3}
            style={{ ...inp, resize: 'vertical' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
          <button
            disabled={saving}
            type="submit"
            style={{
              padding: '10px 20px',
              background: G,
              color: 'white',
              fontSize: '13.5px',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            {saving ? 'Saving…' : editing ? 'Save category' : 'Add category'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={reset}
              style={{ padding: '9px 16px', border: '1px solid #d9d7d0', background: 'white', fontSize: '13.5px' }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div style={cardStyle}>
        <h2 style={headingStyle}>Categories</h2>
        <div style={{ display: 'grid', gap: '0' }}>
          {categories.map((category, idx) => (
            <article
              key={category._id}
              style={{
                borderBottom: idx < categories.length - 1 ? '1px solid #f0efe9' : 'none',
                padding: '14px 0',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '14px',
                alignItems: 'center',
              }}
            >
              <div>
                <h3 style={{ fontSize: '14.5px', fontWeight: 600, color: '#1f2937', fontFamily: 'Inter, system-ui, sans-serif' }}>
                  {category.name}
                </h3>
                <p style={{ color: '#6b7280', fontSize: '12.5px', marginTop: '3px' }}>
                  {category.description || `${category.productCount || 0} products`}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '14px', flexShrink: 0 }}>
                <button type="button" onClick={() => edit(category)} style={linkBtnGreen}>
                  Edit
                </button>
                <button type="button" onClick={() => remove(category)} style={linkBtnRed}>
                  Delete
                </button>
              </div>
            </article>
          ))}
          {!categories.length && (
            <p style={{ color: '#6b7280', padding: '16px 0', fontSize: '13.5px' }}>
              No categories yet. Add one to organize your products.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   BANNERS & OFFERS TAB
   ════════════════════════════════════════════════════════════ */
const EMPTY_BANNER = { type: 'Banner', title: '', text: '', image: '', link: '', isActive: true };

function BannersTab({ onSavedBanner }) {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(EMPTY_BANNER);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBanners = async () => {
    try {
      const { data } = await api.get('/banners?all=true');
      setBanners(data);
    } catch {
      toast.error('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) {
      toast.error('Title is required');
      return;
    }
    try {
      if (editing) {
        await api.put(`/banners/${editing}`, form);
        setEditing(null);
      } else {
        await api.post('/banners', form);
      }
      onSavedBanner('Changes saved.');
      setForm(EMPTY_BANNER);
      fetchBanners();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleEdit = (b) => {
    setEditing(b._id);
    setForm({ type: b.type, title: b.title, text: b.text, image: b.image, link: b.link, isActive: b.isActive });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    await api
      .delete(`/banners/${id}`)
      .then(() => {
        onSavedBanner('Banner deleted.');
        fetchBanners();
      })
      .catch(() => toast.error('Failed'));
  };

  const toggleActive = async (b) => {
    try {
      await api.put(`/banners/${b._id}`, { ...b, isActive: !b.isActive });
      onSavedBanner('Changes saved.');
      fetchBanners();
    } catch {
      toast.error('Could not update banner');
    }
  };

  return (
    <div
      className="admin-banner-layout"
      style={{ display: 'grid', gridTemplateColumns: 'minmax(290px, 340px) 1fr', gap: '24px', alignItems: 'start' }}
    >
      {/* Left: Form */}
      <div style={cardStyle}>
        <h2 style={headingStyle}>
          {editing ? 'Edit banner' : 'Add banner, offer, or page section'}
        </h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Type</label>
            <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} style={inp}>
              <option>Banner</option>
              <option>Offer</option>
              <option>Section</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              style={inp}
              placeholder=""
            />
          </div>
          <div>
            <label style={labelStyle}>Text</label>
            <textarea
              value={form.text}
              onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
              rows={3}
              style={{ ...inp, resize: 'vertical' }}
              placeholder=""
            />
          </div>
          <div>
            <label style={labelStyle}>Image URL</label>
            <input
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              style={inp}
              placeholder="https://…"
            />
          </div>
          <div>
            <label style={labelStyle}>Link URL</label>
            <input
              value={form.link}
              onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
              style={inp}
              placeholder="/shop"
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#374151' }}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              style={{ width: '15px', height: '15px', accentColor: G }}
            />
            Active (show on site)
          </label>
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                backgroundColor: G,
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13.5px',
                fontWeight: 500,
              }}
            >
              {editing ? 'Save banner' : 'Add banner'}
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(EMPTY_BANNER);
                }}
                style={{
                  padding: '9px 16px',
                  border: '1px solid #d9d7d0',
                  background: 'white',
                  fontSize: '13.5px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Right: Site Content List */}
      <div style={cardStyle}>
        <h2 style={headingStyle}>Site content</h2>
        {loading ? (
          <p style={{ color: '#6b7280', fontSize: '13px' }}>Loading…</p>
        ) : banners.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#9ca3af' }}>
            <Image size={32} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
            <p style={{ fontSize: '13px' }}>No banners yet. Add your first one.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {banners.map((b, i) => (
              <div
                key={b._id}
                style={{
                  padding: '16px 0',
                  borderBottom: i < banners.length - 1 ? '1px solid #f0efe9' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                {b.image ? (
                  <img
                    src={b.image}
                    alt={b.title}
                    style={{ width: '56px', height: '56px', objectFit: 'cover', flexShrink: 0, backgroundColor: '#f5f4f0' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '56px',
                      height: '56px',
                      backgroundColor: '#f5f4f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Image size={20} style={{ color: '#9ca3af' }} />
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '10.5px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280', marginBottom: '4px' }}>
                    {b.type} · {b.isActive ? 'ACTIVE' : 'HIDDEN'}
                  </p>
                  <p style={{ fontSize: '15px', fontWeight: 600, color: '#1a1a1a', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {b.title}
                  </p>
                  {b.text && (
                    <p style={{ fontSize: '13px', color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {b.text}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '14px', flexShrink: 0 }}>
                  <button type="button" onClick={() => toggleActive(b)} style={linkBtnGreen}>
                    {b.isActive ? 'Hide' : 'Show'}
                  </button>
                  <button type="button" onClick={() => handleEdit(b)} style={linkBtnGreen}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(b._id)} style={linkBtnRed}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   ORDERS TAB
   ════════════════════════════════════════════════════════════ */
const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed'];

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders');
      setOrders(data);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (id, field, value) => {
    try {
      await api.put(`/orders/${id}/status`, { [field]: value });
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, [field]: value } : o)));
      toast.success('Order updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ ...headingStyle, marginBottom: '6px' }}>Customer orders</h2>
          <p style={{ fontSize: '13px', color: '#6b7280' }}>
            Demo checkout is enabled. New orders are recorded as payment completed.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOrders}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            border: '1px solid #d9d7d0',
            background: '#ffffff',
            cursor: 'pointer',
            fontSize: '13px',
            color: '#374151',
          }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#9ca3af' }}>Loading orders…</div>
      ) : orders.length === 0 ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#9ca3af' }}>
          <p style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px', color: '#4b5563' }}>No orders yet</p>
          <p style={{ fontSize: '13px' }}>Orders placed by customers will appear here.</p>
        </div>
      ) : (
        <div className="admin-orders-table" style={{ marginTop: '12px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '140px 1fr 110px 130px 110px 150px',
              gap: '0',
              borderBottom: `1px solid ${BORDER}`,
              padding: '10px 0',
            }}
          >
            {['ORDER', 'CUSTOMER / ADDRESS', 'TOTAL', 'PAYMENT', 'STATUS', 'UPDATE STATUS'].map((h) => (
              <span
                key={h}
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                }}
              >
                {h}
              </span>
            ))}
          </div>

          {orders.map((order, i) => {
            const created =
              new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              }) +
              ', ' +
              new Date(order.createdAt).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              });

            return (
              <div
                key={order._id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr 110px 130px 110px 150px',
                  gap: '0',
                  padding: '16px 0',
                  borderBottom: i < orders.length - 1 ? '1px solid #f0efe9' : 'none',
                  alignItems: 'center',
                }}
              >
                <div>
                  <p style={{ fontWeight: 600, color: G, fontSize: '13px', textDecoration: 'underline' }}>
                    #{order._id.slice(-4).toUpperCase()}
                  </p>
                  <p style={{ fontSize: '11.5px', color: '#6b7280', marginTop: '3px' }}>{created}</p>
                </div>

                <div style={{ paddingRight: '12px' }}>
                  <p style={{ fontSize: '13.5px', fontWeight: 600, color: '#1a1a1a' }}>
                    {order.user?.name || 'Unknown'}
                  </p>
                  <p style={{ fontSize: '12.5px', color: '#6b7280' }}>
                    {order.user?.email}
                    {order.phone ? ` · +${order.phone}` : ''}
                  </p>
                  {order.shippingAddress?.city && (
                    <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                      {[
                        order.shippingAddress.address,
                        order.shippingAddress.city,
                        order.shippingAddress.state,
                        order.shippingAddress.zipCode,
                        order.shippingAddress.country,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  )}
                </div>

                <p style={{ fontSize: '14px', fontWeight: 500, color: '#1a1a1a' }}>
                  {formatPrice(order.totalPrice)}
                </p>

                <div>
                  <select
                    value={order.paymentStatus}
                    onChange={(e) => updateStatus(order._id, 'paymentStatus', e.target.value)}
                    style={{
                      padding: '6px 10px',
                      border: '1px solid #d9d7d0',
                      fontSize: '12.5px',
                      outline: 'none',
                      cursor: 'pointer',
                      backgroundColor: '#ffffff',
                    }}
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <span style={{ fontSize: '13px', color: '#1f2937' }}>{order.orderStatus}</span>

                <div>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => updateStatus(order._id, 'orderStatus', e.target.value)}
                    style={{
                      padding: '6px 10px',
                      border: '1px solid #d9d7d0',
                      fontSize: '12.5px',
                      outline: 'none',
                      cursor: 'pointer',
                      backgroundColor: '#ffffff',
                    }}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   MAIN ADMIN DASHBOARD
   ════════════════════════════════════════════════════════════ */
export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products');
  const [savedMessage, setSavedMessage] = useState('');

  const showSavedBanner = useCallback((msg) => {
    setSavedMessage(msg);
  }, []);

  useEffect(() => {
    if (!savedMessage) return undefined;
    const t = setTimeout(() => setSavedMessage(''), 4000);
    return () => clearTimeout(t);
  }, [savedMessage]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, categoryRes, usersRes] = await Promise.all([
        api.get('/products?limit=200'),
        api.get('/categories'),
        api.get('/auth/users').catch(() => ({ data: [] })),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(categoryRes.data || []);
      const allUsers = Array.isArray(usersRes.data) ? usersRes.data : [];
      setCustomerCount(allUsers.filter((u) => u.role !== 'admin').length);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const outOfStockCount = products.filter((p) => (Number(p.stock) || 0) === 0).length;

  const TABS = [
    { id: 'products', label: 'Products', icon: <Package size={15} /> },
    { id: 'categories', label: 'Categories', icon: <Tag size={15} /> },
    { id: 'banners', label: 'Banners & offers', icon: <Image size={15} /> },
    { id: 'orders', label: 'Orders', icon: <ClipboardList size={15} /> },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f7f6f2', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* ── Top Header Bar ── */}
      <header
        style={{
          backgroundColor: '#1d3d24',
          padding: '0 clamp(16px, 3vw, 40px)',
          display: 'flex',
          alignItems: 'center',
          height: '66px',
        }}
      >
        <div style={{ flex: 1 }}>
          <p
            style={{
              fontSize: '10px',
              color: 'rgba(255,255,255,0.72)',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              lineHeight: 1.3,
            }}
          >
            FLACIO STORE
          </p>
          <p
            style={{
              fontSize: '21px',
              fontWeight: 400,
              color: '#ffffff',
              fontFamily: '"Playfair Display", Georgia, serif',
              lineHeight: 1.2,
            }}
          >
            Admin panel
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.9)', fontWeight: 400 }}>
            {user?.name}
          </span>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              border: 'none',
              background: 'transparent',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '13.5px',
            }}
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </header>

      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px 24px 56px' }}>
        {/* View storefront link */}
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            fontSize: '13.5px',
            color: '#34483a',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            marginBottom: '20px',
            fontWeight: 400,
          }}
        >
          <ArrowLeft size={14} /> View storefront
        </button>

        {/* Optional Saved Confirmation Banner */}
        {savedMessage && (
          <div
            role="status"
            style={{
              padding: '13px 18px',
              backgroundColor: '#eef8ee',
              border: '1px solid #cce6cc',
              color: G,
              fontSize: '13.5px',
              marginBottom: '18px',
            }}
          >
            {savedMessage}
          </div>
        )}

        {/* ── 4 Stat Cards ── */}
        <div
          className="admin-stats"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '16px',
            marginBottom: '28px',
          }}
        >
          {[
            { label: 'PRODUCTS', value: products.length },
            { label: 'CATEGORIES', value: categories.length },
            { label: 'CUSTOMERS', value: customerCount },
            { label: 'OUT OF STOCK', value: outOfStockCount },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: '#ffffff',
                border: `1px solid ${BORDER}`,
                padding: '20px 22px',
              }}
            >
              <p
                style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  fontWeight: 500,
                  letterSpacing: '0.09em',
                  marginBottom: '10px',
                  textTransform: 'uppercase',
                }}
              >
                {s.label}
              </p>
              <p
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontSize: '30px',
                  fontWeight: 400,
                  color: '#1a1a1a',
                  lineHeight: 1,
                }}
              >
                {loading ? '…' : s.value}
              </p>
            </div>
          ))}
        </div>

        {/* ── Tab Bar ── */}
        <div
          role="tablist"
          aria-label="Admin sections"
          style={{
            display: 'flex',
            borderBottom: '1px solid #e2e0d8',
            gap: '8px',
            marginBottom: '24px',
            overflowX: 'auto',
          }}
        >
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 18px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '13.5px',
                  fontWeight: active ? 600 : 400,
                  color: active ? '#1a1a1a' : '#6b7280',
                  borderBottom: `2px solid ${active ? G : 'transparent'}`,
                  marginBottom: '-1px',
                  whiteSpace: 'nowrap',
                }}
              >
                {t.icon} {t.label}
              </button>
            );
          })}
        </div>

        {/* ── Active Tab Content ── */}
        {activeTab === 'products' && (
          <ProductsTab
            products={products}
            categories={categories}
            onRefresh={fetchData}
            onSavedBanner={showSavedBanner}
          />
        )}
        {activeTab === 'categories' && (
          <CategoriesTab
            categories={categories}
            refresh={fetchData}
            onSavedBanner={showSavedBanner}
          />
        )}
        {activeTab === 'banners' && <BannersTab onSavedBanner={showSavedBanner} />}
        {activeTab === 'orders' && <OrdersTab />}
      </div>
    </div>
  );
}
