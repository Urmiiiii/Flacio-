import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  MoreHorizontal,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { formatPrice } from '../../utils/helpers';
import {
  BankMiniBadge,
  BrandIllustration,
  MethodRowBadges,
  UpiQrAppRow,
} from './PaymentBadges';
import './demo-payment.css';

const PAYMENT_METHODS = [
  { id: 'upi', name: 'UPI', apiMethod: 'Demo UPI', heading: 'UPI QR' },
  { id: 'cards', name: 'Cards', apiMethod: 'Demo Cards', heading: 'Add a New Card' },
  { id: 'netbanking', name: 'Netbanking', apiMethod: 'Demo Netbanking', heading: 'Netbanking' },
  { id: 'wallet', name: 'Wallet', apiMethod: 'Demo Wallet', heading: 'Wallet' },
  { id: 'paylater', name: 'Pay Later', apiMethod: 'Demo Pay Later', heading: 'Pay Later' },
];

const BANKS = [
  { id: 'hdfc', name: 'HDFC Bank', code: 'H', bg: '#004c8f' },
  { id: 'icici', name: 'ICICI Bank', code: 'I', bg: '#f26522' },
  { id: 'sbi', name: 'State Bank of India', code: 'S', bg: '#1d4ed8' },
  { id: 'axis', name: 'Axis Bank', code: 'A', bg: '#97144d' },
  { id: 'kotak', name: 'Kotak Mahindra', code: 'K', bg: '#dc2626' },
  { id: 'pnb', name: 'Punjab National', code: 'P', bg: '#a21caf' },
];

const OTHER_BANKS = [
  'Bank of Baroda',
  'Canara Bank',
  'Union Bank of India',
  'IndusInd Bank',
  'YES Bank',
  'IDFC FIRST Bank',
  'Federal Bank',
];

const WALLETS = [
  { id: 'mobikwik', name: 'MobiKwik', desc: 'Fast 1-click demo wallet', code: 'M', bg: '#1d4ed8' },
  { id: 'airtel', name: 'Airtel Payments Bank', desc: 'Demo wallet balance ₹5,000', code: 'A', bg: '#ef4444' },
  { id: 'paytm', name: 'Paytm Wallet', desc: 'Demo instant wallet checkout', code: 'P', bg: '#00baf2' },
  { id: 'amazon', name: 'Amazon Pay Balance', desc: 'Demo wallet balance ₹2,500', code: 'a', bg: '#232f3e' },
];

const PAY_LATER = [
  { id: 'lazypay', name: 'LazyPay', desc: 'Pay in 15 days · 0% interest (demo)', code: 'L', bg: '#be123c' },
  { id: 'simpl', name: 'Simpl', desc: '1-tap checkout · demo limit ₹10,000', code: 'S', bg: '#111827' },
  { id: 'icici_pl', name: 'ICICI PayLater', desc: 'Buy now, pay next month (demo)', code: 'I', bg: '#f26522' },
  { id: 'amazon_pl', name: 'Amazon Pay Later', desc: 'Instant demo credit line', code: 'a', bg: '#232f3e' },
];

const QR_DURATION_SECONDS = 12 * 60;

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatContact(phone, user) {
  const raw = (phone || '').trim();
  if (!raw) return user?.email || 'Demo customer';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return raw;
}

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function detectCardBrand(number) {
  const clean = number.replace(/\D/g, '');
  if (clean.startsWith('4')) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(clean)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(clean)) return 'RuPay';
  return '';
}

