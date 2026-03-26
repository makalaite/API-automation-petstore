// Global setup for Playwright tests
async function globalSetup(config) {
  console.log('🚀 Starting PetStore API Test Suite');
  console.log('Base URL:', config.use.baseURL);
  console.log('Test Directory:', config.testDir);
}

module.exports = globalSetup;