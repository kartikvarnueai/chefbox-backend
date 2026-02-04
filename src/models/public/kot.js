export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Kot_Id'
        },
        OrderId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Kot_OrderId'
        },
        OrderType: {
            type: DataTypes.INTEGER, // References Order_type registry
            allowNull: true,
            field: 'Cb_Kot_OrderType'
        },
        TableNumber: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Kot_TableNumber'
        },
        KOTNumber: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Kot_KOTNumber'
        },
        PrepTime: {
            type: DataTypes.TIME,
            allowNull: false,
            field: 'Cb_Kot_PrepTime'
        },
        PlacedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Kot_PlacedAt'
        },
        SpecialNotes: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Kot_SpecialNotes'
        },
        Status: {
            type: DataTypes.INTEGER, // References Kot_status registry
            allowNull: true,
            field: 'Cb_Kot_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Kot_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Kot_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Kot_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Kot_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Kot_IsDeleted'
        }
    };

    const KOT = sequelize.define('KOT', fields, {
        tableName: 'Cb_Kots',
        schema: 'public',
        timestamps: false,
        defaultScope: {
            where: { IsDeleted: false }
        }
    });

    return KOT;
};
