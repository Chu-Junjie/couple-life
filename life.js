import {plus,monday,sum} from './core.js'

export const categories=['买菜','外食','约会','房租','水电','日用','出行','其他']
export const kinds=['支出','收入','转账','储蓄']
export const chores=['家务','补货','房租水电','旅行打包','维修','固定账单','纪念日']
export const periods=['一次','每天','每周','每月','每年','每年农历']
export const fields=()=>({dates:[],wishes:[],money:[],limits:[],goals:[],tasks:[],free:{}})
export const alias=s=>s.trim().replaceAll('西红柿','番茄').replaceAll('洋芋','土豆').replaceAll('马铃薯','土豆').replaceAll('番茄鸡蛋','番茄炒蛋').replaceAll('番茄炒鸡蛋','番茄炒蛋')
export const components=r=>(r.partsText||'').split(/\n|,|，/).map(x=>alias(x.split(/\d/)[0])).filter(Boolean)
export function matches(r,keys,q=''){
 const parts=components(r)
 return keys.every(k=>parts.includes(alias(k)))&&alias(q).split(/\s+/).every(x=>[alias(r.name),...parts].some(y=>y.includes(x)))
}
// Round once after summing all ingredients. Missing values are not zero.
export function convert(rows){
 if(!rows?.length||rows.some(x=>![x.kj,x.q].every(v=>v!=null&&String(v).trim()!==''&&Number.isFinite(+v)&&+v>=0)||+x.q===0||!['g','mL'].includes(x.unit)))return null
 return Math.round(sum(rows,x=>x.kj*x.q)/418.4)
}
export function consumed(m){
 return m.kcal==null?null:m.actual?m.kcal:Math.round(m.kcal*(m.portions-m.left)/m.portions)
}
export function monthShift(ym,n){
 const a=new Date(ym+'-01');a.setUTCMonth(a.getUTCMonth()+n)
 return a.toISOString().slice(0,7)
}
export const weekend=t=>[plus(monday(t),5),plus(monday(t),6)].filter(x=>x>=t)
export const openings=t=>weekend(t).flatMap(x=>['上午','下午','晚上'].map(v=>x+v))
export const overlap=(s,t)=>openings(t).filter(k=>s.users.length===2&&s.users.every(u=>s.free[u.id]?.includes(k)))
export const holidayNames=['元旦','春节','清明节','劳动节','端午节','中秋节','国庆节']
// 国务院办公厅 2026、2027 年部分节假日安排，起始日、天数、补班
const years={
 2026:[['01-01',3,'01-04'],['02-15',9,'02-14','02-28'],['04-04',3],['05-01',5,'05-09'],['06-19',3],['09-25',3],['10-01',7,'09-20','10-10']],
 2027:[['01-01',3],['02-05',9,'01-31','02-14'],['04-03',3],['05-01',5,'05-08'],['06-09',1],['09-15',1],['10-01',7,'09-26','10-09']]
}
export const holidays=year=>(years[year]||[]).map(([start,n,...extra],i)=>{
 const date=year+'-'+start
 return {date,end:plus(date,n-1),name:holidayNames[i],work:extra.map(x=>year+'-'+x),type:'放假'}
})
export function festivals(year){
 return [...holidays(year),...(years[year]?[{name:'冬至',type:'节气',date:year+'-12-22'}]:[]),
  {name:'圣诞节',type:'节日',date:year+'-12-25'},{name:'情人节',type:'节日',date:year+'-02-14'}]
}
export function upcoming(t,n=14){
 const y=Number(t.slice(0,4))
 return [...festivals(y),...festivals(y+1)].filter(x=>(x.end||x.date)>=t&&x.date<=plus(t,n)).sort((a,b)=>a.date.localeCompare(b.date))
}
// First days verified against Hong Kong Observatory 2026e/2027e calendars.
const newMoons=['2025-12-20',...'01-19 02-17 03-19 04-17 05-17 06-15 07-14 08-13 09-11 10-10 11-09 12-09'.split(' ').map(k=>'2026-'+k),...'01-08 02-06 03-08 04-07 05-06 06-05 07-04 08-02 09-01 09-30 10-29 11-28 12-28'.split(' ').map(k=>'2027-'+k)]
let lunar
export function lunarPart(d){
 if(d>='2026-01-01'&&d<='2027-12-31'){
  const i=newMoons.findLastIndex(x=>x<=d)
  return ((10+i)%12+1)+'/'+(1+(Date.parse(d)-Date.parse(newMoons[i]))/86400000)
 }
 lunar??=new Intl.DateTimeFormat('en-u-ca-chinese',{month:'numeric',day:'numeric',timeZone:'Asia/Shanghai'})
 if(lunar.resolvedOptions().calendar!=='chinese')throw Error('农历不可用')
 const p=Object.fromEntries(lunar.formatToParts(new Date(d)).map(x=>[x.type,x.value]))
 return p.month+'/'+p.day
}
export function nextDate(x){
 const {date:d,repeat:r}=x
 if(r==='一次')return ''
 if(r==='每天'||r==='每周')return plus(d,r==='每天'?1:7)
 if(r==='每年农历'){
  const key=lunarPart(x.anchor||d).replace('bis','')
  for(let i=320;i<410;i++)if(lunarPart(plus(d,i))===key)return plus(d,i)
  // No 30th day in that month. Use its last day.
  if(key.endsWith('/30')){
   for(let i=320;i<410;i++)if(lunarPart(plus(d,i))===key.replace('/30','/29'))return plus(d,i)
  }
  throw Error('无法换算农历')
 }
 const ym=monthShift(d.slice(0,7),r==='每月'?1:12)
 return ym+'-'+String(Math.min(+(x.anchor||d).slice(-2),+plus(monthShift(ym,1)+'-01',-1).slice(-2))).padStart(2,'0')
}
export function splitCost(amount,ids,custom=null){
 if(amount==null)return {}
 if(ids.length===1)return {[ids[0]]:amount}
 const first=custom??Math.ceil(amount/2)
 return {[ids[0]]:first,[ids[1]]:amount-first}
}
export function entries(s){
 const meals=s.meals.filter(x=>x.eaten&&x.way>0&&x.way<4).map(x=>({...x,source:'meal',category:'外食',kind:'支出'}))
 const bills=s.buys.map(x=>({...x,source:'bill',name:x.name||'采购',category:'买菜',kind:'支出'}))
 return [...s.money,...meals,...bills].filter(x=>!x.void).map(x=>{
  const net=x.cents==null?null:x.cents-(x.refund||0)
  const costs=Object.fromEntries(Object.entries(x.costs||{}))
  const ids=Object.keys(costs)
  if(x.refund&&ids.length)Object.assign(costs,splitCost(net,ids,Math.round(costs[ids[0]]*net/x.cents)))
  return {...x,net,costs}
 }).sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time))
}
export function budget(s,month,category=''){
 const filtered=x=>x.date.startsWith(month)&&(!category||x.category===category)
 const limit=s.limits.find(x=>x.month===month&&x.category===category)?.cents??null
 const all=entries(s),rows=all.filter(filtered)
 const open=s.dates.filter(x=>x.state==='定案'&&filtered(x)&&!all.some(y=>y.event===x.id))
 const expenses=rows.filter(x=>x.kind==='支出')
 const spent=sum(expenses,x=>x.net??0),held=sum(open,x=>x.cents??0)
 return {limit,spent,held,available:limit==null?null:limit-spent-held,open,rows,expenses,unknown:[...open,...expenses].filter(x=>x.cents==null).length}
}
