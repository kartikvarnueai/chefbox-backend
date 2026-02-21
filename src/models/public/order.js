export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Order_Id'
        },
        OrderNumber: {
            type: DataTypes.STRING(255),
            allowNull: false,
            defaultValue: sequelize.literal("('ORD-' || nextval('\"Cb_Order_Number_Seq\"'))"),
            field: 'Cb_Order_OrderNumber'
        },
        CustomerId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_CustomerId'
        },
        BranchId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_BranchId'
        },
        ReservationId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_ReservationId'
        },
        DriverId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_DriverId'
        },
        CouponId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_CouponId'
        },
        PromotionId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_PromotionId'
        },
        Type: {
            type: DataTypes.INTEGER, // References Order_type registry
            allowNull: true,
            field: 'Cb_Order_Type'
        },
        PaymentStatus: {
            type: DataTypes.INTEGER, // References Payment_status registry
            allowNull: true,
            field: 'Cb_Order_PaymentStatus'
        },
        PaymentMethod: {
            type: DataTypes.INTEGER, // References Payment_method registry
            allowNull: true,
            field: 'Cb_Order_PaymentMethod'
        },
        TableNumber: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Order_TableNumber'
        },
        TableId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_TableId'
        },
        Subtotal: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            defaultValue: 0,
            field: 'Cb_Order_Subtotal'
        },
        Tax: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            defaultValue: 0,
            field: 'Cb_Order_Tax'
        },
        DeliveryFee: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            field: 'Cb_Order_DeliveryFee'
        },
        Discount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            defaultValue: 0,
            field: 'Cb_Order_Discount'
        },
        Amount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            defaultValue: 0,
            field: 'Cb_Order_Amount'
        },
        DeliveryAddress: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Order_DeliveryAddress'
        },
        DeliveryLatitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
            field: 'Cb_Order_DeliveryLatitude'
        },
        DeliveryLongitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
            field: 'Cb_Order_DeliveryLongitude'
        },
        SpecialInstructions: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Order_SpecialInstructions'
        },
        Occasion: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Order_Occasion'
        },
        Pax: {
            type: DataTypes.SMALLINT,
            allowNull: true,
            field: 'Cb_Order_Pax'
        },
        BookingDate: {
            type: DataTypes.DATEONLY,
            allowNull: true,
            field: 'Cb_Order_BookingDate'
        },
        BookingTime: {
            type: DataTypes.TIME,
            allowNull: true,
            field: 'Cb_Order_BookingTime'
        },
        EstimatedDeliveryTime: {
            type: DataTypes.TIME,
            allowNull: true,
            field: 'Cb_Order_EstimatedDeliveryTime'
        },
        ActualDeliveryTime: {
            type: DataTypes.TIME,
            allowNull: true,
            field: 'Cb_Order_ActualDeliveryTime'
        },
        OrderTime: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Order_OrderTime'
        },
        ActivityLogs: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_Order_ActivityLogs'
        },
        MenuItemIds: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_Order_MenuItemIds'
        },
        Status: {
            type: DataTypes.INTEGER, // References Order_status registry
            allowNull: true,
            field: 'Cb_Order_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Order_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Order_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Order_ModifiedAt'
        },
        RP_OrderId: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Order_RP_OrderId'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Order_IsDeleted'
        }
    };

    const Order = sequelize.define('Order', fields, {
        tableName: 'Cb_Orders',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    Order.associate = function (models) {
        Order.belongsTo(models.User, { foreignKey: 'CustomerId', as: 'Customer' });
        Order.hasMany(models.OrderItem, { foreignKey: 'OrderId', as: 'OrderItems' });
        Order.belongsTo(models.Branch, { foreignKey: 'BranchId', as: 'Branch' });
    };

    return Order;
};
