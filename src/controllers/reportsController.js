import models from '../models/index.js';
import { Op } from 'sequelize';
import { ORDER_STATUS, ORDER_TYPE, PAYMENT_METHOD } from '../utils/constants.js';
import path from 'path';
import fs from 'fs';
import { createObjectCsvWriter } from 'csv-writer';
import ExcelJS from 'exceljs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { sequelize, Order, User, AuditLog } = models;

export const getDashboardStats = async (req, res) => {
    try {
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        // 1. Total Reports Generated (proxy via AuditLogs of type 'Export')
        const totalReports = await AuditLog.count({
            where: { Action: { [Op.like]: '%Export%' } }
        });

        // 2. This Month's Reports
        const thisMonthReports = await AuditLog.count({
            where: {
                Action: { [Op.like]: '%Export%' },
                Timestamp: { [Op.gte]: startOfMonth }
            }
        });

        // 3. Downloads (Same as reports for now, or track specific 'Download' action)
        const downloads = totalReports;

        // 4. Processing (Mock for now, or check real jobs)
        const processing = 0;

        res.json({
            totalReports,
            thisMonth: thisMonthReports,
            downloads,
            processing
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'An internal server error occurred.' });
    }
};

export const getRecentExports = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const logs = await AuditLog.findAll({
            where: {
                Action: { [Op.like]: '%Export%' }
            },
            include: [
                { model: User, as: 'User', attributes: ['Name', 'Role'], required: false },
                { model: models.Employee, as: 'Employee', attributes: ['Name'], required: false }
            ],
            order: [['Timestamp', 'DESC']],
            limit
        });

        // Map to UI format
        const recentReports = logs.map(log => {
            const metadata = log.Metadata || {};
            const downloadUrl = metadata.path ? `${req.protocol}://${req.get('host')}${metadata.path}` : null;

            return {
                id: log.Id,
                name: log.Description || 'Exported Report',
                type: log.EntityType || 'General',
                generatedBy: log.Employee?.Name || log.User?.Name || 'System',
                date: new Date(log.Timestamp).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric'
                }),
                status: log.Status?.toLowerCase() || 'ready',
                size: metadata.fileSize || 'Unknown',
                downloadUrl: downloadUrl,
                filename: metadata.filename
            };
        });

        res.json(recentReports);
    } catch (error) {
        console.error('Error fetching recent exports:', error);
        res.status(500).json({ message: 'Failed to fetch recent exports' });
    }
};

export const getSalesAnalytics = async (req, res) => {
    try {
        // Daily Sales for the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const sales = await Order.findAll({
            attributes: [
                [sequelize.fn('date', sequelize.col('Cb_Order_CreatedAt')), 'date'],
                [sequelize.fn('sum', sequelize.col('Cb_Order_Amount')), 'total']
            ],
            where: {
                Cb_Order_CreatedAt: { [Op.gte]: thirtyDaysAgo },
                Status: { [Op.notIn]: [ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED] }
            },
            group: [sequelize.fn('date', sequelize.col('Cb_Order_CreatedAt'))],
            order: [[sequelize.fn('date', sequelize.col('Cb_Order_CreatedAt')), 'ASC']]
        });

        res.json(sales);
    } catch (error) {
        console.error('Error fetching sales analytics:', error);
        res.status(500).json({ message: 'An internal server error occurred.' });
    }
};

export const getOrderAnalytics = async (req, res) => {
    try {
        // Order Status Breakdown
        const statusCounts = await Order.findAll({
            attributes: [['Status', 'OrderStatus'], [sequelize.fn('count', sequelize.col('Id')), 'count']],
            group: ['Status']
        });

        res.json(statusCounts);
    } catch (error) {
        console.error('Error fetching order analytics:', error);
        res.status(500).json({ message: 'Failed to fetch order analytics' });
    }
};

