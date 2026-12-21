import { useEffect, useState } from "react";
import type { ProductDetail, ProductVariant } from "../../wix/storefront/types";

type Props = {
  product: ProductDetail | null;
  variant: ProductVariant | null;
  name: string;
  category: string;
  description?: string;
  fallbackOptions?: { name: string; choices: string[] }[];
};

const topics = [
  { id: "product-details", title: "ข้อมูลเฉพาะ" },
  { id: "product-installation", title: "วิธีติดตั้ง" },
  { id: "product-care", title: "การดูแล" },
  { id: "product-storage", title: "การเก็บรักษา" },
];

function sectionIndex(title: string) {
  if (/เก็บรักษา|จัดเก็บ|storage/i.test(title)) return 3;
  if (/ติดตั้ง|ประกอบ|install|assembly/i.test(title)) return 1;
  if (/ดูแล|บำรุง|ทำความสะอาด|care|maintenance/i.test(title)) return 2;
  return 0;
}

function installation(name: string) {
  if (/ประตู|door/i.test(name)) return "วัดช่องวงกบทั้งด้านบน กลาง และล่าง ตรวจด้านเปิดและตำแหน่งบานพับกับบานจริงก่อนเจาะ ลองเปิดปิดให้บานไม่ครูดพื้นก่อนเก็บงาน";
  if (/OSB/i.test(name)) return "ตรวจเกรดแผ่นและด้านใช้งานก่อนตัด วางแนวรอยต่อให้ตรงกับโครงรองรับ และเว้นช่องขยายตัวตามคู่มือของผู้ผลิตแผ่น";
  if (/ไม้พื้น|decking|floorboard/i.test(name)) return "ตรวจพื้นรองรับให้แห้งและได้ระดับ ทดลองเรียงแผ่นเพื่อกระจายสีและลายไม้ เว้นระยะขยายตัวและเลือกตัวยึดตามระบบพื้นของรุ่นที่ใช้";
  if (/ไม้ฝา|ฝ้า|cladding|lining/i.test(name)) return "ตรวจแนวโครงคร่าวและกำหนดแนวแผ่นแรกให้ตรง ลองประกบรอยต่อก่อนยึด แล้วตรวจแนวซ้ำระหว่างติดตั้งแต่ละแถว";
  if (/ไม้บัว|ครอบมุม|skirting/i.test(name)) return "วัดความยาวแต่ละด้านและตรวจมุมผนัง ตัดชิ้นตัวอย่างเพื่อลองประกบมุมก่อนตัดไม้จริง แล้วเลือกตัวยึดให้เหมาะกับผนัง";
  if (/ประสาน|glued-up/i.test(name)) return "ลองวางแผ่นบนฐานที่เรียบและรองรับได้ทั่วถึง ทำเครื่องหมายจุดยึดก่อนเจาะ และใช้วิธียึดที่เผื่อการขยายตัวตามความกว้างของแผ่น";
  if (/ระแนง|ไม้กระดาน|planks/i.test(name)) return "วัดช่วงติดตั้งและลองเรียงแผ่นก่อนตัด ใช้ชิ้นไม้คั่นเพื่อให้ช่องไฟเท่ากัน แล้วตรวจแนวและตำแหน่งยึดกับโครงทุกจุด";
  if (/ไม้โครง|battens/i.test(name)) return "เทียบขนาดหน้าตัดกับแบบ ตรวจความตรงของแต่ละท่อน และทำเครื่องหมายแนวโครงกับจุดยึดตามแบบก่อนประกอบ";
  return "ตรวจขนาดจริงและแนวเสี้ยนก่อนทำเครื่องหมายตัด ทดลองประกอบชิ้นงานและตรวจมุมให้ได้ฉากก่อนยึดถาวร";
}

function reveal(id: string) {
  const panel = document.getElementById(id);
  if (panel instanceof HTMLDetailsElement) {
    panel.open = true;
    panel.scrollIntoView({ block: "start" });
  }
}

