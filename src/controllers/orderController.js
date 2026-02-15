import models from '../models/index.js';
import { ORDER_STATUS, ORDER_TYPE, ORDER_TYPE_MAP, NOTIFICATION_TYPE } from '../utils/constants.js';

const Op = models.Sequelize.Op;
/**
 * Step 1: Create a Draft Order
 */
export const createDraft = async (req, res, next) => {
    try {
        const { CustomerId, Type, TableNumber, BranchId } = req.body;

        if (!Type) {
            return res.status(400).json({ success: false, message: 'Type is required' });
        }

        // Generate Order Number safely
        const result = await models.sequelize.query('SELECT nextval(\'"Cb_Order_Number_Seq"\') as val', {
            type: models.sequelize.QueryTypes.SELECT
        });
        const seq = result[0].val;
        const orderNumber = `ORD-${String(seq)}`;

        const order = await models.Order.create({
            OrderNumber: orderNumber,
            CustomerId: CustomerId || null,
            // Use Type mapping if available, or fallback to integer
            Type: typeof Type === 'number' ? Type : (ORDER_TYPE_MAP[String(Type).toLowerCase()] || ORDER_TYPE[String(Type).toUpperCase()] || 1),
            TableNumber: TableNumber || null,
            BranchId: BranchId || null,
            Subtotal: 0,
            Tax: 0,
            Discount: 0,
            Amount: 0,
            Status: ORDER_STATUS.PENDING, // Use PENDING for new drafts
            CreatedAt: new Date(),
            CreatedBy: req.user?.Id || 1,
            ActivityLogs: [{
                Status: 'DraftCreated',
                UpdatedBy: req.user?.Id || 1,
                DateTime: new Date().toISOString()
            }]
        });

        // Trigger Order Notification
        try {
            await models.Notification.create({
                UserId: null,
                Type: NOTIFICATION_TYPE.ORDER, // 'order' category
                Title: `New ${Type} Order`,
                Message: `Order ${orderNumber} created`,
                IsRead: false,
                CreatedAt: new Date()
            });
        } catch (e) { console.error('Order notification error:', e); }

        return res.status(201).json({
            success: true,
            message: 'Draft order created',
            data: order
        });
    } catch (err) {
        console.error('Create Draft error:', err);
        next(err);
    }
};

/**
 * Step 2: Add/Update Items to Order
 */
export const addItems = async (req, res, next) => {
    const t = await models.sequelize.transaction();
    try {
        const { id } = req.params;
        const { items } = req.body; // Array of { MenuItemId, Quantity, VariantId, AddonIds: [], SpecialInstructions }

        const order = await models.Order.findByPk(id, { transaction: t });
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        // Clear existing items for this draft (or we could update, but clear/replace is simpler for draft wizard)
        await models.OrderItem.destroy({ where: { OrderId: id }, transaction: t });

        for (const item of items) {
            const menuItem = await models.MenuItem.findByPk(item.MenuItemId, { transaction: t });
            let unitPrice = Number(menuItem.Price);
            let variantName = null;

            if (item.VariantId) {
                const variant = await models.MenuItemVariant.findByPk(item.VariantId, { transaction: t });
                if (variant) {
                    unitPrice = Number(variant.Price);
                    variantName = variant.Name;
                }
            }

            let addonsTotal = 0;
            let addonsData = [];
            if (item.AddonIds && item.AddonIds.length > 0) {
                const addons = await models.MenuItemAddon.findAll({
                    where: { Id: { [Op.in]: item.AddonIds } },
                    transaction: t
                });
                addons.forEach(a => {
                    addonsTotal += Number(a.Price);
                    addonsData.push({ Id: a.Id, Name: a.Name, Price: a.Price });
                });
            }

            const qty = Number(item.Quantity) || 1;
            const totalPrice = (unitPrice + addonsTotal) * qty;

            await models.OrderItem.create({
                OrderId: id,
                MenuItemId: item.MenuItemId,
                Name: menuItem.Name,
                Quantity: qty,
                UnitPrice: unitPrice,
                TotalPrice: totalPrice,
                VariantName: variantName,
                Addons: addonsData,
                SpecialInstructions: item.SpecialInstructions || null,
                CreatedBy: req.user?.Id || 1,
                CreatedAt: new Date()
            }, { transaction: t });
        }

        // Update Order total
        const allItems = await models.OrderItem.findAll({ where: { OrderId: id }, transaction: t });
        const subtotal = allItems.reduce((sum, i) => sum + Number(i.TotalPrice), 0);

        await order.update({
            Subtotal: subtotal,
            Amount: subtotal + Number(order.Tax || 0) - Number(order.Discount || 0)
        }, { transaction: t });

        await t.commit();
        return res.status(200).json({ success: true, message: 'Items updated', data: order });
    } catch (err) {
        await t.rollback();
        console.error('Add Items error:', err);
        next(err);
    }
};

