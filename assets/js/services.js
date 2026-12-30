import {config as c} from './config.js'
import {services,packages,plans,savings,money} from './pricing.js'
import {$,page,link,btn,grid,select,card,say} from './components.js'
const cat=()=>select('category','Category',['All studios',...c.cats])
export function catalogue(sync){
 const fixed=c.cats[page-3]
 $('main').insertAdjacentHTML('beforeend',`<div class="row">${c.paths.map((_,i)=>link(i+3)).join('')}</div>
 <form id="filters"><label>Search<input type="search" maxlength="80" id="q"></label>${fixed?'':cat()}
 ${select('audience','Audience',['Any','Everyone','Women','Men'])}
 <label>Min ₹<input id="min" type="number" min="0"></label><label>Max ₹<input id="max" type="number" min="0"></label>
 ${select('duration','Duration',['Any length','≤ 30 min','≤ 60 min','≤ 90 min','Over 90 min'])}
 ${select('sort','Sort by',['Featured','Price ↑','Price ↓','Duration ↑','Duration ↓','Name A–Z'])}
 <button type="reset">Clear all</button></form><h2 id="count" aria-live="polite"></h2><div id="results"></div><div id="pager" class="row"></div>`)
 const form=$('#filters'),fields=[...form.querySelectorAll('input,select')],url=new URLSearchParams(location.search)
 for(const f of fields){
   const v=url.get(f.id)||''
   f.value=f.options?[...f.options].some(o=>o.value===v)?v:'0':f.id==='q'?v.slice(0,80):/^\d{1,7}$/.test(v)?v:''
 }
 function render(n=1){
   const params=new URLSearchParams()
   for(const f of fields){
     if(f.type==='number'&&f.value&&!/^\d{1,7}$/.test(f.value))f.value=''
     if(f.value&&(!f.options||f.value!=='0'))params.set(f.id,f.value)
   }
   const category=fixed||c.cats[params.get('category')-1],aud=$('#audience'),d=+$('#duration').value
   const list=services.filter(i=>(!category||category===i.category)&&
     (!aud.selectedIndex||i.audience===aud.selectedOptions[0].text)&&
     (i.name+' '+i.description+' '+i.category).toLowerCase().includes($('#q').value.trim().toLowerCase())&&
     i.price>=Number($('#min').value)&&i.price<=Number($('#max').value||Infinity)&&
     (!d||(d===4?i.duration>90:i.duration<=30*d)))
   list.sort([(a,b)=>b.featured-a.featured,(a,b)=>a.price-b.price,(a,b)=>b.price-a.price,
     (a,b)=>a.duration-b.duration,(a,b)=>b.duration-a.duration,(a,b)=>a.name.localeCompare(b.name)][$('#sort').value])
   const last=Math.ceil(list.length/9)
   if(!Number.isInteger(n)||n<1||n>last)n=1
   if(n>1)params.set('page',n)
   history.replaceState(null,'',location.pathname+(params.size?'?'+params:''))
   $('#count').textContent=list.length?`${list.length} services · Page ${n} of ${last}`:'0 services · No matches. Try clearing your filters.'
   $('#results').innerHTML=grid(list.slice((n-1)*9,n*9))
   $('#pager').innerHTML=(n>1?btn('prev','Previous'):'')+(n<last?btn('next','Next'):'')
   $('#pager').onclick=e=>{
     if(!e.target.dataset.action)return
     render(n+(e.target.dataset.action==='next'?1:-1))
     $('#count').tabIndex=-1
     $('#count').focus()
     $('#count').scrollIntoView()
   }
   sync()
 }
 form.oninput=()=>render()
 form.onreset=()=>setTimeout(()=>render())
 form.onsubmit=e=>e.preventDefault()
 render(Number(url.get('page')))
}
export function bundles(sync){
 $('main').insertAdjacentHTML('beforeend',`${cat()}<h2>Compare packages</h2><div id="compare"></div><h2>Studio collections</h2><div id="offers"></div>
 <h2 id="membership">Memberships</h2>${grid(plans,p=>`<article><div><h3>${p.name} · ${p.discount}%</h3>${money(p.fee)} / ${p.months} months<p>${p.categories.join(', ')}</p>${p.benefits}. ${p.restrictions}. ${p.exclusions}.</div></article>`)}
 <h2>Would a membership save you money?</h2><div id="calculator" class="row">
 ${select('member','Plan',plans.map(p=>p.name))}
 <label>Eligible monthly spend ₹<input id="spend" type="number" min="0" max="10000000" step=".01" value="3000"></label>
 <label>Duration<select id="term"></select></label></div><p id="net" role="status"></p><p>Illustrative only. Each renewal adds another fee. Savings vary.</p>`)
 let compare=[]
 function show(){
   $('#compare').innerHTML=compare.length?grid(compare,i=>`<article><div><h3>${i.name}</h3>${money(i.price)} · ${i.duration} min · Save ${money(i.savings)}<p>${i.inclusions.join(', ')}</p>${btn('compare','Remove',i.id)}</div></article>`)+btn('clearCompare','Clear comparison'):'Select up to three below.'
   $('#offers').innerHTML=grid(packages.filter(i=>!$('#category').selectedIndex||i.category===c.cats[$('#category').selectedIndex-1]))
   document.querySelectorAll('#offers [data-action=compare]').forEach(b=>b.textContent=compare.some(i=>i.id===b.dataset.id)?'Remove comparison':'Compare')
   sync()
 }
 $('#category').onchange=show
 show()
 function calc(e){
   const p=plans[$('#member').selectedIndex],input=$('#spend')
   if(!e||e.target.id==='member')$('#term').innerHTML=[1,2,3].map(t=>`<option value="${t}">${p.months*t} months</option>`).join('')
   const {fee,spend,gross,net,even}=savings(p,+input.value,+$('#term').value)
   $('#net').textContent=input.validity.valid&&input.value?`Fees ${money(fee)} · Eligible spend ${money(spend)} · Gross savings ${money(gross)} · Net savings ${money(net)} · Break-even spend ${money(even)}`:'Enter a valid monthly amount.'
 }
 $('#calculator').oninput=calc
 calc()
 return i=>{
   if(!i)compare=[]
   else if(compare.includes(i))compare=compare.filter(x=>x!==i)
   else if(compare.length===3)return say('Compare up to three packages.')
   else compare.push(i)
   show()
   $('#compare').scrollIntoView()
 }
}
