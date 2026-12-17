const jwt = require('jsonwebtoken');
const { callProcedure, firstRow } = require('../config/database');

const protect = async (req, res, next) => {
  const authorization = req.headers.authorization || '';
  if (!authorization.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
    const id = Number(decoded.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(401).json({ message: 'Not authorized, token failed' });
    const user = firstRow(await callProcedure('sp_user_by_id', [id]));
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = { ...user, _id: Number(user._id) };
    next();
  } catch {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  res.status(403).json({ message: 'Access denied: Admins only' });
};

module.exports = { protect, adminOnly };
