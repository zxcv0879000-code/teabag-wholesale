// 관리자 블로그: 글 목록·쓰기·고치기·지우기, 처음 한 번 posts 표 만들기(?setup=1)
const crypto = require('node:crypto');
const { sbHeaders, SB_URL, SB_KEY } = require('../lib/blog');
const same = (a, b) => {
  const h = (s) => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};
const clip = (v, n) => String(v ?? '').trim().slice(0, n);
// 글 주소: 한글·영문·숫자·하이픈만
const toSlug = (s) => clip(s, 80).toLowerCase().replace(/[^0-9a-z가-힣\s-]/g, '').trim().replace(/[\s-]+/g, '-').replace(/^-|-$/g, '');

const SETUP_SQL = `
create table if not exists public.posts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  slug text not null unique,
  title text not null,
  summary text,
  body text not null default '',
  published boolean not null default false
);
alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;
`;

async function setup() {
  const { Client } = require('pg');
  const url = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
  if (!url) throw new Error('데이터베이스 연결 정보(POSTGRES_URL)가 없어요.');
  const client = new Client({ connectionString: url.replace(/[?&]sslmode=[^&]*/, ''), ssl: { rejectUnauthorized: false } });
  try { await client.connect(); await client.query(SETUP_SQL); } finally { await client.end().catch(() => {}); }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return res.status(500).json({ error: 'Vercel 환경변수에 ADMIN_PASSWORD를 넣고 Redeploy 해 주세요.' });
  if (!same(req.headers['x-admin-password'] || '', pass)) return res.status(401).json({ error: '비밀번호가 맞지 않아요.' });
  if (!SB_URL || !SB_KEY) return res.status(500).json({ error: 'Supabase 연결 정보가 없어요.' });

  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const q = req.query || {};

  if (req.method === 'POST' && q.setup) {
    try { await setup(); return res.status(200).json({ ok: true }); }
    catch (e) { return res.status(500).json({ error: '블로그 표를 만들지 못했어요.', detail: String(e.message).slice(0, 200) }); }
  }

  if (req.method === 'GET') {
    const r = await fetch(`${SB_URL}/rest/v1/posts?select=*&order=created_at.desc&limit=500`, { headers: sbHeaders() });
    if (r.status === 404 || r.status === 400) {
      const d = await r.json().catch(() => ({}));
      if (/posts|relation|schema cache/i.test(JSON.stringify(d))) return res.status(200).json({ needSetup: true, rows: [] });
    }
    if (!r.ok) return res.status(500).json({ error: '글을 불러오지 못했어요.' });
    return res.status(200).json({ rows: await r.json() });
  }

  if (req.method === 'POST' || req.method === 'PATCH') {
    const row = {
      title: clip(b.title, 120),
      summary: clip(b.summary, 300) || null,
      body: String(b.body ?? '').slice(0, 50000),
      slug: toSlug(b.slug || b.title),
      published: b.published === true,
    };
    if (!row.title) return res.status(400).json({ error: '제목을 적어 주세요.' });
    if (!row.slug) return res.status(400).json({ error: '글 주소를 만들 수 없어요. 제목이나 주소에 글자를 넣어 주세요.' });
    const id = Number(b.id);
    const isEdit = req.method === 'PATCH';
    if (isEdit && !Number.isInteger(id)) return res.status(400).json({ error: '잘못된 요청이에요.' });
    const r = await fetch(`${SB_URL}/rest/v1/posts${isEdit ? `?id=eq.${id}` : ''}`, {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { ...sbHeaders(), Prefer: 'return=representation' },
      body: JSON.stringify(isEdit ? { ...row, updated_at: new Date().toISOString() } : row),
    });
    if (r.status === 409) return res.status(409).json({ error: '같은 주소의 글이 이미 있어요. 글 주소를 바꿔 주세요.' });
    if (!r.ok) return res.status(500).json({ error: '저장하지 못했어요.' });
    const [saved] = await r.json();
    return res.status(200).json({ ok: true, post: saved });
  }

  if (req.method === 'DELETE') {
    const id = Number(b.id ?? q.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: '잘못된 요청이에요.' });
    const r = await fetch(`${SB_URL}/rest/v1/posts?id=eq.${id}`, { method: 'DELETE', headers: { ...sbHeaders(), Prefer: 'return=minimal' } });
    if (!r.ok) return res.status(500).json({ error: '지우지 못했어요.' });
    return res.status(200).json({ ok: true });
  }
  return res.status(405).json({ error: '지원하지 않는 요청이에요.' });
};
