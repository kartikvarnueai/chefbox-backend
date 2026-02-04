import models from '../models/index.js';

async function run() {
    try {
        console.log('Adding indexes for performance optimization...');

        // Orders table indexes (Cb_Orders)
        await models.sequelize.query('CREATE INDEX IF NOT EXISTS idx_orders_created ON public."Cb_Orders" ("Cb_Order_CreatedAt")');
        await models.sequelize.query('CREATE INDEX IF NOT EXISTS idx_orders_branch_id ON public."Cb_Orders" ("Cb_Order_BranchId")');
        await models.sequelize.query('CREATE INDEX IF NOT EXISTS idx_orders_status ON public."Cb_Orders" ("Cb_Order_Status")');
        await models.sequelize.query('CREATE INDEX IF NOT EXISTS idx_orders_type ON public."Cb_Orders" ("Cb_Order_Type")');

        // OrderItems table indexes (Cb_OrderItems)
        await models.sequelize.query('CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public."Cb_OrderItems" ("Cb_OrderItem_OrderId")');
        await models.sequelize.query('CREATE INDEX IF NOT EXISTS idx_order_items_menu_item_id ON public."Cb_OrderItems" ("Cb_OrderItem_MenuItemId")');

        // Removed Reservations indexes as the feature is disabled/table removed
        // await models.sequelize.query('CREATE INDEX IF NOT EXISTS idx_reservations_date ON "Reservations" ("Date")');...

        console.log('Indexes added successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Error adding indexes:', err);
        process.exit(1);
    }
}

run();
