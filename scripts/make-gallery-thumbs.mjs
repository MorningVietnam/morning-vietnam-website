#!/usr/bin/env node
/**
 * Tạo ảnh thumbnail nhỏ cho gallery trang tour.
 *
 * Vì sao: ô thumbnail chỉ 80×80px nhưng trước đây tải nguyên ảnh gốc
 * (300–700KB/ảnh × ~17 ảnh) → trang tour trên máy tính nặng ~6MB.
 *
 * - Quét public/tours/**, tạo bản 160×160 (đủ nét cho màn Retina) dạng webp
 *   vào public/thumbs/tours/... (cùng đường dẫn, đuôi .webp).
 * - Chạy tự động trước mỗi lần build (npm "prebuild") → tour mới thêm ảnh
 *   là tự có thumb, không cần làm tay. Bỏ qua ảnh đã có thumb mới hơn ảnh gốc.
 * - public/thumbs/ được commit vào git (nhẹ, ~2–3MB) để chắc chắn có trên Vercel
 *   kể cả khi Vercel không chạy "prebuild". Xoá đi vẫn sinh lại được.
 * - Template [slug].astro chỉ dùng thumb nếu file tồn tại, không thì dùng ảnh gốc.
 */
import { readdir, stat, mkdir } from 'node:fs/promises';
import { join, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'public', 'tours');
const OUT = join(ROOT, 'public', 'thumbs', 'tours');
const IMG = /\.(webp|jpe?g|png)$/i;

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (IMG.test(e.name)) yield p;
  }
}

let made = 0, skipped = 0, failed = 0;
for await (const file of walk(SRC)) {
  const rel = relative(SRC, file);
  const out = join(OUT, rel.slice(0, -extname(rel).length) + '.webp');
  try {
    const [s, o] = await Promise.all([stat(file), stat(out).catch(() => null)]);
    if (o && o.mtimeMs >= s.mtimeMs) { skipped++; continue; }
    await mkdir(dirname(out), { recursive: true });
    await sharp(file).rotate().resize(160, 160, { fit: 'cover' }).webp({ quality: 72 }).toFile(out);
    made++;
  } catch (err) {
    failed++;
    console.warn(`[thumbs] bỏ qua ${rel}: ${err.message}`);
  }
}
console.log(`[thumbs] tạo mới ${made}, giữ nguyên ${skipped}, lỗi ${failed}`);
