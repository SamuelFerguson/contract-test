const { PactV3, MatchersV3 } = require('@pact-foundation/pact');
const { integer, string } = MatchersV3;
const path = require('path');
const UserApiClient = require('../../src/apiClient');

const brokerUrl = process.env.PACT_BROKER_BASE_URL;
const brokerToken = process.env.PACT_BROKER_TOKEN;
const usingBroker = !!(brokerUrl && brokerToken);

const provider = new PactV3({
  consumer: 'UserConsumer',
  provider: 'UserProvider',
  dir: path.resolve(__dirname, '../../pacts'),
  logLevel: 'warn',
  ...(usingBroker && {
    publishOptions: {
      pactBrokerUrl: brokerUrl,
      pactBrokerToken: brokerToken,
      consumerVersion: process.env.PACT_CONSUMER_VERSION || 'local',
      tags: [process.env.PACT_CONSUMER_TAG || 'main'],
    },
  }),
});

describe('User API - Consumer Contract', () => {
  describe('GET /users/:id', () => {
    it('returns an existing user', async () => {
      await provider
        .given('a user with ID 1 exists')
        .uponReceiving('a request for user 1')
        .withRequest({
          method: 'GET',
          path: '/users/1',
        })
        .willRespondWith({
          status: 200,
          headers: { 'Content-Type': 'application/json' },
          body: {
            id: integer(1),
            name: string('Alice'),
            email: string('alice@example.com'),
          },
        })
        .executeTest(async (mockServer) => {
          const client = new UserApiClient(mockServer.url);
          const user = await client.getUser(1);
          expect(user.id).toBeDefined();
          expect(user.name).toBeDefined();
          expect(user.email).toBeDefined();
        });
    });
  });

  describe('POST /users', () => {
    it('creates a new user', async () => {
      await provider
        .given('the user service is available')
        .uponReceiving('a request to create a user')
        .withRequest({
          method: 'POST',
          path: '/users',
          headers: { 'Content-Type': 'application/json' },
          body: {
            name: 'Bob',
            email: 'bob@example.com',
          },
        })
        .willRespondWith({
          status: 201,
          headers: { 'Content-Type': 'application/json' },
          body: {
            id: integer(2),
            name: string('Bob'),
            email: string('bob@example.com'),
          },
        })
        .executeTest(async (mockServer) => {
          const client = new UserApiClient(mockServer.url);
          const user = await client.createUser({ name: 'Bob', email: 'bob@example.com' });
          expect(user.id).toBeDefined();
          expect(user.name).toBe('Bob');
          expect(user.email).toBe('bob@example.com');
        });
    });
  });
});
