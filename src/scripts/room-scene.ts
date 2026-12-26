import * as THREE from 'three';
import { roomProductByKey, roomSize, walls, type RoomPlacement, type RoomSurface, type RoomTarget } from '../data/room-planner';

type Product = NonNullable<ReturnType<typeof roomProductByKey.get>>;
type CoverProduct = Extract<Product, { kind: 'cover' }>;
export type RoomView = 'room' | 'plan' | 'ceiling';

type Surface = {
  id: RoomSurface;
  width: number;
  height: number;
  group: THREE.Group;
  face: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  pieces: THREE.Group;
  neutral: THREE.MeshStandardMaterial;
};

const { width, depth, height } = roomSize;
const wallThickness = .12;
const defaultYaw = .71;
const defaultPitch = .54;
const swatchSize = 1024;

function material(color: string | number) {
  return new THREE.MeshStandardMaterial({ color, roughness: .86 });
}

function solid(w: number, h: number, d: number, finish: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), finish);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

async function loadGrain() {
  const image = new Image();
  image.src = '/story/room/grain.webp';
  try {
    await image.decode();
    return image;
  } catch {
    return undefined;
  }
}

function seededNoise(n: number) {
  const value = Math.sin(n * 127.1 + 1.7) * 43758.5453;
  return value - Math.floor(value);
}

function paintBoard(ctx: CanvasRenderingContext2D, grain: HTMLImageElement | undefined, x: number, y: number, w: number, h: number, color: string, index: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  if (grain) {
    const start = Math.floor(seededNoise(index + 3) * 120);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = .40;
    ctx.drawImage(grain, start, 0, grain.width - 120, grain.height, x, y, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = seededNoise(index) * .21;
  ctx.fillStyle = index % 3 ? '#fff5dc' : '#634930';
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
}

function makeCover(product: CoverProduct, surface: Surface, grain: HTMLImageElement | undefined) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = swatchSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return material(product.color);

  const slats = product.pattern === 'slats';
  const pitch = slats ? product.width * 1.74 : product.width;
  const fullWidth = slats ? surface.height : surface.width;
  const fullHeight = slats ? surface.width : surface.height;
  const rowHeight = pitch / fullHeight * swatchSize;
  const boardLength = product.length / fullWidth * swatchSize;
  const plankHeight = slats ? rowHeight / 1.74 : rowHeight;
  if (slats) {
    ctx.translate(0, swatchSize);
    ctx.rotate(-Math.PI / 2);
  }
  ctx.fillStyle = slats ? '#5e5144' : '#9c7b55';
  ctx.fillRect(0, 0, swatchSize, swatchSize);

  for (let row = 0; row * rowHeight < swatchSize; row++) {
    const y = row * rowHeight;
    const start = product.pattern === 'planks' ? -seededNoise(row) * boardLength : 0;
    for (let x = start, col = 0; x < swatchSize; x += boardLength, col++) {
      paintBoard(ctx, grain, x, y, boardLength + .4, plankHeight + .4, product.color, row * 17 + col);
      if (product.pattern === 'planks' && x > 0) {
        ctx.fillStyle = '#68462342';
        ctx.fillRect(x, y, 1.2, plankHeight);
      }
    }
    if (product.pattern === 'rounded') {
      const shade = ctx.createLinearGradient(0, y, 0, y + plankHeight);
      shade.addColorStop(0, '#4a301f65');
      shade.addColorStop(.32, '#ffffff42');
      shade.addColorStop(.72, '#ffffff00');
      shade.addColorStop(1, '#50331880');
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, swatchSize, plankHeight);
    } else if (!slats) {
      ctx.fillStyle = product.pattern === 'lining' ? '#60401c77' : '#73513258';
      ctx.fillRect(0, y, swatchSize, product.pattern === 'lining' ? 2.4 : 1.1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 6;
  return new THREE.MeshStandardMaterial({ map: texture, roughness: .82 });
}

function makePiece(placement: RoomPlacement, product: Product, surface: Surface, grain: THREE.Texture | null, hardware: THREE.Material) {
  const model = new THREE.Group();
  const timber = new THREE.MeshStandardMaterial({ color: product.color, map: grain, roughness: .8 });
  const floor = -surface.height / 2;
  const size = product.kind === 'shelf' ? product.length : product.width;
  const margin = Math.min(size / 2 + .07, surface.width / 2);
  const x = THREE.MathUtils.clamp((placement.u - .5) * surface.width, -surface.width / 2 + margin, surface.width / 2 - margin);
  const put = (w: number, h: number, d: number, px: number, py: number, pz: number, finish: THREE.Material = timber) => {
    const mesh = solid(w, h, d, finish);
    mesh.position.set(px, py, pz);
    model.add(mesh);
  };

  if (product.kind === 'shelf') {
    const y = THREE.MathUtils.clamp((placement.v - .5) * surface.height, floor + .28, -floor - .22);
    put(product.length, .024, product.width, x, y, product.width / 2 + .015);
    for (const offset of [-.43, .43]) {
      put(.025, .13, .025, x + offset, y - .078, .035, hardware);
      put(.025, .022, product.width * .8, x + offset, y - .025, product.width * .4, hardware);
    }
  } else if (product.kind === 'door') {
    const w = product.width;
    const h = product.length;
    const cy = floor + h / 2 + .015;
    put(w, h, .052, x, cy, .039);
    put(w + .13, .065, .095, x, floor + h + .061, .049);
    for (const offset of [-w / 2 - .031, w / 2 + .031]) {
      put(.06, h + .075, .095, x + offset, floor + (h + .075) / 2, .049);
    }
    const panel = material('#b58a60');
    put(w - .19, .83, .013, x, cy + .43, .071, panel);
    put(w - .19, .75, .013, x, cy - .43, .071, panel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.029, 12, 8), hardware);
    knob.position.set(x + w / 2 - .09, cy, .106);
    model.add(knob);
  } else {
    put(surface.width, product.width, .02, 0, floor + product.width / 2, .02);
  }
  return model;
}

function clearPieces(group: THREE.Group, shared: THREE.Material) {
  const materials = new Set<THREE.Material>();
  group.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    if (object.material !== shared) materials.add(object.material);
  });
  group.clear();
  for (const finish of materials) finish.dispose();
}

