const { Verifier } = require('@pact-foundation/pact');
const path = require('path');

const PROVIDER_BASE_URL = process.env.PROVIDER_BASE_URL || 'http://localhost:3001';

const brokerUrl = process.env.PACT_BROKER_BASE_URL;
const brokerToken = process.env.PACT_BROKER_TOKEN;
const usingBroker = !!(brokerUrl && brokerToken);

const stateHandlers = {
  'a user with ID 1 exists': async () => {
    // Seed your test database / mock store here
  },
  'the user service is available': async () => {
    // Any setup needed for create
  },
};

const verifierOptions = {
  provider: 'UserProvider',
  providerBaseUrl: PROVIDER_BASE_URL,
  stateHandlers,
  logLevel: 'warn',
  ...(usingBroker
    ? {
        pactBrokerUrl: brokerUrl,
        pactBrokerToken: brokerToken,
        consumerVersionTags: [process.env.PACT_CONSUMER_TAG || 'main'],
        publishVerificationResult: true,
        providerVersion: process.env.PACT_PROVIDER_VERSION || 'local',
      }
    : {
        pactUrls: [path.resolve(__dirname, '../../pacts/UserConsumer-UserProvider.json')],
      }),
};

describe('User API - Provider Verification', () => {
  it('verifies the consumer contract', async () => {
    const verifier = new Verifier(verifierOptions);
    await verifier.verifyProvider();
  });
});
