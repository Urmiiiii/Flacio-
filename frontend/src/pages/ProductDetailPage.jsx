import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Heart, ShoppingCart, ArrowLeft, Sun, Droplets, Leaf, Star, Minus, Plus } from 'lucide-react';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice } from '../utils/helpers';
import ProductCard from '../components/ui/ProductCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { getProductImages } from '../utils/referenceImages';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [mainImg, setMainImg] = useState('');
  const [showDesc, setShowDesc] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');
    setQty(1);
    api.get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setMainImg(getProductImages(data, 0) || '');
        return api.get(`/products?category=${encodeURIComponent(data.category)}&limit=5`);
      })
      .then(({ data }) => {
        setRelated(data.products?.filter(p => p._id !== id).slice(0, 4) || []);
      })
      .catch(() => setError('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ padding: '80px', display: 'flex', justifyContent: 'center' }}><LoadingSpinner /></div>;
  if (error || !product) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <p style={{ fontSize: '48px', marginBottom: '16px' }}>🌿</p>
      <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', marginBottom: '12px' }}>Product not found</h2>
      <Link to="/shop" style={{ color: '#224229', fontWeight: 600 }}>Back to Shop</Link>
    </div>
  );

  const displayPrice = product.discountPrice || product.price;
  const discount = product.discountPrice && product.price > product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;
  const wishlisted = isWishlisted(product._id);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Back button */}
      <button onClick={() => navigate(-1)}
        style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '28px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: '#6b7280' }}>
        <ArrowLeft size={16} /> Back
      </button>

      {/* Main Grid */}
      <div className="product-detail-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', marginBottom: '64px' }}>

        {/* ── LEFT: Image Gallery ── */}
        <div>
          {/* Main image */}
          <div style={{ aspectRatio: '4/5', overflow: 'hidden', backgroundColor: '#f8f8f6', marginBottom: '12px' }}>
            <img src={mainImg || getProductImages(product, 0)}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.3s' }} />
          </div>
          {/* Thumbnails */}
          {getProductImages(product, 1) !== getProductImages(product, 0) && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {[getProductImages(product, 0), getProductImages(product, 1)].map((img, i) => (
                <button key={i} onClick={() => setMainImg(img)}
                  style={{ width: '72px', height: '72px', overflow: 'hidden', border: `2px solid ${mainImg === img ? '#224229' : '#e5e7eb'}`, background: 'none', cursor: 'pointer', padding: 0, flexShrink: 0 }}>
                  <img src={img} alt={`View ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: Product Info ── */}
        <div>
          {/* Category + badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <p style={{ fontSize: '12px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{product.category}</p>
            {discount > 0 && <span style={{ backgroundColor: '#c4714e', color: 'white', fontSize: '10px', fontWeight: 700, padding: '3px 7px' }}>-{discount}%</span>}
            {product.isFeatured && !discount && <span style={{ backgroundColor: '#224229', color: 'white', fontSize: '10px', fontWeight: 700, padding: '3px 7px' }}>FEATURED</span>}
            {product.isBestSeller && <span style={{ backgroundColor: '#f59e0b', color: 'white', fontSize: '10px', fontWeight: 700, padding: '3px 7px' }}>BESTSELLER</span>}
          </div>

          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: '#1a1a1a', marginBottom: '12px', lineHeight: 1.2 }}>
            {product.name}
          </h1>

          {/* Rating */}
          {product.rating > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', gap: '2px' }}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={15} style={{ color: i < Math.round(product.rating) ? '#f59e0b' : '#d1d5db', fill: i < Math.round(product.rating) ? '#f59e0b' : 'none' }} />
                ))}
              </div>
              <span style={{ fontSize: '13px', color: '#6b7280' }}>{product.rating} ({product.numReviews} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '16px' }}>
            <span style={{ fontSize: '2rem', fontWeight: 800, color: '#224229' }}>{formatPrice(displayPrice)}</span>
            {product.discountPrice && (
              <span style={{ fontSize: '1.1rem', color: '#9ca3af', textDecoration: 'line-through' }}>{formatPrice(product.price)}</span>
            )}
          </div>

          {/* Short description */}
          {product.shortDescription && (
            <p style={{ fontSize: '15px', color: '#6b7280', lineHeight: 1.7, marginBottom: '20px' }}>{product.shortDescription}</p>
          )}

          {/* Stock status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: product.stock > 0 ? '#16a34a' : '#dc2626', flexShrink: 0 }} />
            <span style={{ fontSize: '13px', fontWeight: 600, color: product.stock > 0 ? '#16a34a' : '#dc2626' }}>
              {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
            </span>
          </div>

          {/* Care Info */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '28px', padding: '20px', backgroundColor: '#f0f5f0' }}>
            {[
              { icon: <Sun size={18} style={{ color: '#224229' }} />, label: 'Light', val: product.light },
              { icon: <Droplets size={18} style={{ color: '#224229' }} />, label: 'Water', val: product.water },
              { icon: <Leaf size={18} style={{ color: '#224229' }} />, label: 'Care', val: product.careLevel },
            ].map(item => (
              <div key={item.label} style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>{item.icon}</div>
                <p style={{ fontSize: '10px', color: '#9ca3af', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '2px' }}>{item.label}</p>
                <p style={{ fontSize: '12px', fontWeight: 600, color: '#374151' }}>{item.val}</p>
              </div>
            ))}
          </div>

          {/* Qty + Actions */}
          {product.stock > 0 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '14px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #d1d5db' }}>
                  <button onClick={() => setQty(q => Math.max(1, q - 1))}
                    style={{ width: '42px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: '#374151' }}>
                    <Minus size={16} />
                  </button>
                  <span style={{ width: '48px', textAlign: 'center', fontSize: '16px', fontWeight: 700 }}>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    style={{ width: '42px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: '#374151' }}>
                    <Plus size={16} />
                  </button>
                </div>
                <button onClick={() => addToCart(product, qty)}
                  style={{ flex: 1, minWidth: '180px', padding: '14px 24px', backgroundColor: '#224229', color: 'white', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', letterSpacing: '0.05em' }}>
                  <ShoppingCart size={16} /> Add to Cart
                </button>
              </div>
              <button onClick={() => toggleWishlist(product)}
                style={{ width: '100%', padding: '13px 24px', border: `1.5px solid ${wishlisted ? '#ef4444' : '#224229'}`, color: wishlisted ? '#ef4444' : '#224229', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}>
                <Heart size={16} fill={wishlisted ? '#ef4444' : 'none'} />
                {wishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
              </button>
            </>
          )}

          {/* Description Accordion */}
          <div style={{ marginTop: '24px', borderTop: '1px solid #e5e7eb' }}>
            <button onClick={() => setShowDesc(!showDesc)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '16px 0', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600, color: '#1a1a1a' }}>
              <span>Product Description</span>
              <span style={{ fontSize: '20px', color: '#224229', lineHeight: 1 }}>{showDesc ? '−' : '+'}</span>
            </button>
            {showDesc && <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: 1.8, paddingBottom: '16px' }}>{product.description}</p>}
          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {product.tags.map(tag => (
                <span key={tag} style={{ padding: '4px 10px', backgroundColor: '#f3f4f6', fontSize: '12px', color: '#6b7280', borderRadius: '2px' }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: '#1a1a1a', marginBottom: '28px' }}>You Might Also Like</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
            {related.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
