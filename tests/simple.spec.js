const { test, expect } = require('@playwright/test');
const { faker } = require('@faker-js/faker');

test('Simple API test', async ({ request }) => {
    console.log('Test starting...');
    
    // Test basic faker functionality
    const randomId = faker.number.int({ min: 1000, max: 999999 });
    console.log('Generated ID:', randomId);
    
    // Test basic API call
    const response = await request.get('https://petstore.swagger.io/v2/pet/1');
    console.log('Response status:', response.status());
    
    expect([200, 404]).toContain(response.status()); // pet may or may not exist
});