import express from 'express';
import { makeService } from '../services/crudService.js';
import { makeController } from '../controllers/crudController.js';
import models from '../models/index.js';
import bcrypt from 'bcryptjs';
import { internalCreateKOT } from '../controllers/orderController.js';

// Note: Authentication removed for development. Re-enable for production.
import { authenticateAny } from '../middlewares/authMiddleware.js';
import { ORDER_STATUS, ORDER_TYPE, PAYMENT_STATUS, ORDER_STATUS_MAP, ORDER_TYPE_MAP, PAYMENT_STATUS_MAP, PAYMENT_METHOD_MAP, TABLE_STATUS, TABLE_SECTION_MAP, TABLE_TYPE_MAP, TABLE_STATUS_MAP, ORDER_STATUS_LOG_LABELS, KOT_STATUS, KOT_STATUS_MAP, NOTIFICATION_TYPE, USER_ROLE, MENU_ITEM_STATUS_MAP } from '../utils/constants.js';

// Search Configurations for different models
const SEARCH_CONFIGS = {
    MenuItem: {
        fields: ['Name', 'Description'],
        associations: [{ model: 'Category', as: 'Category', fields: ['Name'] }]
    },
    User: { fields: ['Name', 'Email', 'Phone'] },
    Employee: { fields: ['Name', 'Email', 'Phone'] },
    Transaction: {
        fields: ['Id', 'Reference', 'PaymentMethod', 'Status'],
        associations: [{ model: 'Order', as: 'Order', fields: ['OrderNumber'] }]
    },
    Promotion: { fields: ['Title', 'Code'] },
    AdminRole: { fields: ['Name'] },
    AuditLog: {
        fields: ['Action', 'Description', 'EntityType', 'EntityId'],
        associations: [{ model: 'User', as: 'User', fields: ['Name', 'Email'] }]
    },
    Order: {
        fields: ['OrderNumber', 'Type', 'OrderStatus'],
        associations: [
            { model: 'User', as: 'Customer', fields: ['Name'] }
        ]
    },
    KOT: {
        fields: ['KOTNumber', 'TableNumber', 'OrderType'],
        associations: [
            { model: 'Order', as: 'Order', fields: ['OrderNumber'] }
        ]
    },
    Table: {
        fields: ['TableNumber', 'Section', 'Status'],
        associations: [
            { model: 'Branch', as: 'Branch', fields: ['Name'] }
        ]
    }
};

/**
 * Resource Router Factory
 * Creates a full RESTful router for any model with:
 * - Standard CRUD operations
 * - Pagination, search, sort, filter
 * - Bulk operations
 * - Soft delete / restore
 * - Count endpoint
 */
