import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Leaf, Check } from 'lucide-react';
import { referenceImages } from '../utils/referenceImages';
import { useAuth } from '../context/AuthContext';

function passwordStrength(pwd) {
  if (pwd.length === 0) return { label: '', color: '#e5e7eb', width: '0%' };
  if (pwd.length < 6) return { label: 'Too short', color: '#ef4444', width: '25%' };
  if (pwd.length < 8) return { label: 'Weak', color: '#f97316', width: '50%' };
  if (pwd.length < 12 || !/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd)) return { label: 'Medium', color: '#eab308', width: '75%' };
  return { label: 'Strong', color: '#22c55e', width: '100%' };
}

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const strength = passwordStrength(form.password);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    const res = await register(form.name, form.email, form.password);
    if (res.success) navigate('/');
    else setError(res.error || 'Registration failed. Please try again.');
  };

  const inputStyle = {
    width: '100%', padding: '13px 16px', border: '1.5px solid #d1d5db',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
  };

  return (
    <div className="auth-page" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', minHeight: '100vh' }}>
      {/* Left Panel */}
      <div style={{ position: 'relative', backgroundImage: `url(${referenceImages.hero[0]})`, backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(34,66,41,0.9) 0%, rgba(26,51,32,0.75) 100%)' }} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '48px 32px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <Leaf size={40} color="white" />
          </div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 700, color: 'white', marginBottom: '16px', lineHeight: 1.2 }}>
            Join Flacio 🌱
          </h1>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.8, maxWidth: '300px', margin: '0 auto' }}>
            Create your free account and start building your perfect indoor garden.
          </p>
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['✅ Free account forever', '🌿 Plant care guides', '📦 Order tracking', '❤️ Wishlist & favourites'].map((t) => (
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
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#1a1a1a', marginBottom: '8px' }}>Create Account</h2>
            <p style={{ fontSize: '14px', color: '#6b7280' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#224229', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
            </p>
          </div>

          {error && (
            <div style={{ padding: '12px 16px', backgroundColor: '#fee2e2', border: '1px solid #fca5a5', fontSize: '13px', color: '#dc2626', marginBottom: '20px', borderRadius: '4px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Full Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="Priya Sharma"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = '#224229')}
                onBlur={(e) => (e.target.style.borderColor = '#d1d5db')} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@example.com"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = '#224229')}
                onBlur={(e) => (e.target.style.borderColor = '#d1d5db')} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required placeholder="Min. 6 characters"
                  style={{ ...inputStyle, paddingRight: '48px' }}
                  onFocus={(e) => (e.target.style.borderColor = '#224229')}
                  onBlur={(e) => (e.target.style.borderColor = '#d1d5db')} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}>
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {form.password && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ height: '4px', backgroundColor: '#e5e7eb', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: strength.width, backgroundColor: strength.color, transition: 'all 0.3s' }} />
                  </div>
                  <p style={{ fontSize: '11px', color: strength.color, marginTop: '4px', fontWeight: 600 }}>{strength.label}</p>
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} name="confirm" value={form.confirm} onChange={handleChange} required placeholder="Repeat password"
                  style={{ ...inputStyle, paddingRight: '48px', borderColor: form.confirm && form.confirm !== form.password ? '#ef4444' : '#d1d5db' }}
                  onFocus={(e) => (e.target.style.borderColor = '#224229')}
                  onBlur={(e) => (e.target.style.borderColor = form.confirm && form.confirm !== form.password ? '#ef4444' : '#d1d5db')} />
                {form.confirm && form.confirm === form.password && (
                  <Check size={16} color="#22c55e" style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                )}
              </div>
            </div>

            <button type="submit" disabled={loading}
              style={{ padding: '15px', backgroundColor: loading ? '#9ca3af' : '#224229', color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 700, letterSpacing: '0.08em', marginTop: '4px', transition: 'background-color 0.2s' }}>
              {loading ? 'Creating account…' : 'CREATE ACCOUNT'}
            </button>

            <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center', lineHeight: 1.6 }}>
              By creating an account, you agree to our{' '}
              <Link to="/pages/terms-of-service" style={{ color: '#224229' }}>Terms of Service</Link> and{' '}
              <Link to="/pages/privacy-policy" style={{ color: '#224229' }}>Privacy Policy</Link>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
