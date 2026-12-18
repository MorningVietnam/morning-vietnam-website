import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    // Dòng phụ nhỏ hiển thị ngay dưới tiêu đề ở hero (tùy chọn). Cho phép HTML đơn giản.
    subtitle: z.string().optional(),
    excerpt: z.string(),
    category: z.enum(['travel-guides', 'deep-culture', 'behind-the-tour']),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    readTime: z.number().positive(),
    coverImage: z.string(),
    author: z.object({
      name: z.string(),
      role: z.string().optional(),
      avatar: z.string().optional(),
      quote: z.string().optional(),
    }),
    tags: z.array(z.string()).default([]),
    // FAQ dùng để sinh FAQPage schema (Google rich result + AI dễ trích Q&A).
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
    relatedTourSlug: z.string().optional(),
    // Nếu có: thanh CTA dính đáy bài dẫn thẳng sang WhatsApp với tin nhắn soạn sẵn này
    // (dùng cho tuyến bài visa Pakistan / Trung Đông).
    whatsappText: z.string().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };