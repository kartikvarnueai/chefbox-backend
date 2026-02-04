export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Table_Id'
        },
        BranchId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Table_BranchId'
        },
        TableNumber: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'Cb_Table_TableNumber'
        },
        SeatingCapacity: {
            type: DataTypes.SMALLINT,
            allowNull: false,
            field: 'Cb_Table_SeatingCapacity'
        },
        Section: {
            type: DataTypes.INTEGER, // References Table_section registry
            allowNull: true,
            field: 'Cb_Table_Section'
        },
        TableType: {
            type: DataTypes.INTEGER, // References Table_type registry
            allowNull: true,
            field: 'Cb_Table_TableType'
        },
        IsActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            field: 'Cb_Table_IsActive'
        },
        Status: {
            type: DataTypes.INTEGER, // References Table_status registry
            allowNull: true,
            field: 'Cb_Table_Status'
        },
        // Audit fields
        CreatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Table_CreatedBy'
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Table_CreatedAt'
        },
        ModifiedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'Cb_Table_ModifiedBy'
        },
        ModifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW,
            field: 'Cb_Table_ModifiedAt'
        },
        IsDeleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'Cb_Table_IsDeleted'
        }
    };

    const Table = sequelize.define('Table', fields, {
        tableName: 'Cb_Tables',
        schema: 'master',
        timestamps: false,
        defaultScope: {
            where: { IsDeleted: false }
        }
    });

    return Table;
};
