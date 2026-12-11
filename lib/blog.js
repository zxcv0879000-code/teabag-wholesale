// 블로그 공통 — Supabase posts 표 읽기, 본문 글자 → HTML, 페이지 틀
const SB_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
const sbHeaders = () => ({
  apikey: SB_KEY,
  ...(String(SB_KEY).startsWith('eyJ') ? { Authorization: `Bearer ${SB_KEY}` } : {}),
  'Content-Type': 'application/json',
});
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 사이트 주소: SITE_URL 환경변수가 있으면 그것, 없으면 들어온 주소
const siteUrl = (req) => (process.env.SITE_URL || `https://${req.headers['x-forwarded-host'] || req.headers.host}`).replace(/\/+$/, '');

async function sb(path) {
  if (!SB_URL || !SB_KEY) throw new Error('Supabase 연결 정보가 없어요.');
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: sbHeaders() });
  if (!r.ok) throw new Error('posts 표를 읽지 못했어요.');
  return r.json();
}
const publishedPosts = () => sb('posts?select=slug,title,summary,created_at,updated_at&published=eq.true&order=created_at.desc&limit=500');
const postBySlug = async (slug) => (await sb(`posts?select=*&published=eq.true&slug=eq.${encodeURIComponent(slug)}&limit=1`))[0];

// 본문: 빈 줄로 문단 나누기 · "## " 소제목 · "- " 목록 · **굵게** · [글자](https://주소) · 이미지 주소 한 줄은 사진
function render(text) {
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2">$1</a>');
  return String(text || '').replace(/\r/g, '').split(/\n{2,}/).map((block) => {
    const lines = block.split('\n').filter((l) => l.trim());
    if (!lines.length) return '';
    if (lines.length === 1 && /^##\s+/.test(lines[0])) return `<h2>${inline(lines[0].replace(/^##\s+/, ''))}</h2>`;
    if (lines.length === 1 && /^###\s+/.test(lines[0])) return `<h3>${inline(lines[0].replace(/^###\s+/, ''))}</h3>`;
    if (lines.length === 1 && /^https?:\/\/\S+\.(jpe?g|png|webp|gif)(\?\S*)?$/i.test(lines[0].trim()))
      return `<img src="${esc(lines[0].trim())}" alt="" loading="lazy">`;
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-*]\s+/, ''))}</li>`).join('')}</ul>`;
    return `<p>${lines.map(inline).join('<br>')}</p>`;
  }).join('\n');
}
const plain = (text, n = 150) => String(text || '').replace(/^#+\s+|\*\*|^\s*[-*]\s+/gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim().slice(0, n);
const day = (s) => new Date(s).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' });

function page({ title, description, url, body, jsonld, type = 'website' }) {
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(url)}">
  <meta property="og:type" content="${type}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:locale" content="ko_KR">
  <meta name="theme-color" content="#cbd5a9">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M16 3 29 28H3z' fill='%23123b2c'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
  ${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
  <header class="nav scrolled">
    <a class="logo" href="/" aria-label="삼각티백 도매 처음으로"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 29 28H3z" fill="#123b2c"/></svg><span>삼각티백 도매</span></a>
    <div class="nav-right">
      <a class="nav-login" href="/blog">블로그</a>
      <a class="btn" href="/#contact">도매 단가 문의</a>
    </div>
  </header>
  <main class="page blog-page">
${body}
  </main>
  <footer class="footer">
    <div class="wrap">
      <div class="footer-top">
        <p class="big">삼각티백 도매</p>
        <nav aria-label="아래 메뉴">
          <a href="/">처음으로</a>
          <a href="/blog">블로그</a>
          <a href="/#contact">도매 단가 문의</a>
          <a href="/privacy">개인정보 처리방침</a>
        </nav>
      </div>
      <small>© 삼각티백 도매</small>
    </div>
  </footer>
</body>
</html>`;
}

module.exports = { esc, siteUrl, publishedPosts, postBySlug, render, plain, day, page, sbHeaders, SB_URL, SB_KEY };
