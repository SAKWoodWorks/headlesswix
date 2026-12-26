import { readFileSync } from 'node:fs';
const data = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url), 'utf8'));
const blog = data('blog');
export const blogCategories = blog.categories;
export const posts = new Map(blog.posts.map(post => [post.id, post]));
const details = new Map(data('product-details').products.map(item => [item.id, item]));
export const products = new Map(data('products').products.map(item => [item.id, {...item, ...details.get(item.id)}]));
export const slugs = new Map();
export const redirects = new Map();
const destinations = new Set();
for (const [group, items] of [['products', products], ['blog', posts]]) {
  for (const [id,item] of items) {
    const legacy = group === 'blog' ? item.url.path : decodeURI(new URL(item.url).pathname);
    const slug = legacy.split('/').pop();
    if (!/^[\p{L}\p{M}\d_-]+$/u.test(slug)) throw Error('Unexpected slug ' + slug);
    const path = '/' + group + '/' + slug + '/';
    if (destinations.has(path.toLowerCase())) throw Error('Duplicate slug ' + slug);
    destinations.add(path.toLowerCase());
    slugs.set(group + '/' + id, path);
    redirects.set('/' + group + '/' + id, path);
    redirects.set(legacy, path);
  }
}
const oldPages = {
  '/': ['home2','home5','blank-1'],
  '/pine/cladding/': ['sidings','category/ไม้ฝา'],
  '/pine/doors/': ['doors','category/ประตูไม้สน'],
  '/pine/flooring/': ['floors','category/ไม้พื้น'],
  '/pine/osb/': ['osb','category/osb'],
  '/pine/moulding/': ['skirting','category/ไม้บัวไม้ครอบมุม'],
  '/pine/lumber/': ['timber','timber-1','category/ไม้แปรรูป'],
  '/pine/battens-boards/': ['battens','category/ไม้ระแนงไม้กระดาน'],
  '/pine/framing/': ['category/ไม้โครง'],
  '/pine/laminated-pine/': ['category/ไม้สนประสาน'],
  '/pine/#catalog': ['category/all-products'],
  '/contact/': ['contacts','contact-links','line-connecting'],
  '/products/': ['shop'],
  '/about/': ['company-profile'],
  '/privacy/': ['privacy-policy'],
  '/services/': ['business-customer','wholesale','offer'],
  '/services/#delivery': ['delivery'],
  '/blog/cca-treated-timber/': ['treatment'],
  '/catalog/#catalog': ['cca-treat-timber'],
  '/contact/#locations': ['map']
};
for (const [to, paths] of Object.entries(oldPages)) {
  for (const path of paths) redirects.set('/' + path, to);
}

const oldTeakPages = {
  '/teak-products': '/teak/',
  '/board-planks': '/teak/timber/',
  '/teak-poles': '/teak/poles/',
  '/teak-flooring': '/teak/flooring/',
  '/teak-parquet': '/teak/parquet/',
  '/teak-cladding': '/teak/cladding/',
  '/teak-finger-joint': '/teak/joint/',
};
for (const [from, to] of Object.entries(oldTeakPages)) {
  redirects.set(from, to);
  redirects.set('/en' + from, '/en' + to);
}

// Only redirect the slashless URL. The directory contains the actual page.
const exactRedirects = new Map(['russianpine', 'fusedbamboo', 'bamboodecking', 'bamboocladding', 'bambooslats'].map(slug => ['/' + slug, '/' + slug + '/']));
export function localizedRoutes(pathnames) {
  const routes = new Map();
  for (const pathname of pathnames) {
    const route = pathname.replace(/^\/|\/$/g, '');
    if (route.endsWith('.csv') || ['404', 'map', 'wix-test', 'company-profile', 'account/callback'].includes(route)) continue;
    const path = route ? '/' + route + '/' : '/';
    const canonical = slugs.get(route) || path;
    routes.set(path, canonical);
    routes.set(canonical, canonical);
  }
  for (const [from, to] of redirects) {
    if (routes.has(to)) routes.set(from + '/', to);
  }
  return routes;
}

export function redirectRules() {
  return [...exactRedirects, ...redirects].flatMap(([from,to]) => (exactRedirects.has(from) ? [''] : ['', '/']).map(suffix =>
    encodeURI(from + suffix) + ' ' + encodeURI(to) + ' 301')).join('\n') + '\n';
}
export function previewRedirects({ server }) {
  server.middlewares.use((req,res,next) => {
    const url = new URL(req.url, 'http://localhost');
    let path;
    try { path = decodeURI(url.pathname).replace(/\/$/, ''); } catch { return next(); }
    const to = exactRedirects.get(url.pathname) ?? redirects.get(path);
    if (!to) return next();
    const [target, hash] = to.split('#');
    res.writeHead(301, { Location: encodeURI(target) + url.search + (hash ? '#' + hash : '') });
    res.end();
  });
}
