export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_AuditLog_Id'
        },
        UserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_AuditLog_UserId'
        },
        Action: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_AuditLog_Action'
        },
        Resource: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_AuditLog_Resource'
        },
        ResourceId: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'Cb_AuditLog_ResourceId'
        },
        OldValue: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_AuditLog_OldValue'
        },
        NewValue: {
            type: DataTypes.JSONB,
            allowNull: true,
            field: 'Cb_AuditLog_NewValue'
        },
        IPAddress: {
            type: DataTypes.STRING(45),
            allowNull: true,
            field: 'Cb_AuditLog_IPAddress'
        },
        Status: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'Success',
            field: 'Cb_AuditLog_Status'
        },
        Timestamp: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            field: 'Cb_AuditLog_Timestamp'
        }
    };

    const AuditLog = sequelize.define('AuditLog', fields, {
        tableName: 'Cb_AuditLogs',
        schema: 'public',
        timestamps: false
    });

    return AuditLog;
};
