export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_UserFavorite_Id'
        },
        UserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_UserFavorite_UserId'
        },
        MenuItemId: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: true,
            defaultValue: [],
            field: 'Cb_UserFavorite_MenuItemId'
        },
        BranchId: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: true,
            defaultValue: [],
            field: 'Cb_UserFavorite_BranchIds'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            field: 'Cb_UserFavorite_CreatedAt'
        }
    };

    const UserFavorite = sequelize.define('UserFavorite', fields, {
        tableName: 'Cb_UserFavorites',
        schema: 'public',
        timestamps: false
    });

    return UserFavorite;
};
