import type { MiddlewareHandler } from 'astro';
import { browserCatalog, localizePage } from '../../scripts/seo-languages.mjs';
import { blogCategories, localizedRoutes, slugs } from '../../scripts/seo-routes.mjs';
import { pineCategories } from '../data/pine-categories';
import { resourcePages } from '../data/resource-pages';
import { teakCategories } from '../data/teak-categories';

const staticPages = Object.keys(import.meta.glob('/src/pages/**/*.astro'))
  .filter(path => !path.includes('['))
  .map(path => path.replace('/src/pages', '').replace(/(?:\/index)?\.astro$/, '') + '/');
const routes: Map<string, string> = localizedRoutes([
  ...staticPages,
  ...[...slugs.keys()].map(route => '/' + route + '/'),
  ...Object.keys(resourcePages).map(route => '/' + route + '/'),
  ...pineCategories.map(category => '/pine/' + category.slug + '/'),
  ...teakCategories.map(category => category.href),
  ...blogCategories.map(category => '/blog/categories/' + category.slug + '/'),
]);
const originals = new Map([...slugs].map(([route, path]) => [path, '/' + route + '/']));

export const renderDevelopmentLocale: MiddlewareHandler = async ({ url, request }, next) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const catalog = url.pathname.match(/^\/i18n\/(en|ru)-runtime\.json$/);
  if (catalog) {
    return Response.json({ ...browserCatalog(catalog[1]), routes: Object.fromEntries(routes) });
  }

  const match = url.pathname.match(/^\/(en|ru)(?=\/|$)/);
  const lang = match?.[1] ?? 'th';
  let path: string;
  try { path = decodeURI(url.pathname.slice(match?.[0].length ?? 0)); } catch { return next(); }
  path = path.endsWith('/') ? path : path + '/';
  const canonical = routes.get(path);
  if (!canonical) return next();

  const original = originals.get(canonical) ?? canonical;
  const destination = new URL(url);
  destination.pathname = encodeURI(original);
  const response = destination.pathname === url.pathname ? await next() : await next(destination);
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html') || request.method === 'HEAD') {
    return response;
  }

  const html = await response.text();
  const title = html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1] ?? '';
  const summary = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)?.[1] ?? '';
  const localized = localizePage(lang, original.slice(1, -1), canonical, routes, html, title, summary);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  return new Response(localized.html, { status: response.status, headers });
};
