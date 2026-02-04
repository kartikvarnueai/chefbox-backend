export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_MenuItem_Id'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_MenuItem_Name'
        },
        BranchIds: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_MenuItem_BranchIds'
        },
        Description: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_MenuItem_Description'
        },
        CategoryId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItem_CategoryId'
        },
        Image: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_MenuItem_Image'
        },
        Price: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            field: 'Cb_MenuItem_Price'
        },
        DiscountPrice: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            field: 'Cb_MenuItem_DiscountPrice'
        },
        IsVeg: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_MenuItem_IsVeg'
        },
        SpicyLevel: {
            type: DataTypes.INTEGER, // Could be lookup
            allowNull: true,
            field: 'Cb_MenuItem_SpicyLevel'
        },
        Allergens: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_MenuItem_Allergens'
        },
        Ingredients: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_MenuItem_Ingredients'
        },
        Nutrition: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_MenuItem_Nutrition'
        },
        PrepTime: {
            type: DataTypes.TIME,
            allowNull: true,
            field: 'Cb_MenuItem_PrepTime'
        },
        IsAvailable: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_MenuItem_IsAvailable'
        },
        IsFeatured: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_MenuItem_IsFeatured'
        },
        AllowCustomization: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_MenuItem_AllowCustomization'
        },
        OnlineOrdering: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_MenuItem_OnlineOrdering'
        },
        SortOrder: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItem_SortOrder'
        },
        Tags: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_MenuItem_Tags'
        },
        Status: {
            type: DataTypes.INTEGER, // References MenuItem_status registry
            allowNull: true,
            field: 'Cb_MenuItem_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItem_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_MenuItem_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_MenuItem_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_MenuItem_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_MenuItem_IsDeleted'
        }
    };

    const MenuItem = sequelize.define('MenuItem', fields, {
        tableName: 'Cb_MenuItems',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return MenuItem;
};
