
import models from '../models/index.js';
import { faker } from '@faker-js/faker';
import { ORDER_STATUS, ORDER_TYPE, PAYMENT_STATUS } from '../utils/constants.js';

const { Order, OrderItem, MenuItem, Category, User, Branch, Lookup, RestaurantSettings, Promotion } = models;

const seedDashboardData = async () => {
    try {
        console.log('🚀 Starting Enhanced Dashboard Data Seeding...');

        // 0. Seed Restaurant Settings (Fixes [ApiError: Record not found])
        console.log('⚙️ Seeding Restaurant Settings...');
        await RestaurantSettings.upsert({
            Id: 1,
            BusinessName: 'ChefBox AI Kitchen',
            BusinessEmail: 'admin@chefboxai.com',
            Currency: 'INR',
            Timezone: 'Asia/Kolkata',
            IsSetupCompleted: true
        });

        // 1. Seed Lookups
        console.log('🔍 Seeding Lookups...');
        await Lookup.upsert({
            Id: 1,
            Type: 'Order_status',
            Value: {
                "1": "completed",
                "2": "delivered",
                "3": "preparing",
                "4": "ready",
                "5": "cancelled",
                "6": "confirmed"
            },
            Discription: 'Order lifecycle states'
        });

        await Lookup.upsert({
            Id: 3,
            Type: 'Payment_status',
            Value: {
                "1": "pending",
                "2": "paid",
                "3": "failed",
                "4": "refunded"
            },
            Discription: 'Transaction payment states'
        });

        // 2. Seed Branches (Increased Active and added Inactive)
        console.log('🏗️ Seeding Branches...');
        const branches = [
            { Id: 1, Name: 'Cyber Hub Branch', Location: 'DLF Cyber City, Gurgaon', IsActive: true },
            { Id: 2, Name: 'Phoenix Mall Branch', Location: 'Viman Nagar, Pune', IsActive: true },
            { Id: 3, Name: 'HSR Layout Branch', Location: 'Sector 2, Bangalore', IsActive: true },
            { Id: 4, Name: 'Connaught Place Branch', Location: 'Inner Circle, Delhi', IsActive: true },
            { Id: 5, Name: 'Indiranagar Branch', Location: '100ft Road, Bangalore', IsActive: true },
            { Id: 6, Name: 'Versova Branch (Renovating)', Location: 'Mumbai', IsActive: false },
            { Id: 7, Name: 'Salt Lake Branch (Closing)', Location: 'Kolkata', IsActive: false }
        ];

        const createdBranches = [];
        for (const b of branches) {
            const [br] = await Branch.upsert(b, { returning: true });
            createdBranches.push(br);
        }

        const activeBranches = createdBranches.filter(b => b.IsActive);

        // 3. Seed Category
        console.log('📁 Seeding Category...');
        const [category] = await Category.findOrCreate({
            where: { Name: 'Main Course' },
            defaults: {
                Description: 'Delicious main course items',
                IsActive: true
            }
        });

        // 4. Seed Menu Items
        console.log('🍔 Seeding Menu Items...');
        const menuItemsData = [
            { Name: 'Paneer Tikka', Price: 250, CategoryId: category.Id, BranchIds: activeBranches.map(b => b.Id) },
            { Name: 'Butter Chicken', Price: 350, CategoryId: category.Id, BranchIds: activeBranches.map(b => b.Id) },
            { Name: 'Dal Makhani', Price: 200, CategoryId: category.Id, BranchIds: activeBranches.map(b => b.Id) },
            { Name: 'Veg Biryani', Price: 280, CategoryId: category.Id, BranchIds: activeBranches.map(b => b.Id) },
            { Name: 'Garlic Naan', Price: 50, CategoryId: category.Id, BranchIds: activeBranches.map(b => b.Id) }
        ];

        const createdMenuItems = [];
        for (const item of menuItemsData) {
            const [mi] = await MenuItem.findOrCreate({
                where: { Name: item.Name },
                defaults: item
            });
            createdMenuItems.push(mi);
        }

        // 5. Seed Users
        console.log('👨‍💼 Seeding Users...');
        const createdUsers = [];
        for (let i = 0; i < 10; i++) {
            const phone = `9${faker.string.numeric(9)}`;
            const [user] = await User.findOrCreate({
                where: { Phone: phone },
                defaults: {
                    Name: faker.person.fullName(),
                    Email: faker.internet.email().toLowerCase(),
                    PasswordHash: 'hashed_password',
                    Role: 1, // customer
                    IsActive: true
                }
            });
            createdUsers.push(user);
        }

        // 6. Seed Orders with Variety (Dine-in, Takeaway, Online)
        console.log('📦 Seeding Orders with variety...');

        await Order.destroy({ where: {}, cascade: true });
        console.log('🧹 Existing orders cleared for clean state.');

        const now = new Date();
        const orderTypes = [ORDER_TYPE.DINE_IN, ORDER_TYPE.TAKEAWAY, ORDER_TYPE.DELIVERY];

        // Seed 100 orders total to make breakdown looks good
        for (let i = 0; i < 100; i++) {
            const user = createdUsers[Math.floor(Math.random() * createdUsers.length)];
            const branch = activeBranches[Math.floor(Math.random() * activeBranches.length)];
            const type = orderTypes[Math.floor(Math.random() * orderTypes.length)];
            const orderAmount = faker.number.int({ min: 200, max: 2000 });

            // 20 orders for TODAY, 80 for past
            const isToday = i < 20;
            const orderDate = isToday ? now : faker.date.past({ years: 1 });

            const order = await Order.create({
                CustomerId: user.Id,
                BranchId: branch.Id,
                Type: type,
                Amount: orderAmount,
                Subtotal: orderAmount * 0.9,
                Tax: orderAmount * 0.1,
                Status: ORDER_STATUS.COMPLETED,
                PaymentStatus: PAYMENT_STATUS.PAID,
                OrderTime: orderDate,
                CreatedAt: orderDate,
                ModifiedAt: orderDate
            });

            // Add 1-3 items per order
            const itemCount = faker.number.int({ min: 1, max: 3 });
            for (let j = 0; j < itemCount; j++) {
                const item = createdMenuItems[Math.floor(Math.random() * createdMenuItems.length)];
                await OrderItem.create({
                    OrderId: order.Id,
                    MenuItemId: item.Id,
                    Name: item.Name,
                    Quantity: 1,
                    UnitPrice: item.Price,
                    TotalPrice: item.Price,
                    CreatedBy: 0,
                    CreatedAt: orderDate
                });
            }
        }

        // Seed Promotions
        console.log('🎟️ Seeding Promotions...');
        const promoNow = new Date();
        const promotions = [
            {
                Id: 1,
                Title: 'Welcome Offer',
                Code: 'WELCOME50',
                Description: 'Get 50% off on your first order',
                Discount: 50,
                IsPercent: true,
                MinOrder: 299,
                MaxDiscount: 200,
                ValidFrom: new Date(promoNow.getFullYear(), promoNow.getMonth(), 1),
                ValidTill: new Date(promoNow.getFullYear(), promoNow.getMonth() + 1, 31),
                UsageLimit: 100,
                UsedCount: 45,
                Status: 1, // Active
            },
            {
                Id: 2,
                Title: 'Dinner Special',
                Code: 'DINNER200',
                Description: 'Flat ₹200 off on dinner orders above ₹999',
                Discount: 200,
                IsPercent: false,
                MinOrder: 999,
                MaxDiscount: null,
                ValidFrom: new Date(promoNow.getFullYear(), promoNow.getMonth(), 1),
                ValidTill: new Date(promoNow.getFullYear(), promoNow.getMonth(), 28),
                UsageLimit: 50,
                UsedCount: 32,
                Status: 1, // Active
            },
            {
                Id: 3,
                Title: 'Weekend Delight',
                Code: 'WEEKEND30',
                Description: '30% off on all weekend orders',
                Discount: 30,
                IsPercent: true,
                MinOrder: 199,
                MaxDiscount: 150,
                ValidFrom: new Date(promoNow.getFullYear(), promoNow.getMonth(), 1),
                ValidTill: new Date(promoNow.getFullYear(), promoNow.getMonth() + 1, 1),
                UsageLimit: 200,
                UsedCount: 156,
                Status: 1, // Active
            },
            {
                Id: 4,
                Title: 'Flash Sale',
                Code: 'FLASH15',
                Description: '15% off for limited time',
                Discount: 15,
                IsPercent: true,
                MinOrder: 149,
                MaxDiscount: 100,
                ValidFrom: new Date(promoNow.getFullYear(), promoNow.getMonth() - 1, 1),
                ValidTill: new Date(promoNow.getFullYear(), promoNow.getMonth() - 1, 28),
                UsageLimit: 300,
                UsedCount: 300,
                Status: 0, // Paused/Inactive
            },
        ];

        for (const promo of promotions) {
            await Promotion.upsert(promo);
        }
        console.log(`✅ Seeded ${promotions.length} promotions`);

        console.log('✨ Enhanced Dashboard Data Seeding Completed! ✨');
        console.log(`Summary: ${activeBranches.length} Active Branches, ${createdBranches.length - activeBranches.length} Inactive Branches, 100 Orders Seeded.`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding Failed:', error);
        process.exit(1);
    }
};

seedDashboardData();
