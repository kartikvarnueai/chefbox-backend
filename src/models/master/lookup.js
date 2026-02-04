export default (sequelize, DataTypes) => {
    const fields = {
        Id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            field: 'Cb_Lookup_Id'
        },
        Type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            field: 'Cb_Lookup_Type'
        },
        Value: {
            type: DataTypes.JSONB,
            allowNull: false,
            field: 'Cb_Lookup_Value'
        },
        Discription: {
            type: DataTypes.STRING(100),
            allowNull: false,
            field: 'Cb_Lookup_Discription'
        }
    };

    const Lookup = sequelize.define('Lookup', fields, {
        tableName: 'Cb_Lookups',
        schema: 'master',
        timestamps: false
    });

    return Lookup;
};
