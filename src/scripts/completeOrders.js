
import models from '../models/index.js';
import { ORDER_STATUS, KOT_STATUS, TABLE_STATUS } from '../utils/constants.js';

const { Order, KOT, Table, sequelize } = models;

async function completeAllOrders() {
    console.log('Starting Order and KOT Completion script...');
    try {
        await sequelize.authenticate();
        console.log('Database connection established.');

        // 1. Update all Orders to Complete (1)
        console.log('Updating all Orders to Complete status...');
        const [orderUpdatedCount] = await Order.update(
            { Status: ORDER_STATUS.COMPLETED },
            {
                where: {
                    IsDeleted: false,
                    Status: { [models.Sequelize.Op.ne]: ORDER_STATUS.COMPLETED }
                }
            }
        );
        console.log(`Successfully updated ${orderUpdatedCount} orders.`);

        // 2. Update all KOTs to Handed Over (5)
        console.log('Updating all KOTs to Handed Over status...');
        const [kotUpdatedCount] = await KOT.update(
            { Status: KOT_STATUS.HANDED_OVER },
            {
                where: {
                    IsDeleted: false,
                    Status: { [models.Sequelize.Op.ne]: KOT_STATUS.HANDED_OVER }
                }
            }
        );
        console.log(`Successfully updated ${kotUpdatedCount} KOTs.`);

        // 3. Update all Tables to Empty (1)
        console.log('Resetting all Tables to Empty status...');
        const [tableUpdatedCount] = await Table.update(
            { Status: TABLE_STATUS.EMPTY },
            {
                where: {
                    IsDeleted: false,
                    Status: { [models.Sequelize.Op.ne]: TABLE_STATUS.EMPTY }
                }
            }
        );
        console.log(`Successfully updated ${tableUpdatedCount} tables.`);

        console.log('Order, KOT and Table reset script finished successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Execution failed:', error);
        process.exit(1);
    }
}

completeAllOrders();
