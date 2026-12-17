import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';
import { getProductImages } from '../utils/referenceImages';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const { items, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddAllToCart = () => {
    if (items.length === 0) return;
    items.forEach(p => addToCart(p, 1));
    toast.success(`${items.length} items added to cart! 🛒`);
  };

  if (items.length === 0) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: '48px 24px' }}>
      <Heart size={64} style={{ color: '#d1d5db', marginBottom: '24px' }} />
      <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#1a1a1a', marginBottom: '12px' }}>Your wishlist is empty</h2>
      <p style={{ color: '#6b7280', marginBottom: '32px', fontSize: '15px' }}>Save plants you love and come back to them anytime 🌱</p>
      <Link to="/shop" style={{ padding: '14px 36px', backgroundColor: '#224229', color: 'white', fontSize: '14px', fontWeight: 600, textDecoration: 'none', letterSpacing: '0.05em' }}>
        Browse Plants
      </Link>
    </div>
  );

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#1a1a1a', marginBottom: '4px' }}>My Wishlist</h1>
          <p style={{ fontSize: '14px', color: '#6b7280' }}>{items.length} {items.length === 1 ? 'item' : 'items'} saved</p>
        </div>
        <button onClick={handleAddAllToCart}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', backgroundColor: '#224229', color: 'white', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600, letterSpacing: '0.03em' }}>
          <ShoppingCart size={16} /> Add All to Cart
        </button>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px' }}>
        {items.map((product) => {
          const price = product.discountPrice || product.price;
          const discount = product.discountPrice && product.price > product.discountPrice
            ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;
          return (
            <div key={product._id} style={{ backgroundColor: 'white', border: '1px solid #f3f4f6', position: 'relative', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              {/* Remove button */}
              <button onClick={() => toggleWishlist(product)}
                style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 10, width: '32px', height: '32px', backgroundColor: 'white', borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', color: '#ef4444' }}>
                <Trash2 size={14} />
              </button>

              {discount > 0 && (
                <div style={{ position: 'absolute', top: '10px', left: '10px', zIndex: 10, backgroundColor: '#c4714e', color: 'white', fontSize: '10px', fontWeight: 700, padding: '3px 7px' }}>
                  -{discount}%
                </div>
              )}

              {/* Image */}
              <Link to={`/product/${product._id}`}>
                <div style={{ aspectRatio: '3/4', overflow: 'hidden', backgroundColor: '#f8f8f6' }}>
                  <img src={getProductImages(product, 0)}
                    alt={product.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
                    onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                    onMouseLeave={e => e.target.style.transform = 'scale(1)'} />
                </div>
              </Link>

              {/* Info */}
              <div style={{ padding: '14px' }}>
                <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>{product.category}</p>
                <Link to={`/product/${product._id}`} style={{ textDecoration: 'none' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#1a1a1a', marginBottom: '8px', lineHeight: 1.4 }}>{product.name}</h3>
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: '#224229' }}>{formatPrice(price)}</span>
                  {product.discountPrice && (
                    <span style={{ fontSize: '12px', color: '#9ca3af', textDecoration: 'line-through' }}>{formatPrice(product.price)}</span>
                  )}
                </div>
                <button onClick={() => addToCart(product, 1)} disabled={product.stock === 0}
                  style={{ width: '100%', padding: '10px', backgroundColor: product.stock === 0 ? '#e5e7eb' : '#224229', color: product.stock === 0 ? '#9ca3af' : 'white', border: 'none', cursor: product.stock === 0 ? 'not-allowed' : 'pointer', fontSize: '13px', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <ShoppingCart size={14} />
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
