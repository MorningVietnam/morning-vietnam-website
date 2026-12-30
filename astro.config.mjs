// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

// Chốt an toàn: trên Vercel, thiếu khóa Lark thì DỪNG deploy (web cũ vẫn chạy),
// thay vì đưa lên một bản có form liên hệ bị hỏng mà không ai biết.
if (process.env.VERCEL && !process.env.LARK_APP_SECRET) {
  throw new Error('Thieu bien LARK_APP_SECRET. Vao Vercel → Settings → Environment Variables de them, roi deploy lai.');
}

export default defineConfig({
  site: 'https://morningvietnam.co',

  // URL KHÔNG có dấu '/' cuối (/tours/lai-chau-loop, không phải /tours/lai-chau-loop/).
  // Giữ đồng bộ với vercel.json (trailingSlash: false) và canonical trong BaseLayout.
  // Đừng đổi lại: 2 dạng URL song song làm Google tách 1 trang thành 2 (GSC 12/2026).
  trailingSlash: 'never',

  // ── Đa ngôn ngữ ─────────────────────────────────────────────────────────
  // 'en' là mặc định và KHÔNG có prefix → mọi URL tiếng Anh hiện tại giữ
  // nguyên (/tours, /contact...). Không mất SEO đã có.
  // 'vi' nằm dưới /vi/ (vd: /vi/tours). Thêm ngôn ngữ mới sau này chỉ cần
  // thêm mã vào mảng locales + tạo file từ điển tương ứng trong src/i18n/.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'vi'],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },

  integrations: [
    // gfm: true BẮT BUỘC — từ Astro 6.4, `markdown.gfm` không còn giá trị mặc định,
    // còn @astrojs/mdx 5.0.x lại đọc đúng giá trị đó → GFM bị tắt ngầm và mọi
    // bảng markdown (| a | b |) trong blog hiện thành chữ thô. Khai báo rõ ở đây
    // để bảng luôn render, kể cả khi nâng cấp Astro/MDX lần sau.
    mdx({ gfm: true }),
    sitemap({
      // Khai báo ngôn ngữ để sitemap tự sinh thẻ hreflang cho Google —
      // đây là thứ giúp Google hiểu /tours và /vi/tours là cùng 1 trang.
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          vi: 'vi',
        },
      },
      // Loại trừ tour comingSoon (đang R&D, nội dung chưa hoàn chỉnh).
      // /catalogue/* GIỮ LẠI cho SEO B2B ("Vietnam travel agent catalogue").
      filter: (page) => {
        const url = new URL(page);
        // Bỏ tiền tố ngôn ngữ (/vi) để luật lọc áp dụng cho MỌI ngôn ngữ
        const path = url.pathname.replace(/^\/(vi)(?=\/|$)/, '') || '/';
        const comingSoonSlugs = [
          'ninh-binh-in-a-new-way',
          'cat-ba-not-just-sea',
          'central-vietnam',
          'central-highlands',
          'mekong-delta',
          'south-vietnam', // trang chuyển hướng (noindex) → không đưa vào sitemap
        ];
        if (comingSoonSlugs.some(s => path === `/tours/${s}` || path === `/tours/${s}/`)) {
          return false;
        }
        return true;
      },
      // Ưu tiên trang chủ + tours cao hơn trang phụ.
      // Astro sinh URL với trailing slash → strip để compare nhất quán.
      serialize(item) {
        const raw = new URL(item.url).pathname.replace(/^\/(vi)(?=\/|$)/, '') || '/';
        const path = raw === '/' ? '/' : raw.replace(/\/$/, '');
        if (path === '/') {
          item.priority = 1.0;
          item.changefreq = 'weekly';
        } else if (path.startsWith('/tours')) {
          item.priority = 0.9;
          item.changefreq = 'weekly';
        } else if (path.startsWith('/catalogue')) {
          // B2B nhưng vẫn quan trọng cho SEO partner-facing
          item.priority = 0.7;
          item.changefreq = 'monthly';
        } else if (path.startsWith('/explore')) {
          item.priority = 0.7;
          item.changefreq = 'monthly';
        } else if (path === '/contact') {
          item.priority = 0.6;
          item.changefreq = 'monthly';
        } else {
          // privacy-policy, terms-and-conditions
          item.priority = 0.3;
          item.changefreq = 'yearly';
        }
        return item;
      },
    }),
  ],
});
