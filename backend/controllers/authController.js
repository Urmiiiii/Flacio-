const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { callProcedure, firstRow } = require('../config/database');

const generateToken = (id) => jwt.sign({ id: Number(id) }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '30d' });

function publicUser(row) {
  if (!row) return null;
  return {
    _id: Number(row._id), name: row.name, email: row.email, role: row.role,
    avatar: row.avatar || '',
    shippingAddress: {
      street: row.street || '', city: row.city || '', state: row.state || '',
      zipCode: row.zipCode || '', country: row.country || 'India',
    },
    createdAt: row.createdAt, updatedAt: row.updatedAt,
  };
}

const register = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const result = await callProcedure('sp_user_create', [req.body.name, req.body.email, passwordHash]);
    const user = firstRow(result);
    res.status(201).json({ _id: Number(user._id), name: user.name, email: user.email, role: user.role, token: generateToken(user._id) });
  } catch (error) { next(error); }
};

const login = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const user = firstRow(await callProcedure('sp_user_by_email', [req.body.email]));
    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ _id: Number(user._id), name: user.name, email: user.email, role: user.role, token: generateToken(user._id) });
  } catch (error) { next(error); }
};

const getProfile = async (req, res, next) => {
  try {
    const user = firstRow(await callProcedure('sp_user_by_id', [req.user._id]));
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(publicUser(user));
  } catch (error) { next(error); }
};

const updateProfile = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  try {
    const hasAddress = req.body.shippingAddress && typeof req.body.shippingAddress === 'object';
    const address = req.body.shippingAddress || {};
    const passwordHash = req.body.password ? await bcrypt.hash(req.body.password, 10) : null;
    const result = await callProcedure('sp_user_profile_update', [
      req.user._id, req.body.name ?? null, req.body.email ?? null, passwordHash,
      req.body.avatar === undefined ? null : req.body.avatar, hasAddress ? 1 : 0,
      address.street ?? null, address.city ?? null, address.state ?? null, address.zipCode ?? null, address.country ?? null,
    ]);
    const user = firstRow(result);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ _id: Number(user._id), name: user.name, email: user.email, role: user.role, avatar: user.avatar || '', shippingAddress: publicUser(user).shippingAddress, token: generateToken(user._id) });
  } catch (error) { next(error); }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = (await callProcedure('sp_admin_users'))[0] || [];
    res.json(users.map((user) => ({ ...user, _id: Number(user._id), avatar: user.avatar || '' })));
  } catch (error) { next(error); }
};

const deleteUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(404).json({ message: 'User not found' });
    if (id === Number(req.user._id)) return res.status(400).json({ message: 'You cannot delete your own account' });
    const result = firstRow(await callProcedure('sp_admin_user_delete', [id]));
    if (!result?.affectedRows) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (error) { next(error); }
};

module.exports = { register, login, getProfile, updateProfile, getAllUsers, deleteUser };
