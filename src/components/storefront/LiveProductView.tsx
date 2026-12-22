import { useEffect, useMemo, useState } from "react";
import { useProductDetail } from "../../hooks/storefront/useProductDetail";
import { pineCategories } from "../../data/pine-categories";
import { ProductGuide, ProductNavigation } from "./ProductGuide";
import "../shopping.css";

interface ProductFallback {
  id: string;
  name: string;
  images: string[];
  description: string;
  options: { name: string; choices: string[] }[];
  categoryName: string;
  url: string;
}

function ReceivingOptions() {
  return <section className="receiving" aria-labelledby="receiving-title">
    <h2 id="receiving-title">วิธีรับสินค้า</h2>
    <a href="/services/#delivery">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 18H2V5h13v13H9m6-10h4l3 5v5h-2m-5 0h1m0-5h6" />
        <circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" />
      </svg>
      <span><b>จัดส่งถึงบ้านหรือหน้างาน</b>
        <span>ประเมินค่าขนส่งตามจังหวัด ยอดสั่งซื้อ และความยาวไม้</span>
        <u>คำนวณค่าขนส่ง</u>
      </span>
    </a>
    <a href="/contact/#hubs">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 11v10h18V11M2 8l2-5h16l2 5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0ZM9 21v-7h6v7" />
      </svg>
      <span><b>สอบถามการรับสินค้าที่สาขา</b>
        <span>โทรเช็กสต็อกและยืนยันวันรับกับสาขาก่อนเดินทาง</span>
        <u>ดูสาขาและเบอร์ติดต่อ</u>
      </span>
    </a>
  </section>;
}

