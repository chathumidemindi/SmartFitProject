const test = require('node:test');
const assert = require('node:assert/strict');

const { createGetRecommendationsHandler } = require('../controllers/recommendationController');
const { createTryOnGarmentHandler } = require('../controllers/clothesController');

const response = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; }
});

const next = (error) => { if (error) throw error; };
const garmentModel = {
  findOne: () => ({ lean: async () => ({ status: 'active', id: 'shirt-1' }) }),
  findById: () => ({ lean: async () => null })
};

test('guest recommendations require explicit inline profile data', async () => {
  const res = response();
  await createGetRecommendationsHandler({
    userModel: { findById: async () => { throw new Error('private profile read'); } }
  })({ params: { userId: 'guest' }, body: {} }, res, next);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /inline profile/i);
});

test('stored recommendation lookup fails closed when the account is missing', async () => {
  const res = response();
  await createGetRecommendationsHandler({
    getAuthenticatedUser: async () => ({ userId: 'user-a' }),
    userModel: { findById: async () => null }
  })({ params: { userId: 'user-a' }, body: { bodyProfile: { bodyType: 'hourglass' } } }, res, next);
  assert.equal(res.statusCode, 404);
});

test('recommendations reject a requested profile owned by another user', async () => {
  const res = response();
  await createGetRecommendationsHandler({
    getAuthenticatedUser: async () => ({ userId: 'user-a' }),
    userModel: { findById: async () => { throw new Error('must not read another profile'); } }
  })({ params: { userId: 'user-b' }, body: { bodyProfile: { bodyType: 'hourglass' } } }, res, next);
  assert.equal(res.statusCode, 403);
});

test('guest try-on requires inline data and never reads a stored profile', async () => {
  const res = response();
  await createTryOnGarmentHandler({
    clothesModel: garmentModel,
    userModel: { findById: async () => { throw new Error('private profile read'); } }
  })({ params: { id: 'shirt-1' }, body: { userId: 'guest' } }, res, next);
  assert.equal(res.statusCode, 400);
});

test('stored try-on lookup does not fall back to inline guest data', async () => {
  const res = response();
  await createTryOnGarmentHandler({
    clothesModel: garmentModel,
    getAuthenticatedUser: async () => ({ userId: 'user-a' }),
    userModel: { findById: async () => null }
  })({
    params: { id: 'shirt-1' },
    body: { userId: 'user-a', bodyProfile: { bodyType: 'hourglass' } }
  }, res, next);
  assert.equal(res.statusCode, 404);
});

test('try-on rejects a requested profile owned by another user', async () => {
  const res = response();
  await createTryOnGarmentHandler({
    clothesModel: garmentModel,
    getAuthenticatedUser: async () => ({ userId: 'user-a' }),
    userModel: { findById: async () => { throw new Error('must not read another profile'); } }
  })({
    params: { id: 'shirt-1' },
    body: { userId: 'user-b', bodyProfile: { bodyType: 'hourglass' } }
  }, res, next);
  assert.equal(res.statusCode, 403);
});
