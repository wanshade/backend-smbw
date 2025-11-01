"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuth = exports.requireRole = exports.authenticateToken = void 0;
const jwt_1 = require("../utils/jwt");
const authenticateToken = (req, res, next) => {
    // Try to get token from Authorization header first
    const authHeader = req.headers['authorization'];
    let token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    // If no token in header, try to get it from HttpOnly cookie
    if (!token) {
        token = req.cookies?.token;
    }
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access token is required',
            error: 'UNAUTHORIZED'
        });
    }
    try {
        const decoded = (0, jwt_1.verifyToken)(token);
        req.user = decoded;
        next();
    }
    catch (error) {
        return res.status(403).json({
            success: false,
            message: 'Invalid or expired token',
            error: 'FORBIDDEN'
        });
    }
};
exports.authenticateToken = authenticateToken;
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Insufficient permissions',
                error: 'FORBIDDEN'
            });
        }
        next();
    };
};
exports.requireRole = requireRole;
const optionalAuth = (req, res, next) => {
    // Try to get token from Authorization header first
    const authHeader = req.headers['authorization'];
    let token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    // If no token in header, try to get it from HttpOnly cookie
    if (!token) {
        token = req.cookies?.token;
    }
    if (token) {
        try {
            const decoded = (0, jwt_1.verifyToken)(token);
            req.user = decoded;
        }
        catch (error) {
            // Token is invalid, but we don't return an error for optional auth
            // Just continue without setting req.user
        }
    }
    next();
};
exports.optionalAuth = optionalAuth;
//# sourceMappingURL=auth.js.map