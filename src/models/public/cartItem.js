export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_CartItem_Id'
        },
        UserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_CartItem_UserId'
        },
        MenuItemId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_CartItem_MenuItemId'
        },
        Quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'Cb_CartItem_Quantity'
        },
        VariantName: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_CartItem_VariantName'
        },
        Addons: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_CartItem_Addons'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_CartItem_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_CartItem_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_CartItem_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_CartItem_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_CartItem_IsDeleted'
        }
    };

    const CartItem = sequelize.define('CartItem', fields, {
        tableName: 'Cb_CartItems',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return CartItem;
};
