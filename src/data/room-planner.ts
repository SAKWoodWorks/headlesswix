export const roomSize = { width: 5, depth: 4, height: 2.8 };

export const walls = ['back', 'left', 'right', 'front'] as const;
export const surfaces = ['floor', ...walls, 'ceiling'] as const;
export type RoomSurface = (typeof surfaces)[number];

export const productGroups = ['floor', 'panel', 'piece'] as const;
export type ProductGroup = (typeof productGroups)[number];

type RoomProduct = {
  key: string;
  wixId: string;
  group: ProductGroup;
  surfaces: readonly RoomSurface[];
  width: number;
  length: number;
  color: string;
} & (
  | { kind: 'cover'; pattern: 'planks' | 'lining' | 'rounded' | 'slats' }
  | { kind: 'shelf' | 'door' | 'trim' }
);

export const roomProducts: readonly RoomProduct[] = [
  { key: 'floor-narrow', wixId: '9be5166b-e97f-b636-738f-06eb8774ca97', group: 'floor', kind: 'cover', pattern: 'planks', surfaces: ['floor'], width: .096, length: 3, color: '#d9b88c' },
  { key: 'floor-wide', wixId: '13450d1b-4d60-c11b-e11b-a0d688795f7b', group: 'floor', kind: 'cover', pattern: 'planks', surfaces: ['floor'], width: .143, length: 3, color: '#e6cda5' },
  { key: 'lining', wixId: '52c77a6f-003a-fc0c-0d16-0c4c9b60bc42', group: 'panel', kind: 'cover', pattern: 'lining', surfaces: [...walls, 'ceiling'], width: .096, length: 3, color: '#e5c69d' },
  { key: 'blockhouse', wixId: 'fb62cb82-c94f-8e2b-2af3-ae7a969c0583', group: 'panel', kind: 'cover', pattern: 'rounded', surfaces: walls, width: .145, length: 3, color: '#c09868' },
  { key: 'slats', wixId: '42aa802c-a9eb-01a0-2e88-c7bfaddebea9', group: 'panel', kind: 'cover', pattern: 'slats', surfaces: walls, width: .04, length: 2.5, color: '#c6a781' },
  { key: 'shelf', wixId: '8c87b811-4ed8-1a57-957d-fe805d05875b', group: 'piece', kind: 'shelf', surfaces: walls, width: .25, length: 1.22, color: '#d1ad7f' },
  { key: 'door', wixId: '50de971f-7d02-ae5c-8f82-4a6f71bc5b29', group: 'piece', kind: 'door', surfaces: walls, width: .8, length: 2, color: '#ba8c5c' },
  { key: 'trim', wixId: '075b8ac1-5508-46b1-eab6-415552fb3607', group: 'piece', kind: 'trim', surfaces: walls, width: .04, length: 2.5, color: '#98663c' },
];

export const roomProductByKey = new Map(roomProducts.map(product => [product.key, product]));

export type RoomTarget = { surface: RoomSurface; u: number; v: number };
export type RoomPlacement = RoomTarget & { id: string; product: string };
