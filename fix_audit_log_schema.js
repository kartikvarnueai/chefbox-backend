import models from './src/models/index.js';

async function fixSchema() {
    try {
        console.log('Adding Cb_AuditLog_Status column to Cb_AuditLogs table...');

        // Check if column exists first (optional but safer)
        const [results] = await models.sequelize.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='Cb_AuditLogs' AND column_name='Cb_AuditLog_Status'
        `);

        if (results.length === 0) {
            await models.sequelize.query(`
                ALTER TABLE public."Cb_AuditLogs" 
                ADD COLUMN "Cb_AuditLog_Status" VARCHAR(50) DEFAULT 'Success'
            `);
            console.log('Column added successfully.');
        } else {
            console.log('Column already exists.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error fixing schema:', err);
        process.exit(1);
    }
}

fixSchema();
