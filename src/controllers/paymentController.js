import Razorpay from 'razorpay';
import crypto from 'crypto';
import models from '../models/index.js';
import { ORDER_STATUS, ORDER_TYPE, PAYMENT_STATUS, PAYMENT_METHOD } from '../utils/constants.js';
import config from '../config/config.js';

const razorpay = new Razorpay({
    key_id: config.razorpay.keyId,
    key_secret: config.razorpay.keySecret
});

export const initiateOrder = async (req, res, next) => {
    try {
        const { orderId } = req.body;
        console.log('[Payment] Initiating for orderId:', orderId);

        const order = await models.Order.findByPk(orderId);

        if (!order) {
            console.warn('[Payment] Order not found:', orderId);
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const amountValue = parseFloat(order.Amount);
        const amountPaise = Math.round(amountValue * 100);
        console.log(`[Payment] Order ${orderId} amount: ${amountValue} (${amountPaise} paise)`);

        const options = {
            amount: amountPaise,
            currency: "INR",
            receipt: `receipt_${order.OrderNumber}`,
            notes: {
                order_id: String(order.Id)
            }
        };

        const rzpOrder = await razorpay.orders.create(options);
        console.log('[Payment] Razorpay order created:', rzpOrder.id);

        try {
            await order.update({ RP_OrderId: rzpOrder.id });
        } catch (updateErr) {
            console.error('[Payment] DB Update failed (RP_OrderId):', updateErr.message);
        }

        const responseData = {
            success: true,
            data: {
                key: process.env.RZP_KEY_ID || config.razorpay.keyId,
                amount: rzpOrder.amount,
                currency: rzpOrder.currency,
                id: rzpOrder.id,
                name: "ChefBox AI",
                description: `Order #${order.OrderNumber}`
            }
        };

        return res.json(responseData);
    } catch (err) {
        console.error('[Payment] Initiation Error:', err);
        next(err);
    }
};

export const verifyPayment = async (req, res, next) => {
    try {
        const {
            orderId,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        console.log('[Payment] Verifying for orderId:', orderId, 'razorpay_order_id:', razorpay_order_id);

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const secret = process.env.RZP_KEY_SECRET || config.razorpay.keySecret;
        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(body.toString())
            .digest("hex");

        const isAuthentic = expectedSignature === razorpay_signature;

        if (isAuthentic) {
            console.log('[Payment] Authentic signature. Updating order...');
            const order = await models.Order.findByPk(orderId);
            if (!order) {
                console.error('[Payment] Order not found during verification:', orderId);
                return res.status(404).json({ success: false, message: 'Order not found' });
            }

            await order.update({
                PaymentStatus: PAYMENT_STATUS.PAID,
                Status: order.Type === ORDER_TYPE.DINE_IN ? ORDER_STATUS.COMPLETED : ORDER_STATUS.CONFIRMED
            });

            try {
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
                console.log('[Payment] Transaction record created');
            } catch (transErr) {
                console.error('[Payment] Failed to create transaction record:', transErr.message);
            }

            if (order.Type === ORDER_TYPE.DINE_IN && order.TableId) {
                const table = await models.Table.findByPk(order.TableId);
                if (table) {
                    await table.update({ Status: 1 }); // Empty
                }
            }

            res.json({ success: true, message: "Payment verified successfully" });
        } else {
            console.warn('[Payment] Invalid signature for orderId:', orderId);
            res.status(400).json({ success: false, message: "Invalid signature" });
        }
    } catch (err) {
        console.error('[Payment] Verification Error:', err);
        next(err);
    }
};
