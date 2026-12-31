/**
 * marinelifewonders.com: static Eleventy site served from Workers static assets.
 * The Worker only canonicalizes hosts: www and http:// go to https://marinelifewonders.com,
 * and the old deepseaguide.com domain (once routed here) goes to the deep sea pages.
 * Pages that were joined into another page are sent there for good (MOVED).
 * Everything else is served from ASSETS; a 404 is sent with Cache-Control: no-store.
 */
// Old address: new address. One line for each page that was joined into another. Never delete a line: links to
// the old address live on other sites. scripts/check.mjs fails if a new address was not built, or an old one still is.
const MOVED = {
  '/tools/which-whale-quiz/': '/marine-mammals/types-of-whales/#quiz',
  '/compare/marine-life-vs-marine-biology/': '/marine-biology/#marine-life',
  '/books/marine-biodiversity/': '/books/#marine-biodiversity',
  '/books/aquatic-life/': '/books/#aquatic-life',
  '/books/amazing-sea-animals/': '/books/#amazing-sea-animals',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Scheme comes from cf-visitor: `wrangler dev` rewrites local requests.
    const isHttp = (request.headers.get('cf-visitor') || '').includes('"http"');

    if (url.hostname.endsWith('deepseaguide.com')) {
      return Response.redirect('https://marinelifewonders.com/books/deep-sea-exploration/', 301);
    }
    if (url.hostname.endsWith('marinelifewonders.com')
        && (url.hostname !== 'marinelifewonders.com' || isHttp)) {
      url.hostname = 'marinelifewonders.com';
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    const path = url.pathname.replace(/\/index\.html$/, '/');
    const moved = MOVED[path.endsWith('/') ? path : `${path}/`];
    if (moved) {
      const [page, part] = moved.split('#');
      return Response.redirect(`${url.origin}${page}${url.search}${part ? `#${part}` : ''}`, 301);
    }
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) return response;
    // A missing file must never be stored: mid-deploy, a new page can ask for a file
    // that has not arrived yet, and a cached 404 would outlive the deploy.
    const missing = new Response(response.body, response);
    missing.headers.set('Cache-Control', 'no-store');
    return missing;
  },
};
