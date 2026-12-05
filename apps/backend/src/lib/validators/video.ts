import { z } from 'zod';

export const videoQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
  search: z.string().optional().default(''),
  category: z.string().optional().default(''),
  source: z.string().optional().default(''),
  sort: z.enum(['page_desc', 'page_asc', 'newest', 'oldest', 'title_asc', 'title_desc']).default('page_desc'),
  order: z.enum(['asc', 'desc']).optional()
});

export const idParamSchema = z.coerce.number().int().positive();

export const searchQuerySchema = z.object({
  q: z.string().min(1, 'Search query cannot be empty').max(200)
});

export const favoriteBodySchema = z.object({
  videoId: z.number().int().positive(),
  notes: z.string().max(500).optional()
});

export const historyBodySchema = z.object({
  videoId: z.number().int().positive(),
  progressSeconds: z.number().nonnegative().optional()
});
