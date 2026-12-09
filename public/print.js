// طباعة بون الكود والفاتورة وبون المطبخ (ورق حراري 80mm)
(() => {
  const SERVICE = 0, TAX = 0; // نسب مئوية، مثلاً 12 و 14
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const shop = document.title.split('|')[0].trim();
  const money = n => (Math.round(n * 100) / 100).toLocaleString('en') + ' ج.م';
  const line = (a, b, cls = '') => `<div class="l ${cls}"><span>${a}</span><span>${b}</span></div>`;
  const label = i => esc(i.name) + (i.size ? ' - ' + esc(i.size) : '') + (i.extras?.length ? ' + ' + i.extras.map(esc).join(' + ') : '');

  function print(body) {
    document.getElementById('print-frame')?.remove();
    const f = document.createElement('iframe');
    f.id = 'print-frame';
    f.style.cssText = 'position:fixed;width:0;height:0;border:0';
    f.onload = () => { f.contentWindow.focus(); f.contentWindow.print(); };
    f.srcdoc = `<html dir="rtl"><meta charset="utf-8"><style>@page{size:80mm auto;margin:0}body{width:72mm;margin:0 auto;padding:3mm 0;font:13px Tahoma,sans-serif;color:#000;text-align:center}h2{margin:2px}.l{display:flex;justify-content:space-between;gap:8px;text-align:right;margin:3px 0}.big{font-size:44px;font-weight:700;letter-spacing:8px}.t{font-size:17px;font-weight:700}hr{border:0;border-top:1px dashed #000}</style><h2>${esc(shop)}</h2>${body}</html>`;
    document.body.append(f);
  }
  const head = t => `<div>ترابيزة ${t.id} • ${new Date().toLocaleString('ar-EG')}</div><hr>`;
  const live = t => (t.orders || []).filter(o => o.status !== 'cancelled');

  const slips = {
    'بون الكود': t => head(t) + `<div>كود القعدة</div><div class="big">${esc(t.session.code)}</div><div>امسح كود الترابيزة واكتب الرقم ده عشان تطلب</div>`,
    'الفاتورة': t => {
      const items = live(t).flatMap(o => o.items), sub = live(t).reduce((s, o) => s + o.total, 0);
      const service = sub * SERVICE / 100, tax = (sub + service) * TAX / 100;
      return head(t) + items.map(i => line(`${i.qty} × ${label(i)}`, money(i.qty * i.unit))).join('') + '<hr>' +
        line('المجموع', money(sub)) + (items.reduce((s, i) => s + i.qty * i.unit, 0) > sub ? line('وفّرت بالخصم', money(items.reduce((s, i) => s + i.qty * i.unit, 0) - sub)) : '') + (SERVICE ? line(`خدمة ${SERVICE}%`, money(service)) : '') + (TAX ? line(`ضريبة ${TAX}%`, money(tax)) : '') +
        line('الإجمالي', money(sub + service + tax), 't') + '<hr><div>شكراً لزيارتكم</div>';
    },
    'بون المطبخ': t => head(t) + live(t).filter(o => o.status !== 'ready').map(o =>
      o.items.map(i => line(label(i), '× ' + i.qty, 't')).join('') + (o.note ? `<div>ملاحظة: ${esc(o.note)}</div>` : '') + '<hr>').join('')
  };

  window.printInvoice = t => print(slips['الفاتورة'](t));
  const panel = document.createElement('dialog');
  panel.style.cssText = 'border:0;border-radius:16px;padding:16px;width:min(92vw,420px);direction:rtl';
  const button = (text, fn) => {
    const b = document.createElement('button');
    b.textContent = text;
    b.style.cssText = 'font:inherit;padding:8px 12px;margin:3px;border:1px solid #888;border-radius:10px;cursor:pointer;background:#fff;color:#111';
    b.onclick = fn;
    return b;
  };
  async function open() {
    const r = await fetch('/api/cashier', { cache: 'no-store' });
    if (!r.ok) return alert('سجّل دخول الكاشير الأول');
    const tables = (await r.json()).tables.filter(t => t.session);
    panel.replaceChildren(...tables.map(t => {
      const row = document.createElement('div');
      row.append(`ترابيزة ${t.id}: `, ...Object.keys(slips).map(k => button(k, () => print(slips[k](t)))));
      return row;
    }), tables.length ? '' : 'مفيش ترابيزات مفتوحة.', button('إغلاق', () => panel.close()));
    panel.showModal();
  }
  const main = button('🖨️ طباعة', open);
  main.style.cssText += ';position:fixed;left:16px;bottom:16px;z-index:50;font-size:18px;box-shadow:0 4px 16px #0004';
  document.body.append(panel, main);
})();
