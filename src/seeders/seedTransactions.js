
import models from '../models/index.js';
const { Transaction } = models;

async function seedTransactions() {
    console.log('💰 Seeding Transactions...');
    try {
        const count = await Transaction.count();
        if (count > 0) {
            console.log('Transactions already exist. Skipping.');
            return;
        }

        const now = new Date();
        const yest = new Date(now.getTime() - 24 * 3600000);
        const twoDaysAgo = new Date(now.getTime() - 48 * 3600000);

        // Seeding 7 transactions totaling 6,884 to match common dashboard snapshot
        const transactions = [
            { OrderId: 369, Amount: 749.00, PaymentMethod: 3, Date: now, Status: 1, CreatedBy: 1 }, // UPI
            { OrderId: 367, Amount: 1249.00, PaymentMethod: 2, Date: new Date(now.getTime() - 2 * 3600000), Status: 1, CreatedBy: 1 }, // Card
            { OrderId: 370, Amount: 549.00, PaymentMethod: 1, Date: new Date(now.getTime() - 5 * 3600000), Status: 1, CreatedBy: 1 }, // Cash
            { OrderId: 368, Amount: 899.00, PaymentMethod: 3, Date: new Date(now.getTime() - 8 * 3600000), Status: 1, CreatedBy: 1 }, // UPI
            { OrderId: 366, Amount: 1200.00, PaymentMethod: 2, Date: yest, Status: 1, CreatedBy: 1 }, // Card
            { OrderId: 365, Amount: 1300.00, PaymentMethod: 3, Date: yest, Status: 1, CreatedBy: 1 }, // UPI
            { OrderId: 364, Amount: 938.00, PaymentMethod: 1, Date: twoDaysAgo, Status: 1, CreatedBy: 1 }, // Cash
        ];

        for (const tx of transactions) {
            await Transaction.create(tx);
        }
        console.log('✅ 7 Transactions seeded successfully (Total: 6,884).');
    } catch (error) {
        console.error('❌ Transaction Seeding Failed:', error);
    }
}

export default seedTransactions;
