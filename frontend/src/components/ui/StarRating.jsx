export default function StarRating({ rating = 0, numReviews = 0, size = 14 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24"
          fill={i < Math.round(rating) ? '#f59e0b' : 'none'}
          stroke={i < Math.round(rating) ? '#f59e0b' : '#d1d5db'}
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
      {numReviews > 0 && (
        <span style={{ fontSize: size - 2, color: '#9ca3af', marginLeft: '2px' }}>
          ({numReviews})
        </span>
      )}
    </div>
  );
}
