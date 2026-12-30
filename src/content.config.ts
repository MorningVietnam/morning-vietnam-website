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
    // Tuỳ chọn: ảnh ngang 16:9 cho thẻ bài ở /blog, ảnh chia sẻ mạng xã hội (og:image)
    // và ảnh đầu bài trên điện thoại. Bỏ trống thì mọi chỗ dùng coverImage như cũ.
    thumbnailImage: z.string().optional(),
    author: z.object({
      name: z.string(),
      role: z.string().optional(),
      avatar: z.string().optional(),
      quote: z.string().optional(),
    }),
    tags: z.array(z.string()).default([]),
    // Chủ đề theo nhu cầu khách (xem src/data/blog-topics.ts). Chủ đề đầu tiên = khối trên /blog.
    topics: z.array(z.enum(['trek-ride', 'culture-people', 'nature', 'plan-your-trip', 'behind-the-tour']))
      .nonempty().default(['plan-your-trip']),
    // Địa điểm trong bài (chữ thường, gạch nối) — dùng để gợi ý bài cùng nơi.
    places: z.array(z.string()).default([]),
    // Nhóm khách. Bài của nhóm nào chỉ được gợi ý cho người đọc nhóm đó.
    audience: z.enum(['all', 'pakistan-gulf']).default('all'),
    // Tối đa 3 tour đúng chủ đề hiện cuối bài. Chưa có tour phù hợp thì bỏ trống.
    relatedTours: z.array(z.string()).max(3).optional(),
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