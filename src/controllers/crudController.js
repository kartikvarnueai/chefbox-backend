/**
 * Enhanced CRUD Controller Factory
 * Creates a full-featured controller for any service with:
 * - Standardized response format {success, message, data}
 * - Proper HTTP status codes
 * - Error handling
 * - Audit field handling
 * - Additional endpoints (restore, bulk, count)
 */

/**
 * Standard response helper
 */
const sendResponse = (res, statusCode, success, message, data = null) => {
    const response = { success, message };
    if (data !== null) {
        response.data = data;
    }
    return res.status(statusCode).json(response);
};

/**
 * Standard error helper
 */
const sendError = (res, statusCode, message, errors = null) => {
    const response = { success: false, message };
    if (errors) {
        response.errors = errors;
    }
    return res.status(statusCode).json(response);
};

export function makeController(service) {
    return {
        /**
         * GET /
         * List all records with pagination, search, sort, and filter
         */
        async list(req, res, next) {
            try {
                const user = req.user || null;
                const result = await service.list(req.query, user);
                return sendResponse(res, 200, true, 'OK', result);
            } catch (err) {
                console.error('List error:', err);
                next(err);
            }
        },

        /**
         * GET /:id
         * Get a single record by ID
         */
        async get(req, res, next) {
            try {
                const { id } = req.params;
                const { include } = req.query;

                const item = await service.getById(id, { include });

                if (!item) {
                    return sendError(res, 404, 'Record not found');
                }

                return sendResponse(res, 200, true, 'OK', item);
            } catch (err) {
                console.error('Get error:', err);
                next(err);
            }
        },

        /**
         * POST /
         * Create a new record
         */
        async create(req, res, next) {
            try {
                const user = req.user || null;
                const payload = { ...req.body };

                // Add audit fields
                payload.CreatedBy = user?.Id || payload.CreatedBy || null;
                payload.CreatedAt = new Date();

                const created = await service.create(payload, user);

                return sendResponse(res, 201, true, 'Record created successfully', created);
            } catch (err) {
                console.error('Create error:', err);

                // Handle validation errors
                if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
                    const errors = err.errors?.map(e => ({
                        field: e.path,
                        message: e.message
                    })) || [];
                    return sendError(res, 400, 'Validation failed', errors);
                }

                next(err);
            }
        },

        /**
         * PUT /:id
         * Update an existing record
         */
        async update(req, res, next) {
            try {
                const { id } = req.params;
                const user = req.user || null;
                const payload = { ...req.body };

                // Check if record exists
                const existing = await service.getById(id);
                if (!existing) {
                    return sendError(res, 404, 'Record not found');
                }

                // Add audit fields
                const userId = user?.id || user?.Id;
                payload.ModifiedBy = (userId && !isNaN(userId)) ? parseInt(userId) : null;
                payload.ModifiedAt = new Date();

                const updated = await service.update(id, payload, user);

                return sendResponse(res, 200, true, 'Record updated successfully', updated);
            } catch (err) {
                console.error('Update error:', err);

                // Handle validation errors
                if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
                    const errors = err.errors?.map(e => ({
                        field: e.path,
                        message: e.message
                    })) || [];
                    return sendError(res, 400, 'Validation failed', errors);
                }

                next(err);
            }
        },

        /**
         * PATCH /:id
         * Partial update an existing record
         */
        async patch(req, res, next) {
            try {
                const { id } = req.params;
                const user = req.user || null;
                const payload = { ...req.body };

                // Check if record exists
                const existing = await service.getById(id);
                if (!existing) {
                    return sendError(res, 404, 'Record not found');
                }

                // Add audit fields
                // Fix: Ensure ModifiedBy is a valid integer ID. Prioritize user.id (lowercase) which is standard.
                const validUserId = (user?.id && !isNaN(user.id)) ? parseInt(user.id) : 
                                    (user?.Id && !isNaN(user.Id)) ? parseInt(user.Id) : null;
                
                payload.ModifiedBy = validUserId;
                payload.ModifiedAt = new Date().toISOString().split('T')[0];

                const updated = await service.update(id, payload, user);

                return sendResponse(res, 200, true, 'Record patched successfully', updated);
            } catch (err) {
                console.error('Patch error:', err);
                next(err);
            }
        },

        /**
         * DELETE /:id
         * Soft delete a record
         */
        async remove(req, res, next) {
            try {
                const { id } = req.params;
                const user = req.user || null;

                // Check if record exists
                const existing = await service.getById(id);
                if (!existing) {
                    return sendError(res, 404, 'Record not found');
                }

                const result = await service.softDelete(id, user);

                return sendResponse(res, 200, true, result.message);
            } catch (err) {
                console.error('Remove error:', err);
                next(err);
            }
        },

        /**
         * DELETE /:id/permanent
         * Permanently delete a record
         */
        async hardDelete(req, res, next) {
            try {
                const { id } = req.params;

                const result = await service.hardDelete(id);

                if (!result.success) {
                    return sendError(res, 404, result.message);
                }

                return sendResponse(res, 200, true, result.message);
            } catch (err) {
                console.error('Hard delete error:', err);
                next(err);
            }
        },

        /**
         * POST /:id/restore
         * Restore a soft-deleted record
         */
        async restore(req, res, next) {
            try {
                const { id } = req.params;
                const user = req.user || null;

                const restored = await service.restore(id, user);

                if (!restored) {
                    return sendError(res, 404, 'Record not found');
                }

                return sendResponse(res, 200, true, 'Record restored successfully', restored);
            } catch (err) {
                console.error('Restore error:', err);
                next(err);
            }
        },

        /**
         * POST /bulk
         * Bulk create records
         */
        async bulkCreate(req, res, next) {
            try {
                const user = req.user || null;
                const records = req.body;

                if (!Array.isArray(records)) {
                    return sendError(res, 400, 'Request body must be an array');
                }

                if (records.length === 0) {
                    return sendError(res, 400, 'Request body cannot be empty');
                }

                if (records.length > 100) {
                    return sendError(res, 400, 'Maximum 100 records per bulk request');
                }

                const created = await service.bulkCreate(records, user);

                return sendResponse(res, 201, true, `${created.length} records created successfully`, created);
            } catch (err) {
                console.error('Bulk create error:', err);
                next(err);
            }
        },

        /**
         * GET /count
         * Count records with optional filters
         */
        async count(req, res, next) {
            try {
                const count = await service.count(req.query);
                return sendResponse(res, 200, true, 'OK', { count });
            } catch (err) {
                console.error('Count error:', err);
                next(err);
            }
        },

        /**
         * GET /:id/exists
         * Check if a record exists
         */
        async exists(req, res, next) {
            try {
                const { id } = req.params;
                const exists = await service.exists(id);
                return sendResponse(res, 200, true, 'OK', { exists });
            } catch (err) {
                console.error('Exists error:', err);
                next(err);
            }
        },

        /**
         * DELETE /clear
         * Bulk delete records based on query filters
         */
        async removeAll(req, res, next) {
            try {
                const user = req.user || null;
                const result = await service.removeAll(req.query, user);
                return sendResponse(res, 200, true, result.message, result);
            } catch (err) {
                console.error('Remove all error:', err);
                next(err);
            }
        }
    };
}

export default makeController;

