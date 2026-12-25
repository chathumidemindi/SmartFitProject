const test = require('node:test');
const assert = require('node:assert/strict');

const {
  ProfileValidationError,
  toSafeAdminUserResponse,
  toSafeUserResponse,
  validateProfileUpdateInput
} = require('../security/profileData');
const {
  createGetProfileHandler,
  createSaveProfileHandler
} = require('../controllers/userController');

const makeResponse = () => {
  const response = {
    statusCode: 200,
    body: undefined,
    status(code) {
      response.statusCode = code;
      return response;
    },
    json(body) {
      response.body = body;
      return response;
    }
  };
  return response;
};

const nextThatFails = (error) => {
  if (error) throw error;
};

const fixtureUser = {
  _id: 'user-a',
  name: 'A User',
  email: 'a@example.test',
  password: 'never-return-this',
  passwordHash: 'never-return-this-either',
  role: 'admin',
  phone: '555-0100',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  bodyProfile: {
    genderPreference: 'female',
    measurements: {
      height: 170,
      waist: 70,
      hip: 95,
      futureSecretMeasurement: 123
    },
    bodyType: 'hourglass',
    confidence: 95,
    skinTone: 'medium',
    futureSensitiveField: 'do-not-return'
  }
};

test('safe user responses contain only feature fields', () => {
  assert.deepEqual(toSafeUserResponse(fixtureUser), {
    _id: 'user-a',
    name: 'A User',
    email: 'a@example.test',
    bodyProfile: {
      genderPreference: 'female',
      measurements: { height: 170, waist: 70, hip: 95 },
      bodyType: 'hourglass',
      confidence: 95,
      skinTone: 'medium'
    }
  });
});

test('admin responses expose only the separately authorized admin fields', () => {
  const response = toSafeAdminUserResponse(fixtureUser);
  assert.equal(response.phone, '555-0100');
  assert.equal(response.role, 'admin');
  assert.ok(response.createdAt);
  assert.equal(response.password, undefined);
  assert.equal(response.passwordHash, undefined);
});

test('profile update rejects protected and unknown fields', () => {
  for (const field of ['email', 'password', 'passwordHash', 'role', '_id', 'phone']) {
    assert.throws(
      () => validateProfileUpdateInput({ [field]: 'attacker-controlled' }),
      (error) => error instanceof ProfileValidationError && error.statusCode === 400
    );
  }

  assert.throws(
    () => validateProfileUpdateInput({ bodyProfile: { measurements: { height: 170, secret: 1 } } }),
    ProfileValidationError
  );
});

test('profile update validates nested fields and preserves legacy calculation inputs', () => {
  const input = validateProfileUpdateInput({
    name: 'Updated Name',
    manualBodyType: 'hourglass',
    bodyProfile: {
      genderPreference: 'female',
      measurements: { bust: 90, waist: 70, hip: 95 },
      skinTone: 'medium'
    }
  });

  assert.equal(input.name, 'Updated Name');
  assert.equal(input.manualBodyType, 'hourglass');
  assert.deepEqual(input.bodyProfile.measurements, { bust: 90, waist: 70, hip: 95 });
  assert.equal(input.bodyProfile.genderPreference, 'female');
});

test('default profile handlers reject requests without trusted authentication context', async () => {
  const response = makeResponse();
  let modelCalled = false;
  const userModel = {
    findOneAndUpdate: async () => {
      modelCalled = true;
      return fixtureUser;
    }
  };

  await createSaveProfileHandler({ userModel })(
    { body: { name: 'No Auth', bodyProfile: { bodyType: 'hourglass' } } },
    response,
    nextThatFails
  );

  assert.equal(response.statusCode, 401);
  assert.equal(modelCalled, false);
});

test('authenticated profile update uses only trusted ID and never upserts or returns secrets', async () => {
  let call;
  const userModel = {
    findOneAndUpdate: async (...args) => {
      call = args;
      return fixtureUser;
    }
  };
  const response = makeResponse();

  await createSaveProfileHandler({
    getAuthenticatedUser: async () => ({ userId: 'user-a' }),
    userModel
  })(
    {
      body: {
        name: 'Updated Name',
        bodyProfile: { bodyType: 'hourglass', skinTone: 'medium' }
      }
    },
    response,
    nextThatFails
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(call[0], { _id: 'user-a' });
  assert.equal(call[2].upsert, undefined);
  assert.equal(call[1].$set.name, 'Updated Name');
  assert.equal(call[1].$set.email, undefined);
  assert.equal(call[1].$set.password, undefined);
  assert.equal(response.body.data.user.password, undefined);
  assert.equal(response.body.data.user.role, undefined);
});

test('missing authenticated account returns 404 without account creation', async () => {
  let call;
  const userModel = {
    findOneAndUpdate: async (...args) => {
      call = args;
      return null;
    }
  };
  const response = makeResponse();

  await createSaveProfileHandler({
    getAuthenticatedUser: async () => ({ userId: 'missing-user' }),
    userModel
  })(
    { body: { bodyProfile: { bodyType: 'hourglass' } } },
    response,
    nextThatFails
  );

  assert.equal(response.statusCode, 404);
  assert.deepEqual(call[0], { _id: 'missing-user' });
  assert.equal(call[2].upsert, undefined);
});

test('profile read rejects a route ID belonging to another user', async () => {
  let modelCalled = false;
  const userModel = {
    findById: async () => {
      modelCalled = true;
      return fixtureUser;
    }
  };
  const response = makeResponse();

  await createGetProfileHandler({
    getAuthenticatedUser: async () => ({ userId: 'user-a' }),
    userModel
  })(
    { params: { id: 'user-b' } },
    response,
    nextThatFails
  );

  assert.equal(response.statusCode, 403);
  assert.equal(modelCalled, false);
});
