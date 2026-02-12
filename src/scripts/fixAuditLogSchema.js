
import sequelize from '../config/database.js';

const migrateAuditLog = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const alterQuery = `
            ALTER TABLE "public"."Cb_AuditLogs" 
            ADD COLUMN IF NOT EXISTS "Cb_AuditLog_Description" TEXT,
            ADD COLUMN IF NOT EXISTS "Cb_AuditLog_EntityType" VARCHAR(255),
            ADD COLUMN IF NOT EXISTS "Cb_AuditLog_EntityId" VARCHAR(255),
            ADD COLUMN IF NOT EXISTS "Cb_AuditLog_Metadata" JSONB,
            ADD COLUMN IF NOT EXISTS "Cb_AuditLog_IPAddress" VARCHAR(45),
            ADD COLUMN IF NOT EXISTS "Cb_AuditLog_UserAgent" TEXT,
            ADD COLUMN IF NOT EXISTS "Cb_AuditLog_Status" VARCHAR(50) DEFAULT 'Success';
        `;

        await sequelize.query(alterQuery);
        console.log('Successfully migrated Cb_AuditLogs table.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await sequelize.close();
    }
};

migrateAuditLog();
