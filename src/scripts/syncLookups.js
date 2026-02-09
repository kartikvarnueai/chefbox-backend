
import models from '../models/index.js';
import constants from '../utils/constants.js';

const { Lookup, sequelize } = models;

async function syncLookups() {
    console.log('Starting Lookup Synchronization...');
    try {
        await sequelize.authenticate();
        console.log('Database connection established.');

        // Map constant names to DB Type strings (based on user provided output)
        const typeMapping = {
            ORDER_STATUS: 'Order_status',
            ORDER_TYPE: 'Order_type',
            PAYMENT_STATUS: 'Payment_status',
            PAYMENT_METHOD: 'Payment_method',
            KOT_STATUS: 'Kot_status',
            RESERVATION_STATUS: 'Reservation_status',
            USER_ROLE: 'User_role',
            NOTIFICATION_TYPE: 'Notification_type',
            TABLE_SECTION: 'Table_section',
            TABLE_TYPE: 'Table_type',
            TABLE_STATUS: 'Table_status'
        };

        const descriptions = {
            ORDER_STATUS: 'Order lifecycle states',
            ORDER_TYPE: 'Order service types',
            PAYMENT_STATUS: 'Transaction payment states',
            PAYMENT_METHOD: 'Payment options',
            KOT_STATUS: 'KOT production status',
            RESERVATION_STATUS: 'Table reservation states',
            USER_ROLE: 'Access control roles',
            NOTIFICATION_TYPE: 'Notification categories',
            TABLE_SECTION: 'Restaurant floor sections',
            TABLE_TYPE: 'Table configuration types',
            TABLE_STATUS: 'Table occupancy status'
        };

        for (const [constKey, dbType] of Object.entries(typeMapping)) {
            const values = constants[constKey];
            if (!values) {
                console.warn(`Constant ${constKey} not found in utils/constants.js`);
                continue;
            }

            // Invert the object: { COMPLETED: 1 } -> { "1": "completed" }
            const dbValue = {};
            Object.entries(values).forEach(([key, val]) => {
                dbValue[String(val)] = key.toLowerCase();
            });

            console.log(`Syncing ${dbType}...`);

            // Check if exists
            const existing = await Lookup.findOne({ where: { Type: dbType } });

            if (existing) {
                // Update
                existing.Value = { ...existing.Value, ...dbValue }; // Merge to preserve any custom ones if needed
                existing.Discription = descriptions[constKey] || existing.Discription;
                await existing.save();
                console.log(`Updated ${dbType}`);
            } else {
                // Create
                await Lookup.create({
                    Type: dbType,
                    Value: dbValue,
                    Discription: descriptions[constKey] || `${constKey} Lookups`
                });
                console.log(`Created ${dbType}`);
            }
        }

        console.log('Lookup Synchronization Complete!');
        process.exit(0);
    } catch (error) {
        console.error('Synchronization failed:', error);
        process.exit(1);
    }
}

syncLookups();