/**
 * Step 3: Create KOT from items (Incremental for Dine-in, Auto for others)
 */
export const internalCreateKOT = async (orderId, items, SpecialNotes, user, transaction) => {
    const t = transaction;
    const order = await models.Order.findByPk(orderId, { transaction: t });
    if (!order) throw new Error('Order not found');

    // Calculate KOT Number for this order
    const kotCount = await models.KOT.count({ where: { OrderId: orderId }, transaction: t });
    const kotNumber = kotCount + 1;

    // Create KOT record
    const kot = await models.KOT.create({
        OrderId: orderId,
        OrderType: order.Type,
        TableNumber: order.TableNumber,
        KOTNumber: String(kotNumber),
        Status: 1, // KOT_STATUS.NEW
        SpecialNotes: SpecialNotes || null,
        PlacedAt: new Date(),
        CreatedBy: user?.Id || 1,
        CreatedAt: new Date()
    }, { transaction: t });

    const ORDER_STATUS_PREPARING = 3; // MATCHES utils/constants.js

    // Handle items
    if (items && items.length > 0) {
        // Option A: Create new OrderItems for this KOT (Incremental flow)
        for (const item of items) {
            const menuItem = await models.MenuItem.findByPk(item.MenuItemId, { transaction: t });
            let unitPrice = Number(menuItem?.Price || 0);
            let variantName = null;

            if (item.VariantId) {
                const variant = await models.MenuItemVariant.findByPk(item.VariantId, { transaction: t });
                if (variant) {
                    unitPrice = Number(variant.Price);
                    variantName = variant.Name;
                }
            }

            let addonsTotal = 0;
            let addonsData = [];
            if (item.AddonIds && item.AddonIds.length > 0) {
                const addons = await models.MenuItemAddon.findAll({
                    where: { Id: { [Op.in]: item.AddonIds } },
                    transaction: t
                });
                addons.forEach(a => {
                    addonsTotal += Number(a.Price);
                    addonsData.push({ Id: a.Id, Name: a.Name, Price: a.Price });
                });
            }

            const qty = Number(item.Quantity) || 1;
            const totalPrice = (unitPrice + addonsTotal) * qty;

            // Check if there is an existing pending item to link/update
            // This prevents duplicates if the item was previously saved as Draft
            const whereClause = {
                OrderId: orderId,
                MenuItemId: item.MenuItemId,
                KOTId: null
            };
            // Only strictly match variant if provided, otherwise standard items match by MenuItemId
            if (item.VariantId) {
                whereClause.VariantId = item.VariantId;
            }

            const existingItem = await models.OrderItem.findOne({
                where: whereClause,
                transaction: t
            });

            if (existingItem) {
                // Update existing pending item
                await existingItem.update({
                    KOTId: kot.Id,
                    Quantity: qty,
                    Status: ORDER_STATUS_PREPARING,
                    SpecialInstructions: item.SpecialInstructions || existingItem.SpecialInstructions,
                    // Update price fields in case quantity/addons changed
                    TotalPrice: totalPrice,
                    Addons: addonsData
                }, { transaction: t });
            } else {
                // Create new item
                await models.OrderItem.create({
                    OrderId: orderId,
                    KOTId: kot.Id,
                    MenuItemId: item.MenuItemId,
                    Name: menuItem?.Name || 'Unknown Item',
                    Quantity: qty,
                    UnitPrice: unitPrice,
                    TotalPrice: totalPrice,
                    VariantName: variantName,
                    Addons: addonsData,
                    SpecialInstructions: item.SpecialInstructions || null,
                    Status: ORDER_STATUS_PREPARING,
                    CreatedBy: user?.Id || 1,
                    CreatedAt: new Date()
                }, { transaction: t });
            }
        }
    } else {
        // Option B: Link existing OrderItems that don't have a KOT yet (Auto flow)
        await models.OrderItem.update(
            { KOTId: kot.Id, Status: ORDER_STATUS.PENDING },
            { where: { OrderId: orderId, KOTId: null }, transaction: t }
        );
    }

    // Update Order subtotal
    const allItems = await models.OrderItem.findAll({ where: { OrderId: orderId }, transaction: t });
    const subtotal = allItems.reduce((sum, i) => sum + Number(i.TotalPrice), 0);

    await order.update({
        Subtotal: subtotal,
        Amount: subtotal + Number(order.Tax || 0) - Number(order.Discount || 0),
        Status: ORDER_STATUS_PREPARING
    }, { transaction: t });

    // If table is assigned, update table status to 'running'
    if (order.TableId) {
        await models.Table.update({ Status: 5 }, { // TABLE_STATUS.RUNNING
            where: { Id: order.TableId },
            transaction: t
        });
    }

    return { kot, order };
};

