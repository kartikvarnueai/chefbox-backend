import express from 'express';
import {
    getSalesAnalytics,
    getOccupancyAnalytics,
    getOrderTypeAnalytics,
    getOrderPricingAnalytics,
    getCustomerAnalytics,
    getEmployeeAnalytics,
    getPromotionAnalytics,
    getBranchAnalytics
} from '../controllers/analyticsController.js';

const router = express.Router();

/**
 * Analytics API Routes
 * Provides data for analytics pages
 */

// GET /analytics/sales - Sales analytics (revenue, orders, trends)
router.get('/sales', getSalesAnalytics);

// GET /analytics/occupancy - Occupancy analytics (table utilization, peak hours)
router.get('/occupancy', getOccupancyAnalytics);

// GET /analytics/order-types - Order type distribution
router.get('/order-types', getOrderTypeAnalytics);

// GET /analytics/order-pricing - Order value analytics
router.get('/order-pricing', getOrderPricingAnalytics);

// GET /analytics/customers - Customer analytics
router.get('/customers', getCustomerAnalytics);

// GET /analytics/employees - Employee analytics
router.get('/employees', getEmployeeAnalytics);

// GET /analytics/promotions - Promotion analytics
router.get('/promotions', getPromotionAnalytics);

// GET /analytics/branches - Branch analytics
router.get('/branches', getBranchAnalytics);

export default router;
