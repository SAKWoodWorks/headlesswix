import { Fragment, useEffect, useState } from "react";
import { useShop } from "../../hooks/storefront/useShop";
import { pineCategories } from "../../data/pine-categories";
import type { ProductSummary } from "../../wix/storefront/types";

const pineGroups = pineCategories.map(({ id, name, slug }) => ({
  id, name: slug === "battens-boards" ? "ไม้ระแนง" : name,
}));

function groupProducts(products: ProductSummary[], categories: typeof pineGroups, activeId: string | null) {
  const groups = [...categories, { id: "other", name: "อื่น ๆ" }].map(category => ({
    ...category, items: [] as ProductSummary[],
  }));
  for (const product of products) {
    // A product in several categories belongs to the first one in display order.
    const group = groups.find(({ id }) => activeId ? id === activeId : product.categoryIds.includes(id));
    (group ?? groups[groups.length - 1]).items.push(product);
  }
  return groups.filter(group => group.items.length);
}

function productHref(slug: string, id: string): string {
  return slug ? `/product/?slug=${encodeURIComponent(slug)}` : `/products/${id}/`;
}

export default function LiveCatalog({ initialCategoryId = null, showCategories = true }: { initialCategoryId?: string | null; showCategories?: boolean }) {
  const shop = useShop({ initialCategoryId, pageSize: 100, loadAllForGrouping: true });
  const [search, setSearch] = useState("");
  const categories = [...pineGroups, ...shop.categories.filter(c => !pineGroups.some(p => p.id === c.id))];
  const groups = groupProducts(shop.products ?? [], categories, shop.activeCategoryId);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = search.trim() || undefined;
      if (next !== shop.filters.search) shop.setFilters({ ...shop.filters, search: next });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search, shop.filters, shop.setFilters]);

  return (
    <div className="catalog-layout live-catalog">
      {showCategories && <aside className="filters" aria-label="กรองสินค้าตามหมวด">
        <div className="filter-title"><h3>หมวดสินค้า</h3><span>{categories.length} หมวด</span></div>
        <div className="category-list">
          <a className={`category ${shop.activeCategoryId === null ? "active" : ""}`} href="/pine/#catalog" aria-current="page"><span>สินค้าทั้งหมด</span></a>
          {pineCategories.map((category) => <a key={category.id} className="category" href={`/pine/${category.slug}/`}><span>{category.name}</span></a>)}
          {shop.categories.filter(category => !pineGroups.some(pine => pine.id === category.id)).map(category => <button key={category.id} className={`category ${shop.activeCategoryId === category.id ? "active" : ""}`} type="button" aria-pressed={shop.activeCategoryId === category.id} onClick={() => shop.setActiveCategoryId(category.id)}><span>{category.name}</span></button>)}
        </div>
      </aside>}
      <div className="results">
        <div className="toolbar"><div className="search-wrap"><label htmlFor="live-product-search">ค้นหาสินค้า</label><div className="search-box"><span aria-hidden="true">⌕</span><input id="live-product-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาชื่อสินค้า" autoComplete="off" /></div></div>
          <p className="result-count" aria-live="polite">{shop.total !== null ? <>พบ <strong>{shop.total}</strong> รายการ</> : shop.loading ? "กำลังโหลดรายการ…" : ""}</p>
        </div>

        {shop.error ? <div className="empty live-catalog-error" role="alert"><h3>โหลดสินค้าจาก Wix ไม่สำเร็จ</h3><p>ระบบอ่านแคตตาล็อกไม่ได้ในขณะนี้ กรุณาลองอีกครั้ง</p><button type="button" onClick={shop.retry}>ลองอีกครั้ง</button></div>
          : shop.products === null ? <div className="product-grid" aria-label="กำลังโหลดสินค้า">{Array.from({ length: 6 }, (_, i) => <div className="live-product-skeleton" key={i} />)}</div>
          : shop.products.length === 0 ? <div className="empty"><h3>ไม่พบสินค้า</h3><p>ลองเปลี่ยนคำค้นหรือเลือกหมวดสินค้าอื่น</p></div>
          : <div className="product-grid">
            {groups.map(group => <Fragment key={group.id}>
              {!shop.activeCategoryId && <div className="product-group-heading">
                <h3>{group.name}</h3><span>{group.items.length} รายการ</span>
              </div>}
            {group.items.map((product) => <article className="product-card" key={product.id}>
              <a className="product-image" href={productHref(product.slug, product.id)} aria-label={`ดูรายละเอียด ${product.name}`}>
                {product.imageUrl ? <img src={product.imageUrl} alt={product.name} width="600" height="600" loading="lazy" decoding="async" /> : <span>ไม่มีภาพสินค้า</span>}
              </a>
              <div className="product-info"><p className="product-category">{group.name}</p>
                <h3><a href={productHref(product.slug, product.id)}>{product.name}</a></h3>
                <p className="live-product-price">{product.fromPrice ? `เริ่มต้น ${product.price}` : product.price}{product.maxPrice !== product.price ? ` – ${product.maxPrice}` : ""}</p>
                {product.availability === "OUT_OF_STOCK" ? <span className="live-product-stock">สินค้าหมด</span> : product.availability === "PARTIALLY_OUT_OF_STOCK" ? <span className="live-product-stock">มีสินค้าบางตัวเลือก</span> : null}
                <a className="product-link" href={productHref(product.slug, product.id)}>ดูรายละเอียด <span>↗</span></a>
              </div>
            </article>)}
            </Fragment>)}
          </div>}

        {shop.hasMore && !shop.error && <div className="blog-more"><button type="button" onClick={() => void shop.loadMore()} disabled={shop.loadingMore}>{shop.loadingMore ? "กำลังโหลด…" : "แสดงสินค้าเพิ่มเติม"} <span>↓</span></button></div>}
      </div>
    </div>
  );
}
