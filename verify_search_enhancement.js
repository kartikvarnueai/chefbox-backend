import models from './src/models/index.js';
import { Op } from 'sequelize';
import * as constants from './src/utils/constants.js';

// Mocking the search logic from crudService to verify query generation
const getMappedId = (field, searchTerm) => {
    const term = searchTerm.toLowerCase();
    const maps = {
        'Type': [constants.ORDER_TYPE_MAP],
        'OrderType': [constants.ORDER_TYPE_MAP],
        'Status': [constants.ORDER_STATUS_MAP, constants.TABLE_STATUS_MAP, constants.KOT_STATUS_MAP, constants.TRANSACTION_STATUS],
        'PaymentMethod': [constants.PAYMENT_METHOD_MAP],
        'Section': [constants.TABLE_SECTION_MAP]
    };

    const targetMaps = maps[field] || [];
    for (const map of targetMaps) {
        const match = Object.keys(map).find(k => k.toLowerCase() === term);
        if (match !== undefined) return map[match];
        const valMatch = Object.values(map).find(v => v === parseInt(term));
        if (valMatch !== undefined) return valMatch;
    }
    return null;
};

async function testSearch(Model, searchConfig, search) {
    console.log(`\nTesting search for "${search}" on ${Model.name}...`);
    const searchFields = [];

    if (searchConfig.fields) {
        searchConfig.fields.forEach(field => {
            const attr = Model.rawAttributes[field];
            if (attr) {
                const type = attr.type.constructor.name || attr.type.key;
                const isNumeric = ['INTEGER', 'DECIMAL', 'DOUBLE', 'FLOAT', 'SMALLINT'].some(t => type.toUpperCase().includes(t));

                if (isNumeric) {
                    const dbField = attr.field || field;
                    searchFields.push(models.sequelize.where(
                        models.sequelize.cast(models.sequelize.col(`${Model.name}.${dbField}`), 'TEXT'),
                        Op.iLike,
                        `%${search}%`
                    ));

                    const mappedId = getMappedId(field, search);
                    if (mappedId !== null) {
                        searchFields.push({ [field]: mappedId });
                        console.log(`  - Found mapped ID for ${field}: ${mappedId}`);
                    }
                } else {
                    searchFields.push({ [field]: { [Op.iLike]: `%${search}%` } });
                }
            }
        });
    }

    if (searchConfig.associations) {
        searchConfig.associations.forEach(assoc => {
            const association = Model.associations[assoc.as] ||
                Object.values(Model.associations).find(a => a.target.name === assoc.model);

            if (association) {
                const alias = association.as;
                assoc.fields.forEach(field => {
                    const attr = association.target.rawAttributes[field];
                    const dbField = attr?.field || field;
                    const type = attr?.type?.constructor?.name || attr?.type?.key || '';
                    const isNumeric = ['INTEGER', 'DECIMAL', 'DOUBLE', 'FLOAT', 'SMALLINT'].some(t => type.toUpperCase().includes(t));

                    if (isNumeric) {
                        searchFields.push(models.sequelize.where(
                            models.sequelize.cast(models.sequelize.col(`${alias}.${dbField}`), 'TEXT'),
                            Op.iLike,
                            `%${search}%`
                        ));
                        const mappedId = getMappedId(field, search);
                        if (mappedId !== null) {
                            searchFields.push(models.sequelize.where(
                                models.sequelize.col(`${alias}.${dbField}`),
                                mappedId
                            ));
                            console.log(`  - Found mapped ID for ${alias}.${field}: ${mappedId}`);
                        }
                    } else {
                        searchFields.push(models.sequelize.where(
                            models.sequelize.col(`${alias}.${dbField}`),
                            Op.iLike,
                            `%${search}%`
                        ));
                    }
                });
            }
        });
    }

    const where = { [Op.or]: searchFields };
    try {
        const results = await Model.findAll({
            where,
            include: searchConfig.associations?.map(a => ({
                model: (Model.associations[a.as] || Object.values(Model.associations).find(assoc => assoc.target.name === a.model)).target,
                as: (Model.associations[a.as] || Object.values(Model.associations).find(assoc => assoc.target.name === a.model)).as,
                attributes: a.fields
            })) || [],
            limit: 5
        });
        console.log(`  - Success! Found ${results.length} results.`);
    } catch (error) {
        console.error(`  - Failed: ${error.message}`);
        // console.error(error);
    }
}

async function run() {
    const SEARCH_CONFIGS = {
        MenuItem: {
            fields: ['Name', 'Description'],
            associations: [{ model: 'Category', as: 'Category', fields: ['Name'] }]
        },
        Order: {
            fields: ['OrderNumber', 'Type', 'Status'],
            associations: [{ model: 'User', as: 'Customer', fields: ['Name'] }]
        },
        Table: {
            fields: ['TableNumber', 'Section', 'Status']
        }
    };

    await testSearch(models.MenuItem, SEARCH_CONFIGS.MenuItem, "Pizza");
    await testSearch(models.MenuItem, SEARCH_CONFIGS.MenuItem, "Main Course");
    await testSearch(models.Order, SEARCH_CONFIGS.Order, "Dine-in");
    await testSearch(models.Order, SEARCH_CONFIGS.Order, "Completed");
    await testSearch(models.Table, SEARCH_CONFIGS.Table, "A/C Section");
    await testSearch(models.Table, SEARCH_CONFIGS.Table, "Empty");

    process.exit(0);
}

run();
