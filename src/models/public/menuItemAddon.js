export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_MenuItemAddon_Id'
        },
        MenuItemId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItemAddon_MenuItemId'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_MenuItemAddon_Name'
        },
        Price: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            field: 'Cb_MenuItemAddon_Price'
        },
        IsAvailable: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_MenuItemAddon_IsAvailable'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItemAddon_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_MenuItemAddon_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItemAddon_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_MenuItemAddon_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_MenuItemAddon_IsDeleted'
        }
    };

    const MenuItemAddon = sequelize.define('MenuItemAddon', fields, {
        tableName: 'Cb_MenuItemAddons',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return MenuItemAddon;
};
