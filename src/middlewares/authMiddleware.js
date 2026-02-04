import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import models from '../models/index.js';

// Unified catch block handler
const handleAuthError = (res, err) => {
    console.error('Auth Middleware Error:', err);
    return res.status(401).json({ success: false, message: 'Unauthorized: Invalid token or identity' });
};

export const authenticate = async (req, res, next) => {
    const token = req.headers['authorization']?.replace('Bearer ', '') || req.headers['x-access-token'];
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized: No token provided' });

    try {
        const decoded = jwt.verify(token, config.jwt.secret);

        if (decoded.type === 'employee') {
            const employee = await models.Employee.findOne({
                where: { Id: decoded.id },
                include: [{ model: models.AdminRole, as: 'AdminRole' }]
            });
            if (!employee) return res.status(401).json({ success: false, message: 'Unauthorized: Employee not found' });
            req.user = employee;
            req.userType = 'employee';
        } else {
            const user = await models.User.findOne({ where: { Id: decoded.id } });
            if (!user) {
                // Try Employee as fallback for old tokens or ambiguous IDs
                const employee = await models.Employee.findOne({ where: { Id: decoded.id } });
                if (employee) {
                    req.user = employee;
                    req.userType = 'employee';
                    return next();
                }
                return res.status(401).json({ success: false, message: 'Unauthorized: identity not found' });
            }
            req.user = user;
            req.userType = 'user';
        }
        next();
    } catch (err) {
        return handleAuthError(res, err);
    }
};

export const authenticateAdmin = async (req, res, next) => {
    const token = req.headers['authorization']?.replace('Bearer ', '') || req.headers['x-access-token'];
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized: No token provided' });

    try {
        const decoded = jwt.verify(token, config.jwt.secret);

        // Add employee info to request
        const employee = await models.Employee.findOne({
            where: { Id: decoded.id },
            include: [{
                model: models.AdminRole,
                as: 'AdminRole'
            }]
        });

        if (!employee) return res.status(401).json({ success: false, message: 'Unauthorized: Employee not found' });

        req.user = employee; // Attach to req.user for consistency, or req.employee
        req.userType = 'employee';
        next();
    } catch (err) {
        return handleAuthError(res, err);
    }
};

// Unified authenticator for generic resources
export const authenticateAny = async (req, res, next) => {
    const token = req.headers['authorization']?.replace('Bearer ', '') || req.headers['x-access-token'];
    // For now, if no token, we can proceed as anonymous or fail. 
    if (!token) return next();

    try {
        const decoded = jwt.verify(token, config.jwt.secret);

        let user = null;

        if (decoded.type === 'employee') {
            user = await models.Employee.findOne({
                where: { Id: decoded.id },
                include: [{ model: models.AdminRole, as: 'AdminRole' }]
            });
        } else {
            // Try User
            user = await models.User.findOne({ where: { Id: decoded.id } });
            // Fallback if not found or token has old structure
            if (!user) {
                user = await models.Employee.findOne({
                    where: { Id: decoded.id },
                    include: [{ model: models.AdminRole, as: 'AdminRole' }]
                });
            }
        }

        if (user) {

            req.user = user;
        }
        next();
    } catch (err) {
        next();
    }
};
