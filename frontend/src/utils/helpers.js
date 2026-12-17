export const formatPrice = (price) => `₹${Number(price).toLocaleString('en-IN')}`;

export const getDiscountPercent = (price, discountPrice) => {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

export const truncate = (str, n = 80) => (str?.length > n ? str.slice(0, n) + '...' : str);

export const getStars = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return { full, half, empty: 5 - full - (half ? 1 : 0) };
};
