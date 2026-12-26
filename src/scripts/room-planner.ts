import { roomProductByKey, type RoomPlacement, type RoomSurface, type RoomTarget } from '../data/room-planner';
import { languagePath } from '../i18n/paths';
import type { createRoomScene, RoomView } from './room-scene';

const storageKey = 'sakwoodworks-room-planner-v1';

function readPlacements(): RoomPlacement[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(item =>
      typeof item?.id === 'string'
      && roomProductByKey.get(item.product)?.surfaces.includes(item.surface)
      && typeof item.u === 'number' && item.u >= 0 && item.u <= 1
      && typeof item.v === 'number' && item.v >= 0 && item.v <= 1
    );
  } catch {
    return [];
  }
}

function savePlacements(placements: RoomPlacement[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(placements));
  } catch {
    // The room still works when the browser blocks local storage.
  }
}

function makeNode<K extends keyof HTMLElementTagNameMap>(tag: K, content: string) {
  const element = document.createElement(tag);
  element.textContent = content;
  return element;
}

export function mountRoomPlanner() {
  const root = document.getElementById('room-planner');
  if (!root) return;

  const config = JSON.parse(root.querySelector('#room-config')!.textContent!) as {
    copy: Record<string, Record<string, string>>;
    productHrefs: Record<string, string>;
  };
  const language = document.documentElement.lang;
  const copy = config.copy[language] ?? config.copy.th;
  const t = (key: string, values: Record<string, string> = {}) =>
    copy[key].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');

  const canvas = root.querySelector('canvas')!;
  const stage = root.querySelector<HTMLElement>('.room-stage')!;
  const fallback = root.querySelector<HTMLElement>('.room-stage-fallback')!;
  const outline = fallback.querySelector('.room-stage-outline')!;
  const hint = root.querySelector<HTMLElement>('.room-stage-hint')!;
  const status = root.querySelector<HTMLElement>('#room-status')!;
  const placementsList = root.querySelector<HTMLUListElement>('[data-room-placements]')!;
  const empty = root.querySelector<HTMLElement>('[data-room-empty]')!;
  const undo = root.querySelector<HTMLButtonElement>('[data-room-undo]')!;
  const reset = root.querySelector<HTMLButtonElement>('[data-room-reset]')!;
  const details = root.querySelector<HTMLAnchorElement>('[data-product-link]')!;
  const products = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-product]'));
  const targets = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-surface]'));
  const views = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-view]'));
  const zooms = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-zoom]'));
  const filters = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  root.querySelector('.room-targets')?.setAttribute('aria-label', t('targets'));
  root.querySelector('.room-filters')?.setAttribute('aria-label', t('filters'));
  canvas.setAttribute('aria-label', t('preview'));

  let scene: Awaited<ReturnType<typeof createRoomScene>> | undefined;
  let selected: string | undefined;
  let filter = 'all';
  let placements = readPlacements();
  let sequence = 0;
  const history: RoomPlacement[][] = [];

  const productName = (key: string) => t('product.' + key);
  const surfaceName = (id: RoomSurface) => t('surface.' + id);

  function announce(key: string, values?: Record<string, string>) {
    status.textContent = t(key, values);
  }

  function updateProducts() {
    const product = selected ? roomProductByKey.get(selected) : undefined;
    for (const button of products) {
      button.hidden = filter !== 'all' && button.dataset.group !== filter;
      button.setAttribute('aria-pressed', String(button.dataset.product === selected));
    }
    for (const button of targets) {
      const surface = button.dataset.surface as RoomSurface;
      button.disabled = !product?.surfaces.includes(surface);
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    details.hidden = !product;
    if (product) details.href = languagePath(config.productHrefs[product.key]);
  }

  function updatePlacements() {
    scene?.setPlacements(placements);
    outline.classList.toggle('is-applied', placements.length > 0);
    undo.disabled = history.length === 0;
    reset.disabled = placements.length === 0;
    empty.hidden = placements.length > 0;
    placementsList.hidden = placements.length === 0;
    placementsList.replaceChildren(...placements.map(placement => {
      const item = document.createElement('li');
      const label = document.createElement('span');
      const name = productName(placement.product);
      const surface = surfaceName(placement.surface);
      label.append(makeNode('strong', name), makeNode('small', surface));
      const remove = makeNode('button', '×');
      remove.type = 'button';
      remove.dataset.remove = placement.id;
      remove.setAttribute('aria-label', t('remove', { product: name, surface }));
      item.append(label, remove);
      return item;
    }));
  }

  function commit(next: RoomPlacement[]) {
    history.push(placements);
    if (history.length > 30) history.shift();
    placements = next;
    savePlacements(placements);
    updatePlacements();
  }

  function updateView(view: RoomView) {
    for (const button of views) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  }

  function place(target: RoomTarget) {
    if (!selected) {
      announce('choose');
      return;
    }
    const product = roomProductByKey.get(selected)!;
    if (!product.surfaces.includes(target.surface)) {
      announce('invalid', { product: productName(product.key), surface: surfaceName(target.surface) });
      return;
    }

    const next = placements.filter(previous => {
      if (previous.surface !== target.surface) return true;
      const kind = roomProductByKey.get(previous.product)?.kind;
      if (kind !== product.kind) return true;
      if (kind === 'cover' || kind === 'trim') return false;
      const sameWidth = Math.abs(previous.u - target.u) < .025;
      return !sameWidth || (kind === 'shelf' && Math.abs(previous.v - target.v) >= .035);
    });
    next.push({ ...target, product: product.key, id: Date.now() + '-' + ++sequence });
    commit(next);
    const view = scene?.showSurface(target.surface);
    if (view) updateView(view);
    announce('placed', { product: productName(product.key), surface: surfaceName(target.surface) });
  }

  for (const button of products) {
    button.addEventListener('click', event => {
      selected = button.dataset.product;
      updateProducts();
      scene?.highlight(null, undefined);
      announce('selected', { product: productName(selected!) });
      if (event.detail > 0 && window.matchMedia('(max-width: 900px)').matches) {
        root.querySelector('#room-preview')?.scrollIntoView({ block: 'start' });
      }
    });
  }
  for (const button of filters) {
    button.addEventListener('click', () => {
      filter = button.dataset.filter ?? 'all';
      if (selected && filter !== 'all' && roomProductByKey.get(selected)?.group !== filter) {
        selected = undefined;
        announce('choose');
      }
      updateProducts();
    });
  }
  for (const button of targets) {
    button.addEventListener('click', () => place({ surface: button.dataset.surface as RoomSurface, u: .5, v: .55 }));
  }
  for (const button of views) {
    button.addEventListener('click', () => {
      const view = button.dataset.view as RoomView;
      scene?.setView(view);
      updateView(view);
    });
  }
  for (const button of zooms) {
    const inward = button.dataset.zoom === 'in';
    button.setAttribute('aria-label', t(inward ? 'zoomIn' : 'zoomOut'));
    button.addEventListener('click', () => scene?.zoomBy(inward ? 1.18 : 1 / 1.18));
  }

  undo.addEventListener('click', () => {
    const previous = history.pop();
    if (!previous) return;
    placements = previous;
    savePlacements(placements);
    updatePlacements();
    announce('undone');
  });
  reset.addEventListener('click', () => {
    if (placements.length === 0) return;
    commit([]);
    announce('cleared');
  });
  placementsList.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-remove]');
    const placement = placements.find(item => item.id === button?.dataset.remove);
    if (!placement) return;
    commit(placements.filter(item => item !== placement));
    announce('removed', { product: productName(placement.product), surface: surfaceName(placement.surface) });
    (placementsList.querySelector<HTMLButtonElement>('button') ?? undo).focus();
  });

  type Gesture = { id: number; x: number; y: number; startX: number; startY: number; dragged: boolean };
  let gesture: Gesture | undefined;
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const { clientX: x, clientY: y } = event;
    gesture = { id: event.pointerId, x, y, startX: x, startY: y, dragged: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    const { clientX: x, clientY: y } = event;
    if (gesture?.id === event.pointerId) {
      if (!gesture.dragged && Math.hypot(x - gesture.startX, y - gesture.startY) < 5) return;
      scene?.rotate(x - gesture.x, y - gesture.y);
      gesture.x = x;
      gesture.y = y;
      gesture.dragged = true;
      canvas.classList.add('is-dragging');
      return;
    }
    const target = scene?.targetAt(x, y) ?? null;
    const product = selected ? roomProductByKey.get(selected) : undefined;
    canvas.classList.toggle('is-targeting', Boolean(target && product?.surfaces.includes(target.surface)));
    scene?.highlight(target, product);
  });
  function endGesture() {
    gesture = undefined;
    canvas.classList.remove('is-dragging', 'is-targeting');
    scene?.highlight(null, undefined);
  }
  canvas.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const target = gesture.dragged ? null : scene?.targetAt(event.clientX, event.clientY);
    if (target) place(target);
    endGesture();
  });
  canvas.addEventListener('pointercancel', endGesture);
  canvas.addEventListener('pointerleave', () => {
    if (!gesture) endGesture();
  });

  function useFallback() {
    scene?.stop();
    scene = undefined;
    canvas.hidden = true;
    fallback.hidden = false;
    fallback.querySelector('p')!.textContent = t('unavailable');
    hint.hidden = true;
    for (const button of [...views, ...zooms]) button.disabled = true;
  }
  fallback.querySelector('p')!.textContent = t('loading');
  canvas.addEventListener('webglcontextlost', useFallback);
  updateProducts();
  updatePlacements();
  void import('./room-scene')
    .then(({ createRoomScene }) => createRoomScene(canvas, stage))
    .then(next => {
      scene = next;
      canvas.hidden = false;
      fallback.hidden = true;
      scene.setPlacements(placements);
      for (const button of [...views, ...zooms]) button.disabled = false;
    })
    .catch(error => {
      console.error('Room planner:', error);
      useFallback();
    });
}
