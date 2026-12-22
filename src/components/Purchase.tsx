import { useProductDetail } from '../hooks/storefront/useProductDetail';
import './shopping.css';
import { languagePath } from '../i18n/paths';

export default function Purchase({ id, slug }: { id: string; slug: string }) {
  const item = useProductDetail({ slug });
  if (!item.product || item.product.id !== id) {
    return <p role="status">{item.error || item.notFound || item.product
      ? 'ยังตรวจสอบราคาและสต็อกไม่ได้ กรุณาสอบถามทีมงาน'
      : 'กำลังตรวจสอบราคาและสต็อก…'}</p>;
  }
  async function add() {
    if (!item.canAdd || item.adding) return;
    try {
      await item.add();
      window.location.assign(languagePath('/cart/'));
    } catch {
      // The product store publishes errors to the alert below.
    }
  }
  return <div className="shopping">
    <strong aria-live="polite">{item.price}</strong>
    {item.optionGroups.map(group => <label key={group.id}>{group.name}
      <select value={group.choices.find(c => c.selected)?.choiceId ?? ''}
        onChange={event => item.selectOption(group.id, event.target.value)}>
        <option value="" disabled>เลือก{group.name}</option>
        {group.choices.map(c => <option key={c.choiceId} value={c.choiceId} disabled={!c.exists}>{c.name}</option>)}
      </select>
    </label>)}
    {item.product.modifiers.map(m => <label key={m.id}>{m.title || m.name}
      {m.type === 'text' ? <input maxLength={m.maxChars ?? undefined} onChange={e => item.setModifier(m.key, e.target.value)} />
        : <select onChange={e => item.setModifier(m.key, e.target.value)}>
          <option value="">เลือก{m.name}</option>
          {m.choices.map(c => <option key={c.key} value={c.key}>{c.name}</option>)}
        </select>}
    </label>)}
    <p role="status">{!item.variant ? 'เลือกตัวเลือกสินค้าให้ครบ' : item.isPreorder ? 'สั่งจองล่วงหน้า' :
      item.canAdd ? 'พร้อมสั่งซื้อ' : 'ยังสั่งซื้อตัวเลือกนี้ไม่ได้'}</p>
    <label>จำนวน
      <input type="number" min="1" max={item.maxQuantity} value={item.quantity}
        onChange={event => item.setQuantity(Number(event.target.value))} />
    </label>
    <button disabled={item.adding || !item.canAdd} onClick={add}>{item.adding ? 'กำลังเพิ่ม…' : 'เพิ่มลงตะกร้า'}</button>
    {item.error && <p role="alert">เพิ่มสินค้าไม่สำเร็จ กรุณาตรวจสอบตัวเลือกและจำนวน</p>}
  </div>;
}
