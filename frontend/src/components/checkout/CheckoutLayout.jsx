import { ArrowLeft, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/helpers';
import './checkout.css';

export default function CheckoutLayout({
  user, address, update, phone, setPhone, apartment, setApartment,
  paymentMethod, setPaymentMethod, saving, submit, items, cartTotal, shipping,
}) {
  const fields = [
    ['street', 'Address'], ['city', 'City'], ['state', 'State / region'],
    ['zipCode', 'Postal code'], ['country', 'Country'],
  ];

  return <main className="flacio-checkout">
    <div className="flacio-checkout-inner">
      <header className="flacio-checkout-header">
        <Link to="/cart" aria-label="Back to bag"><ArrowLeft size={19}/></Link>
        <Leaf size={21} strokeWidth={1.6}/><span>Flacio checkout</span>
      </header>
      <div className="flacio-checkout-columns">
        <form className="flacio-checkout-card flacio-delivery" onSubmit={submit}>
          <h1>Delivery details</h1>
          <div className="flacio-checkout-fields">
            <label>Full name<input value={user?.name || ''} readOnly /></label>
            <label>Email address<input value={user?.email || ''} readOnly type="email" /></label>
            <label>Phone<input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
            <label className="flacio-field-wide">Address<input required value={address.street || ''} onChange={(e) => update('street', e.target.value)} /></label>
            <label className="flacio-field-wide">Apartment, suite, etc. (optional)<input value={apartment} onChange={(e) => setApartment(e.target.value)} /></label>
            {fields.slice(1).map(([key, label]) => <label key={key}>{label}<input required value={address[key] || ''} onChange={(e) => update(key, e.target.value)} /></label>)}
          </div>
          <fieldset className="flacio-payment-methods" disabled={saving}>
            <legend>Payment method</legend>
            <label><input type="radio" name="paymentMethod" checked={paymentMethod === 'demo'} onChange={() => setPaymentMethod('demo')} /> Demo online payment</label>
            <label><input type="radio" name="paymentMethod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} /> Cash on delivery</label>
          </fieldset>
          <button disabled={saving} type="submit" className="flacio-pay-button">{saving ? 'Processing…' : paymentMethod === 'demo' ? 'Continue to payment' : 'Place order'}</button>
        </form>
        <aside className="flacio-checkout-card flacio-summary">
          <h2>Order summary</h2>
          {items.map((item) => {
            const product = item.product || item;
            return <div className="flacio-summary-item" key={product._id}>
              <div className="flacio-summary-image">{product.images?.[0] && <img src={product.images[0]} alt=""/>}</div>
              <div className="flacio-summary-name"><strong>{product.name}</strong><span>Qty {item.quantity}</span></div>
              <span>{formatPrice((product.discountPrice || product.price) * item.quantity)}</span>
            </div>;
          })}
          <div className="flacio-summary-total"><strong>Subtotal</strong><strong>{formatPrice(cartTotal)}</strong></div>
          <div className="flacio-summary-shipping"><span>Shipping</span><span>{shipping ? formatPrice(shipping) : 'Complimentary'}</span></div>
          <div className="flacio-summary-total"><strong>Total</strong><strong>{formatPrice(cartTotal + shipping)}</strong></div>
        </aside>
      </div>
    </div>
  </main>;
}
