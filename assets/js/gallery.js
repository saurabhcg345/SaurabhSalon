import {config as c} from './config.js'
import {$,photo,modal,dialog,btn,select} from './components.js'
const looks=['Haircut','Hair colour','Occasion makeup','Nail art','Men’s grooming','Bridal styling']
export function slider(title,index){
 const n=33+index*2
 return `<div><h3>${title}</h3><div class="slider">${photo(n,title+' before')}${photo(n+1,title+' concept after')}
 <span>Before</span><span>After</span><input type="range" aria-label="${title} comparison" value="50"></div></div>`
}
document.addEventListener('input',e=>{
 if(e.target.type==='range')e.target.parentNode.style.setProperty('--split',e.target.value+'%')
})
const names='|Caramel waves|Scissor cut|Blow dry|Natural curls|Facial massage|Blush application|Brow shaping|Clay mask|Pink manicure|Neutral pedicure|French tips|Floral manicure|Short fade|Beard trim|Wet shave|Wavy fringe|Red bridal veil|Jasmine bun|Pastel occasion look|Groom styling|Arched salon mirrors|Reception|Product shelves|Wash stations'.split('|')
Object.assign(names,{31:'Brushes',32:'Styling tools',45:'Colour application',46:'Highlights',47:'Hair wash',48:'Braid',49:'Skin care bottles',50:'Honey wax',51:'Evening makeup',52:'Cream mask',53:'Nail shaping',54:'Rose polish',55:'Rose waves',56:'Hand massage',57:'Head massage',58:'Shears',59:'Slicked back hair',60:'Bridal updo'})
export function gallery(){
 const groups=[[1,2,3,4,45,46,47,48,55],[5,6,7,8,31,49,50,51,52],[9,10,11,12,53,54,56],[13,14,15,16,57,59],[17,18,19,20,60],[21,22,23,24,32,58]]
 $('main').insertAdjacentHTML('beforeend',`${select('collection','Collection',['All photographs',...c.cats,'Salon & tools'])}
 <div class="masonry"></div><h2>Conceptual makeovers</h2><p>AI-generated visualizations, not actual client results. Drag or use the arrow keys.</p><div class="pairs">${looks.map(slider).join('')}</div>`)
 let list,index,start
 function render(){
   list=groups[$('#collection').selectedIndex-1]||groups.flat()
   $('.masonry').innerHTML=list.map((n,i)=>btn('zoom',photo(n,names[n]),i)).join('')
 }
 function move(delta){
   index=(index+delta+list.length)%list.length
   const n=list[index]
   $('#heading').textContent=`${index+1} / ${list.length} · ${names[n]}`
   $('#view').innerHTML=photo(n,names[n],true)
 }
 $('#collection').onchange=render
 render()
 dialog.addEventListener('keydown',e=>{
   if($('#view')&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowRight'?1:-1)
 })
 dialog.ontouchstart=e=>start=e.touches[0].clientX
 dialog.ontouchend=e=>{
   const dx=e.changedTouches[0].clientX-start
   if($('#view')&&Math.abs(dx)>45)move(Math.sign(-dx))
 }
 return (a,id)=>{
   if(a==='zoom'){
     index=Number(id)
     modal('Gallery',`<div id="view"></div><div class="row">${btn('back','Previous')}${btn('forward','Next')}</div>`,'light')
     move(0)
   }else if(a==='back'||a==='forward')move(a==='back'?-1:1)
 }
}
