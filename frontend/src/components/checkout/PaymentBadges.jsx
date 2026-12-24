import React from 'react';

function CircleBadge({ bg = '#fff', color = '#1f2937', border = '#e5e7eb', size = 24, children, title }) {
  return (
    <span
      className="dp-badge-circle"
      title={title}
      style={{
        width: size,
        height: size,
        background: bg,
        color,
        borderColor: border,
      }}
    >
      {children}
    </span>
  );
}

export function GPayIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} title="Google Pay">
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} aria-hidden="true">
        <path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.3-.2-2H12v3.8h5.5a4.7 4.7 0 0 1-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.5z" />
        <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3v2.6A10 10 0 0 0 12 22z" />
        <path fill="#FBBC05" d="M6.4 13.9A6 6 0 0 1 6.1 12c0-.7.1-1.3.3-1.9V7.5H3a10 10 0 0 0 0 9l3.4-2.6z" />
        <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3 7.5l3.4 2.6C7.2 7.8 9.4 6 12 6z" />
      </svg>
    </CircleBadge>
  );
}

export function PhonePeIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} bg="#5f259f" color="#fff" border="#5f259f" title="PhonePe">
      <span style={{ fontSize: size * 0.52, fontWeight: 700, fontFamily: 'system-ui, sans-serif', lineHeight: 1 }}>पे</span>
    </CircleBadge>
  );
}

export function PopIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} bg="#fff" color="#e11d48" border="#ffe4e6" title="POP">
      <span style={{ fontSize: Math.max(7, size * 0.34), fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1 }}>pop</span>
    </CircleBadge>
  );
}

export function PaytmIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} bg="#fff" color="#002970" border="#e0f2fe" title="Paytm">
      <span style={{ fontSize: Math.max(6, size * 0.25), fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>
        pay<span style={{ color: '#00baf2' }}>tm</span>
      </span>
    </CircleBadge>
  );
}

export function CredIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} bg="#111111" color="#fff" border="#111111" title="CRED">
      <span style={{ fontSize: Math.max(5.5, size * 0.24), fontWeight: 700, letterSpacing: '0.03em', lineHeight: 1 }}>CRED</span>
    </CircleBadge>
  );
}

export function AmazonPayIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} bg="#232f3e" color="#fff" border="#232f3e" title="Amazon Pay">
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}>
        <span style={{ fontSize: Math.max(6, size * 0.28), fontWeight: 700 }}>pay</span>
        <span style={{ width: size * 0.5, height: 2, borderRadius: 2, background: '#ff9900', marginTop: 1 }} />
      </span>
    </CircleBadge>
  );
}

export function NaviIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} bg="#140424" color="#22c55e" border="#140424" title="Navi">
      <span style={{ fontSize: size * 0.48, fontWeight: 900, lineHeight: 1 }}>n</span>
    </CircleBadge>
  );
}

export function VisaIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} bg="#fff" color="#1a1f71" border="#e5e7eb" title="VISA">
      <span style={{ fontSize: Math.max(6, size * 0.27), fontWeight: 900, fontStyle: 'italic', letterSpacing: '-0.02em', lineHeight: 1 }}>VISA</span>
    </CircleBadge>
  );
}

export function MastercardIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} title="Mastercard">
      <svg viewBox="0 0 24 16" width={size * 0.72} height={size * 0.48} aria-hidden="true">
        <circle cx="9" cy="8" r="6" fill="#EB001B" />
        <circle cx="15" cy="8" r="6" fill="#F79E1B" fillOpacity="0.88" />
      </svg>
    </CircleBadge>
  );
}

export function RuPayIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} bg="#fff" color="#0f4c81" border="#e5e7eb" title="RuPay">
      <span style={{ fontSize: Math.max(5.5, size * 0.23), fontWeight: 800, fontStyle: 'italic', lineHeight: 1 }}>
        Ru<span style={{ color: '#f37021' }}>Pay</span>
      </span>
    </CircleBadge>
  );
}

export function MaestroIcon({ size = 24 }) {
  return (
    <CircleBadge size={size} title="Maestro">
      <svg viewBox="0 0 24 16" width={size * 0.72} height={size * 0.48} aria-hidden="true">
        <circle cx="9" cy="8" r="6" fill="#EB001B" />
        <circle cx="15" cy="8" r="6" fill="#00A2E5" fillOpacity="0.9" />
      </svg>
    </CircleBadge>
  );
}

export function BankMiniBadge({ code, bg, color = '#fff', size = 24, title }) {
  return (
    <CircleBadge size={size} bg={bg} color={color} border="rgba(255,255,255,0.65)" title={title || code}>
      <span style={{ fontSize: Math.max(6.5, size * 0.34), fontWeight: 800, lineHeight: 1 }}>{code}</span>
    </CircleBadge>
  );
}

