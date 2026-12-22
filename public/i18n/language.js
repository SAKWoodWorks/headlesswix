import { localized } from './terms.js';

const supported = ['th', 'en', 'ru'];
const pageLanguage = document.documentElement.lang;
const alternates = new Map([...document.querySelectorAll('link[hreflang]')].map(link =>
  [link.hreflang, new URL(link.href).pathname]));
const buttons = [...document.querySelectorAll('[data-language]')];
const dropdown = document.querySelector('.site-languages details');
const trigger = dropdown.querySelector('summary');
const languageLabels = { th: 'เลือกภาษา: ไทย', en: 'Select language: English', ru: 'Выберите язык: русский' };

function closeLanguages() {
  dropdown.open = false;
  trigger.focus();
}
document.addEventListener('click', event => {
  if (!dropdown.contains(event.target)) dropdown.open = false;
});
dropdown.addEventListener('keydown', event => {
  if (event.key === 'Escape' && dropdown.open) closeLanguages();
});
dropdown.addEventListener('focusout', event => {
  if (event.relatedTarget && !dropdown.contains(event.relatedTarget)) dropdown.open = false;
});
dropdown.addEventListener('toggle', () => {
  if (dropdown.open) {
    const options = dropdown.querySelector('.language-options');
    options.style.left = '';
    options.style.right = '';
    if (options.getBoundingClientRect().left < 4) {
      options.style.left = '0';
      options.style.right = 'auto';
    }
  }
});
const storedKey = 'sak-language';
const attributes = ['placeholder', 'aria-label', 'title', 'alt', 'content'];
const isBlogPage = /^\/blog(?:\/|$)/.test(location.pathname);
const ignored = [
  'script', 'style', 'template', 'noscript', '[translate="no"]', '[data-wix-content]', 'code', 'pre',
  ...(isBlogPage ? ['main', 'title', 'meta[name="description"]'] : []),
].join(',');
const originals = new WeakMap();
const files = new Map();
let language = 'th';
let dictionary = {};
let request = 0;

function file(path) {
  if (!files.has(path)) {
    files.set(path, fetch(path).then(response => {
      if (!response.ok) throw new Error('Language file unavailable');
      return response.json();
    }).catch(error => { files.delete(path); throw error; }));
  }
  return files.get(path);
}

function renderValue(node, key, current, write) {
  if (!current.trim()) return;
  const history = originals.get(node) || new Map();
  const previous = history.get(key);
  const source = previous && current === previous.display ? previous.source : current;
  const trimmed = source.trim().replace(/\s+/g, ' ');
  const translation = language === 'th' ? trimmed : localized(trimmed, language, dictionary);
  const display = translation === trimmed ? source : source.replace(source.trim(), () => translation);
  history.set(key, { source, display });
  originals.set(node, history);
  if (display !== current) write(display);
}

function render(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (node.parentElement && !node.parentElement.closest(ignored)) {
      renderValue(node, 'text', node.data, value => { node.data = value; });
    }
    return;
  }
  if (!(node instanceof Element) || node.closest(ignored)) return;
  for (const attr of attributes) {
    if (attr === 'content' && !node.matches('meta[name="description"]')) continue;
    if (node.hasAttribute(attr)) renderValue(node, attr, node.getAttribute(attr), value => node.setAttribute(attr, value));
  }
  for (const child of node.childNodes) render(child);
}

const observer = new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'childList') record.addedNodes.forEach(render);
    else render(record.target);
  }
});
function observe() {
  observer.observe(document.documentElement, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attributes});
}

async function select(next, remember) {
  if (!supported.includes(next)) return;
  if (remember && alternates.has(next)) {
    try { localStorage.setItem(storedKey,next); } catch {}
    const target = alternates.get(next);
    if (target !== location.pathname) {
      location.assign(target + location.search + location.hash);
      return;
    }
  }
  const ticket = ++request;
  try {
    let translations = {};
    if (next !== 'th') {
      const assets = [file('/i18n/' + next + '/site.json')];
      if (location.pathname === '/' && next === 'en') assets.push(file('/i18n/home-en.json'));
      translations = Object.assign({}, ...await Promise.all(assets));
    }
    if (ticket !== request) return;
    observer.disconnect();
    language = next;
    dictionary = translations;
    document.documentElement.lang = next;
    render(document.documentElement);
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === next)));
    trigger.querySelector('.language-code').textContent = { th: 'ไทย', en: 'English', ru: 'Русский' }[next];
    trigger.setAttribute('aria-label', languageLabels[next]);
    document.documentElement.removeAttribute('data-language-pending');
    if (remember) {
      try { localStorage.setItem(storedKey,next); } catch {}
    }
    if (next !== 'th') observe();
  } catch {
    if (ticket !== request) return;
    document.documentElement.removeAttribute('data-language-pending');
    const messages = { th:'โหลดภาษาไม่สำเร็จ กรุณาลองอีกครั้ง', en:'Unable to load language. Please try again.', ru:'Не удалось загрузить язык. Попробуйте ещё раз.' };
    const status = document.querySelector('.language-status');
    if (status) status.textContent = messages[next];
  }
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    const status = document.querySelector('.language-status');
    if (status) status.textContent = '';
    closeLanguages();
    select(button.dataset.language, true);
  });
}
let initial;
try { initial = localStorage.getItem(storedKey); } catch {}
if (supported.includes(pageLanguage) && pageLanguage !== 'th') {
  select(pageLanguage, false);
} else if (supported.includes(initial) && initial !== 'th') select(initial, false);