export default function LiveProductView({ slug: initialSlug = "", fallback = null, lineUrl = "" }: { slug?: string; fallback?: ProductFallback | null; lineUrl?: string }) {
  const [slug, setSlug] = useState(initialSlug);
  const [selectedImage, setSelectedImage] = useState("");
  const detail = useProductDetail({ slug });
  const product = detail.product;
  const quantityDisabled = detail.adding || !(detail.variant?.inStock || detail.isPreorder);

  useEffect(() => {
    if (!initialSlug) setSlug(new URLSearchParams(window.location.search).get("slug")?.trim() ?? "");
  }, [initialSlug]);

  const images = useMemo(() => product?.gallery.length ? product.gallery : fallback?.images ?? [], [product, fallback]);
  const mainImage = images.includes(selectedImage) ? selectedImage : images[0] ?? "";
  const pineCategory = pineCategories.find(group => product?.categoryIds.includes(group.id));
  const categoryName = pineCategory?.name ?? (product?.breadcrumbs[product.breadcrumbs.length - 1]?.name) ?? fallback?.categoryName ?? "ผลิตภัณฑ์ไม้";
  const productBrand = categoryName.includes("ไผ่") ? "FUSED BAMBOO" : categoryName.includes("สัก") ? "SAKWOOD" : "SAK WOODWORKS";

  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} | SAK WoodWorks`;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = product.descriptionHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
  }, [product]);

  async function addToCart() {
    if (!detail.canAdd || detail.adding) return;
    try {
      await detail.add();
      window.location.assign(languagePath("/cart/"));
    } catch {
      // The store exposes the purchase error below.
    }
  }

  const loadingText = detail.error ? "ยังอ่านข้อมูลล่าสุดจาก Wix ไม่ได้" : detail.notFound ? "ไม่พบสินค้านี้หรือสินค้าไม่ได้เผยแพร่" : "กำลังโหลดข้อมูลสินค้าล่าสุดจาก Wix…";

  if (!product && !fallback) return <main id="product" className="detail-main"><div className="detail-wrap"><p className="blog-live-status" role={detail.error || detail.notFound ? "alert" : "status"}>{loadingText}</p>{detail.error && <button type="button" onClick={() => window.location.reload()}>ลองอีกครั้ง</button>}<p><a href="/pine/">← กลับไปดูสินค้าทั้งหมด</a></p></div></main>;

  return <main id="product" className="detail-main"><div className="detail-wrap">
    <nav className="breadcrumbs" aria-label="เส้นทางนำทาง"><a href="/">หน้าหลัก</a><span>/</span><a href="/products/">สินค้าทั้งหมด</a><span>/</span><span aria-current="page">{product?.name ?? fallback?.name}</span></nav>
    <ProductNavigation />
    <div className="detail-layout" id="product-overview">
      <div className="gallery"><div className="gallery-main">{mainImage ? <img id="main-image" fetchPriority="high" src={mainImage} alt={product?.name ?? fallback?.name ?? "สินค้า"} width="1000" height="1000" /> : <span>ไม่มีภาพสินค้า</span>}</div>
        {images.length > 1 && <div className="thumbnails" aria-label="ภาพสินค้าเพิ่มเติม">{images.map((image, index) => <button type="button" key={image} className={`thumbnail ${mainImage === image ? "active" : ""}`} onClick={() => setSelectedImage(image)} aria-label={`แสดงภาพสินค้า ${index + 1}`} aria-pressed={mainImage === image}><img src={image} alt="" width="88" height="88" loading="lazy" /></button>)}</div>}
      </div>
      <div className="detail-copy"><p className="detail-category">{categoryName} <span>/ {productBrand}</span></p><h1>{product?.name ?? fallback?.name}</h1><div className="detail-divider" />
        {!product ? <p className="live-product-error" role={detail.error || detail.notFound ? "alert" : "status"}>{loadingText}{detail.error && <button type="button" onClick={() => window.location.reload()}>ลองอีกครั้ง</button>}</p> : <>
          <div className="shopping"><strong aria-live="polite">{detail.price}</strong>{detail.compareAtPrice && <del>{detail.compareAtPrice}</del>}
            {detail.optionGroups.map((group) => <label key={group.id}>{group.name}<select value={group.choices.find((choice) => choice.selected)?.choiceId ?? ""} onChange={(event) => detail.selectOption(group.id, event.target.value)}><option value="" disabled>เลือก{group.name}</option>{group.choices.map((choice) => <option key={choice.choiceId} value={choice.choiceId} disabled={!choice.exists}>{choice.name}</option>)}</select></label>)}
            {product.modifiers.map((modifier) => <label key={modifier.id}>{modifier.title || modifier.name}{modifier.type === "text" ? <input maxLength={modifier.maxChars ?? undefined} value={detail.modifierValues[modifier.key] ?? ""} onChange={(event) => detail.setModifier(modifier.key, event.target.value)} /> : <select value={detail.modifierValues[modifier.key] ?? ""} onChange={(event) => detail.setModifier(modifier.key, event.target.value)}><option value="">เลือก{modifier.name}</option>{modifier.choices.map((choice) => <option key={choice.key} value={choice.key}>{choice.name}</option>)}</select>}</label>)}
            <p role="status">{!detail.variant ? "เลือกตัวเลือกสินค้าให้ครบ" : detail.isPreorder ? "สั่งจองล่วงหน้า" : detail.canAdd ? "พร้อมสั่งซื้อ" : "ยังสั่งซื้อตัวเลือกนี้ไม่ได้"}</p>
            <ReceivingOptions />
            <div className="purchase-row">
              <div className="quantity-stepper" role="group" aria-label="จำนวนสินค้า">
                <button type="button" aria-label="ลดจำนวนสินค้า" disabled={quantityDisabled || detail.quantity <= 1}
                  onClick={() => detail.setQuantity(detail.quantity - 1)}>−</button>
                <input aria-label="จำนวนสินค้า" type="number" inputMode="numeric" min={1} max={detail.maxQuantity}
                  disabled={quantityDisabled} value={detail.quantity} onFocus={event => event.currentTarget.select()}
                  onChange={event => detail.setQuantity(Number(event.currentTarget.value))} />
                <button type="button" aria-label="เพิ่มจำนวนสินค้า" disabled={quantityDisabled || detail.quantity >= detail.maxQuantity}
                  onClick={() => detail.setQuantity(detail.quantity + 1)}>+</button>
              </div>
              <button className="purchase-add" type="button" disabled={detail.adding || !detail.canAdd} onClick={() => void addToCart()}>
                {detail.adding ? "กำลังเพิ่ม…" : detail.isPreorder ? "สั่งจองล่วงหน้า" : "เพิ่มลงตะกร้า"}
              </button>
            </div>
            {detail.error && <p role="alert">เพิ่มสินค้าไม่สำเร็จ กรุณาตรวจสอบตัวเลือกและจำนวน</p>}
          </div>
        </>}
        {!product && <ReceivingOptions />}
        <div className="detail-actions"><a className="action-primary" href={`/quote/?product=${encodeURIComponent(product?.name ?? fallback?.name ?? "")}`}>ขอใบเสนอราคา</a>{lineUrl && <a className="action-primary" href={lineUrl} target="_blank" rel="noopener noreferrer">สอบถามสินค้าและราคา ↗</a>}{fallback?.url && <a className="action-secondary" href={fallback.url} target="_blank" rel="noopener noreferrer">ดูสินค้าบนเว็บไซต์หลัก ↗</a>}</div>
      </div>
      <ProductGuide product={product} variant={detail.variant} name={product?.name ?? fallback?.name ?? ""} category={categoryName} description={fallback?.description} fallbackOptions={fallback?.options} />
    </div>
  </div></main>;
}

import { languagePath } from '../../i18n/paths';
