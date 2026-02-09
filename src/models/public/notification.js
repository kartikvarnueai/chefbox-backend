export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Notification_Id'
        },
        UserId: {
            type: DataTypes.INTEGER, // Recipient
            allowNull: true,
            field: 'Cb_Notification_UserId'
        },
        Title: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Notification_Title'
        },
        Message: {
            type: DataTypes.TEXT,
            allowNull: false,
            field: 'Cb_Notification_Message'
        },
        Type: {
            type: DataTypes.INTEGER, // References Notification_type registry if needed
            allowNull: true,
            field: 'Cb_Notification_Type'
        },
        IsRead: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Notification_IsRead'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Notification_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Notification_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Notification_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Notification_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Notification_IsDeleted'
        }
    };

    const Notification = sequelize.define('Notification', fields, {
        tableName: 'Cb_Notifications',
        schema: 'public',
        timestamps: false
    });

    return Notification;
};
