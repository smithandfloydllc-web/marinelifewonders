/**
 * marinelifewonders.com: static Eleventy site served from Workers static assets.
 * The Worker only canonicalizes hosts: www and http:// go to https://marinelifewonders.com,
 * and the old deepseaguide.com domain (once routed here) goes to the deep sea pages.
 * Everything else is served from ASSETS.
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
    return env.ASSETS.fetch(request);
  },
};
