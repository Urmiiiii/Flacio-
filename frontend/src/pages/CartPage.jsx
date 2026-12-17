import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import { getProductImages } from '../utils/referenceImages';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const getProduct = (item) => item.product || item;
  const getPrice = (item) => {
    const p = getProduct(item);
    return p.discountPrice || p.price || 0;
  };
  const getId = (item) => {
    const p = getProduct(item);
    return p._id;
  };

  const shipping = cartTotal >= 999 ? 0 : 99;
  const totalSavings = items.reduce((sum, item) => {
    const p = getProduct(item);
    if (p.discountPrice && p.price > p.discountPrice) {
      return sum + (p.price - p.discountPrice) * item.quantity;
    }
    return sum;
  }, 0);
  const grandTotal = cartTotal + shipping;

  const handleCheckout = () => {
    if (!user) navigate('/login', { state: { from: { pathname: '/checkout' } } });
    else navigate('/checkout');
  };

  if (items.length === 0) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: '48px 24px' }}>
      <ShoppingBag size={72} style={{ color: '#d1d5db', marginBottom: '24px' }} />
      <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: '#1a1a1a', marginBottom: '12px' }}>Your cart is empty</h2>
      <p style={{ color: '#6b7280', marginBottom: '32px', fontSize: '15px' }}>Looks like you haven't added any plants yet 🌱</p>
      <Link to="/shop" style={{ padding: '14px 40px', backgroundColor: '#224229', color: 'white', fontSize: '14px', fontWeight: 600, textDecoration: 'none', letterSpacing: '0.05em' }}>
        Continue Shopping
      </Link>
    </div>
  );

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 24px' }}>
      <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: '#1a1a1a', marginBottom: '32px' }}>Shopping Cart</h1>

      <div className="cart-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '32px', alignItems: 'start' }}>

        {/* ── LEFT: Cart Items ── */}
        <div>
          {/* Header Row */}
          <div className="cart-table-head" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 36px', gap: '12px', padding: '10px 0', borderBottom: '2px solid #e5e7eb', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#9ca3af' }}>
            <span>Product</span>
            <span style={{ textAlign: 'center' }}>Price</span>
            <span style={{ textAlign: 'center' }}>Quantity</span>
            <span style={{ textAlign: 'center' }}>Subtotal</span>
            <span />
          </div>

          {/* Items */}
          {items.map((item, idx) => {
            const prod = getProduct(item);
            const price = getPrice(item);
            const pid = getId(item);
            return (
              <div key={`${pid}-${idx}`} className="cart-line" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 36px', gap: '12px', padding: '20px 0', borderBottom: '1px solid #f3f4f6', alignItems: 'center' }}>
                {/* Product info */}
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <div style={{ width: '78px', height: '78px', flexShrink: 0, overflow: 'hidden', backgroundColor: '#f8f8f6' }}>
                    <img src={getProductImages(prod, 0)} alt={prod.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div>
                    <Link to={`/product/${pid}`} style={{ fontSize: '14px', fontWeight: 600, color: '#1a1a1a', textDecoration: 'none', display: 'block', marginBottom: '4px' }}>{prod.name}</Link>
                    <p style={{ fontSize: '12px', color: '#9ca3af' }}>{prod.category}</p>
                    {prod.stock > 0 && prod.stock <= 5 && (
                      <p style={{ fontSize: '11px', color: '#f97316', marginTop: '3px', fontWeight: 600 }}>Only {prod.stock} left!</p>
                    )}
                  </div>
                </div>

                {/* Price */}
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>{formatPrice(price)}</span>
                  {prod.discountPrice && (
                    <span style={{ display: 'block', fontSize: '11px', color: '#9ca3af', textDecoration: 'line-through' }}>{formatPrice(prod.price)}</span>
                  )}
                </div>

                {/* Quantity */}
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #d1d5db' }}>
                    <button onClick={() => { if (item.quantity > 1) updateQuantity(pid, item.quantity - 1); }}
                      disabled={item.quantity <= 1}
                      style={{ width: '32px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer', color: item.quantity <= 1 ? '#d1d5db' : '#374151' }}>
                      <Minus size={13} />
                    </button>
                    <span style={{ width: '36px', textAlign: 'center', fontSize: '14px', fontWeight: 600 }}>{item.quantity}</span>
                    <button onClick={() => updateQuantity(pid, item.quantity + 1)} disabled={prod.stock !== undefined && item.quantity >= prod.stock}
                      style={{ width: '32px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: prod.stock !== undefined && item.quantity >= prod.stock ? 'not-allowed' : 'pointer', color: prod.stock !== undefined && item.quantity >= prod.stock ? '#d1d5db' : '#374151' }}>
                      <Plus size={13} />
                    </button>
                  </div>
                </div>

                {/* Subtotal */}
                <div style={{ textAlign: 'center', fontSize: '14px', fontWeight: 700, color: '#224229' }}>
                  {formatPrice(price * item.quantity)}
                </div>

                {/* Remove */}
                <button onClick={() => removeFromCart(pid)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', transition: 'color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                  onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}>
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}

          {/* Footer actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <Link to="/shop" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#224229', textDecoration: 'none', fontWeight: 500 }}>
              <ArrowLeft size={16} /> Continue Shopping
            </Link>
            <button onClick={() => { clearCart(); toast.success('Cart cleared'); }}
              style={{ fontSize: '13px', color: '#6b7280', background: 'none', border: '1px solid #d1d5db', padding: '8px 16px', cursor: 'pointer' }}>
              Clear Cart
            </button>
          </div>
        </div>

        {/* ── RIGHT: Order Summary ── */}
        <div style={{ position: 'sticky', top: '90px', backgroundColor: 'white', border: '1px solid #e5e7eb', padding: '28px' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: '#1a1a1a', marginBottom: '24px' }}>Order Summary</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#374151' }}>
              <span>Items ({items.reduce((s, i) => s + i.quantity, 0)})</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#374151' }}>
              <span>Shipping</span>
              <span style={{ color: shipping === 0 ? '#22c55e' : '#374151' }}>{shipping === 0 ? 'FREE 🎉' : formatPrice(shipping)}</span>
            </div>
            {totalSavings > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#22c55e', fontWeight: 500 }}>
                <span>You save</span>
                <span>-{formatPrice(totalSavings)}</span>
              </div>
            )}
            {shipping > 0 && (
              <p style={{ fontSize: '12px', color: '#9ca3af', backgroundColor: '#faf8f4', padding: '8px 12px' }}>
                Add {formatPrice(999 - cartTotal)} more for free shipping!
              </p>
            )}
          </div>

          <div style={{ borderTop: '2px solid #e5e7eb', paddingTop: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 700, color: '#1a1a1a' }}>Total</span>
              <span style={{ fontSize: '20px', fontWeight: 800, color: '#224229' }}>{formatPrice(grandTotal)}</span>
            </div>
          </div>

          <button onClick={handleCheckout}
            style={{ width: '100%', padding: '16px', backgroundColor: '#224229', color: 'white', border: 'none', cursor: 'pointer', fontSize: '15px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '12px', transition: 'background-color 0.2s' }}
            onMouseEnter={e => e.target.style.backgroundColor = '#1a3320'}
            onMouseLeave={e => e.target.style.backgroundColor = '#224229'}>
            Proceed to Checkout
          </button>

          <Link to="/shop" style={{ display: 'block', textAlign: 'center', fontSize: '13px', color: '#6b7280', textDecoration: 'none' }}>
            Continue Shopping
          </Link>

          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #f3f4f6' }}>
            <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center' }}>💳 Secure checkout · 🔒 SSL encrypted</p>
          </div>
        </div>
      </div>
    </div>
  );
}
