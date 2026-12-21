import { pineCategories } from './pine-categories';
import { bambooCategories } from './bamboo';
import teak from './teak-cms.json';

export const materials = [
  {
    key: 'pine', name: 'ไม้สน', brand: 'SAK WoodWorks', href: '/pine/', image: 'room-pine.webp',
    categories: pineCategories.map(({ name, slug }) => ({ name, href: '/pine/' + slug + '/' })),
  },
  {
    key: 'teak', name: 'ไม้สัก', brand: 'sakwood', href: '/teak/', image: 'room-teak.webp',
    categories: teak.collections.map(({ label, id }) => ({ name: label, href: '/teak/#' + id })),
  },
  {
    key: 'bamboo', name: 'ไม้ไผ่', brand: 'Fused Bamboo', href: '/fusedbamboo/', image: 'room-bamboo.webp',
    categories: bambooCategories,
  },
];
