export function authorize(roles = []) {
    return (req, res, next) => {
        const user = req.user;
        if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' });

        // Normalize User Role: It could be a direct property or nested object (AdminRole)
        let userRole = user.Role;
        if (user.AdminRole && user.AdminRole.Name) {
            userRole = user.AdminRole.Name;
        }

        // If no specific roles required, or user has one of the required roles
        if (roles.length && !roles.includes(userRole)) {
            console.warn(`Access Denied: User role '${userRole}' not in [${roles.join(', ')}]`);
            return res.status(403).json({ success: false, message: 'Forbidden: Insufficient permissions' });
        }
        next();
    };
}
