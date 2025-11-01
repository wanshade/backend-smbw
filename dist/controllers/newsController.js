"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyNews = exports.getNewsStats = exports.searchNews = exports.deleteNews = exports.updateNews = exports.getNewsBySlug = exports.getNewsById = exports.getNews = exports.createNews = void 0;
const database_1 = require("../utils/database");
const createSlug = (title) => {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, '') // remove special characters
        .replace(/\s+/g, '-') // replace spaces with hyphens
        .replace(/-+/g, '-') // remove multiple hyphens
        .trim();
};
const createNews = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const { title, excerpt, content, featuredImage, category, tags, status } = req.body;
        // Generate unique slug
        let slug = createSlug(title);
        const existingNews = await database_1.prisma.news.findUnique({ where: { slug } });
        if (existingNews) {
            slug = `${slug}-${Date.now()}`;
        }
        const news = await database_1.prisma.news.create({
            data: {
                title,
                slug,
                excerpt,
                content,
                featuredImage,
                category,
                tags,
                status,
                authorId: req.user.id,
                publishedAt: status === 'PUBLISHED' ? new Date() : null
            },
            include: {
                author: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        avatar: true
                    }
                }
            }
        });
        const response = {
            success: true,
            message: 'News created successfully',
            data: news
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Create news error:', error);
        next(error);
    }
};
exports.createNews = createNews;
const getNews = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const category = req.query.category;
        const status = req.query.status || 'PUBLISHED';
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder || 'desc';
        const skip = (page - 1) * limit;
        const where = {};
        if (category) {
            where.category = category;
        }
        if (status) {
            where.status = status;
        }
        const [news, total] = await Promise.all([
            database_1.prisma.news.findMany({
                where,
                include: {
                    author: {
                        select: {
                            id: true,
                            username: true,
                            fullName: true,
                            avatar: true
                        }
                    }
                },
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit
            }),
            database_1.prisma.news.count({ where })
        ]);
        const totalPages = Math.ceil(total / limit);
        const response = {
            success: true,
            message: 'News retrieved successfully',
            data: news,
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
        console.error('Get news error:', error);
        next(error);
    }
};
exports.getNews = getNews;
const getNewsById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const news = await database_1.prisma.news.findUnique({
            where: { id },
            include: {
                author: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        avatar: true
                    }
                }
            }
        });
        if (!news) {
            const response = {
                success: false,
                message: 'News not found',
                error: 'NOT_FOUND'
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            message: 'News retrieved successfully',
            data: news
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get news by ID error:', error);
        next(error);
    }
};
exports.getNewsById = getNewsById;
const getNewsBySlug = async (req, res, next) => {
    try {
        const { slug } = req.params;
        const news = await database_1.prisma.news.findUnique({
            where: { slug },
            include: {
                author: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        avatar: true
                    }
                }
            }
        });
        if (!news) {
            const response = {
                success: false,
                message: 'News not found',
                error: 'NOT_FOUND'
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            message: 'News retrieved successfully',
            data: news
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get news by slug error:', error);
        next(error);
    }
};
exports.getNewsBySlug = getNewsBySlug;
const updateNews = async (req, res, next) => {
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
        const updateData = req.body;
        // Check if news exists and user has permission
        const existingNews = await database_1.prisma.news.findUnique({
            where: { id },
            include: { author: true }
        });
        if (!existingNews) {
            const response = {
                success: false,
                message: 'News not found',
                error: 'NOT_FOUND'
            };
            return res.status(404).json(response);
        }
        // Check if user is author or admin/editor
        const isAuthor = existingNews.authorId === req.user.id;
        const isAdminOrEditor = req.user.role === 'ADMIN' || req.user.role === 'EDITOR';
        if (!isAuthor && !isAdminOrEditor) {
            const response = {
                success: false,
                message: 'You can only edit your own news',
                error: 'FORBIDDEN'
            };
            return res.status(403).json(response);
        }
        // Update slug if title is changed
        if (updateData.title && updateData.title !== existingNews.title) {
            let newSlug = createSlug(updateData.title);
            const existingSlug = await database_1.prisma.news.findUnique({ where: { slug: newSlug } });
            if (existingSlug) {
                newSlug = `${newSlug}-${Date.now()}`;
            }
            updateData.slug = newSlug;
        }
        // Update publishedAt if status is being changed to PUBLISHED
        if (updateData.status === 'PUBLISHED' && existingNews.status !== 'PUBLISHED') {
            updateData.publishedAt = new Date();
        }
        const news = await database_1.prisma.news.update({
            where: { id },
            data: updateData,
            include: {
                author: {
                    select: {
                        id: true,
                        username: true,
                        fullName: true,
                        avatar: true
                    }
                }
            }
        });
        const response = {
            success: true,
            message: 'News updated successfully',
            data: news
        };
        res.json(response);
    }
    catch (error) {
        console.error('Update news error:', error);
        next(error);
    }
};
exports.updateNews = updateNews;
const deleteNews = async (req, res, next) => {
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
        // Check if news exists and user has permission
        const existingNews = await database_1.prisma.news.findUnique({
            where: { id }
        });
        if (!existingNews) {
            const response = {
                success: false,
                message: 'News not found',
                error: 'NOT_FOUND'
            };
            return res.status(404).json(response);
        }
        // Check if user is author or admin
        const isAuthor = existingNews.authorId === req.user.id;
        const isAdminOrEditor = req.user.role === 'ADMIN' || req.user.role === 'EDITOR';
        if (!isAuthor && !isAdminOrEditor) {
            const response = {
                success: false,
                message: 'You can only delete your own news',
                error: 'FORBIDDEN'
            };
            return res.status(403).json(response);
        }
        await database_1.prisma.news.delete({
            where: { id }
        });
        const response = {
            success: true,
            message: 'News deleted successfully'
        };
        res.json(response);
    }
    catch (error) {
        console.error('Delete news error:', error);
        next(error);
    }
};
exports.deleteNews = deleteNews;
const searchNews = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const category = req.query.category;
        const status = req.query.status || 'PUBLISHED';
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder || 'desc';
        const tags = req.query.tags; // comma-separated tags
        const skip = (page - 1) * limit;
        const where = {};
        if (status) {
            where.status = status;
        }
        if (category) {
            where.category = category;
        }
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { excerpt: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } }
            ];
        }
        if (tags) {
            const tagArray = tags.split(',').map(tag => tag.trim());
            where.tags = { hasSome: tagArray };
        }
        const [news, total] = await Promise.all([
            database_1.prisma.news.findMany({
                where,
                include: {
                    author: {
                        select: {
                            id: true,
                            username: true,
                            fullName: true,
                            avatar: true
                        }
                    }
                },
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit
            }),
            database_1.prisma.news.count({ where })
        ]);
        const totalPages = Math.ceil(total / limit);
        const response = {
            success: true,
            message: 'News search results retrieved successfully',
            data: news,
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
        console.error('Search news error:', error);
        next(error);
    }
};
exports.searchNews = searchNews;
const getNewsStats = async (req, res, next) => {
    try {
        if (!req.user) {
            const response = {
                success: false,
                message: 'Authentication required',
                error: 'UNAUTHORIZED'
            };
            return res.status(401).json(response);
        }
        const [totalNews, publishedNews, draftNews, archivedNews, myNews, recentNews, newsByCategory] = await Promise.all([
            database_1.prisma.news.count(),
            database_1.prisma.news.count({ where: { status: 'PUBLISHED' } }),
            database_1.prisma.news.count({ where: { status: 'DRAFT' } }),
            database_1.prisma.news.count({ where: { status: 'ARCHIVED' } }),
            database_1.prisma.news.count({ where: { authorId: req.user.id } }),
            database_1.prisma.news.count({
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
                    }
                }
            }),
            database_1.prisma.$queryRaw `
        SELECT category, COUNT(*) as count
        FROM "news"
        GROUP BY category
        ORDER BY count DESC
      `
        ]);
        const response = {
            success: true,
            message: 'News statistics retrieved successfully',
            data: {
                totalNews,
                publishedNews,
                draftNews,
                archivedNews,
                myNews,
                recentNews,
                newsByCategory: newsByCategory.map(item => ({ ...item, count: Number(item.count) }))
            }
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get news stats error:', error);
        next(error);
    }
};
exports.getNewsStats = getNewsStats;
const getMyNews = async (req, res, next) => {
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
        const status = req.query.status;
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder || 'desc';
        const skip = (page - 1) * limit;
        const where = {
            authorId: req.user.id
        };
        if (status) {
            where.status = status;
        }
        const [news, total] = await Promise.all([
            database_1.prisma.news.findMany({
                where,
                include: {
                    author: {
                        select: {
                            id: true,
                            username: true,
                            fullName: true,
                            avatar: true
                        }
                    }
                },
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit
            }),
            database_1.prisma.news.count({ where })
        ]);
        const totalPages = Math.ceil(total / limit);
        const response = {
            success: true,
            message: 'Your news retrieved successfully',
            data: news,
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
        console.error('Get my news error:', error);
        next(error);
    }
};
exports.getMyNews = getMyNews;
//# sourceMappingURL=newsController.js.map