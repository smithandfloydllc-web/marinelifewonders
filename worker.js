/**
 * marinelifewonders.com: static Eleventy site served from Workers static assets.
 * The Worker only canonicalizes hosts: www and http:// go to https://marinelifewonders.com,
 * and the old deepseaguide.com domain (once routed here) goes to the deep sea pages.
 * Everything else is served from ASSETS; a 404 is sent with Cache-Control: no-store.
 */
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
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) return response;
    // A missing file must never be stored: mid-deploy, a new page can ask for a file
    // that has not arrived yet, and a cached 404 would outlive the deploy.
    const missing = new Response(response.body, response);
    missing.headers.set('Cache-Control', 'no-store');
    return missing;
  },
};
