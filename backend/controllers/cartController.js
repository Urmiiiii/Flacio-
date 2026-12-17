const { callProcedure } = require('../config/database');
const { parseJson } = require('../config/database');

function shapeCart(rows = []) {
  return rows.map((row) => ({
    product: {
      _id: Number(row.productId), name: row.name, price: Number(row.price),
      discountPrice: row.discountPrice == null ? null : Number(row.discountPrice),
      images: parseJson(row.images, []), stock: Number(row.stock), hoverImage: row.hoverImage || '',
    },
    quantity: Number(row.quantity),
  }));
}

const readCart = async (userId) => shapeCart((await callProcedure('sp_cart_list', [userId]))[0] || []);

const getCart = async (req, res, next) => {
  try { res.json(await readCart(req.user._id)); } catch (error) { next(error); }
};

const addToCart = async (req, res, next) => {
  try {
    const productId = Number(req.body.productId);
    const quantity = Number(req.body.quantity ?? 1);
    if (!Number.isSafeInteger(productId) || productId < 1) return res.status(400).json({ message: 'A valid product is required' });
    if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: 'Quantity must be a positive whole number' });
    await callProcedure('sp_cart_add', [req.user._id, productId, quantity]);
    res.json(await readCart(req.user._id));
  } catch (error) { next(error); }
};

const updateCartItem = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const quantity = Number(req.body.quantity);
    if (!Number.isSafeInteger(productId) || productId < 1 || !Number.isInteger(quantity)) {
      return res.status(400).json({ message: 'Enter a valid product and quantity' });
    }
    await callProcedure('sp_cart_update', [req.user._id, productId, quantity]);
    res.json(await readCart(req.user._id));
  } catch (error) { next(error); }
};

const removeFromCart = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isSafeInteger(productId) || productId < 1) return res.status(400).json({ message: 'A valid product is required' });
    await callProcedure('sp_cart_remove', [req.user._id, productId]);
    res.json(await readCart(req.user._id));
  } catch (error) { next(error); }
};

const clearCart = async (req, res, next) => {
  try { await callProcedure('sp_cart_clear', [req.user._id]); res.json([]); } catch (error) { next(error); }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