export const createKOT = async (req, res, next) => {
    const t = await models.sequelize.transaction();
    try {
        const { id } = req.params; // OrderId
        const { items, SpecialNotes } = req.body;

        const result = await internalCreateKOT(id, items, SpecialNotes, req.user, t);

        await t.commit();
        return res.status(201).json({
            success: true,
            message: `KOT #${result.kot.KOTNumber} created successfully`,
            data: result
        });
    } catch (err) {
        await t.rollback();
        console.error('Create KOT error:', err);
        next(err);
    }
};

// Mobile App: dedicated Place Order flow (User -> Customer -> Order + Items)
export const placeOrder = async (req, res, next) => {
    const t = await models.sequelize.transaction();
    try {
        // Ensure user is authenticated
        if (!req.user) {
            await t.rollback();
            return res.status(401).json({ success: false, message: 'Unauthorized: User not logged in' });
        }

        // Access ID correctly (Model uses PascalCase 'Id')


        const userId = req.user.Id || req.user.id || (req.user.dataValues && req.user.dataValues.Id);



        if (!userId) {
            await t.rollback();
            throw new Error('User ID not found in token/session (Value is undefined)');
        }

        // Extract items (handle both PascalCase and camelCase) and standard order fields
        // Frontend sends 'Items', so we must check that first
        const rawItems = req.body.Items || req.body.items || [];
        // Remove Items from the rest of the body to prevent insertion errors in Order table
        const { Items, items, ...orderData } = req.body;

        // 1. Validate CouponId and PromotionId
        let validCouponId = null;
        if (orderData.CouponId) {
            const couponExists = await models.Coupon.findByPk(orderData.CouponId, { transaction: t });
            if (couponExists) {
                validCouponId = orderData.CouponId;
            } else {
                console.warn(`PlaceOrder: Invalid CouponId ${orderData.CouponId} ignored.`);
            }
        }

        let validPromotionId = null;
        if (orderData.PromotionId) {
            const promoExists = await models.Promotion.findByPk(orderData.PromotionId, { transaction: t });
            if (promoExists) {
                validPromotionId = orderData.PromotionId;
            } else {
                console.warn(`PlaceOrder: Invalid PromotionId ${orderData.PromotionId} ignored.`);
            }
        }

        // Initialize Activity Logs
        const userEmail = req.user.Email || req.user.email || 'System';
        const userName = req.user.Name || req.user.name || 'User';

        const initialActivityLog = {
            Status: 'OrderPlaced',
            DateTime: new Date(),
            UpdatedBy: req.user?.Id || 1
        };

        // Extract MenuItem IDs for denormalized field
        const menuItemIds = (rawItems || []).map(i => i.MenuItemId || i.menu_item_id).filter(id => id);

        // 2. Prepare Order Payload - CustomerId now directly references Users table
        const finalOrderData = {
            ...orderData,
            CustomerId: userId,
            CouponId: validCouponId,
            PromotionId: validPromotionId,
            CreatedBy: userId,
            CreatedAt: new Date(),
            OrderTime: new Date(),
            Type: orderData.Type || 1,
            Status: orderData.OrderStatus || orderData.Status || ORDER_STATUS.PENDING,
            PaymentStatus: orderData.PaymentStatus || 1,
            ActivityLogs: [initialActivityLog],
            MenuItemIds: menuItemIds
        };

        // 3. Create Order
        const order = await models.Order.create(finalOrderData, { transaction: t });

        // 4. Create Order Items
        let orderItemsFormatted = [];
        if (rawItems && Array.isArray(rawItems) && rawItems.length > 0) {
            orderItemsFormatted = rawItems.map(item => ({
                OrderId: order.Id,
                MenuItemId: item.MenuItemId || item.menu_item_id, // Safety check for cases
                Name: item.Name || item.name || 'Item',
                Quantity: item.Quantity || item.quantity,
                UnitPrice: item.UnitPrice || item.price,
                TotalPrice: item.TotalPrice || ((item.UnitPrice || item.price) * (item.Quantity || item.quantity)),
                VariantName: item.VariantName || item.variant?.name || null,
                Addons: typeof item.Addons === 'string' ? JSON.parse(item.Addons) : (item.Addons || item.addons || null),
                SpecialInstructions: item.SpecialInstructions || item.special_instructions || null,
                CreatedBy: userId,
                CreatedAt: new Date()
            }));
            await models.OrderItem.bulkCreate(orderItemsFormatted, { transaction: t });
        } else {
            console.warn('WARNING: No items found in payload to create OrderItems');
        }

        await t.commit();

        // Trigger Notifications (Async)
        try {
            // 1. Notify Admin/System (UserId: null)
            await models.Notification.create({
                UserId: null,
                Type: NOTIFICATION_TYPE.ORDER,
                Title: `New ${finalOrderData.Type} Order`,
                Message: `Order #${order.OrderNumber} received from ${userName}.`,
                IsRead: false,
                CreatedAt: new Date()
            });

            // 2. Notify Customer (UserId: userId)
            await models.Notification.create({
                UserId: userId,
                Type: NOTIFICATION_TYPE.ORDER,
                Title: 'Order Placed Successfully',
                Message: `We have received your order #${order.OrderNumber}. We will start preparing it soon!`,
                IsRead: false,
                CreatedAt: new Date()
            });
        } catch (e) {
            console.error('PlaceOrder Notification Error:', e);
        }
        const completeOrder = await models.Order.findByPk(order.Id, {
            include: [
                { model: models.User, as: 'Customer' }, // CustomerId now references Users table
                {
                    model: models.OrderItem,
                    as: 'OrderItems',
                    include: [
                        {
                            model: models.MenuItem,
                            as: 'MenuItem',
                            include: [{ model: models.Category, as: 'MenuCategory' }]
                        }
                    ]
                },
                { model: models.Branch, as: 'Branch' }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: completeOrder ? completeOrder.toJSON() : {
                Id: order.Id,
                ...order.toJSON(),
                OrderItems: orderItemsFormatted
            }
        });

    } catch (err) {
        await t.rollback();
        console.error('Place Order Error:', err);
        next(err);
    }
};

/**
 * Fetch Orders for Logged-in User (My Bookings)
 * Logic: CustomerId directly references Users table
 */
export const getMyOrders = async (req, res, next) => {
    try {
        // Ensure user is authenticated
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Unauthorized: User not logged in' });
        }

        // Robustly get User ID (handle Sequelize instance or plain object)
        const userId = req.user.Id || req.user.id || (req.user.dataValues && req.user.dataValues.Id);

        if (!userId) {
            console.error('GetMyOrders: User ID is missing from req.user', req.user);
            return res.status(401).json({ success: false, message: 'Unauthorized: User ID context missing' });
        }

        // Pagination Logic
        const page = parseInt(req.query.page, 10) > 0 ? parseInt(req.query.page, 10) : 1;
        const limit = parseInt(req.query.limit, 10) > 0 ? parseInt(req.query.limit, 10) : 10;
        const offset = (page - 1) * limit;

        // 1. Count Total Orders (Simple & Robust)
        const count = await models.Order.count({
            where: { CustomerId: userId, IsDeleted: false }
        });

        // 2. Fetch Orders for the current page
        const rows = await models.Order.findAll({
            where: { CustomerId: userId, IsDeleted: false },
            include: [
                {
                    model: models.OrderItem,
                    as: 'OrderItems',
                    required: false,
                    include: [{ 
                        model: models.MenuItem, 
                        as: 'MenuItem',
                        required: false 
                    }]
                },
                { model: models.Branch, as: 'Branch', required: false },
                { model: models.User, as: 'Customer', required: false }
            ],
            order: [['CreatedAt', 'DESC']],
            limit: limit,
            offset: offset
        });

        return res.json({
            success: true,
            data: {
                rows: rows,
                meta: {
                    total: count,
                    page: page,
                    limit: limit,
                    totalPages: Math.ceil(count / limit)
                }
            }
        });
    } catch (err) {
        console.error('Get My Orders Error:', err);
        next(err);
    }
};
