import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Leaf } from 'lucide-react';
import { referenceImages } from '../utils/referenceImages';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(form.email, form.password);
    if (res.success) navigate(res.role === 'admin' ? '/admin' : from, { replace: true });
    else setError(res.error || 'Invalid email or password. Please try again.');
  };

  return (
    <div className="auth-page" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', minHeight: '100vh' }}>
      {/* Left Panel */}
      <div style={{ position: 'relative', backgroundImage: `url(${referenceImages.hero[2]})`, backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(34,66,41,0.9) 0%, rgba(26,51,32,0.75) 100%)' }} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '48px 32px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <Leaf size={40} color="white" />
          </div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 700, color: 'white', marginBottom: '16px', lineHeight: 1.2 }}>
            Welcome Back 🌿
          </h1>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.8, maxWidth: '300px', margin: '0 auto' }}>
            Sign in to access your wishlist, cart, and exclusive plant care tips.
          </p>
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['🌱 Personalised recommendations', '❤️ Saved wishlist', '🛒 Persistent cart'].map((t) => (
              <div key={t} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>{t}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 32px', backgroundColor: 'white' }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ marginBottom: '32px' }}>
            <p style={{ fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#224229', fontWeight: 600, marginBottom: '8px' }}>Flacio</p>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#1a1a1a', marginBottom: '8px' }}>
              {from === '/admin' ? 'Admin Panel Sign In' : 'Sign In'}
            </h2>
            {from === '/admin' ? (
              <p style={{ fontSize: '14px', color: '#224229', fontWeight: 500 }}>
                Sign in with an administrator account below to open the Admin Panel.
              </p>
            ) : (
              <p style={{ fontSize: '14px', color: '#6b7280' }}>
                Don't have an account?{' '}
                <Link to="/register" style={{ color: '#224229', fontWeight: 600, textDecoration: 'none' }}>Create one free</Link>
              </p>
            )}
          </div>

          {error && (
            <div style={{ padding: '12px 16px', backgroundColor: '#fee2e2', border: '1px solid #fca5a5', fontSize: '13px', color: '#dc2626', marginBottom: '20px', borderRadius: '4px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Email Address</label>
              <input
                type="email" name="email" value={form.email} onChange={handleChange} required
                placeholder="you@example.com"
                style={{ width: '100%', padding: '13px 16px', border: '1.5px solid #d1d5db', fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                onFocus={(e) => (e.target.style.borderColor = '#224229')}
                onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required
                  placeholder="••••••••"
                  style={{ width: '100%', padding: '13px 48px 13px 16px', border: '1.5px solid #d1d5db', fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                  onFocus={(e) => (e.target.style.borderColor = '#224229')}
                  onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}>
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              style={{ padding: '15px', backgroundColor: loading ? '#9ca3af' : '#224229', color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 700, letterSpacing: '0.08em', marginTop: '8px', transition: 'background-color 0.2s' }}>
              {loading ? 'Signing in…' : 'SIGN IN'}
            </button>
          </form>

          <div style={{ marginTop: '24px', padding: '16px', backgroundColor: '#f0f5f0', borderRadius: '4px' }}>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '6px', fontWeight: 600 }}>Demo Accounts:</p>
            <p style={{ fontSize: '12px', color: '#374151' }}>Admin: admin@flacio.com / admin123</p>
            <p style={{ fontSize: '12px', color: '#374151' }}>User: user@flacio.com / user1234</p>
          </div>
        </div>
      </div>
    </div>
  );
}
