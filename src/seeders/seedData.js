import 'dotenv/config';
import sequelize from '../config/database.js';
import seedMenuItems from './seedMenuItems.js';

async function runSeeders() {
    try {
        await sequelize.authenticate();
        console.log('✅ DB Connected');

        await seedMenuItems();

        console.log('\n🎉 All seeders completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeder error:', err);
        process.exit(1);
    }
}

runSeeders();
