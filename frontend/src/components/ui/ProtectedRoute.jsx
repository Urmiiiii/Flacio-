import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (adminOnly && user.role !== 'admin') {
    return (
      <div
        style={{
          minHeight: '70vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 20px',
          backgroundColor: '#f7f6f2',
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            backgroundColor: '#ffffff',
            border: '1px solid #e6e4de',
            padding: '32px',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: '11px',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#224229',
              fontWeight: 600,
              marginBottom: '10px',
            }}
          >
            Flacio Store · Admin Panel
          </p>
          <h1
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: '28px',
              fontWeight: 400,
              color: '#1a1a1a',
              marginBottom: '12px',
            }}
          >
            Admin account required
          </h1>
          <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: 1.6, marginBottom: '24px' }}>
            You are currently signed in as <strong>{user.email}</strong> (customer account). Sign in with an administrator account to open the Admin Panel.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login', { state: { from: location }, replace: true });
              }}
              style={{
                padding: '12px 20px',
                backgroundColor: '#224229',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13.5px',
                fontWeight: 600,
              }}
            >
              Sign out &amp; sign in as Admin
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              style={{
                padding: '11px 20px',
                backgroundColor: '#ffffff',
                color: '#374151',
                border: '1px solid #d9d7d0',
                cursor: 'pointer',
                fontSize: '13.5px',
              }}
            >
              Back to storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