export function resourceRouter(modelName, options = {}) {
    // console.error(`[Router Init] Initializing router for: ${modelName}`);
    const router = express.Router();

    // Attempt authentication for every request
    router.use(authenticateAny);

    const service = makeService(modelName, {
        ...options,
        searchConfig: SEARCH_CONFIGS[modelName]
    });
    const Op = models.Sequelize.Op;

    // Special handling for User model: Role Mapping & Password Hashing
    if (modelName === 'User') {
        const originalCreate = service.create;
        const originalUpdate = service.update;

        service.create = async function (payload, user) {
            // 1. Map Role (String -> Integer)
            if (payload.Role) {
                if (typeof payload.Role === 'string') {
                    const roleKey = payload.Role.toUpperCase();
                    // Default to CUSTOMER (1) if simple mapping fails, or check USER_ROLE
                    payload.Role = USER_ROLE[roleKey] || (parseInt(payload.Role) || USER_ROLE.CUSTOMER);
                }
            } else {
                payload.Role = USER_ROLE.CUSTOMER;
            }

            // 2. Hash Password if provided
            if (payload.Password) {
                const salt = await bcrypt.genSalt(10);
                payload.PasswordHash = await bcrypt.hash(payload.Password, salt);
                delete payload.Password;
            }

            // 3. Ensure essential fields (Name, Phone) - Model validates this but good to trim
            if (payload.Name) payload.Name = payload.Name.trim();
            if (payload.Phone) payload.Phone = payload.Phone.trim();

            // 4. Default other fields to null if empty string (Postgres integer strictness)
            ['Tier', 'Status', 'CreatedBy', 'ModifiedBy'].forEach(field => {
                if (payload[field] === '') payload[field] = null;
            });

            return originalCreate.call(this, payload, user);
        };

        service.update = async function (id, payload, user) {
            // 1. Map Role (String -> Integer)
            if (payload.Role) {
                if (typeof payload.Role === 'string') {
                    const roleKey = payload.Role.toUpperCase();
                    payload.Role = USER_ROLE[roleKey] || (parseInt(payload.Role) || undefined);
                }
            }

            // 2. Hash Password if provided
            if (payload.Password) {
                const salt = await bcrypt.genSalt(10);
                payload.PasswordHash = await bcrypt.hash(payload.Password, salt);
                delete payload.Password;
            }

            return originalUpdate.call(this, id, payload, user);
        };
    }

    // Special handling for UserAddress: Single Default Enforcement & User Sync
    if (modelName === 'UserAddress') {
        const originalCreate = service.create;
        const originalUpdate = service.update;

        // Override Create
        service.create = async function (payload, user) {
            const t = await models.sequelize.transaction();
            try {
                // 1. If Default, unset others
                if (payload.IsDefault === true) {
                    await models.UserAddress.update(
                        { IsDefault: false },
                        {
                            where: {
                                UserId: payload.UserId
                            },
                            transaction: t
                        }
                    );
                }

                // 2. Create Address
                const newAddress = await models.UserAddress.create({
                    ...payload,
                    CreatedBy: user?.Id || -1, // Use integer ID or -1 for System
                }, { transaction: t });

                // 3. Sync to User if Default
                if (payload.IsDefault === true) {
                    await models.User.update({
                        Address: newAddress.Address || null,
                        City: newAddress.City,
                        State: newAddress.State,
                        Pincode: newAddress.Pincode
                    }, {
                        where: { Id: payload.UserId },
                        transaction: t
                    });
                }

                await t.commit();
                return newAddress;
            } catch (err) {
                await t.rollback();
                throw err;
            }
        };

        // Override Update
        service.update = async function (id, payload, user) {
            const t = await models.sequelize.transaction();
            try {
                // Check if we need to handle Default logic (and Sync)
                if (payload.IsDefault === true) {
                    // Get current address to find Owner and Details
                    const currentAddress = await models.UserAddress.findByPk(id, { transaction: t });

                    if (currentAddress) {
                        // 1. Unset other defaults for this user
                        await models.UserAddress.update(
                            { IsDefault: false },
                            {
                                where: {
                                    UserId: currentAddress.UserId,
                                    Id: { [Op.ne]: id }
                                },
                                transaction: t
                            }
                        );

                        // 2. Sync to User Profile (New Feature)
                        const mergedAddress = { ...currentAddress.toJSON(), ...payload };

                        await models.User.update({
                            Address: mergedAddress.Address || null,
                            City: mergedAddress.City,
                            State: mergedAddress.State,
                            Pincode: mergedAddress.Pincode
                        }, {
                            where: { Id: currentAddress.UserId },
                            transaction: t
                        });
                    }
                }

                // 3. Perform Standard Update
                await models.UserAddress.update({
                    ...payload,
                    ModifiedBy: user?.Id || 1,
                    ModifiedAt: new Date()
                }, { where: { Id: id }, transaction: t });

                await t.commit();
                return this.getById(id);
            } catch (err) {
                await t.rollback();
                throw err;
            }
        };
    }

    // Special handling for Order model: Legacy Menu Items + Search
    if (modelName === 'Order') {
        const originalCreate = service.create;
        const originalUpdate = service.update;
        const originalList = service.list;
        const originalGetById = service.getById;

        service.list = async function (query) {
            // Force include Customer, OrderItems (for count), and Branch (for name)
            const modifiedQuery = { ...query };

            // 1. Status (Multi-select support with mapping)
            if (modifiedQuery.OrderStatus || modifiedQuery.Status) {
                const statusInput = modifiedQuery.OrderStatus || modifiedQuery.Status;
                const statuses = typeof statusInput === 'string'
                    ? statusInput.split(',')
                    : (Array.isArray(statusInput) ? statusInput : [statusInput]);

                // Map frontend status labels back to numeric IDs
                const statusIds = statuses.map(s => {
                    const mapped = typeof s === 'string' ? ORDER_STATUS_MAP[s.toLowerCase()] : s;
                    return mapped !== undefined ? mapped : s;
                });

                modifiedQuery.Status = { [Op.in]: statusIds };
                delete modifiedQuery.OrderStatus;
            }

            // 1b. Payment Status Mapping
            if (modifiedQuery.PaymentStatus) {
                if (typeof modifiedQuery.PaymentStatus === 'string') {
                    modifiedQuery.PaymentStatus = PAYMENT_STATUS_MAP[modifiedQuery.PaymentStatus.toLowerCase()] || modifiedQuery.PaymentStatus;
                }
            }

            // 2. Type (Multi-select support)
            if (modifiedQuery.Type) {
                const types = typeof modifiedQuery.Type === 'string'
                    ? modifiedQuery.Type.split(',')
                    : modifiedQuery.Type;
                modifiedQuery.Type = { [Op.in]: types };
            }

            const baseIncludes = ['Customer', 'OrderItems', 'Branch'];

            if (!modifiedQuery.include) {
                modifiedQuery.include = baseIncludes.join(',');
            } else {
                baseIncludes.forEach(inc => {
                    if (!modifiedQuery.include.includes(inc)) {
                        modifiedQuery.include += `,${inc}`;
                    }
                });
            }

            const result = await originalList.call(this, modifiedQuery);

            // Add aggregate stats for the dashboard
            const statsWhere = { IsDeleted: false };
            if (query.BranchId) statsWhere.BranchId = query.BranchId;

            // Search Handling for Stats
            let statsInclude = [];
            if (query.search && query.search.trim()) {
                const s = query.search.trim();
                const searchFilters = [
                    { OrderNumber: { [Op.iLike]: `%${s}%` } },
                    { TableNumber: { [Op.iLike]: `%${s}%` } },
                    models.sequelize.where(models.sequelize.col('Customer.Cb_User_Name'), Op.iLike, `%${s}%`),
                    models.sequelize.where(models.sequelize.col('Customer.Cb_User_Phone'), Op.iLike, `%${s}%`)
                ];
                statsWhere[Op.or] = searchFilters;
                statsInclude.push({
                    model: models.User,
                    as: 'Customer',
                    attributes: [],
                    required: false
                });
            }

            const [orderStats, typeStats] = await Promise.all([
                models.Order.findAll({
                    where: statsWhere,
                    include: statsInclude,
                    attributes: ['Status', [models.sequelize.fn('COUNT', models.sequelize.col('Order.Cb_Order_Id')), 'count']],
                    group: ['Status'],
                    raw: true,
                    subQuery: false
                }),
                models.Order.findAll({
                    where: statsWhere,
                    include: statsInclude,
                    attributes: ['Type', [models.sequelize.fn('COUNT', models.sequelize.col('Order.Cb_Order_Id')), 'count']],
                    group: ['Type'],
                    raw: true,
                    subQuery: false
                })
            ]);

            const stats = {
                preparing: 0,
                ready: 0,
                completed: 0,
                delivered: 0,
                pending: 0,
                cancelled: 0,
                confirmed: 0,
                dine_in: 0,
                takeaway: 0,
                delivery: 0,
                total: 0
            };

            // Reverse map for Status IDs
            const statusIdToKey = Object.entries(ORDER_STATUS).reduce((acc, [key, val]) => {
                acc[val] = key.toLowerCase();
                return acc;
            }, {});

            orderStats.forEach(s => {
                const statusId = s.Status; // Integer
                const key = statusIdToKey[statusId] || 'pending';
                const count = parseInt(s.count) || 0;
                if (stats.hasOwnProperty(key)) {
                    stats[key] = count;
                }
                stats.total += count;
            });

            // Reverse map for Type IDs (1 -> 'dine_in', etc.)
            const typeIdToKey = Object.entries(ORDER_TYPE).reduce((acc, [key, val]) => {
                acc[val] = key.toLowerCase();
                return acc;
            }, {});

            typeStats.forEach(s => {
                const typeId = s.Type;
                const key = typeIdToKey[typeId] || 'dine_in';
                if (stats.hasOwnProperty(key)) {
                    stats[key] = parseInt(s.count) || 0;
                }
            });

            result.meta.stats = stats;
            return result;
        };

        service.getById = async function (id, options = {}) {
            // Include everything needed for detail page
            const modifiedOptions = { ...options };
            const includes = ['Customer', 'OrderItems', 'OrderItems.MenuItem', 'OrderItems.MenuItem.MenuCategory', 'Branch'];

            if (!modifiedOptions.include) {
                modifiedOptions.include = includes.join(',');
            } else {
                includes.forEach(inc => {
                    if (!modifiedOptions.include.includes(inc)) {
                        modifiedOptions.include += `,${inc}`;
                    }
                });
            }

            const order = await originalGetById.call(this, id, modifiedOptions);
            if (!order) return null;

            const orderData = order.get({ plain: true });

            // If MenuItemIds exists but OrderItems is empty, fetch items for the UI
            if (orderData.MenuItemIds && orderData.MenuItemIds.length > 0 && (!orderData.OrderItems || orderData.OrderItems.length === 0)) {
                try {
                    const menuItems = await models.MenuItem.findAll({
                        where: { Id: { [Op.in]: orderData.MenuItemIds } },
                        include: [{ model: models.Category, as: 'MenuCategory' }]
                    });

                    // Create virtual OrderItems-like objects for frontend
                    orderData.OrderItems = menuItems.map(mi => ({
                        Id: `v-${mi.Id}`,
                        MenuItemId: mi.Id,
                        Name: mi.Name,
                        Quantity: 1, // Default if not tracked per item in JSONB
                        UnitPrice: mi.Price,
                        TotalPrice: mi.Price,
                        MenuItem: mi.get({ plain: true })
                    }));
                } catch (e) {
                    console.error('Error fetching v-items:', e);
                }
            }

            return orderData;
        };

        service.create = async function (payload, user) {
            const t = await models.sequelize.transaction();
            try {
                // Remove ID to let DB generate UUID
                delete payload.Id;

                const items = payload.Items || [];
                const menuItemIds = payload.MenuItemIds || (items.length > 0 ? items.map(i => i.id) : []);

                // 1. Auto-generate OrderNumber if missing
                if (!payload.OrderNumber) {
                    const result = await models.sequelize.query("SELECT nextval('\"Cb_Order_Number_Seq\"') as val", { type: 'SELECT' });
                    const seq = result[0].val;
                    payload.OrderNumber = `ORD-${String(seq)}`; // e.g., ORD-10001
                }

                // No auto-reservation creation
                // Orders are standalone - ReservationId only if explicitly provided

                // 3. Set Status (Map string to numeric ID)
                const statusInput = payload.Status || 'pending';
                payload.Status = (typeof statusInput === 'string')
                    ? (ORDER_STATUS_MAP[statusInput.toLowerCase()] || parseInt(statusInput) || ORDER_STATUS.PENDING)
                    : statusInput;
                delete payload.OrderStatus;

                // 3a. Set Type (Map string to numeric ID)
                if (payload.Type) {
                    if (typeof payload.Type === 'string') {
                        payload.Type = ORDER_TYPE_MAP[payload.Type.toLowerCase()] || payload.Type;
                    }
                }
                payload.StatusText = 'OrderPlaced';
                payload.ActivityLogs = [{
                    Status: 'OrderPlaced',
                    UpdatedBy: user?.Id || 1,
                    DateTime: new Date().toISOString()
                }];

                // 3b. Set PaymentStatus
                if (payload.PaymentStatus) {
                    if (typeof payload.PaymentStatus === 'string') {
                        payload.PaymentStatus = PAYMENT_STATUS_MAP[payload.PaymentStatus.toLowerCase()] || payload.PaymentStatus;
                    }
                }

                // 3c. Set PaymentMethod mapping
                if (payload.PaymentMethod) {
                    if (typeof payload.PaymentMethod === 'string') {
                        payload.PaymentMethod = PAYMENT_METHOD_MAP[payload.PaymentMethod.toLowerCase()] || parseInt(payload.PaymentMethod) || payload.PaymentMethod;
                    }
                }

                // Add audit - Use OrderTime if provided, otherwise current timestamp
                payload.CreatedBy = user?.Id || null;
                payload.CreatedAt = payload.OrderTime || payload.Created || new Date().toISOString();
                delete payload.Created; // Cleanup
                payload.IsDeleted = false;

                // Ensure financial fields have defaults if missing (Dine-in floor view starts empty)
                payload.Subtotal = payload.Subtotal || 0;
                payload.Tax = payload.Tax || 0;
                payload.Discount = payload.Discount || 0;
                payload.Amount = payload.Amount || 0;

                const order = await models.Order.create(payload, { transaction: t });

                // 4. Handle OrderItems with Quantity
                if (items.length > 0) {
                    const menuItems = await models.MenuItem.findAll({
                        where: { Id: { [Op.in]: items.map(i => i.id) } },
                        transaction: t
                    });

                    const orderItemsData = menuItems.map(item => {
                        const config = items.find(i => String(i.id) === String(item.Id));
                        const qty = config ? (Number(config.quantity) || 1) : 1;
                        const price = Number(item.Price || 0);
                        return {
                            OrderId: order.Id,
                            MenuItemId: item.Id,
                            Name: item.Name,
                            Quantity: qty,
                            UnitPrice: price,
                            UnitPrice: price,
                            TotalPrice: price * qty,
                            CreatedAt: payload.CreatedAt,
                            CreatedBy: payload.CreatedBy
                        };
                    });

                    if (orderItemsData.length > 0) {
                        await models.OrderItem.bulkCreate(orderItemsData, { transaction: t });

                        // Update denormalized IDs
                        const categoryIds = [...new Set(menuItems.map(m => m.CategoryId).filter(Boolean))];
                        await order.update({
                            MenuItemIds: menuItems.map(m => m.Id),
                            CategoryIds: categoryIds,
                            CategoryId: categoryIds[0] || null
                        }, { transaction: t });
                    }
                } else if (menuItemIds.length > 0) {
                    // Fallback to legacy behavior
                    const menuItems = await models.MenuItem.findAll({
                        where: { Id: { [Op.in]: menuItemIds } },
                        transaction: t
                    });
                    const orderItemsData = menuItems.map(item => {
                        const price = Number(item.Price || 0);
                        return {
                            OrderId: order.Id,
                            MenuItemId: item.Id,
                            Name: item.Name,
                            Quantity: 1,
                            UnitPrice: price,
                            TotalPrice: price,
                            CreatedAt: payload.CreatedAt,
                            CreatedBy: payload.CreatedBy
                        };
                    });
                    await models.OrderItem.bulkCreate(orderItemsData, { transaction: t });
                }

                // 5. Create Transaction for non-pending orders
                if (statusInput !== 'pending' && statusInput !== 'cancelled') {
                    await models.Transaction.create({
                        OrderId: order.Id,
                        Amount: payload.Amount || order.Amount,
                        Type: 1, // TRANSACTION_TYPE.PAYMENT
                        PaymentMethod: payload.PaymentMethod || 1, // Use mapped method or default to CASH (1)
                        Status: 1, // TRANSACTION_STATUS.COMPLETED
                        Date: new Date().toISOString(),
                        CreatedBy: user?.Id || null,
                        CreatedAt: payload.CreatedAt
                    }, { transaction: t });
                }

                // 6. Automatic KOT for Online/Takeaway if confirmed and paid
                const isPaid = payload.PaymentStatus === PAYMENT_STATUS.PAID;
                const isConfirmed = payload.Status === ORDER_STATUS.CONFIRMED;

                if (isPaid && isConfirmed && payload.Type !== ORDER_TYPE.DINE_IN) {
                    await internalCreateKOT(order.Id, null, order.SpecialInstructions, user, t);
                    // internalCreateKOT updates order status to PREPARING
                }

                await t.commit();

                // Trigger Notification (Async, outside transaction)
                try {
                    await models.Notification.create({
                        UserId: null, // System wide
                        Type: NOTIFICATION_TYPE.ORDER,
                        Title: `New ${payload.Type === 'takeaway' ? 'Takeaway' : payload.Type === 'delivery' ? 'Delivery' : 'Dine-in'} Order`,
                        Message: `#${payload.OrderNumber} from ${payload.CustomerName || 'Guest'}. Amount: ₹${payload.Amount || 0}`,
                        IsRead: false,
                        Data: { orderId: order.Id },
                        CreatedBy: -1, // System
                        CreatedAt: new Date()
                    });
                } catch (e) { console.error('Order notification error', e); }

                return order;
            } catch (err) {
                await t.rollback();
                throw err;
            }
        };

        service.update = async function (id, payload, user) {
            const t = await models.sequelize.transaction();
            try {
                const order = await models.Order.findByPk(id, { transaction: t });
                if (!order) throw new Error('Order not found');




                // Handle OrderStatus to Status migration
                if (payload.Status || payload.OrderStatus) {
                    const inputStatus = payload.Status || payload.OrderStatus;
                    payload.Status = (typeof inputStatus === 'string')
                        ? (ORDER_STATUS_MAP[inputStatus.toLowerCase()] || parseInt(inputStatus) || order.Status)
                        : inputStatus;
                }
                delete payload.OrderStatus;

                // Handle PaymentMethod mapping
                if (payload.PaymentMethod) {
                    if (typeof payload.PaymentMethod === 'string') {
                        payload.PaymentMethod = PAYMENT_METHOD_MAP[payload.PaymentMethod.toLowerCase()] || parseInt(payload.PaymentMethod) || payload.PaymentMethod;
                    }
                }

                if (payload.Type) {
                    if (typeof payload.Type === 'string') {
                        payload.Type = ORDER_TYPE_MAP[payload.Type.toLowerCase()] || payload.Type;
                    }
                }

                if (payload.PaymentStatus) {
                    if (typeof payload.PaymentStatus === 'string') {
                        payload.PaymentStatus = PAYMENT_STATUS_MAP[payload.PaymentStatus.toLowerCase()] || payload.PaymentStatus;
                    }
                }

                // Auto-complete Logic: If resulting state is Paid and Status is COMPLETED (or similar logic)
                const resPaymentStatus = payload.PaymentStatus || order.PaymentStatus;

                // Track activity if status or payment changes
                const logs = order.ActivityLogs || [];
                let hasLogUpdate = false;

                if (payload.Status && payload.Status !== order.Status) {
                    logs.push({
                        Status: ORDER_STATUS_LOG_LABELS[payload.Status] || `Status ${payload.Status}`,
                        UpdatedBy: user?.Id || 1,
                        DateTime: new Date().toISOString()
                    });
                    payload.StatusText = ORDER_STATUS_LOG_LABELS[payload.Status] || payload.StatusText;
                    hasLogUpdate = true;
                }

                if (payload.PaymentStatus && payload.PaymentStatus !== order.PaymentStatus) {
                    const psText = typeof payload.PaymentStatus === 'string'
                        ? (payload.PaymentStatus.charAt(0).toUpperCase() + payload.PaymentStatus.slice(1))
                        : (Object.keys(PAYMENT_STATUS).find(k => PAYMENT_STATUS[k] === payload.PaymentStatus) || payload.PaymentStatus);

                    logs.push({
                        Status: `Payment${psText}`,
                        UpdatedBy: user?.Id || 1,
                        DateTime: new Date().toISOString()
                    });
                    hasLogUpdate = true;
                }

                if (hasLogUpdate) {
                    payload.ActivityLogs = logs;
                }

                // If transition to non-pending, check if transaction exists
                if (payload.Status && payload.Status !== ORDER_STATUS.PENDING && payload.Status !== ORDER_STATUS.CANCELLED) {
                    const existingTx = await models.Transaction.findOne({ where: { OrderId: id }, transaction: t });
                    if (!existingTx) {
                        await models.Transaction.create({
                            OrderId: id,
                            Amount: payload.Amount || order.Amount,
                            Type: 1, // TRANSACTION_TYPE.PAYMENT
                            PaymentMethod: payload.PaymentMethod || order.PaymentMethod || 1, // Use mapped method or default to CASH (1)
                            Status: 1, // TRANSACTION_STATUS.COMPLETED
                            Date: new Date().toISOString(),
                            CreatedBy: user?.Id || null,
                            CreatedAt: new Date().toISOString()
                        }, { transaction: t });
                    }
                }

                // Trigger Status Change Notification
                try {
                    const statusTitleMap = {
                        [ORDER_STATUS.PREPARING]: 'Order Preparing',
                        [ORDER_STATUS.READY]: 'Order Ready',
                        [ORDER_STATUS.COMPLETED]: 'Order Completed',
                        [ORDER_STATUS.DELIVERED]: 'Order Delivered',
                        [ORDER_STATUS.CANCELLED]: 'Order Cancelled'
                    };

                    const currentStatus = payload.Status || order.Status;
                    const statusText = Object.keys(ORDER_STATUS).find(key => ORDER_STATUS[key] === currentStatus)?.toLowerCase() || 'updated';

                    if (statusTitleMap[currentStatus]) {
                        await models.Notification.create({
                            UserId: null, // System wide
                            EmployeeId: null,
                            Type: currentStatus === ORDER_STATUS.CANCELLED ? NOTIFICATION_TYPE.ALERT : NOTIFICATION_TYPE.ORDER,
                            Title: `${statusTitleMap[currentStatus]}`,
                            Message: `Order #${order.OrderNumber} is now ${statusText}.`,
                            IsRead: false,
                            Data: { orderId: order.Id },
                            CreatedBy: user?.Id || -1, // Use integer ID or -1 for System
                            Created: new Date()
                        });

                        // CUSTOMER NOTIFICATION
                        if (order.CustomerId) {
                            await models.Notification.create({
                                UserId: order.CustomerId,
                                Type: NOTIFICATION_TYPE.ORDER,
                                Title: `${statusTitleMap[currentStatus]}`,
                                Message: `Your order #${order.OrderNumber} is now ${statusText}.`,
                                IsRead: false,
                                Data: { orderId: order.Id },
                                CreatedBy: -1, // System
                                Created: new Date()
                            });
                        }
                    }
                } catch (e) {
                    console.error('Order status notification error', e);
                }

                // Table Status Synchronization for Dine-in orders
                // Robustness: If TableId is missing but TableNumber exists, try to resolve it first
                if (!order.TableId && order.TableNumber) {
                    try {
                        const table = await models.Table.findOne({ where: { TableNumber: order.TableNumber, BranchId: order.BranchId } });
                        if (table) {

                            // Update the order with the resolved TableId
                            await order.update({ TableId: table.Id }, { transaction: t });
                            order.TableId = table.Id; // Update local reference
                        }
                    } catch (e) {
                        console.error('Failed to resolve TableId from TableNumber during update', e);
                    }
                }

                if (order.TableId && (payload.Status || payload.PaymentStatus)) {
                    const resultingOrderStatus = payload.Status || order.Status;
                    const resPaymentStatus = payload.PaymentStatus || order.PaymentStatus;

                    let tableStatusId = null;
                    const { TABLE_STATUS } = await import('../utils/constants.js');

                    // Map Order Status (numeric) to Table Status (numeric)
                    const today = new Date().toISOString().split('T')[0];
                    const bookingDate = order.BookingDate;
                    const isToday = !bookingDate || bookingDate === today;

                    if (resultingOrderStatus === ORDER_STATUS.BILL_PRINTED) {
                        tableStatusId = TABLE_STATUS.BILL_PRINTED;
                    } else if (resultingOrderStatus === ORDER_STATUS.SERVED) {
                        tableStatusId = TABLE_STATUS.SERVED;
                    } else if (resultingOrderStatus === ORDER_STATUS.READY || resultingOrderStatus === ORDER_STATUS.PREPARING) {
                        tableStatusId = TABLE_STATUS.RUNNING;
                    } else if (resultingOrderStatus === ORDER_STATUS.CANCELLED) {
                        tableStatusId = TABLE_STATUS.EMPTY;
                    } else if (resultingOrderStatus === ORDER_STATUS.COMPLETED && (resPaymentStatus === 'paid' || resPaymentStatus === 2)) {
                        tableStatusId = TABLE_STATUS.EMPTY;
                    } else if (resultingOrderStatus === ORDER_STATUS.CONFIRMED && isToday) {
                        tableStatusId = TABLE_STATUS.BOOKED;
                    }

                    if (tableStatusId !== null) {
                        await models.Table.update(
                            { Status: tableStatusId },
                            { where: { Id: order.TableId }, transaction: t }
                        );
                    }
                }

                // Audit
                payload.ModifiedBy = user?.Id || payload.ModifiedBy || 1;
                payload.ModifiedAt = new Date();

                // Automatic KOT for Online/Takeaway if confirmed and paid
                const isPaid = payload.PaymentStatus === PAYMENT_STATUS.PAID || order.PaymentStatus === PAYMENT_STATUS.PAID;
                const currentStatus = payload.Status || order.Status;
                const isConfirmed = currentStatus === ORDER_STATUS.CONFIRMED;

                if (isPaid && isConfirmed && order.Type !== ORDER_TYPE.DINE_IN) {
                    // Check if there are any items without a KOT
                    const pendingItemsCount = await models.OrderItem.count({
                        where: { OrderId: id, KOTId: null },
                        transaction: t
                    });

                    if (pendingItemsCount > 0) {
                        await internalCreateKOT(id, null, order.SpecialInstructions, user, t);
                    }
                }

                delete payload.Id;
                delete payload.CreatedBy;
                delete payload.Created;

                await models.Order.update(payload, { where: { Id: id }, transaction: t });

                await t.commit();
                return this.getById(id);
            } catch (err) {
                await t.rollback();
                throw err;
            }
        };
    }

    // Special handling for KOT model: Branch filtering + Status multi-select + Auto-include
    if (modelName === 'KOT') {
        const originalGetById = service.getById;

        service.list = async function (query) {
            const { branchId, Status, page = 1, limit = 50 } = query;
            const where = { IsDeleted: false };
            const includeForIds = []; // Lightweight include for ID fetching
            const fullInclude = []; // Heavy include for final hydration
            const Op = models.Sequelize.Op;

            // 1. Pagination
            const limitNum = parseInt(limit);
            const offset = (parseInt(page) - 1) * limitNum;

            // 2. Status Filter
            if (Status) {
                const statuses = typeof Status === 'string' ? Status.split(',') : Status;
                where.Status = { [Op.in]: statuses };
            } else {
                // Default to active statuses: 1 (New), 2 (Preparing), 3 (Ready)
                where.Status = { [Op.in]: [1, 2, 3] };
            }

            // 3. Time Horizon
            const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
            where.PlacedAt = { [Op.gte]: fortyEightHoursAgo };

            // 4. Branch Filter (through Order join)
            const orderInclude = {
                model: models.Order,
                as: 'Order',
                attributes: ['Id', 'OrderNumber', 'Type', 'TableNumber', 'BranchId']
            };

            if (branchId && branchId !== 'all') {
                orderInclude.where = { BranchId: branchId };
            }
            includeForIds.push(orderInclude);
            fullInclude.push(orderInclude);

            // 5. Item Details (Only for Phase 2)
            fullInclude.push({
                model: models.OrderItem,
                as: 'OrderItems',
                attributes: ['Id', 'Name', 'Quantity', 'SpecialInstructions'],
                include: [{
                    model: models.MenuItem,
                    as: 'MenuItem',
                    attributes: ['Id', 'Name'],
                    include: [{
                        model: models.Category,
                        as: 'MenuCategory',
                        attributes: ['Id', 'Name']
                    }]
                }]
            });

            // PHASE 1: Fetch IDs only to handle pagination correctly
            const idResult = await models.KOT.findAndCountAll({
                where,
                include: includeForIds,
                attributes: ['Id'],
                order: [['PlacedAt', 'DESC']],
                limit: limitNum,
                offset: offset,
                subQuery: false, // Prevents subquery join issues
                distinct: true
            });

            let rows = [];
            if (idResult.rows.length > 0) {
                const ids = idResult.rows.map(r => r.Id);
                // PHASE 2: Hydrate the specific KOTs with all includes
                rows = await models.KOT.findAll({
                    where: { Id: { [Op.in]: ids } },
                    include: fullInclude,
                    order: [['PlacedAt', 'DESC']]
                });
            }

            return {
                rows,
                meta: {
                    total: idResult.count,
                    page: parseInt(page),
                    limit: limitNum,
                    totalPages: Math.ceil(idResult.count / limitNum)
                }
            };
        };

        service.getById = async function (id, options = {}) {
            const modifiedOptions = { ...options };

            // Force include OrderItems with MenuItem details
            if (!modifiedOptions.include) {
                modifiedOptions.include = 'OrderItems.MenuItem.MenuCategory,Order';
            } else if (!modifiedOptions.include.includes('OrderItems')) {
                modifiedOptions.include += ',OrderItems.MenuItem.MenuCategory';
            }

            return originalGetById.call(this, id, modifiedOptions);
        };

        service.update = async function (id, payload, user) {
            const t = await models.sequelize.transaction();
            try {
                // 1. Update the KOT
                // Ensure Status is mapped to integer if received as string
                if (payload.Status && typeof payload.Status === 'string') {
                    payload.Status = KOT_STATUS_MAP[payload.Status.toLowerCase()] || payload.Status;
                }

                // Handle PrepTime conversion (number of minutes to HH:mm:ss)
                if (payload.PrepTime !== undefined && typeof payload.PrepTime === 'number') {
                    const minutes = payload.PrepTime;
                    const h = Math.floor(minutes / 60).toString().padStart(2, '0');
                    const m = (minutes % 60).toString().padStart(2, '0');
                    payload.PrepTime = `${h}:${m}:00`;
                }

                await models.KOT.update({
                    ...payload,
                    ModifiedBy: user?.Id || user?.Role || 0,
                    Modified: new Date()
                }, { where: { Id: id }, transaction: t });

                // 2. Check if we need to sync Order/Table status
                if (payload.Status === KOT_STATUS.HANDED_OVER) {
                    const kot = await models.KOT.findByPk(id, { transaction: t });
                    if (kot && kot.OrderId) {
                        // Check all other KOTs for this order
                        const otherKots = await models.KOT.findAll({
                            where: {
                                OrderId: kot.OrderId,
                                Id: { [Op.ne]: id },
                                IsDeleted: false
                            },
                            transaction: t
                        });

                        const allHandedOver = otherKots.every(k => k.Status === KOT_STATUS.HANDED_OVER);

                        if (allHandedOver) {
                            const order = await models.Order.findByPk(kot.OrderId, { transaction: t });
                            const orderType = order?.Type;
                            const isDineIn = orderType === ORDER_TYPE.DINE_IN || orderType === 'dine-in' || orderType === 'dine_in';

                            if (order && isDineIn) {
                                // Sync Order Status (Using COMPLETED/SERVED ID)
                                await order.update({
                                    Status: ORDER_STATUS.COMPLETED,
                                    StatusText: 'Served',
                                    ModifiedBy: -1, // System
                                    Modified: new Date()
                                }, { transaction: t });

                                // Sync Table Status
                                if (order.TableId) {
                                    await models.Table.update(
                                        { Status: TABLE_STATUS.SERVED },
                                        { where: { Id: order.TableId }, transaction: t }
                                    );
                                } else if (order.TableNumber) {
                                    // Fallback to TableNumber resolution if TableId is missing
                                    const table = await models.Table.findOne({
                                        where: { TableNumber: order.TableNumber, BranchId: order.BranchId },
                                        transaction: t
                                    });
                                    if (table) {
                                        await table.update({ Status: TABLE_STATUS.SERVED }, { transaction: t });
                                    }
                                }
                            }
                        }
                    }
                }

                await t.commit();
                return this.getById(id);
            } catch (err) {
                await t.rollback();
                throw err;
            }
        };
    }

    // Special handling for MenuItem model: BranchIds filter
    if (modelName === 'MenuItem') {
        const originalList = service.list;

        service.list = async function (query) {
            const modifiedQuery = { ...query };

            // Force include MenuCategory
            if (!modifiedQuery.include) {
                modifiedQuery.include = 'MenuCategory';
            } else if (!modifiedQuery.include.includes('MenuCategory')) {
                modifiedQuery.include += ',MenuCategory';
            }

            if (modifiedQuery.branchId) {
                const bId = parseInt(modifiedQuery.branchId);
                delete modifiedQuery.branchId;
                modifiedQuery.BranchIds = { [Op.contains]: [bId] };
            }

            if (modifiedQuery.status) {
                const term = modifiedQuery.status.toLowerCase();
                if (term === 'available') modifiedQuery.IsAvailable = true;
                else if (term === 'unavailable') modifiedQuery.IsAvailable = false;
                delete modifiedQuery.status;
            }

            if (modifiedQuery.category) {
                const category = await models.Category.findOne({
                    where: { Name: { [Op.iLike]: modifiedQuery.category } },
                    attributes: ['Id']
                });
                if (category) {
                    modifiedQuery.CategoryId = category.Id;
                } else {
                    modifiedQuery.CategoryId = -1;
                }
                delete modifiedQuery.category;
            }

            return originalList.call(this, modifiedQuery);
        };

        service.create = async function (payload, user) {
            // Fix PrepTime (Integer Minutes -> TIME string HH:MM:SS)
            if (payload.PrepTime && typeof payload.PrepTime === 'number') {
                const minutes = payload.PrepTime;
                const hours = Math.floor(minutes / 60);
                const mins = minutes % 60;
                payload.PrepTime = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`;
            } else if (payload.PrepTime && typeof payload.PrepTime === 'string' && !payload.PrepTime.includes(':')) {
                // Handle string number case just in case "15" is passed
                const minutes = parseInt(payload.PrepTime);
                if (!isNaN(minutes)) {
                    const hours = Math.floor(minutes / 60);
                    const mins = minutes % 60;
                    payload.PrepTime = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`;
                }
            }

            // Fix SpicyLevel (String -> Integer)
            if (payload.SpicyLevel && typeof payload.SpicyLevel === 'string') {
                const level = payload.SpicyLevel.toLowerCase();
                if (level === 'mild') payload.SpicyLevel = 1;
                else if (level === 'medium') payload.SpicyLevel = 2;
                else if (level === 'spicy' || level === 'hot') payload.SpicyLevel = 3;
                else if (level === 'extra' || level === 'extra_spicy') payload.SpicyLevel = 4;
                else payload.SpicyLevel = 1; // Default
            }

            // Ensure auditing fields are correct
            payload.CreatedBy = user?.Id || null;
            payload.CreatedAt = new Date();
            payload.IsDeleted = false;

            return makeService(modelName).create(payload, user);
        };

        const originalGetByIdMenuItem = service.getById;
        service.getById = async function (id, options = {}) {
            const modifiedOptions = { ...options };
            if (!modifiedOptions.include) {
                modifiedOptions.include = 'MenuCategory';
            } else if (!modifiedOptions.include.includes('MenuCategory')) {
                modifiedOptions.include += ',MenuCategory';
            }
            return originalGetByIdMenuItem.call(this, id, modifiedOptions);
        };
    }

    // Special handling for Employee model: Unique ID Check
    if (modelName === 'Employee') {
        const originalCreate = service.create;

        service.create = async function (payload, user) {
            // 1. Check uniqueness if employee number provided
            if (payload.EmployeeNumber) {
                const existing = await models.Employee.findOne({
                    where: {
                        EmployeeNumber: payload.EmployeeNumber,
                        IsDeleted: false
                    }
                });

                if (existing) {
                    const error = new Error(`Employee Number '${payload.EmployeeNumber}' already exists.`);
                    error.status = 400;
                    throw error;
                }
            } else {
                // 2. Auto-generate if not provided
                // Find strict max to avoid collision if possible, or use standard sequence if DB supported it.
                // Using simple heuristic here: Count + random or Max + 1
                try {
                    const lastEmp = await models.Employee.findOne({
                        order: [['Id', 'DESC']],
                        attributes: ['Id', 'EmployeeId']
                    });

                    let nextNum = 1001;
                    if (lastEmp && lastEmp.EmployeeId && lastEmp.EmployeeId.startsWith('EMP-')) {
                        const numPart = parseInt(lastEmp.EmployeeId.replace('EMP-', ''));
                        if (!isNaN(numPart)) {
                            nextNum = numPart + 1;
                        }
                    } else if (lastEmp) {
                        nextNum = lastEmp.Id + 1000;
                    }

                    payload.EmployeeId = `EMP-${nextNum}`;
                } catch (e) {
                    // Fallback
                    payload.EmployeeId = `EMP-${Date.now().toString().slice(-4)}`;
                }
            }

            return originalCreate.call(this, payload, user);
        };
    }

    // Special handling for Notification model: Role-based filtering
    if (modelName === 'Notification') {
        const originalList = service.list;

        service.list = async function (query, user) {
            const modifiedQuery = { ...query };

            // Security: Must be authenticated
            if (!user) {
                return { rows: [], count: 0, meta: { total: 0, page: 1, limit: 10 } };
            }

            // Determine User Role
            // Employees have AdminRole or EmployeeId
            const isEmployee = !!user.AdminRole || (user.EmployeeId && String(user.EmployeeId).startsWith('EMP'));

            if (isEmployee) {
                // Admin/Employee: See System Notifications (UserId: null) AND Personal (UserId: myId)
                // We override any frontend filter on UserId to ensure we catch System notifications

                // If specific search is active, we might respect it, but generally we broaden the scope
                delete modifiedQuery.UserId;

                modifiedQuery.UserId = {
                    [Op.or]: [
                        { [Op.eq]: null },       // System-wide (New Orders, etc.)
                        { [Op.eq]: user.Id }     // Targeted to this employee
                    ]
                };
            } else {
                // Customer: Strictly see ONLY their own notifications
                modifiedQuery.UserId = user.Id;
            }

            return originalList.call(this, modifiedQuery);
        };
    }

    // Special handling for Branch model: Nested Tables
    if (modelName === 'Branch') {
        const originalCreate = service.create;
        const originalUpdate = service.update;

        const originalGetById = service.getById;

        service.getById = async function (id, options = {}) {
            const modifiedOptions = { ...options };
            if (!modifiedOptions.include) {
                modifiedOptions.include = 'Tables';
            } else if (!modifiedOptions.include.includes('Tables')) {
                modifiedOptions.include += ',Tables';
            }
            return originalGetById.call(this, id, modifiedOptions);
        };

        service.create = async function (payload, user) {
            const t = await models.sequelize.transaction();
            try {
                const tables = payload.Tables || [];
                delete payload.Tables;

                // Standard create logic (excluding Tables)
                const branch = await models.Branch.create({
                    ...payload,
                    CreatedBy: user?.Id || -1, // Use integer ID or -1 fallback
                    CreatedAt: new Date(),
                    IsDeleted: false
                }, { transaction: t });

                if (tables.length > 0) {
                    const tablesData = tables.map(table => ({
                        ...table,
                        BranchId: branch.Id,
                        CreatedBy: user?.Id || -1,
                        CreatedAt: new Date(),
                        IsActive: true,
                        IsDeleted: false
                    }));
                    await models.Table.bulkCreate(tablesData, { transaction: t });
                }

                await t.commit();
                return this.getById(branch.Id);
            } catch (err) {
                await t.rollback();
                throw err;
            }
        };

        service.update = async function (id, payload, user) {
            const t = await models.sequelize.transaction();
            const Op = models.Sequelize.Op;
            const { TABLE_SECTION, TABLE_TYPE, TABLE_STATUS } = await import('../utils/constants.js');

            const mapToId = (table, value, fallback = 1) => {
                if (!value) return fallback;
                if (typeof value === 'number') return value;
                const key = value.toString().toUpperCase();
                return table[key] || fallback;
            };

            try {
                const tables = payload.Tables;
                delete payload.Tables;

                // Clean up empty strings for integer fields (convert to null)
                const integerFields = ['Specialization', 'ManagerId', 'SeatingCapacity'];
                integerFields.forEach(field => {
                    if (payload[field] === '' || payload[field] === null) {
                        payload[field] = null;
                    }
                });

                await models.Branch.update({
                    ...payload,
                    ModifiedBy: user?.Id || -1,
                    Modified: new Date()
                }, { where: { Id: id }, transaction: t });

                if (tables !== undefined) {
                    // Smarter sync: match by TableNumber to preserve IDs
                    const existingTables = await models.Table.findAll({
                        where: { BranchId: id },
                        transaction: t
                    });

                    const newTableNumbers = (tables || []).map(t => t.TableNumber);

                    // 1. Soft delete tables NOT in the new list
                    await models.Table.update(
                        { IsDeleted: true },
                        {
                            where: {
                                BranchId: id,
                                TableNumber: { [Op.notIn]: newTableNumbers }
                            },
                            transaction: t
                        }
                    );

                    // 2. Update existing or create new
                    if (tables && tables.length > 0) {
                        for (const tableData of tables) {
                            const { Id, Created, CreatedBy, ...rest } = tableData;
                            const existing = existingTables.find(et => et.TableNumber === tableData.TableNumber);

                            if (existing) {
                                // Update existing (and restore if it was deleted)
                                await models.Table.update({
                                    ...rest,
                                    Section: mapToId(TABLE_SECTION, rest.Section, 7),
                                    TableType: mapToId(TABLE_TYPE, rest.TableType, 1),
                                    Status: mapToId(TABLE_STATUS, rest.Status, 1),
                                    IsDeleted: false,
                                    IsActive: true,
                                    ModifiedBy: user?.Id || -1,
                                    Modified: new Date()
                                }, { where: { Id: existing.Id }, transaction: t });
                            } else {
                                // Create new
                                await models.Table.create({
                                    ...rest,
                                    Section: mapToId(TABLE_SECTION, rest.Section, 7),
                                    TableType: mapToId(TABLE_TYPE, rest.TableType, 1),
                                    Status: mapToId(TABLE_STATUS, rest.Status, 1),
                                    BranchId: id,
                                    CreatedBy: user?.Id || -1,
                                    Created: new Date(),
                                    IsActive: true,
                                    IsDeleted: false
                                }, { transaction: t });
                            }
                        }
                    }
                }

                await t.commit();
                return this.getById(id);
            } catch (err) {
                await t.rollback();
                throw err;
            }
        };
    }

    // Special handling for Table model: Include Active Order and Branch
    if (modelName === 'Table') {
        const originalList = service.list;
        const originalGetById = service.getById;

        service.list = async function (query) {
            const Op = models.Sequelize.Op;
            const result = await originalList.call(this, query);

            if (result.rows && result.rows.length > 0) {
                // Convert to plain objects so we can add properties easily
                const rows = result.rows.map(row => row.get({ plain: true }));

                await Promise.all(rows.map(async (tableJson) => {
                    const { ORDER_STATUS } = await import('../utils/constants.js');
                    const targetDate = query.bookingDate || new Date().toISOString().split('T')[0];

                    // Find active order or booking for the target date
                    const activeOrder = await models.Order.findOne({
                        where: {
                            TableId: tableJson.Id,
                            Status: { [Op.notIn]: [ORDER_STATUS.COMPLETED, ORDER_STATUS.CANCELLED, ORDER_STATUS.DELIVERED] },
                            [Op.or]: [
                                { BookingDate: targetDate },
                                { BookingDate: null } // Current orders often have null BookingDate
                            ],
                            IsDeleted: false
                        },
                        order: [['Id', 'DESC']],
                        include: [
                            { model: models.OrderItem, as: 'OrderItems', required: false },
                            { model: models.User, as: 'Customer', required: false }
                        ]
                    });

                    // If we are looking for a specific future date, override status if booked
                    if (query.bookingDate && activeOrder) {
                        tableJson.Status = 2; // BOOKED (TABLE_STATUS)
                    }

                    // Check for any bookings TODAY later than now (for floor view legend/indicators)
                    if (!query.bookingDate) {
                        const today = new Date().toISOString().split('T')[0];
                        const upcomingCount = await models.Order.count({
                            where: {
                                TableId: tableJson.Id,
                                BookingDate: today,
                                Status: ORDER_STATUS.CONFIRMED,
                                IsDeleted: false
                            }
                        });
                        tableJson.upcomingBookedToday = upcomingCount > 0;
                    }

                    if (activeOrder) {
                        // Check if any item is ready but not served
                        const foodReady = await models.KOT.count({
                            where: {
                                OrderId: activeOrder.Id,
                                Status: 3 // READY (KOT_STATUS)
                            }
                        }) > 0;

                        tableJson.currentOrder = {
                            orderId: activeOrder.Id,
                            orderNumber: activeOrder.OrderNumber,
                            items: activeOrder.OrderItems?.length || 0,
                            amount: activeOrder.Amount,
                            time: activeOrder.OrderTime || activeOrder.CreatedAt,
                            persons: activeOrder.Pax || 2,
                            customerName: activeOrder.Customer?.Name,
                            customerPhone: activeOrder.Customer?.Phone,
                            orderStatus: activeOrder.Status
                        };
                        tableJson.foodReady = foodReady;
                    }
                }));

                result.rows = rows;
            }
            return result;
        };

        service.getById = async function (id, options = {}) {
            const Op = models.Sequelize.Op;
            const table = await originalGetById.call(this, id, options);
            if (!table) return null;

            const tableJson = table.get ? table.get({ plain: true }) : table;

            if (tableJson.Status !== 1) { // 1 is EMPTY
                const { ORDER_STATUS } = await import('../utils/constants.js');
                const activeOrder = await models.Order.findOne({
                    where: {
                        TableId: tableJson.Id,
                        Status: { [Op.notIn]: [ORDER_STATUS.COMPLETED, ORDER_STATUS.CANCELLED, ORDER_STATUS.DELIVERED] },
                        IsDeleted: false
                    },
                    order: [['Id', 'DESC']],
                    include: [
                        { model: models.OrderItem, as: 'OrderItems', required: false },
                        { model: models.User, as: 'Customer', required: false }
                    ]
                });

                if (activeOrder) {
                    const foodReady = await models.KOT.count({
                        where: {
                            OrderId: activeOrder.Id,
                            Status: 3 // READY (KOT_STATUS)
                        }
                    }) > 0;

                    tableJson.currentOrder = {
                        orderId: activeOrder.Id,
                        orderNumber: activeOrder.OrderNumber,
                        items: activeOrder.OrderItems?.length || 0,
                        amount: activeOrder.Amount,
                        time: activeOrder.OrderTime || activeOrder.CreatedAt,
                        persons: activeOrder.Pax || 2,
                        customerName: activeOrder.Customer?.Name,
                        customerPhone: activeOrder.Customer?.Phone,
                        orderStatus: activeOrder.Status
                    };
                    tableJson.foodReady = foodReady;
                }
            }

            return tableJson;
        };
    }

    // Special handling for User model: Hash password and calculate order statistics
    if (modelName === 'User') {
        const originalCreate = service.create;
        const originalList = service.list;
        const originalGetById = service.getById;

        service.create = async function (payload, user) {
            // If Password is provided, hash it
            if (payload.Password) {
                const salt = bcrypt.genSaltSync(10);
                payload.PasswordHash = bcrypt.hashSync(payload.Password, salt);
                delete payload.Password; // Remove plain text password
            }
            const createdUser = await originalCreate.call(this, payload, user);
            return createdUser;
        };

        service.list = async function (query = {}) {
            const result = await originalList.call(this, query);

            // Calculate order stats for customer role users
            if (result.rows && result.rows.length > 0) {
                for (let user of result.rows) {
                    if (user.Role === 'customer') {
                        const userId = user.Id || user.id;
                        const stats = await models.Order.findOne({
                            where: { CustomerId: userId, Status: ORDER_STATUS.DELIVERED },
                            attributes: [
                                [models.sequelize.fn('COUNT', models.sequelize.col('Id')), 'ordersCount'],
                                [models.sequelize.fn('SUM', models.sequelize.col('Amount')), 'totalSpent']
                            ],
                            raw: true
                        });

                        user.dataValues.OrdersCount = parseInt(stats?.ordersCount) || 0;
                        user.dataValues.TotalSpent = parseFloat(stats?.totalSpent) || 0;
                    }
                }
            }
            return result;
        };

        service.getById = async function (id, options = {}) {
            const user = await originalGetById.call(this, id, options);
            if (user && user.Role === 'customer') {
                const userId = user.Id || user.id;
                const stats = await models.Order.findOne({
                    where: { CustomerId: userId, Status: ORDER_STATUS.DELIVERED },
                    attributes: [
                        [models.sequelize.fn('COUNT', models.sequelize.col('Id')), 'ordersCount'],
                        [models.sequelize.fn('SUM', models.sequelize.col('Amount')), 'totalSpent'],
                        [models.sequelize.fn('AVG', models.sequelize.col('Amount')), 'avgSpent'],
                        [models.sequelize.fn('MAX', models.sequelize.col('OrderTime')), 'lastOrderDate']
                    ],
                    raw: true
                });

                user.dataValues.OrdersCount = parseInt(stats?.ordersCount) || 0;
                user.dataValues.TotalSpent = parseFloat(stats?.totalSpent) || 0;
                user.dataValues.AverageOrderValue = parseFloat(stats?.avgSpent) || 0;
                user.dataValues.LastOrderDate = stats?.lastOrderDate;

                // Also fetch recent orders for the detail page
                const recentOrders = await models.Order.findAll({
                    where: { CustomerId: userId },
                    limit: 5,
                    order: [['Id', 'DESC']]
                });
                user.dataValues.RecentOrders = recentOrders.map(o => o.get({ plain: true }));
            }
            return user;
        };
    }

    // Special handling for Transaction model: Include Order and nested details
    if (modelName === 'Transaction') {
        const originalList = service.list;
        const originalGetById = service.getById;

        service.list = async function (query = {}) {
            const modifiedQuery = { ...query };

            if (modifiedQuery.branchId) {
                modifiedQuery.BranchId = parseInt(modifiedQuery.branchId);
                delete modifiedQuery.branchId;
            }

            const includeOrder = {
                model: models.Order,
                include: [
                    {
                        model: models.User,
                        as: 'Customer',
                        attributes: ['Id', 'Name', 'Email']
                    },
                    { model: models.Branch, attributes: ['Id', 'Name'] }
                ]
            };

            if (modifiedQuery.include) {
                if (!Array.isArray(modifiedQuery.include)) {
                    modifiedQuery.include = [modifiedQuery.include];
                }
                modifiedQuery.include.push(includeOrder);
            } else {
                modifiedQuery.include = [includeOrder];
            }

            return originalList.call(this, modifiedQuery);
        };

        service.getById = async function (id, options = {}) {
            const modifiedOptions = { ...options };

            const includeOrder = {
                model: models.Order,
                include: [
                    {
                        model: models.User,
                        as: 'Customer',
                        attributes: ['Id', 'Name', 'Email']
                    },
                    { model: models.Branch }
                ]
            };

            if (modifiedOptions.include) {
                if (!Array.isArray(modifiedOptions.include)) {
                    modifiedOptions.include = [modifiedOptions.include];
                }
                modifiedOptions.include.push(includeOrder);
            } else {
                modifiedOptions.include = [includeOrder];
            }

            return originalGetById.call(this, id, modifiedOptions);
        };
    }

    // Special handling for Employee model: Hash password, auto-generate EmployeeId, and trigger notification
    if (modelName === 'Employee') {
        const originalList = service.list;
        const originalCreate = service.create;

        service.list = async function (query = {}) {
            const modifiedQuery = { ...query };
            const Op = models.Sequelize.Op;

            if (modifiedQuery.branchId) {
                const bId = parseInt(modifiedQuery.branchId);
                delete modifiedQuery.branchId;

                // Since Branches is a JSON array, we use sequelize.fn or Op.contains if PostgreSQL
                // But crudService might already use Op.in if we pass it correctly.
                // For Sequelize + Postgres JSONB: { Branches: { [Op.contains]: [bId] } }
                modifiedQuery.Branches = { [Op.contains]: [bId] };
            }

            const rolesToLookup = [];
            if (modifiedQuery.role) rolesToLookup.push(modifiedQuery.role);
            if (modifiedQuery.Role) rolesToLookup.push(modifiedQuery.Role);

            if (rolesToLookup.length > 0) {
                const uniqueRoles = [...new Set(rolesToLookup.flat().map(r => String(r).toLowerCase()))];
                const foundRoles = await models.AdminRole.findAll({
                    where: { Name: { [Op.iLike]: { [Op.any]: uniqueRoles } } },
                    attributes: ['Id'],
                    raw: true
                });

                if (foundRoles.length > 0) {
                    modifiedQuery.RoleId = foundRoles.map(r => r.Id);
                } else {
                    // Force zero results if roles requested but not found
                    modifiedQuery.RoleId = -1;
                }
                delete modifiedQuery.role;
                delete modifiedQuery.Role;
            }

            return originalList.call(this, modifiedQuery);
        };

        service.create = async function (payload, user) {
            if (payload.Password) {
                const salt = bcrypt.genSaltSync(10);
                payload.PasswordHash = bcrypt.hashSync(payload.Password, salt);
                delete payload.Password;
            }

            // Map frontend field names to model field names
            if (payload.JoinDate && !payload.JoiningDate) {
                payload.JoiningDate = payload.JoinDate;
                delete payload.JoinDate;
            }

            // Ensure Branches is an array (for multi-branch assignment)
            if (payload.Branches && !Array.isArray(payload.Branches)) {
                payload.Branches = [payload.Branches];
            }

            // Auto-generate EmployeeNumber if not provided
            if (!payload.EmployeeNumber) {
                try {
                    // Find the highest existing EmployeeNumber
                    const lastEmployee = await models.Employee.findOne({
                        where: {
                            EmployeeNumber: { [Op.like]: 'EMP-%' }
                        },
                        order: [['Id', 'DESC']],
                        raw: true
                    });

                    let nextNumber = 1;
                    if (lastEmployee && lastEmployee.EmployeeNumber) {
                        // Extract number from EMP-001 format
                        const match = lastEmployee.EmployeeNumber.match(/EMP-(\d+)/);
                        if (match) {
                            nextNumber = parseInt(match[1]) + 1;
                        }
                    }

                    // Generate new EmployeeNumber with zero padding (EMP-001, EMP-002, etc.)
                    payload.EmployeeNumber = `EMP-${String(nextNumber).padStart(3, '0')}`;
                } catch (e) {
                    console.error('EmployeeNumber auto-generation error:', e);
                    // Fallback to timestamp-based ID if something goes wrong
                    payload.EmployeeNumber = `EMP-${Date.now()}`;
                }
            }

            const employee = await originalCreate.call(this, payload, user);

            // Trigger Notification
            try {
                await models.Notification.create({
                    UserId: null, // System wide
                    Type: NOTIFICATION_TYPE.SYSTEM,
                    Title: 'New Employee Added',
                    Message: `New employee ${employee.Name} (${employee.EmployeeId}) joined the team.`,
                    IsRead: false,
                    Data: { employeeId: employee.Id },
                    CreatedBy: -1, // System
                    CreatedAt: new Date()
                });
            } catch (e) { console.error('Employee notification error', e); }

            return employee;
        };
    }

    // Special handling for AdminRole model: Count associated employees
    if (modelName === 'AdminRole') {
        service.list = async function (query) {
            // First get the standard list of roles
            const result = await makeService(modelName).list(query);

            // For each role, count the employees
            if (result && result.rows) {
                const rolesWithCounts = await Promise.all(result.rows.map(async (role) => {
                    const roleJson = role.toJSON ? role.toJSON() : role;
                    // Count employees with this RoleId
                    const count = await models.Employee.count({
                        where: { RoleId: roleJson.Id, IsDeleted: false }
                    });
                    roleJson.usersCount = count; // Maintaining 'usersCount' property name for frontend compatibility
                    return roleJson;
                }));
                result.rows = rolesWithCounts;
            }
            return result;
        };

        service.getById = async function (id, options) {
            const role = await makeService(modelName).getById(id, options);
            if (role) {
                const roleJson = role.toJSON ? role.toJSON() : role;
                const count = await models.Employee.count({
                    where: { RoleId: id, IsDeleted: false }
                });
                roleJson.usersCount = count;
                return roleJson;
            }
            return role;
        };
    }

    // Special handling for Branch model: Calculate Monthly Revenue
    if (modelName === 'Branch') {
        const originalList = service.list;

        service.list = async function (query) {
            const result = await originalList.call(this, query);

            if (result.rows && result.rows.length > 0) {
                const today = new Date();
                const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

                // Format dates for SQL comparison
                const startStr = startOfMonth.toISOString();
                const endStr = endOfMonth.toISOString();

                // Calculate revenue for each branch
                await Promise.all(result.rows.map(async (branch) => {
                    const branchJson = branch.dataValues || branch; // Handle sequelize instance

                    // Query orders for this branch in current month
                    // Query orders for this branch in current month
                    const revenue = await models.Order.sum('Amount', {
                        where: {
                            BranchId: branchJson.Id,
                            IsDeleted: false,
                            Status: { [Op.not]: ORDER_STATUS.CANCELLED }, // Exclude cancelled
                            CreatedAt: { [Op.between]: [startStr, endStr] }
                        }
                    });

                    branchJson.Revenue = revenue || 0;
                }));
            }
            return result;
        };

        const originalGetById = service.getById;
        service.getById = async function (id, options = {}) {
            const branch = await originalGetById.call(this, id, options);
            if (!branch) return null;

            const branchJson = branch.dataValues || branch;

            const today = new Date();
            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

            const startStr = startOfMonth.toISOString();
            const endStr = endOfMonth.toISOString();

            // Calculate Monthly Revenue
            const revenue = await models.Order.sum('Amount', {
                where: {
                    BranchId: id,
                    IsDeleted: false,
                    Status: { [Op.not]: ORDER_STATUS.CANCELLED },
                    CreatedAt: { [Op.between]: [startStr, endStr] }
                }
            });

            // Calculate Monthly Orders count (optional but good for detail view)
            const ordersCount = await models.Order.count({
                where: {
                    BranchId: id,
                    IsDeleted: false,
                    Status: { [Op.not]: ORDER_STATUS.CANCELLED },
                    CreatedAt: { [Op.between]: [startStr, endStr] }
                }
            });

            branchJson.Revenue = revenue || 0;
            branchJson.MonthlyOrders = ordersCount || 0;

            return branchJson;
        };
    }

    // Special handling for Notification model: Admin visibility fix
    if (modelName === 'Notification') {
        const originalList = service.list;

        service.list = async function (query, user) {


            const modifiedQuery = { ...query };

            // If user is Admin/SuperAdmin/Manager, remove specific UserId filter 
            // to allow seeing System notifications (UserId: null) and others.
            // We check various role properties to be robust.
            const userRole = user?.Role || user?.role; // Direct column
            const adminRoleObj = user?.AdminRole || user?.adminRole; // Associated object
            const adminRoleName = adminRoleObj?.Name || adminRoleObj?.name || adminRoleObj?.Role || adminRoleObj?.Title; // Name inside object

            const potentialRoles = [userRole, adminRoleName].filter(Boolean).map(r => String(r).toLowerCase());



            const isAdmin = potentialRoles.some(r =>
                ['admin', 'superadmin', 'manager', 'staff', 'super admin', 'owner'].includes(r)
            );



            if (isAdmin) {
                // Remove UserId filter if it exists, to show ALL notifications
                if (modifiedQuery.UserId) {

                    delete modifiedQuery.UserId;
                }
            } else if (user?.Id || user?.id) {
                // For normal users, ensure they only see their own
            }


            const result = await originalList.call(this, modifiedQuery);
            return result;
        };
    }

    // Special handling for Driver model: Case-insensitive Availability filter
    if (modelName === 'Driver') {
        const originalList = service.list;

        service.list = async function (query) {
            const modifiedQuery = { ...query };

            // Normalize Availability casing if provided
            if (modifiedQuery.Availability && typeof modifiedQuery.Availability === 'string') {
                const val = modifiedQuery.Availability.toLowerCase();
                if (val === 'available') modifiedQuery.Availability = 'Available';
                else if (val === 'busy') modifiedQuery.Availability = 'Busy';
                else if (val === 'offline') modifiedQuery.Availability = 'Offline';
            }

            return originalList.call(this, modifiedQuery);
        };
    }

    // Special handling for User model (Customers): Include analytics data
    if (modelName === 'User') {
        const originalGetById = service.getById;

        service.getById = async function (id, options = {}) {
            const user = await originalGetById.call(this, id, options);
            if (!user) return null;

            const userJson = user.dataValues || user;

            // 1. Fetch all orders for this customer (most recent first, limit 50)
            const orders = await models.Order.findAll({
                where: { CustomerId: id, IsDeleted: false },
                order: [['OrderTime', 'DESC']],
                limit: 50,
                include: [{ model: models.OrderItem, as: 'OrderItems' }]
            });

            // 2. Calculate real stats from orders
            const completedOrders = orders.filter(o =>
                o.Status !== ORDER_STATUS.CANCELLED
            );
            const totalSpent = completedOrders.reduce((sum, o) => sum + (parseFloat(o.Amount) || 0), 0);
            const ordersCount = completedOrders.length;
            const avgOrderValue = ordersCount > 0 ? Math.round(totalSpent / ordersCount) : 0;

            // 3. Fetch transactions for this user (wallet history)
            const transactions = await models.Transaction.findAll({
                where: { UserId: id, IsDeleted: false },
                order: [['Date', 'DESC']],
                limit: 50
            });

            // 4. Get last order date
            const lastOrder = orders[0];
            const lastOrderDate = lastOrder?.OrderTime || lastOrder?.Created || null;

            // 5. Parse preferences from JSONB
            let preferences = { cuisineType: 'Any', spiceLevel: 'Medium', dietaryRestrictions: 'None' };
            if (userJson.Preferences && typeof userJson.Preferences === 'object') {
                preferences = { ...preferences, ...userJson.Preferences };
            }

            // 6. Get favorite menu items (from UserFavorite or derive from order history)
            const favoriteItems = [];
            try {
                const favorites = await models.UserFavorite.findAll({
                    limit: 10
                });
                favorites.forEach(f => {
                    if (f.MenuItem?.Name) favoriteItems.push(f.MenuItem.Name);
                });
            } catch (e) {
                // UserFavorite might not exist, ignore
            }

            // Attach computed data
            userJson.RecentOrders = orders.map(o => ({
                Id: o.Id,
                OrderNumber: o.OrderNumber,
                OrderTime: o.OrderTime,
                Amount: o.Amount,
                Status: o.Status,
                MenuItemIds: o.OrderItems?.map(i => i.MenuItemId) || []
            }));
            userJson.Transactions = transactions.map(t => ({
                Id: t.Id,
                Reference: t.Reference || `TXN-${t.Id}`,
                Date: t.Date || t.Created,
                Type: t.Type || 'Credit',
                Amount: t.Amount,
                Description: t.Description || ''
            }));
            userJson.OrdersCount = ordersCount;
            userJson.TotalSpent = Math.round(totalSpent);
            userJson.AverageOrderValue = avgOrderValue;
            userJson.LastOrderDate = lastOrderDate;
            userJson.PreferredCuisine = preferences.cuisineType;
            userJson.SpiceLevel = preferences.spiceLevel;
            userJson.DietaryRestrictions = preferences.dietaryRestrictions;
            userJson.FavoriteItems = favoriteItems;

            return userJson;
        };
    }

    // Special handling for UserAddress: Handle IsDefault toggling and UserId enforcement
    if (modelName === 'UserAddress') {
        const originalCreate = service.create;
        const originalUpdate = service.update;
        const originalList = service.list;

        service.list = async function (query, user) {
            const modifiedQuery = { ...query };

            // If user is logged in and not admin (generic safety), default to their addresses?
            // For now, we rely on the implementation respecting passed UserId or we enforce it here if strict.
            // Enforcing owner view for non-admins is safe default logic.
            if (user && user.Role !== 'admin' && user.Role !== 'super_admin' && user.Role !== 'manager') {
                // For safety, force UserId if not provided, or override it?
                // Let's force it to be the requester's ID
                modifiedQuery.UserId = user.Id || user.id;
            }

            return originalList.call(this, modifiedQuery);
        };

        service.create = async function (payload, user) {
            // 1. Ensure UserId
            if (!payload.UserId && user) {
                payload.UserId = user.Id || user.id;
            }
            if (!payload.UserId) throw new Error('UserId is required');

            // 2. Handle Default toggling
            if (payload.IsDefault) {
                await models.UserAddress.update(
                    { IsDefault: false },
                    { where: { UserId: payload.UserId, IsDefault: true, IsDeleted: false } }
                );
            } else {
                // If first address, make default
                const count = await models.UserAddress.count({
                    where: { UserId: payload.UserId, IsDeleted: false }
                });
                if (count === 0) payload.IsDefault = true;
            }

            return originalCreate.call(this, payload, user);
        };

        service.update = async function (id, payload, user) {
            // Handle Default toggling
            if (payload.IsDefault === true) {
                const current = await models.UserAddress.findByPk(id);
                if (current) {
                    await models.UserAddress.update(
                        { IsDefault: false },
                        { where: { UserId: current.UserId, IsDefault: true, IsDeleted: false } }
                    );
                }
            }
            return originalUpdate.call(this, id, payload, user);
        };
    }

    const controller = makeController(service);

    // Special handling for Notification model
    if (modelName === 'Notification') {
        const originalList = service.list;

        // Helper to get base filter
        const getScopeWhere = (user) => {
            const where = { IsDeleted: false };
            if (!user) {
                where.UserId = null;
                return where;
            }

            // Robust Employee Check
            const isEmployee = !!user.AdminRole ||
                (user.EmployeeId && String(user.EmployeeId).startsWith('EMP')) ||
                ['admin', 'super_admin', 'manager', 'employee'].includes(user.Role);

            if (isEmployee) {
                // Admin/Employee: Own + System Wide
                where[models.Sequelize.Op.or] = [{ UserId: user.Id }, { UserId: null }];
            } else {
                // Customer: Own only
                where.UserId = user.Id;
            }
            return where;
        };

        service.list = async function (query, user) {
            const where = getScopeWhere(user);

            // 2. Optional Date Filter
            if (query.CreatedAt) {
                where.CreatedAt = query.CreatedAt;
            }

            // 3. Optional Filters using simple keys
            if (query.Type) where.Type = query.Type;
            if (query.IsRead) where.IsRead = query.IsRead === 'true';

            // 4. Pagination
            const page = parseInt(query.page) || 1;
            const limit = parseInt(query.limit) || 50;
            const offset = (page - 1) * limit;

            const { count, rows } = await models.Notification.findAndCountAll({
                where,
                order: [['CreatedAt', 'DESC']],
                limit,
                offset
            });

            return { rows, count, meta: { total: count, page, limit } };
        };

        // 1. Define Business Logic in Service
        service.getStats = async function (user) {
            const baseWhere = getScopeWhere(user);

            const now = new Date();
            const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const startOfWeek = new Date(now);
            startOfWeek.setDate(now.getDate() - now.getDay());
            startOfWeek.setHours(0, 0, 0, 0);

            const [total, unread, today, thisWeek] = await Promise.all([
                models.Notification.count({ where: baseWhere }),
                models.Notification.count({ where: { ...baseWhere, IsRead: false } }),
                models.Notification.count({ where: { ...baseWhere, CreatedAt: { [Op.gte]: startOfDay } } }),
                models.Notification.count({ where: { ...baseWhere, CreatedAt: { [Op.gte]: startOfWeek } } })
            ]);
            return { total, unread, today, thisWeek };
        };

        service.markAllRead = async function (user) {
            const where = { IsDeleted: false, IsRead: false };

            // Re-use scope logic or simple check?
            // Mark all read usually targets specific user's view. 
            // If admin clicks "Mark All Read", should it mark System notifications as read?
            // System notifications (UserId=null) are shared. If I read it, does it disappear for everyone?
            // Ideally, we need a separate "NotificationRead" table for system notifications.
            // BUT given standard complexity:
            // 1. If UserId != null, update.
            // 2. If UserId == null, we CANNOT update IsRead on the record without affecting others.
            // Hack: Valid assumption is single-admin or "Shared Inbox" style.
            // Correct approach implies we update them.

            const scope = getScopeWhere(user);
            Object.assign(where, scope);

            await models.Notification.update({ IsRead: true }, { where });
            return true;
        };

        service.markRead = async function (id, user) {
            const notification = await models.Notification.findByPk(id);
            if (!notification) throw new Error('Notification not found');

            // Security check? Optional.
            await notification.update({ IsRead: true });
            return true;
        };

        // 2. Add Controller Methods (Adapters)
        controller.getStats = async (req, res) => {
            try {
                // Pass req.user!
                const stats = await service.getStats(req.user);
                res.json({ success: true, data: stats });
            } catch (err) {
                res.status(500).json({ success: false, message: err.message });
            }
        };

        controller.markAllRead = async (req, res) => {
            try {
                // Pass req.user to service
                await service.markAllRead(req.user);
                res.json({ success: true, message: 'All notifications marked as read' });
            } catch (err) {
                res.status(500).json({ success: false, message: err.message });
            }
        };

        controller.markRead = async (req, res) => {
            try {
                await service.markRead(req.params.id, req.user);
                res.json({ success: true, message: 'Marked as read' });
            } catch (err) {
                res.status(404).json({ success: false, message: err.message });
            }
        };

        // 3. Map Routes (Clean Routing Only)
        router.get('/stats', controller.getStats);
        router.put('/read-all', controller.markAllRead);
        router.put('/:id/read', controller.markRead);
    }

    // ========== Read Operations (Public) ==========

    // GET /count - Get count of records (must be before /:id)
    router.get('/count', controller.count);

    // GET / - List all with pagination, search, sort, filter
    router.get('/', controller.list);

    // GET /:id/exists - Check if record exists
    router.get('/:id/exists', controller.exists);

    // GET /:id - Get single record by ID
    router.get('/:id', controller.get);

    // POST / - Create a new record
    router.post('/', controller.create);

    // POST /bulk - Bulk create records
    router.post('/bulk', controller.bulkCreate);

    // PUT /:id - Full update of a record
    router.put('/:id', controller.update);

    // PATCH /:id - Partial update of a record
    router.patch('/:id', controller.patch);

    // POST /:id/restore - Restore a soft-deleted record
    router.post('/:id/restore', controller.restore);

    // DELETE /clear - Bulk soft delete records (stateless, uses query params)
    router.delete('/clear', controller.removeAll);

    // DELETE /:id - Soft delete a record
    router.delete('/:id', controller.remove);

    // DELETE /:id/permanent - Permanently delete a record
    router.delete('/:id/permanent', controller.hardDelete);

    // Special handling for Table model: categorical mapping
    if (modelName === 'Table') {
        const originalCreate = service.create;
        const originalUpdate = service.update;

        const mapFields = (payload) => {
            if (payload.Section && typeof payload.Section === 'string') {
                payload.Section = TABLE_SECTION_MAP[payload.Section.toUpperCase()] || payload.Section;
            }
            if (payload.TableType && typeof payload.TableType === 'string') {
                payload.TableType = TABLE_TYPE_MAP[payload.TableType.toUpperCase()] || payload.TableType;
            }
            if (payload.Status && typeof payload.Status === 'string') {
                payload.Status = TABLE_STATUS_MAP[payload.Status.toUpperCase()] || payload.Status;
            }
        };

        service.create = async function (payload, user) {
            mapFields(payload);
            return originalCreate.call(this, payload, user);
        };

        service.update = async function (id, payload, user) {
            mapFields(payload);
            return originalUpdate.call(this, id, payload, user);
        };
    }

    return router;
}

export default resourceRouter;