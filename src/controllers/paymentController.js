import Razorpay from 'razorpay';
import crypto from 'crypto';
import models from '../models/index.js';
import { ORDER_STATUS, ORDER_TYPE, PAYMENT_STATUS, PAYMENT_METHOD } from '../utils/constants.js';

const razorpay = new Razorpay({
    key_id: process.env.RZP_KEY_ID || 'rzp_test_placeholder',
    key_secret: process.env.RZP_KEY_SECRET || 'secret_placeholder'
});

export const initiateOrder = async (req, res) => {
    try {
        const { orderId } = req.body;
        const order = await models.Order.findByPk(orderId);

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const options = {
            amount: Math.round(order.Amount * 100), // amount in the smallest currency unit (paise)
            currency: "INR",
            receipt: `receipt_${order.OrderNumber}`,
            notes: {
                order_id: order.Id
            }
        };

        const rzpOrder = await razorpay.orders.create(options);

        // Update order with Razorpay Order ID
        await order.update({ RP_OrderId: rzpOrder.id });

        res.json({
            success: true,
            data: {
                key: process.env.RZP_KEY_ID,
                amount: rzpOrder.amount,
                currency: rzpOrder.currency,
                order_id: rzpOrder.id,
                name: "Chefbox Restaurant",
                description: `Order #${order.OrderNumber}`
            }
        });
    } catch (error) {
        console.error('Razorpay Initiate Error:', error);
        res.status(500).json({ success: false, message: 'An internal server error occurred.' });
    }
};

export const verifyPayment = async (req, res) => {
    try {
        const {
            orderId,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RZP_KEY_SECRET || 'secret_placeholder')
            .update(body.toString())
            .digest("hex");

        const isAuthentic = expectedSignature === razorpay_signature;

        if (isAuthentic) {
            // Update Order Status
            const order = await models.Order.findByPk(orderId);
            if (!order) {
                return res.status(404).json({ success: false, message: 'Order not found' });
            }

            await order.update({
                PaymentStatus: PAYMENT_STATUS.PAID,
                PaymentMethod: PAYMENT_METHOD.UPI,
                Status: order.Type === ORDER_TYPE.DINE_IN ? ORDER_STATUS.COMPLETED : ORDER_STATUS.CONFIRMED
            });

            // Create Transaction record
            await models.Transaction.create({
                OrderId: order.Id,
                Amount: order.Amount,
                Type: 1, // Payment
                PaymentMethod: PAYMENT_METHOD.UPI,
                Date: new Date(),
                Reference: razorpay_payment_id,
                RP_OrderId: razorpay_order_id,
                RP_PaymentId: razorpay_payment_id,
                RP_Signature: razorpay_signature,
                Status: 1 // Submitted
            });

            // If Dine-In, reset table status
            if (order.Type === ORDER_TYPE.DINE_IN && order.TableId) {
                const table = await models.Table.findByPk(order.TableId);
                if (table) {
                    await table.update({ Status: 1 }); // Empty
                }
            }

            res.json({ success: true, message: "Payment verified successfully" });
        } else {
            res.status(400).json({ success: false, message: "Invalid signature" });
        }
    } catch (error) {
        console.error('Razorpay Verify Error:', error);
        res.status(500).json({ success: false, message: 'An internal server error occurred.' });
    }
};
