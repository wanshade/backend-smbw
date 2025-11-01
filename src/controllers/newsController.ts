import { Response, NextFunction } from 'express';
import { prisma } from '../utils/database';
import { AuthRequest, ApiResponse, NewsResponse, CreateNewsInput, UpdateNewsInput, PaginationParams, PaginatedResponse } from '../types';

const createSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '') // remove special characters
    .replace(/\s+/g, '-') // replace spaces with hyphens
    .replace(/-+/g, '-') // remove multiple hyphens
    .trim();
};

export const createNews = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      };
      return res.status(401).json(response);
    }

    const { title, excerpt, content, featuredImage, category, tags, status }: CreateNewsInput = req.body;

    // Generate unique slug
    let slug = createSlug(title);
    const existingNews = await prisma.news.findUnique({ where: { slug } });

    if (existingNews) {
      slug = `${slug}-${Date.now()}`;
    }

    const news = await prisma.news.create({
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

    const response: ApiResponse<NewsResponse> = {
      success: true,
      message: 'News created successfully',
      data: news as NewsResponse
    };

    res.status(201).json(response);

  } catch (error) {
    console.error('Create news error:', error);
    next(error);
  }
};

export const getNews = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const category = req.query.category as string;
    const status = req.query.status as string || 'PUBLISHED';
    const sortBy = req.query.sortBy as string || 'createdAt';
    const sortOrder = req.query.sortOrder as 'asc' | 'desc' || 'desc';

    const skip = (page - 1) * limit;

    const where: any = {};

    if (category) {
      where.category = category;
    }

    if (status) {
      where.status = status;
    }

    const [news, total] = await Promise.all([
      prisma.news.findMany({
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
      prisma.news.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    const response: PaginatedResponse<NewsResponse> = {
      success: true,
      message: 'News retrieved successfully',
      data: news as NewsResponse[],
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    };

    res.json(response);

  } catch (error) {
    console.error('Get news error:', error);
    next(error);
  }
};

export const getNewsById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const news = await prisma.news.findUnique({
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
      const response: ApiResponse = {
        success: false,
        message: 'News not found',
        error: 'NOT_FOUND'
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<NewsResponse> = {
      success: true,
      message: 'News retrieved successfully',
      data: news as NewsResponse
    };

    res.json(response);

  } catch (error) {
    console.error('Get news by ID error:', error);
    next(error);
  }
};

export const getNewsBySlug = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;

    const news = await prisma.news.findUnique({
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
      const response: ApiResponse = {
        success: false,
        message: 'News not found',
        error: 'NOT_FOUND'
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<NewsResponse> = {
      success: true,
      message: 'News retrieved successfully',
      data: news as NewsResponse
    };

    res.json(response);

  } catch (error) {
    console.error('Get news by slug error:', error);
    next(error);
  }
};

export const updateNews = async (req: AuthRequest, res: Response, next: NextFunction) => {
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
    const updateData: UpdateNewsInput = req.body;

    // Check if news exists and user has permission
    const existingNews = await prisma.news.findUnique({
      where: { id },
      include: { author: true }
    });

    if (!existingNews) {
      const response: ApiResponse = {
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
      const response: ApiResponse = {
        success: false,
        message: 'You can only edit your own news',
        error: 'FORBIDDEN'
      };
      return res.status(403).json(response);
    }

    // Update slug if title is changed
    if (updateData.title && updateData.title !== existingNews.title) {
      let newSlug = createSlug(updateData.title);
      const existingSlug = await prisma.news.findUnique({ where: { slug: newSlug } });

      if (existingSlug) {
        newSlug = `${newSlug}-${Date.now()}`;
      }

      (updateData as any).slug = newSlug;
    }

    // Update publishedAt if status is being changed to PUBLISHED
    if (updateData.status === 'PUBLISHED' && existingNews.status !== 'PUBLISHED') {
      updateData.publishedAt = new Date() as any;
    }

    const news = await prisma.news.update({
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

    const response: ApiResponse<NewsResponse> = {
      success: true,
      message: 'News updated successfully',
      data: news as NewsResponse
    };

    res.json(response);

  } catch (error) {
    console.error('Update news error:', error);
    next(error);
  }
};

export const deleteNews = async (req: AuthRequest, res: Response, next: NextFunction) => {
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

    // Check if news exists and user has permission
    const existingNews = await prisma.news.findUnique({
      where: { id }
    });

    if (!existingNews) {
      const response: ApiResponse = {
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
      const response: ApiResponse = {
        success: false,
        message: 'You can only delete your own news',
        error: 'FORBIDDEN'
      };
      return res.status(403).json(response);
    }

    await prisma.news.delete({
      where: { id }
    });

    const response: ApiResponse = {
      success: true,
      message: 'News deleted successfully'
    };

    res.json(response);

  } catch (error) {
    console.error('Delete news error:', error);
    next(error);
  }
};

export const searchNews = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string || '';
    const category = req.query.category as string;
    const status = req.query.status as string || 'PUBLISHED';
    const sortBy = req.query.sortBy as string || 'createdAt';
    const sortOrder = req.query.sortOrder as 'asc' | 'desc' || 'desc';
    const tags = req.query.tags as string; // comma-separated tags

    const skip = (page - 1) * limit;

    const where: any = {};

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
      prisma.news.findMany({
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
      prisma.news.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    const response: PaginatedResponse<NewsResponse> = {
      success: true,
      message: 'News search results retrieved successfully',
      data: news as NewsResponse[],
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    };

    res.json(response);

  } catch (error) {
    console.error('Search news error:', error);
    next(error);
  }
};

export const getNewsStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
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
      totalNews,
      publishedNews,
      draftNews,
      archivedNews,
      myNews,
      recentNews,
      newsByCategory
    ] = await Promise.all([
      prisma.news.count(),
      prisma.news.count({ where: { status: 'PUBLISHED' } }),
      prisma.news.count({ where: { status: 'DRAFT' } }),
      prisma.news.count({ where: { status: 'ARCHIVED' } }),
      prisma.news.count({ where: { authorId: req.user.id } }),
      prisma.news.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
          }
        }
      }),
      prisma.$queryRaw<Array<{ category: string; count: bigint }>>`
        SELECT category, COUNT(*) as count
        FROM "news"
        GROUP BY category
        ORDER BY count DESC
      `
    ]);

    const response: ApiResponse = {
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

  } catch (error) {
    console.error('Get news stats error:', error);
    next(error);
  }
};

export const getMyNews = async (req: AuthRequest, res: Response, next: NextFunction) => {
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
    const status = req.query.status as string;
    const sortBy = req.query.sortBy as string || 'createdAt';
    const sortOrder = req.query.sortOrder as 'asc' | 'desc' || 'desc';

    const skip = (page - 1) * limit;

    const where: any = {
      authorId: req.user.id
    };

    if (status) {
      where.status = status;
    }

    const [news, total] = await Promise.all([
      prisma.news.findMany({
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
      prisma.news.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    const response: PaginatedResponse<NewsResponse> = {
      success: true,
      message: 'Your news retrieved successfully',
      data: news as NewsResponse[],
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    };

    res.json(response);

  } catch (error) {
    console.error('Get my news error:', error);
    next(error);
  }
};