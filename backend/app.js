const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createHash, randomBytes, randomUUID } = require('node:crypto');
const NodeCache = require('node-cache');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');
const authGuard = require('./middleware/authGuard');
const authorize = require('./middleware/authorize');
const events = require('./events/parcelEvents');
const app = express();
const cache = new NodeCache({ stdTTL: 60 });
const run = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (res, status, message) => res.status(status).json({ success: false, message });
app.use(require('./middleware/requestLogger'));
app.use(express.json());
app.use(cors({ exposedHeaders: ['X-Cache'] }));
const router = express.Router();
router.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));
router.post('/auth/register', run(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) return fail(res, 400, 'Password must be 8–72 bytes');
  const customer = await Customer.create({ name, email, phone, password: await bcrypt.hash(password, 12), role: 'customer' });
  res.status(201).json({ success: true, customer: { id: customer.id, name: customer.name, email: customer.email, role: customer.role } });
}));
router.post('/auth/login', run(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') return fail(res, 400, 'Email and password are required');
  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!customer || !(await bcrypt.compare(password, customer.password))) return fail(res, 401, 'Invalid email or password');
  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, customer: { id: customer.id, name: customer.name, email: customer.email, role: customer.role } });
}));
router.post('/auth/forgot-password', run(async (req, res) => {
  const { email } = req.body;
  if (typeof email !== 'string' || !email.trim()) return fail(res, 400, 'Email is required');
  const customer = await Customer.findOne({ email: email.trim().toLowerCase() });
  let mailPreview;
  if (customer) {
    const resetToken = randomBytes(16).toString('hex');
    customer.resetTokenHash = createHash('sha256').update(resetToken).digest('hex');
    customer.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
    await customer.save();
    const origin = process.env.FRONTEND_URL || req.headers.origin || 'http://localhost:5173';
    const resetUrl = `${origin}/forgot-password?token=${resetToken}`;
    events.emit('password-reset-requested', { email: customer.email, name: customer.name, resetToken, resetUrl });
    if (process.env.NODE_ENV !== 'production') mailPreview = { to: customer.email, token: resetToken, resetUrl };
  }
  res.json({ success: true, message: 'If that email is registered, a password reset mail has been sent.', ...(mailPreview && { mailPreview }) });
}));
router.post('/auth/reset-password', run(async (req, res) => {
  const { token, password } = req.body;
  if (typeof token !== 'string' || !token.trim()) return fail(res, 400, 'Reset token is required');
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) return fail(res, 400, 'Password must be 8–72 bytes');
  const resetTokenHash = createHash('sha256').update(token.trim()).digest('hex');
  const customer = await Customer.findOne({ resetTokenHash, resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires');
  if (!customer) return fail(res, 400, 'Invalid or expired reset token');
  customer.password = await bcrypt.hash(password, 12);
  customer.resetTokenHash = undefined;
  customer.resetTokenExpires = undefined;
  await customer.save();
  res.json({ success: true, message: 'Password reset successful. You can now sign in.' });
}));
router.get('/hubs', run(async (req, res) => {
  let hubs = cache.get('hubs:all');
  res.set('X-Cache', hubs ? 'HIT' : 'MISS');
  if (!hubs) { hubs = await Hub.find().sort({ name: 1 }).lean(); cache.set('hubs:all', hubs); }
  res.json({ success: true, hubs });
}));
router.patch('/hubs/:id', authGuard, authorize('agent'), run(async (req, res) => {
  const hub = await Hub.findByIdAndUpdate(req.params.id, [{ $set: { isOperational: { $not: '$isOperational' } } }], { new: true });
  if (!hub) return fail(res, 404, 'Hub not found');
  cache.del('hubs:all');
  res.json({ success: true, hub });
}));
router.post('/parcels', authGuard, authorize('customer'), require('./middleware/validateParcel'), run(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) return fail(res, 400, 'Origin hub does not exist or is not operational');
  const customer = await Customer.findById(req.user.id);
  if (!customer) return fail(res, 401, 'Customer no longer exists');
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
  const parcel = await Parcel.create({ trackingId: 'SP' + randomUUID().replaceAll('-', '').toUpperCase(), customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge });
  events.emit('parcel-booked', { trackingId: parcel.trackingId, destinationCity, email: customer.email });
  res.status(201).json({ success: true, parcel });
}));
router.get('/parcels', authGuard, authorize('agent', 'admin'), run(async (req, res) => {
  const parcels = await Parcel.find().sort({ createdAt: -1 }).populate('originHubId', 'name city').populate('customerId', 'name email');
  res.json({ success: true, parcels });
}));
router.get('/parcels/my', authGuard, authorize('customer'), run(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city');
  res.json({ success: true, parcels });
}));
router.patch('/parcels/:id/cancel', authGuard, run(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found');
  if (String(parcel.customerId) !== req.user.id) return fail(res, 403, 'You do not own this parcel');
  const updated = await Parcel.findOneAndUpdate({ _id: parcel.id, status: 'booked' }, { status: 'cancelled' }, { new: true, runValidators: true });
  if (!updated) return fail(res, 400, 'Only booked parcels can be cancelled');
  res.json({ success: true, parcel: updated });
}));
router.patch('/parcels/:id/status', authGuard, authorize('agent'), run(async (req, res) => {
  const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found');
  const index = FLOW.indexOf(parcel.status);
  if (index < 0 || index === FLOW.length - 1 || req.body.status !== FLOW[index + 1]) return fail(res, 400, 'Only the next forward status is allowed');
  const updated = await Parcel.findOneAndUpdate({ _id: parcel.id, status: parcel.status }, { status: req.body.status }, { new: true, runValidators: true });
  if (!updated) return fail(res, 409, 'Parcel changed; refresh and retry');
  res.json({ success: true, parcel: updated });
}));
app.use('/api/v1', router);
app.use((req, res) => fail(res, 404, 'Route not found'));
app.use(require('./middleware/errorHandler'));
module.exports = app;
