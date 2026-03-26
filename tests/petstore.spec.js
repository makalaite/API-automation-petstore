const { test, expect } = require('@playwright/test');
const { PetStoreAPI } = require('../petstore_api');

test.describe('PetStore API Automation', () => {
    let api;

    test.beforeEach(async ({ request }) => {
        api = new PetStoreAPI(request);
    });

    test.afterEach(async () => {
        await api.cleanupAllCreatedResources();
    });

    test('Complete PetStore workflow - Create, Order, Delete, Verify', async () => {
        // Step 1: Create 4 pets with status "available"
        const petNames = ['Buddy', 'Luna', 'Max', 'Bella'];
        const createdPets = [];

        for (const name of petNames) {
            const pet = await api.createPet(name, 'Dogs', 'available');
            createdPets.push(pet);
            expect(pet.name).toBe(name);
            expect(pet.status).toBe('available');

            const retrievedPet = await api.getPet(pet.id);
            expect(retrievedPet).not.toBeNull();
        }

        // Step 2: Place multiple orders for each created pet
        const createdOrders = [];

        for (const pet of createdPets) {
            for (let i = 0; i < 2; i++) {
                const quantity = i + 1;
                const order = await api.placeOrder(pet.id, quantity);
                createdOrders.push(order);

                expect(order.petId).toBe(pet.id);
                expect(order.quantity).toBe(quantity);
                expect(order.status).toBe('placed');

                const retrievedOrder = await api.getOrder(order.id);
                expect(retrievedOrder).not.toBeNull();
            }
        }

        // Wait before deletion to ensure all resources are properly created
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Step 3: Delete all orders and pets
        const deletedOrderIds = [];

        for (const order of createdOrders) {
            if (await api.deleteOrder(order.id)) {
                deletedOrderIds.push(order.id);
            }
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        const deletedPetIds = [];

        for (const pet of createdPets) {
            if (await api.deletePet(pet.id)) {
                deletedPetIds.push(pet.id);
            }
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        // Assert all resources were deleted (retries handle flakiness)
        expect(deletedOrderIds.length).toBe(createdOrders.length);
        expect(deletedPetIds.length).toBe(createdPets.length);

        // Step 4: Verify deleted resources return 404
        await new Promise(resolve => setTimeout(resolve, 3000));

        for (const orderId of deletedOrderIds) {
            expect(await api.getOrder(orderId)).toBeNull();
            console.log(`✓ Order ${orderId} properly returns 404`);
        }

        for (const petId of deletedPetIds) {
            expect(await api.getPet(petId)).toBeNull();
            console.log(`✓ Pet ${petId} properly returns 404`);
        }
    });

    test('Error handling scenarios', async () => {
        expect(await api.getPet(999999)).toBeNull();
        expect(await api.getOrder(999999)).toBeNull();
    });

    test('Pet creation and retrieval operations', async () => {
        const pet = await api.createPet('TestPet', 'Dogs', 'available');
        expect(pet.name).toBe('TestPet');
        expect(pet.status).toBe('available');

        const retrievedPet = await api.getPet(pet.id);
        expect(retrievedPet).not.toBeNull();
        expect(retrievedPet.id).toBe(pet.id);
    });
});