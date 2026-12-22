// Thai is the source language. Prices and dimensions use the source digits in every language.
const months = [
  ['ม.ค.', 'มกราคม'], ['ก.พ.', 'กุมภาพันธ์'], ['มี.ค.', 'มีนาคม'], ['เม.ย.', 'เมษายน'],
  ['พ.ค.', 'พฤษภาคม'], ['มิ.ย.', 'มิถุนายน'], ['ก.ค.', 'กรกฎาคม'], ['ส.ค.', 'สิงหาคม'],
  ['ก.ย.', 'กันยายน'], ['ต.ค.', 'ตุลาคม'], ['พ.ย.', 'พฤศจิกายน'], ['ธ.ค.', 'ธันวาคม']
];
export function localized(source, lang, dictionary) {
  const t = (en, ru) => lang === 'en' ? en : ru;
  let length = source.match(/^ความยาว ([\d.]+) เมตร$/);
  if (length) return t('Length: ' + length[1] + ' m', 'Длина: ' + length[1] + ' м');
  let found = source.match(/^พบ (\d+) รายการ$/);
  if (found) return t('Items found: ', 'Найдено товаров: ') + found[1];
  if (source.startsWith('สำรวจสินค้าในหมวด ')) return t('Explore ', 'Товары категории: ') + localized(source.slice('สำรวจสินค้าในหมวด '.length), lang, dictionary);
  if (/^(SAK( WOODWORKS| WoodWorks)?|WOODWORKS|OSB|TH|EN|RU|LINE)$/.test(source)) return source;
  if (/^[฿$€£\d.,%+–— :/×x*-]+$/.test(source)) return source;
  if (/^น้อยกว่า [\d,]+ บาท$/.test(source)) return t('Under ', 'Менее ') + source.match(/[\d,]+/)[0] + ' THB';
  if (/^[\d,]+ บาท ขึ้นไป$/.test(source)) return t('From ', 'От ') + source.match(/[\d,]+/)[0] + ' THB';
  if (source.startsWith('เวลาทำการ: ')) return t('Hours: ', 'Часы работы: ') + source.slice('เวลาทำการ: '.length);
  if (source.startsWith('โทร. ')) return t('Tel. ', 'Тел. ') + source.slice(5);
  let match = source.match(/^(\d+) ([ก-๙.]+) (25\d\d)$/);
  if (match) {
    const month = months.findIndex(forms => forms.includes(match[2]));
    if (month >= 0) return new Intl.DateTimeFormat(lang, {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'}).format(Date.UTC(Number(match[3])-543, month, Number(match[1])));
  }
  match = source.match(/^พบ (\d+) แห่ง$/);
  if (match) return t('Locations found: ', 'Найдено точек: ') + match[1];
  match = source.match(/^(\d+) (รายการ|บทความ|หมวด|นาที)$/);
  if (match) {
    const units = {'รายการ':['Items','Позиций'], 'บทความ':['Articles','Статей'], 'หมวด':['Categories','Категорий'], 'นาที':['Minutes','Минут']};
    return t(...units[match[2]]) + ': ' + match[1];
  }
  match = source.match(/^อ่าน (\d+) นาที$/);
  if (match) return match[1]+t(' min read',' мин чтения');
  if (source.startsWith('อัตราสำหรับ ') && source.includes(' · ')) {
    return t('Delivery for ', 'Доставка: ') + source.slice('อัตราสำหรับ '.length).split(' · ').map(part => localized(part, lang, dictionary)).join(' · ');
  }
  match = source.match(/^แสดงภาพสินค้า (\d+)$/);
  if (match) return t('Show product image ', 'Показать изображение товара ') + match[1];
  match = source.match(/^PROJECT \/ (\d+)$/);
  if (match) return t(source, 'ПРОЕКТ / ' + match[1]);
  match = source.match(/^ดูรายละเอียด (.+)$/);
  if (match) return t('View details: ', 'Подробнее: ') + localized(match[1], lang, dictionary);
  match = source.match(/^เริ่มต้น (.+)$/);
  if (match) return t('From ', 'От ') + match[1];
  match = source.match(/^(.+) · (\d+)$/);
  if (match) {
    const category = localized(match[1], lang, dictionary);
    if (category !== match[1]) return category + ' · ' + match[2];
  }
  if (/^[\d.,\s×x–-]+(?:บาท|มม\.|ซม\.|เมตร)$/.test(source)) {
    return source.replace('บาท','THB').replace('มม.',t('mm','мм')).replace('ซม.',t('cm','см')).replace('เมตร',t('m','м'));
  }
  const translated = Object.hasOwn(dictionary, source) ? dictionary[source] : null;
  return typeof translated === 'string' && /[^.\s…]/.test(translated) ? translated : source;
}
