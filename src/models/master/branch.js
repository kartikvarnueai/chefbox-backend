export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Branch_Id'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Branch_Name'
        },
        Specialization: {
            type: DataTypes.INTEGER, // References Branch_specialization registry
            allowNull: true,
            field: 'Cb_Branch_Specialization'
        },
        Location: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Branch_Location'
        },
        Address: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Branch_Address'
        },
        Address2: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Branch_Address2'
        },
        City: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Branch_City'
        },
        State: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Branch_State'
        },
        Country: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Branch_Country'
        },
        Pincode: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: 'Cb_Branch_Pincode'
        },
        Phone: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: 'Cb_Branch_Phone'
        },
        Email: {
            type: DataTypes.STRING(150),
            allowNull: true,
            field: 'Cb_Branch_Email'
        },
        Manager: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Branch_Manager'
        },
        ManagerId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Branch_ManagerId'
        },
        Latitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
            field: 'Cb_Branch_Latitude'
        },
        Longitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
            field: 'Cb_Branch_Longitude'
        },
        Facilities: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_Branch_Facilities'
        },
        OpeningTime: {
            type: DataTypes.TIME,
            allowNull: true,
            field: 'Cb_Branch_OpeningTime'
        },
        ClosingTime: {
            type: DataTypes.TIME,
            allowNull: true,
            field: 'Cb_Branch_ClosingTime'
        },
        OperatingDays: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_Branch_OperatingDays'
        },
        SeatingCapacity: {
            type: DataTypes.SMALLINT,
            allowNull: true,
            field: 'Cb_Branch_SeatingCapacity'
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_Branch_IsActive'
        },
        Image: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Branch_Image'
        },
        Status: {
            type: DataTypes.INTEGER, // References Branch_status registry if needed
            allowNull: true,
            field: 'Cb_Branch_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Branch_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Branch_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Branch_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Branch_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Branch_IsDeleted'
        }
    };

    const Branch = sequelize.define('Branch', fields, {
        tableName: 'Cb_Branches',
        schema: 'master',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return Branch;
};
