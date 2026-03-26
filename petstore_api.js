const { faker } = require('@faker-js/faker');

class PetStoreAPI {
    constructor(request, baseUrl = "https://petstore.swagger.io/v2") {
        this.baseUrl = baseUrl;
        this.apiKey = "special-key";
        this.request = request;
        this.createdPets = [];
        this.createdOrders = [];
    }

    async makeRequest(method, endpoint, data = null, useApiKey = false, maxRetries = 3) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {};
        
        if (useApiKey) {
            headers["api_key"] = this.apiKey;
        }

        if (data) {
            headers["Content-Type"] = "application/json";
        }

        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                let response;
                
                switch (method.toUpperCase()) {
                    case 'GET':
                        response = await this.request.get(url, { headers });
                        break;
                    case 'POST':
                        response = await this.request.post(url, { data, headers });
                        break;
                    case 'PUT':
                        response = await this.request.put(url, { data, headers });
                        break;
                    case 'DELETE':
                        response = await this.request.delete(url, { headers });
                        break;
                    default:
                        throw new Error(`Unsupported HTTP method: ${method}`);
                }
                
                return response;
            } catch (error) {
                console.log(`Attempt ${attempt + 1} failed: ${error.message}`);
                if (attempt === maxRetries - 1) {
                    throw error;
                }
                await this.delay(1000);
            }
        }
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async createPet(name, categoryName = "Dogs", status = "available") {
        const petData = {
            id: faker.number.int({ min: 1000, max: 999999 }),
            category: {
                id: faker.number.int({ min: 1, max: 100 }),
                name: categoryName
            },
            name: name,
            photoUrls: [
                `https://example.com/photo/${faker.string.uuid()}.jpg`
            ],
            tags: [
                {
                    id: faker.number.int({ min: 1, max: 100 }),
                    name: faker.word.noun()
                }
            ],
            status: status
        };

        const response = await this.makeRequest("POST", "/pet", petData);
        
        if (response.ok()) {
            const createdPet = await response.json();
            this.createdPets.push(createdPet.id);
            return createdPet;
        } else {
            const errorText = await response.text();
            throw new Error(`Failed to create pet. Status: ${response.status()}, Response: ${errorText}`);
        }
    }

    async getPet(petId) {
        const response = await this.makeRequest("GET", `/pet/${petId}`);
        
        if (response.ok()) {
            return await response.json();
        } else if (response.status() === 404) {
            return null;
        } else {
            const errorText = await response.text();
            throw new Error(`Failed to get pet. Status: ${response.status()}, Response: ${errorText}`);
        }
    }

    async deletePet(petId) {
        try {
            const response = await this.makeRequest("DELETE", `/pet/${petId}`, null, true, 5);
            
            if (response.status() === 200 || response.status() === 404) { // 404 means already deleted
                const index = this.createdPets.indexOf(petId);
                if (index > -1) {
                    this.createdPets.splice(index, 1);
                }
                return true;
            } else {
                const errorText = await response.text();
                console.log(`Failed to delete pet ${petId}. Status: ${response.status()}, Response: ${errorText}`);
                return false;
            }
        } catch (error) {
            console.log(`Exception while deleting pet ${petId}: ${error.message}`);
            return false;
        }
    }

    async placeOrder(petId, quantity = 1) {
        const orderData = {
            id: faker.number.int({ min: 1000, max: 999999 }),
            petId: petId,
            quantity: quantity,
            shipDate: faker.date.future().toISOString(),
            status: "placed",
            complete: false
        };

        const response = await this.makeRequest("POST", "/store/order", orderData);
        
        if (response.ok()) {
            const createdOrder = await response.json();
            this.createdOrders.push(createdOrder.id);
            return createdOrder;
        } else {
            const errorText = await response.text();
            throw new Error(`Failed to place order. Status: ${response.status()}, Response: ${errorText}`);
        }
    }

    async getOrder(orderId) {
        const response = await this.makeRequest("GET", `/store/order/${orderId}`);
        
        if (response.ok()) {
            return await response.json();
        } else if (response.status() === 404) {
            return null;
        } else {
            const errorText = await response.text();
            throw new Error(`Failed to get order. Status: ${response.status()}, Response: ${errorText}`);
        }
    }

    async deleteOrder(orderId) {
        try {
            const response = await this.makeRequest("DELETE", `/store/order/${orderId}`, null, true, 5);
            
            if (response.status() === 200 || response.status() === 404) { // 404 means already deleted
                const index = this.createdOrders.indexOf(orderId);
                if (index > -1) {
                    this.createdOrders.splice(index, 1);
                }
                return true;
            } else {
                const errorText = await response.text();
                console.log(`Failed to delete order ${orderId}. Status: ${response.status()}, Response: ${errorText}`);
                return false;
            }
        } catch (error) {
            console.log(`Exception while deleting order ${orderId}: ${error.message}`);
            return false;
        }
    }

    async cleanupAllCreatedResources() {
        for (const orderId of [...this.createdOrders]) {
            await this.deleteOrder(orderId);
        }
        for (const petId of [...this.createdPets]) {
            await this.deletePet(petId);
        }
    }
}

module.exports = { PetStoreAPI };