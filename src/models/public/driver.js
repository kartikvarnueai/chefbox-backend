export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Driver_Id'
        },
        UserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Driver_UserId'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Driver_Name'
        },
        Phone: {
            type: DataTypes.STRING(20),
            allowNull: false,
            field: 'Cb_Driver_Phone'
        },
        Rating: {
            type: DataTypes.DECIMAL(3, 2),
            allowNull: true,
            field: 'Cb_Driver_Rating'
        },
        Vehicle: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Driver_Vehicle'
        },
        VehicleNumber: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Driver_VehicleNumber'
        },
        Availability: {
            type: DataTypes.INTEGER, // References Driver_availability registry
            allowNull: true,
            field: 'Cb_Driver_Availability'
        },
        Image: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Driver_Image'
        },
        CurrentLocationLat: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
            field: 'Cb_Driver_CurrentLocationLat'
        },
        CurrentLocationLng: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
            field: 'Cb_Driver_CurrentLocationLng'
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_Driver_IsActive'
        },
        Status: {
            type: DataTypes.INTEGER, // References Driver_status registry
            allowNull: true,
            field: 'Cb_Driver_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Driver_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Driver_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Driver_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Driver_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Driver_IsDeleted'
        }
    };

    const Driver = sequelize.define('Driver', fields, {
        tableName: 'Cb_Drivers',
        schema: 'public',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });
    return Driver;
};
