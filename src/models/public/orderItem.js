export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_OrderItem_Id'
        },
        OrderId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_OrderItem_OrderId'
        },
        MenuItemId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_OrderItem_MenuItemId'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_OrderItem_Name'
        },
        Quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'Cb_OrderItem_Quantity'
        },
        UnitPrice: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            field: 'Cb_OrderItem_UnitPrice'
        },
        TotalPrice: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            field: 'Cb_OrderItem_TotalPrice'
        },
        VariantName: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_OrderItem_VariantName'
        },
        Addons: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_OrderItem_Addons'
        },
        SpecialInstructions: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_OrderItem_SpecialInstructions'
        },
        KOTId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_OrderItem_KOTId'
        },
        Status: {
            type: DataTypes.INTEGER, // References OrderItem_status registry if needed
            allowNull: true,
            field: 'Cb_OrderItem_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_OrderItem_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_OrderItem_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_OrderItem_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_OrderItem_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_OrderItem_IsDeleted'
        }
    };

    const OrderItem = sequelize.define('OrderItem', fields, {
        tableName: 'Cb_OrderItems',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });
    return OrderItem;
};
