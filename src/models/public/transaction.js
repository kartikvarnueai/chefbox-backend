export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Transaction_Id'
        },
        OrderId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Transaction_OrderId'
        },
        Amount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            field: 'Cb_Transaction_Amount'
        },
        Type: {
            type: DataTypes.INTEGER, // References Transaction_type registry
            allowNull: true,
            field: 'Cb_Transaction_Type'
        },
        PaymentMethod: {
            type: DataTypes.INTEGER, // References Payment_method registry
            allowNull: true,
            field: 'Cb_Transaction_PaymentMethod'
        },
        Date: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Transaction_Date'
        },
        UserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Transaction_UserId'
        },
        Description: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Transaction_Description'
        },
        Reference: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Transaction_Reference'
        },
        RP_OrderId: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Transaction_RP_OrderId'
        },
        RP_PaymentId: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Transaction_RP_PaymentId'
        },
        RP_Signature: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Transaction_RP_Signature'
        },
        Status: {
            type: DataTypes.INTEGER, // References Transaction_status registry
            allowNull: true,
            field: 'Cb_Transaction_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Transaction_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Transaction_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Transaction_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Transaction_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Transaction_IsDeleted'
        }
    };

    const Transaction = sequelize.define('Transaction', fields, {
        tableName: 'Cb_Transactions',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return Transaction;
};
