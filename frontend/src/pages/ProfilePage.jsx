import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { User, MapPin, ShoppingCart, LogOut, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatPrice } from '../utils/helpers';

const C = {
  green: '#224229', greenLt: '#e8f0e9', cream: '#faf8f4',
  border: '#e5e7eb', gray: '#6b7280', red: '#ef4444',
};

const inputStyle = {
  width: '100%', padding: '11px 14px', border: `1.5px solid ${C.border}`,
  fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  backgroundColor: 'white', transition: 'border-color 0.2s',
};

export default function ProfilePage() {
  const { user, dispatch, logout } = useAuth();
  const { cartCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState(searchParams.get('tab') === 'orders' ? 'orders' : 'info');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);

  // Info form
  const [infoForm, setInfoForm] = useState({ name: '', email: '', password: '' });
  // Address form
  const [addrForm, setAddrForm] = useState({ street: '', city: '', state: '', zipCode: '', country: 'India' });

  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setProfile(data);
      setInfoForm({ name: data.name, email: data.email, password: '' });
      if (data.shippingAddress) setAddrForm(data.shippingAddress);
    } catch { toast.error('Failed to load profile'); }
  }, []);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProfile();
    api.get('/orders/mine').then(({ data }) => setOrders(data)).catch(() => {});
  }, [user, navigate, fetchProfile]);

  const saveInfo = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name: infoForm.name, email: infoForm.email };
      if (infoForm.password) payload.password = infoForm.password;
      const { data } = await api.put('/auth/profile', payload);
      dispatch({ type: 'UPDATE_USER', payload: { name: data.name, email: data.email, token: data.token } });
      setInfoForm(f => ({ ...f, password: '' }));
      toast.success('Profile updated! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/auth/profile', { shippingAddress: addrForm });
      toast.success('Address saved! 📦');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    } finally { setLoading(false); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  if (!user) return null;

  const memberSince = profile
    ? new Date(profile.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  const avatarLetter = (user.name || 'U')[0].toUpperCase();

  return (
    <div style={{ backgroundColor: C.cream, minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>

        {/* Header Card */}
        <div style={{ backgroundColor: 'white', border: `1px solid ${C.border}`, marginBottom: '24px', padding: '32px', display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 700, color: 'white', flexShrink: 0 }}>
            {avatarLetter}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.6rem', color: '#1a1a1a', marginBottom: '4px' }}>{user.name}</h1>
            <p style={{ fontSize: '14px', color: C.gray, marginBottom: '8px' }}>{user.email}</p>
            <p style={{ fontSize: '12px', color: C.gray }}>Member since {memberSince}</p>
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center', padding: '12px 20px', backgroundColor: C.greenLt, minWidth: '80px' }}>
              <p style={{ fontSize: '22px', fontWeight: 700, color: C.green }}>{cartCount}</p>
              <p style={{ fontSize: '11px', color: C.gray, marginTop: '2px' }}>In Cart</p>
            </div>
            <div style={{ textAlign: 'center', padding: '12px 20px', backgroundColor: '#fef2f2', minWidth: '80px' }}>
              <p style={{ fontSize: '22px', fontWeight: 700, color: '#ef4444' }}>{wishlistItems.length}</p>
              <p style={{ fontSize: '11px', color: C.gray, marginTop: '2px' }}>Wishlist</p>
            </div>
          </div>
          <button onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', border: `1.5px solid ${C.border}`, background: 'none', cursor: 'pointer', fontSize: '13px', color: C.gray }}>
            <LogOut size={15} /> Logout
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: `2px solid ${C.border}`, marginBottom: '24px' }}>
          {[
            { id: 'info', label: 'Personal Info', icon: <User size={15} /> },
            { id: 'address', label: 'Shipping Address', icon: <MapPin size={15} /> },
            { id: 'orders', label: 'My Orders', icon: <ShoppingCart size={15} /> },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '12px 24px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600, color: tab === t.id ? C.green : C.gray, borderBottom: `2px solid ${tab === t.id ? C.green : 'transparent'}`, marginBottom: '-2px', transition: 'all 0.2s' }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ backgroundColor: 'white', border: `1px solid ${C.border}`, padding: '32px' }}>
          {tab === 'info' && (
            <form onSubmit={saveInfo} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '500px' }}>
              <div>
                <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', marginBottom: '20px', color: '#1a1a1a' }}>Personal Information</h2>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Full Name</label>
                <input type="text" value={infoForm.name} onChange={e => setInfoForm(f => ({ ...f, name: e.target.value }))} required style={inputStyle}
                  onFocus={e => e.target.style.borderColor = C.green}
                  onBlur={e => e.target.style.borderColor = C.border} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Email Address</label>
                <input type="email" value={infoForm.email} onChange={e => setInfoForm(f => ({ ...f, email: e.target.value }))} required style={inputStyle}
                  onFocus={e => e.target.style.borderColor = C.green}
                  onBlur={e => e.target.style.borderColor = C.border} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>New Password <span style={{ color: C.gray, fontWeight: 400 }}>(leave blank to keep current)</span></label>
                <input type="password" value={infoForm.password} onChange={e => setInfoForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = C.green}
                  onBlur={e => e.target.style.borderColor = C.border} />
              </div>
              <button type="submit" disabled={loading}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '13px 28px', backgroundColor: loading ? '#9ca3af' : C.green, color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600, alignSelf: 'flex-start' }}>
                <Save size={15} /> {loading ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          )}

          {tab === 'address' && (
            <form onSubmit={saveAddress} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '500px' }}>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: '#1a1a1a' }}>Shipping Address</h2>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Street Address</label>
                <input type="text" value={addrForm.street} onChange={e => setAddrForm(f => ({ ...f, street: e.target.value }))} placeholder="123, Main Street" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = C.green}
                  onBlur={e => e.target.style.borderColor = C.border} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>City</label>
                  <input type="text" value={addrForm.city} onChange={e => setAddrForm(f => ({ ...f, city: e.target.value }))} placeholder="Mumbai" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = C.green}
                    onBlur={e => e.target.style.borderColor = C.border} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>State</label>
                  <input type="text" value={addrForm.state} onChange={e => setAddrForm(f => ({ ...f, state: e.target.value }))} placeholder="Maharashtra" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = C.green}
                    onBlur={e => e.target.style.borderColor = C.border} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>PIN Code</label>
                  <input type="text" value={addrForm.zipCode} onChange={e => setAddrForm(f => ({ ...f, zipCode: e.target.value }))} placeholder="400001" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = C.green}
                    onBlur={e => e.target.style.borderColor = C.border} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Country</label>
                  <input type="text" value={addrForm.country} onChange={e => setAddrForm(f => ({ ...f, country: e.target.value }))} style={inputStyle}
                    onFocus={e => e.target.style.borderColor = C.green}
                    onBlur={e => e.target.style.borderColor = C.border} />
                </div>
              </div>
              <button type="submit" disabled={loading}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '13px 28px', backgroundColor: loading ? '#9ca3af' : C.green, color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600, alignSelf: 'flex-start' }}>
                <Save size={15} /> {loading ? 'Saving…' : 'Save Address'}
              </button>
            </form>
          )}

          {tab === 'orders' && (
            <section>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', marginBottom: '20px' }}>Order history</h2>
              {orders.length ? <div style={{ display: 'grid', gap: 12 }}>
                {orders.map((order) => <article key={order._id} style={{ border: `1px solid ${C.border}`, padding: 18, display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                  <div><p style={{ fontSize: 12, color: C.gray }}>Order {order._id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                    <p style={{ marginTop: 7, fontWeight: 600 }}>{order.orderItems.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p>
                    <p style={{ color: C.gray, fontSize: 12, marginTop: 6 }}>Payment: {order.paymentStatus}</p></div>
                  <div style={{ textAlign: 'right' }}><strong style={{ color: C.green }}>{formatPrice(order.totalPrice)}</strong><p style={{ color: C.gray, fontSize: 12, marginTop: 6 }}>{order.orderStatus}</p></div>
                </article>)}
              </div> : <p style={{ color: C.gray }}>You haven’t placed an order yet. <button onClick={() => navigate('/shop')} style={{ color: C.green, textDecoration: 'underline' }}>Explore the shop</button></p>}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
