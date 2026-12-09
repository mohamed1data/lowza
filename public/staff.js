(()=>{
const post=async(a,d)=>{const r=await fetch('/api/'+a,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}),j=await r.json();if(!r.ok)throw Error(j.error);return j};
const btn=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.className='button subtle';b.style.margin='3px';b.onclick=async()=>{try{await fn()}catch(e){alert(e.message)}};return b};
const box=document.createElement('section');document.getElementById('stats').before(box);
const el=(tag,...kids)=>{const n=document.createElement(tag);n.append(...kids);return n};
const select=list=>{const s=el('select',...list.map(([v,t])=>new Option(t,v)));s.style.margin='3px';return s};
const alerts=el('div');
const table=select([1,2,3,4,5,6].map(n=>[n,'ترابيزة '+n])),item=select([]),qty=select([1,2,3,4,5].map(n=>[n,n])),off=select([0,5,10,15,20,25,50].map(n=>[n,'خصم '+n+'%']));
box.append(alerts,el('div',table,item,qty,btn('➕ ضيف للترابيزة',async()=>{await post('add',{table:+table.value,items:[{id:item.value,size:0,extras:[],qty:+qty.value}]});refreshCashier(true)}),off,btn('طبّق الخصم',async()=>{await post('discount',{table:+table.value,percent:+off.value});refreshCashier(true)})));
fetch('/catalog.json').then(r=>r.json()).then(c=>c.menu.forEach(m=>item.add(new Option(m.name,m.id))));
async function load(){
 const r=await fetch('/api/staff',{cache:'no-store'});if(!r.ok)return alerts.replaceChildren();
 const d=await r.json(),set=(a,body)=>async()=>{await post(a,body);await load()};
 alerts.replaceChildren(...d.calls.map(c=>el('div','🔔 ترابيزة '+c.table_id+' عايزة '+c.kind,btn('تم',set('call_done',{id:c.id})))),
 ...d.counter.map(o=>el('div','🥡 طلب '+o.id+': '+o.items.map(i=>i.qty+'× '+i.name).join('، ')+' = '+o.total+' ج.م',
  ...(o.status==='new'?[btn('دفع، حضّر',set('quick_status',{id:o.id,status:'paid'})),btn('إلغاء',set('quick_status',{id:o.id,status:'cancelled'}))]:[btn('اتسلّم',set('quick_status',{id:o.id,status:'done'}))]),
  btn('🖨️',()=>printInvoice({id:'طلب '+o.id,orders:[{status:'ready',total:o.total,items:o.items}]})))));
}
load();setInterval(load,5000);
})();
