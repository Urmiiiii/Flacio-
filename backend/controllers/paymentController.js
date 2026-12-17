const crypto = require('crypto');
const { callProcedure, firstRow } = require('../config/database');

const hasTestCredentials = () => Boolean(
  process.env.RAZORPAY_KEY_ID?.startsWith('rzp_test_') && process.env.RAZORPAY_KEY_SECRET,
);

async function razorpayRequest(path, method = 'GET', body) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error?.description || 'Razorpay request failed');
    error.statusCode = response.status === 401 ? 503 : 502;
    throw error;
  }
  return data;
}

function validSignature(orderId, paymentId, signature) {
  if (typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`).digest();
  const actual = Buffer.from(signature, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(expected, actual);
}

const createRazorpayOrder = async (req, res, next) => {
  let localOrderId;
  try {
    if (!hasTestCredentials()) return res.status(503).json({ message: 'Add Razorpay test credentials to backend/.env first' });
    const { orderItems, shippingAddress, phone } = req.body;
    if (!Array.isArray(orderItems) || !orderItems.length || orderItems.some((item) =>
      !Number.isSafeInteger(Number(item.product)) || Number(item.product) < 1 ||
      !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1)) {
      return res.status(400).json({ message: 'Your cart has invalid items' });
    }

    const started = firstRow(await callProcedure('sp_razorpay_order_start', [
      req.user._id, JSON.stringify(orderItems), JSON.stringify(shippingAddress || {}), phone || '',
    ]));
    localOrderId = Number(started.localOrderId);
    const remoteOrder = await razorpayRequest('/orders', 'POST', {
      amount: Number(started.amount), currency: started.currency,
      receipt: `flacio_${localOrderId}_${Date.now()}`,
      notes: { localOrderId: String(localOrderId), userId: String(req.user._id) },
    });
    const attached = firstRow(await callProcedure('sp_razorpay_order_attach', [localOrderId, remoteOrder.id, req.user._id]));
    if (!Number(attached?.affectedRows)) throw new Error('Could not link the Razorpay order to the local order');
    res.status(201).json({
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: remoteOrder.id,
      localOrderId,
      amount: Number(started.amount),
      currency: started.currency,
    });
  } catch (error) {
    if (localOrderId) {
      try { await callProcedure('sp_razorpay_payment_failed', [localOrderId, req.user._id, 'Could not initialize Razorpay checkout']); } catch { /* retain the original error */ }
    }
    next(error);
  }
};

const verifyRazorpayPayment = async (req, res, next) => {
  try {
    if (!hasTestCredentials()) return res.status(503).json({ message: 'Razorpay test credentials are not configured' });
    const { localOrderId, razorpay_order_id: razorpayOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
    if (!Number.isSafeInteger(Number(localOrderId)) || Number(localOrderId) < 1 || !paymentId || !razorpayOrderId) {
      return res.status(400).json({ message: 'Payment response is incomplete' });
    }
    const context = firstRow(await callProcedure('sp_razorpay_payment_context', [Number(localOrderId), req.user._id]));
    if (!context || context.razorpayOrderId !== razorpayOrderId) return res.status(400).json({ message: 'Payment order does not match' });
    if (!validSignature(razorpayOrderId, paymentId, signature)) return res.status(400).json({ message: 'Payment signature could not be verified' });

    let payment = await razorpayRequest(`/payments/${encodeURIComponent(paymentId)}`);
    if (payment.order_id !== razorpayOrderId || Number(payment.amount) !== Number(context.amount) || payment.currency !== context.currency) {
      return res.status(400).json({ message: 'Payment details do not match this order' });
    }
    if (payment.status === 'authorized') {
      payment = await razorpayRequest(`/payments/${encodeURIComponent(paymentId)}/capture`, 'POST', {
        amount: Number(context.amount), currency: context.currency,
      });
    }
    if (payment.status !== 'captured') return res.status(409).json({ message: 'Payment is not captured yet. Please try again shortly.' });

    const result = firstRow(await callProcedure('sp_razorpay_payment_paid', [Number(localOrderId), paymentId]));
    if (!Number(result?.paid)) return res.status(409).json({ message: 'This payment could not be applied to the order' });
    res.json({ success: true, orderId: Number(localOrderId), message: 'Payment verified successfully' });
  } catch (error) { next(error); }
};

const failRazorpayPayment = async (req, res, next) => {
  try {
    if (!hasTestCredentials()) return res.status(503).json({ message: 'Razorpay test credentials are not configured' });
    const localOrderId = Number(req.body.localOrderId);
    if (!Number.isSafeInteger(localOrderId) || localOrderId < 1) return res.status(400).json({ message: 'Invalid order' });
    const context = firstRow(await callProcedure('sp_razorpay_payment_context', [localOrderId, req.user._id]));
    if (!context) return res.status(404).json({ message: 'Payment order not found' });
    if (context.status !== 'created') return res.json({ released: false });

    const remote = await razorpayRequest(`/orders/${encodeURIComponent(context.razorpayOrderId)}/payments`);
    if ((remote.items || []).some((payment) => ['authorized', 'captured'].includes(payment.status))) {
      return res.status(409).json({ message: 'A payment is still processing. Please check your orders before retrying.' });
    }
    await callProcedure('sp_razorpay_payment_failed', [localOrderId, req.user._id, 'Payment was cancelled or failed']);
    res.json({ released: true });
  } catch (error) { next(error); }
};

module.exports = { createRazorpayOrder, verifyRazorpayPayment, failRazorpayPayment };
