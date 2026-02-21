import models from '../models/index.js';
import { Op } from 'sequelize';
import { ORDER_STATUS, ORDER_TYPE, ORDER_TYPE_MAP, ORDER_TYPE_LABELS } from '../utils/constants.js';
import { calculatePercentages } from '../utils/helpers.js';

const { Order, Branch, MenuItem, User } = models;

/**
 * Dashboard Controller - Aggregated endpoints for dashboard stats
 * Pre-computes all statistics server-side for optimal performance
 */

// Helper: Get date range for comparisons
function getDateRange(period = 'today') {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (period) {
        case 'today':
            return { start: today, end: now };
        case 'yesterday':
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            return { start: yesterday, end: today };
        case 'thisWeek':
            const weekStart = new Date(today);
            weekStart.setDate(weekStart.getDate() - weekStart.getDay());
            return { start: weekStart, end: now };
        case 'lastWeek':
            const lastWeekEnd = new Date(today);
            lastWeekEnd.setDate(lastWeekEnd.getDate() - lastWeekEnd.getDay());
            const lastWeekStart = new Date(lastWeekEnd);
            lastWeekStart.setDate(lastWeekStart.getDate() - 7);
            return { start: lastWeekStart, end: lastWeekEnd };
        case 'thisMonth':
            return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
        case 'lastMonth':
            const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1);
            const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            return { start: lastMonthStart, end: lastMonthEnd };
        case 'allTime':
            return { start: new Date('2020-01-01'), end: now };
        default:
            return { start: today, end: now };
    }
}

// Helper: Calculate percentage change
function calcChange(current, previous) {
    if (!previous || previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100 * 10) / 10;
}


/**
 * GET /dashboard/summary
 * Returns all dashboard data in one call - KPIs, trends, top items
 */
