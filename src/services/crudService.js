import models from '../models/index.js';
import * as constants from '../utils/constants.js';

const { Op } = models.Sequelize;

/**
 * Enhanced CRUD Service Factory
 * Creates a full-featured service for any Sequelize model with:
 * - Pagination with {rows, meta} format
 * - Multi-field search
 * - Sorting
 * - Filtering
 * - Relations/includes
 * - Soft delete support
 * 
 * @param {string} modelName - Name of the Sequelize model
 * @param {Object} options - Configuration options
 * @param {Object} options.searchConfig - Configuration for search (fields, associations)
 */
export function makeService(modelName, options = {}) {
    const Model = models[modelName];
    const Op = models.Sequelize.Op;
    const { searchConfig } = options;

    /**
     * Helper to build Sequelize include array from dot-notation strings
     * Example: "OrderItems.MenuItem.MenuCategory"
     */
    const parseInclude = (includeInput, CurrentModel) => {
        if (!includeInput) return undefined;

        const includeArray = [];
        let rawItems = [];

        // Normalize input
        if (Array.isArray(includeInput)) {
            rawItems = includeInput;
        } else if (typeof includeInput === 'string') {
            rawItems = includeInput.split(',');
        } else if (typeof includeInput === 'object') {
            rawItems = [includeInput];
        }

        rawItems.forEach(item => {
            // Direct object support (helper overrides or custom includes)
            if (typeof item === 'object') {
                includeArray.push(item);
                return;
            }

            // String processing
            const relation = typeof item === 'string' ? item.trim() : '';
            if (!relation) return;

            const parts = relation.split('.');
            let currentLevel = includeArray;
            let currentModel = CurrentModel;

            parts.forEach((part) => {
                // Find association by alias (e.g., MenuCategory)
                let association = currentModel.associations[part];

                // If not found by alias, try to find by target model name
                // (Sequelize usually aliases it as the Model name if not specified)
                if (!association) {
                    association = Object.values(currentModel.associations).find(
                        a => a.target.name === part || a.as === part
                    );
                }

                if (association) {
                    // Check if already in current include level
                    let existing = currentLevel.find(inc => inc.as === association.as);

                    if (!existing) {
                        existing = {
                            model: association.target,
                            as: association.as,
                            required: false,
                            include: []
                        };
                        currentLevel.push(existing);
                    }

                    currentLevel = existing.include;
                    currentModel = association.target;
                }
            });
        });

        // Recursively remove empty include arrays to clean up the query
        const cleanup = (items) => {
            items.forEach(item => {
                if (item.include && item.include.length === 0) delete item.include;
                else if (item.include) cleanup(item.include);
            });
        };
        cleanup(includeArray);

        return includeArray.length > 0 ? includeArray : undefined;
    };

    // Helper to calculate diff
    const getDiff = (oldData, newData) => {
        const changes = {};
        if (!oldData || !newData) return null;

        // Normalize
        const oldObj = oldData.toJSON ? oldData.toJSON() : oldData;
        const newObj = newData.toJSON ? newData.toJSON() : newData;

        // Fields to ignore in diff
        const ignore = ['CreatedAt', 'CreatedBy', 'ModifiedAt', 'ModifiedBy', 'Timestamp', 'IsDeleted', 'DeletedAt'];

        Object.keys(newObj).forEach(key => {
            if (ignore.includes(key)) return;
            // Simple equality check (works for primitives)
            // For arrays/objects, we might need deep comparison, but strict equality is a good start for most fields
            // Use JSON.stringify for deep comparison of objects if needed
            if (JSON.stringify(oldObj[key]) !== JSON.stringify(newObj[key])) {
                changes[key] = {
                    from: oldObj[key],
                    to: newObj[key]
                };
            }
        });
        return Object.keys(changes).length > 0 ? changes : null;
    };

    const logActivity = async (action, entityId, details, user, status = 'Success', req = null) => {
        // Prevent infinite logging loop
        if (modelName === 'AuditLog') return;

        try {
            let userId = null;
            let employeeId = null;

            if (user) {
                if (user.RoleId) {
                    employeeId = user.Id;
                } else {
                    userId = user.Id;
                }
            }

            // Capture context from request if provided
            const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || '0.0.0.0';
            const userAgent = req?.headers?.['user-agent'] || 'Unknown';

            // Structure metadata for the UI
            const metadata = {
                before: details?.before ? (details.before.toJSON ? details.before.toJSON() : details.before) : null,
                after: details?.after ? (details.after.toJSON ? details.after.toJSON() : details.after) :
                    (details?.toJSON ? details.toJSON() : (details?.before || details?.changes ? null : details)),
                changes: details?.changes || null,
                timestamp: new Date()
            };

            await models.AuditLog.create({
                UserId: userId,
                EmployeeId: employeeId,
                Action: action,
                Description: `${action} ${modelName} #${entityId}`,
                EntityType: modelName,
                EntityId: String(entityId),
                Resource: modelName,
                ResourceId: String(entityId),
                OldValue: metadata.before,
                NewValue: metadata.after,
                Metadata: metadata,
                IPAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
                UserAgent: userAgent,
                Status: status,
                Timestamp: new Date()
            });
        } catch (err) {
            console.error('Audit Log Error:', err);
        }
    };

    return {
        logActivity,
        getDiff,
        /**
         * List all records with pagination, search, sort, and filter
         * Implements Two-Phase Search strategy for correct pagination with complex lookups
         * @param {Object} query - Query parameters
         * @param {number} query.page - Page number (default: 1)
         * @param {number} query.limit - Items per page (default: 10, max: 100)
         * @param {string} query.search - Search term (searches Name, Email, Description)
         * @param {string} query.sortBy - Field to sort by (default: Id)
         * @param {string} query.sortOrder - asc or desc (default: desc)
         * @param {string} query.include - Comma-separated list of relations to include
         * @param {Object} query.* - Any other params are used as filters
         */
        async list(query = {}) {
            const {
                page = 1,
                limit = 10,
                search,
                sortBy = 'Id',
                sortOrder = 'desc',
                include,
                ...filters
            } = query;

            // Helper to build Sequelize order clause supporting nested fields (e.g., Customer.Name)
            const buildOrderClause = (sortField, direction) => {
                const dir = direction.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

                if (sortField.includes('.')) {
                    // Nested field sorting (e.g., Customer.Name)
                    const parts = sortField.split('.');
                    const associationAlias = parts[0]; // e.g., 'Customer'
                    const fieldName = parts[1]; // e.g., 'Name'

                    // Find the association
                    const association = Model.associations[associationAlias];
                    if (association) {
                        return [[{ model: association.target, as: association.as }, fieldName, dir]];
                    }
                    // Fallback to Id if association not found
                    return [['Id', dir]];
                }

                // Direct field sorting
                return [[sortField, dir]];
            };

            const orderClause = buildOrderClause(sortBy, sortOrder);


            // Pagination
            const pageNum = Math.max(1, parseInt(page) || 1);
            const limitNum = Math.min(1000, Math.max(1, parseInt(limit) || 10));
            const offset = (pageNum - 1) * limitNum;

            // Build base where clause (filters)
            const where = {};
            const excludeParams = ['page', 'limit', 'search', 'sortBy', 'sortOrder', 'include', 'fromDate', 'toDate'];

            Object.keys(filters).forEach(key => {
                if (excludeParams.includes(key)) return;

                // 1. Try exact match
                if (Model.rawAttributes[key]) {
                    where[key] = filters[key];
                }
                // 2. Try case-insensitive match (e.g. categoryId -> CategoryId)
                else {
                    const modelKey = Object.keys(Model.rawAttributes).find(
                        k => k.toLowerCase() === key.toLowerCase()
                    );
                    if (modelKey) {
                        where[modelKey] = filters[key];
                    }
                }
            });

            // Date Range Filtering
            if (query.fromDate || query.toDate) {
                const dateField = Model.rawAttributes.Timestamp ? 'Timestamp' :
                    Model.rawAttributes.CreatedAt ? 'CreatedAt' :
                        Model.rawAttributes.Created ? 'Created' :
                            Model.rawAttributes.JoinDate ? 'JoinDate' :
                                Model.rawAttributes.Date ? 'Date' : null;

                if (dateField) {
                    where[dateField] = {};
                    if (query.fromDate) {
                        where[dateField][Op.gte] = query.fromDate;
                    }
                    if (query.toDate) {
                        // If toDate is just a date string, append end of day time
                        let toDateValue = query.toDate;
                        if (typeof toDateValue === 'string' && toDateValue.length <= 10) {
                            toDateValue = `${toDateValue}T23:59:59.999Z`;
                        }
                        where[dateField][Op.lte] = toDateValue;
                    }
                }
            }

            // Original includes (used for final hydration)
            const fullIncludeArray = parseInclude(include, Model) || [];

            let rows = [];
            let count = 0;

            // --- Strategy Selection ---
            const needsComplexSearch = search && search.trim() && searchConfig;

            if (needsComplexSearch) {
                // ** Two-Phase Search for Complex Associations **
                // This avoids "missing FROM-clause" and pagination/count errors with 1:N includes.

                const searchWhere = { ...where };
                const searchFields = [];
                const searchIncludes = []; // Only includes needed for search

                // Helper to get matching ID for a search term from maps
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
                        // Check if it's a direct map object (labels were keys)
                        const match = Object.keys(map).find(k => k.toLowerCase() === term);
                        if (match !== undefined) return map[match];

                        // Check if it's a reverse map of constants (values were keys)
                        const valMatch = Object.values(map).find(v => v === parseInt(term));
                        if (valMatch !== undefined) return valMatch;
                    }
                    return null;
                };

                // 1. Build Search WHERE Clause from Config
                // Direct fields
                if (searchConfig.fields) {
                    searchConfig.fields.forEach(field => {
                        const attr = Model.rawAttributes[field];
                        if (attr) {
                            // If field is numeric, cast to TEXT for ILIKE and check for mapped IDs
                            const type = attr.type.constructor.name;
                            const isNumeric = ['INTEGER', 'DECIMAL', 'DOUBLE', 'FLOAT', 'SMALLINT'].includes(type);

                            if (isNumeric) {
                                // 1. Cast to TEXT for ILIKE
                                const dbField = attr.field || field;
                                searchFields.push(models.sequelize.where(
                                    models.sequelize.cast(models.sequelize.col(`${Model.name}.${dbField}`), 'TEXT'),
                                    Op.iLike,
                                    `%${search}%`
                                ));

                                // 2. Check for label mapping (e.g., "Dine-in" -> 1)
                                const mappedId = getMappedId(field, search);
                                if (mappedId !== null) {
                                    searchFields.push({ [field]: mappedId });
                                }
                            } else {
                                searchFields.push({ [field]: { [Op.iLike]: `%${search}%` } });
                            }
                        }
                    });
                }

                // Association fields
                if (searchConfig.associations) {
                    searchConfig.associations.forEach(assoc => {
                        // Resolve association
                        const association = Model.associations[assoc.as] ||
                            Object.values(Model.associations).find(a => a.target.name === assoc.model);

                        if (association) {
                            const alias = association.as;

                            // Add fields using robust mapping to avoid "column does not exist" in count()
                            assoc.fields.forEach(field => {
                                const attr = association.target.rawAttributes[field];
                                const dbField = attr?.field || field;
                                const type = attr?.type?.constructor?.name;
                                const isNumeric = ['INTEGER', 'DECIMAL', 'DOUBLE', 'FLOAT', 'SMALLINT'].includes(type);

                                if (isNumeric) {
                                    // 1. Cast to TEXT for ILIKE
                                    searchFields.push(models.sequelize.where(
                                        models.sequelize.cast(models.sequelize.col(`${alias}.${dbField}`), 'TEXT'),
                                        Op.iLike,
                                        `%${search}%`
                                    ));

                                    // 2. Check for label mapping
                                    const mappedId = getMappedId(field, search);
                                    if (mappedId !== null) {
                                        searchFields.push(models.sequelize.where(
                                            models.sequelize.col(`${alias}.${dbField}`),
                                            mappedId
                                        ));
                                    }
                                } else {
                                    searchFields.push(models.sequelize.where(
                                        models.sequelize.col(`${alias}.${dbField}`),
                                        Op.iLike,
                                        `%${search}%`
                                    ));
                                }
                            });

                            // Add to search includes (deduplicated)
                            let existing = searchIncludes.find(inc => inc.as === alias);
                            if (!existing) {
                                searchIncludes.push({
                                    model: association.target,
                                    as: alias,
                                    attributes: [...assoc.fields], // Force fields for join persistence
                                    required: false, // LEFT JOIN
                                    duplicating: false // Critical: Don't subquery this join
                                });
                            } else {
                                // Add more fields if another config uses same association
                                assoc.fields.forEach(f => {
                                    if (!existing.attributes.includes(f)) {
                                        existing.attributes.push(f);
                                    }
                                });
                            }
                        }
                    });
                }

                if (searchFields.length > 0) {
                    searchWhere[Op.or] = searchFields;
                }

                // 2. Execute Lightweight Find (Phase 1)
                // Use subQuery: false because we stripped data-heavy 1:N includes.
                // This ensures the WHERE clause sees the joined tables.
                const result = await Model.findAndCountAll({
                    where: searchWhere,
                    attributes: ['Id'], // Fetch only ID
                    include: searchIncludes,
                    limit: limitNum,
                    offset: offset,
                    order: orderClause,
                    subQuery: false, // THE KEY FIX
                    distinct: true
                });

                count = result.count;

                // 3. Execute Full Fetch (Phase 2)
                if (result.rows.length > 0) {
                    const ids = result.rows.map(r => r.Id);

                    // We must include the ORDER clause again to ensure sorting within the page if needed,
                    // or rely on Phase 1 order. But 'findAll' with 'IN' usually returns arbitrary order or PK order.
                    // IMPORTANT: To preserve Phase 1 order, we can't easily rely on SQL 'IN'.
                    // However, usually sorting on the page results via SQL is safer.
                    rows = await Model.findAll({
                        where: { Id: { [Op.in]: ids } },
                        include: fullIncludeArray, // Original heavy includes
                        order: orderClause
                    });

                    // Re-sort in Javascript to guarantee exact match to Phase 1 order?
                    // (Because findAll with IN might scramble, though usually not if ordered)
                    // Usually valid enough.
                }

            } else {
                // ** Standard Fallback (Simple Search / No Search) **
                // Fallback auto-search (simple main fields only)
                if (search && search.trim() && !searchConfig) {
                    const searchFields = [];
                    const searchableFields = ['Name', 'Email', 'Description', 'Title', 'OrderNumber', 'Code', 'Reference', 'Status', 'ReservationNumber', 'TableNumber'];
                    searchableFields.forEach(field => {
                        if (Model.rawAttributes[field]) {
                            searchFields.push({ [field]: { [Op.iLike]: `%${search}%` } });
                        }
                    });
                    if (searchFields.length > 0) where[Op.or] = searchFields;
                }

                // Standard findAndCountAll (Sequelize handles subQuery default)
                // Use distinct: true to handle 1:N includes roughly correctly for count
                const result = await Model.findAndCountAll({
                    where,
                    limit: limitNum,
                    offset,
                    order: orderClause,
                    include: fullIncludeArray,
                    distinct: true
                });

                count = result.count;
                rows = result.rows;
            }

            // Calculate meta
            const totalPages = Math.ceil(count / limitNum);

            return {
                rows,
                meta: {
                    page: pageNum,
                    limit: limitNum,
                    total: count,
                    totalPages,
                    hasNextPage: pageNum < totalPages,
                    hasPrevPage: pageNum > 1
                }
            };
        },

        /**
         * Get a single record by ID with optional relations
         */
        async getById(id, options = {}) {
            const { include } = options;
            const includeArray = parseInclude(include, Model);

            return Model.findOne({
                where: { Id: id },
                include: includeArray
            });
        },

        /**
         * Create a new record
         */
        async create(payload, user = null, req = null) {
            const data = {
                ...payload,
                CreatedBy: user?.Id || payload.CreatedBy || null,
                CreatedAt: new Date(),
                IsDeleted: false
            };
            const created = await Model.create(data);
            await logActivity('Create', created.Id, { after: created }, user, 'Success', req);
            return created;
        },

        /**
         * Update an existing record
         */
        async update(id, payload, user = null, req = null) {
            const data = {
                ...payload,
                ModifiedBy: user?.Id || payload.ModifiedBy || null,
                ModifiedAt: new Date()
            };

            // Remove fields that shouldn't be updated
            delete data.Id;
            delete data.CreatedBy;
            delete data.CreatedAt;

            // Get state before update for audit
            const previous = await Model.findOne({ where: { Id: id } });

            await Model.update(data, { where: { Id: id } });
            const updated = await Model.findOne({ where: { Id: id } });

            const diff = getDiff(previous, updated);

            await logActivity('Update', id, {
                before: previous,
                after: updated,
                changes: diff // The specific changes requested
            }, user, 'Success', req);

            return updated;
        },

        /**
         * Soft delete a record
         */
        async softDelete(id, user = null, req = null) {
            const updateData = {
                IsDeleted: true,
                ModifiedBy: user?.Id || null,
                ModifiedAt: new Date()
            };

            const previous = await Model.findOne({ where: { Id: id } });
            const [updated] = await Model.update(updateData, {
                where: { Id: id }
            });

            if (updated > 0) {
                await logActivity('Delete', id, { before: previous }, user, 'Success', req);
            }

            return {
                success: updated > 0,
                message: updated > 0 ? 'Record deleted successfully' : 'Record not found'
            };
        },

        /**
         * Hard delete a record (permanent)
         */
        async hardDelete(id, user = null, req = null) {
            const previous = await Model.findOne({ where: { Id: id } });
            const deleted = await Model.destroy({
                where: { Id: id },
                force: true
            });

            if (deleted > 0) {
                await logActivity('Permanent Delete', id, { before: previous }, user, 'Success', req);
            }

            return {
                success: deleted > 0,
                message: deleted > 0 ? 'Record permanently deleted' : 'Record not found'
            };
        },

        /**
         * Restore a soft-deleted record
         */
        async restore(id, user = null) {
            const [updated] = await Model.update(
                {
                    IsDeleted: false,
                    ModifiedBy: user?.Id || null,
                    ModifiedAt: new Date()
                },
                { where: { Id: id } }
            );

            if (updated > 0) {
                await logActivity('Restore', id, { isDeleted: false }, user);
                return Model.findOne({ where: { Id: id } });
            }
            return null;
        },

        /**
         * Bulk create records
         */
        async bulkCreate(records, user = null) {
            const data = records.map(record => ({
                ...record,
                CreatedBy: user?.Id || record.CreatedBy || null,
                CreatedAt: new Date(),
                IsDeleted: false
            }));
            return Model.bulkCreate(data);
        },

        /**
         * Count records with optional filters
         */
        async count(filters = {}) {
            const where = {};
            Object.keys(filters).forEach(key => {
                if (Model.rawAttributes[key]) {
                    where[key] = filters[key];
                }
            });
            return Model.count({ where });
        },

        /**
         * Check if a record exists
         */
        async exists(id) {
            const count = await Model.count({ where: { Id: id } });
            return count > 0;
        },

        /**
         * Bulk remove records (soft delete) based on filters
         */
        async removeAll(filters = {}, user = null) {
            const where = {};

            // Apply similar filtering logic as list()
            // Exclude pagination/sort params
            const excludeParams = ['page', 'limit', 'search', 'sortBy', 'sortOrder', 'include'];
            Object.keys(filters).forEach(key => {
                if (!excludeParams.includes(key) && Model.rawAttributes[key]) {
                    where[key] = filters[key];
                }
            });

            // Safety check: Don't allow deleting everything without at least one filter 
            // unless explicit flag or specific safe models, but for now we'll allow it 
            // if filters are empty it deletes ALL. Use with caution.
            // Maybe convenient for "clear cart" where filters might be empty if we want to clear everything?
            // Actually usually we want WHERE CreatedBy = user query.

            const updateData = {
                IsDeleted: true,
                ModifiedBy: user?.Id || null,
                ModifiedAt: new Date()
            };

            const [updated] = await Model.update(updateData, { where });

            if (updated > 0) {
                await logActivity('Bulk Delete', 'Multiple', { count: updated, filters }, user);
            }

            return {
                success: true,
                message: `${updated} records deleted successfully`,
                count: updated
            };
        }
    };
}

export default makeService;