const fetchReportDataInternal = async (reportType, dateRange, branch, extraParams = {}) => {
    // Helper to get Date Range
    const now = new Date();
    let startDate = new Date(now);
    let endDate = new Date(now);

    // Reset to start/end of day
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    const filterRange = dateRange || 'last30days';

    if (filterRange === 'today') {
        // startDate/endDate already set to Today
    } else if (filterRange === 'yesterday') {
        startDate.setDate(startDate.getDate() - 1);
        endDate.setDate(endDate.getDate() - 1);
        // Set to start/end of that specific day
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
    } else if (filterRange === 'last7days') {
        startDate.setDate(startDate.getDate() - 6);
    } else if (filterRange === 'last30days') {
        startDate.setDate(startDate.getDate() - 29);
    } else if (filterRange === 'thisMonth') {
        startDate.setDate(1);
    } else if (filterRange === 'lastMonth') {
        startDate.setMonth(startDate.getMonth() - 1);
        startDate.setDate(1);
        endDate.setDate(0); // Last day of previous month
        endDate.setHours(23, 59, 59, 999);
    } else if (filterRange === 'all') {
        startDate = new Date(0); // 1970-01-01
    }

    // Base Where Clause
    const whereClause = {
        Cb_Order_CreatedAt: { [Op.between]: [startDate, endDate] }
    };

    if (branch && branch !== 'all') {
        whereClause.BranchId = branch;
    }

    let tableData = [];
    let summaryStats = [];
    let chartData = [];

    switch (reportType) {
        case 'daily-sales-summary':
            const salesOrders = await Order.findAll({
                attributes: [['Cb_Order_CreatedAt', 'OrderTime'], 'Cb_Order_Amount'],
                where: {
                    ...whereClause,
                    Status: { [Op.notIn]: [ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED] }
                },
                order: [['Cb_Order_CreatedAt', 'DESC']]
            });

            const dailyMap = {};
            salesOrders.forEach(order => {
                const localDate = new Date(order.OrderTime).toLocaleDateString('en-CA');
                if (!dailyMap[localDate]) {
                    dailyMap[localDate] = {
                        date: localDate,
                        totalOrders: 0,
                        totalRevenue: 0
                    };
                }
                const amount = parseFloat(order.Amount || 0);
                dailyMap[localDate].totalOrders += 1;
                dailyMap[localDate].totalRevenue += amount;
            });

            const salesArray = Object.values(dailyMap).sort((a, b) => new Date(b.date) - new Date(a.date));

            tableData = salesArray.map(s => ({
                time: s.date,
                orders: s.totalOrders,
                totalSales: s.totalRevenue.toFixed(2),
                avgOrder: (s.totalRevenue / (s.totalOrders || 1)).toFixed(2),
                payment: 'Varied'
            }));

            chartData = salesArray.map(s => ({
                time: s.date,
                sales: s.totalRevenue,
                orders: s.totalOrders
            }));

            const totalRev = tableData.reduce((acc, curr) => acc + parseFloat(curr.totalSales), 0);
            const totalOrd = tableData.reduce((acc, curr) => acc + parseInt(curr.orders), 0);

            summaryStats = [
                { label: 'Total Revenue', value: `₹${totalRev.toFixed(0)}` },
                { label: 'Total Orders', value: totalOrd.toString() }
            ];
            break;

        case 'order-summary':
            const dailyAggregates = await Order.findAll({
                attributes: [
                    [sequelize.fn('date', sequelize.col('Cb_Order_CreatedAt')), 'date'],
                    ['Status', 'OrderStatus'],
                    [sequelize.fn('count', sequelize.col('Id')), 'count'],
                    [sequelize.fn('sum', sequelize.col('Cb_Order_Amount')), 'revenue']
                ],
                where: whereClause,
                group: [sequelize.fn('date', sequelize.col('Cb_Order_CreatedAt')), 'Status'],
                order: [[sequelize.fn('date', sequelize.col('Cb_Order_CreatedAt')), 'ASC']]
            });

            let totalOrders = 0;
            let completedOrders = 0;
            let totalRevenueSum = 0;
            const chartMap = {};

            dailyAggregates.forEach(record => {
                const date = record.get('date');
                const status = record.get('OrderStatus').toLowerCase();
                const count = parseInt(record.get('count') || 0);
                const revenue = parseFloat(record.get('revenue') || 0);

                totalOrders += count;
                totalRevenueSum += revenue;
                if (['delivered', 'confirmed', 'ready'].includes(status)) {
                    completedOrders += count;
                }

                if (!chartMap[date]) {
                    chartMap[date] = { date, completed: 0, pending: 0, cancelled: 0 };
                }

                if (['delivered', 'confirmed', 'ready'].includes(status)) {
                    chartMap[date].completed += count;
                } else if (['cancelled', 'failed'].includes(status)) {
                    chartMap[date].cancelled += count;
                } else {
                    chartMap[date].pending += count;
                }
            });

            chartData = Object.values(chartMap).sort((a, b) => new Date(a.date) - new Date(b.date));

            const weeklyMap = {};
            dailyAggregates.forEach(record => {
                const dateStr = record.get('date');
                const dateObj = new Date(dateStr);
                const dayOfMonth = dateObj.getDate();
                const month = dateObj.toLocaleString('en-US', { month: 'short' });
                const weekNum = Math.floor((dayOfMonth - 1) / 7);
                const startDay = (weekNum * 7) + 1;
                const endDay = Math.min(startDay + 6, new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0).getDate());
                const period = `${month} ${startDay}-${endDay}`;

                const status = record.get('OrderStatus').toLowerCase();
                const count = parseInt(record.get('count') || 0);
                const revenue = parseFloat(record.get('revenue') || 0);

                if (!weeklyMap[period]) {
                    weeklyMap[period] = {
                        period,
                        totalOrders: 0,
                        completed: 0,
                        pending: 0,
                        cancelled: 0,
                        revenue: 0
                    };
                }

                weeklyMap[period].totalOrders += count;
                weeklyMap[period].revenue += revenue;

                if (['delivered', 'confirmed', 'ready'].includes(status)) {
                    weeklyMap[period].completed += count;
                } else if (['cancelled', 'failed'].includes(status)) {
                    weeklyMap[period].cancelled += count;
                } else {
                    weeklyMap[period].pending += count;
                }
            });

            tableData = Object.values(weeklyMap).map(w => ({
                ...w,
                revenue: `$${w.revenue.toFixed(2)}`,
                avgValue: `$${(w.revenue / (w.totalOrders || 1)).toFixed(0)}`
            }));

            summaryStats = [
                { label: 'Total Orders', value: totalOrders.toLocaleString() },
                { label: 'Completed', value: completedOrders.toLocaleString() },
                { label: 'Total Revenue', value: `$${totalRevenueSum.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}` },
                { label: 'Avg Order Value', value: `$${(totalRevenueSum / (totalOrders || 1)).toFixed(0)}` }
            ];
            break;

        case 'monthly-revenue':
            const currentYear = extraParams.year || new Date().getFullYear();
            const yearStart = new Date(currentYear, 0, 1, 0, 0, 0, 0);
            const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59, 999);

            const monthlyOrders = await Order.findAll({
                attributes: [
                    [sequelize.fn('date_trunc', 'month', sequelize.col('Cb_Order_CreatedAt')), 'month'],
                    [sequelize.fn('sum', sequelize.col('Cb_Order_Amount')), 'revenue'],
                    [sequelize.fn('count', sequelize.col('Id')), 'count']
                ],
                where: {
                    Cb_Order_CreatedAt: { [Op.between]: [yearStart, yearEnd] },
                    Status: { [Op.notIn]: [ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED] },
                    ...(branch && branch !== 'all' ? { BranchId: branch } : {})
                },
                group: [sequelize.fn('date_trunc', 'month', sequelize.col('Cb_Order_CreatedAt'))],
                order: [[sequelize.fn('date_trunc', 'month', sequelize.col('Cb_Order_CreatedAt')), 'ASC']]
            });

            const months = [
                "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
            ];

            // Setup a map for all 12 months
            const monthlyMap = {};
            months.forEach((m, idx) => {
                monthlyMap[idx] = {
                    month: m,
                    revenue: 0,
                    target: 500000 + (idx * 20000), // Mock target for production feel
                    count: 0
                };
            });

            monthlyOrders.forEach(mo => {
                const date = new Date(mo.get('month'));
                const monthIdx = date.getMonth();
                const revenue = parseFloat(mo.get('revenue') || 0);
                const count = parseInt(mo.get('count') || 0);

                if (monthlyMap[monthIdx]) {
                    monthlyMap[monthIdx].revenue = revenue;
                    monthlyMap[monthIdx].count = count;
                }
            });

            tableData = Object.values(monthlyMap).map(m => {
                const variance = m.revenue - m.target;
                const variancePct = ((variance / m.target) * 100).toFixed(1);
                return {
                    month: m.month,
                    revenue: `₹${m.revenue.toLocaleString()}`,
                    target: `₹${m.target.toLocaleString()}`,
                    variance: `${variance >= 0 ? '+' : ''}${variancePct}%`,
                    rawRevenue: m.revenue,
                    rawTarget: m.target
                };
            });

            chartData = Object.values(monthlyMap).map(m => ({
                month: m.month,
                revenue: m.revenue,
                target: m.target
            }));

            const totalYearlyRevenue = Object.values(monthlyMap).reduce((sum, m) => sum + m.revenue, 0);
            const totalYearlyTarget = Object.values(monthlyMap).reduce((sum, m) => sum + m.target, 0);
            const avgMonthlyRevenue = totalYearlyRevenue / (new Date().getMonth() + 1);

            summaryStats = [
                { label: 'Annual Revenue', value: `₹${totalYearlyRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
                { label: 'Avg. Monthly', value: `₹${avgMonthlyRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
                { label: 'Target Achievement', value: `${((totalYearlyRevenue / totalYearlyTarget) * 100).toFixed(1)}%` }
            ];
            break;

        case 'sales-by-category':
            const categoryData = await models.OrderItem.findAll({
                attributes: [
                    [sequelize.col('MenuItem.MenuCategory.Cb_Category_Name'), 'categoryName'],
                    [sequelize.fn('sum', sequelize.col('OrderItem.Cb_OrderItem_TotalPrice')), 'sales'],
                    [sequelize.fn('count', sequelize.col('OrderItem.Id')), 'orders']
                ],
                include: [
                    {
                        model: models.MenuItem,
                        attributes: [],
                        include: [{
                            model: models.Category,
                            as: 'MenuCategory',
                            attributes: []
                        }]
                    },
                    {
                        model: models.Order,
                        attributes: [],
                        where: {
                            ...(branch && branch !== 'all' ? { BranchId: branch } : {}),
                            ...(extraParams.orderType && extraParams.orderType !== 'all' ? { Type: extraParams.orderType } : {})
                        }
                    }
                ],
                where: {
                    ...(startDate && endDate ? { CreatedAt: { [Op.between]: [startDate, endDate] } } : {}),
                    ...(extraParams.category && extraParams.category !== 'all' ? { '$MenuItem.Cb_MenuItem_CategoryId$': extraParams.category } : {})
                },
                group: [sequelize.col('MenuItem.MenuCategory.Cb_Category_Name'), sequelize.col('MenuItem.MenuCategory.Id')],
                raw: true
            });

            const totalCategorySales = categoryData.reduce((sum, item) => sum + parseFloat(item.sales || 0), 0);
            const totalCategoryOrders = categoryData.reduce((sum, item) => sum + parseInt(item.orders || 0), 0);

            tableData = categoryData.map(item => ({
                category: item.categoryName || 'Uncategorized',
                sales: `₹${parseFloat(item.sales).toLocaleString()}`,
                orders: parseInt(item.orders),
                percentage: ((parseFloat(item.sales) / (totalCategorySales || 1)) * 100).toFixed(1)
            }));

            chartData = categoryData.map(item => ({
                name: item.categoryName || 'Uncategorized',
                sales: parseFloat(item.sales || 0),
                percentage: Math.round((parseFloat(item.sales) / (totalCategorySales || 1)) * 100)
            }));

            summaryStats = [
                { label: 'Total Sales', value: `₹${totalCategorySales.toLocaleString()}` },
                { label: 'Total Orders', value: totalCategoryOrders.toLocaleString() },
                { label: 'Top Category', value: categoryData.sort((a, b) => b.sales - a.sales)[0]?.categoryName || 'N/A' }
            ];
            break;

        case 'payment-methods':
            const paymentData = await Order.findAll({
                attributes: [
                    ['PaymentMethod', 'PaymentMethod'],
                    [sequelize.fn('sum', sequelize.col('Cb_Order_Amount')), 'amount'],
                    [sequelize.fn('count', sequelize.col('Order.Id')), 'transactions']
                ],
                where: {
                    ...whereClause,
                    Status: { [Op.notIn]: [ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED] },
                    ...(extraParams.orderType && extraParams.orderType !== 'all' ? { Type: extraParams.orderType } : {})
                },
                group: ['PaymentMethod']
            });

            const totalPaymentAmount = paymentData.reduce((sum, item) => sum + parseFloat(item.get('amount') || 0), 0);
            const totalTransactions = paymentData.reduce((sum, item) => sum + parseInt(item.get('transactions') || 0), 0);

            const methodLabels = {
                'cash': 'Cash',
                'card': 'Credit/Debit Card',
                'upi': 'UPI Payment',
                'wallet': 'Digital Wallet'
            };

            tableData = paymentData.map(item => {
                const method = item.get('PaymentMethod') || 'other';
                const amount = parseFloat(item.get('amount') || 0);
                return {
                    method: methodLabels[method] || method.toUpperCase(),
                    amount: `₹${amount.toLocaleString()}`,
                    transactions: parseInt(item.get('transactions') || 0),
                    percentage: ((amount / (totalPaymentAmount || 1)) * 100).toFixed(1)
                };
            });

            chartData = tableData.map(item => ({
                method: item.method,
                amount: parseFloat(item.amount.replace('₹', '').replace(/,/g, '')),
                percentage: parseFloat(item.percentage)
            }));

            summaryStats = [
                { label: 'Total Collected', value: `₹${totalPaymentAmount.toLocaleString()}` },
                { label: 'Avg Transaction', value: `₹${(totalPaymentAmount / (totalTransactions || 1)).toFixed(0)}` },
                { label: 'Preferred Method', value: tableData.sort((a, b) => b.transactions - a.transactions)[0]?.method || 'N/A' }
            ];
            break;

        case 'top-customers':
            const topCustomersData = await Order.findAll({
                attributes: [
                    'CustomerId',
                    [sequelize.fn('sum', sequelize.col('Cb_Order_Amount')), 'totalSpent'],
                    [sequelize.fn('count', sequelize.col('Order.Id')), 'orders'],
                    [sequelize.fn('max', sequelize.col('Cb_Order_CreatedAt')), 'lastOrderDate']
                ],
                include: [{
                    model: User,
                    as: 'Customer',
                    attributes: ['Name'],
                    required: true
                }],
                where: {
                    ...whereClause,
                    Status: { [Op.notIn]: [ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED] },
                    ...(extraParams.orderType && extraParams.orderType !== 'all' ? { Type: extraParams.orderType } : {})
                },
                group: ['CustomerId', 'Customer.Id', 'Customer.Name'],
                order: [[sequelize.fn('sum', sequelize.col('Cb_Order_Amount')), 'DESC']],
                limit: 50
            });

            tableData = topCustomersData.map((item, index) => {
                const totalSpentValue = parseFloat(item.get('totalSpent') || 0);
                const ordersCount = parseInt(item.get('orders') || 0);
                return {
                    id: index + 1,
                    name: item.Customer?.Name || 'Unknown',
                    totalSpent: `₹${totalSpentValue.toLocaleString()}`,
                    orders: ordersCount,
                    avgOrder: `₹${(totalSpentValue / (ordersCount || 1)).toFixed(0)}`,
                    lastOrder: item.get('lastOrderDate') ? new Date(item.get('lastOrderDate')).toLocaleDateString() : 'N/A'
                };
            });

            summaryStats = [
                { label: 'Total Unique Customers', value: tableData.length.toString() },
                { label: 'Highest Spending', value: tableData[0]?.totalSpent || '₹0' },
                { label: 'Avg Frequency', value: (tableData.reduce((acc, curr) => acc + curr.orders, 0) / (tableData.length || 1)).toFixed(1) + ' orders' }
            ];
            break;

        case 'customer-list':
            const customerWhere = {
                Role: 1, // UserRole.CUSTOMER
                CreatedAt: { [Op.between]: [startDate, endDate] }
            };

            if (branch && branch !== 'all') {
                const branchId = parseInt(branch);
                // Filter customers who have ordered from this branch
                // Using replacements with literal is tricky in some Sequelize versions inside where
                // But since we parsed Int, it's safe.
                customerWhere.Id = {
                    [Op.in]: sequelize.literal(`(SELECT "CustomerId" FROM "Orders" WHERE "BranchId" = ${branchId})`)
                };
            }

            const customersList = await User.findAll({
                where: customerWhere,
                order: [['CreatedAt', 'DESC']]
            });

            tableData = customersList.map(c => ({
                id: c.Id,
                name: c.Name,
                email: c.Email,
                phone: c.Phone || 'N/A',
                tier: (c.Tier || 'bronze').toUpperCase(),
                joinDate: c.CreatedAt ? new Date(c.CreatedAt).toLocaleDateString() : 'N/A',
                spent: `₹${(c.TotalSpent || 0).toLocaleString()}`
            }));

            const tierCountsList = customersList.reduce((acc, curr) => {
                const t = curr.Tier || 'bronze';
                acc[t] = (acc[t] || 0) + 1;
                return acc;
            }, {});

            summaryStats = [
                { label: 'Total Customers', value: customersList.length.toString() },
                { label: 'Filter Result', value: customersList.length.toString() },
                { label: 'Top Tier (Platinum)', value: (tierCountsList['platinum'] || 0).toString() }
            ];
            break;

        case 'order-types':
            const typeData = await Order.findAll({
                attributes: [
                    ['Type', 'Type'],
                    [sequelize.fn('sum', sequelize.col('Cb_Order_Amount')), 'revenue'],
                    [sequelize.fn('count', sequelize.col('Id')), 'orders']
                ],
                where: {
                    ...whereClause,
                    Status: { [Op.notIn]: [ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED] },
                    ...(extraParams.orderType && extraParams.orderType !== 'all' ? { Type: extraParams.orderType } : {})
                },
                group: ['Type']
            });

            const totalTypeRevenue = typeData.reduce((sum, item) => sum + parseFloat(item.get('revenue') || 0), 0);
            const totalTypeOrders = typeData.reduce((sum, item) => sum + parseInt(item.get('orders') || 0), 0);

            const typeLabels = {
                'dine_in': 'Dine-in',
                'takeaway': 'Takeaway',
                'delivery': 'Delivery',
                'online': 'Online'
            };

            tableData = typeData.map(item => {
                const type = item.get('Type') || 'dine_in';
                const revenue = parseFloat(item.get('revenue') || 0);
                return {
                    type: typeLabels[type] || type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' '),
                    revenue: `₹${revenue.toLocaleString()}`,
                    orders: parseInt(item.get('orders') || 0),
                    percentage: ((revenue / (totalTypeRevenue || 1)) * 100).toFixed(1)
                };
            });

            chartData = tableData.map(item => ({
                type: item.type,
                revenue: parseFloat(item.revenue.replace('₹', '').replace(/,/g, '')),
                orders: item.orders,
                percentage: parseFloat(item.percentage)
            }));

            summaryStats = [
                { label: 'Total Orders', value: totalTypeOrders.toLocaleString() },
                { label: 'Total Revenue', value: `₹${totalTypeRevenue.toLocaleString()}` },
                { label: 'Avg Order Value', value: `₹${(totalTypeRevenue / (totalTypeOrders || 1)).toFixed(0)}` }
            ];
            break;

        default:
            tableData = [];
    }

    return { tableData, summaryStats, chartData, startDate, endDate };
};

