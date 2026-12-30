import {config as c} from './config.js'
import {services,packages,staff,plans,find,normalize,calculate,conflict,money} from './pricing.js'
import {$,page,frame,link,photo,grid,card,btn,select,dialog,modal,say} from './components.js'
import {catalogue,bundles} from './services.js'
import {slider,gallery} from './gallery.js'
import {planner} from './enquiry.js'

const key='saurabh.salon.v1'
function read(){
 try{return normalize(JSON.parse(localStorage.getItem(key)))}catch{return normalize()}
}
let state=read(),compare,light
const get=()=>({...calculate(state),plan:state.plan})
frame()
const team=`<h2>Meet the artists</h2><p>Fictional profiles · Illustrative portraits</p>${grid(staff,s=>`<article>${photo(s.image)}<div><small>${s.specialty}</small><h3>${s.name}</h3>${s.bio}<p>${s.categories.join(', ')}</p></div></article>`)}`
const process=`<h2>Your time at the salon</h2><ol><li>Initial consultation</li><li>Service selection</li><li>Style & preference discussion</li><li>Salon experience</li><li>Finishing & aftercare guidance</li></ol>`
const cta=`<section><h2>Let’s plan your visit</h2>${link(11,'Request appointment','solid')}</section>`
const main=$('main')
main.innerHTML=page?`<div class="intro">${photo([0,21,32,1,5,12,13,17,19,23,31,22][page],'',true)}<div><nav aria-label="Breadcrumb">${link(0,'Home')} / ${page>=3&&page<=7?link(2,'Services')+' / ':''}${c.titles[page]}</nav><h1>${c.titles[page]}</h1><small>Ravet, Pune · Fictional studio · Illustrative prices</small></div></div>`:
`<div class="hero">${photo(0,'Salon portrait with long flowing waves',true)}<div><small>Unisex salon & beauty studio · Ravet, Pune</small><h1>${c.tagline.split(' ').join('<br>')}</h1>
<div class="row">${link(2,'Explore services','solid')}${link(11,'Request appointment','outline')}</div></div></div>
<h2>Five studios, one salon</h2><div class="studios">${c.cats.map((t,i)=>link(i+3,photo(c.images[i])+t+' ↗')).join('')}</div>
<h2>Popular services</h2><p>Illustrative pricing · Fictional menu</p>${grid(c.cats.slice(0,3).map(cat=>services.find(i=>i.featured&&i.category===cat)||services.find(i=>i.category===cat)))}
<h2>Featured packages</h2>${grid([packages[1],packages[6],packages[16]])}
<section>${link(9,'Discover all packages & memberships →')}</section>
<div class="pairs">${slider('Hair colour',1)}<div><h2>Imagine a change</h2><p>Move the slider to explore an AI-generated concept. No client results are depicted.</p>${link(8,'Explore the gallery →')}</div></div>
${process}${team}<section><small>Fictional guest reflections</small><blockquote>“The soft layers work with my curls, even on rushed mornings.”</blockquote><blockquote>“We chose a jasmine bun to match my sari.”</blockquote></section>${cta}`
if(page===1)main.insertAdjacentHTML('beforeend',`<h2>Personal style, at your pace</h2><p>Our fictional unisex salon in Ravet brings hair, beauty, nails, grooming and bridal work together. We start with how you live, from your morning routine to how you want to feel on a special day.</p>
<div class="grid">${[21,22,24].map((n,i)=>photo(n,['Styling stations','Reception','Wash area'][i])).join('')}</div>
${process}<h2>Care between appointments</h2><p>Our studio principles include clean tools between guests, fresh linens, single-use disposables where appropriate and clear agreement on price and preferences before work begins.</p>
${team}<h2>Frequently asked questions</h2><details><summary>Can I confirm a time?</summary>Only preferences can be drafted in this demonstration.</details><details><summary>What should I bring?</summary>Bring inspiration photos and a sense of your daily routine.</details><details><summary>Are prices fixed?</summary>All estimates are illustrative. Length, materials and timing can vary.</details>${cta}`)
if(page>=2&&page<=7)catalogue(sync)
if(page===8)light=gallery()
if(page===9)compare=bundles(sync)
if(page>=10)planner(page===11,get)

