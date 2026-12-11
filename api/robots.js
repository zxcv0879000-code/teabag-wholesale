// /robots.txt — 관리자·회원 페이지는 빼고, 사이트 지도 위치를 구글에 알려 준다
const { siteUrl } = require('../lib/blog');
module.exports = (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.status(200).send(`User-agent: *
Disallow: /admin
Disallow: /api/
Disallow: /login
Disallow: /signup
Disallow: /members

Sitemap: ${siteUrl(req)}/sitemap.xml
`);
};
