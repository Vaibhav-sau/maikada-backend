import { z } from "zod";

export const createBlogSchema = z.object({
  title: z.string().min(5),
  excerpt: z.string().optional(),
  content: z.string().min(100),
  coverImage: z.string().optional(),
  categoryId: z.string(),
  tags: z.array(z.string()),
});

export const updateBlogSchema = createBlogSchema.partial();