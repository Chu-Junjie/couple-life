import {plus,monday,slots,today,sum,price,fmt,norm,qty} from './core.js?v=home2'
import {ic,pic,season} from './art.js'
import {categories,kinds,chores,periods,components,alias,matches,convert,consumed,entries,budget,splitCost,holidays,holidayNames,festivals,upcoming,openings,overlap,weekend,monthShift,lunarPart} from './life.js'

export function makeHome(ui){
 const {e,btn,add,card,row,note,title,grid,deck,tags,field,num,area,dateF,select,byName,check,person,face,stamp,blank,dt,people,open,go,save,toast,error,render,user,lookup,dishes,mealRow,datebar,fileField,getPhoto,setPhoto,setDay,mealForm}=ui
 let data,d,sub,slot=currentSlot(),keys=[],query='',forOne='',method='',draft={},scene='',filters=[],wishFilter=0,wishKind=0,month=today().slice(0,7),year=+today().slice(0,4),taskKind=0
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const more=(body,t='更多选项')=>'<details><summary>'+t+'</summary>'+body+'</details>'
 const wrap=(x,c='actions')=>'<div class="'+c+'">'+x+'</div>'
 const line=(x,y='')=>wrap(row(x,y),'item')
 const label=(s,b)=>'<div class="cap">'+s+'</div>'+b
 const option=(name,pairs,v)=>wrap(pairs.map(x=>{
   const [a,b]=Array.isArray(x)?x:[x,e(x)]
   return `<label class="opt"><input type="radio" name="${name}" value="${e(a)}" ${a===v?'checked':''}><span>${b}</span></label>`
 }).join(''),'options')
 const hidden=(k,v)=>`<input name="${k}" type="hidden" value="${e(v)}">`
 const nameField=(t,v='')=>field('name',t,v,'text','maxlength="40" required')
 const link=x=>x.url?`<a href="${e(x.url)}" rel="noreferrer noopener" target="_blank">打开链接 ↗</a>`:''
 const peopleOpts=()=>data.users.map(u=>[u.id,person(u.id)])
 const xy=(a,b)=>grid(field('address','地址',a),field('url','链接 · https',b,'url'))
 const getForm=()=>Object.fromEntries(new FormData($('dialog form')))
 const splitId=id=>id.split('|')
 const mine=()=>forOne&&user(forOne)?[forOne]:data.users.map(x=>x.id)
 const monthBar=()=>wrap(btn('month','‹','-1')+`<input aria-label="月份" type="month" id="month" value="${month}">`+btn('month','›',1)+btn('month','本月',0),'dates')
 const pill=(a,t,id,on)=>btn(a,(on?'✓ ':'')+e(t),id,on?'selected':'')
 function currentSlot(){const h=new Date(Date.now()+28800000).getUTCHours();return h<10?0:h<15?1:2}
 function set(s,date,section){if(data&&data.me!==s.me){forOne='';keys=[];query='';draft={};filters=[];scene=''}data=s;d=date;sub=section}
 const pictures={'鸡蛋':'egg','番茄':'tomato','鸡胸肉':'meat','土豆':'potato','西兰花':'veg','水煮鸡蛋':'boiled','番茄炒蛋':'scramble','家常厚蛋烧':'roll'}
 const thumb=x=>x.image?`<img class="illo" src="${e(x.image)}" alt="">`:pic(Object.hasOwn(pictures,x.name)?pictures[x.name]:x.name.includes('汤')?'soup':x.name.includes('饭')?'rice':'food')
 function kitchen(){
  const stocked=data.stock.filter(x=>x.state!=='缺货').sort((a,b)=>(a.exp||'z').localeCompare(b.exp||'z'))
  const seeds=[...new Set([...stocked.map(x=>alias(x.name)),'鸡蛋','番茄','鸡胸肉','土豆','西兰花',...dishes().flatMap(components)])]
  const buttons=seeds.map(k=>btn('seed',thumb({name:k})+'<span>'+(keys.includes(k)?'✓ ':'')+e(k)+'</span>',k,keys.includes(k)?'seed picked':'seed'))
  return wrap(tags(slots,'slot',slot)+more(datebar(),(d===today()?'今天':d.slice(5))+' ▾'),'mealbar')+
    deck(card(title('家里有什么？',btn('clearKeys','清空','','text'))+
     `<input id="ingredient" type="search" placeholder="搜原料或菜名，比如鸡蛋" aria-label="搜原料或菜名" value="${e(query)}">`+
     wrap(buttons.slice(0,5).join(''),'seeds')+more(wrap(buttons.slice(5).join(''),'seeds'),'全部原料 · '+seeds.length)+
     wrap([['','一起吃'],...peopleOpts()].map(([id,v])=>btn('forOne',v,id,forOne===id?'selected':'')).join(''))+
     '<div id="matches">'+results()+'</div>'),
     card(title(slots[slot]+' · 已选',btn('meal','外食 / 详填',slot,'text'))+chosen()+
     wrap(btn('quickNew','＋ 自定义菜','','light')+btn('propose','一起选菜',slot)+btn('sub','日菜单',0)))+
     card(title('厨房工具')+grid(btn('nav',ic('bag')+'库存',2),btn('shopping','采购清单'),btn('boxes','带饭'),btn('nav',ic('list')+'统计',3))+btn('sources','热量依据','','text')))
 }
 function chosen(){
   const a=data.meals.filter(x=>x.date===d&&x.slot===slot),plan=data.plans.find(x=>x.date===d&&x.slot===slot&&!x.final)
   return (a.map(m=>mealRow(m,true)+(!m.eaten&&!m.cooked&&!m.source?btn('undo','撤销添加',m.id,'text'):'')).join('')||blank('点菜名看详情，点右边的 ＋ 加一份。'))+
     (plan?btn('votes','查看协商候选',plan.id,'wide'):'')
 }
 function results(){
   const found=dishes().filter(x=>matches(x,keys,query))
   const priority=x=>data.favorites.includes(x.id)?0:['番茄炒蛋','水煮鸡蛋','家常厚蛋烧'].includes(x.name)?1:2
   found.sort((a,b)=>priority(a)-priority(b))
   const items=found.map(x=>{
    const kcal=x.kcal==null?null:Math.round(x.kcal/(x.yieldN||1))
    const unit=x.partsText?.split('\n').some(y=>{const r=data.stock.find(z=>alias(z.name)===alias(y.split(/\d/)[0]));return r&&(!/\d/.test(y)||norm(r.u)!==norm(y.match(/[^\d\s]+$/)?.[0]))})
    const count=data.meals.filter(m=>m.date===d&&m.slot===slot&&m.name===x.name).length
    return wrap(btn('quick',thumb(x)+'<span class="dishname">'+e(x.name)+(count?' ×'+count:'')+'<small>1 份 · '+(unit?'单位待核对':e(x.method))+'</small></span><b>'+(kcal==null?'算热量':kcal+'<small> kcal</small>')+'</b>',x.id,'dish')+
     btn(x.kcal==null?'quick':'one',ic('add')+'<span class="sr">加一份'+e(x.name)+'</span>',x.id,'plus'),'foodline')
   })
   const count=data.meals.filter(x=>x.date===d&&x.slot===slot).length
   return title(keys.length?e(keys.join(' + ')):'选一道菜',btn('quickNew','＋ 新菜','','text')+(count?btn('selectedMeals','已选 '+count,'','light'):''))+
    (items.length?items.slice(0,6).join('')+(items.length>6?more(items.slice(6).join(''),'再看 '+(items.length-6)+' 道'):''):
    blank('没有同时匹配的菜。')+wrap(keys.map(k=>btn('only','只看'+e(k),k)).join('')+btn('quickNew','新建这道菜','','light')))
 }
 function portion(x,n){
   const ratio=n/(x.yieldN||1)
   return {name:x.name,parts:(x.partsText||'').replace(/\d+(?:\.\d+)?/g,v=>fmt(+v*ratio)),kcal:x.kcal==null?null:Math.round(x.kcal*ratio),portions:n,way:0,date:d,slot,people:mine(),energy:x.kcal==null?'未知':x.method==='手动'?'手动':'参考估算'}
 }
 function quick(x={}){
  draft=x
  method=x.kcal==null?'包装换算':'参考估算'
  const opts=[...(x.kcal==null?[]:[['参考估算',x.method==='手动'?'已存热量':'参考值']]),'包装换算','逐项换算','手动','未知'].map(v=>v==='未知'?['未知','暂不填']:v)
  open(x.id?e(x.name):'加一道菜',(x.id?row(note((x.partsText||'').replaceAll('\n',' · ')),btn('star',data.favorites.includes(x.id)?'★ 已收藏':'☆ 收藏',x.id,'text')):nameField('菜名',x.name||query)+area('parts','原料（选填）',keys.join('\n'),'鸡蛋 1个'))+
   wrap(option('portions',[[.5,'半份'],[1,'1 份'],[2,'2 份'],[3,'3 份']],1),'choicesRow')+
   people(mine())+(data.users.length===2?option('ratio',['平分','60 / 40','40 / 60'],'平分'):'')+
   label('热量来源',option('energy',opts,method))+'<div id="energyBox"></div>'+
   more(num('left','没吃完的份数',0)+check('actual','填写值已是实际吃掉的热量')+note('整道热量按剩余份数扣减。实际吃掉的热量不重复扣减。'),'剩余份数与实际摄入')+
   (!x.id?check('keep','保存为常用菜，下次直接选'):'')+'<div id="kcalPreview" class="summary"></div>',
   'quickMeal','','加入'+slots[slot])
  energyPanel()
 }
 const energyRow=name=>wrap((method==='包装换算'?hidden('ing',''):field('ing','食材（选填）',name))+option('unit'+rowNumber++,['g','mL'],'g')+grid(num('kj','每 100 g 千焦'),num('weight','用量 g')),'energyRow')
 let rowNumber=0
 function energyPanel(){
  rowNumber=0
  const el=$('#energyBox')
  el.innerHTML=method==='手动'?num('manual','本次总热量 · kcal'):method==='逐项换算'||method==='包装换算'?
   note('输入本次总用量，份数不会再乘一次。')+
   '<div id="parts">'+(method==='逐项换算'?(components(draft).length?components(draft):keys.length?keys:['']).map(energyRow).join(''):energyRow(''))+'</div>'+
   (method==='逐项换算'?btn('appendPart','＋ 加原料')+btn('lessPart','减一项','','text'):''):''
  updateKcal()
 }
 function quickData(){
  const f=getForm(),p=portion(draft,+f.portions)
  if(!draft.id){p.name=f.name;p.parts=f.parts}
  p.keep=!!f.keep;p.left=f.left||0;p.people=new FormData($('form')).getAll('people')
  p.actual=!!f.actual&&method!=='参考估算'&&method!=='未知'
  if(method!=='参考估算'){
   p.energy=method
   p.rows=all('.energyRow').map(x=>({name:x.querySelector('[name=ing]').value,kj:x.querySelector('[name=kj]').value,q:x.querySelector('[name=weight]').value,unit:x.querySelector(':checked').value}))
   p.kcal=method==='手动'?(f.manual===''?null:Math.round(+f.manual)):method==='未知'?null:convert(p.rows)
  }
  if(f.ratio&&f.ratio!=='平分'){p.split='比例';[p.splitA,p.splitB]=f.ratio.split(' / ')}
  return p
 }
 function updateKcal(){
  const p=quickData(),net=consumed(p),n=p.people.length
  const ref=portion(draft,+p.portions).kcal
  const first=n===2?Math.round(net*(+(p.splitA||50))/100):net
  $('#kcalPreview').innerHTML=(ref!=null&&method!=='参考估算'?note('原值 '+ref+' kcal'):'')+
  (p.left>p.portions?'剩余超过制作份数':net==null?(method==='未知'?'热量暂记未知':'还缺热量或用量，暂不能换算'):`<b>共 ${p.kcal} kcal · 吃掉 ${net} kcal</b>`+
   note(p.people.map((id,i)=>e(user(id).name)+' '+(i?net-first:first)+' kcal').join('　')||'请选择食用人'))
 }
 function quickSave(p){
  if(!p.people.length)return error('请选择食用人')
  if(p.kcal==null&&p.energy!=='未知')return error('请补全热量和用量，或选择暂不填')
  if(p.actual&&p.keep)return error('请用整道热量保存常用菜')
  save('meal',p,()=>toast(p.name+' 已加入'+slots[slot]+'，可在已选菜单撤销'))
 }
 const ideas={
  周末:[['河边骑车看落日',40,'出门','半天'],['在家看一部电影',0,'在家','半天'],['去花市挑一束花',60,'出门','半天'],['郊野公园野餐',80,'出门','全天'],['逛免费展览',0,'出门','半天'],['一起整理相册',0,'在家','全天']],
  冬至:[['一起包两种馅的饺子',65],['煮一锅小汤圆',20],['围炉喝热茶',30]],
  圣诞节:[['去看街边的圣诞灯',0],['互送一份小礼物',100],['在家做双人烤鸡',90]],
  情人节:[['写一封手写信',0],['约一次晚餐',150]]
 }
 const holidayIdeas=[['拍新年第一张合照','写今年的双人清单'],['一起剪窗花','商量两家拜年顺序'],['郊外踏青','做青团'],['近郊露营','一起逛博物馆'],['学包粽子','去河边看龙舟'],['屋顶赏月','做冰皮月饼'],['错峰小旅行','一起逛老城']]
 const settled=x=>entries(data).find(y=>y.event===x.id)
 const agree=x=>x.state==='商议中'&&!x.votes[data.me]
 const pending=()=>data.dates.filter(agree)
 const soon=()=>upcoming(today()).filter(x=>!sessionStorage.getItem('hide-'+x.name+x.date))
 const festivalCard=x=>card(title((x.date<=plus(today(),3)?'临近 · ':'')+e(x.name),btn('hideHoliday','收起',x.name+x.date,'text'))+
   row(x.date+' · '+x.type,btn('scene','挑活动',x.name,'light')),'warn')
 function dateCard(x){
   const pay=settled(x),active=x.state==='定案',route=x.route.map(k=>lookup('wishes',k)).filter(Boolean)
   const reply=agree(x)?'等我回应':x.state==='商议中'?'等对方回应':x.state
   return card(title(e(x.name),'<span class="badge">'+reply+'</span>')+
    note(x.date+' '+x.slot+' · '+(pay?'已结算 '+price(pay.net):x.cents==null?'预算待定':(active?'已预留 ':'预计 ')+price(x.cents)))+
    (x.note||x.address?note(e([x.address,x.note].filter(Boolean).join(' · '))):'')+link(x)+
    wrap(data.users.map(u=>person(u.id)+(x.votes[u.id]||'待回应')).join('　'),'votes')+
    (route.length?wrap(route.map(w=>btn('wishView',ic('pin')+e(w.name),w.id,'light')).join('')):'')+
    wrap((active?(pay?btn('entry','看账目',pay.id):btn('settlement','结算',x.id,'red'))+btn('routeList','加心愿',x.id)+btn('eventShop','采购待办',x.id):
     x.state==='已取消'?'':(x.votes[data.me]!=='同意'?btn('agree','我也想去',x.id,'red'):'')+(x.votes[data.me]!=='搁置'?btn('pause','先搁置',x.id):'')+btn('alternative','另提一项',x.id))+
     (!pay?btn('dateForm',x.state==='已取消'?'再提议':'换时间 / 编辑',x.id,'text')+(x.state!=='已取消'?btn('dropDate','取消',x.id,'text'):''):'')+
     (data.users.length===1?btn('invite','邀请另一半','','light'):'')))
 }
 const byDate=(a,b)=>a.date.localeCompare(b.date)
 function planPage(){
  let head=title('一起计划',add('dateForm','写活动'))+tags(['灵感','商议 '+pending().length,'日历','假期','家务'],'sub',sub)
  const agreed=data.dates.filter(x=>x.state==='定案').sort(byDate)
  if(sub===4)return head+taskPage()
  if(sub===1){
   const a=data.dates.filter(x=>x.state!=='已取消').sort((x,y)=>Number(agree(y))-Number(agree(x)))
   const old=data.dates.filter(x=>x.state==='已取消')
   return head+(a.map(dateCard).join('')||card(blank('还没有提议。选一个周末灵感，或写下想做的事。')+btn('sub','去挑活动',0,'wide')))+(old.length?more(old.map(dateCard).join(''),'已取消 · '+old.length):'')
  }
  if(sub===2){
   const f=festivals(+month.slice(0,4)),days=agreed.filter(x=>x.date.startsWith(month))
   const ts=data.tasks.filter(x=>!x.done&&x.date.startsWith(month))
   const cal=Array.from({length:42},(_,i)=>{
    const date=plus(monday(month+'-01'),i)
    const events=[...days,...ts].filter(x=>x.date===date),holiday=f.find(x=>x.date===date),rest=f.find(x=>x.date<=date&&x.end>=date)
    const flag=holiday?.name||(rest?'休':f.some(x=>x.work?.includes(date))?'班':'')
    return btn('calendarDay',`<b>${+date.slice(-2)}</b><small>${flag||'　'}${events.length?' •':''}</small>`,date,!date.startsWith(month)?'dim':events.length?'active':'')
   }).join('')
   return head+monthBar()+card('<div class="calendar c2 lifeCal">'+[...'一二三四五六日'].map(n=>'<small>'+n+'</small>').join('')+cal+'</div>'+note('• 有约会或待办。点日期查看、提议活动。'))+
    wrap(ts.sort(byDate).map(taskCard).join(''),'calendarTasks')+(days.map(dateCard).join('')||blank('双方同意的约会会出现在这里。'))
  }
  if(sub===3){
    const days=holidays(year)
    return head+wrap(btn('year','‹',-1)+year+' 年'+btn('year','›',1),'dates')+
     (days.length?days.map(x=>card(title(x.name,btn('scene','选活动',x.name,'light'))+
       note('放假 '+x.date+' 至 '+x.end+(x.work.length?'　补班 '+x.work.map(k=>k.slice(5)).join('、'):'　无补班')))).join('')+
       note('依据国务院办公厅当年放假通知。'):card(note('本年度尚未收录官方安排，仅提供灵感。')+wrap(holidayNames.map(x=>btn('scene',x,x)).join(''))))
  }
  const t=today(),times=overlap(data,t),near=soon(),name=scene||near[0]?.name||'周末'
  const picked=(holidays(year).length?[...festivals(year),...festivals(year+1)]:festivals(+t.slice(0,4)).filter(h=>h.type!=='放假')).find(x=>x.name===name&&(x.end||x.date)>=t)
  const suggested=name==='周末'?times[0]?.slice(0,10)||weekend(t)[0]:picked?.date>=t?picked.date:t
  const list=ideas[name]||holidayIdeas[holidayNames.indexOf(name)]?.map(n=>[n])||[]
  const opt=[['在家','出门'],['半天','全天'],['免费','50 元内','100 元内']]
  const shown=list.filter(([n,amount,where,duration])=>name!=='周末'||filters.every(k=>[where,duration].includes(k)||amount<=({'免费':0,'50 元内':50,'100 元内':100})[k]))
  const available=openings(t).map(k=>{
   const count=data.users.filter(u=>data.free[u.id]?.includes(k)).length
   return pill('free',k.slice(5)+(count?' · '+count+'人':''),k,data.free[data.me]?.includes(k))
  }).join('')
  return head+tagsScene(name,near)+deck(
   card(wrap(season(name),'scenery')+title(name==='周末'?'这周末怎么过？':name+'一起做什么？')+
    note((picked?picked.type+' · '+picked.date+(picked.end?' 至 '+picked.end:''):name==='周末'?weekend(t).join(' 至 '):'活动灵感 · 日期自选')+'　金额可修改')+
    (name==='周末'?wrap(opt.flat().map(k=>pill('ideaFilter',k,k,filters.includes(k))).join('')):'')+
    (shown.map(([n,amount,where,duration])=>line('<b>'+e(n)+'</b>'+note([where,duration,amount==null?'费用待商量':amount?'约 ¥'+amount:'免费'].filter(Boolean).join(' · ')),
     btn('idea','提议',[n,amount,suggested,duration==='全天'?'全天':name==='周末'?(times[0]?.slice(10)||'下午'):'晚上'].join('|'),'light'))).join('')||blank('没有符合的灵感，再点一次标签即可取消筛选。'))+
     btn('dateForm','＋ 自己写一项','','wide')),
   card(title('周末什么时候有空？')+note('分别点选自己的空闲时段。')+wrap(available)+note(times.length?'都有空　'+times.join('、'):'还没有共同选中的时段。'))+
   title('等我回应',btn('sub','全部商议',1,'text'))+(pending().slice(0,2).map(dateCard).join('')||note('没有待回复的提议'))+
   title('接下来',btn('sub','共同日历',2,'text'))+agreed.filter(x=>x.date>=t).slice(0,2).map(dateCard).join(''))
 }
 function tagsScene(name,near){
  return wrap([...new Set(['周末',...near.map(x=>x.name),'冬至','圣诞节','情人节',name])].map(x=>btn('scene',x,x,name===x?'active':'')).join(''),'tags')
 }
 function dateForm(x={}){
  const t=today(),v=x.date||overlap(data,t)[0]?.slice(0,10)||weekend(t)[0]
  open(x.id?'重新商议':'提个小计划',nameField('想做什么',x.name)+hidden('wish',x.wish)+
   wrap([...new Set([t,plus(t,1),...weekend(t)])].map(date=>btn('pickDate',date===t?'今天':dt(date),date)).join(''))+
   dateF('date','日期',v)+option('slot',['全天','上午','下午','晚上'],x.slot||'下午')+
   num('amount','两人预计共花 ¥（选填）',x.cents!=null?x.cents/100:'')+shortcuts([0,40,100,200])+
   more(option('category',categories,x.category||'约会')+xy(x.address,x.url)+area('note','活动清单 / 预约信息',x.note,'每行一项'))+
   note(x.id?'更改后需双方重新同意，原预留会释放。':'发出即表示你同意，另一半同意后进入日历并预留预算。'),'date',x.id,'发给另一半')
 }
 function wishPage(){
  const kinds=['想吃','店铺','一起做']
  const xs=data.wishes.filter(x=>x.kind===kinds[wishKind]&&(!wishFilter||(wishFilter===1?x.likes.length===2:x.state===(wishFilter===2?'想再去':'未尝试'))))
  return title('心愿清单',add('wishForm','记心愿'))+tags(kinds,'wishKind',wishKind)+tags(['全部','都想去','想再去','没试过'],'wishFilter',wishFilter)+
  (xs.length?wrap(xs.map(x=>card(title((x.image?thumb(x):ic(x.kind==='店铺'?'store':'heart'))+e(x.name),btn('like',(x.likes.includes(data.me)?'♥ ':'♡ ')+x.likes.length,x.id,'light'))+
   note([x.area,x.cents!=null?'人均 '+price(x.cents):'',x.state].filter(Boolean).map(e).join(' · '))+note(e(x.dishes||x.note))+
   wrap(btn('wishView','详情',x.id)+btn('wishDate','发起提议',x.id,'light')+(x.kind!=='一起做'?btn('wishMeal','加入菜单',x.id):'')))).join(''),'tiles'):
  card(blank('记下下一次想尝试的美食、店铺或两个人想做的事。')+btn('wishForm','＋ 写个名字就能存','','wide')))
 }
 function wishForm(x={}){
  setPhoto(x.image||'')
  open(x.id?'修改心愿':'存个心愿',option('kind',['想吃','店铺','一起做'],x.kind||['想吃','店铺','一起做'][wishKind])+nameField('名称',x.name)+
    more(area('dishes','想点的菜',x.dishes,'每道菜写一行')+grid(field('area','区域',x.area),num('amount','人均 ¥',x.cents!=null?x.cents/100:''))+xy(x.address,x.url)+field('hours','营业时间',x.hours)+area('note','推荐理由',x.note)+fileField('照片')+'<div id="preview">'+(x.image?face(x.image):'')+'</div>','想点的菜、店铺信息和照片'),'wish',x.id)
 }
 function wishView(x){
   open(e(x.name),note([x.area,x.address,x.hours,x.note].filter(Boolean).map(e).join('\n'))+link(x)+
    note('想去的人　'+(x.likes.map(id=>e(user(id).name)).join('、')||'还没有'))+
    wrap(['已打卡','想再去','未尝试'].map(v=>pill('visit',v,x.id+'|'+v,x.state===v)).join(''))+
    (x.dishes?label('点菜名加入菜单',wrap(x.dishes.split(/\n|，|、/).filter(Boolean).map(v=>btn('wishDish',e(v),JSON.stringify([x.id,v]))).join(''))):'')+
    wrap(btn('wishDate','提议约会',x.id,'red')+btn('wishRoute','加入行程',x.id)+btn('wishForm','修改',x.id)))
 }
 const shortcuts=amounts=>wrap(amounts.map(n=>btn('amount','¥'+n,n)).join(''))
 const yuan=n=>n==null?'':n/100
 function paymentFields(x={}){
  const ids=Object.keys(x.costs||{})
  const first=ids.length===2&&x.costs[ids[0]]!==Math.ceil(x.cents/2)?yuan(x.costs[ids[0]]):''
  return label('谁付款',option('payer',peopleOpts(),x.payer||data.me))+
   (data.users.length===2?label('谁消费',option('forWhom',[['','一起'],...peopleOpts()],ids.length===1?ids[0]:''))+
    more(num('first',e(data.users[0].name)+' 分摊 ¥（留空均分）',first),'自定分摊'):'')+'<div class="summary" id="moneyPreview"></div>'
 }
 function previewPayment(){
  if(!$('#moneyPreview'))return
  const p=getForm(),ids=p.forWhom?[p.forWhom]:data.users.map(u=>u.id),n=Math.round(+p.amount*100)
  const costs=splitCost(n,ids,p.first?Math.round(+p.first*100):null)
  $('#moneyPreview').innerHTML=!p.amount?'填入金额即可保存。':p.kind&&p.kind!=='支出'?p.kind+' '+price(n)+' · 不计入消费':
    (ids.some(k=>costs[k]<0)?'请检查分摊金额':ids.map(k=>e(user(k).name)+' '+price(costs[k])).join('　'))
 }
 function moneyForm(x={}){
   const fixed=x.event||x.task||x.refund
   open(x.id?'修改账目':x.event?'结算约会':'记一笔',
    (fixed?hidden('kind','支出'):option('kind',kinds,x.kind||'支出'))+
    num('amount','金额 ¥',yuan(x.cents),'required')+shortcuts([12,20,36,50,100])+
    '<div id="expenseFields"'+(x.kind&&x.kind!=='支出'?' hidden':'')+'>'+label('分类',option('category',categories,x.category||'日用'))+paymentFields(x)+'</div>'+
    '<div id="savingFields"'+(x.kind==='储蓄'?'':' hidden')+'>'+select('goal','存到',[['','自由储蓄'],...data.goals.map(x=>[x.id,x.name])],x.goal)+'</div>'+
    hidden('event',x.event)+hidden('task',x.task)+hidden('due',x.due)+
    more(field('name','名称或备注',x.name)+dateF('date','发生日期',x.date||today()),e(x.name||'备注')+' · '+(x.date||today()))+
    (x.event?note('保存后释放活动预留。已经记过这笔钱时，请回到结算选择已有账目。'):''),
    'money',x.id)
   previewPayment()
 }
 const entryBtn=x=>line('<b>'+e(x.name)+'</b>'+note(x.date+' · '+x.kind+' · '+(x.kind==='支出'?x.category+' · ':'')+e(user(x.payer)?.name||'付款人未填')+(x.event?' · 约会结算':'')+(x.refund?' · 已退 '+price(x.refund):'')),btn('entry',price(x.net),x.id,'light'))
 function entry(x){
  const evt=lookup('dates',x.event)
  open(e(x.name),title(price(x.net),x.kind)+note(x.date+' · '+x.category+(evt?' · '+e(evt.name):''))+
    note('付款人 '+e(user(x.payer)?.name||'未填写'))+
    (x.kind==='支出'?Object.entries(x.costs).map(([k,v])=>row(person(k),price(v))).join(''):'')+
    (x.refund?note('原金额 '+price(x.cents)+' · 已退款 '+price(x.refund)):'')+
    wrap(btn(x.source==='meal'?'edit':x.source==='bill'?'bill':'moneyForm','修改原账',x.id,'light')+
     (x.net>0&&x.kind==='支出'?btn('refund','退款',x.id):'')+(!x.source&&!x.refund?btn('void','作废',x.id,'text'):'')))
 }
 function balance(z){
  return wrap(note('本月可安排 · '+(z.limit==null?'尚未设预算':price(z.limit)+' 预算'))+
    '<strong>'+(z.available==null?'—':price(z.available))+'</strong>'+
    (z.available<0?note('已超出预算 '+price(-z.available)):'')+
    row('已花 '+price(z.spent),'预留 '+price(z.held))+(z.unknown?note('另有 '+z.unknown+' 项金额待补'):'') ,'balance')
 }
 function ledger(){
  const z=budget(data,month),tables=title('两人账本',add('moneyForm','记一笔'))+monthBar()+tags(['流水','预算','统计','固定账单','储蓄'],'sub',sub)
  if(sub===1)return tables+card(title('总预算',btn('limit',z.limit==null?'设置':price(z.limit),'','light'))+balance(z))+
    card(title('分类预算')+categories.map(k=>{
     const a=budget(data,month,k)
     return line(k+note('已花 '+price(a.spent)+' · 预留 '+price(a.held)+(a.limit!=null?' · 剩 '+price(a.available):'')),btn('limit',a.limit==null?'设置':price(a.limit),k))
    }).join('')+note('分类上限独立设置，不叠加到总预算。'))
  if(sub===2)return tables+deck(card(title('消费分布')+categories.map(k=>{
   const n=sum(z.expenses.filter(x=>x.category===k),x=>x.net||0)
   return row(k+' '+price(n),`<progress max="${z.spent||1}" value="${n}"></progress>`)
  }).join('')),card(title('谁付了钱，谁消费')+data.users.map(u=>line(person(u.id)+note('付款 '+price(sum(z.expenses.filter(x=>x.payer===u.id),x=>x.net||0))+'　消费 '+price(sum(z.expenses,x=>x.costs[u.id]||0))))).join('')+
    note('旧采购单缺少归属时只计入家庭支出。')+kinds.map(k=>row(k,price(sum(z.rows.filter(x=>x.kind===k),x=>x.net||0)))).join('')))
  if(sub===3)return tables+title('按期提醒',add('fixed','添加'))+note('确认付款才会生成支出。此处展示所有未完成账单。')+data.tasks.filter(x=>!x.done&&['固定账单','房租水电'].includes(x.kind)).sort(byDate).map(taskCard).join('')
  if(sub===4)return tables+title('共同目标',add('goal','新目标'))+
   (data.goals.map(x=>{
    const saved=sum(entries(data).filter(y=>y.goal===x.id),y=>y.net)
    return card(title(e(x.name),btn('goal','编辑',x.id,'text'))+note('累计 '+price(saved)+' / '+price(x.cents))+`<progress max="${x.cents}" value="${saved}"></progress>`+btn('saveMoney','存一笔',x.id,'wide'))
   }).join('')||blank('设定一起存钱的目标。储蓄划转不会算作支出。'))
  return tables+deck(card(balance(z)+btn('sub','设置预算',1,'wide')+title('约会预留')+(z.open.map(dateCard).join('')||note('双方确定活动后会在这里预留费用。'))),
   card(title('当月流水',btn('nav','饮食统计',3,'text'))+note('已吃的外食、已录入的采购自动计入，请勿重复记账。')+(z.rows.map(entryBtn).join('')||blank('还没有流水'))))
 }
 const examples=[['洗碗','倒垃圾','洗床单','清扫地面'],['纸巾','洗衣液','垃圾袋'],['交房租','交电费','交水费'],['证件','充电器','换洗衣物'],['修水龙头','换灯泡'],['宽带费','物业费'],['相识纪念日','生日']]
 const isBill=x=>['房租水电','固定账单'].includes(x.kind)
 function taskCard(x){
  return card(title(e(x.name),btn('taskEdit','修改',x.id,'text'))+
   note(x.kind+' · '+x.date+' · '+x.repeat+(x.rotate?'轮换':'')+(x.cents!=null?' · '+price(x.cents):'')+(x.note?'\n'+e(x.note):''))+
   row(person(x.owner),wrap((isBill(x)?btn('payTask','记账完成',x.id,'red'):'')+btn('done',isBill(x)?'只完成':'完成',x.id,'light')))+
   (x.repeat!=='一次'?btn('stopTask','结束提醒',x.id,'text'):''))
 }
 function taskPage(){
  const kind=chores[taskKind],a=data.tasks.filter(x=>x.kind===kind)
  return tags(chores,'taskKind',taskKind)+card(title('添加'+kind,add('newTask','自定义'))+wrap(examples[taskKind].map((k,i)=>btn('template','＋ '+k,i,'light')).join('')))+
   a.filter(x=>!x.done).sort(byDate).map(taskCard).join('')+
   more(a.flatMap(x=>x.history.map(y=>note(e(x.name)+' · '+y.date+' · '+e(user(y.actor)?.name)+' 完成'))).join('')||blank('暂无完成记录'),'完成记录')
 }
 function taskForm(x={}){
  const kind=x.kind||chores[taskKind]
  open(kind,nameField('事项',x.name)+hidden('kind',kind)+dateF('date','下一次日期',x.date||today())+
   (isBill({kind})?num('amount','预计金额 ¥',yuan(x.cents)):'')+
   label('提醒频率',option('repeat',periods,x.repeat||(kind==='纪念日'?'每年':isBill({kind})?'每月':'一次')))+
   '<div id="lunar"></div>'+label('谁负责',option('owner',peopleOpts(),x.owner||data.me))+check('rotate','完成后换另一人',x.rotate)+
   more(area('note','备注',x.note)),'task',x.id)
  lunarHint()
 }
 function lunarHint(){
   const p=getForm();let msg=''
   if(p.repeat==='每年农历'&&p.date)try{msg='选择对应公历日，农历月/日 '+lunarPart(p.date).replace('bis','（闰）')+'。每年按非闰月重复，无三十时取廿九。'}catch{msg='当前设备未提供农历预览'}
   $('#lunar').textContent=msg
 }
 function todayCards(){
  const t=today(),now=data.tasks.filter(x=>!x.done&&x.date<=plus(t,x.kind==='纪念日'?14:3)).sort(byDate)
  const next=data.dates.filter(x=>x.state==='定案'&&x.date>=t).sort(byDate)[0]
  return (soon().slice(0,1).map(festivalCard).join(''))+
    (pending().length?title('等我回应',btn('discussions','全部 '+pending().length)) + dateCard(pending()[0]):'')+
    (next?title('下个约会')+dateCard(next):'')+
    card(title('家里的事',btn('tasks','安排家务','','light'))+wrap(btn('nav',ic('heart')+'心愿',6)+btn('nav',ic('date')+'计划',5)+btn('moneyForm',ic('wallet')+'记一笔'))+(now.length?'':note('近期没有待办')))+
    now.slice(0,3).map(taskCard).join('')+(now.length>3?btn('tasks','更多待办','','wide'):'')+
    card(title('家庭预算',btn('nav','账本',7,'text'))+balance(budget(data,t.slice(0,7))))
 }
 function click(a,id){
  const [k,v,date,when]=splitId(id),x=lookup('dates',id),w=lookup('wishes',id),t=lookup('tasks',id)
  switch(a){
   case 'selectedMeals':open(slots[slot]+' · 已选',chosen());return true
   case 'slot':slot=+id;break
   case 'cookSlot':slot=+id;go(1,5);return true
   case 'seed':keys=keys.includes(id)?keys.filter(x=>x!==id):[...keys,id];query='';break
   case 'clearKeys':keys=[];query='';break
   case 'only':keys=[id];query='';break
   case 'forOne':forOne=id;break
   case 'quickNew':quick();return true
   case 'quick':quick(dishes().find(r=>r.id===id));return true
   case 'one':quickSave(portion(dishes().find(r=>r.id===id),1));return true
   case 'undo':save('cancel',{id});return true
   case 'appendPart':$('#parts').insertAdjacentHTML('beforeend',energyRow(''));updateKcal();return true
   case 'lessPart':if(all('.energyRow').length>1)$('#parts').lastElementChild.remove();updateKcal();return true
   case 'amount':$('[name=amount]').value=id;previewPayment();return true
   case 'pickDate':$('[name=date]').value=id;return true
   case 'month':month=+id?monthShift(month,+id):today().slice(0,7);break
   case 'year':year+=+id;break
   case 'discussions':go(5,1);return true
   case 'tasks':go(5,4);return true
   case 'scene':scene=id;go(5,0);return true
   case 'hideHoliday':sessionStorage.setItem('hide-'+id,'1');break
   case 'free':save('free',{date:id.slice(0,10),slot:id.slice(10)});return true
   case 'ideaFilter':{
    const group=[['在家','出门'],['半天','全天'],['免费','50 元内','100 元内']].find(g=>g.includes(id))
    filters=filters.includes(id)?filters.filter(z=>z!==id):[...filters.filter(z=>!group.includes(z)),id];break
   }
   case 'idea':dateForm({name:k,cents:v?+v*100:null,date,slot:when});return true
   case 'dateForm':dateForm(x);return true
   case 'alternative':dateForm({date:x.date,slot:x.slot,note:'另一个想法 · '+x.name});return true
   case 'agree':case 'pause':case 'dropDate':
    if(a!=='dropDate'||confirm('取消这次活动并释放预留？'))save('respond',{id,choice:{agree:'同意',pause:'搁置',dropDate:'取消'}[a]})
    return true
   case 'routeList':open('加入行程',data.wishes.map(r=>btn('route',(x.route.includes(r.id)?'✓ ':'')+e(r.name),id+'|'+r.id,'wide')).join('')||btn('nav','先去记心愿',6,'wide'));return true
   case 'route':save('route',{id:k,wish:v});return true
   case 'eventShop':open('采购待办',nameField('买什么')+field('note','说明',x.date+' '+x.name),'list');return true
   case 'calendarDay':{
    const f=festivals(+id.slice(0,4)).find(x=>x.work?.includes(id)||x.date===id||x.date<=id&&x.end>=id)
    open(id,(f?note(f.name+' · '+(f.work?.includes(id)?'补班':f.type)):'')+
     data.dates.filter(x=>x.date===id&&x.state==='定案').map(dateCard).join('')+
     data.tasks.filter(x=>x.date===id&&!x.done).map(taskCard).join('')+btn('dayPlan','提议活动',id,'wide red'));return true
   }
   case 'dayPlan':dateForm({date:id});return true
   case 'wishKind':wishKind=+id;break
   case 'wishFilter':wishFilter=+id;break
   case 'wishForm':wishForm(w);return true
   case 'wishView':wishView(w);return true
   case 'visit':save('visited',{id:k,state:v});return true
   case 'like':save('like',{id});return true
   case 'wishRoute':open('选择行程',data.dates.filter(x=>x.state==='定案').map(x=>btn('route',(x.route.includes(id)?'✓ ':'')+x.date+' '+e(x.name),x.id+'|'+id,'wide')).join('')||btn('wishDate','先发起提议',id,'wide'));return true
   case 'wishDate':dateForm({name:w.name,address:w.address,url:w.url,wish:id,cents:w.cents==null?null:w.cents*2});return true
   case 'wishDish':case 'wishMeal':{
    const [wid,n]=a==='wishDish'?JSON.parse(id):[id,w.name],orig=lookup('wishes',wid)
    if(orig.kind==='店铺')mealForm(slot,{date:today(),name:n,way:2,vendor:orig.name})
    else {setDay(today());quick(dishes().find(r=>r.name===n)||{name:n})}
    return true
   }
   case 'settlement':{
    const list=entries(data).filter(r=>!r.event&&r.kind==='支出'&&r.cents!=null)
    open('结算 · '+e(x.name),btn('payDate','新记一笔',id,'red wide')+label('或关联已记的支出',list.map(r=>btn('linkPayment',r.date+' '+e(r.name)+' '+price(r.net),id+'|'+r.id,'wide')).join('')||blank('没有可关联的消费')));return true
   }
   case 'payDate':moneyForm({name:x.name,cents:x.cents,category:x.category,event:id});return true
   case 'linkPayment':save('linkPayment',{event:k,id:v});return true
   case 'moneyForm':moneyForm(lookup('money',id));return true
   case 'entry':entry(entries(data).find(y=>y.id===id));return true
   case 'refund':open('本次退款',num('amount','退回金额 ¥','','required')+note('冲减原消费所在月，按原比例调整归属。'),'refund',id);return true
   case 'void':if(confirm('作废这笔流水？关联活动将恢复预留。'))save('void',{id});return true
   case 'limit':open(month+' · '+(id||'总预算'),hidden('category',id)+hidden('month',month)+num('amount','预算 ¥',yuan(budget(data,month,id).limit))+shortcuts([500,1000,3000])+note('留空保存可取消上限。'),'limit');return true
   case 'goal':{
    const g=lookup('goals',id)
    open('储蓄目标',nameField('一起存钱做什么',g?.name)+num('amount','目标 ¥',yuan(g?.cents),'required'),'goal',id);return true
   }
   case 'saveMoney':moneyForm({kind:'储蓄',goal:id,name:lookup('goals',id).name});return true
   case 'fixed':taskForm({kind:'固定账单'});return true
   case 'taskKind':taskKind=+id;break
   case 'template':taskForm({name:examples[taskKind][+id]});return true
   case 'newTask':case 'taskEdit':taskForm(t);return true
   case 'payTask':moneyForm({task:id,due:t.date,name:t.name,cents:t.cents,category:t.name.includes('房租')?'房租':t.kind==='房租水电'?'水电':'其他'});return true
   case 'done':save('done',{id});return true
   case 'stopTask':if(confirm('结束这项重复提醒？'))save('stopTask',{id});return true
   default:return false
  }
  render();return true
 }
 function input(x){
  if(x.id==='ingredient'){query=x.value;$('#matches').innerHTML=results();return}
  if(x.id==='month'&&x.value){month=x.value;render();return}
  if($('#kcalPreview')){
   if(x.name==='energy'){method=x.value;energyPanel()}
   if(x.name.startsWith('unit')){
    const labels=x.closest('.energyRow').querySelectorAll('.grid label')
    labels[0].firstChild.textContent='每 100 '+x.value+' 千焦'
    labels[1].firstChild.textContent='用量 '+x.value
   }
   updateKcal()
  }
  if($('#lunar'))lunarHint()
  if($('#moneyPreview')){
   if(x.name==='kind'&&$('#expenseFields')){$('#expenseFields').hidden=x.value!=='支出';$('#savingFields').hidden=x.value!=='储蓄'}
   previewPayment()
  }
 }
 function submit(op,p){
  if(op==='quickMeal'){quickSave(quickData());return true}
  if(!['task','wish','date','limit','money','refund','goal'].includes(op))return false
  if(op==='wish')p.image=getPhoto()
  if(op==='task')p.rotate=!!p.rotate
  if(op==='money'&&p.kind!=='支出'){delete p.first;delete p.forWhom}
  save(op,p,()=>{
   if(op==='date')go(5,1)
   if(op==='wish'){wishKind=['想吃','店铺','一起做'].indexOf(p.kind);wishFilter=0;render()}
   if(op==='money'){month=p.date.slice(0,7);render()}
  })
  return true
 }
 return {set,click,input,submit,kitchen,planPage,wishPage,ledger,todayCards,paymentFields}
}
