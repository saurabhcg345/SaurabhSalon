export const [services,packages,plans,staff]=await Promise.all(
  ['services','packages','memberships','stylists'].map(async name=>
    (await fetch(`assets/data/${name}.json`)).json()))
export const items=[...services,...packages]
export const find=id=>items.find(i=>i.id===id)
export const ids=i=>i.ids||[i.id]
export const conflict=(rows,item)=>rows.some(r=>ids(find(r.id)).some(id=>ids(item).includes(id)))
const currency=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'})
export const money=n=>currency.format(n)
export function normalize(raw){
  const cart=[], fav=services.filter(i=>Array.isArray(raw?.fav)&&raw.fav.includes(i.id)).map(i=>i.id)
  for(const r of Array.isArray(raw?.cart)?raw.cart:[]){
    const i=find(r?.id)
    if(i&&!conflict(cart,i)) cart.push({id:i.id,q:Number.isInteger(r.q)&&r.q>=1&&r.q<=i.max?r.q:1,extra:!!i.addons&&r.extra===true})
  }
  const plan=plans.find(p=>p.name===raw?.plan)?.name||''
  return {cart,fav,plan,buy:!!plan&&raw?.buy===true}
}
export function calculate(raw){
  const state=normalize(raw)
  const plan=plans.find(p=>p.name===state.plan)
  let base=0,bundles=0,saved=0,extras=0,eligible=0,minutes=0
  const lines=state.cart.map(({id,q,extra})=>{
    const i=find(id),a=extra?i.addons[0]:null
    if(i.ids){
      bundles+=i.price
      saved+=i.ids.reduce((n,id)=>n+find(id).price,0)-i.price
    }else{
      base+=i.price*q
      if(plan?.categories.includes(i.category))eligible+=i.price*q
    }
    extras+=(a?.price||0)*q
    minutes+=(i.duration+(a?.duration||0))*q
    return {i,q,a,cost:(i.price+(a?.price||0))*q}
  })
  const discount=Math.round(eligible*(plan?.discount||0))/100,fee=state.buy?plan.fee:0
  return {lines,base,bundles,saved,extras,discount,fee,minutes,total:base+bundles+extras+fee-discount}
}
export function savings(plan,monthly,terms){
  // Keep integer paise through the percentage calculation, including half-paise ties.
  const spendPaise=Math.round(monthly*100)*plan.months*terms
  const fee=plan.fee*terms, spend=spendPaise/100,gross=Math.round(spendPaise*plan.discount/100)/100
  return {fee,spend,gross,net:gross-fee,even:Math.ceil(fee*10000/plan.discount)/100}
}
