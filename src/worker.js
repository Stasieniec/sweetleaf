import content from './content.js';
import { render } from './page.js';
import assets from '../build/assets.js';
import { builtOn } from '../build/meta.js'; // date of the last build, for the sitemap

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'strict-transport-security': 'max-age=31536000',
};

const HTML_HEADERS = {
  ...SECURITY_HEADERS,
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'public, max-age=300',
  'content-security-policy':
    "default-src 'none'; img-src 'self'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

const asset = (path) => {
  const a = assets[path];
  if (!a) throw new Error(`Missing asset ${path}`);
  return `${path}?v=${a.v}`;
};

const sitemap = (url) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc><lastmod>${builtOn}</lastmod></url></urlset>\n`;

const robots = (url) => `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';

    if (!local && (url.protocol === 'http:' || url.hostname.startsWith('www.'))) {
      url.protocol = 'https:';
      url.hostname = url.hostname.replace(/^www\./, '');
      return Response.redirect(url.toString(), 301);
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
    }
    const send = (body, init) => new Response(request.method === 'HEAD' ? null : body, init);

    switch (url.pathname) {
      case '/':
        return send(render(content, { asset, now: new Date() }), { headers: HTML_HEADERS });
      case '/index.html':
        return Response.redirect(`${url.origin}/`, 301);
      case '/robots.txt':
        return send(robots(content.url), { headers: { ...SECURITY_HEADERS, 'content-type': 'text/plain; charset=utf-8' } });
      case '/sitemap.xml':
        return send(sitemap(content.url), { headers: { ...SECURITY_HEADERS, 'content-type': 'application/xml; charset=utf-8' } });
    }

    const file = assets[url.pathname];
    if (file) {
      const immutable = url.searchParams.get('v') === file.v;
      return send(file.body, {
        headers: {
          ...SECURITY_HEADERS,
          'content-type': file.type,
          'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
        },
      });
    }

    return send(
      `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>sweetleaf</title><link rel="stylesheet" href="${asset('/styles.css')}"><body><main class="contact"><div><h1 class="big big-small">nie ma takiej strony</h1><a class="underline" href="/">sweetleaf.pl</a></div></main></body></html>`,
      { status: 404, headers: HTML_HEADERS },
    );
  },
};
