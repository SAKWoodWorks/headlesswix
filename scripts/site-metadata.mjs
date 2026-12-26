import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { posts, products, slugs, redirects, redirectRules, localizedRoutes } from './seo-routes.mjs';
import { branches, contact } from '../src/data/contact.ts';
import { teakCategories } from '../src/data/teak-categories.ts';
import { browserCatalog, localizePage, languages, localeUrl } from './seo-languages.mjs';

const origin = new URL(process.env.PUBLIC_SITE_URL || 'https://www.sakwoodworks.com');
const analyticsId = process.env.PUBLIC_GA4_ID;
const verification = process.env.PUBLIC_GOOGLE_SITE_VERIFICATION;
const absolute = path => new URL(path, origin).href;
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const plain = text => (text || '').replace(/<[^>]*>/g,' ').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").replace(/\s+/g,' ').trim();
const compact = text => {
  const clean = plain(text);
  if (clean.length <= 165) return clean;
  let result = '';
  for (const {segment} of new Intl.Segmenter('th',{granularity:'word'}).segment(clean)) {
    if (result.length + segment.length > 162) break;
    result += segment;
  }
  return result.trim() + '…';
};
const branding = ' | SAK WoodWorks';
const titles = {
  products:'สินค้าไม้สนรัสเซีย ไม้แปรรูป และไม้สำหรับงานตกแต่ง',
  pine:'ไม้สนรัสเซีย ไม้โครง ไม้ฝา และไม้สนประสาน',
  teak:'ไม้สักไทย ไม้พื้น ปาร์เก้ และไม้กรุผนัง',
  catalog:'แคตตาล็อกราคาไม้สนและไม้สักสำหรับผู้รับเหมาและดีลเลอร์',
  services:'ขายส่งไม้สนและไม้สัก พร้อมคำนวณค่าจัดส่ง',
  about:'ประวัติและข้อมูลบริษัท สัก วู้ดเวิร์คส์ จำกัด',
  contact:'ติดต่อสาขาปทุมธานี จันทบุรี เชียงใหม่ และค้นหาตัวแทนจำหน่าย',
};
const images = { '':'forest', about:'logs', 'company-profile':'profile-warehouse', services:'truck', teak:'room-teak', products:'plank-pine', contact:'profile-showroom', pine:'forest-cold', blog:'room-teak', catalog:'warehouse' };
images['room-planner'] = 'room-pine';
const teakImages = new Map(teakCategories.map(({ slug, imageSrc }) => [slug, imageSrc]));
const llmsSections = {
  'สินค้า': [
    ['ไม้สนรัสเซีย', '/pine/', 'หมวดและขนาดไม้สนสำหรับงานโครงสร้าง พื้น ฝ้า และผนัง'],
    ['ไม้สักไทย', '/teak/', 'ชนิด ขนาด และแนวทางเลือกไม้สักสำหรับงานต่าง ๆ'],
    ['ไม้ไผ่แปรรูป', '/fusedbamboo/', 'ไม้ไผ่สำหรับงานพื้น ฝา และระแนง'],
    ['แคตตาล็อกขายส่ง', '/catalog/', 'รายการสินค้าและราคาอ้างอิงสำหรับร้านค้าและผู้รับเหมา'],
  ],
  'บริการและข้อมูลอ้างอิง': [
    ['บริการและการจัดส่ง', '/services/', 'ข้อมูลบริการขายส่งและเครื่องมือประมาณค่าจัดส่ง'],
    ['คำนวณปริมาณไม้', '/wood-calculator/', 'เครื่องมือประมาณปริมาณไม้สำหรับงานก่อสร้างและตกแต่ง'],
    ['คำถามที่พบบ่อย', '/faq/', 'คำตอบเรื่องสินค้าและบริการ'],
    ['บทความ', '/blog/', 'ความรู้เรื่องไม้ ตัวอย่างการใช้งาน และผลงาน'],
    ['ติดต่อและค้นหาสาขา', '/contact/', 'ข้อมูลติดต่อและที่ตั้งสาขา'],
  ],
};
function llmsText() {
  const locations = branches.map(({ title }) => title.replace(/^สาขา/, '')).join(', ');
  const sections = Object.entries(llmsSections).map(([heading, links]) =>
    ['## ' + heading, '', ...links.map(([label, path, description]) =>
      `- [${label}](${absolute(path)}): ${description}`)].join('\n')
  );
  return [
    '# SAK WoodWorks',
    '> SAK WoodWorks นำเข้าไม้สนรัสเซีย และจำหน่ายไม้สน ไม้สักไทย และไม้ไผ่แปรรูป ทั้งปลีกและส่งในประเทศไทย',
    `มีสาขาใน ${locations} สอบถามราคาและสินค้าพร้อมส่งผ่านหน้าติดต่อ`,
    ...sections,
  ].join('\n\n') + '\n';
}
const duplicates = new Set();
const seen = new Set();
for (const post of posts.values()) {
  if (seen.has(post.title)) duplicates.add(post.title);
  seen.add(post.title);
}
function schema(route, lang, url, title, description, image) {
  const [group,id] = route.split('/');
  const nodes = [];
  const org = { '@id':absolute('/#organization') };
  if (!route) nodes.push({ ...org, '@type':'Organization', name:'SAK WoodWorks', url, logo:absolute('/brand/sak-logo.png'), email:contact.email });
  if (route === 'contact') branches.forEach(branch => nodes.push({
    '@type':'LocalBusiness', name:'SAK WoodWorks ' + branch.title, address:branch.address,
    telephone:branch.phone, url, parentOrganization:org, image
  }));
  if (group === 'products' && id) {
    const product = products.get(id);
    const low = product.price.minValue.amount, high = product.price.maxValue.amount;
    const offers = { url, priceCurrency:product.currency, seller:org };
    nodes.push({ '@type':'Product', name:product.name, description, image:[...new Set([image,...product.images])],
      url, offers: low === high ? { ...offers,'@type':'Offer',price:low } : { ...offers,'@type':'AggregateOffer',lowPrice:low,highPrice:high } });
  }
  if (group === 'blog' && posts.has(id)) {
    const post = posts.get(id);
    nodes.push({ '@type':'BlogPosting', headline:post.title, description, image, datePublished:post.date, mainEntityOfPage:url, publisher:org, url });
  }
  if (route) {
    const trail = [[{th:'หน้าหลัก',en:'Home',ru:'Главная'}[lang],'/']];
    if (group === 'teak' && id) {
      trail.push([{th:'ไม้สัก',en:'Teak',ru:'Тик'}[lang], localeUrl(lang, '/teak/')]);
    } else if (id) {
      trail.push([{blog:'บทความ',products:'สินค้า',pine:'ไม้สน'}[group],'/'+group+'/']);
    }
    trail.push([title.split(' | ')[0],url]);
    nodes.push({ '@type':'BreadcrumbList',itemListElement:trail.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:absolute(path)})) });
  }
  return '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replaceAll('<','\\u003c')+'</script>';
}
async function emit(dir,path,html) {
  const folder = new URL('.'+path,dir);
  await mkdir(folder,{recursive:true});
  await writeFile(new URL('index.html',folder),html);
}
export const siteMetadata = {
  name:'sak-site-metadata',
  hooks: {
    'astro:build:done': async ({dir,pages}) => {
      const urls = [];
      const rules = redirectRules();
      const routes = localizedRoutes(pages.map(({ pathname }) => pathname));
      await mkdir(new URL('i18n/', dir), { recursive: true });
      for (const lang of ['en', 'ru']) {
        await writeFile(new URL('i18n/' + lang + '-runtime.json', dir), JSON.stringify({
          ...browserCatalog(lang), routes: Object.fromEntries(routes),
        }));
      }
      for (const {pathname} of pages) {
        const route = pathname.replace(/^\/|\/$/g,'');
        if (route.endsWith('.csv')) continue;
        const clientRoutedContent = route === 'blog/read' || route === 'product';
        const privatePage = /^(account|cart)(\/|$)/.test(route);
        const file = new URL(route === '404' ? '404.html' : route ? route+'/index.html' : 'index.html',dir);
        let html = await readFile(file,'utf8');
        html = html.replace('</head>','<link rel="icon" type="image/png" href="/brand/sak-logo.png"></head>');
        if (['404', 'map', 'wix-test', 'company-profile', 'account/callback'].includes(route)) { await writeFile(file,html); continue; }
        if (clientRoutedContent) html = html.replace(/<meta[^>]*name="robots"[^>]*>/, '<meta name="robots" content="noindex,follow">');
        const base = slugs.get(route) || (route ? '/'+route+'/' : '/');
        html = html.replace(/href="\/(blog|products)\/([a-f0-9-]{36})\//g,(match,group,id)=> {
          const dest=slugs.get(group+'/'+id);
          return dest ? 'href="'+encodeURI(dest) : match;
        });
        const [group,id]=route.split('/');
        const post=posts.get(id), product=products.get(id);
        const fallbackTitle=plain(html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1]);
        const title=post ? post.title+(duplicates.has(post.title)?' · '+post.slug:'')+branding : titles[route] ? titles[route]+branding : fallbackTitle;
        const meta=/<meta[^>]*name="description"[^>]*content="([^"]*)"[^>]*>/;
        const original=plain(html.match(meta)?.[1]);
        const summary=compact(post ? (duplicates.has(post.title)?post.date.slice(0,10)+' · ':'')+post.title+' — '+(post.excerpt||post.blocks.find(b=>b.text)?.text||post.slug) :
          product ? product.name+' — '+(product.description||'ดูขนาด ตัวเลือก และราคาสินค้า') :
          route==='pine' ? 'เลือกไม้สนรัสเซียสำหรับงานโครงสร้าง พื้น ฝ้า และผนัง ดูขนาด ราคา รูปตัวอย่าง และเปรียบเทียบไม้สนแต่ละประเภทจาก SAK WoodWorks' :
          original || title+' ดูรายละเอียดและติดต่อทีมงาน SAK WoodWorks');
        const teakImage = group === 'teak' ? teakImages.get(id) : undefined;
        const image=absolute(product?.image || post?.cover || post?.blocks.find(b=>b.image?.id)?.image?.url || teakImage || '/story/images/'+(images[group]||'room-pine')+'.webp');
        const wixArticle = group === 'blog' && Boolean(post);
        const langs = languages;
        for (const lang of langs) {
          const path=localeUrl(lang,base);
          const url=absolute(path);
          const localized=localizePage(lang,route,base,routes,html,title,summary);
          const name=localized.title, desc=localized.summary;
          if (privatePage || clientRoutedContent || (wixArticle && lang !== 'th')) {
            const output = wixArticle && lang !== 'th'
              ? localized.html.replace(/<meta[^>]*name="robots"[^>]*>/, '<meta name="robots" content="noindex,follow">')
                .replace('</head>', '<link rel="canonical" href="' + escape(absolute(base)) + '"></head>')
              : localized.html;
            await emit(dir,path,output);
            continue;
          }
          const tags=[
            '<link rel="canonical" href="'+escape(url)+'">',
            '<meta name="description" content="'+escape(desc)+'">',
            ...Object.entries({url,title:name,description:desc,image,type:post?'article':'website',site_name:'SAK WoodWorks',locale:{th:'th_TH',en:'en_US',ru:'ru_RU'}[lang]}).map(([k,v])=>'<meta property="og:'+k+'" content="'+escape(v)+'">'),
            ...Object.entries({card:'summary_large_image',title:name,description:desc,image}).map(([k,v])=>'<meta name="twitter:'+k+'" content="'+escape(v)+'">'),
            schema(route,lang,url,name,desc,image),
          ];
          if (verification && !route) tags.push('<meta name="google-site-verification" content="'+escape(verification)+'">');
          if (/^G-[A-Z0-9]{6,16}$/.test(analyticsId || '')) {
            tags.push(`<script>if(location.origin===${JSON.stringify(origin.origin)}){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${analyticsId}');const analytics=document.createElement('script');analytics.async=true;analytics.src='https://www.googletagmanager.com/gtag/js?id=${analyticsId}';document.head.append(analytics)}</script>`);
          }
          if(!wixArticle) for(const l of [...langs,'x-default']) tags.push('<link rel="alternate" hreflang="'+l+'" href="'+absolute(localeUrl(l==='x-default'?'th':l,base))+'">');
          const output=localized.html.replace(meta,'').replace(/(<title[^>]*>).*?<\/title>/s,(_,opening)=>opening+escape(name)+'</title>').replace('</head>',()=>tags.join('\n')+'</head>');
          await emit(dir,path,output);
          if(!/<meta[^>]*name="robots"[^>]*noindex/i.test(output)) urls.push('<url><loc>'+escape(url)+'</loc></url>');
        }
      }
      for (const [from,to] of redirects) {
        if(from==='/map')continue;
        const href=escape(encodeURI(to));
        await emit(dir,from+'/', '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+absolute(to)+'"><meta http-equiv="refresh" content="0;url='+href+'"><title>SAK WoodWorks</title></head><body><a href="'+href+'">ไปยังหน้าใหม่</a><script>const url=new URL(document.querySelector("a").href);url.search=location.search;if(location.hash)url.hash=location.hash;location.replace(url.href)</script></body></html>');
      }
      await writeFile(new URL('_redirects',dir),rules);
      if (urls.length) {
        await writeFile(new URL('sitemap.xml',dir),'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('\n')+'</urlset>');
        await writeFile(new URL('llms.txt', dir), llmsText());
      }
      await writeFile(new URL('robots.txt',dir),'User-agent: *\nAllow: /\n'+(urls.length?'Sitemap: '+absolute('/sitemap.xml')+'\n':''));
    }
  }
};
