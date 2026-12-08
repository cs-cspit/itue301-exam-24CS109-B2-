const { test } = require('node:test');
const assert = require('node:assert/strict');
const validate = require('../middleware/validateParcel');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
test('parcel middleware rejects invalid body before calling next', () => {
  for (const body of [{}, { destinationCity: ' ', weightKg: 1 }, { destinationCity: 'Anand', weightKg: '2' }, { destinationCity: 'Anand', weightKg: 31 }, { destinationCity: 'Anand', weightKg: 2, serviceType: 'overnight' }]) {
    let status, nextCalled = false;
    const res = { status(code) { status = code; return this; }, json() {} };
    validate({ body }, res, () => { nextCalled = true; });
    assert.equal(status, 400); assert.equal(nextCalled, false);
  }
});
test('parcel middleware accepts valid standard and express bookings', () => {
  for (const serviceType of ['standard', 'express']) {
    let called = false;
    validate({ body: { destinationCity: 'Anand', weightKg: 2, serviceType } }, {}, () => { called = true; });
    assert.equal(called, true);
  }
});
test('schemas enforce collection names, hash selection and compound index', () => {
  assert.equal(Customer.collection.name, 'Customer'); assert.equal(Hub.collection.name, 'Hub'); assert.equal(Parcel.collection.name, 'Parcel');
  assert.equal(Customer.schema.path('password').options.select, false);
  assert.ok(Parcel.schema.indexes().some(([keys]) => keys.customerId === 1 && keys.createdAt === -1));
});
test('schema validation rejects malformed pincode and email', () => {
  assert.ok(new Hub({ name: 'Hub', city: 'Anand', pincode: '123' }).validateSync().errors.pincode);
  assert.ok(new Customer({ name: 'Test', email: 'invalid', password: 'hash' }).validateSync().errors.email);
});