export const getReportData = async (req, res) => {
    try {
        const { reportType, dateRange, branch, ...extraParams } = req.query;
        const { tableData, summaryStats, chartData } = await fetchReportDataInternal(reportType, dateRange, branch, extraParams);
        res.json({ tableData, summaryStats, chartData });
    } catch (error) {
        console.error('Error fetching report data:', error);
        res.status(500).json({ message: 'An internal server error occurred.' });
    }
};

export const exportReport = async (req, res) => {
    try {
        const { id } = req.params;
        const { reportType, format, dateRange, branch, ...extraParams } = req.body;

        // Detect if user is Employee or regular User
        const userId = req.userType === 'user' ? req.user.Id : null;
        const employeeId = req.userType === 'employee' ? req.user.Id : null;



        const { tableData, startDate, endDate } = await fetchReportDataInternal(reportType, dateRange, branch, extraParams);

        if (!tableData || tableData.length === 0) {
            return res.status(404).json({ message: 'No data found for the selected period' });
        }

        // Friendly Report Names Mapping
        const reportNames = {
            'daily-sales-summary': 'Daily Sales Summary',
            'order-summary': 'Order Summary',
            'monthly-revenue': 'Monthly Revenue',
            'sales-by-category': 'Sales by Category',
            'payment-methods': 'Payment Methods',
            'top-customers': 'Top Customer Report',
            'customer-list': 'Customer List',
            'order-types': 'Order Types',
            'kitchen-performance': 'Kitchen Performance',
            'delivery-times': 'Delivery Times',
            'profit-&-loss': 'Profit & Loss',
            'tax-summary': 'Tax Summary',
            'expense-report': 'Expense Report',
            'cash-flow': 'Cash Flow'
        };

        const friendlyName = reportNames[reportType] || reportType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

        let friendlyRange = dateRange;
        if (dateRange === 'today') friendlyRange = 'Today';
        else if (dateRange === 'yesterday') friendlyRange = 'Yesterday';
        else if (dateRange === 'last7days') friendlyRange = 'Last 7 Days';
        else if (dateRange === 'last30days') friendlyRange = 'Last 30 Days';
        else if (dateRange === 'thisMonth') friendlyRange = 'This Month';
        else if (dateRange === 'lastMonth') friendlyRange = 'Last Month';
        else if (dateRange === 'all') friendlyRange = 'All Time';
        else if (extraParams.year) friendlyRange = `Year ${extraParams.year}`;
        else friendlyRange = 'Selected Range';

        const timestamp = new Date().getTime();
        // Format: "XLS Top Customer Report for Today.xls"
        // But filenames shouldn't have spaces usually for web safety, but user asked for "XLS Top Customer Report for Today"
        // The user example "XLS Top Customer Report for Today" likely refers to the Description in the UI list or the visible filename.
        // We will make the physical filename safe, and the Description exact.

        // Physical filename: Top_Customer_Report_for_Today_123456789.xls
        const safeName = friendlyName.replace(/\s+/g, '_');
        const safeRange = friendlyRange.replace(/\s+/g, '_');
        const filename = `${safeName}_for_${safeRange}_${timestamp}.${format}`;

        const exportPath = path.join(__dirname, '..', 'public', 'exports', filename);

        // Ensure directory exists
        const dir = path.dirname(exportPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        if (format === 'csv') {
            const headers = Object.keys(tableData[0]).map(key => ({ id: key, title: key.charAt(0).toUpperCase() + key.slice(1) }));
            const csvWriter = createObjectCsvWriter({
                path: exportPath,
                header: headers
            });
            await csvWriter.writeRecords(tableData);
        } else if (format === 'xls' || format === 'xlsx') {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Report Data');

            // Add headers
            const headers = Object.keys(tableData[0]);
            worksheet.addRow(headers.map(h => h.charAt(0).toUpperCase() + h.slice(1)));

            // Add rows
            tableData.forEach(row => {
                worksheet.addRow(Object.values(row));
            });

            await workbook.xlsx.writeFile(exportPath);
        }

        const stats = fs.statSync(exportPath);
        const fileSize = (stats.size / 1024).toFixed(1) + ' KB';

        // Constructed Description: "XLS Top Customer Report for Today"
        const finalDescription = `${format.toUpperCase()} ${friendlyName} for ${friendlyRange}`;

        // Log to AuditLog
        await AuditLog.create({
            Action: `Export Generated: ${reportType}`,
            Description: finalDescription,
            EntityType: 'Report',
            ResourceId: reportType,
            UserId: userId,
            EmployeeId: employeeId,
            Status: 'Success',
            Metadata: {
                filename,
                path: `/exports/${filename}`,
                format,
                filters: { dateRange, branch, ...extraParams },
                fileSize
            },
            Timestamp: new Date()
        });

        const downloadUrl = `${req.protocol}://${req.get('host')}/exports/${filename}`;

        // Return the friendly filename for the download attribute so the user sees it nicely locally
        const downloadFilename = `${friendlyName} for ${friendlyRange}.${format}`;

        res.json({ success: true, downloadUrl, filename: downloadFilename });

    } catch (error) {
        console.error('Error exporting report:', error);
        res.status(500).json({ message: 'Failed to export report' });
    }
};

export const uploadReport = async (req, res) => {
    try {
        const { filename, content, format } = req.body;

        if (!filename || !content) {
            return res.status(400).json({ message: 'Filename and content are required' });
        }

        // Clean filename to be safe
        const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
        const exportPath = path.join(__dirname, '..', 'public', 'exports', safeFilename);

        // Ensure directory exists
        const dir = path.dirname(exportPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        // Decode Base64
        // content "data:application/pdf;base64,....." or just base64
        const base64Data = content.split(';base64,').pop();

        fs.writeFileSync(exportPath, base64Data, { encoding: 'base64' });

        const downloadUrl = `/exports/${safeFilename}`;

        res.json({
            success: true,
            path: downloadUrl,
            filename: safeFilename
        });

    } catch (error) {
        console.error('Error uploading report:', error);
        res.status(500).json({ message: 'Failed to upload report' });
    }
};
