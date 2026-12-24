const { callProcedure, firstRow, parseJson } = require('../config/database');

const ORDER_STATUSES = new Set(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']);
const PAYMENT_STATUSES = new Set(['Pending', 'Paid', 'Failed']);
const validId = (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0;

function normalizeOrder(row) {
  if (!row) return null;
  const user = parseJson(row.user, null) || (row.userId ? { _id: Number(row.userId), name: row.userName, email: row.userEmail } : null);
  const orderItems = parseJson(row.orderItems, []);
  return {
    ...row,
    _id: Number(row._id),
    user: user && { ...user, _id: Number(user._id) },
    shippingAddress: parseJson(row.shippingAddress, {}),
    orderItems: (Array.isArray(orderItems) ? orderItems : []).map((item) => {
      const product = parseJson(item.product, item.product);
      return {
        ...item,
        product: product && { ...product, _id: product._id == null ? null : Number(product._id), images: parseJson(product.images, []) },
        price: Number(item.price),
        quantity: Number(item.quantity),
      };
    }),
    subtotal: Number(row.subtotal),
    shippingPrice: Number(row.shippingPrice),
    totalPrice: Number(row.totalPrice),
  };
}

const placeOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, phone, paymentMethod } = req.body;
    if (!Array.isArray(orderItems) || orderItems.length === 0) return res.status(400).json({ message: 'No order items' });
    for (const item of orderItems) {
      if (!validId(item.product) || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
        return res.status(400).json({ message: 'Invalid item quantity' });
      }
    }
    if (!shippingAddress?.street || !shippingAddress?.city || !shippingAddress?.state || !shippingAddress?.zipCode) {
      return res.status(400).json({ message: 'Complete your shipping address before placing the order' });
    }
    const demoMethods = ['Demo UPI', 'Demo Cards', 'Demo Netbanking', 'Demo Wallet', 'Demo Pay Later'];
    const method = demoMethods.includes(paymentMethod) ? paymentMethod : 'Cash on delivery';
    const placed = firstRow(await callProcedure('sp_order_place', [req.user._id, JSON.stringify(orderItems), JSON.stringify(shippingAddress), phone || '', method]));
    const order = normalizeOrder(firstRow(await callProcedure('sp_order_get', [Number(placed.orderId)])));
    res.status(201).json(order);
  } catch (error) { next(error); }
};

const getMyOrders = async (req, res, next) => {
  try {
    const rows = (await callProcedure('sp_orders_list', [req.user._id, 0]))[0] || [];
    res.json(rows.map(normalizeOrder));
  } catch (error) { next(error); }
};

const getOrderById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(404).json({ message: 'Order not found' });
    const order = normalizeOrder(firstRow(await callProcedure('sp_order_get', [id])));
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user?._id !== Number(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Not authorized' });
    res.json(order);
  } catch (error) { next(error); }
};

const getAllOrders = async (req, res, next) => {
  try {
    const rows = (await callProcedure('sp_orders_list', [req.user._id, 1]))[0] || [];
    res.json(rows.map(normalizeOrder));
  } catch (error) { next(error); }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { orderStatus, paymentStatus } = req.body;
    if (!validId(id)) return res.status(404).json({ message: 'Order not found' });
    if (orderStatus && !ORDER_STATUSES.has(orderStatus)) return res.status(400).json({ message: 'Invalid order status' });
    if (paymentStatus && !PAYMENT_STATUSES.has(paymentStatus)) return res.status(400).json({ message: 'Invalid payment status' });
    const result = firstRow(await callProcedure('sp_order_status_update', [id, orderStatus || '', paymentStatus || '']));
    if (!result?.affectedRows) {
      const existing = firstRow(await callProcedure('sp_order_get', [id]));
      if (!existing) return res.status(404).json({ message: 'Order not found' });
    }
    res.json(normalizeOrder(firstRow(await callProcedure('sp_order_get', [id]))));
  } catch (error) { next(error); }
};

module.exports = { placeOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus };
