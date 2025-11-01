"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.updatePassword = exports.updateProfile = exports.getProfile = exports.login = exports.register = void 0;
const database_1 = require("../utils/database");
const password_1 = require("../utils/password");
const jwt_1 = require("../utils/jwt");
const register = async (req, res, next) => {
    try {
        const { email, username, password, fullName, role = 'USER' } = req.body;
        // Check if user already exists
        const existingUser = await database_1.prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { username }
                ]
            }
        });
        if (existingUser) {
            const response = {
                success: false,
                message: existingUser.email === email ? 'Email already registered' : 'Username already taken',
                error: 'CONFLICT'
            };
            return res.status(409).json(response);
        }
        // Hash password
        const hashedPassword = await (0, password_1.hashPassword)(password);
        // Create user
        const user = await database_1.prisma.user.create({
            data: {
                email,
                username,
                password: hashedPassword,
                fullName,
                role
            },
            select: {
                id: true,
                email: true,
                username: true,
                fullName: true,
                role: true,
                avatar: true,
                bio: true,
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
                updatedAt: true
            }
        });
        // Generate token
        const token = (0, jwt_1.generateToken)({
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role
        });
        const response = {
            success: true,
            message: 'User registered successfully',
            data: {
                ...user,
                lastLoginAt: user.lastLoginAt || undefined
            },
            token
        };
        res.status(201)
            .header('Authorization', `Bearer ${token}`)
            .cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })
            .json(response);
    }
    catch (error) {
        console.error('Registration error:', error);
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        // Find user
        const user = await database_1.prisma.user.findUnique({
            where: { email }
        });
        if (!user) {
            const response = {
                success: false,
                message: 'Invalid email or password',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        // Check if user is active
        if (!user.isActive) {
            const response = {
                success: false,
                message: 'Account is deactivated',
                error: 'FORBIDDEN'
            };
            return res.status(403).json(response);
        }
        // Verify password
        const isValidPassword = await (0, password_1.comparePassword)(password, user.password);
        if (!isValidPassword) {
            const response = {
                success: false,
                message: 'Invalid email or password',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        // Update last login
        await database_1.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() }
        });
        // Generate token
        const token = (0, jwt_1.generateToken)({
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role
        });
        const userResponse = {
            id: user.id,
            email: user.email,
            username: user.username,
            fullName: user.fullName,
            role: user.role,
            avatar: user.avatar || undefined,
            bio: user.bio || undefined,
            isActive: user.isActive,
            lastLoginAt: new Date(),
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        };
        const response = {
            success: true,
            message: 'Login successful',
            data: userResponse,
            token
        };
        res.header('Authorization', `Bearer ${token}`)
            .cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })
            .json(response);
    }
    catch (error) {
        console.error('Login error:', error);
        next(error);
    }
};
exports.login = login;
const getProfile = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const user = await database_1.prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                email: true,
                username: true,
                fullName: true,
                role: true,
                avatar: true,
                bio: true,
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
                updatedAt: true
            }
        });
        if (!user) {
            const response = {
                success: false,
                message: 'User not found',
                error: 'NOT_FOUND'
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            message: 'Profile retrieved successfully',
            data: {
                ...user,
                lastLoginAt: user.lastLoginAt || undefined,
                avatar: user.avatar || undefined,
                bio: user.bio || undefined
            }
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get profile error:', error);
        next(error);
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const { fullName, bio, avatar } = req.body;
        const user = await database_1.prisma.user.update({
            where: { id: req.user.id },
            data: {
                ...(fullName && { fullName }),
                ...(bio !== undefined && { bio }),
                ...(avatar !== undefined && { avatar })
            },
            select: {
                id: true,
                email: true,
                username: true,
                fullName: true,
                role: true,
                avatar: true,
                bio: true,
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
                updatedAt: true
            }
        });
        const response = {
            success: true,
            message: 'Profile updated successfully',
            data: {
                ...user,
                lastLoginAt: user.lastLoginAt || undefined,
                avatar: user.avatar || undefined,
                bio: user.bio || undefined
            }
        };
        res.json(response);
    }
    catch (error) {
        console.error('Update profile error:', error);
        next(error);
    }
};
exports.updateProfile = updateProfile;
const updatePassword = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            const response = {
                success: false,
                message: 'Current password and new password are required',
                error: 'VALIDATION_ERROR'
            };
            return res.status(400).json(response);
        }
        // Get user with password
        const user = await database_1.prisma.user.findUnique({
            where: { id: req.user.id }
        });
        if (!user) {
            const response = {
                success: false,
                message: 'User not found',
                error: 'NOT_FOUND'
            };
            return res.status(404).json(response);
        }
        // Verify current password
        const isValidPassword = await (0, password_1.comparePassword)(currentPassword, user.password);
        if (!isValidPassword) {
            const response = {
                success: false,
                message: 'Current password is incorrect',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        // Hash new password
        const hashedPassword = await (0, password_1.hashPassword)(newPassword);
        // Update password
        await database_1.prisma.user.update({
            where: { id: req.user.id },
            data: { password: hashedPassword }
        });
        const response = {
            success: true,
            message: 'Password updated successfully'
        };
        res.json(response);
    }
    catch (error) {
        console.error('Update password error:', error);
        next(error);
    }
};
exports.updatePassword = updatePassword;
const logout = async (req, res, next) => {
    try {
        // Clear the HttpOnly cookie
        const response = {
            success: true,
            message: 'Logout successful'
        };
        res.clearCookie('token')
            .json(response);
    }
    catch (error) {
        console.error('Logout error:', error);
        next(error);
    }
};
exports.logout = logout;
//# sourceMappingURL=authController.js.map