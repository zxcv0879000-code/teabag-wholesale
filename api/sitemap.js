// 구글용 사이트 지도(/sitemap.xml) — 첫 화면, 블로그, 올린 글 전부
const { esc, siteUrl, publishedPosts } = require('../lib/blog');

module.exports = async (req, res) => {
  const base = siteUrl(req);
  let posts = [];
  try { posts = await publishedPosts(); } catch {}
  const urls = [
    { loc: `${base}/` },
    { loc: `${base}/blog`, lastmod: posts[0] && (posts[0].updated_at || posts[0].created_at) },
    ...posts.map((p) => ({ loc: `${base}/blog/${encodeURIComponent(p.slug)}`, lastmod: p.updated_at || p.created_at })),
  ];
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=86400');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`);
};
