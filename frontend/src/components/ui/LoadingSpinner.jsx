export default function LoadingSpinner({ size = 'md', fullPage = false }) {
  const dim = size === 'sm' ? 24 : size === 'lg' ? 56 : 40;
  const spinner = (
    <>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ width: dim, height: dim, border: '3px solid #e5e7eb', borderTopColor: '#224229', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </>
  );
  if (fullPage) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>{spinner}</div>;
  return <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>{spinner}</div>;
}
