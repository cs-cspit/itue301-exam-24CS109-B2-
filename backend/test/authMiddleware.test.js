const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; }
  };
}

test('authGuard rejects missing or invalid Bearer token with 401', () => {
  for (const auth of [undefined, 'Basic abc', 'Bearer bad.token.here']) {
    const res = mockRes();
    let nextCalled = false;
    authGuard({ headers: { authorization: auth } }, res, () => { nextCalled = true; });
    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  }
});

test('authGuard attaches req.user for valid JWT', () => {
  const token = jwt.sign({ id: 'u1', role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = mockRes();
  let nextCalled = false;
  authGuard(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.deepEqual(req.user, { id: 'u1', role: 'customer' });
});

test('authorize returns 403 when role is not permitted', () => {
  const res = mockRes();
  let nextCalled = false;
  authorize('agent')({ user: { id: 'u1', role: 'customer' } }, res, () => { nextCalled = true; });
  assert.equal(res.statusCode, 403);
  assert.equal(nextCalled, false);
});
