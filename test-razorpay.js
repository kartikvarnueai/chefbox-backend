
import Razorpay from 'razorpay';
import dotenv from 'dotenv';
dotenv.config();

const razorpay = new Razorpay({
    key_id: process.env.RZP_KEY_ID,
    key_secret: process.env.RZP_KEY_SECRET
});

async function test() {
    console.log('Testing Razorpay with Key ID:', process.env.RZP_KEY_ID);
    try {
        const order = await razorpay.orders.create({
            amount: 100,
            currency: "INR",
            receipt: "test_receipt"
        });
        console.log('Success! Order ID:', order.id);
    } catch (err) {
        console.error('Failure!', err);
    }
}

test();