function DemoQrCode({ seedValue }) {
  const cells = useMemo(() => {
    const size = 29;
    const out = [];
    let hash = 2166136261;
    const seedStr = String(seedValue || 'flacio-demo');
    for (let i = 0; i < seedStr.length; i += 1) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (x, y) => {
      const origins = [[0, 0], [size - 7, 0], [0, size - 7]];
      for (const [ox, oy] of origins) {
        if (x >= ox && x < ox + 7 && y >= oy && y < oy + 7) {
          const lx = x - ox;
          const ly = y - oy;
          if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
          if (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) return true;
          return false;
        }
      }
      return null;
    };

    const isQuiet = (x, y) => (
      (x === 7 && y <= 7) || (y === 7 && x <= 7) ||
      (x === size - 8 && y <= 7) || (y === 7 && x >= size - 8) ||
      (x === 7 && y >= size - 8) || (y === size - 8 && x <= 7)
    );

    const isAlignment = (x, y) => {
      const ox = size - 9;
      const oy = size - 9;
      if (x >= ox && x < ox + 5 && y >= oy && y < oy + 5) {
        const lx = x - ox;
        const ly = y - oy;
        if (lx === 0 || lx === 4 || ly === 0 || ly === 4) return true;
        if (lx === 2 && ly === 2) return true;
        return false;
      }
      return null;
    };

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const f = isFinder(x, y);
        if (f !== null) {
          if (f) out.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" rx="0.1" />);
          continue;
        }
        if (isQuiet(x, y)) continue;
        const a = isAlignment(x, y);
        if (a !== null) {
          if (a) out.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" rx="0.1" />);
          continue;
        }
        if (x === 6 || y === 6) {
          if ((x + y) % 2 === 0) out.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
          continue;
        }
        const v = Math.imul(hash ^ (x * 73856093) ^ (y * 19349663), 2654435761) >>> 0;
        if ((v % 100) < 48) {
          out.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" rx="0.08" />);
        }
      }
    }
    return out;
  }, [seedValue]);

  return (
    <svg className="dp-qr-svg" viewBox="-2 -2 33 33" role="img" aria-label="Demo UPI QR code">
      <rect x="-2" y="-2" width="33" height="33" fill="#fff" />
      <g fill="#111827">{cells}</g>
    </svg>
  );
}