export function ProductGuide({ product, variant, name, category, description, fallbackOptions }: Props) {
  const dimensions = name.match(/(\d+(?:\.\d+)?\s*(?:มม\.|ซม\.|ม\.|เมตร))\s*[x×]\s*(\d+(?:\.\d+)?\s*(?:มม\.|ซม\.|ม\.|เมตร))\s*[x×]\s*(\d+(?:\.\d+)?\s*(?:มม\.|ซม\.|ม\.|เมตร))/i);
  const height = (product?.descriptionHtml || description || "").replace(/<[^>]+>/g, " ").match(/สูง\s*(\d+(?:\.\d+)?\s*(?:มม\.|ซม\.|ม\.|เมตร))/);
  const options = product?.options.map(option => ({
    name: option.name, choices: option.choices.map(choice => choice.name),
  })) ?? fallbackOptions ?? [];
  const facts = new Map<string, string>([
    ["ประเภทสินค้า", category],
  ]);
  if (dimensions) {
    facts.set("ความหนา", dimensions[1]);
    facts.set("ความกว้าง", dimensions[2]);
    facts.set("ความยาว", dimensions[3]);
  }
  if (height && /ประตู|door/i.test(name)) facts.set("ความสูง", height[1]);
  for (const option of options) facts.set(option.name, option.choices.join(" / "));
  for (const [label,value] of Object.entries(variant?.choices ?? {})) facts.set(label, value);
  if (variant?.sku) facts.set("รหัสสินค้า", variant.sku);
  const guide = [
    "",
    installation(name + " " + category),
    /OSB/i.test(name)
      ? "ปัดฝุ่นด้วยแปรงขนนุ่ม หลีกเลี่ยงน้ำขังบริเวณขอบและรอยต่อ หากขอบบวมหรือผิวแยกชั้น ให้ตรวจหาต้นเหตุของความชื้นก่อนซ่อมผิว"
      : "ปัดฝุ่นตามแนวเสี้ยนด้วยผ้านุ่มแห้ง ซับน้ำที่หกทันที หากไม้เคลือบผิวแล้ว ให้เลือกผลิตภัณฑ์ที่ใช้กับผิวเคลือบนั้นและลองในจุดเล็ก ๆ ก่อน",
    /ประตู|door/i.test(name)
      ? "วางบานราบบนฐานเรียบที่รองรับทั่วทั้งบาน ยกพ้นพื้นและแยกแต่ละบานด้วยวัสดุสะอาด เก็บในที่แห้งและหลบแดดโดยตรง"
      : "วางไม้ราบบนคานรองที่ได้ระดับและยกพ้นพื้น จัดแนวไม้รองแต่ละชั้นให้ตรงกัน เก็บในที่มีอากาศถ่ายเท ไม่โดนฝนหรือแดดโดยตรง",
  ];

  return <section className="product-use-guide" aria-labelledby="guide-title">
    <h2 id="guide-title">รายละเอียดสินค้า</h2>
    {topics.map(({ id, title }, index) => {
      const sections = product?.infoSections.filter(s => s.html.trim() && sectionIndex(s.title) === index) ?? [];
      return <details className="product-guide-item" id={id} key={id} open={index === 0}>
        <summary>{title}</summary>
        <div className="guide-content">
          {index === 0 && <>
            <dl>{Array.from(facts, ([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            {product?.descriptionHtml ? <div dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} /> : description && <p>{description}</p>}
          </>}
          {sections.map((section,i) => <div key={i}>
            {section.title && section.title !== title && <h3>{section.title}</h3>}
            <div dangerouslySetInnerHTML={{ __html: section.html }} />
          </div>)}
          {index > 0 && !sections.length && <><small>คำแนะนำทั่วไป</small><p>{guide[index]}</p></>}
        </div>
      </details>;
    })}
  </section>;
}

export function ProductNavigation() {
  const [active, setActive] = useState("product-overview");
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    const main = document.getElementById("product");
    const syncHeight = () => {
      if (header) main?.style.setProperty("--product-header", header.offsetHeight + "px");
    };
    const observer = new ResizeObserver(syncHeight);
    if (header) observer.observe(header);
    syncHeight();
    const followHash = () => {
      const id = window.location.hash.slice(1);
      if (topics.some(topic => topic.id === id)) {
        setActive(id);
        reveal(id);
      } else setActive("product-overview");
    };
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", followHash);
    };
  }, []);
  return <nav className="product-section-nav" aria-label="หมวดข้อมูลสินค้า">
    <a href="#product-overview" aria-current={active === "product-overview" ? "location" : undefined}>ภาพรวม</a>
    {topics.map(({ id, title }) => <a key={id} href={'#' + id} aria-current={active === id ? "location" : undefined}
      onClick={() => { if (location.hash === '#' + id) reveal(id); }}>{title}</a>)}
  </nav>;
}
