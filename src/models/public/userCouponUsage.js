export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_UserCouponUsage_Id'
        },
        UserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_UserCouponUsage_UserId'
        },
        CouponId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_UserCouponUsage_CouponId'
        },
        OrderId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_UserCouponUsage_OrderId'
        },
        UsedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            field: 'Cb_UserCouponUsage_UsedAt'
        }
    };

    const UserCouponUsage = sequelize.define('UserCouponUsage', fields, {
        tableName: 'Cb_UserCouponUsages',
        schema: 'public',
        timestamps: false
    });

    return UserCouponUsage;
};