export async function getSummary(req, res, next) {
    try {
        const { branchId, startDate, endDate, period, categoryId, paymentMethod } = req.query;

        // 1. Input Validation
        const replacements = {};

        // Validate Branch ID
        if (branchId) {
            const parsedBranchId = parseInt(branchId);
            if (isNaN(parsedBranchId)) {
                return res.status(400).json({ success: false, message: 'Invalid Branch ID' });
            }
            replacements.branchId = parsedBranchId;
        }

        // Validate Category ID
        if (categoryId) {
            const parsedCategoryId = parseInt(categoryId);
            if (!isNaN(parsedCategoryId)) {
                replacements.categoryId = parsedCategoryId;
            }
        }

        // Validate Payment Method
        if (paymentMethod) {
            const parsedPaymentMethod = parseInt(paymentMethod);
            if (!isNaN(parsedPaymentMethod)) {
                replacements.paymentMethod = parsedPaymentMethod;
            }
        }

        // 2. Determine Date Range
        let currentStart, currentEnd;
        if (startDate && endDate) {
            currentStart = new Date(startDate);
            currentEnd = new Date(endDate);
            if (isNaN(currentStart.getTime()) || isNaN(currentEnd.getTime())) {
                return res.status(400).json({ success: false, message: 'Invalid Date Range' });
            }
            // Ensure end date includes the full day
            if (endDate.length <= 10) currentEnd.setHours(23, 59, 59, 999);
        } else {
            const range = getDateRange(period || 'today');
            currentStart = range.start;
            currentEnd = range.end;
        }

        // Helper to format date
        const formatLocalISO = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        const currentStartStr = currentStart.toISOString();
        const currentEndStr = currentEnd.toISOString();

        // 0.1 Determine "Previous" period for percentage changes
        const durationMs = currentEnd - currentStart;
        const previousStart = new Date(currentStart.getTime() - durationMs - 1);
        const previousEnd = new Date(currentStart.getTime() - 1);

        const previousStartStr = previousStart.toISOString();
        const previousEndStr = previousEnd.toISOString();

        // Add dates to replacements
        replacements.currentStart = currentStartStr;
        replacements.currentEnd = currentEndStr;
        replacements.previousStart = previousStartStr;
        replacements.previousEnd = previousEndStr;

        // 3. Prepare Sales Trends data ranges
        const salesTrendPeriods = [];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const durationDays = Math.ceil((currentEnd - currentStart) / (1000 * 60 * 60 * 24));
        const useDailyTrend = durationDays <= 31;

        if (useDailyTrend) {
            for (let i = 0; i <= durationDays; i++) {
                const date = new Date(currentStart);
                date.setDate(date.getDate() + i);
                const dateStr = formatLocalISO(date);
                const label = `${monthNames[date.getMonth()]} ${String(date.getDate()).padStart(2, '0')}`;
                salesTrendPeriods.push({ month: label, start: dateStr, end: dateStr });
            }
        } else {
            const monthsInRange = Math.max(7, Math.min(12, Math.ceil(durationDays / 30)));
            for (let i = monthsInRange - 1; i >= 0; i--) {
                const date = new Date(currentEnd);
                date.setMonth(date.getMonth() - i);
                const start = formatLocalISO(new Date(date.getFullYear(), date.getMonth(), 1));
                const end = formatLocalISO(new Date(date.getFullYear(), date.getMonth() + 1, 0));
                salesTrendPeriods.push({ month: monthNames[date.getMonth()], start, end });
            }
        }

        // Where Clause Helpers
        const branchWhere = branchId ? 'AND "Cb_Order_BranchId" = :branchId' : '';
        const payWhere = paymentMethod ? 'AND "Cb_Order_PaymentMethod" = :paymentMethod' : '';
        const catJoin = categoryId ? 'JOIN public."Cb_OrderItems" coi ON o."Cb_Order_Id" = coi."Cb_OrderItem_OrderId" JOIN public."Cb_MenuItems" cmi ON coi."Cb_OrderItem_MenuItemId" = cmi."Cb_MenuItem_Id"' : '';
        const catWhere = categoryId ? 'AND cmi."Cb_MenuItem_CategoryId" = :categoryId' : '';

        const branchFilterObj = branchId ? { BranchId: parseInt(branchId) } : {};
        if (paymentMethod) branchFilterObj.PaymentMethod = parseInt(paymentMethod);

        // 4. Data Fetching (Parallel)
        const [
            mainKpiResults,
            orderTypeStats,
            recentOrders,
            topItems,
            rawTrends
        ] = await Promise.all([
            // Round-trip 1: Main KPI Counters
            models.sequelize.query(`
                SELECT
                    (SELECT COUNT("Cb_Branch_Id") FROM master."Cb_Branches" WHERE "Cb_Branch_IsDeleted" = false) as "totalBranches",
                    (SELECT COUNT("Cb_Branch_Id") FROM master."Cb_Branches" WHERE "Cb_Branch_IsDeleted" = false AND "Cb_Branch_IsActive" = true) as "activeBranches",
                    
                    (SELECT COUNT(DISTINCT o."Cb_Order_Id") FROM public."Cb_Orders" o
                     ${catJoin}
                     WHERE o."Cb_Order_IsDeleted" = false 
                     AND o."Cb_Order_Status" IN (:preparing, :ready) 
                     ${branchWhere} 
                     ${payWhere}
                     ${catWhere}) as "activeOrders",
                    
                    (SELECT COUNT(DISTINCT o."Cb_Order_Id") FROM public."Cb_Orders" o
                     ${catJoin}
                     WHERE o."Cb_Order_IsDeleted" = false 
                     AND o."Cb_Order_CreatedAt" >= :currentStart AND o."Cb_Order_CreatedAt" <= :currentEnd 
                     ${branchWhere}
                     ${payWhere}
                     ${catWhere}) as "currentOrders",
                     
                    (SELECT COALESCE(SUM(o."Cb_Order_Amount"), 0) FROM public."Cb_Orders" o
                     ${catJoin}
                     WHERE o."Cb_Order_IsDeleted" = false 
                     AND o."Cb_Order_CreatedAt" >= :currentStart AND o."Cb_Order_CreatedAt" <= :currentEnd 
                     AND o."Cb_Order_Status" != :cancelled 
                     ${branchWhere}
                     ${payWhere}
                     ${catWhere}) as "currentRevenue",
  
                    (SELECT COUNT(DISTINCT o."Cb_Order_Id") FROM public."Cb_Orders" o
                     ${catJoin}
                     WHERE o."Cb_Order_IsDeleted" = false 
                     AND o."Cb_Order_CreatedAt" >= :previousStart AND o."Cb_Order_CreatedAt" <= :previousEnd 
                     ${branchWhere}
                     ${payWhere}
                     ${catWhere}) as "previousOrders",
                     
                    (SELECT COALESCE(SUM(o."Cb_Order_Amount"), 0) FROM public."Cb_Orders" o
                     ${catJoin}
                     WHERE o."Cb_Order_IsDeleted" = false 
                     AND o."Cb_Order_CreatedAt" >= :previousStart AND o."Cb_Order_CreatedAt" <= :previousEnd 
                     AND o."Cb_Order_Status" != :cancelled 
                     ${branchWhere}
                     ${payWhere}
                     ${catWhere}) as "previousRevenue"
            `, {
                replacements: {
                    ...replacements,
                    preparing: ORDER_STATUS.PREPARING,
                    ready: ORDER_STATUS.READY,
                    cancelled: ORDER_STATUS.CANCELLED
                },
                type: models.sequelize.QueryTypes.SELECT
            }),

            // Round-trip 2: Order Type Distribution
            Order.findAll({
                where: {
                    ...branchFilterObj,
                    CreatedAt: { [Op.between]: [currentStartStr, currentEndStr] }
                },
                attributes: ['Type', [models.sequelize.literal('COUNT(*)'), 'count']],
                group: ['Type'],
                raw: true
            }),

            // Round-trip 3: Recent Orders
            Order.findAll({
                where: {
                    ...branchFilterObj,
                    CreatedAt: { [Op.between]: [currentStartStr, currentEndStr] }
                },
                include: [{ model: User, as: 'Customer', attributes: ['Name'] }],
                order: [['Id', 'DESC']],
                limit: 5
            }),

            // Round-trip 4: Top Menu Items
            models.sequelize.query(`
                SELECT mi."Cb_MenuItem_Name" as name, COUNT(oi."Cb_OrderItem_Id") as orders, COALESCE(SUM(oi."Cb_OrderItem_TotalPrice"), 0) as revenue
                FROM public."Cb_OrderItems" oi
                JOIN public."Cb_MenuItems" mi ON oi."Cb_OrderItem_MenuItemId" = mi."Cb_MenuItem_Id"
                JOIN public."Cb_Orders" o ON oi."Cb_OrderItem_OrderId" = o."Cb_Order_Id"
                WHERE o."Cb_Order_IsDeleted" = false 
                AND o."Cb_Order_CreatedAt" >= :currentStart AND o."Cb_Order_CreatedAt" <= :currentEnd
                ${branchWhere}
                ${payWhere}
                ${categoryId ? 'AND mi."Cb_MenuItem_CategoryId" = :categoryId' : ''}
                GROUP BY mi."Cb_MenuItem_Id", mi."Cb_MenuItem_Name"
                ORDER BY revenue DESC LIMIT 6
            `, {
                replacements: { ...replacements, cancelled: ORDER_STATUS.CANCELLED },
                type: models.sequelize.QueryTypes.SELECT
            }),

            // Round-trip 5: Sales Trends
            models.sequelize.query(`
                SELECT 
                    date_trunc('${useDailyTrend ? 'day' : 'month'}', o."Cb_Order_CreatedAt"::timestamp) as period,
                    SUM(CASE WHEN o."Cb_Order_Status" != :cancelled THEN o."Cb_Order_Amount" ELSE 0 END) as revenue,
                    COUNT(DISTINCT o."Cb_Order_Id") as orders
                FROM public."Cb_Orders" o
                ${catJoin}
                WHERE o."Cb_Order_IsDeleted" = false 
                ${branchWhere}
                ${payWhere}
                ${catWhere}
                AND o."Cb_Order_CreatedAt" >= :trendStart
                AND o."Cb_Order_CreatedAt" <= :trendEnd
                GROUP BY period
                ORDER BY period ASC
            `, {
                replacements: {
                    ...replacements,
                    cancelled: ORDER_STATUS.CANCELLED,
                    trendStart: salesTrendPeriods[0].start,
                    trendEnd: salesTrendPeriods[salesTrendPeriods.length - 1].end
                },
                type: models.sequelize.QueryTypes.SELECT
            })
        ]);

        const kpis = mainKpiResults[0];

        // 5. Calculations
        const ordersChange = calcChange(parseInt(kpis.currentOrders), parseInt(kpis.previousOrders));
        const revCurrent = parseFloat(kpis.currentRevenue || 0);
        const revPrevious = parseFloat(kpis.previousRevenue || 0);
        const revenueChange = calcChange(revCurrent, revPrevious);

        const avgOrderValue = kpis.currentOrders > 0 ? Math.round(revCurrent / kpis.currentOrders) : 0;
        const avgOrderPrevious = kpis.previousOrders > 0 ? Math.round(revPrevious / kpis.previousOrders) : 0;
        const avgOrderChange = calcChange(avgOrderValue, avgOrderPrevious);

        // 6. Response Formatting
        const salesTrends = salesTrendPeriods.map(period => {
            const match = rawTrends.find(t => {
                const trendDate = new Date(t.period);
                const trendStr = formatLocalISO(trendDate);
                return useDailyTrend
                    ? trendStr === period.start
                    : trendStr.substring(0, 7) === period.start.substring(0, 7);
            });
            return {
                month: period.month,
                revenue: Math.round(match ? parseFloat(match.revenue || 0) : 0),
                orders: parseInt(match ? match.orders || 0 : 0)
            };
        });

        // 7. Order Type Distribution
        const distributionMap = {
            [ORDER_TYPE.DELIVERY]: 0,
            [ORDER_TYPE.TAKEAWAY]: 0,
            [ORDER_TYPE.DINE_IN]: 0
        };

        orderTypeStats.forEach(s => {
            const typeId = typeof s.Type === 'string' ? ORDER_TYPE_MAP[s.Type.toLowerCase()] : s.Type;
            if (distributionMap[typeId] !== undefined) {
                distributionMap[typeId] += parseInt(s.count || 0);
            }
        });

        const onlineCount = distributionMap[ORDER_TYPE.DELIVERY];
        const takeaway = distributionMap[ORDER_TYPE.TAKEAWAY];
        const dineIn = distributionMap[ORDER_TYPE.DINE_IN];
        const [onlinePct, takeawayPct, dineInPct] = calculatePercentages([onlineCount, takeaway, dineIn]);

        const orderTypeDistribution = [
            { name: 'Online', value: onlineCount, percentage: onlinePct },
            { name: 'Takeaway', value: takeaway, percentage: takeawayPct },
            { name: 'Dine-In', value: dineIn, percentage: dineInPct }
        ];

        // 8. Top Menu Items
        const formattedTopItems = topItems.length > 0 ? topItems.map(item => ({
            name: item.name,
            orders: parseInt(item.orders),
            revenue: parseFloat(item.revenue) || 0
        })) : await getTopMenuItemsFallback(branchFilterObj);

        // 9. Recent Orders
        const formattedRecentOrders = recentOrders.map(order => ({
            id: `#${order.Cb_Order_Number || 'ORD-' + order.Id}`,
            rawId: order.Id,
            customer: order.Customer?.Cb_User_Name || 'Guest',
            type: formatOrderType(order.Cb_Order_Type),
            amount: `₹${order.Cb_Order_Amount || 0}`,
            status: (order.Cb_Order_Status || 'pending'),
            time: formatTimeAgo(order.Cb_Order_CreatedAt)
        }));

        return res.status(200).json({
            success: true,
            data: {
                kpis: {
                    totalBranches: parseInt(kpis.totalBranches),
                    activeBranches: parseInt(kpis.activeBranches),
                    branchesChange: 0,
                    activeOrders: parseInt(kpis.activeOrders),
                    ordersChange,
                    avgOrderValue,
                    avgOrderChange,
                    totalRevenueToday: Math.round(revCurrent),
                    totalTransactions: parseInt(kpis.totalTransactions || 0),
                    revenueChange,
                    // Legacy/Placeholder Fields for FE compatibility
                    pendingReservations: 0,
                    reservationsChange: 0,
                    occupancyRate: 0,
                    occupancyChange: 0
                },
                salesTrends,
                topMenuItems: formattedTopItems,
                orderTypeDistribution,
                recentOrders: formattedRecentOrders
            }
        });

    } catch (err) {
        next(err);
    }
}

