export const slots=['早餐','午餐','晚餐'],ways=['自己做饭','外卖','外出就餐','购买熟食','带饭']
export const units=['g','kg','个','mL','L','份','包','根','勺','片','块','盒','碗','瓶','袋','颗','把']
export function today(){return new Date(Date.now()+28800000).toISOString().slice(0,10)}
export const plus=(date,n)=>new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10)
export const monday=d=>plus(d,-((new Date(d).getUTCDay()+6)%7))
export const price=c=>c==null?'未填':'¥'+(c/100).toFixed(2)
export const fmt=n=>n==null?'未知':String(Math.round(n*1000)/1000)
export const sum=(a,f=x=>x)=>a.reduce((s,x)=>s+f(x),0)
export function norm(unit){return unit==='kg'?'g':unit==='L'?'mL':unit}
export function factor(unit){return norm(unit)===unit?1:1000}
export const qty=(q,u)=>q==null?'待核对':fmt(q/1000/factor(u))+u
export const canEat=m=>m.way!==4||!m.adjust
export function notices(stock,d=today()){
 return stock.flatMap(s=>{
   let a=[]
   if(s.exp&&s.exp<=plus(d,3))a.push(s.exp<d?'已过期':s.exp===d?'今天到期':'即将到期')
   if(s.state!=='有货')a.push(s.state)
   return a.length?[s.name+' · '+a.join('、')]:[]
 })
}
export function reserved(items,m){
 const links=items.filter(x=>x.source===m.id&&!x.adjust)
 const used=sum(links.filter(x=>x.eaten),x=>x.portions)
 const held=sum(links.filter(x=>!x.eaten),x=>x.portions)
 return {used,held,free:Math.max(0,m.left-used-held)}
}
export const netCost=x=>x.cents==null?null:x.cents-(x.refund||0)
export function costShare(x,id){
 const ids=Object.keys(x.costs||{})
 if(!ids.includes(id)||!x.refund)return x.costs?.[id]||0
 const n=netCost(x),a=Math.round(x.costs[ids[0]]*n/x.cents)
 return id===ids[0]?a:n-a
}
export function stats(s,who,start,end){
 const inRange=x=>x.date>=start&&x.date<=end
 const eaten=s.meals.filter(x=>x.eaten&&inRange(x)), mine=eaten.filter(x=>x.people.includes(who))
 const known=mine.filter(x=>x.shares[who]!=null),complete=[],methods=ways.map(()=>0), seen=new Set()
 for(const m of mine){
   const key=[m.date,m.slot,m.way].join('/')
   if(!seen.has(key)){seen.add(key);methods[m.way]++}
 }
 for(const d of new Set(mine.map(x=>x.date))){
   const day=mine.filter(x=>x.date===d)
   if(day.every(x=>x.shares[who]!=null)&&new Set(day.map(x=>x.slot)).size===3)complete.push(sum(day,x=>x.shares[who]))
 }
 const ext=eaten.filter(x=>x.way>0&&x.way<4), paid=ext.filter(x=>x.cents!=null), buys=s.buys.filter(inRange)
 const count=new Map()
 for(const m of mine)count.set(m.name,(count.get(m.name)||0)+1)
 return {mine,known:known.length,total:known.length?sum(known,x=>x.shares[who]):null,byMeal:slots.map((_,i)=>{const a=known.filter(x=>x.slot===i);return a.length?sum(a,x=>x.shares[who]):null}),
   avg:complete.length?sum(complete)/complete.length:null,complete:complete.length,methods,den:seen.size,
   foods:[...count].sort((a,b)=>b[1]-a[1]).slice(0,5),ext,buys,missing:ext.length-paid.length,
   cost:paid.length?sum(paid,netCost):null,spent:paid.length?sum(paid,x=>costShare(x,who)):null,
   paid:paid.length?sum(paid.filter(x=>x.payer===who),netCost):null,grocery:buys.length?sum(buys,netCost):null}
}
export function estimate(b){
 const {age,height,weight,sex,factor}=b
 if(!(age>=19&&age<=78&&height>=100&&height<=250&&weight>=30&&weight<=300&&['男','女'].includes(sex)&&[1.55,1.85,2.2].includes(+factor)))return null
 return Math.round((10*weight+6.25*height-5*age+(sex==='男'?5:-161))*factor)
}
