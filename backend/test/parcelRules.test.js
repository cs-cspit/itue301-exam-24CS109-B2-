const { test } = require('node:test');
const assert = require('node:assert/strict');

function computeCharge(weightKg, serviceType) {
  return Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
}

function canAdvance(current, target) {
  const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
  const idx = FLOW.indexOf(current);
  return idx >= 0 && idx < FLOW.length - 1 && target === FLOW[idx + 1];
}

test('charge calculation applies base rate, weight multiplier, and express factor', () => {
  assert.equal(computeCharge(2, 'express'), 135);
  assert.equal(computeCharge(2, 'standard'), 90);
  assert.equal(computeCharge(1.5, 'express'), 120);
});

test('status transition allows only single-step forward moves', () => {
  assert.equal(canAdvance('booked', 'in-transit'), true);
  assert.equal(canAdvance('in-transit', 'out-for-delivery'), true);
  assert.equal(canAdvance('booked', 'delivered'), false);
  assert.equal(canAdvance('in-transit', 'booked'), false);
  assert.equal(canAdvance('delivered', 'in-transit'), false);
  assert.equal(canAdvance('cancelled', 'in-transit'), false);
});