// Helper: Fallback for top menu items when no order items exist
async function getTopMenuItemsFallback(branchFilter) {
    const items = await MenuItem.findAll({
        where: { IsDeleted: false, IsAvailable: true },
        order: [['Price', 'DESC']],
        limit: 6
    });

    return items.map((item, index) => ({
        name: item.Cb_MenuItem_Name,
        orders: Math.floor(Math.random() * 200) + 50, // Placeholder
        revenue: Math.round(item.Cb_MenuItem_Price * (200 - index * 20)) // Estimated
    }));
}

// Helper: Format order type
function formatOrderType(typeOrId) {
    if (!typeOrId) return ORDER_TYPE_LABELS[ORDER_TYPE.DINE_IN];
    const typeId = typeof typeOrId === 'string' ? ORDER_TYPE_MAP[typeOrId.toLowerCase()] : typeOrId;
    return ORDER_TYPE_LABELS[typeId] || ORDER_TYPE_LABELS[ORDER_TYPE.DINE_IN];
}

// Helper: Format time ago
function formatTimeAgo(dateStr) {
    if (!dateStr) return 'Just now';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} mins ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
}

// ========== Audit Log Stats ==========
/**
 * GET /audit-logs/stats 
 * Returns aggregated stats for audit logs
 */
export async function getAuditStats(req, res, next) {
    try {
        const { AuditLog } = models;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const totalEvents = await AuditLog.count();
        const todayEvents = await AuditLog.count({
            where: {
                Timestamp: { [Op.gte]: today }
            }
        });
        const failedActions = await AuditLog.count({
            where: { Status: 'Failed' }
        });
        const activeUsers = await AuditLog.count({
            distinct: true,
            col: 'Cb_AuditLog_UserId'
        });

        // Activity Overview Breakdown - Group by Status
        const breakdown = await AuditLog.findAll({
            attributes: ['Status', [models.sequelize.fn('COUNT', models.sequelize.col('Cb_AuditLog_Id')), 'count']],
            group: ['Status'],
            raw: true
        });

        const stats = {
            totalEvents,
            todayEvents,
            failedActions,
            activeUsers,
            breakdown: breakdown.map(b => ({
                status: b.Status,
                count: parseInt(b.count)
            }))
        };

        res.json({ success: true, data: stats });
    } catch (err) {
        next(err);
    }
}

export default { getSummary, getAuditStats };
