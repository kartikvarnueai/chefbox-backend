export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Promotion_Id'
        },
        Title: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Promotion_Title'
        },
        Code: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Promotion_Code'
        },
        Description: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Promotion_Description'
        },
        Discount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            field: 'Cb_Promotion_Discount'
        },
        IsPercent: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Promotion_IsPercent'
        },
        MinOrder: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            field: 'Cb_Promotion_MinOrder'
        },
        MaxDiscount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            field: 'Cb_Promotion_MaxDiscount'
        },
        ValidFrom: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'Cb_Promotion_ValidFrom'
        },
        ValidTill: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'Cb_Promotion_ValidTill'
        },
        UsageLimit: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Promotion_UsageLimit'
        },
        UsedCount: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'Cb_Promotion_UsedCount'
        },
        Status: {
            type: DataTypes.INTEGER, // References Promotion_status registry if needed
            allowNull: true,
            field: 'Cb_Promotion_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Promotion_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Promotion_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Promotion_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Promotion_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Promotion_IsDeleted'
        }
    };

    const Promotion = sequelize.define('Promotion', fields, {
        tableName: 'Cb_Promotions',
        schema: 'master',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return Promotion;
};
