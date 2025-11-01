import { News, Role, NewsStatus } from '@prisma/client';
import { Request } from 'express';
export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        username: string;
        role: Role;
    };
}
export interface CreateUserInput {
    email: string;
    username: string;
    password: string;
    fullName: string;
    role?: Role;
}
export interface LoginInput {
    email: string;
    password: string;
}
export interface CreateNewsInput {
    title: string;
    excerpt: string;
    content: string;
    featuredImage?: string;
    category: string;
    tags: string[];
    status: NewsStatus;
}
export interface UpdateNewsInput {
    title?: string;
    excerpt?: string;
    content?: string;
    featuredImage?: string;
    category?: string;
    tags?: string[];
    status?: NewsStatus;
    publishedAt?: Date;
}
export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
    token?: string;
}
export interface PaginationParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface UserResponse {
    id: string;
    email: string;
    username: string;
    fullName: string;
    role: Role;
    avatar?: string | null;
    bio?: string | null;
    isActive: boolean;
    lastLoginAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
export interface NewsResponse extends News {
    author: {
        id: string;
        username: string;
        fullName: string;
        avatar?: string;
    };
}
//# sourceMappingURL=index.d.ts.map