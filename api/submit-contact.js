// Khóa bí mật KHÔNG viết trong code: khai báo ở Vercel → Settings → Environment Variables.
const APP_ID = 'cli_aab49c889bf85e17';
const APP_SECRET = process.env.LARK_APP_SECRET;
const BASE_ID = 'OdUNbYniEa7qZFsHZAzjO1mLphb';
const TABLE_ID = 'tbl7EWLIrF0AFX1m';
const LARK_API = 'https://open.larksuite.com';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

async function getToken() {
  if (!APP_SECRET) throw new Error('Missing LARK_APP_SECRET environment variable');
  const res = await fetch(`${LARK_API}/open-apis/auth/v3/tenant_access_token/internal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ app_id: APP_ID, app_secret: APP_SECRET }),
  });
  const data = await res.json();
  if (data.code !== 0) throw new Error(`Token error: ${JSON.stringify(data)}`);
  return data.tenant_access_token;
}

export default async function handler(req, res) {
  Object.entries(CORS).forEach(([k, v]) => res.setHeader(k, v));
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end('Method not allowed');
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const fields = {};
    // kind: 'contact' (mặc định, form /contact) | 'newsletter' (footer) | 'notify' (popup tour coming-soon)
    const kind = body.kind || 'contact';
    if (body.name)      fields['Tên KH'] = body.name;
    // Contact KH = email, kèm WhatsApp nếu khách để lại (để Sales liên hệ nhanh)
    const contactParts = [];
    if (body.email)     contactParts.push(body.email);
    if (body.whatsapp)  contactParts.push(`WhatsApp: ${body.whatsapp}`);
    if (contactParts.length) fields['Contact KH'] = contactParts.join(' | ');
    if (body.date) {
      const ms = new Date(body.date).getTime();
      if (!isNaN(ms)) fields['Ngày tour dự kiến'] = ms;
    }
    if (body.groupSize) {
      const n = parseInt(body.groupSize);
      if (!isNaN(n)) fields['Group size'] = n;
    }
    if (body.tour)      fields['Tour interest'] = body.tour;
    if (body.message)   fields['Yêu cầu chi tiết của khách'] = body.message;
    if (body.source)    fields['Biết đến qua'] = body.source;
    if (body.duration)  fields['Duration'] = body.duration;
    if (body.pickup)    fields['Đi từ đâu'] = body.pickup;
    if (body.vehicle)   fields['Phương tiện'] = body.vehicle;
    if (kind === 'newsletter' || kind === 'notify') {
      // Không phải lead hỏi tour → không gắn trạng thái 'New' để Sales không phải chăm sóc như lead nóng
      if (!fields['Tên KH']) fields['Tên KH'] = kind === 'newsletter' ? 'Newsletter subscriber' : 'Waitlist';
      // Đăng ký từ trong bài viết → ghi kèm bài nào để biết bài nào thu được email
      const from = typeof body.page === 'string' && body.page.startsWith('/') ? ` (từ ${body.page.slice(0, 120)})` : '';
      const tag = kind === 'newsletter' ? `[NEWSLETTER] Đăng ký nhận bản tin${from}` : `[WAITLIST] Muốn được báo khi mở tour: ${body.tour || '(không rõ tour)'}`;
      fields['Yêu cầu chi tiết của khách'] = tag;
      delete fields['Tour interest'];
    } else {
      fields['Trạng thái'] = 'New';
    }
    fields['Ngày nhận lead'] = Date.now();
    const token = await getToken();
    const larkRes = await fetch(`${LARK_API}/open-apis/bitable/v1/apps/${BASE_ID}/tables/${TABLE_ID}/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ fields }),
    });
    const result = await larkRes.json();
    if (result.code !== 0) throw new Error(JSON.stringify(result));
    return res.status(200).json({ success: true });
  } catch (e) {
    console.error('submit-contact error:', e.message);
    // Không trả chi tiết lỗi nội bộ ra ngoài (chỉ ghi vào log của Vercel)
    return res.status(500).json({ success: false });
  }
}
