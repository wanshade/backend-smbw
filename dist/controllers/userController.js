"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserStats = exports.createUser = exports.deleteUser = exports.updateUser = exports.getUserById = exports.getAllUsers = void 0;
const database_1 = require("../utils/database");
const password_1 = require("../utils/password");
const getAllUsers = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const role = req.query.role;
        const isActive = req.query.isActive;
        const search = req.query.search;
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder || 'desc';
        const skip = (page - 1) * limit;
        const where = {};
        if (role) {
            where.role = role;
        }
        if (isActive !== undefined) {
            where.isActive = isActive === 'true';
        }
        if (search) {
            where.OR = [
                { username: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { fullName: { contains: search, mode: 'insensitive' } }
            ];
        }
        const [users, total] = await Promise.all([
            database_1.prisma.user.findMany({
                where,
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
                    updatedAt: true,
                    _count: {
                        select: {
                            news: true
                        }
                    }
                },
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit
            }),
            database_1.prisma.user.count({ where })
        ]);
        const totalPages = Math.ceil(total / limit);
        const response = {
            success: true,
            message: 'Users retrieved successfully',
            data: users.map(user => ({
                ...user,
                lastLoginAt: user.lastLoginAt || undefined,
                avatar: user.avatar || undefined,
                bio: user.bio || undefined,
                newsCount: user._count.news
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get all users error:', error);
        next(error);
    }
};
exports.getAllUsers = getAllUsers;
const getUserById = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const { id } = req.params;
        const user = await database_1.prisma.user.findUnique({
            where: { id },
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
                updatedAt: true,
                _count: {
                    select: {
                        news: true
                    }
                }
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
            message: 'User retrieved successfully',
            data: {
                ...user,
                lastLoginAt: user.lastLoginAt || undefined,
                avatar: user.avatar || undefined,
                bio: user.bio || undefined,
                newsCount: user._count.news
            }
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get user by ID error:', error);
        next(error);
    }
};
exports.getUserById = getUserById;
const updateUser = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const { id } = req.params;
        const { fullName, bio, role, avatar, isActive } = req.body;
        // Check if user exists
        const existingUser = await database_1.prisma.user.findUnique({
            where: { id }
        });
        if (!existingUser) {
            const response = {
                success: false,
                message: 'User not found',
                error: 'NOT_FOUND'
            };
            return res.status(404).json(response);
        }
        const updateData = {};
        if (fullName !== undefined)
            updateData.fullName = fullName;
        if (bio !== undefined)
            updateData.bio = bio;
        if (role !== undefined)
            updateData.role = role;
        if (avatar !== undefined)
            updateData.avatar = avatar;
        if (isActive !== undefined)
            updateData.isActive = isActive;
        const user = await database_1.prisma.user.update({
            where: { id },
            data: updateData,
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
            message: 'User updated successfully',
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
        console.error('Update user error:', error);
        next(error);
    }
};
exports.updateUser = updateUser;
const deleteUser = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const { id } = req.params;
        // Prevent self-deletion
        if (id === req.user.id) {
            const response = {
                success: false,
                message: 'You cannot delete your own account',
                error: 'FORBIDDEN'
            };
            return res.status(403).json(response);
        }
        // Check if user exists
        const existingUser = await database_1.prisma.user.findUnique({
            where: { id }
        });
        if (!existingUser) {
            const response = {
                success: false,
                message: 'User not found',
                error: 'NOT_FOUND'
            };
            return res.status(404).json(response);
        }
        await database_1.prisma.user.delete({
            where: { id }
        });
        const response = {
            success: true,
            message: 'User deleted successfully'
        };
        res.json(response);
    }
    catch (error) {
        console.error('Delete user error:', error);
        next(error);
    }
};
exports.deleteUser = deleteUser;
const createUser = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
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
        const response = {
            success: true,
            message: 'User created successfully',
            data: {
                ...user,
                lastLoginAt: user.lastLoginAt || undefined,
                avatar: user.avatar || undefined,
                bio: user.bio || undefined
            }
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Create user error:', error);
        next(error);
    }
};
exports.createUser = createUser;
const getUserStats = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const [totalUsers, activeUsers, adminUsers, editorUsers, regularUsers, recentUsers] = await Promise.all([
            database_1.prisma.user.count(),
            database_1.prisma.user.count({ where: { isActive: true } }),
            database_1.prisma.user.count({ where: { role: 'ADMIN' } }),
            database_1.prisma.user.count({ where: { role: 'EDITOR' } }),
            database_1.prisma.user.count({ where: { role: 'USER' } }),
            database_1.prisma.user.count({
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
                    }
                }
            })
        ]);
        const response = {
            success: true,
            message: 'User statistics retrieved successfully',
            data: {
                totalUsers,
                activeUsers,
                inactiveUsers: totalUsers - activeUsers,
                adminUsers,
                editorUsers,
                regularUsers,
                recentUsers
            }
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get user stats error:', error);
        next(error);
    }
};
exports.getUserStats = getUserStats;
//# sourceMappingURL=userController.js.map