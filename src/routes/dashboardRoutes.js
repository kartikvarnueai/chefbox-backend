import express from 'express';
import { getSummary } from '../controllers/dashboardController.js';

const router = express.Router();

/**
 * Dashboard API Routes
 * Provides aggregated data for the dashboard UI
 */

// GET /dashboard/summary - Get all dashboard KPIs and data in one call
router.get('/summary', getSummary);

export default router;
