
import http from 'http';

const request = (path, method, data) => new Promise((resolve, reject) => {
    const req = http.request({
        hostname: 'localhost',
        port: 4000,
        path: '/api' + path,
        method: method,
        headers: { 'Content-Type': 'application/json' }
    }, res => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch (e) {
                console.error("Non-JSON response from " + path + ": " + body.substring(0, 100));
                resolve({ success: false, message: body });
            }
        });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
});

const post = (path, data) => request(path, 'POST', data);
const put = (path, data) => request(path, 'PUT', data);
const get = (path) => request(path, 'GET');

async function test() {
    console.log("--- Testing Dine-In Flow ---");
    try {
        const order = await post('/orders', {
            Type: 'dine-in',
            TableNumber: 'T1',
            TableId: 1,
            BranchId: 2,
            Pax: 2,
            Status: 'pending',
            Subtotal: 500,
            Tax: 0,
            Discount: 0,
            Amount: 500,
            Items: [{ id: 1, quantity: 1 }]
        });

        if (!order.success) {
            console.error("Order Creation Failed:", order.message);
            return;
        }

        const orderId = order.data.Id;
        console.log("Order Created:", orderId);

        const kotRes = await post(`/orders/${orderId}/kot`, { items: [{ MenuItemId: 1, Quantity: 1 }] });
        console.log("KOT Creation Response:", kotRes.message);

        const orderAfterKOT = await get(`/orders/${orderId}`);
        const tableAfterKOT = await get('/tables/1');
        console.log("Order Status:", orderAfterKOT.data.Status, "(Expected 3: PREPARING)");
        console.log("Table Status:", tableAfterKOT.data.Status, "(Expected 5: RUNNING)");

        const billRes = await put(`/orders/${orderId}`, { Status: 'bill-printed' });
        console.log("Bill Print Response:", billRes.message);
        const tableAfterBill = await get('/tables/1');
        console.log("Table Status (Bill):", tableAfterBill.data.Status, "(Expected 4: BILL_PRINTED)");

        const finalRes = await put(`/orders/${orderId}`, { Status: 'completed', PaymentStatus: 'paid' });
        console.log("Final Update Response:", finalRes.message);
        const tableFinal = await get('/tables/1');
        console.log("Table Status (Final):", tableFinal.data.Status, "(Expected 1: EMPTY)");

        console.log("\n--- Testing Takeaway Flow (Auto-KOT) ---");
        const tw = await post('/orders', {
            Type: 'takeaway',
            BranchId: 2,
            Status: 'confirmed',
            PaymentStatus: 'paid',
            Subtotal: 300,
            Tax: 0,
            Discount: 0,
            Amount: 300,
            Items: [{ id: 2, quantity: 1 }]
        });

        if (!tw.success) {
            console.error("Takeaway Creation Failed:", tw.message);
            return;
        }

        const twId = tw.data.Id;
        console.log("Takeaway Created:", twId);

        const kotsRes = await get(`/kots?OrderId=${twId}`);
        const rows = kotsRes.data.rows || [];
        if (rows.length > 0) {
            console.log("Auto-KOT Success! KOT ID:", rows[0].Id);
        } else {
            console.log("Auto-KOT Failed! No KOT found for order.");
        }
    } catch (e) {
        console.error("Test error:", e);
    }
}

test();