function summary(drawer=false){
 const {lines,total,minutes,base,bundles,saved,extras,discount,fee}=get()
 const parts=[['Individual services',base],['Packages',bundles],['Add-ons',extras],['Membership fee',fee],['Membership discount',-discount]]
 return `<h2>Your selection</h2>${lines.length?lines.map(({i,q,a,cost})=>`<div class="line"><small>${i.category}</small>
 <h3>${i.name} × ${q} · ${money(cost)}</h3>${i.ids?i.inclusions.join(', '):`<div class="row"><label>Quantity for ${i.name}<select data-qty="${i.id}">${Array.from({length:i.max},(_,j)=>`<option ${q===j+1?'selected':''}>${j+1}</option>`).join('')}</select></label>
 <label><input type="checkbox" data-extra="${i.id}" ${a?'checked':''}> ${i.addons[0].name} +${money(i.addons[0].price)} each</label></div>`}
 ${btn('remove','Remove',i.id)}</div>`).join(''):'<p>No services selected.</p>'}
 ${drawer?'':`<div class="row"><label>Membership<select data-plan><option value="">None</option>${plans.map(p=>`<option ${state.plan===p.name?'selected':''}>${p.name}</option>`).join('')}</select></label>
 <label><input type="checkbox" data-buy ${state.buy?'checked':''} ${state.plan?'':'disabled'}> Include new membership fee</label></div>`}
 <div class="bill">${parts.map(([t,n])=>`<div style="--share:${100*Math.abs(n)/Math.max(1,base+bundles+extras+fee)}%"><span>${t}</span> ${money(n)}</div>`).join('')}
 <p>Package savings already included · ${money(saved)}</p><h3>Estimate · ${money(total)} · ${minutes} min</h3></div>
 <p>Illustrative only. Combined times may vary. Member rates apply only to eligible individual services. Extras repeat per quantity. Packages cannot overlap.</p>
 <div class="row controls">${link(2,'Browse services')}${page!==10?link(10,'Budget estimator'):btn('print','Print / Save PDF')}
 ${page!==11?link(11,'Request appointment','solid'):''}${btn('reset',drawer?'Clear all':'Reset plan')}</div>`
}
function drawer(type){
 modal(type==='saved'?'Favourites':'Service bag',type==='saved'?
 (state.fav.length?btn('clear','Clear favourites')+state.fav.map(id=>card(find(id))).join(''):'No saved services.'):summary(true),type)
 sync()
}
function sync(){
 const count=state.cart.reduce((n,r)=>n+r.q,0)
 $('[data-action=cart]').textContent='Bag '+count
 const fav=$('[data-action=saved]')
 fav.textContent='♡ '+state.fav.length
 fav.setAttribute('aria-label','Favourites '+state.fav.length)
 document.querySelectorAll('[data-action=fav]').forEach(b=>{
   const on=state.fav.includes(b.dataset.id)
   b.textContent=on?'♥ Remove favourite':'♡ Save to favourites'
   b.setAttribute('aria-label',b.textContent+' '+find(b.dataset.id).name)
 })
 document.querySelectorAll('[data-action=add]').forEach(b=>{
   const i=find(b.dataset.id)
   b.textContent=state.cart.some(r=>r.id===i.id)?'In bag ✓':i.ids?'Add package':'Add service'
 })
}
let lastEstimate=''
function refresh(){
 const active=document.activeElement
 const attr=['qty','extra','buy','plan'].find(k=>k in active.dataset)
 const pos=dialog.scrollTop
 if($('#summary')){
   $('#summary').innerHTML=summary()
   const estimate=JSON.stringify([state.cart,state.plan,state.buy])
   if($('#request')&&estimate!==lastEstimate){
     lastEstimate=estimate
     const budget=$('#budget')
     if(!budget.dataset.custom||!state.cart.length){
       budget.value=get().total.toFixed(2)
       delete budget.dataset.custom
     }
     $('#request').oninput()
   }
 }
 if(dialog.open&&['saved','cart'].includes(dialog.className)){
   drawer(dialog.className)
   dialog.scrollTop=pos
   if(dialog.className==='saved'){
     const next=dialog.querySelector('[data-action=fav]')
     if(next)next.focus()
   }
 }else sync()
 if(attr)$(`${dialog.open?'dialog':'main'} [data-${attr}="${active.dataset[attr]}"]`)?.focus({preventScroll:true})
}
function save(){
 state=normalize(state)
 try{localStorage.setItem(key,JSON.stringify(state))}catch{say('Storage unavailable. Changes last on this page only.')}
 refresh()
}
window.addEventListener('storage',e=>{if(!e.key||e.key===key){state=read();refresh()}})
window.addEventListener('pageshow',e=>{
 if(e.persisted){state=read();refresh()}
})
document.addEventListener('change',e=>{
 const el=e.target,d=el.dataset,r=state.cart.find(x=>x.id===(d.qty||d.extra))
 if(r&&d.qty)r.q=+el.value
 else if(r&&d.extra)r.extra=el.checked
 else if('plan' in d)state.plan=el.value
 else if('buy' in d)state.buy=el.checked
 else return
 save()
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(!b)return
 const {action:a,id}=b.dataset,i=find(a==='pick'?$('#choice').value:id)
 switch(a){
 case 'menu':return modal('Explore', $('footer nav').outerHTML,'menu')
 case 'close':return dialog.close()
 case 'saved':case 'cart':return drawer(a)
 case 'details':return modal(i.name,`${photo(i.image)}<p>${i.description}</p>${i.audience} · ${i.duration} min · ${money(i.price)}<p>${i.inclusions.join(' · ')}</p>Optional ${i.addons[0].name} · ${money(i.addons[0].price)}<p>${btn('add','Add service',id,'solid')}</p>`)
 case 'fav':state.fav=state.fav.includes(id)?state.fav.filter(f=>f!==id):[...state.fav,id];break
 case 'clear':if(!confirm('Clear all favourites?'))return;state.fav=[];break
 case 'reset':if(!confirm('Clear selections and membership?'))return;state={fav:state.fav};break
 case 'remove':state.cart=state.cart.filter(r=>r.id!==id);break
 case 'add':case 'pick':case 'enquire':
   if(!state.cart.some(r=>r.id===i.id)){
     if(conflict(state.cart,i))return say('Overlapping services. Remove the matching selection in your bag first.')
     state.cart.push({id:i.id,q:1})
     save()
   }
   if(a==='enquire')location.href='appointment.html'
   else say(i.name+' is in your bag.')
   return
 case 'compare':case 'clearCompare':return compare?compare(i):location.assign('packages.html?compare='+id)
 case 'print':return window.print()
 default:light?.(a,id)
 }
 save()
})
refresh()
const initial=packages.find(i=>i.id===new URLSearchParams(location.search).get('compare'))
if(compare&&initial)compare(initial)
