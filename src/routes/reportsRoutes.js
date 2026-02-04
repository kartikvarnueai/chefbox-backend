import express from 'express';
import {
    getDashboardStats,
    getRecentExports,
    getSalesAnalytics,
    getOrderAnalytics,
    getReportData,
    exportReport,
    uploadReport
} from '../controllers/reportsController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();


router.get('/dashboard-stats', authenticate, getDashboardStats);
router.get('/recent-exports', authenticate, getRecentExports);
router.get('/sales-analytics', authenticate, getSalesAnalytics);
router.get('/order-analytics', authenticate, getOrderAnalytics);
router.get('/:id?/data', getReportData);
router.post('/upload', authenticate, uploadReport);
router.post('/:id?/export', authenticate, exportReport);

export default router;
