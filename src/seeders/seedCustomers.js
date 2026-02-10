
import { faker } from '@faker-js/faker';

const API_URL = 'http://localhost:4000/api/auth/register';

// Function to generate Indian phone number
const generateIndianPhone = () => {
    // Starts with 6-9, followed by 9 digits
    const prefixes = ['6', '7', '8', '9'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = faker.string.numeric(9);
    return `${prefix}${suffix}`;
};

const createCustomer = async (index) => {
    try {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        const fullName = `${firstName} ${lastName}`;
        const email = faker.internet.email({ firstName, lastName }).toLowerCase();

        const payload = {
            name: fullName,
            email: email,
            password: 'Password@123', // Default strong password
            phone: generateIndianPhone()
        };

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            console.log(`✅ [${index + 1}/10] Created: ${fullName} (${email}) - ID: ${data.user?.Id}`);
        } else {
            console.error(`❌ [${index + 1}/10] Failed: ${fullName} - ${data.message || response.statusText}`);
        }
    } catch (error) {
        console.error(`❌ [${index + 1}/10] Error: ${error.message}`);
    }
};

const runSeeder = async () => {
    console.log('🚀 Starting Customer Seeder (10 Indian Customers)...');
    console.log('Target API:', API_URL);

    for (let i = 0; i < 10; i++) {
        await createCustomer(i);
        // Small delay to avoid rate limits or race conditions
        await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('✨ Seeding completed!');
};

runSeeder();
