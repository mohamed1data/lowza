const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const n=v=>Number(v||0).toLocaleString('ar-EG'),money=v=>n(v)+' ج.م';
const row=(a,b)=>`<div class="order-row"><div>${a}</div><strong>${b}</strong></div>`;
const list=(title,rows)=>`<h2>${title}</h2>${rows.join('')||'<div class="empty">لسه مفيش بيانات.</div>'}`;
function render(d,sample){
 app.innerHTML=(sample?'<p><b>أرقام توضيحية للعرض، مش بيانات حقيقية.</b></p>':'')+
 `<div class="stats">${[['مبيعات النهارده',money(d.today)],['آخر ٧ أيام',money(d.week)],['قعدات الأسبوع',n(d.sessions)],['متوسط الفاتورة',money(d.sessions?Math.round(d.week/d.sessions):0)]].map(([a,b])=>`<div class="stat"><small>${a}</small><strong>${b}</strong></div>`).join('')}</div>`+
 list('الأكثر طلباً',d.top.map(x=>row(esc(x.name),n(x.n))))+
 list('ساعات الزحمة',d.hours.map(x=>row('الساعة '+n(x.h)+':٠٠',n(x.n)+' طلب')))+
 list('الهدايا',[row('مستحقة',n(d.gifts.earned)),row('مصروفة أو محجوزة',n(d.gifts.used))])+
 list('العملاء',d.customers.map(c=>row(`<h3>${esc(c.nick)}</h3><p>${esc(c.phone||'من غير رقم')} • ${n(c.visits)} زيارات${c.last?' • آخرها '+new Date(c.last*1000).toLocaleDateString('ar-EG'):''}</p>`,c.offers&&c.phone?`<a class="button subtle" target="_blank" rel="noopener" href="https://wa.me/2${esc(c.phone)}">واتساب</a>`:'')));
}
function login(message=''){
 app.innerHTML=`<form id="f"><label class="field">رمز المدير<input id="pin" type="password" required></label><p>${esc(message)}</p><button class="button primary">دخول</button></form>`;
 document.getElementById('f').onsubmit=async e=>{e.preventDefault();const r=await fetch('/api/manager_login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin:document.getElementById('pin').value})});if(r.ok)load();else login((await r.json()).error)};
}
async function load(){
 try{const r=await fetch('/api/manager'),d=await r.json();if(r.status===401)return login();if(!r.ok)throw Error(d.error);render(d)}
 catch(e){app.innerHTML=`<div class="empty">${esc(e.message)}</div>`}
}
document.getElementById('refresh').onclick=load;
document.getElementById('sample').onclick=()=>render({today:3450,week:21800,sessions:164,top:[{name:'سوفت فانيليا',n:132},{name:'آيس لاتيه',n:97},{name:'وافل شوكولاتة',n:61}],hours:[{h:21,n:48},{h:22,n:41},{h:19,n:33}],gifts:{earned:23,used:17},customers:[{nick:'ميزو',phone:'01000000000',offers:false,visits:7,last:Date.now()/1000}]},true);
load();