export function MethodRowBadges({ methodId }) {
  switch (methodId) {
    case 'upi':
      return (
        <span className="dp-badge-stack">
          <GPayIcon size={22} />
          <PhonePeIcon size={22} />
          <PopIcon size={22} />
          <PaytmIcon size={22} />
        </span>
      );
    case 'cards':
      return (
        <span className="dp-badge-stack">
          <VisaIcon size={22} />
          <MastercardIcon size={22} />
          <RuPayIcon size={22} />
          <MaestroIcon size={22} />
        </span>
      );
    case 'netbanking':
      return (
        <span className="dp-badge-stack">
          <BankMiniBadge code="B" bg="#f26522" size={22} title="Bank of Baroda" />
          <BankMiniBadge code="A" bg="#97144d" size={22} title="Axis Bank" />
          <BankMiniBadge code="K" bg="#eab308" color="#111827" size={22} title="Canara / Kotak" />
          <BankMiniBadge code="S" bg="#16a34a" size={22} title="SBI / Indian Bank" />
        </span>
      );
    case 'wallet':
      return (
        <span className="dp-badge-stack">
          <BankMiniBadge code="M" bg="#1d4ed8" size={22} title="MobiKwik" />
          <BankMiniBadge code="A" bg="#ef4444" size={22} title="Airtel Payments Bank" />
        </span>
      );
    case 'paylater':
      return (
        <span className="dp-badge-stack">
          <BankMiniBadge code="L" bg="#be123c" size={22} title="LazyPay" />
          <BankMiniBadge code="S" bg="#111827" size={22} title="Simpl" />
        </span>
      );
    default:
      return null;
  }
}

export function UpiQrAppRow() {
  return (
    <div className="dp-upi-apps">
      <PopIcon size={25} />
      <GPayIcon size={25} />
      <CredIcon size={25} />
      <PhonePeIcon size={25} />
      <AmazonPayIcon size={25} />
      <NaviIcon size={25} />
    </div>
  );
}

export function BrandIllustration() {
  return (
    <svg className="dp-brand-art" viewBox="0 0 260 210" fill="none" aria-hidden="true">
      {/* Tall right package box */}
      <g>
        <path d="M168 118 L222 88 L260 110 L206 140 Z" fill="#C9D7FF" />
        <path d="M168 118 L206 140 L206 212 L168 190 Z" fill="#2342BD" />
        <path d="M206 140 L260 110 L260 182 L206 212 Z" fill="#132A8A" />
      </g>

      {/* Small parcel on top */}
      <g>
        <path d="M180 62 L202 50 L224 62 L202 74 Z" fill="#E3EBFF" />
        <path d="M180 62 L202 74 L202 98 L180 86 Z" fill="#4B6BFF" />
        <path d="M202 74 L224 62 L224 86 L202 98 Z" fill="#1D369E" />
        {/* second tiny parcel */}
        <path d="M198 44 L214 35 L230 44 L214 53 Z" fill="#F0F4FF" />
        <path d="M198 44 L214 53 L214 68 L198 59 Z" fill="#637FFF" />
        <path d="M214 53 L230 44 L230 59 L214 68 Z" fill="#243CA8" />
        {/* tape line */}
        <path d="M191 68 L213 56" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      </g>

      {/* Left lower pedestal */}
      <g>
        <path d="M62 156 L130 118 L194 154 L126 192 Z" fill="#9FB6FF" />
        <path d="M62 156 L126 192 L126 214 L62 178 Z" fill="#2D4ED1" />
        <path d="M126 192 L194 154 L194 196 L126 214 Z" fill="#152B87" />
      </g>

      {/* Isometric stack of coins */}
      <g>
        {/* Bottom coin */}
        <ellipse cx="122" cy="147" rx="34" ry="15" fill="#142982" />
        <path d="M88 140 v7 c0 8.3 15.2 15 34 15 s34-6.7 34-15 v-7 z" fill="#2544C2" />
        <ellipse cx="122" cy="140" rx="34" ry="15" fill="#AFC3FF" stroke="#E8EEFF" strokeWidth="2" />
        <ellipse cx="122" cy="140" rx="25" ry="10.5" fill="#3B5EE0" stroke="#D5E0FF" strokeWidth="1.2" />
        {/* Second coin */}
        <path d="M88 128 v8 c0 8.3 15.2 15 34 15 s34-6.7 34-15 v-8 z" fill="#2D4FD0" />
        <ellipse cx="122" cy="128" rx="34" ry="15" fill="#C4D4FF" stroke="#EFF3FF" strokeWidth="2" />
        <ellipse cx="122" cy="128" rx="25" ry="10.5" fill="#4669EB" stroke="#DDE6FF" strokeWidth="1.2" />
        {/* Top tilted coin */}
        <g transform="rotate(-12 122 108)">
          <ellipse cx="122" cy="112" rx="32" ry="14" fill="#1F3BA8" />
          <path d="M90 106 v6 c0 7.7 14.3 14 32 14 s32-6.3 32-14 v-6 z" fill="#395CE2" />
          <ellipse cx="122" cy="106" rx="32" ry="14" fill="#DFE7FF" stroke="#FFFFFF" strokeWidth="2" />
          <ellipse cx="122" cy="106" rx="23" ry="9.5" fill="#5174F0" stroke="#E7EEFF" strokeWidth="1.2" />
        </g>
        {/* Standing leaning coin */}
        <g transform="translate(152,130) rotate(12)">
          <ellipse cx="0" cy="0" rx="16" ry="20" fill="#B8CBFF" stroke="#FFFFFF" strokeWidth="1.8" />
          <ellipse cx="-2" cy="0" rx="11" ry="14" fill="#3658D9" />
        </g>
      </g>

      {/* Payment card leaning on front-right */}
      <g transform="translate(190,148)">
        <path d="M0 24 L52 -6 L52 34 L0 64 Z" fill="#E6EDFF" opacity="0.96" />
        <path d="M0 24 L52 -6 L52 4 L0 34 Z" fill="#304FD6" />
        {/* Card chip */}
        <path d="M9 36 L17 31 L17 39 L9 44 Z" fill="#9FB6FF" />
        {/* Dots */}
        <circle cx="24" cy="36" r="2.2" fill="#3F60E0" />
        <circle cx="32" cy="31" r="2.2" fill="#3F60E0" />
      </g>
    </svg>
  );
}
