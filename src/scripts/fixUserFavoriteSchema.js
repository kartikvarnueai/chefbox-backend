
import sequelize from '../config/database.js';

const migrateUserFavorite = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Drop all constraints on the column first
        const dropConstraintsQuery = `
            DO $$ 
            DECLARE 
                r RECORD;
            BEGIN 
                FOR r IN (
                    SELECT con.conname 
                    FROM pg_catalog.pg_constraint con 
                    INNER JOIN pg_catalog.pg_class rel ON rel.oid = con.conrelid 
                    INNER JOIN pg_catalog.pg_namespace nsp ON nsp.oid = connamespace 
                    WHERE nsp.nspname = 'public' 
                    AND rel.relname = 'Cb_UserFavorites' 
                    AND con.conkey = ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid = rel.oid AND attname = 'Cb_UserFavorite_MenuItemId')]
                ) LOOP 
                    EXECUTE 'ALTER TABLE "public"."Cb_UserFavorites" DROP CONSTRAINT ' || quote_ident(r.conname); 
                END LOOP; 
            END $$;
        `;

        await sequelize.query(dropConstraintsQuery);
        console.log('Dropped existing constraints.');

        const alterQuery = `
            ALTER TABLE "public"."Cb_UserFavorites" 
            ALTER COLUMN "Cb_UserFavorite_MenuItemId" DROP DEFAULT;

            ALTER TABLE "public"."Cb_UserFavorites" 
            ALTER COLUMN "Cb_UserFavorite_MenuItemId" 
            TYPE INTEGER[] USING CASE 
                WHEN "Cb_UserFavorite_MenuItemId" IS NULL THEN '{}' 
                ELSE ARRAY["Cb_UserFavorite_MenuItemId"]::INTEGER[] 
            END;

            ALTER TABLE "public"."Cb_UserFavorites" 
            ALTER COLUMN "Cb_UserFavorite_MenuItemId" SET DEFAULT '{}';
            
            ALTER TABLE "public"."Cb_UserFavorites"
            ADD COLUMN IF NOT EXISTS "Cb_UserFavorite_BranchIds" INTEGER[] DEFAULT '{}';
        `;

        await sequelize.query(alterQuery);
        console.log('Successfully migrated UserFavorite table.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await sequelize.close();
    }
};

migrateUserFavorite();
