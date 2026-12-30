/**
 * Chủ đề của trang Journal — phân theo NHU CẦU của khách, không theo ngày đăng.
 * Mỗi bài khai báo `topics` trong phần đầu file .mdx; chủ đề ĐẦU TIÊN quyết định
 * bài nằm ở khối nào trên /blog. Khối/nút nào chưa có bài thì tự ẩn.
 * Thứ tự dưới đây = thứ tự hiển thị trên /blog.
 */
import type { CollectionEntry } from 'astro:content';

export const BLOG_TOPICS = {
  'trek-ride': {
    label: 'Trek & Ride',
    blurb: 'Summits, forest trails and motorbike loops, for days you earn with your legs.',
    seoDescription: 'Trekking and motorbike guides for northern Vietnam from local hosts: summit routes, difficulty, seasons and which loop to ride.',
  },
  'culture-people': {
    label: 'Culture & People',
    blurb: 'The villages, families and stories behind the places we take you.',
    seoDescription: 'Stories about the villages, ethnic communities and people of northern Vietnam, told by local hosts and guest writers.',
  },
  'nature': {
    label: 'Nature',
    blurb: 'Cloud seas, rice seasons and old forests, and when to catch them.',
    seoDescription: 'When to see cloud seas, rice harvest terraces and rhododendron forests in northern Vietnam, season by season.',
  },
  'plan-your-trip': {
    label: 'Plan your trip',
    blurb: 'Timing, costs and visas, including guides for travellers from Pakistan and the Gulf.',
    seoDescription: 'Plan a Vietnam trip: best time to go, what it costs, how to choose a region and visa guides for travellers from Pakistan and the Gulf.',
  },
  'behind-the-tour': {
    label: 'Meet the team',
    blurb: 'The hosts, and how and why we built what we built.',
    seoDescription: 'Meet the Morning Vietnam team and see how we design trips, scout routes and build the Unlock challenge.',
  },
} as const;

export type BlogTopic = keyof typeof BLOG_TOPICS;
export const TOPIC_KEYS = Object.keys(BLOG_TOPICS) as BlogTopic[];

type Post = CollectionEntry<'blog'>;

export const mainTopic = (post: Post): BlogTopic => post.data.topics[0];

/** Mới nhất trước; cùng ngày thì bài dài (thường là bài chính của cụm) lên trước. */
export const byNewest = (a: Post, b: Post) =>
  b.data.publishedAt.getTime() - a.data.publishedAt.getTime() || b.data.readTime - a.data.readTime;

/** "Đinh Hồng Dương" → "dinh-hong-duong" */
export const authorSlug = (name: string) =>
  name
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Bài gợi ý cuối trang: chỉ trong CÙNG nhóm khách (audience), ưu tiên cùng địa điểm
 * rồi đến cùng chủ đề. Thiếu thì bù bằng bài mới nhất của nhóm đó.
 */
export function relatedPosts(post: Post, all: Post[], count = 3): Post[] {
  const shared = (a: readonly string[], b: readonly string[]) => a.filter(x => b.includes(x)).length;
  const score = (p: Post) =>
    3 * shared(p.data.places, post.data.places) + 2 * shared(p.data.topics, post.data.topics);

  return all
    .filter(p => p.id !== post.id && p.data.audience === post.data.audience)
    .sort((a, b) => score(b) - score(a) || byNewest(a, b))
    .slice(0, count);
}
