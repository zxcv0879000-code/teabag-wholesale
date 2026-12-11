// 구글 서치 콘솔 소유 확인 파일(google0000.html) — GOOGLE_SITE_VERIFICATION 환경변수에 파일 이름을 넣으면 그 파일만 응답한다
module.exports = (req, res) => {
  const file = String((req.query && req.query.file) || '');
  const want = String(process.env.GOOGLE_SITE_VERIFICATION || '').trim().replace(/\.html$/, '');
  if (!want || file !== want) return res.status(404).send('Not found');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(`google-site-verification: ${want}.html`);
};
