(()=>{
const post=async(a,d)=>{const r=await fetch('/api/'+a,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}),j=await r.json();if(!r.ok)throw Error(j.error);return j};
const btn=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.className='button subtle';b.style.margin='3px';b.onclick=async()=>{try{await fn()}catch(e){alert(e.message)}};return b};
const bar=document.createElement('div');bar.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;margin:8px 0';
const call=kind=>async()=>{if(!me.session)throw Error('انضم للقعدة بالكود الأول');await post('call',{session:me.session.id,kind});alert('وصل للكاشير ✓')};
bar.append(btn('🙋 نادي الويتر',call('waiter')),btn('🧾 هات الحساب',call('bill')),btn('🥡 من غير ترابيزة: اطلب وادفع عند الكاشير',async()=>{
 if(!cart.length)throw Error('ضيف حاجة للسلة الأول');
 const r=await post('quick',{items:cart});cart=[];saveCart();renderCart();
 alert('رقم طلبك '+r.id+'\nالإجمالي '+r.total+' ج.م\nروح للكاشير ادفع عشان يتحضر');
}));
document.getElementById('send-order').after(bar);
})();
