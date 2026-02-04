export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_RestaurantSettings_Id'
        },
        BusinessName: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_RestaurantSettings_BusinessName'
        },
        BusinessEmail: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_RestaurantSettings_BusinessEmail'
        },
        PhoneNumber: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: 'Cb_RestaurantSettings_PhoneNumber'
        },
        Timezone: {
            type: DataTypes.STRING(100),
            allowNull: true,
            field: 'Cb_RestaurantSettings_Timezone'
        },
        Currency: {
            type: DataTypes.STRING(10),
            allowNull: true,
            field: 'Cb_RestaurantSettings_Currency'
        },
        AddressLine1: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_RestaurantSettings_AddressLine1'
        },
        AddressLine2: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_RestaurantSettings_AddressLine2'
        },
        City: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_RestaurantSettings_City'
        },
        State: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_RestaurantSettings_State'
        },
        Pincode: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: 'Cb_RestaurantSettings_Pincode'
        },
        RestaurantLogo: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_RestaurantSettings_RestaurantLogo'
        },
        TaxRate: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true,
            field: 'Cb_RestaurantSettings_TaxRate'
        },
        TaxSettings: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_RestaurantSettings_TaxSettings'
        },
        Language: {
            type: DataTypes.STRING(50),
            allowNull: true,
            field: 'Cb_RestaurantSettings_Language'
        },
        IsSetupCompleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_RestaurantSettings_IsSetupCompleted'
        },
        Status: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_RestaurantSettings_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_RestaurantSettings_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_RestaurantSettings_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_RestaurantSettings_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_RestaurantSettings_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_RestaurantSettings_IsDeleted'
        }
    };

    const RestaurantSettings = sequelize.define('RestaurantSettings', fields, {
        tableName: 'Cb_RestaurantSettingss',
        schema: 'master',
        timestamps: false,
        defaultScope: {
            where: { IsDeleted: false }
        }
    });

    return RestaurantSettings;
};
