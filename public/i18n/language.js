import { localized } from './terms.js';

const lang = document.documentElement.lang;
const menu = document.querySelector('.site-languages details');
if (menu) {
  for (const link of menu.querySelectorAll('[data-language]')) {
    link.search = location.search;
    link.hash = location.hash;
  }
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    const options = menu.querySelector('.language-options');
    options.style.left = '';
    options.style.right = '';
    if (options.getBoundingClientRect().left < 4) {
      options.style.left = '0';
      options.style.right = 'auto';
    }
  });
}

const liveRegions = [...document.querySelectorAll(
  'astro-island, #delivery, #map, #matches, #wood-calculator',
)];
if (['en', 'ru'].includes(lang) && liveRegions.length) {
  localizeLiveRegions().catch(error => console.warn('Live translations unavailable:', error));
}

async function localizeLiveRegions() {
  const response = await fetch('/i18n/' + lang + '-runtime.json');
  if (!response.ok) throw new Error('Language file unavailable');
  const { sources, messages, routes } = await response.json();
  const originals = new WeakMap();
  const attributes = ['placeholder', 'aria-label', 'title', 'alt', 'href'];
  const skipped = 'script,style,template,noscript,code,pre,[translate="no"],[data-wix-content]';

  function translate(node, key, value, write) {
    if (!value?.trim()) return;
    const previous = originals.get(node)?.[key];
    if (previous === value) return;
    const source = value.trim().replace(/\s+/g, ' ');
    const messageKey = Object.hasOwn(sources, source) ? sources[source] : undefined;
    const translated = messages[messageKey] ?? localized(source, lang, {});
    if (translated === source) return;
    const output = value.replace(value.trim(), () => translated);
    const seen = originals.get(node) ?? {};
    seen[key] = output;
    originals.set(node, seen);
    write(output);
  }

  function translateLink(link) {
    const href = link.getAttribute('href');
    if (!href?.startsWith('/') || href.startsWith('//')) return;
    const [, pathname, suffix] = href.match(/^([^?#]*)(.*)$/);
    let path;
    try { path = decodeURI(pathname); } catch { return; }
    const canonical = routes[path.endsWith('/') ? path : path + '/'];
    if (canonical) link.setAttribute('href', encodeURI('/' + lang + canonical) + suffix);
  }

  function render(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement && !node.parentElement.closest(skipped + ',[lang="th"]')) {
        translate(node, 'text', node.data, output => { node.data = output; });
      }
      return;
    }
    if (!(node instanceof Element) || node.closest(skipped)) return;
    if (node.matches('a[href]')) translateLink(node);
    if (!node.closest('[lang="th"]')) {
      for (const attr of attributes) {
        if (attr === 'href' || !node.hasAttribute(attr)) continue;
        translate(node, attr, node.getAttribute(attr), output => node.setAttribute(attr, output));
      }
    }
    node.childNodes.forEach(render);
  }

  function observe(region) {
    render(region);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'childList') record.addedNodes.forEach(render);
        else render(record.target);
      }
    });
    observer.observe(region, {
      subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes,
    });
  }

  for (const region of liveRegions) {
    if (region.matches('astro-island[ssr]')) {
      region.addEventListener('astro:hydrate', () => observe(region), { once: true });
    } else {
      observe(region);
    }
  }
}
