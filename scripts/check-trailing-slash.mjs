#!/usr/bin/env node
/**
 * Chốt chặn: site dùng URL KHÔNG có '/' cuối. Chạy tự động sau mỗi lần build
 * (npm "postbuild"). Nếu thấy canonical, hreflang, og:url, sitemap hay link nội bộ
 * có '/' cuối thì báo lỗi và dừng build → không deploy được bản sai.
 *
 * Vì sao: 12/2026 GSC cho thấy Google tính /tours/x và /tours/x/ là 2 trang,
 * chia nhỏ click/hiển thị. Vercel đã redirect 308, nhưng tín hiệu trong HTML
 * cũng phải thống nhất.
 *
 * Gặp lỗi: bỏ dấu '/' cuối ở đường link được báo (thường trong file .mdx hoặc tours.ts).
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const DIST = join(process.cwd(), 'dist');
const SITE = 'https://morningvietnam.co';
const errors = [];

// Đường dẫn nội bộ có '/' cuối (trừ trang chủ '/'). Bỏ qua file tĩnh và thư mục ảnh.
const bad = (url) => {
  let path = url;
  if (path.startsWith(SITE)) path = path.slice(SITE.length);
  else if (/^https?:\/\//.test(path)) return false;      // link ngoài → bỏ qua
  if (!path.startsWith('/') || path.startsWith('//')) return false;
  path = path.split(/[?#]/)[0];
  return path.length > 1 && path.endsWith('/');
};

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

for await (const file of walk(DIST)) {
  const rel = relative(DIST, file);
  if (file.endsWith('.html')) {
    const html = await readFile(file, 'utf8');
    for (const m of html.matchAll(/<(?:a|link)\b[^>]*\bhref="([^"]+)"/g)) {
      if (bad(m[1])) errors.push(`${rel}: href="${m[1]}"`);
    }
    for (const m of html.matchAll(/<meta\s+property="og:url"\s+content="([^"]+)"/g)) {
      if (bad(m[1])) errors.push(`${rel}: og:url="${m[1]}"`);
    }
  } else if (/sitemap.*\.xml$/.test(file)) {
    const xml = await readFile(file, 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>|href="([^"]+)"/g)) {
      const u = m[1] || m[2];
      if (u.endsWith('.xml')) continue;
      if (bad(u)) errors.push(`${rel}: ${u}`);
    }
  }
}

if (errors.length) {
  const uniq = [...new Set(errors)];
  console.error(`\n✗ [trailing-slash] ${uniq.length} URL có dấu '/' ở cuối. Quy ước site: không có '/' cuối.`);
  for (const e of uniq.slice(0, 40)) console.error('  - ' + e);
  if (uniq.length > 40) console.error(`  … và ${uniq.length - 40} chỗ khác`);
  process.exit(1);
}
console.log("[trailing-slash] OK: không có URL nội bộ nào có '/' cuối.");
