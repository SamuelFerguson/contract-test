const { Verifier } = require('@pact-foundation/pact');
const path = require('path');

// Replace this with your real provider server setup
const PROVIDER_BASE_URL = process.env.PROVIDER_BASE_URL || 'http://localhost:3001';

describe('User API - Provider Verification', () => {
  it('verifies the consumer contract', async () => {
    const verifier = new Verifier({
      provider: 'UserProvider',
      providerBaseUrl: PROVIDER_BASE_URL,
      pactUrls: [path.resolve(__dirname, '../../pacts/UserConsumer-UserProvider.json')],
      stateHandlers: {
        'a user with ID 1 exists': async () => {
          // Seed your test database / mock store here
          console.log('Setting up: user with ID 1');
        },
        'the user service is available': async () => {
          // Any setup needed for create
        },
      },
      logLevel: 'warn',
    });

    await verifier.verifyProvider();
  });
});
