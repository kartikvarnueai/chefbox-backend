export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_AdminRole_Id'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_AdminRole_Name'
        },
        Permissions: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_AdminRole_Permissions'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_AdminRole_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_AdminRole_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_AdminRole_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_AdminRole_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_AdminRole_IsDeleted'
        }
    };

    const AdminRole = sequelize.define('AdminRole', fields, {
        tableName: 'Cb_AdminRoles',
        schema: 'master',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return AdminRole;
};
