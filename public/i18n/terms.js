// Thai is the source language. Prices and dimensions use the source digits in every language.
const labels = {
  'ค้นหาไม้สนตามขนาดและราคา →': ['Find pine by size and price →', 'Найти сосну по размеру и цене →'],
  'ไม้แปรรูป ไม้โครง และไม้ฝาสำหรับงานก่อสร้างและตกแต่ง': ['Sawn timber, framing and cladding for construction and interiors.', 'Пиломатериалы, брус и обшивка для строительства и отделки.'],
  'พื้นไม้ ปาร์เก้ และไม้ประสานสำหรับงานภายในและเฟอร์นิเจอร์': ['Flooring, parquet and laminated panels for interiors and furniture.', 'Напольные покрытия, паркет и мебельные щиты для интерьера и мебели.'],
  'เปิดแคตตาล็อกราคาไม้สนและไม้สัก →': ['View pine and teak prices →', 'Открыть каталог цен на сосну и тик →'],
  'ข้ามไปยังเนื้อหา': ['Skip to content', 'Перейти к содержанию'],
  'ติดต่อทุกสาขาและแผนที่': ['Branches and map', 'Филиалы и карта'],
  'คำถามที่พบบ่อย': ['Frequently asked questions', 'Частые вопросы'],
  'ประเมินค่าจัดส่ง': ['Estimate delivery', 'Рассчитать доставку'],
  'ติดต่อทุกสาขา': ['Contact our branches', 'Связаться с филиалами'],
  'โทรสาขาปทุมธานี': ['Call Pathum Thani', 'Позвонить в Патхумтхани'],
  'โปรโมชั่นสำหรับคุณ': ['Promotions for you', 'Специальные предложения'],
  'โปรโมชั่น': ['Promotion', 'Акция'],
  'ดูโปรโมชั่น': ['View promotion', 'Посмотреть акцию'],
  'โปรโมชั่นก่อนหน้า': ['Previous promotion', 'Предыдущая акция'],
  'โปรโมชั่นถัดไป': ['Next promotion', 'Следующая акция'],
  'รายการโปรโมชั่น': ['Promotions', 'Акции'],
  'ปิดประกาศโปรโมชั่น': ['Close promotion announcement', 'Закрыть объявление об акции'],
  'มีโครงการในใจอยู่หรือเปล่า?': ['Have a project in mind?', 'Планируете проект?'],
  'ส่งรายละเอียดงานให้ทีมช่วยเลือกวัสดุและประเมินราคาได้': ['Share your project details and our team can help select materials and prepare a quote.', 'Расскажите о проекте, и наша команда поможет выбрать материалы и рассчитать стоимость.'],
  'ปรึกษาโครงการและขอใบเสนอราคา →': ['Discuss your project and request a quote →', 'Обсудить проект и запросить расчёт →'],
  'เลือกดูไม้สนตามหมวดหมู่': ['Browse pine by category', 'Сосна по категориям'],
  'เลือกประเภทสินค้าที่เหมาะกับงานของคุณ': ['Choose the products that suit your project', 'Выберите товары для вашего проекта'],
  'หมวดสินค้าไม้สน': ['Pine product categories', 'Категории изделий из сосны'],
  '← ดูหมวดไม้สนทั้งหมด': ['← All pine categories', '← Все категории сосны'],
  'ดูสินค้าในหมวดนี้': ['View products in this category', 'Посмотреть товары категории'],
  'เลือกดูรายละเอียดและขนาดที่เหมาะกับงานของคุณ': ['Explore details and sizes for your project', 'Выберите характеристики и размеры для вашего проекта'],
  'ความยาวและขนาดอื่น ๆ': ['Other lengths and sizes', 'Другие длины и размеры'],
  'รายการ / ขนาด': ['Product / size', 'Товар / размер'],
  'ราคารวมอัดน้ำยา CCA / ชิ้น': ['Price incl. CCA / piece', 'Цена с пропиткой CCA / шт.'],
  'ราคารวมอัดน้ำยา CCA / ลบ.ฟุต': ['Price incl. CCA / ft³', 'Цена с пропиткой CCA / фут³'],
  'ราคารวมอัดน้ำยา CCA / ตร.ม.': ['Price incl. CCA / m²', 'Цена с пропиткой CCA / м²'],
  'ราคารวมอัดน้ำยา CCA / แพ็ก': ['Price incl. CCA / pack', 'Цена с пропиткой CCA / упак.'],
  'ยังไม่มีรายการราคาในหมวดนี้ กรุณาติดต่อทีมงานเพื่อสอบถามรายละเอียด': ['No prices are available in this category yet. Please contact our team for details.', 'Цены в этой категории пока не указаны. Свяжитесь с нами для уточнения.'],
  'ราคาอ้างอิงตาม Price List ราคาสำหรับโครงการขึ้นอยู่กับจำนวนและพื้นที่จัดส่ง โปรดขอใบเสนอราคาเพื่อยืนยันราคาและส่วนลด': ['Prices are indicative. Project pricing depends on quantity and delivery location; request a quote to confirm prices and discounts.', 'Цены ориентировочные. Стоимость зависит от объёма и места доставки; запросите расчёт для подтверждения цены и скидки.'],
  'ราคา / ลบ.ฟุต': ['Price / ft³', 'Цена за фут³'],
  'ราคา / แพ็ก': ['Price / pack', 'Цена за упак.'],
  'จำนวน / แพ็ก': ['Qty / pack', 'Кол-во в упак.'],
  'น้ำหนัก': ['Weight', 'Вес'],
  'ราคารวมอัดน้ำยา CCA': ['Price incl. CCA treatment', 'Цена с пропиткой CCA'],
  'ต่อชิ้น': ['per piece', 'за штуку'],
  'ต่อลบ.ฟุต': ['per ft³', 'за фут³'],
  'ต่อตร.ม.': ['per m²', 'за м²'],
  'ต่อแพ็ก': ['per pack', 'за упак.'],
  'ส่วนลด 40%': ['40% discount', 'Скидка 40%'],
  'ใบเสนอราคา': ['Quote', 'Расчёт цены'],
  'ขอราคา': ['Get quote', 'Запросить цену'],
  'ขอใบเสนอราคา': ['Request a quote', 'Запросить расчёт'],
  'ราคาสำหรับโครงการ': ['Project price list', 'Цены для проектов'],
  'ราคาไม้สน': ['Pine prices', 'Цены на сосну'],
  'ไม้สักไทย': ['Thai teak', 'Тайский тик'],
  'ราคาไม้สัก': ['Teak prices', 'Цены на тик'],
  'เพื่อธุรกิจและโครงการ': ['for businesses and projects', 'для бизнеса и проектов'],
  'สำหรับโครงการ ดีลเลอร์ และผู้รับเหมา': ['For projects, dealers and contractors', 'Для проектов, дилеров и подрядчиков'],
  'ดูแคตตาล็อก': ['View catalog', 'Открыть каталог'],
  'พูดคุยผ่าน LINE ↗': ['Contact us on LINE ↗', 'Написать в LINE ↗'],
  'คุยกับทีมงานผ่าน LINE ↗': ['Contact our team on LINE ↗', 'Написать нашей команде в LINE ↗'],
  'สอบถามทีมงานผ่าน LINE ↗': ['Ask our team on LINE ↗', 'Задать вопрос в LINE ↗'],
  'แผนที่สาขาและตัวแทนจำหน่าย | SAK WoodWorks': ['Branch and dealer map | SAK WoodWorks','Карта филиалов и дилеров | SAK WoodWorks'],
  'ไม้สนรัสเซียอบแห้ง S4S': ['Kiln-dried Russian pine, S4S', 'Российская сосна камерной сушки, S4S'],
  'ราคาตัวอย่าง': ['Indicative price', 'Ориентировочная цена'], 'ความยาว:': ['Length:', 'Длина:'],
  'รายละเอียดสินค้า': ['Product details', 'Описание товара'], 'กว้าง': ['Width', 'Ширина'],
  'ราคาและสต็อกอาจเปลี่ยนแปลง กรุณาสอบถามก่อนสั่งซื้อ': ['Prices and stock may change. Please confirm before ordering.', 'Цены и наличие могут меняться. Уточните их перед заказом.'],
  'เลือกจังหวัดและมูลค่าคำสั่งซื้อ เพื่อดูอัตราขนส่งสำหรับสินค้าขนาด 3 และ 6 เมตร': ['Choose a province and order value to estimate delivery for 3 m and 6 m timber.', 'Выберите провинцию и сумму заказа для расчёта доставки древесины длиной 3 или 6 м.'],
  'คำสั่งซื้อ 100,000 บาทขึ้นไปไม่สามารถขนส่งด้วยรถ 4 ล้อได้ กรุณาติดต่อฝ่ายขายเพื่อยืนยันการจัดส่งด้วยรถ 6 ล้อ': ['For orders of THB 100,000 or more, contact sales to arrange a six-wheel truck. Four-wheel delivery is unavailable for these orders.', 'Для заказов от 100 000 бат свяжитесь с отделом продаж и согласуйте доставку шестиколёсным грузовиком. Доставка четырёхколёсным транспортом для этих заказов недоступна.'],
  'ใช้รถ 6 ล้อเท่านั้น': ['Six-wheel truck only', 'Только шестиколёсный грузовик'],
  'ข้อมูลการจัดส่ง': ['Delivery details', 'Данные для доставки'], 'จังหวัดปลายทาง': ['Destination province', 'Провинция назначения'],
  'มูลค่าคำสั่งซื้อ': ['Order value', 'Сумма заказа'], 'รถ 4 ล้อ': ['Four-wheel truck', 'Четырёхколёсный грузовик'],
  'รถ 6 ล้อ': ['Six-wheel truck', 'Шестиколёсный грузовик'], 'กรุณาติดต่อฝ่ายขายเพื่อยืนยัน': ['Please confirm with sales', 'Уточните в отделе продаж'],
  'จัดส่งโดยรถบรรทุก 4 ล้อ': ['Delivery by four-wheel truck', 'Доставка четырёхколёсным грузовиком'],
  'ขนาด 3 เมตร': ['3 m timber', 'Древесина длиной 3 м'], 'ขนาด 6 เมตร': ['6 m timber', 'Древесина длиной 6 м'],
  'บทความทั้งหมด': ['All articles', 'Все статьи'], 'อ่านบทความ': ['Read article', 'Читать статью'],
  'SAK WoodWorks | สาขาจันทบุรี': ['SAK WoodWorks | Chanthaburi branch', 'SAK WoodWorks | Филиал в Чантхабури'],
  'SAK WoodWorks | สาขาปทุมธานี': ['SAK WoodWorks | Pathum Thani branch', 'SAK WoodWorks | Филиал в Патхумтхани'],
  'SAK WoodWorks | สาขาเชียงใหม่': ['SAK WoodWorks | Chiang Mai branch', 'SAK WoodWorks | Филиал в Чиангмае'],
  'หน้าหลัก': ['Home', 'Главная'], 'สินค้า': ['Products', 'Продукция'], 'ไม้สน': ['Pine', 'Сосна'],
  'ไม้สัก': ['Teak', 'Тик'], 'บริการขายส่ง': ['Wholesale', 'Оптовые продажи'],
  'ขายส่ง': ['Wholesale', 'Оптовые продажи'], 'ค้นหาสาขา': ['Find stores', 'Где купить'],
  'บัญชี': ['Account', 'Аккаунт'], 'ตะกร้า': ['Cart', 'Корзина'],
  'ค้นหาสาขา / Hub': ['Find stores / Hub', 'Магазины и хабы'],
  'ผลงานลูกค้า': ['Customer projects', 'Проекты клиентов'],
  'ติดตาม SAK WoodWorks': ['Follow SAK WoodWorks', 'Следите за SAK WoodWorks'],
  'บริการ & ขายส่ง': ['Wholesale services', 'Оптовые услуги'], 'เกี่ยวกับเรา': ['About us', 'О компании'],
  'บทความ': ['Articles', 'Статьи'], 'ติดต่อเรา': ['Contact', 'Контакты'], 'แคตตาล็อก': ['Catalog', 'Каталог'],
  'สอบถามผ่าน LINE ↗': ['Contact us on LINE ↗', 'Написать в LINE ↗'],
  'แผนที่สาขาและตัวแทนจำหน่าย': ['Branch and dealer map', 'Карта филиалов и дилеров'],
  'เมนูย่อยสินค้า': ['Product categories', 'Категории продукции'], 'เมนูหลัก': ['Main menu', 'Главное меню'],
  'SAK WoodWorks หน้าหลัก': ['SAK WoodWorks home', 'Главная страница SAK WoodWorks'],
  'ผลิตภัณฑ์ไม้': ['Wood products', 'Изделия из древесины'], 'ผลิตภัณฑ์ไม้สน': ['Pine products', 'Изделия из сосны'],
  'ดูสินค้าไม้สน': ['Browse pine products', 'Изделия из сосны'], 'ดูสินค้าไม้สัก': ['Browse teak products', 'Изделия из тика'],
  'บริการขายส่งและจัดส่ง': ['Wholesale and delivery', 'Оптовые продажи и доставка'],
  'ดีลเลอร์และร้านค้า': ['Dealers and retailers', 'Дилеры и магазины'], 'ผู้รับเหมา': ['Contractors', 'Подрядчики'],
  'สินค้าทั้งหมด': ['All products', 'Все товары'], 'สินค้าไม้สน': ['Pine products', 'Изделия из сосны'],
  'หมวดสินค้า': ['Categories', 'Категории'], 'ค้นหาสินค้า': ['Search products', 'Поиск товаров'],
  'พบ': ['Found', 'Найдено'], 'รายการ': ['items', 'позиций'], 'ไม่พบสินค้าที่ค้นหา': ['No matching products', 'Товары не найдены'],
  'ล้างตัวกรอง': ['Clear filters', 'Сбросить фильтры'], 'ดูรายละเอียด': ['View details', 'Подробнее'],
  'แคตตาล็อกไม้สนและไม้สัก | SAK WoodWorks': ['Pine and teak catalog | SAK WoodWorks','Каталог сосны и тика | SAK WoodWorks'],
  'ไม้สนและไม้สัก': ['Pine and teak', 'Сосна и тик'], 'ดูราคาไม้สน': ['Pine prices', 'Цены на сосну'],
  'ดูราคาไม้สัก': ['Teak prices', 'Цены на тик'], 'เลือกชนิดไม้': ['Wood type', 'Порода древесины'],
  'Price List ไม้สน': ['Pine price list', 'Цены на сосну'], 'Price List ไม้สัก': ['Teak price list', 'Цены на тик'],
  'รายการ / ขนาด': ['Product / size', 'Товар / размер'], 'ขนาด': ['Size', 'Размер'], 'ความยาว': ['Length', 'Длина'],
  'ราคา / ชิ้น': ['Price / piece', 'Цена за штуку'], 'ราคา / เมตร': ['Price / m', 'Цена за пог. м'],
  'ราคา / ตร.ม.': ['Price / m²', 'Цена за м²'], 'ราคา / ตร.ฟ.': ['Price / ft²', 'Цена за кв. фут'],
  'ไม้แปรรูป': ['Sawn timber', 'Пиломатериалы'], 'ไม้ฝา': ['Cladding', 'Обшивка'], 'ไม้โครง': ['Battens', 'Бруски'],
  'ไม้พื้น': ['Flooring', 'Напольные доски'], 'ไม้ระแนง/ไม้กระดาน': ['Slats and planks', 'Рейки и доски'],
  'ไม้บัว': ['Skirting boards', 'Плинтусы'], 'ไม้สนประสาน': ['Edge-glued pine', 'Сосновый мебельный щит'],
  'ประตู': ['Doors', 'Двери'], 'ไม้สักแปรรูป': ['Sawn teak', 'Пиломатериалы из тика'],
  'ไม้ฝาไม้สัก': ['Teak cladding', 'Обшивка из тика'], 'พื้นไม้สัก': ['Teak flooring', 'Пол из тика'],
  'ปาร์เก้ไม้สัก': ['Teak parquet', 'Тиковый паркет'], 'ไม้สักเด็ค': ['Teak decking', 'Террасная доска из тика'],
  'ไม้สักประสาน': ['Edge-glued teak', 'Тиковый мебельный щит'], 'ไม้บัวไม้สัก': ['Teak skirting', 'Тиковые плинтусы'],
  'ค้นหาสาขาและตัวแทนจำหน่าย': ['Find a branch or dealer', 'Найти филиал или дилера'],
  'ค้นหา Hub และตัวแทนจำหน่าย | Find stores | SAK WoodWorks': ['Find a Hub and dealers | SAK WoodWorks', 'Хабы и дилеры | SAK WoodWorks'],
  'ค้นหา SAK WoodWorks Hub และตัวแทนจำหน่ายทั่วไทย พร้อมแผนที่และเส้นทาง': ['Find SAK WoodWorks Hubs and dealers across Thailand with maps and directions.', 'Найдите хабы SAK WoodWorks и дилеров по всему Таиланду на карте.'],
  'ค้นหา Hub และจุดจำหน่าย': ['Find a hub or store', 'Найти хаб или магазин'],
  'Hub และตัวแทนจำหน่ายใกล้คุณ': ['Hubs and dealers near you', 'Хабы и дилеры рядом'],
  'SAK Hub': ['SAK Hub', 'Хаб SAK'], 'Hub ปทุมธานี': ['Pathum Thani Hub', 'Хаб в Патхумтхани'],
  'Hub จันทบุรี': ['Chanthaburi Hub', 'Хаб в Чантхабури'], 'Hub เชียงใหม่': ['Chiang Mai Hub', 'Хаб в Чиангмае'],
  'ร่วมเป็นพาร์ตเนอร์': ['Become a partner', 'Стать партнёром'],
  'และเติบโตไปด้วยกัน': ['and grow together', 'и расти вместе'],
  'พูดคุยเรื่องสินค้า เงื่อนไขขายส่ง และการจัดส่งสำหรับธุรกิจและโครงการของคุณ': ['Talk with our team about products, wholesale terms and delivery for your business or project.', 'Обсудите с командой товары, оптовые условия и доставку для вашего бизнеса или проекта.'],
  'สอบถามการเป็นดีลเลอร์ ↗': ['Ask about becoming a dealer ↗', 'Узнать о дилерстве ↗'],
  'ดูบริการขายส่งและสมัครเป็นดีลเลอร์': ['Wholesale services and dealer enquiries', 'Оптовые услуги и дилерство'],
  'พาร์ตเนอร์ที่เติบโตไปด้วยกัน': ['Growing together with our partners', 'Растём вместе с партнёрами'],
  'ร้านค้าและคู่ค้าของเราเลือก SAK WoodWorks เพื่อส่งต่อวัสดุไม้คุณภาพให้กับลูกค้าและโครงการทั่วประเทศ': ['Retailers and partners choose SAK WoodWorks to bring quality timber to customers and projects across Thailand.', 'Магазины и партнёры выбирают SAK WoodWorks, чтобы поставлять качественную древесину клиентам и проектам по всему Таиланду.'],
  'เลือกดูสินค้าไม้ของเรา': ['Explore our timber products', 'Посмотреть изделия из дерева'],
  'ข้อมูลการใช้งาน': ['Product use guide', 'Рекомендации по использованию'],
  'การติดตั้ง': ['Installation', 'Монтаж'], 'การดูแลรักษา': ['Care', 'Уход'], 'การจัดเก็บ': ['Storage', 'Хранение'],
  'ตรวจสอบขนาด วัสดุพื้นฐาน และสภาพหน้างานให้เหมาะกับสินค้า ก่อนติดตั้งควรอ้างอิงคู่มือและข้อกำหนดเฉพาะของรุ่นนี้': ['Check the dimensions, substrate and site conditions for this product. Follow the installation guide and specifications for this model.', 'Проверьте размеры, основание и условия на объекте. Следуйте инструкции и требованиям для этой модели.'],
  'วิธีทำความสะอาดและการเคลือบผิวขึ้นอยู่กับชนิดไม้และผิวสำเร็จ โปรดใช้คำแนะนำที่ระบุสำหรับสินค้ารุ่นนี้': ['Cleaning and finish care depend on the wood and surface treatment. Follow the care instructions for this model.', 'Способ очистки и ухода зависит от породы дерева и отделки. Следуйте инструкции для этой модели.'],
  'จัดเก็บในบริเวณแห้ง อากาศถ่ายเท และป้องกันฝนกับแดดโดยตรง ตรวจสภาพสินค้าก่อนนำไปติดตั้ง': ['Store in a dry, ventilated area away from rain and direct sunlight. Check the product before installation.', 'Храните в сухом проветриваемом месте, защищённом от дождя и прямого солнца. Проверьте товар перед монтажом.'],
  'ราคาอ้างอิงตาม Price List การสั่งซื้อสำหรับโครงการและจำนวนมากอาจมีส่วนลดตามปริมาณ โปรดขอใบเสนอราคาเพื่อยืนยันระดับส่วนลดและพื้นที่จัดส่ง': ['Reference prices follow the price list. Project and bulk orders may qualify for volume discounts; request a quote to confirm the discount tier and delivery area.', 'Справочные цены указаны в прайс-листе. Для проектов и крупных заказов возможны скидки за объём; запросите расчёт с учётом уровня скидки и доставки.'],
  'ค้นหาสถานที่': ['Search locations', 'Поиск точек продаж'], 'ชื่อร้าน จังหวัด หรือที่อยู่': ['Store, province or address', 'Магазин, провинция или адрес'],
  'ประเภทสถานที่': ['Location type', 'Тип точки продаж'], 'ทุกประเภท': ['All types', 'Все типы'],
  'สาขา SAK': ['SAK branches', 'Филиалы SAK'], 'ตัวแทนจำหน่าย': ['Dealers', 'Дилеры'],
  'ไม่ระบุประเภท': ['Unspecified', 'Без категории'], 'ไทวัสดุ': ['Thai Watsadu', 'Thai Watsadu'],
  'เมก้าโฮม': ['Mega Home', 'Mega Home'], 'ฮาร์ดแวร์เฮาส์': ['Hardware House', 'Hardware House'],
  'ดูบนแผนที่': ['Show on map', 'На карте'], 'เปิดเส้นทาง ↗': ['Get directions ↗', 'Маршрут ↗'],
  'ไม่พบจุดจำหน่าย ลองเปลี่ยนคำค้นหรือประเภทสถานที่': ['No locations found. Try another search or location type.', 'Точки продаж не найдены. Измените запрос или тип точки.'],
  'เลือกจังหวัด': ['Select a province', 'Выберите провинцию'], 'เลือกมูลค่าคำสั่งซื้อ': ['Select order value', 'Выберите сумму заказа'],
  'ค่าขนส่งโดยประมาณ': ['Estimated delivery cost', 'Ориентировочная стоимость доставки'],
  'เลือกจังหวัดและมูลค่าคำสั่งซื้อ': ['Select a province and order value', 'Выберите провинцию и сумму заказа'],
  'สอบถามทีมงาน': ['Contact our team', 'Свяжитесь с нами'], 'สอบถามราคา': ['Request a price', 'Запросить цену'],
  'กว้าง:': ['Width:', 'Ширина:'], 'Live Materials for Life': ['Live Materials for Life', 'Live Materials for Life'],
};
const months = [
  ['ม.ค.', 'มกราคม'], ['ก.พ.', 'กุมภาพันธ์'], ['มี.ค.', 'มีนาคม'], ['เม.ย.', 'เมษายน'],
  ['พ.ค.', 'พฤษภาคม'], ['มิ.ย.', 'มิถุนายน'], ['ก.ค.', 'กรกฎาคม'], ['ส.ค.', 'สิงหาคม'],
  ['ก.ย.', 'กันยายน'], ['ต.ค.', 'ตุลาคม'], ['พ.ย.', 'พฤศจิกายน'], ['ธ.ค.', 'ธันวาคม']
];
export function localized(source, lang, dictionary) {
  const t = (en, ru) => lang === 'en' ? en : ru;
  if (Object.hasOwn(labels, source)) return t(...labels[source]);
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
