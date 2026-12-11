// 블로그 목록(/blog)과 글 하나(/blog/글주소) — 구글이 읽을 수 있게 서버에서 HTML로 만들어 보낸다
const { esc, siteUrl, publishedPosts, postBySlug, render, plain, day, page } = require('../lib/blog');

module.exports = async (req, res) => {
  const base = siteUrl(req);
  const slug = String((req.query && req.query.slug) || '').trim();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  try {
    if (!slug) {
      const posts = await publishedPosts();
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=86400');
      return res.status(200).send(page({
        title: '블로그 — 삼각티백 도매',
        description: '삼각티백 도매와 차 이야기. 쇼핑몰 셀러를 위한 티백 고르는 법, 납품 과정, 차 종류 안내를 올립니다.',
        url: `${base}/blog`,
        body: `    <section class="blog-wrap">
      <h1 class="blog-title">블로그</h1>
      <p class="blog-lead">삼각티백 도매와 차 이야기를 올려요.</p>
      ${posts.length ? `<ul class="post-list">${posts.map((p) => `
        <li><a href="/blog/${encodeURIComponent(p.slug)}">
          <time datetime="${esc(p.created_at)}">${day(p.created_at)}</time>
          <h2>${esc(p.title)}</h2>
          ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
        </a></li>`).join('')}</ul>` : '<p class="post-empty">아직 올린 글이 없어요.</p>'}
    </section>`,
      }));
    }
    const p = await postBySlug(slug);
    if (!p) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(404).send(page({ title: '글을 찾을 수 없어요 — 삼각티백 도매', description: '', url: `${base}/blog`,
        body: '    <section class="blog-wrap"><h1 class="blog-title">글을 찾을 수 없어요</h1><p><a href="/blog">블로그 목록으로</a></p></section>' }));
    }
    const url = `${base}/blog/${encodeURIComponent(p.slug)}`;
    const desc = p.summary || plain(p.body);
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=86400');
    return res.status(200).send(page({
      title: `${p.title} — 삼각티백 도매`, description: desc, url, type: 'article',
      jsonld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: desc,
        datePublished: p.created_at, dateModified: p.updated_at || p.created_at, mainEntityOfPage: url, inLanguage: 'ko-KR',
        author: { '@type': 'Organization', name: '삼각티백 도매' }, publisher: { '@type': 'Organization', name: '삼각티백 도매' } },
      body: `    <article class="doc post">
      <p class="post-back"><a href="/blog">← 블로그</a></p>
      <h1>${esc(p.title)}</h1>
      <p class="post-date"><time datetime="${esc(p.created_at)}">${day(p.created_at)}</time></p>
      <div class="post-body">
${render(p.body)}
      </div>
      <aside class="post-cta">
        <p><strong>삼각티백 도매 단가가 궁금하세요?</strong><br>원하시는 차 종류를 알려 주시면 단가를 안내해 드려요.</p>
        <a class="btn" href="/#contact">도매 단가 문의</a>
      </aside>
    </article>`,
    }));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).send(page({ title: '블로그 — 삼각티백 도매', description: '', url: `${base}/blog`,
      body: '    <section class="blog-wrap"><h1 class="blog-title">블로그</h1><p class="post-empty">지금은 글을 불러올 수 없어요. 잠시 뒤 다시 들어와 주세요.</p></section>' }));
  }
};
