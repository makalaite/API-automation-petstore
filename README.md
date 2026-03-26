# PetStore API Test Automation

API test automation for the [PetStore API](https://petstore.swagger.io) using **Playwright** and **JavaScript**.

## Setup

**Prerequisites:** Node.js installed ([nodejs.org](https://nodejs.org/))

```bash
# Install dependencies
npm install

# Install Playwright (required once)
npm run install-playwright
```

## Running the Tests

```bash
# Run all tests
npm test

# View the HTML report after a run
npx playwright show-report
```

## Project Structure

```
├── petstore_api.js          # API client (create, get, delete pets & orders)
├── playwright.config.js     # Playwright configuration
├── tests/
│   ├── petstore.spec.js     # Main test suite
│   └── simple.spec.js       # Basic connectivity test
└── additional_test_cases.md # Additional test scenarios (not automated)
```

## Test Cases

| Test | Description |
|------|-------------|
| Complete PetStore workflow | Creates 4 pets, places 2 orders per pet, deletes all, verifies 404 |
| Error handling scenarios | Confirms non-existent pet/order IDs return 404 |
| Pet creation and retrieval | Creates a pet and verifies it can be retrieved by ID |

## Notes & Assumptions

- **Base URL:** `https://petstore.swagger.io/v2`
- **Auth:** `api_key: special-key` header is sent on all DELETE requests, as required.
- **DELETE flakiness:** The API's DELETE endpoints are unreliable. The client retries up to 5 times before giving up. A deletion returning 404 is treated as success (already gone).
- **Test data:** Pet and order IDs are randomly generated via Faker.js to avoid conflicts with existing data.
- **Cleanup:** `afterEach` runs `cleanupAllCreatedResources()` as a safety net after every test, in addition to the explicit deletion step in the main workflow test.
- **Public API:** Tests run against the shared public Petstore instance, so occasional failures due to external API instability are possible.