export default function DemoPaymentDialog({
  total,
  user,
  phone,
  busy,
  onClose,
  onSuccess,
  onFailure,
  onSwitchCod,
}) {
  const [selectedId, setSelectedId] = useState('upi');
  const [secondsLeft, setSecondsLeft] = useState(QR_DURATION_SECONDS);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(false);
  const [contactValue, setContactValue] = useState(phone || user?.email || '');

  // Method-specific interactive states
  const [upiId, setUpiId] = useState('');
  const [upiError, setUpiError] = useState('');

  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: user?.name || '' });
  const [cardError, setCardError] = useState('');

  const [selectedBank, setSelectedBank] = useState('hdfc');
  const [otherBank, setOtherBank] = useState('');

  const [selectedWallet, setSelectedWallet] = useState('mobikwik');
  const [selectedPayLater, setSelectedPayLater] = useState('lazypay');

  // Simulated gateway phase: 'idle' | 'processing' | 'success' | 'failed'
  const [phase, setPhase] = useState('idle');
  const [txnId, setTxnId] = useState('');
  const [failureReason, setFailureReason] = useState('');
  const [lastPaymentMethod, setLastPaymentMethod] = useState(PAYMENT_METHODS[0]);

  const timersRef = useRef([]);
  const menuRef = useRef(null);

  const activeMethod = PAYMENT_METHODS.find((m) => m.id === selectedId) || PAYMENT_METHODS[0];
  const cardBrand = detectCardBrand(card.number);

  useEffect(() => () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    if (phase !== 'idle') return undefined;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !busy && phase !== 'processing') {
        if (menuOpen) setMenuOpen(false);
        else onClose();
      }
    };
    const onClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [busy, menuOpen, onClose, phase]);

  const schedule = (fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  const triggerSimulatedPayment = (outcome, labelOverride) => {
    if (busy || phase === 'processing') return;

    // Gentle validation for interactive forms when clicking Pay directly
    if (outcome === 'success') {
      if (activeMethod.id === 'upi' && labelOverride === 'upi-id') {
        const trimmed = upiId.trim();
        if (!trimmed || !trimmed.includes('@')) {
          setUpiError('Enter a valid demo UPI ID (e.g. demo@upi)');
          return;
        }
        setUpiError('');
      }
      if (activeMethod.id === 'cards') {
        const digits = card.number.replace(/\D/g, '');
        if (digits.length > 0 && digits.length < 12) {
          setCardError('Enter a 12-16 digit card number or click "Fill test card".');
          return;
        }
        setCardError('');
      }
    }

    setLastPaymentMethod(activeMethod);
    setPhase('processing');
    setFailureReason('');

    schedule(() => {
      if (outcome === 'success') {
        const generated = `FLC_DEMO_${Date.now().toString(36).toUpperCase()}_${Math.floor(100 + Math.random() * 900)}`;
        setTxnId(generated);
        setPhase('success');
        schedule(() => {
          onSuccess(activeMethod.name, generated);
        }, 1250);
      } else {
        const reasons = {
          upi: 'UPI collect request timed out in demo simulation.',
          cards: 'Card issuer declined the test transaction (demo).',
          netbanking: 'Bank authorization was cancelled (demo).',
          wallet: 'Wallet session expired in demo simulation.',
          paylater: 'Pay Later eligibility check declined (demo).',
        };
        setFailureReason(reasons[activeMethod.id] || 'Demo payment failed. No amount was deducted.');
        setPhase('failed');
      }
    }, 1100);
  };

  const fillTestCard = () => {
    setCard({
      number: '4111 1111 1111 1111',
      expiry: '12/30',
      cvv: '123',
      name: user?.name || 'Flacio Customer',
    });
    setCardError('');
  };

  const displayContact = formatContact(contactValue, user);

  return (
    <div
      className="dp-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy && phase !== 'processing') {
          onClose();
        }
      }}
    >
      <section className="dp-modal" role="dialog" aria-modal="true" aria-label="Flacio demo payment">
        {/* LEFT BRAND PANEL */}
        <aside className="dp-sidebar">
          <div className="dp-brand-row">
            <div className="dp-logo-box" aria-hidden="true">F</div>
            <span className="dp-brand-name">Flacio</span>
            <span className="dp-demo-pill">DEMO</span>
          </div>

          <div className="dp-summary-card">
            <span className="dp-summary-label">Price Summary</span>
            <strong className="dp-summary-amount">{formatPrice(total)}</strong>
          </div>

          {!editingContact ? (
            <button
              type="button"
              className="dp-contact-card"
              onClick={() => setEditingContact(true)}
              title="Edit contact shown in payment modal"
            >
              <UserRound size={17} className="dp-contact-icon" />
              <span className="dp-contact-text">Using as {displayContact}</span>
              <ChevronRight size={16} className="dp-contact-arrow" />
            </button>
          ) : (
            <form
              className="dp-contact-edit"
              onSubmit={(e) => {
                e.preventDefault();
                setEditingContact(false);
              }}
            >
              <input
                type="text"
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                placeholder="+91 98765 43210"
                autoFocus
              />
              <button type="submit">Done</button>
            </form>
          )}

          <div className="dp-sidebar-spacer" />

          <BrandIllustration />

          <div className="dp-secured-foot">
            <span>Secured by</span>
            <span className="dp-secured-brand">
              <ShieldCheck size={14} strokeWidth={2.2} />
              Flacio Pay · Demo
            </span>
          </div>
        </aside>

        {/* RIGHT PAYMENT PANEL */}
        <main className="dp-panel">
          <header className="dp-header">
            <h2 className="dp-header-title">Payment Options</h2>
            <div className="dp-header-actions" ref={menuRef}>
              <button
                type="button"
                className="dp-icon-btn"
                aria-label="More options"
                onClick={() => setMenuOpen((prev) => !prev)}
                disabled={phase === 'processing'}
              >
                <MoreHorizontal size={19} />
              </button>
              {menuOpen && (
                <div className="dp-dropdown">
                  <button
                    type="button"
                    onClick={() => {
                      setSecondsLeft(QR_DURATION_SECONDS);
                      setMenuOpen(false);
                    }}
                  >
                    <RefreshCw size={14} /> Reset QR timer
                  </button>
                  {onSwitchCod && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSwitchCod();
                      }}
                    >
                      <Wallet size={14} /> Switch to Cash on Delivery
                    </button>
                  )}
                  <div className="dp-dropdown-note">
                    Dummy payment simulator. No real money is charged.
                  </div>
                </div>
              )}
              <button
                type="button"
                className="dp-icon-btn"
                aria-label="Close payment window"
                onClick={onClose}
                disabled={busy || phase === 'processing'}
              >
                <X size={19} />
              </button>
            </div>
          </header>

          {/* Processing / Success / Failed Overlay inside Right Panel */}
          {phase !== 'idle' ? (
            <div className="dp-state-view">
              {phase === 'processing' && (
                <>
                  <div className="dp-state-spinner">
                    <Loader2 size={42} className="dp-spin" />
                  </div>
                  <h3>Processing {lastPaymentMethod.name} payment…</h3>
                  <p>Verifying your simulated payment of <strong>{formatPrice(total)}</strong>. No real money is being charged.</p>
                </>
              )}

              {phase === 'success' && (
                <>
                  <div className="dp-state-icon dp-state-icon--success">
                    <CheckCircle2 size={46} />
                  </div>
                  <h3>Payment Successful (Demo)</h3>
                  <p>Your order is being confirmed. Redirecting to receipt…</p>
                  <div className="dp-state-meta">
                    <span>Amount Paid</span>
                    <strong>{formatPrice(total)}</strong>
                    <span>Method</span>
                    <strong>Demo {lastPaymentMethod.name}</strong>
                    <span>Ref ID</span>
                    <strong className="dp-mono">{txnId}</strong>
                  </div>
                </>
              )}

              {phase === 'failed' && (
                <>
                  <div className="dp-state-icon dp-state-icon--failed">
                    <AlertCircle size={46} />
                  </div>
                  <h3>Payment Failed (Demo)</h3>
                  <p>{failureReason}</p>
                  <div className="dp-state-actions">
                    <button
                      type="button"
                      className="dp-btn-primary"
                      onClick={() => triggerSimulatedPayment('success')}
                    >
                      Retry Payment
                    </button>
                    <button
                      type="button"
                      className="dp-btn-secondary"
                      onClick={() => setPhase('idle')}
                    >
                      Choose Another Method
                    </button>
                    <button
                      type="button"
                      className="dp-btn-ghost"
                      onClick={() => {
                        onFailure();
                      }}
                    >
                      Cancel &amp; Return
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="dp-body">
              {/* Method List Sidebar */}
              <nav className="dp-methods" aria-label="Payment methods">
                {PAYMENT_METHODS.map((method) => {
                  const isActive = method.id === selectedId;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      className={`dp-method-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => {
                        setSelectedId(method.id);
                        setUpiError('');
                        setCardError('');
                      }}
                    >
                      <span className="dp-method-label">{method.name}</span>
                      <MethodRowBadges methodId={method.id} />
                    </button>
                  );
                })}
              </nav>

              {/* Active Method Detail View */}
              <div className="dp-detail">
                <div className="dp-detail-content">
                  <div className="dp-detail-head">
                    <h3>{activeMethod.heading}</h3>
                    {activeMethod.id === 'upi' && (
                      <button
                        type="button"
                        className={`dp-timer-pill ${secondsLeft === 0 ? 'is-expired' : ''}`}
                        onClick={() => {
                          if (secondsLeft === 0) setSecondsLeft(QR_DURATION_SECONDS);
                        }}
                        title={secondsLeft === 0 ? 'Click to regenerate QR timer' : 'QR validity timer'}
                      >
                        <Clock size={14} />
                        <span>{secondsLeft === 0 ? 'Refresh' : formatTimer(secondsLeft)}</span>
                      </button>
                    )}
                  </div>

                  {/* UPI */}
                  {activeMethod.id === 'upi' && (
                    <div className="dp-upi-section">
                      <div className="dp-qr-card">
                        <div className="dp-qr-wrap">
                          <DemoQrCode seedValue={`${total}-${displayContact}-${secondsLeft > 0 ? 'active' : 'new'}`} />
                          {secondsLeft === 0 && (
                            <button
                              type="button"
                              className="dp-qr-expired-overlay"
                              onClick={() => setSecondsLeft(QR_DURATION_SECONDS)}
                            >
                              <RefreshCw size={18} />
                              <span>Regenerate QR</span>
                            </button>
                          )}
                        </div>
                        <div className="dp-qr-copy">
                          <p>Scan the QR using any UPI App</p>
                          <UpiQrAppRow />
                        </div>
                      </div>

                      <div className="dp-divider"><span>OR PAY VIA UPI ID</span></div>

                      <div className="dp-upi-id-row">
                        <div className="dp-input-wrap">
                          <Smartphone size={16} className="dp-input-icon" />
                          <input
                            type="text"
                            placeholder="Enter UPI ID (e.g. demo@upi)"
                            value={upiId}
                            onChange={(e) => {
                              setUpiId(e.target.value);
                              if (upiError) setUpiError('');
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          className="dp-btn-verify"
                          disabled={busy}
                          onClick={() => triggerSimulatedPayment('success', 'upi-id')}
                        >
                          Verify &amp; Pay
                        </button>
                      </div>
                      {upiError && <p className="dp-error-text">{upiError}</p>}
                    </div>
                  )}

                  {/* CARDS */}
                  {activeMethod.id === 'cards' && (
                    <div className="dp-form-section">
                      <div className="dp-form-top-row">
                        <span className="dp-helper-text">Use any test card details (no real charge).</span>
                        <button type="button" className="dp-fill-chip" onClick={fillTestCard}>
                          Fill test card
                        </button>
                      </div>
                      <label className="dp-field">
                        <span>Card Number</span>
                        <div className="dp-input-wrap">
                          <CreditCard size={16} className="dp-input-icon" />
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="4111 1111 1111 1111"
                            value={card.number}
                            onChange={(e) => {
                              setCard((c) => ({ ...c, number: formatCardNumber(e.target.value) }));
                              if (cardError) setCardError('');
                            }}
                          />
                          {cardBrand && <span className="dp-card-brand-tag">{cardBrand}</span>}
                        </div>
                      </label>
                      <div className="dp-field-grid">
                        <label className="dp-field">
                          <span>Expiry (MM/YY)</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="12/30"
                            value={card.expiry}
                            onChange={(e) => setCard((c) => ({ ...c, expiry: formatExpiry(e.target.value) }))}
                          />
                        </label>
                        <label className="dp-field">
                          <span>CVV</span>
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            placeholder="123"
                            value={card.cvv}
                            onChange={(e) => setCard((c) => ({ ...c, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                          />
                        </label>
                      </div>
                      <label className="dp-field">
                        <span>Cardholder Name</span>
                        <input
                          type="text"
                          placeholder="Name on card"
                          value={card.name}
                          onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
                        />
                      </label>
                      {cardError && <p className="dp-error-text">{cardError}</p>}
                    </div>
                  )}

                  {/* NETBANKING */}
                  {activeMethod.id === 'netbanking' && (
                    <div className="dp-form-section">
                      <p className="dp-helper-text">Select a popular bank for simulated netbanking checkout.</p>
                      <div className="dp-bank-grid">
                        {BANKS.map((bank) => {
                          const active = selectedBank === bank.id && !otherBank;
                          return (
                            <button
                              key={bank.id}
                              type="button"
                              className={`dp-bank-card ${active ? 'is-selected' : ''}`}
                              onClick={() => {
                                setSelectedBank(bank.id);
                                setOtherBank('');
                              }}
                            >
                              <BankMiniBadge code={bank.code} bg={bank.bg} size={26} title={bank.name} />
                              <span>{bank.name}</span>
                            </button>
                          );
                        })}
                      </div>
                      <label className="dp-field">
                        <span>Other Banks</span>
                        <div className="dp-input-wrap">
                          <Building2 size={16} className="dp-input-icon" />
                          <select
                            value={otherBank}
                            onChange={(e) => setOtherBank(e.target.value)}
                          >
                            <option value="">Choose a different bank…</option>
                            {OTHER_BANKS.map((bank) => (
                              <option key={bank} value={bank}>{bank}</option>
                            ))}
                          </select>
                        </div>
                      </label>
                    </div>
                  )}

                  {/* WALLET */}
                  {activeMethod.id === 'wallet' && (
                    <div className="dp-option-list">
                      {WALLETS.map((wallet) => {
                        const active = selectedWallet === wallet.id;
                        return (
                          <button
                            key={wallet.id}
                            type="button"
                            className={`dp-option-row ${active ? 'is-selected' : ''}`}
                            onClick={() => setSelectedWallet(wallet.id)}
                          >
                            <BankMiniBadge code={wallet.code} bg={wallet.bg} size={30} title={wallet.name} />
                            <span className="dp-option-text">
                              <strong>{wallet.name}</strong>
                              <small>{wallet.desc}</small>
                            </span>
                            <span className={`dp-radio ${active ? 'is-checked' : ''}`} />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* PAY LATER */}
                  {activeMethod.id === 'paylater' && (
                    <div className="dp-option-list">
                      {PAY_LATER.map((item) => {
                        const active = selectedPayLater === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`dp-option-row ${active ? 'is-selected' : ''}`}
                            onClick={() => setSelectedPayLater(item.id)}
                          >
                            <BankMiniBadge code={item.code} bg={item.bg} size={30} title={item.name} />
                            <span className="dp-option-text">
                              <strong>{item.name}</strong>
                              <small>{item.desc}</small>
                            </span>
                            <span className={`dp-radio ${active ? 'is-checked' : ''}`} />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* BOTTOM DUMMY PAYMENT SIMULATOR BAR */}
                <footer className="dp-footer">
                  <div className="dp-footer-note">
                    <Lock size={12} />
                    <span>Demo mode · no real payment</span>
                  </div>
                  <div className="dp-footer-actions">
                    <button
                      type="button"
                      className="dp-btn-fail"
                      disabled={busy}
                      onClick={() => triggerSimulatedPayment('failed')}
                    >
                      Simulate Fail
                    </button>
                    <button
                      type="button"
                      className="dp-btn-pay"
                      disabled={busy}
                      onClick={() => triggerSimulatedPayment('success')}
                    >
                      <Check size={15} strokeWidth={2.5} />
                      {busy ? 'Saving…' : `Pay ${formatPrice(total)}`}
                    </button>
                  </div>
                </footer>
              </div>
            </div>
          )}
        </main>
      </section>
    </div>
  );
}