export async function createRoomScene(canvas: HTMLCanvasElement, stage: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#eae9e3');
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 80);
  scene.add(new THREE.HemisphereLight('#fdf8ee', '#909ca5', 2.05));
  const sun = new THREE.DirectionalLight('#fff4df', 2.5);
  sun.position.set(5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .025;
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.bottom = -7;
  sun.shadow.camera.far = 24;
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), material('#eae9e3'));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.195;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(24, 48, '#aeb6bb', '#b9b9ad');
  grid.position.y = -.19;
  grid.material.transparent = true;
  grid.material.opacity = .29;
  scene.add(grid);

  const base = solid(width + wallThickness * 2, .18, depth + wallThickness * 2, material('#b7b7ad'));
  base.position.y = -.095;
  scene.add(base);

  const tiles = new Map<RoomSurface, Surface>();
  function addSurface(id: RoomSurface, w: number, h: number, color: string) {
    const group = new THREE.Group();
    const neutral = material(color);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), neutral);
    face.receiveShadow = true;
    face.userData.surface = id;
    const pieces = new THREE.Group();
    group.add(face, pieces);
    scene.add(group);
    const tile = { id, group, face, width: w, height: h, neutral, pieces };
    tiles.set(id, tile);
    return tile;
  }

  const floor = addSurface('floor', width, depth, '#dbd9d0');
  floor.group.rotation.x = -Math.PI / 2;
  const ceiling = addSurface('ceiling', width, depth, '#eeeae2');
  ceiling.group.rotation.x = -Math.PI / 2;
  ceiling.group.position.y = height;
  const plaster = material('#dedcd3');
  const positions = [
    { id: 'back', w: width, x: 0, z: -depth / 2, yaw: 0, color: '#f1ede2' },
    { id: 'left', w: depth, x: -width / 2, z: 0, yaw: Math.PI / 2, color: '#e8e9e4' },
    { id: 'right', w: depth, x: width / 2, z: 0, yaw: -Math.PI / 2, color: '#e8e9e4' },
    { id: 'front', w: width, x: 0, z: depth / 2, yaw: Math.PI, color: '#f1ede2' },
  ] as const;
  for (const wall of positions) {
    const tile = addSurface(wall.id, wall.w, height, wall.color);
    tile.group.position.set(wall.x, height / 2, wall.z);
    tile.group.rotation.y = wall.yaw;
    const body = solid(wall.w + wallThickness, height, wallThickness, plaster);
    body.position.z = -wallThickness / 2 - .002;
    tile.group.add(body);
  }

  const marker = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color: '#4287db', transparent: true, opacity: .19, depthWrite: false }),
  );
  marker.renderOrder = 2;
  marker.visible = false;
  scene.add(marker);

  const grain = await loadGrain();
  const grainTexture = grain ? new THREE.Texture(grain) : null;
  if (grainTexture) {
    grainTexture.colorSpace = THREE.SRGBColorSpace;
    grainTexture.needsUpdate = true;
  }
  const hardware = material('#4a4239');
  const finishes = new Map<string, THREE.MeshStandardMaterial>();
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const facing = new THREE.Vector3(0, 0, 1);
  const normal = new THREE.Vector3();
  const aimed = new THREE.Vector3();
  let view: RoomView = 'room';
  let yaw = defaultYaw;
  let pitch = defaultPitch;
  let zoom = 1;
  let frame = 0;

  function draw() {
    frame = 0;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    const aspect = w / h;
    const halfHeight = Math.max(view === 'room' ? 6.1 : 5.7, 7.2 / aspect) / (2 * zoom);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    aimed.set(0, view === 'ceiling' ? height - .25 : view === 'plan' ? 0 : 1.17, 0);
    const distance = 13;
    const radius = distance * Math.cos(pitch);
    camera.position.set(Math.sin(yaw) * radius, aimed.y + distance * Math.sin(pitch), Math.cos(yaw) * radius);
    camera.lookAt(aimed);
    camera.updateProjectionMatrix();

    for (const id of walls) {
      const tile = tiles.get(id)!;
      normal.copy(facing).applyQuaternion(tile.group.quaternion);
      tile.group.visible = view === 'room' && aimed.copy(camera.position).sub(tile.group.position).dot(normal) > 0;
    }
    ceiling.group.visible = view === 'ceiling';
    renderer.setSize(w, h, false);
    renderer.render(scene, camera);
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const resize = new ResizeObserver(requestDraw);
  resize.observe(stage);
  draw();

  function setView(next: RoomView) {
    view = next;
    yaw = next === 'plan' ? 0 : defaultYaw;
    pitch = next === 'room' ? defaultPitch : next === 'ceiling' ? 1.09 : Math.PI / 2 - .002;
    zoom = 1;
    marker.visible = false;
    requestDraw();
  }

  const wallViews: Partial<Record<RoomSurface, number>> = {
    back: .64,
    left: .92,
    right: -.92,
    front: -Math.PI + .64,
  };

  return {
    setView,
    showSurface(id: RoomSurface) {
      if (id === 'ceiling') {
        if (view !== 'ceiling') setView('ceiling');
      } else if (id === 'floor') {
        if (view === 'ceiling') setView('plan');
      } else if (view !== 'room' || !tiles.get(id)?.group.visible) {
        setView('room');
        yaw = wallViews[id] ?? defaultYaw;
      }
      return view;
    },
    zoomBy(amount: number) {
      zoom = THREE.MathUtils.clamp(zoom * amount, .68, 2.35);
      marker.visible = false;
      requestDraw();
    },
    rotate(dx: number, dy: number) {
      if (view !== 'room') return;
      yaw -= dx * .009;
      pitch = THREE.MathUtils.clamp(pitch + dy * .006, .16, 1.19);
      marker.visible = false;
      requestDraw();
    },
    targetAt(clientX: number, clientY: number): RoomTarget | null {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return null;
      pointer.set((clientX - bounds.left) / bounds.width * 2 - 1, 1 - (clientY - bounds.top) / bounds.height * 2);
      raycaster.setFromCamera(pointer, camera);
      const active = [...tiles.values()].filter(tile => tile.group.visible && (view !== 'ceiling' || tile.id === 'ceiling'));
      const [hit] = raycaster.intersectObjects(active.map(tile => tile.face), false);
      return hit?.uv ? { surface: hit.object.userData.surface, u: hit.uv.x, v: hit.uv.y } : null;
    },
    highlight(target: RoomTarget | null, product: Product | undefined) {
      marker.visible = Boolean(target && product?.surfaces.includes(target.surface));
      if (marker.visible && target && product) {
        const tile = tiles.get(target.surface)!;
        const coversSurface = product.kind === 'cover' || product.kind === 'trim';
        const markerWidth = coversSurface ? tile.width : product.kind === 'shelf' ? product.length : product.width;
        const markerHeight = product.kind === 'trim' ? product.width : coversSurface ? tile.height : product.kind === 'shelf' ? .15 : product.length;
        const localX = coversSurface ? 0 : THREE.MathUtils.clamp((target.u - .5) * tile.width, (markerWidth - tile.width) / 2, (tile.width - markerWidth) / 2);
        const localY = product.kind === 'cover' ? 0 : product.kind === 'shelf'
          ? THREE.MathUtils.clamp((target.v - .5) * tile.height, .28 - tile.height / 2, tile.height / 2 - .22)
          : (markerHeight - tile.height) / 2 + .01;
        marker.position.set(localX, localY, .007);
        tile.group.localToWorld(marker.position);
        marker.quaternion.copy(tile.group.quaternion);
        marker.scale.set(markerWidth, markerHeight, 1);
      }
      requestDraw();
    },
    setPlacements(placements: readonly RoomPlacement[]) {
      for (const tile of tiles.values()) {
        tile.face.material = tile.neutral;
        clearPieces(tile.pieces, hardware);
      }
      for (const placement of placements) {
        const product = roomProductByKey.get(placement.product);
        const tile = tiles.get(placement.surface);
        if (!product || !tile) continue;
        if (product.kind === 'cover') {
          const key = product.key + '/' + tile.width + '/' + tile.height;
          let finish = finishes.get(key);
          if (!finish) {
            finish = makeCover(product, tile, grain);
            finishes.set(key, finish);
          }
          tile.face.material = finish;
        } else {
          tile.pieces.add(makePiece(placement, product, tile, grainTexture, hardware));
        }
      }
      requestDraw();
    },
    stop() {
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
      renderer.dispose();
    },
  };
}
