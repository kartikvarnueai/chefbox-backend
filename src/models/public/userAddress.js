export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_UserAddress_Id'
        },
        UserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_UserAddress_UserId'
        },
        Type: {
            type: DataTypes.INTEGER, // Home, Work, etc.
            allowNull: true,
            field: 'Cb_UserAddress_Type'
        },
        AddressLine1: {
            type: DataTypes.TEXT,
            allowNull: false,
            field: 'Cb_UserAddress_AddressLine1'
        },
        AddressLine2: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_UserAddress_AddressLine2'
        },
        City: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_UserAddress_City'
        },
        State: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_UserAddress_State'
        },
        Pincode: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: 'Cb_UserAddress_Pincode'
        },
        Latitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
            field: 'Cb_UserAddress_Latitude'
        },
        Longitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
            field: 'Cb_UserAddress_Longitude'
        },
        IsDefault: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_UserAddress_IsDefault'
        },
        // Audit fields
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_UserAddress_CreatedAt'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_UserAddress_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_UserAddress_IsDeleted'
        }
    };

    const UserAddress = sequelize.define('UserAddress', fields, {
        tableName: 'Cb_UserAddresss',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return UserAddress;
};
