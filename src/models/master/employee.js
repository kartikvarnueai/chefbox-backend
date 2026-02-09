export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Employee_Id'
        },
        BranchId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Employee_BranchId'
        },
        Branches: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: true,
            defaultValue: [],
            field: 'Cb_Employee_Branches'
        },
        RoleId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Employee_RoleId'
        },
        EmployeeNumber: {
            type: DataTypes.STRING(50),
            allowNull: true,
            unique: true,
            field: 'Cb_Employee_Number'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Employee_Name'
        },
        Phone: {
            type: DataTypes.STRING(20),
            allowNull: false,
            field: 'Cb_Employee_Phone'
        },
        Email: {
            type: DataTypes.STRING(150),
            allowNull: true,
            field: 'Cb_Employee_Email'
        },
        Designation: {
            type: DataTypes.STRING(100),
            allowNull: true,
            field: 'Cb_Employee_Designation'
        },
        Department: {
            type: DataTypes.STRING(100),
            allowNull: true,
            field: 'Cb_Employee_Department'
        },
        PasswordHash: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Employee_PasswordHash'
        },
        Salary: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true,
            field: 'Cb_Employee_Salary'
        },
        JoiningDate: {
            type: DataTypes.DATEONLY,
            allowNull: true,
            field: 'Cb_Employee_JoiningDate'
        },
        Status: {
            type: DataTypes.INTEGER, // References Employee_status registry
            allowNull: true,
            field: 'Cb_Employee_Status'
        },
        Address: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Employee_Address'
        },
        City: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Employee_City'
        },
        State: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Employee_State'
        },
        PinCode: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: 'Cb_Employee_PinCode'
        },
        Preferences: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_Employee_Preferences'
        },
        ResetToken: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_Employee_ResetToken'
        },
        ResetTokenExpires: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'Cb_Employee_ResetTokenExpires'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Employee_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Employee_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Employee_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Employee_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Employee_IsDeleted'
        }
    };

    const Employee = sequelize.define('Employee', fields, {
        tableName: 'Cb_Employees',
        schema: 'master',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return Employee;
};
