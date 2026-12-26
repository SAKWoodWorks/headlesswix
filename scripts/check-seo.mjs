import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { redirects } from './seo-routes.mjs';

const dir = process.argv[2] || 'dist';
const read = path => readFileSync(join(dir,path),'utf8');
const errors = [];
const counts = {};
const canonical = new Set(), titles = new Set(), descriptions = new Set(), indexed = new Set();
const alternates = new Map();
for(const file of readdirSync(dir,{recursive:true}).filter(file=>file.endsWith('.html'))) {
  const html=read(file);
  if(/http-equiv="refresh"/i.test(html) || /^(?:404\.html|(?:(?:en|ru)[/\\])?(?:cart|account|wix-test|product|blog[/\\]read)[/\\]|(?:en|ru)[/\\]blog[/\\][^/\\]+[/\\]index\.html$)/.test(file)) continue;
  const check=(name,pattern)=>{
    const values=[...html.matchAll(pattern)];
    if(values.length!==1 || !values[0]?.[1]) errors.push(file+' '+name);
    return values[0]?.[1];
  };
  const url=check('canonical',/<link rel="canonical" href="([^"]*)"/g);
  const title=check('title',/<title[^>]*>(.*?)<\/title>/gs);
  const description=check('description',/<meta name="description" content="([^"]*)"/g);
  const lang = html.match(/<html[^>]*\blang="([^"]+)"/)?.[1];
  for(const [set,value] of [[canonical,url],[titles,title],[descriptions,description]]) {
    const key = set === canonical ? value : lang + ':' + value;
    if(set.has(key)) errors.push(file+' duplicate '+value?.slice(0,60));
    set.add(key);
  }
  if(!url)continue;
  if(!html.includes('property="og:url" content="'+url+'"') || !html.includes('name="twitter:card"'))errors.push(file+' social metadata');
  if(!html.includes('rel="icon"')) errors.push(file+' favicon');
  const robots=check('robots',/<meta name="robots" content="([^"]+)"/g);
  if(!robots?.includes('noindex')) indexed.add(url);
  if(!/\bnoindex\b/.test(robots) && process.env.PUBLIC_INDEX_SITE!=='true')errors.push(file+' unexpected indexing');
  alternates.set(url,[...html.matchAll(/hreflang="[^"]+" href="([^"]+)"/g)].map(match=>match[1]));
  const schema=check('schema',/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
  if(schema)for(const node of JSON.parse(schema)['@graph']) counts[node['@type']]=(counts[node['@type']]||0)+1;
}
for(const [url,links] of alternates)for(const link of links)if(!alternates.get(link)?.includes(url))errors.push('alternate '+link);
for(const [from,to] of redirects) {
  const [path,fragment]=to.split('#');
  const file=path.slice(1)+'index.html';
  if(!existsSync(join(dir,file)) || (fragment&&!read(file).includes('id="'+fragment+'"'))) errors.push('destination '+from);
}
const xml=existsSync(join(dir,'sitemap.xml'))?read('sitemap.xml'):'';
const entries=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
if(entries.length!==indexed.size || entries.some(url=>!indexed.has(url)))errors.push('sitemap');
console.log({pages:canonical.size,indexed:indexed.size,redirects:redirects.size,counts,errors:errors.length});
if(errors.length){console.error(errors.slice(0,10));process.exitCode=1;}
