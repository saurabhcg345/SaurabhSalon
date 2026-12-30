import {config as c} from './config.js'
import {money} from './pricing.js'
export const $=s=>document.querySelector(s)
export const page=Number(document.body.dataset.page)
export const link=(n,t=c.titles[n],cls='')=>`<a class="${cls}" href="${c.pages[n]}.html" ${page===n?'aria-current="page"':''}>${t}</a>`
export const photo=(n,alt='',fast=false)=>`<img src="assets/images/${n}.webp" alt="${alt}" ${fast?'fetchpriority="high"':'loading="lazy"'}>`
export const btn=(a,t,id='',cls='')=>`<button type="button" class="${cls}" data-action="${a}" data-id="${id}">${t}</button>`
export const select=(id,label,options)=>`<label>${label}<select id="${id}">${options.map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select></label>`
export const card=i=>`<article>${photo(i.image)}<div><small>${i.category} · ${i.duration} min</small>
<h3>${i.name}</h3><strong>${money(i.price)}</strong>
${i.ids?`<p>Save ${money(i.savings)} on ${money(i.total)}</p><p>${i.inclusions.join(' · ')}</p><small>${i.exclusions}</small>`:`<p>${i.short}</p>`}
<div class="row">${btn('add',i.ids?'Add package':'Add service',i.id,'solid')}
${i.ids?btn('compare','Compare',i.id)+btn('enquire','Enquire',i.id):btn('details','View details',i.id)+btn('fav','♡ Save to favourites',i.id)}</div></div></article>`
export const grid=(list,render=card)=>`<div class="grid">${list.map(render).join('')}</div>`
export function frame(){
  const logo=link(0,`<img src="assets/images/logo.svg" alt="">${c.brand}`,'logo')
  $('header').innerHTML=`${logo}<nav>${link(1,'About')}${link(2,'Services')}${link(8)}${link(9,'Packages')}${link(10,'Estimate')}</nav>
  <div class="row">${btn('saved','♡ 0')}${btn('cart','Bag 0')}${link(11,'Request appointment','solid')}${btn('menu','Menu','','mobile')}</div>`
  $('footer').innerHTML=`<div>${logo}<p>${c.address}<br>${c.open} – ${c.close} IST · Demo contact ${c.email}</p>
  <p>Portfolio demonstration. All services, prices, memberships, people, reviews and appointment options are fictional. Photography is AI-generated.</p></div>
  <nav aria-label="Site map">${c.pages.map((_,n)=>link(n)).join('')}</nav>`
  $('main').insertAdjacentHTML('afterend','<div id="notice" role="status"></div>')
}
export const dialog=$('dialog')
dialog.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return
  const stops=dialog.querySelectorAll('button:not(:disabled),a[href],select,input:not(:disabled)')
  const first=stops[0],last=stops[stops.length-1]
  if(document.activeElement===(e.shiftKey?first:last)){
    e.preventDefault()
    ;(e.shiftKey?last:first).focus()
  }
})
export function modal(title,html,cls=''){
  dialog.className=cls
  dialog.innerHTML=`<div class="row top"><h2 id="heading">${title}</h2>${btn('close','Close ×')}</div>${html}<div role="status" id="feedback"></div>`
  if(!dialog.open)dialog.showModal()
  else dialog.querySelector('button').focus()
}
let timer
export function say(msg){
  const el=$('#feedback')&&dialog.open?$('#feedback'):$('#notice')
  el.textContent=msg
  clearTimeout(timer)
  timer=setTimeout(()=>el.textContent='',4000)
}
