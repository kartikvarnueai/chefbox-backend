import models from '../models/index.js';

const { MenuItem, Category } = models;

// Get all branch IDs
const ALL_BRANCH_IDS = [1, 2, 3, 4, 5, 6, 7];

const categoriesToSeed = [
    { Id: 1, Name: 'Main Course', Description: 'Hearty main dishes' },
    { Id: 2, Name: 'South Indian', Description: 'Authentic South Indian cuisine' },
    { Id: 3, Name: 'North Indian', Description: 'Rich North Indian flavours' },
    { Id: 4, Name: 'Starters', Description: 'Appetizers and starters' },
    { Id: 5, Name: 'Beverages', Description: 'Drinks and refreshments' },
    { Id: 6, Name: 'Desserts', Description: 'Sweet endings' },
    { Id: 7, Name: 'Snacks', Description: 'Light bites and snacks' },
    { Id: 8, Name: 'Chinese', Description: 'Indo-Chinese cuisine' },
];

const menuItemsToSeed = [
    // Main Course
    { Name: 'Butter Chicken', Description: 'Creamy tomato-based chicken curry', Price: 320, IsVeg: false, CategoryId: 1, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['popular', 'non-veg'] },
    { Name: 'Paneer Butter Masala', Description: 'Cottage cheese in rich butter-tomato gravy', Price: 280, IsVeg: true, CategoryId: 1, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['popular', 'veg'] },
    { Name: 'Dal Makhani', Description: 'Slow-cooked black lentils with cream and butter', Price: 220, IsVeg: true, CategoryId: 1, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Chicken Biryani', Description: 'Aromatic basmati rice with tender chicken', Price: 350, IsVeg: false, CategoryId: 1, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['popular', 'non-veg'] },
    { Name: 'Veg Biryani', Description: 'Fragrant biryani with seasonal vegetables', Price: 260, IsVeg: true, CategoryId: 1, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Mutton Rogan Josh', Description: 'Slow-cooked mutton in Kashmiri spices', Price: 420, IsVeg: false, CategoryId: 1, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['non-veg'] },

    // South Indian
    { Name: 'Masala Dosa', Description: 'Crispy crepe stuffed with spiced potato filling', Price: 120, IsVeg: true, CategoryId: 2, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'breakfast'] },
    { Name: 'Idli Sambar', Description: 'Steamed rice cakes served with lentil soup and chutney (3 pcs)', Price: 90, IsVeg: true, CategoryId: 2, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'breakfast'] },
    { Name: 'Medu Vada', Description: 'Crispy lentil doughnuts with coconut chutney (2 pcs)', Price: 100, IsVeg: true, CategoryId: 2, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Uttapam', Description: 'Thick pancake topped with onions, tomatoes and chilies', Price: 130, IsVeg: true, CategoryId: 2, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Rava Dosa', Description: 'Thin crispy semolina crepe with onions', Price: 140, IsVeg: true, CategoryId: 2, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Chettinad Chicken Curry', Description: 'Spicy and aromatic South Indian chicken curry', Price: 340, IsVeg: false, CategoryId: 2, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['non-veg', 'spicy'] },

    // North Indian
    { Name: 'Chole Bhature', Description: 'Spiced chickpeas with fluffy fried bread', Price: 160, IsVeg: true, CategoryId: 3, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Rajma Chawal', Description: 'Kidney bean curry served with steamed rice', Price: 180, IsVeg: true, CategoryId: 3, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Aloo Paratha', Description: 'Stuffed flatbread with spiced potato, served with curd (2 pcs)', Price: 130, IsVeg: true, CategoryId: 3, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'breakfast'] },
    { Name: 'Kadai Paneer', Description: 'Cottage cheese cooked in a wok with peppers and spices', Price: 290, IsVeg: true, CategoryId: 3, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Tandoori Chicken', Description: 'Chicken marinated in yogurt and spices, roasted in tandoor (half)', Price: 380, IsVeg: false, CategoryId: 3, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['non-veg', 'popular'] },
    { Name: 'Butter Naan', Description: 'Soft bread baked in tandoor with butter (2 pcs)', Price: 60, IsVeg: true, CategoryId: 3, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'bread'] },

    // Starters
    { Name: 'Paneer Tikka', Description: 'Marinated cottage cheese cubes grilled in tandoor', Price: 250, IsVeg: true, CategoryId: 4, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'popular'] },
    { Name: 'Chicken 65', Description: 'Deep-fried spicy chicken — South Indian style', Price: 280, IsVeg: false, CategoryId: 4, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['non-veg', 'spicy'] },
    { Name: 'Veg Spring Rolls', Description: 'Crispy rolls stuffed with vegetables (4 pcs)', Price: 160, IsVeg: true, CategoryId: 4, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Seekh Kebab', Description: 'Minced mutton kebabs on skewers (4 pcs)', Price: 320, IsVeg: false, CategoryId: 4, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['non-veg'] },
    { Name: 'Hara Bhara Kabab', Description: 'Spinach and pea patties, pan-fried (4 pcs)', Price: 190, IsVeg: true, CategoryId: 4, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },

    // Beverages
    { Name: 'Mango Lassi', Description: 'Chilled yogurt-based mango drink', Price: 80, IsVeg: true, CategoryId: 5, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'cold'] },
    { Name: 'Masala Chai', Description: 'Spiced Indian milk tea', Price: 40, IsVeg: true, CategoryId: 5, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'hot'] },
    { Name: 'Fresh Lime Soda', Description: 'Lime juice with soda — sweet or salted', Price: 60, IsVeg: true, CategoryId: 5, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'cold'] },
    { Name: 'Watermelon Juice', Description: 'Fresh watermelon blended with mint', Price: 70, IsVeg: true, CategoryId: 5, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'cold'] },
    { Name: 'Cold Coffee', Description: 'Chilled blended coffee with ice cream', Price: 90, IsVeg: true, CategoryId: 5, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'cold'] },

    // Desserts
    { Name: 'Gulab Jamun', Description: 'Soft milk-solid dumplings soaked in rose syrup (2 pcs)', Price: 80, IsVeg: true, CategoryId: 6, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'sweet'] },
    { Name: 'Rasgulla', Description: 'Fluffy cottage cheese balls in light sugar syrup (2 pcs)', Price: 70, IsVeg: true, CategoryId: 6, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'sweet'] },
    { Name: 'Kulfi', Description: 'Traditional Indian ice cream — malai, mango or kesar pista', Price: 100, IsVeg: true, CategoryId: 6, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'cold'] },
    { Name: 'Chocolate Brownie', Description: 'Warm brownie with vanilla ice cream and chocolate sauce', Price: 150, IsVeg: true, CategoryId: 6, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'popular'] },

    // Snacks
    { Name: 'Samosa', Description: 'Crispy pastry filled with spiced potato (2 pcs)', Price: 60, IsVeg: true, CategoryId: 7, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Pav Bhaji', Description: 'Spiced mashed vegetables served with buttered bread rolls', Price: 130, IsVeg: true, CategoryId: 7, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Bhel Puri', Description: 'Puffed rice with tamarind chutney, onions, and sev', Price: 80, IsVeg: true, CategoryId: 7, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'French Fries', Description: 'Golden crispy fries with ketchup and mayo', Price: 110, IsVeg: true, CategoryId: 7, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },

    // Chinese
    { Name: 'Veg Fried Rice', Description: 'Wok-tossed rice with vegetables and soy sauce', Price: 170, IsVeg: true, CategoryId: 8, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Chicken Manchurian', Description: 'Crispy chicken in Indo-Chinese spicy gravy', Price: 260, IsVeg: false, CategoryId: 8, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['non-veg'] },
    { Name: 'Veg Hakka Noodles', Description: 'Stir-fried noodles with vegetables', Price: 160, IsVeg: true, CategoryId: 8, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg'] },
    { Name: 'Chilli Paneer', Description: 'Cottage cheese cubes tossed in spicy chilli sauce', Price: 240, IsVeg: true, CategoryId: 8, IsAvailable: true, BranchIds: ALL_BRANCH_IDS, Tags: ['veg', 'popular'] },
];

async function seedMenuItems() {
    console.log('🍽️  Seeding Categories & Menu Items...');

    try {
        // 1. Seed Categories
        console.log('\n📂 Seeding categories...');
        for (const cat of categoriesToSeed) {
            const [record, created] = await Category.findOrCreate({
                where: { Id: cat.Id },
                defaults: {
                    ...cat,
                    IsActive: true,
                    SortOrder: cat.Id,
                    CreatedAt: new Date(),
                    ModifiedAt: new Date(),
                }
            });
            if (created) {
                console.log(`  ✅ Created: ${cat.Name}`);
            } else {
                await record.update({ Name: cat.Name, Description: cat.Description });
                console.log(`  ℹ️  Already exists, updated: ${cat.Name}`);
            }
        }

        // 2. Seed Menu Items (skip existing by Name)
        console.log('\n🍛 Seeding menu items...');
        let created = 0, skipped = 0;

        for (const item of menuItemsToSeed) {
            const existing = await MenuItem.findOne({ where: { Name: item.Name } });
            if (!existing) {
                await MenuItem.create({
                    ...item,
                    CreatedAt: new Date(),
                    ModifiedAt: new Date(),
                    IsDeleted: false,
                    IsAvailable: true,
                    IsFeatured: item.Tags?.includes('popular') || false,
                });
                console.log(`  ✅ Created: ${item.Name} (₹${item.Price})`);
                created++;
            } else {
                skipped++;
            }
        }

        console.log(`\n✨ Done! Created ${created} menu items, skipped ${skipped} (already exist).`);
        console.log(`📊 Total categories: ${categoriesToSeed.length}, Total items seeded: ${created}`);

    } catch (err) {
        console.error('❌ Seeding failed:', err.message);
        throw err;
    }
}

export default seedMenuItems;
