export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Category_Id'
        },
        Name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Category_Name'
        },
        Description: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Category_Description'
        },
        Image: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'Cb_Category_Image'
        },
        SortOrder: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 0,
            field: 'Cb_Category_SortOrder'
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_Category_IsActive'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Category_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Category_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Category_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Category_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Category_IsDeleted'
        }
    };

    const Category = sequelize.define('Category', fields, {
        tableName: 'Cb_Categorys',
        schema: 'master',
        timestamps: false,
        defaultScope: { where: { IsDeleted: false } }
    });

    return Category;
};
