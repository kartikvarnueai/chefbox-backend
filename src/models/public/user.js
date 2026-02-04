export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_User_Id'
        },
        Email: {
            type: DataTypes.STRING(150),
            allowNull: true,
            field: 'Cb_User_Email'
        },
        PasswordHash: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_User_PasswordHash'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_User_Name'
        },
        Phone: {
            type: DataTypes.STRING(20),
            allowNull: false,
            unique: true,
            field: 'Cb_User_Phone'
        },
        Otp: {
            type: DataTypes.STRING(10),
            allowNull: true,
            field: 'Cb_User_Otp'
        },
        OtpExpires: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'Cb_User_OtpExpires'
        },
        Avatar: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_User_Avatar'
        },
        Role: {
            type: DataTypes.INTEGER, // References User_role registry
            allowNull: true,
            field: 'Cb_User_Role'
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_User_IsActive'
        },
        LastLogin: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'Cb_User_LastLogin'
        },
        EmailVerified: {
            type: DataTypes.BOOLEAN, // Changed to BOOLEAN
            allowNull: false,
            defaultValue: false,
            field: 'Cb_User_EmailVerified'
        },
        PhoneVerified: {
            type: DataTypes.BOOLEAN, // Changed to BOOLEAN
            allowNull: false,
            defaultValue: false,
            field: 'Cb_User_PhoneVerified'
        },
        Preferences: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_User_Preferences'
        },
        Tier: {
            type: DataTypes.INTEGER, // References User_tier registry
            allowNull: true,
            field: 'Cb_User_Tier'
        },
        OrdersCount: {
            type: DataTypes.SMALLINT,
            allowNull: false,
            defaultValue: 0,
            field: 'Cb_User_OrdersCount'
        },
        TotalSpent: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            defaultValue: 0.0,
            field: 'Cb_User_TotalSpent'
        },
        WalletBalance: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            defaultValue: 0.0,
            field: 'Cb_User_WalletBalance'
        },
        LoyaltyPoints: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'Cb_User_LoyaltyPoints'
        },
        Address: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_User_Address'
        },
        City: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_User_City'
        },
        State: {
            type: DataTypes.STRING(255), // Some might prefer lookup, but string is standard for address
            allowNull: true,
            field: 'Cb_User_State'
        },
        Pincode: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: 'Cb_User_Pincode'
        },
        Status: {
            type: DataTypes.INTEGER, // References User_status registry if needed
            allowNull: true,
            field: 'Cb_User_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_User_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_User_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_User_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_User_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_User_IsDeleted'
        }
    };

    const User = sequelize.define('User', fields, {
        tableName: 'Cb_Users',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return User;
};
