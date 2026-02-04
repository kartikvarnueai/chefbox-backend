export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_MenuItemVariant_Id'
        },
        MenuItemId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItemVariant_MenuItemId'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_MenuItemVariant_Name'
        },
        Price: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            field: 'Cb_MenuItemVariant_Price'
        },
        IsAvailable: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_MenuItemVariant_IsAvailable'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItemVariant_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_MenuItemVariant_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItemVariant_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_MenuItemVariant_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_MenuItemVariant_IsDeleted'
        }
    };

    const MenuItemVariant = sequelize.define('MenuItemVariant', fields, {
        tableName: 'Cb_MenuItemVariants',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return MenuItemVariant;
};
