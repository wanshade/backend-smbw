import { Response, NextFunction } from 'express';
import { prisma } from '../utils/database';
import { hashPassword } from '../utils/password';
import { AuthRequest, ApiResponse, UserResponse, PaginationParams, PaginatedResponse } from '../types';
import { Role } from '@prisma/client';

export const getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      };
      return res.status(401).json(response);
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const role = req.query.role as string;
    const isActive = req.query.isActive;
    const search = req.query.search as string;
    const sortBy = req.query.sortBy as string || 'createdAt';
    const sortOrder = req.query.sortOrder as 'asc' | 'desc' || 'desc';

    const skip = (page - 1) * limit;

    const where: any = {};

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
      prisma.user.findMany({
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
      prisma.user.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    const response: PaginatedResponse<UserResponse & { newsCount: number }> = {
      success: true,
      message: 'Users retrieved successfully',
      data: users.map(user => ({
        ...user,
        lastLoginAt: user.lastLoginAt || undefined,
        avatar: user.avatar || undefined,
        bio: user.bio || undefined,
        newsCount: user._count.news
      })) as any,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    };

    res.json(response);

  } catch (error) {
    console.error('Get all users error:', error);
    next(error);
  }
};

export const getUserById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      };
      return res.status(401).json(response);
    }

    const { id } = req.params;

    const user = await prisma.user.findUnique({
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
      const response: ApiResponse = {
        success: false,
        message: 'User not found',
        error: 'NOT_FOUND'
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<UserResponse & { newsCount: number }> = {
      success: true,
      message: 'User retrieved successfully',
      data: {
        ...user,
        lastLoginAt: user.lastLoginAt || undefined,
        avatar: user.avatar || undefined,
        bio: user.bio || undefined,
        newsCount: user._count.news
      } as any
    };

    res.json(response);

  } catch (error) {
    console.error('Get user by ID error:', error);
    next(error);
  }
};

export const updateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      };
      return res.status(401).json(response);
    }

    const { id } = req.params;
    const { fullName, bio, role, avatar, isActive } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      const response: ApiResponse = {
        success: false,
        message: 'User not found',
        error: 'NOT_FOUND'
      };
      return res.status(404).json(response);
    }

    const updateData: any = {};
    if (fullName !== undefined) updateData.fullName = fullName;
    if (bio !== undefined) updateData.bio = bio;
    if (role !== undefined) updateData.role = role;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (isActive !== undefined) updateData.isActive = isActive;

    const user = await prisma.user.update({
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

    const response: ApiResponse<UserResponse> = {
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

  } catch (error) {
    console.error('Update user error:', error);
    next(error);
  }
};

export const deleteUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      };
      return res.status(401).json(response);
    }

    const { id } = req.params;

    // Prevent self-deletion
    if (id === req.user.id) {
      const response: ApiResponse = {
        success: false,
        message: 'You cannot delete your own account',
        error: 'FORBIDDEN'
      };
      return res.status(403).json(response);
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      const response: ApiResponse = {
        success: false,
        message: 'User not found',
        error: 'NOT_FOUND'
      };
      return res.status(404).json(response);
    }

    await prisma.user.delete({
      where: { id }
    });

    const response: ApiResponse = {
      success: true,
      message: 'User deleted successfully'
    };

    res.json(response);

  } catch (error) {
    console.error('Delete user error:', error);
    next(error);
  }
};

export const createUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      };
      return res.status(401).json(response);
    }

    const { email, username, password, fullName, role = 'USER' } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    });

    if (existingUser) {
      const response: ApiResponse = {
        success: false,
        message: existingUser.email === email ? 'Email already registered' : 'Username already taken',
        error: 'CONFLICT'
      };
      return res.status(409).json(response);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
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

    const response: ApiResponse<UserResponse> = {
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

  } catch (error) {
    console.error('Create user error:', error);
    next(error);
  }
};

export const getUserStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      };
      return res.status(401).json(response);
    }

    const [
      totalUsers,
      activeUsers,
      adminUsers,
      editorUsers,
      regularUsers,
      recentUsers
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.user.count({ where: { role: 'EDITOR' } }),
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        }
      })
    ]);

    const response: ApiResponse = {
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

  } catch (error) {
    console.error('Get user stats error:', error);
    next(error);
  }
};