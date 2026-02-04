import fs from 'fs';
import path from 'path';

const baseUrl = '{{baseUrl}}';
const authHeader = {
    key: 'Authorization',
    value: 'Bearer {{token}}',
    type: 'text'
};

const collection = {
    info: {
        name: 'ChefBox Restaurant Backend API',
        schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
    },
    variable: [
        { key: 'baseUrl', value: 'http://localhost:5000/api' },
        { key: 'token', value: '' }
    ],
    item: []
};

function createCrudFolder(name, resource) {
    return {
        name: name,
        item: [
            {
                name: `List ${name}`,
                request: {
                    method: 'GET',
                    url: `${baseUrl}/${resource}`,
                    header: [authHeader]
                }
            },
            {
                name: `Create ${name}`,
                request: {
                    method: 'POST',
                    url: `${baseUrl}/${resource}`,
                    header: [authHeader],
                    body: {
                        mode: 'raw',
                        raw: '{\n  "key": "value"\n}',
                        options: { raw: { language: 'json' } }
                    }
                }
            },
            {
                name: `Get ${name} by ID`,
                request: {
                    method: 'GET',
                    url: `${baseUrl}/${resource}/:id`,
                    header: [authHeader],
                    variable: [{ key: 'id', value: '1' }]
                }
            },
            {
                name: `Update ${name}`,
                request: {
                    method: 'PUT',
                    url: `${baseUrl}/${resource}/:id`,
                    header: [authHeader],
                    variable: [{ key: 'id', value: '1' }],
                    body: {
                        mode: 'raw',
                        raw: '{\n  "key": "updated_value"\n}',
                        options: { raw: { language: 'json' } }
                    }
                }
            },
            {
                name: `Delete ${name}`,
                request: {
                    method: 'DELETE',
                    url: `${baseUrl}/${resource}/:id`,
                    header: [authHeader],
                    variable: [{ key: 'id', value: '1' }]
                }
            }
        ]
    };
}

// 1. Auth - User
collection.item.push({
    name: 'Auth - User',
    item: [
        {
            name: 'Login',
            request: {
                method: 'POST',
                url: `${baseUrl}/auth/login`,
                body: {
                    mode: 'raw',
                    raw: '{\n  "Email": "customer@example.com",\n  "Password": "password123"\n}',
                    options: { raw: { language: 'json' } }
                }
            }
        },
        {
            name: 'Register',
            request: {
                method: 'POST',
                url: `${baseUrl}/auth/register`,
                body: {
                    mode: 'raw',
                    raw: '{\n  "Name": "John Doe",\n  "Email": "john@example.com",\n  "Password": "password123",\n  "Phone": "1234567890"\n}',
                    options: { raw: { language: 'json' } }
                }
            }
        },
        {
            name: 'Get Profile',
            request: {
                method: 'GET',
                url: `${baseUrl}/auth/profile`,
                header: [authHeader]
            }
        }
    ]
});

// 2. Auth - Employee (Admin)
collection.item.push({
    name: 'Auth - Employee (Admin)',
    item: [
        {
            name: 'Admin Login',
            request: {
                method: 'POST',
                url: `${baseUrl}/admin-auth/login`,
                body: {
                    mode: 'raw',
                    raw: '{\n  "Email": "admin@local.com",\n  "Password": "password123"\n}',
                    options: { raw: { language: 'json' } }
                }
            }
        },
        {
            name: 'Admin Profile',
            request: {
                method: 'GET',
                url: `${baseUrl}/admin-auth/profile`,
                header: [authHeader]
            }
        }
    ]
});

// 3. Admin - Access & Users
collection.item.push({
    name: 'Admin - Access & Users',
    item: [
        createCrudFolder('Users', 'users'),
        createCrudFolder('Admin Roles', 'admin-roles')
    ]
});

// 4. Admin - Menu Management
collection.item.push({
    name: 'Admin - Menu Management',
    item: [
        createCrudFolder('Categories', 'categories'),
        createCrudFolder('Menu Items', 'menu-items'),
        createCrudFolder('Variants', 'menu-item-variants'),
        createCrudFolder('Addons', 'menu-item-addons')
    ]
});

// 5. Admin - Orders & Bookings
collection.item.push({
    name: 'Admin - Orders & Bookings',
    item: [
        createCrudFolder('Orders', 'orders'),
        createCrudFolder('Order Items', 'order-items'),
        createCrudFolder('Reservations', 'reservations'),
        createCrudFolder('Bookings', 'bookings'),
        createCrudFolder('Drivers', 'drivers')
    ]
});

// 6. Admin - Finance & Marketing
collection.item.push({
    name: 'Admin - Finance & Marketing',
    item: [
        createCrudFolder('Transactions', 'transactions'),
        createCrudFolder('Promotions', 'promotions'),
        createCrudFolder('Coupons', 'coupons')
    ]
});

// 7. Admin - Inventory
collection.item.push({
    name: 'Admin - Inventory',
    item: [
        createCrudFolder('Inventory Items', 'inventory-items'),
        createCrudFolder('Inventory Categories', 'inventory-categories')
    ]
});

// 8. Admin - System & Audit
collection.item.push({
    name: 'Admin - System & Audit',
    item: [
        createCrudFolder('Audit Logs', 'audit-logs'),
        createCrudFolder('Restaurant Settings', 'restaurant-settings'),
        {
            name: 'Get Audit Stats',
            request: {
                method: 'GET',
                url: `${baseUrl}/audit-logs/stats`,
                header: [authHeader]
            }
        }
    ]
});

// 9. User - App Features
collection.item.push({
    name: 'User - App Features',
    item: [
        createCrudFolder('Notifications', 'notifications'),
        createCrudFolder('User Addresses', 'user-addresses'),
        createCrudFolder('User Favorites', 'user-favorites'),
        createCrudFolder('Cart Items', 'cart-items')
    ]
});

// 10. Dashboard & Analytics
collection.item.push({
    name: 'Dashboard & Analytics',
    item: [
        {
            name: 'Get Dashboard Summary',
            request: {
                method: 'GET',
                url: `${baseUrl}/dashboard/summary`,
                header: [authHeader]
            }
        },
        {
            name: 'Sales Analytics',
            request: {
                method: 'GET',
                url: `${baseUrl}/analytics/sales`,
                header: [authHeader]
            }
        },
        {
            name: 'Report Dashboard Stats',
            request: {
                method: 'GET',
                url: `${baseUrl}/reports/dashboard-stats`,
                header: [authHeader]
            }
        }
    ]
});

fs.writeFileSync('ChefBox_API_Collection.json', JSON.stringify(collection, null, 2));
console.log('✅ Postman collection generated: ChefBox_API_Collection.json');
