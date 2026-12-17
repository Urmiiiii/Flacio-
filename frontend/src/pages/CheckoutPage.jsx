import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';

const inputStyle = { width: '100%', padding: '12px 14px', border: '1px solid #d9ddd6', background: '#fff', fontSize: '14px' };
const blankAddress = { street: '', city: '', state: '', zipCode: '', country: 'India' };
const loadRazorpay = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

export function OrderSuccessPage() {
  const { id } = useParams();
  return <section style={{ minHeight: '55vh', display: 'grid', placeItems: 'center', padding: '48px 24px', textAlign: 'center' }}>
    <div><p style={{ color: '#557a5f', letterSpacing: '.18em', textTransform: 'uppercase', fontSize: '12px' }}>Order confirmed</p>
      <h1 style={{ fontSize: '42px', fontWeight: 400, margin: '12px 0' }}>Thank you for your order</h1>
      <p style={{ color: '#68706a', marginBottom: '24px' }}>We’re preparing your plants with care. Order reference: {id || 'confirmed'}.</p>
      <Link to="/shop" className="btn-primary">Continue shopping</Link></div>
  </section>;
}

export default function CheckoutPage() {
  const { items, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState(blankAddress);
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [saving, setSaving] = useState(false);
  const shipping = cartTotal >= 999 ? 0 : 99;

  useEffect(() => {
    if (!user) navigate('/login', { replace: true, state: { from: { pathname: '/checkout' } } });
    else api.get('/auth/profile').then(({ data }) => {
      if (data.shippingAddress) setAddress((current) => ({ ...current, ...data.shippingAddress }));
    }).catch(() => {});
  }, [user, navigate]);

  const update = (field, value) => setAddress((current) => ({ ...current, [field]: value }));
  const submit = async (event) => {
    event.preventDefault();
    if (!items.length) return toast.error('Your cart is empty');
    setSaving(true);
    try {
      const checkoutData = {
        orderItems: items.map((item) => ({ product: item.product?._id || item._id, quantity: item.quantity })),
        shippingAddress: address,
        phone,
      };
      if (paymentMethod === 'cod') {
        const { data } = await api.post('/orders', checkoutData);
        await clearCart();
        navigate(`/checkout/success/${data._id}`);
        return;
      }

      const { data: paymentOrder } = await api.post('/payments/razorpay/order', checkoutData);
      if (!await loadRazorpay()) {
        await api.post('/payments/razorpay/failure', { localOrderId: paymentOrder.localOrderId }).catch(() => {});
        throw new Error('Could not load Razorpay checkout. Check your internet connection and try again.');
      }
      await new Promise((resolve) => {
        let finished = false;
        const finish = () => { if (!finished) { finished = true; resolve(); } };
        const checkout = new window.Razorpay({
          key: paymentOrder.keyId,
          amount: paymentOrder.amount,
          currency: paymentOrder.currency,
          name: 'Flacio',
          description: 'Plant order',
          order_id: paymentOrder.razorpayOrderId,
          prefill: { name: user?.name || '', email: user?.email || '', contact: phone },
          theme: { color: '#21452b' },
          handler: async (response) => {
            try {
              await api.post('/payments/razorpay/verify', { ...response, localOrderId: paymentOrder.localOrderId });
              await clearCart();
              navigate(`/checkout/success/${paymentOrder.localOrderId}`);
            } catch (verificationError) {
              toast.error(verificationError.response?.data?.message || 'Payment was received, but verification is still pending. Please contact support before paying again.');
            } finally { finish(); }
          },
          modal: {
            ondismiss: async () => {
              await api.post('/payments/razorpay/failure', { localOrderId: paymentOrder.localOrderId }).catch((error) => {
                toast.error(error.response?.data?.message || 'Payment status is still processing. Check your orders before retrying.');
              });
              finish();
            },
          },
        });
        checkout.on('payment.failed', async (event) => {
          await api.post('/payments/razorpay/failure', { localOrderId: paymentOrder.localOrderId }).catch(() => {});
          toast.error(event.error?.description || 'Payment failed. You can try again.');
          finish();
        });
        checkout.open();
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not place your order. Please try again.');
    } finally { setSaving(false); }
  };

  if (!items.length) return <section style={{ minHeight: '50vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}><div><h1 style={{ fontSize: '36px', fontWeight: 400 }}>Your bag is empty</h1><Link to="/shop" className="btn-primary" style={{ marginTop: 20 }}>Explore the collection</Link></div></section>;

  return <div style={{ maxWidth: 1160, margin: '0 auto', padding: '44px 24px 72px' }}>
    <Link to="/cart" style={{ display: 'inline-flex', gap: 8, alignItems: 'center', color: '#526158', fontSize: 13, marginBottom: 24 }}><ArrowLeft size={15}/> Back to bag</Link>
    <p style={{ color: '#557a5f', letterSpacing: '.16em', textTransform: 'uppercase', fontSize: 11, marginBottom: 8 }}>Flacio checkout</p>
    <h1 style={{ fontSize: 'clamp(32px, 4vw, 46px)', fontWeight: 400, marginBottom: 30 }}>Delivery details</h1>
    <div className="checkout-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(280px, .8fr)', gap: 48, alignItems: 'start' }}>
      <form onSubmit={submit} style={{ display: 'grid', gap: 18 }}>
        <div className="checkout-address-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {['street', 'city', 'state', 'zipCode', 'country'].map((key) => <label key={key} style={{ display: 'grid', gap: 7, fontSize: 12, color: '#66716a', textTransform: 'capitalize', gridColumn: key === 'street' ? 'span 2' : undefined }}>
            {key === 'street' ? 'Street address' : key === 'zipCode' ? 'Postal code' : key}
            <input required value={address[key] || ''} onChange={(e) => update(key, e.target.value)} style={inputStyle} />
          </label>)}
        </div>
        <label style={{ display: 'grid', gap: 7, fontSize: 12, color: '#66716a' }}>Phone number<input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} /></label>
        <fieldset disabled={saving} style={{ border: '1px solid #d9ddd6', padding: '14px 16px', display: 'grid', gap: 12 }}>
          <legend style={{ padding: '0 6px', color: '#66716a', fontSize: 13 }}>Payment method</legend>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}><input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />Cash on delivery</label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}><input type="radio" name="paymentMethod" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} />Pay online with Razorpay</label>
        </fieldset>
        <button disabled={saving} type="submit" className="btn-primary" style={{ minHeight: 50, width: '100%', opacity: saving ? .65 : 1 }}>{saving ? 'Processing…' : paymentMethod === 'cod' ? 'Place cash on delivery order' : 'Pay securely with Razorpay'}</button>
        <p style={{ display: 'flex', gap: 7, color: '#7a827d', fontSize: 12, alignItems: 'center' }}><LockKeyhole size={14}/> Your order total and stock are confirmed on the server before payment.</p>
      </form>
      <aside style={{ background: '#f7f7f2', padding: 24 }}><h2 style={{ fontSize: 22, fontWeight: 400, marginBottom: 18 }}>Order summary</h2>
        {items.map((item) => { const product = item.product || item; return <div key={product._id} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderBottom: '1px solid #e4e7e0', fontSize: 13 }}><span>{product.name} <span style={{ color: '#829087' }}>× {item.quantity}</span></span><strong>{formatPrice((product.discountPrice || product.price) * item.quantity)}</strong></div>; })}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 18, fontSize: 13 }}><span>Shipping</span><strong>{shipping ? formatPrice(shipping) : 'Complimentary'}</strong></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, paddingTop: 16, borderTop: '1px solid #d9ddd6', fontSize: 16 }}><strong>Total</strong><strong style={{ color: '#224229' }}>{formatPrice(cartTotal + shipping)}</strong></div>
      </aside>
    </div>
  </div>;
}
