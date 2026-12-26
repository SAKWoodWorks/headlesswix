import { parse, serialize } from 'parse5';
import { localized } from '../public/i18n/terms.js';
import thai from '../src/i18n/th.json' with { type: 'json' };
import english from '../src/i18n/en.json' with { type: 'json' };
import russian from '../src/i18n/ru.json' with { type: 'json' };
import sourceKeys from '../src/i18n/source-keys.json' with { type: 'json' };

export const languages = ['th', 'en', 'ru'];
const messages = { th: thai, en: english, ru: russian };
const normalize = text => text.trim().replace(/\s+/g, ' ');
const attribute = (node, name) => node.attrs?.find(attr => attr.name === name);
const languageNames = { th: 'ไทย', en: 'English', ru: 'Русский' };
const languageLabels = { th: 'เลือกภาษา', en: 'Select language', ru: 'Выберите язык' };
const preserved = new Set(['script', 'style', 'template', 'noscript', 'code', 'pre', 'svg']);
const translatableAttributes = new Set(['aria-label', 'placeholder', 'title', 'alt']);

export function localeUrl(lang, path) {
  return lang === 'th' ? path : '/' + lang + path;
}

export function localizeRouteLink(href, lang, routes) {
  if (!href?.startsWith('/') || href.startsWith('//')) return href;
  const [, pathname, suffix] = href.match(/^([^?#]*)(.*)$/);
  let path;
  try { path = decodeURI(pathname); } catch { return href; }
  const canonical = routes.get(path.endsWith('/') ? path : path + '/');
  return canonical ? encodeURI(localeUrl(lang, canonical)) + suffix : href;
}

export function browserCatalog(lang) {
  return { messages: messages[lang], sources: sourceKeys };
}

export function localizePage(lang, route, path, routes, html, title, summary) {
  const wixArticle = route.startsWith('blog/') && !route.startsWith('blog/categories/');
  const blogIndex = route === 'blog';
  const branding = ' | SAK WoodWorks';
  const document = parse(html);
  const translate = (text, key) => {
    const source = normalize(text);
    if (!source) return text;
    const messageKey = key || (Object.hasOwn(sourceKeys, source) ? sourceKeys[source] : undefined);
    const value = messages[lang][messageKey];
    if (value !== undefined) return text.replace(text.trim(), () => value);
    if (lang === 'th' || messageKey) {
      return messageKey ? text.replace(text.trim(), () => messages.th[messageKey] ?? source) : text;
    }
    const translated = localized(source, lang, {});
    return translated === source ? text : text.replace(text.trim(), () => translated);
  };
  const translateTitle = value => value.endsWith(branding)
    ? translate(value.slice(0, -branding.length)) + branding
    : translate(value);

  function visit(node, preserveText = false) {
    if (node.nodeName === '#text') {
      if (preserveText) return;
      const key = attribute(node.parentNode, 'data-i18n-key')?.value;
      node.value = blogIndex && node.parentNode.tagName === 'title'
        ? translateTitle(node.value)
        : translate(node.value, key);
      return;
    }
    const tag = node.tagName;
    if (preserved.has(tag) || tag === 'astro-island') return;
    const classes = attribute(node, 'class')?.value.split(/\s+/) ?? [];
    if (wixArticle && tag === 'title') return;
    if (tag === 'html') attribute(node, 'lang').value = lang;
    const languageLink = attribute(node, 'data-language')?.value;
    if (languageLink) {
      attribute(node, 'href').value = encodeURI(localeUrl(languageLink, path));
      if (languageLink === lang) node.attrs.push({ name: 'aria-current', value: 'page' });
      return;
    }
    if (classes.includes('language-code')) {
      node.childNodes[0].value = languageNames[lang];
      return;
    }
    if (classes.includes('language-trigger')) {
      attribute(node, 'aria-label').value = languageLabels[lang] + ': ' + languageNames[lang];
    }
    for (const attr of node.attrs ?? []) {
      if (attr.name === 'href' && tag === 'a') attr.value = localizeRouteLink(attr.value, lang, routes);
      if (blogIndex && tag === 'meta' && attribute(node, 'name')?.value === 'description' && attr.name === 'content') {
        attr.value = translate(attr.value);
      }
      if (!preserveText && !classes.includes('language-trigger') && translatableAttributes.has(attr.name) && attribute(node, 'translate')?.value !== 'no') {
        attr.value = translate(attr.value);
      }
    }
    if (attribute(node, 'translate')?.value === 'no' || attribute(node, 'data-wix-content')) {
      // The language menu keeps its own names but still needs its active locale and links.
      if (classes.includes('site-languages')) {
        for (const child of node.childNodes ?? []) visit(child, true);
      }
      return;
    }
    for (const child of node.childNodes ?? []) visit(child, preserveText);
  }
  visit(document);

  const seoTitle = messages[lang]['seo.' + route + '.title'];
  const seoSummary = messages[lang]['seo.' + route + '.description'];
  return {
    html: serialize(document),
    title: wixArticle ? title : seoTitle ? seoTitle + branding : translateTitle(title),
    summary: wixArticle ? summary : seoSummary ?? translate(summary),
  };
}
