import {config as c} from './config.js'
import {$,select,btn} from './components.js'
import {staff,items,money} from './pricing.js'
const clock=new Intl.DateTimeFormat('en-IN',{timeZone:c.zone,hourCycle:'h23',
 year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})
function now(){
 const parts=Object.fromEntries(clock.formatToParts().map(p=>[p.type,p.value]))
 return parts.year+'-'+parts.month+'-'+parts.day+' '+parts.hour+':'+parts.minute
}
export function planner(appointment,get){
 $('main').insertAdjacentHTML('beforeend',`<div class="row controls">${select('studio','Studio',c.cats)}<label>Service or package<select id="choice"></select></label>${btn('pick','Add to plan')}</div>
 <div id="summary"></div>`)
 function options(){
   $('#choice').innerHTML=items.filter(i=>i.category===c.cats[$('#studio').selectedIndex]).map(i=>`<option value="${i.id}">${i.name} · ${money(i.price)}</option>`).join('')
 }
 $('#studio').onchange=options
 options()
 if(!appointment)return
 $('main').insertAdjacentHTML('beforeend',`<h2>Visit preferences</h2><p>Daily ${c.open}–${c.close} IST. Preferences only. This demo prepares a draft for your email app using ${c.email}, a non-deliverable address. Nothing is sent or reserved. Use fictional details and omit health information.</p>
 <form id="request" novalidate autocomplete="off">
 <label>Full name<input id="person" required maxlength="80" pattern=".*\\S.*"></label>
 <label>Email<input id="email" type="email" required maxlength="120" pattern=".+@.+[.].+"></label>
 <label>Indian mobile<input id="phone" type="tel" required maxlength="14" pattern="(?:[+]91 ?)?[6-9][0-9]{9}" placeholder="10 digits"></label>
 ${select('stylist','Preferred stylist (optional)',['Studio team',...staff.map(s=>s.name+' · '+s.specialty)])}
 <label>Preferred date<input id="date" type="date" required min="${now().slice(0,10)}"></label>
 <label>Preferred time (IST)<input id="time" type="time" required min="${c.open}" max="${c.close}"></label>
 <label>Estimated budget ₹<input id="budget" type="number" step=".01" min="0" required></label>
 <label>Additional requirements (optional)<textarea id="notes" maxlength="350"></textarea></label>
 <button class="solid">Prepare email draft</button></form><p id="error" role="alert"></p><div id="draft"></div>`)
 const form=$('#request')
 $('#budget').oninput=()=>{$('#budget').dataset.custom='true'}
 $('#date').max='9999-12-31'
 form.oninput=()=>{ $('#draft').replaceChildren();$('#error').textContent='' }
 form.onsubmit=e=>{
   e.preventDefault()
   form.oninput()
   const {lines,total,minutes,discount,fee}=get(),stylist=staff[$('#stylist').selectedIndex-1]
   function fail(msg,el){
     el.focus()
     $('#error').textContent=msg
   }
   if(!lines.length)return fail('Please add a service or package.',$('#choice'))
   const stamp=now()
   $('#date').min=stamp.slice(0,10)
   for(const el of form.elements){
     if(!el.validity.valid)return fail(el.labels[0].firstChild.textContent+' — '+(el.id==='phone'?'Use a 10-digit Indian mobile number starting with 6–9.':el.validationMessage),el)
   }
   if($('#date').value+' '+$('#time').value<=stamp.slice(0,16)||$('#time').value>=c.close)return fail('Choose a future time before closing.',$('#time'))
   if(stylist&&lines.some(l=>!stylist.categories.includes(l.i.category)))return fail('Choose a compatible stylist or the studio team for multiple studios.',$('#stylist'))
   const body=[
     'Appointment enquiry from '+$('#person').value,$('#email').value,$('#phone').value,
     $('#date').value+' '+$('#time').value+' IST',stylist?.name||'Studio team',
     ...lines.map(({i,q,a,cost})=>`${i.category} / ${i.name} × ${q} ${a?.name||''} ${money(cost)}`),
     `Estimate ${money(total)} · ${minutes} min · ${get().plan||'No plan'} discount ${money(discount)} · fee ${money(fee)}`,
     'Budget '+money(+$('#budget').value),$('#notes').value
   ].join('\r\n')
   const a=document.createElement('a'),pre=document.createElement('pre')
   a.href='mailto:'+c.email+'?subject='+encodeURIComponent(c.brand+' appointment enquiry')+'&body='+encodeURIComponent(body)
   a.textContent='Open draft in email app'
   pre.textContent=body
   $('#draft').append(a,pre)
   a.focus()
 }
}
