import L from 'leaflet';

const map = L.map('map', { scrollWheelZoom: true });
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

const pins = L.featureGroup().addTo(map);
const search = document.querySelector('#query');
const category = document.querySelector('#category');
const count = document.querySelector('#matches');
const categoryPins = {
  'สาขา SAK': 'branch-pin',
  'ไทวัสดุ': 'thaiwatsadu-pin',
  'ตัวแทนจำหน่าย': 'dealer-pin',
  'เมก้าโฮม': 'megahome-pin'
};
const entries = [...document.querySelectorAll('.directory article')].map(card => {
  const coords = [Number(card.dataset.lat), Number(card.dataset.lng)];
  const name = card.querySelector('h2').textContent;
  const isBranch = card.dataset.category === 'สาขา SAK';
  const icon = L.divIcon({
    className: `location-pin ${categoryPins[card.dataset.category] || 'other-pin'}`,
    html: isBranch ? '<img src="/brand/sak-logo.png" alt="" />' : '',
    iconSize: isBranch ? [36, 36] : [16, 16],
    iconAnchor: isBranch ? [18, 18] : [8, 8]
  });
  const pin = L.marker(coords, { icon, title: name, alt: name, zIndexOffset: isBranch ? 1000 : 0 });
  pin.on('add', () => {
    const marker = pin.getElement();
    marker.setAttribute('aria-label', name);
    if (!isBranch) marker.setAttribute('translate', 'no');
  });
  const popup = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = name;
  if (!isBranch) title.setAttribute('translate', 'no');
  popup.append(title, document.createElement('br'), card.querySelector('a').cloneNode(true));
  pin.bindPopup(popup);
  const button = card.querySelector('button');
  button.hidden = false;
  button.addEventListener('click', () => {
    map.setView(coords, 15);
    pin.openPopup();
    map.getContainer().scrollIntoView({ block: 'center' });
  });
  return { card, pin, text: card.textContent.toLocaleLowerCase('th') };
});

function update() {
  const term = search.value.trim().toLocaleLowerCase('th');
  pins.clearLayers();
  let total = 0;
  for (const { card, pin, text } of entries) {
    const selected = !category.value || category.value === card.dataset.category;
    card.hidden = !(selected && (text.includes(term) || card.textContent.toLocaleLowerCase().includes(term)));
    if (!card.hidden) {
      pins.addLayer(pin);
      total++;
    }
  }
  count.textContent = total ? `พบ ${total} แห่ง` : 'ไม่พบจุดจำหน่าย ลองเปลี่ยนคำค้นหรือประเภทสถานที่';
  if (total) map.fitBounds(pins.getBounds(), { padding: [20, 20], maxZoom: 15 });
}

search.addEventListener('input', update);
category.addEventListener('change', update);
update();
