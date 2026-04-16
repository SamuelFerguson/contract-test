# Contract Testing Framework

Consumer-driven contract testing using [Pact](https://docs.pact.io/) and Jest.

## Overview

This framework ensures that a **consumer** (the service making API calls) and a **provider** (the service serving those calls) agree on the shape of their interactions. The consumer defines the contract; the provider verifies it.

```
Consumer Tests  →  Pact File (.json)  →  Provider Verification
```

## Project Structure

```
Contract_Test/
├── src/
│   └── apiClient.js                    # HTTP client used by the consumer
├── tests/
│   ├── consumer/
│   │   └── user.consumer.test.js       # Defines interactions & generates the pact
│   └── provider/
│       └── user.provider.test.js       # Verifies the pact against a real provider
├── pacts/
│   └── UserConsumer-UserProvider.json  # Auto-generated contract (commit this)
└── package.json
```

## Setup

```bash
npm install
```

## Running Tests

### Consumer tests (generate the contract)

```bash
npm run test:consumer
```

Runs the consumer test suite against a Pact mock server. On success, writes/updates the pact file in `pacts/`. Always run this before provider verification.

### Provider verification (verify the contract)

```bash
PROVIDER_BASE_URL=http://localhost:3001 npm run test:provider
```

Replays each interaction from the pact file against your running provider and asserts the responses match. The provider must be running before this command is executed.

`PROVIDER_BASE_URL` defaults to `http://localhost:3001` if the env var is not set.

## Writing Consumer Tests

Each test describes a single interaction: a request the consumer will make and the minimum response it needs.

```js
await provider
  .given('a user with ID 1 exists')       // provider state label
  .uponReceiving('a request for user 1')  // interaction description
  .withRequest({ method: 'GET', path: '/users/1' })
  .willRespondWith({
    status: 200,
    body: {
      id: integer(1),       // flexible matcher — any integer
      name: string('Alice'), // flexible matcher — any string
    },
  })
  .executeTest(async (mockServer) => {
    const client = new UserApiClient(mockServer.url);
    const user = await client.getUser(1);
    expect(user.id).toBeDefined();
  });
```

**Key rules:**
- Use Pact matchers (`integer`, `string`, `like`) rather than exact values — contracts should be flexible enough to survive cosmetic provider changes.
- The `given(...)` string is a state label that maps to a `stateHandler` on the provider side.
- Only assert fields the consumer actually uses.

## Writing Provider State Handlers

State handlers set up the provider's data before each interaction is replayed. Add one entry per `given(...)` label used in consumer tests.

```js
stateHandlers: {
  'a user with ID 1 exists': async () => {
    // Seed your database, configure mocks, etc.
  },
},
```

## Pact File

The generated `pacts/UserConsumer-UserProvider.json` is the contract. **Commit this file** — it is the source of truth shared between consumer and provider teams.

Do not edit it by hand. Re-run `npm run test:consumer` to regenerate it after changing consumer tests.

## Matchers Reference

| Matcher | Usage | Matches |
|---|---|---|
| `like(value)` | `like({ id: 1 })` | Same structure, any values |
| `integer(n)` | `integer(1)` | Any integer |
| `string(s)` | `string('Alice')` | Any string |
| `eachLike(obj)` | `eachLike({ id: 1 })` | Array with at least one matching element |
| `regex(r, val)` | `regex(/\d+/, '123')` | String matching the pattern |

Full reference: https://docs.pact.io/implementation_guides/javascript/docs/matching

## Adding a New Consumer/Provider Pair

1. Create `tests/consumer/<name>.consumer.test.js` — set `consumer` and `provider` names in the `PactV3` constructor.
2. Run `npm run test:consumer` to generate `pacts/<Consumer>-<Provider>.json`.
3. Create `tests/provider/<name>.provider.test.js` — point `pactUrls` at the generated file and fill in `stateHandlers`.
4. Run `npm run test:provider` against a running provider instance.
