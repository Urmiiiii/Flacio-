const { callProcedure, parseJson } = require('../config/database');

const readWishlist = async (userId) => {
  const rows = (await callProcedure('sp_wishlist_list', [userId]))[0] || [];
  return rows.map((row) => ({
    ...row,
    _id: Number(row._id),
    price: Number(row.price),
    discountPrice: row.discountPrice == null ? null : Number(row.discountPrice),
    stock: Number(row.stock),
    rating: Number(row.rating),
    numReviews: Number(row.numReviews),
    isFeatured: Boolean(row.isFeatured),
    isBestSeller: Boolean(row.isBestSeller),
    images: parseJson(row.images, []),
  }));
};

const getWishlist = async (req, res, next) => {
  try { res.json(await readWishlist(req.user._id)); } catch (error) { next(error); }
};

const toggleWishlist = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isSafeInteger(productId) || productId < 1) return res.status(400).json({ message: 'A valid product is required' });
    const result = (await callProcedure('sp_wishlist_toggle', [req.user._id, productId]))[0]?.[0];
    res.json({ wishlist: await readWishlist(req.user._id), action: result?.action || 'added' });
  } catch (error) { next(error); }
};

module.exports = { getWishlist, toggleWishlist };
