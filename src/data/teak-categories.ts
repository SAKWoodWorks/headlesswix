import catalog from './teak-cms.json' with { type: 'json' };

// The previous teak poles page lists rough-planed dimensions without prices.
const poleSizes = [
  ['70 × 95', '2,200 / 2,500 / 2,800 / 3,100'],
  ['70 × 120', '2,200 / 2,500 / 2,800 / 3,100'],
  ['70 × 145', '2,200 / 2,500 / 2,800 / 3,100'],
  ['70 × 195', '2,200 / 2,500 / 2,800 / 3,100'],
  ['70 × 220', '2,200 / 2,500 / 2,800 / 3,100'],
  ['105 × 105', '1,250 / 1,600 / 1,900 / 2,800'],
  ['130 × 130', '1,250 / 1,600 / 1,900 / 2,800'],
  ['155 × 155', '1,250 / 1,600 / 1,900 / 3,100 / 3,400 / 3,700'],
  ['205 × 205', '1,250 / 1,600 / 1,900 / 3,100 / 3,400 / 3,700'],
];
const poles = {
  id: 'Teak_Poles',
  label: 'เสาไม้สัก',
  items: poleSizes.map(([size, length]) => ({ size: size + ' มม.', length: length + ' มม.', pricePiece: null, priceSqm: null })),
};

const presentation = [
  { id: 'Teak_New_Timber', slug: 'timber', use: 'ไม้แผ่นสำหรับตัดและไสตามขนาดงาน' },
  { id: poles.id, slug: 'poles', use: 'เสาไม้สักไสหยาบ มีหลายขนาดหน้าตัดและความยาว' },
  { id: 'Teak_New_Cladding', slug: 'cladding', use: 'สำหรับกรุผนังและฝ้าเพดาน' },
  { id: 'Teak_New_Flooring', slug: 'flooring', use: 'ไม้พื้นรางลิ้นสำหรับปูพื้นภายใน' },
  { id: 'Teak_New_Parquet', slug: 'parquet', use: 'ไม้ชิ้นสั้นสำหรับปูพื้นเป็นลวดลาย เช่น ลายก้างปลา' },
  { id: 'Teak_New_Decking', slug: 'decking', use: 'ไม้พื้นเซาะร่องสำหรับระเบียงและพื้นที่ภายนอก' },
  { id: 'Teak_New_Joint', slug: 'joint', use: 'ไม้แผ่นประสานสำหรับท็อปโต๊ะ ขั้นบันได และเฟอร์นิเจอร์' },
  { id: 'Teak_New_Skirting', slug: 'skirting', use: 'ไม้บัวสำหรับเก็บรอยต่อระหว่างพื้นกับผนัง' },
];

const collections = new Map([...catalog.collections, poles].map(collection => [collection.id, collection]));

export const teakCategories = presentation.map(({ id, slug, use }) => {
  const collection = collections.get(id);
  if (!collection) throw new Error('Missing teak collection ' + id);
  return {
    ...collection,
    slug,
    use,
    href: '/teak/' + slug + '/',
    imageSrc: '/story/images/teak-' + slug + '.webp',
  };
});
