import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Package, ShoppingBag } from 'lucide-react';
import CheckoutLayout from '../components/checkout/CheckoutLayout';
import DemoPaymentDialog from '../components/checkout/DemoPaymentDialog';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatPrice } from '../utils/helpers';

const blankAddress = { street: '', city: '', state: '', zipCode: '', country: 'India' };

export function OrderSuccessPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null);

  useEffect(() => {
    if (!id || order) return;
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data)).catch(() => {});
  }, [id, order]);

  const paymentRef = state?.paymentRef;
  const isDemo = order?.paymentMethod?.startsWith('Demo');

  return (
    <section style={{ minHeight: '62vh', display: 'grid', placeItems: 'center', padding: '48px 20px', background: '#f2efea' }}>
      <div style={{
        width: 'min(520px, 100%)',
        background: '#faf9f7',
        border: '1px solid #e4e0d9',
        borderRadius: '10px',
        padding: '36px 28px',
        textAlign: 'center',
      }}>
        <div style={{
          width: 64,
          height: 64,
          margin: '0 auto 16px',
          borderRadius: '50%',
          background: '#e8f3eb',
          color: '#224229',
          display: 'grid',
          placeItems: 'center',
        }}>
          <CheckCircle2 size={36} />
        </div>
        <p style={{ color: '#557a5f', letterSpacing: '.16em', textTransform: 'uppercase', fontSize: '11px', fontWeight: 600 }}>
          Order confirmed
        </p>
        <h1 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '34px', fontWeight: 400, margin: '10px 0 8px', color: '#1f2a22' }}>
          Thank you for your order
        </h1>
        <p style={{ color: '#68706a', fontSize: '14px', marginBottom: '22px' }}>
          Order reference <strong>#{String(id || order?._id || 'confirmed').padStart(6, '0')}</strong>
        </p>

        {(order || paymentRef) && (
          <div style={{
            textAlign: 'left',
            background: '#fff',
            border: '1px solid #e5e2dc',
            borderRadius: '8px',
            padding: '14px 16px',
            marginBottom: '24px',
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            gap: '8px 14px',
            fontSize: '13px',
          }}>
            {order?.paymentMethod && (
              <>
                <span style={{ color: '#6b7280' }}>Payment Method</span>
                <strong style={{ textAlign: 'right', color: '#1f2937' }}>{order.paymentMethod}</strong>
              </>
            )}
            {order?.paymentStatus && (
              <>
                <span style={{ color: '#6b7280' }}>Payment Status</span>
                <strong style={{ textAlign: 'right', color: order.paymentStatus === 'Paid' ? '#059669' : '#b45309' }}>
                  {order.paymentStatus}{isDemo ? ' (Demo)' : ''}
                </strong>
              </>
            )}
            {order?.totalPrice != null && (
              <>
                <span style={{ color: '#6b7280' }}>Total Amount</span>
                <strong style={{ textAlign: 'right', color: '#224229' }}>{formatPrice(order.totalPrice)}</strong>
              </>
            )}
            {paymentRef && (
              <>
                <span style={{ color: '#6b7280' }}>Demo Ref ID</span>
                <strong style={{ textAlign: 'right', fontFamily: 'ui-monospace, monospace', fontSize: '11.5px', color: '#2448d8' }}>
                  {paymentRef}
                </strong>
              </>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/profile?tab=orders" style={{
            display: 'inline-flex', alignItems: 'center', gap: '7px',
            padding: '11px 20px', border: '1px solid #224229', color: '#224229',
            fontSize: '13.5px', fontWeight: 500, textDecoration: 'none', background: '#fff',
          }}>
            <Package size={15} /> View Orders
          </Link>
          <Link to="/shop" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
            <ShoppingBag size={15} /> Continue shopping
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function CheckoutPage() {
  const { items, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState(blankAddress);
  const [phone, setPhone] = useState('');
  const [apartment, setApartment] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('demo');
  const [showDemo, setShowDemo] = useState(false);
  const [saving, setSaving] = useState(false);
  const shipping = cartTotal >= 999 ? 0 : 99;

  useEffect(() => {
    if (!user) navigate('/login', { replace: true, state: { from: { pathname: '/checkout' } } });
    else api.get('/auth/profile').then(({ data }) => {
      if (data.shippingAddress) setAddress((current) => ({ ...current, ...data.shippingAddress }));
    }).catch(() => {});
  }, [user, navigate]);

  const update = (field, value) => setAddress((current) => ({ ...current, [field]: value }));

  const placeOrder = async (method, paymentRef) => {
    setSaving(true);
    try {
      const { data } = await api.post('/orders', {
        orderItems: items.map((item) => ({ product: item.product?._id || item._id, quantity: item.quantity })),
        shippingAddress: { ...address, street: apartment.trim() ? `${address.street}, ${apartment.trim()}` : address.street },
        phone,
        paymentMethod: method,
      });
      setShowDemo(false);
      await clearCart().catch(() => {});
      navigate(`/checkout/success/${data._id}`, { state: { order: data, paymentRef } });
    } catch {
      // No popup toast shown.
    } finally {
      setSaving(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (!items.length) return;
    if (paymentMethod === 'demo') setShowDemo(true);
    else placeOrder('Cash on delivery');
  };

  if (!items.length) return (
    <section style={{ minHeight: '50vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      <div>
        <h1 style={{ fontSize: '36px', fontWeight: 400, marginBottom: '16px' }}>Your bag is empty</h1>
        <Link to="/shop" className="btn-primary">Explore the collection</Link>
      </div>
    </section>
  );

  return (
    <>
      <CheckoutLayout
        user={user}
        address={address}
        update={update}
        phone={phone}
        setPhone={setPhone}
        apartment={apartment}
        setApartment={setApartment}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        saving={saving}
        submit={submit}
        items={items}
        cartTotal={cartTotal}
        shipping={shipping}
      />
      {showDemo && (
        <DemoPaymentDialog
          total={cartTotal + shipping}
          user={user}
          phone={phone}
          busy={saving}
          onClose={() => setShowDemo(false)}
          onSuccess={(method, paymentRef) => placeOrder(`Demo ${method}`, paymentRef)}
          onFailure={() => {
            setShowDemo(false);
          }}
          onSwitchCod={() => {
            setShowDemo(false);
            setPaymentMethod('cod');
          }}
        />
      )}
    </>
  );
}
