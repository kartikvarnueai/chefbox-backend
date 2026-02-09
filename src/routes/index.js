import express from 'express';
import authRoutes from './authRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import reportsRoutes from './reportsRoutes.js';
import { resourceRouter } from './resourceRoutes.js';
import enhancedRoutes from './enhancedRoutes.js';
import models from '../models/index.js';
import dashboardController from '../controllers/dashboardController.js';


import adminAuthRoutes from './adminAuthRoutes.js';
import { authenticateAny } from '../middlewares/authMiddleware.js';
import * as orderController from '../controllers/orderController.js';
import * as paymentController from '../controllers/paymentController.js';
import { upload } from '../middlewares/upload.js';
import importRoutes from './importRoutes.js';


const router = express.Router();

// Dedicated Order logic for Wizard (must be before generic resource routes)
router.post('/orders/draft', authenticateAny, orderController.createDraft);
router.post('/orders/:id/items', authenticateAny, orderController.addItems);
router.post('/orders/:id/kot', authenticateAny, orderController.createKOT);
router.post('/orders/place', authenticateAny, orderController.placeOrder);
router.post('/orders/payment/initiate', authenticateAny, paymentController.initiateOrder);
router.post('/orders/payment/verify', authenticateAny, paymentController.verifyPayment);
router.get('/user/myorders', authenticateAny, orderController.getMyOrders);

// ========== Generic Upload Endpoint ==========
router.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const type = req.query.type || 'general';
    const url = `/uploads/${type}/${req.file.filename}`;
    res.json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        url: url,
        filename: req.file.filename,
        size: req.file.size,
        type: type
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Upload failed', error: error.message });
  }
});

// Admin Auth
router.use('/admin-auth', adminAuthRoutes);

// Customer Auth
router.use('/auth', authRoutes);

// Dashboard - aggregated stats
router.use('/dashboard', dashboardRoutes);

// Analytics - sales, occupancy, order analytics
router.use('/analytics', analyticsRoutes);

// Reports - report generation and management
router.use('/reports', reportsRoutes);

// Enhanced routes (with pagination, joins, etc.)
router.use('/', enhancedRoutes);

// Import Routes
router.use('/import', importRoutes);

// ========== Core Resources ==========
router.use('/restaurant-settings', resourceRouter('RestaurantSettings'));
router.use('/users', resourceRouter('User'));
router.use('/branches', resourceRouter('Branch'));
router.use('/tables', resourceRouter('Table'));
router.use('/employees', resourceRouter('Employee'));
router.use('/menu-items', resourceRouter('MenuItem'));
router.use('/orders', resourceRouter('Order'));
router.use('/reservations', resourceRouter('Reservation'));
router.use('/transactions', resourceRouter('Transaction'));
router.use('/promotions', resourceRouter('Promotion'));

// Menu Management
router.use('/categories', resourceRouter('Category'));
router.use('/menu-item-variants', resourceRouter('MenuItemVariant'));
router.use('/menu-item-addons', resourceRouter('MenuItemAddon'));

// Orders & Delivery
router.use('/order-items', resourceRouter('OrderItem'));
router.use('/drivers', resourceRouter('Driver'));
router.use('/bookings', resourceRouter('Booking'));
router.use('/kots', resourceRouter('KOT'));

// Coupons & Promotions
router.use('/coupons', resourceRouter('Coupon'));
router.use('/user-coupon-usage', resourceRouter('UserCouponUsage'));

// User Features
router.use('/notifications', resourceRouter('Notification'));
router.use('/notifications', resourceRouter('Notification'));
router.use('/user-addresses', resourceRouter('UserAddress'));

router.use('/payment-methods', resourceRouter('PaymentMethod'));
router.use('/user-favorites', resourceRouter('UserFavorite'));

router.use('/cart-items', resourceRouter('CartItem'));

// Admin & Analytics
router.use('/admin-roles', resourceRouter('AdminRole'));

router.use('/analytics', resourceRouter('Analytics'));
router.use('/app-settings', resourceRouter('AppSettings'));
router.use('/lookups', resourceRouter('Lookup'));

// Audit Logs Stats
router.get('/audit-logs/stats', dashboardController.getAuditStats);
router.use('/audit-logs', resourceRouter('AuditLog'));

// Inventory
router.use('/inventory-categories', resourceRouter('InventoryCategory'));
router.use('/inventory-items', resourceRouter('InventoryItem'));

export default router;

