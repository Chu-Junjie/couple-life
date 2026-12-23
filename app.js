import {netCost,costShare,slots,ways,units,today,plus,monday,qty,fmt,factor,notices,reserved,stats,price,estimate,sum} from './core.js?v=home2'
import {book,nutrients} from './food.js?v=home2'
import {makeHome} from './home.js?v=home2'
import {ic} from './art.js'
import {fields} from './life.js'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)],app=$('#app'),modal=$('dialog')
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const api='https://xhxmrnhvnlwunntiwgpq.supabase.co/functions/v1/table-sync'
const base='https://chu-junjie.github.io/couple-life/', key='couple-life/device-v1'
const secret=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('')
const mask=/^[a-f0-9]{64}$/
function takeLink(){
 const h=new URLSearchParams(location.hash.slice(1))
 if(location.hash)history.replaceState(null,'',location.pathname)
 return h
}
let data=null,token='',busy=false,d=today(),tab=0,sub=0,who='',period=0,photo='',filter=0,formRev=null,offline=false,timer,polling=false,epoch=0,setup=false
const me=()=>data.users.find(x=>x.id===data.me),user=id=>data.users.find(x=>x.id===id)
const lookup=(k,id)=>data[k].find(x=>x.id===id)
const cats=['今天','吃饭','库存','统计','我的','计划','心愿','账本']
const paths=[
'M3 10L12 3l9 7v10h-6v-7H9v7H3Z',
'M4 4h12a3 3 0 013 3v14H6a2 2 0 01-2-2ZM4 18q0-2 3-2h12M8 8h7M8 11h4',
'M5 10h14M6 22V2h12v20ZM9 5v2m0 6v3',
'M4 20V10h3v10zm7 0V4h3v16zm7 0v-7h3v7z',
'M12 12a4.5 4.5 0 100-9 4.5 4.5 0 000 9ZM4 21a8 7 0 0116 0Z',
'M12 5v14M5 12h14','M4 10V8h16v13H4zM7 8V6a5 5 0 0110 0v2M12 13v3','M5 12h14m-6-6 6 6-6 6','M4 12a8 8 0 0114-5l2 3m0-6v6h-6M20 14a8 8 0 01-14 4l-2-3m0 6v-6h6',
'M3 6h18M3 11h18M3 16h18M3 21h18M5 3v3M19 3v3',
'M3 11a5 5 0 019-5 5 5 0 019 5q-2 4-9 10-7-6-9-10Z',
'M4 12h16M12 4v16','M5 5l14 14M19 5L5 19']
const icon=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="${paths[i]}"/></svg>`
const btn=(a,t,id='',c='')=>`<button type="button" class="${c}" data-a="${a}" data-id="${e(id)}">${t}</button>`
const add=(a,t,id='')=>btn(a,icon(5)+t,id,'red')
const row=(a,b='')=>`<div class="row"><div class="grow">${a}</div>${b}</div>`
const card=(x,c='')=>`<section class="card ${c}">${x}</section>`
const note=x=>`<p class="note">${x}</p>`
const blank=x=>`<div class="empty">${x}</div>`
const title=(x,y='')=>row(`<h2>${x}</h2>`,y)
const tags=(xs,a,idx)=>`<div class="tags">${xs.map((x,i)=>btn(a,x,i,idx===i?'active':'')).join('')}</div>`
const grid=(...x)=>`<div class="grid">${x.join('')}</div>`
const field=(n,t,v='',type='text',more='')=>`<label>${t}<input name="${n}" type="${type}" value="${e(v)}" ${more}></label>`
const num=(n,t,v='',more='')=>field(n,t,v,'number',`min="0" step="0.001" inputmode="decimal" ${more}`)
const dateF=(n,t,v)=>field(n,t,v,'date','required')
const area=(n,t,v='',hint='')=>`<label>${t}<textarea name="${n}" placeholder="${e(hint)}">${e(v)}</textarea></label>`
const select=(n,t,arr,v)=>`<label>${t}<select name="${n}">${arr.map((r,i)=>{const [val,name]=Array.isArray(r)?r:[i,r];return `<option value="${e(val)}" ${String(v)===String(val)?'selected':''}>${e(name)}</option>`}).join('')}</select></label>`
const byName=xs=>xs.map(x=>[x,x])
const check=(n,t,v=false,id='yes')=>`<label class="check"><input type="checkbox" name="${n}" value="${e(id)}" ${v?'checked':''}>${t}</label>`
function face(a){
 if(!a)return `<span class="avatar none">${icon(4)}</span>`
 if(a.startsWith('data:image/jpeg;base64,'))return `<img class="avatar" alt="" src="${e(a)}">`
 const animal=['cat','dog','bear','bun'].indexOf(a)
 const ears=['M9 25 8 7l17 9m14 0L56 7l-1 18','M14 18Q1 9 3 40Q8 46 16 36M50 18q13-9 11 22-5 6-13-4','M11 24a9 9 0 1114-8M39 16a9 9 0 1114 8','M19 24Q6-4 24 2L29 18M35 18 40 2Q58-4 45 24']
 const color=['#ffc769','#f5e1be','#ba8051','#fff9ee'][animal]
 return `<svg viewBox="0 0 64 64" class="avatar"><g fill="${color}" stroke="#6b452f" stroke-width="2.5" stroke-linejoin="round"><path d="${ears[animal]}"/><ellipse cx="32" cy="36" rx="24" ry="21"/></g><g fill="#533327"><circle cx="22" cy="34" r="2.6"/><circle cx="42" cy="34" r="2.6"/><path d="M28 39q4-3 8 0l-4 4Z"/></g><path d="M25 44q4 4 7-2 3 6 7 2" fill="none" stroke="#743d30" stroke-width="2"/><path d="M14 41h7m22 0h7" stroke-width="4" stroke="#ec9475"/></svg>`
}
const person=id=>`<span class="person">${face(user(id)?.avatar)}${e(user(id)?.name)}${id===data.me?'<small>我</small>':''}</span>`
const people=selected=>`<div class="pick">${data.users.map(u=>check('people',person(u.id),!selected||selected.includes(u.id),u.id)).join('')}</div>`
const stamp=x=>x.time?note(`${e(user(x.by)?.name)} · ${new Date(x.time).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})} 更新`):''
const dt=x=>new Date(x).toLocaleDateString('zh-CN',{timeZone:'UTC',month:'long',day:'numeric',weekday:'short'})
const logo=`<div class="logo"><img width="39" height="39" src="./logo.svg" alt="">两个人的家</div>`
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,4200)}
function open(t,body,op='',id='',submit='保存'){
 formRev=data?.rev
 modal.innerHTML=`<form data-op="${op}" data-id="${e(id)}">${title(t,btn('close',icon(12),'','x'))}${body}<div id="error" role="alert"></div>${op?`<button class="red wide">${submit}</button>`:''}</form>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function error(t){if(modal.open){$('#error').textContent=t;$('#error').scrollIntoView({block:'nearest'})}else toast(t)}
function welcome(msg=''){
 app.innerHTML=`<div class="welcome"><header>${logo}<span class="secure">${icon(6)} 双人私享</span></header><main class="intro"><div class="copy"><div class="kicker"><i></i>日常餐桌 · 约会计划 · 共同账本</div><h1>今天，<br>一起做<span>什么</span>？</h1><p>一起选晚饭，约个周末，记下两个人的小日子。</p><div class="choices">${btn('create','创建房间 '+icon(7),'','red')}${btn('accept','加入房间','','outline')}</div><div class="existing">${btn('login','已有房间？用个人入口登录','','text')}</div>${msg?`<p class="bad">${e(msg)}</p>`:''}</div><img src="./table.svg" class="hero" alt="格纹餐巾上的太阳蛋番茄饭和一双筷子"></main><footer>${btn('help','第一次来，如何进入？','','text')}${btn('privacy','隐私说明','','text')}</footer></div>`
}

const roomPattern=/^[A-HJ-NP-Z2-9]{12}$/
const roomLabel=s=>s.match(/.{1,4}/g).join(' ')
function makeRoom(){
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 return [...crypto.getRandomValues(new Uint8Array(12))].map(n=>alphabet[n%32]).join('')
}
function parseRoom(input){
 const text=String(input||'').trim()
 let code=text
 if(text.includes('#room='))code=text.split('#room=').pop().split(/[&?]/)[0]
 code=code.toUpperCase().replace(/[\s-]/g,'')
 return roomPattern.test(code)?code:''
}
async function roomProof(password,room){
 const enc=new TextEncoder()
 const material=await crypto.subtle.importKey('raw',enc.encode(password.normalize('NFC')),'PBKDF2',false,['deriveBits'])
 const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:enc.encode('couple-life/room/v1/'+room)},material,256)
 return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('')
}
function roomForm(op,code=''){
 const join=op==='joinRoom',renew=op==='renewRoom'
 const desc=join?'输入对方设置的房间密码，即可一起安排三餐。':renew?'生成新房间号和密码，原邀请立即失效。已保存的房间记录不变。':'设置一个只用于邀请的密码。创建后，发房间号或邀请链接给另一半。'
 open(join?'加入房间':renew?'重设邀请':'创建房间',
 note(desc)+(join?field('room','房间号或邀请链接',code?roomLabel(code):'','text','required placeholder="粘贴链接或填写 12 位房间号" spellcheck="false" autocomplete="off"'):'')+
 (!renew?field('name','你的昵称（选填）','','text','maxlength="18" placeholder="稍后可以点右上角头像设置"'):'')+
 field('pass',join?'房间密码':'设置房间密码','','password','required minlength="6" maxlength="64" placeholder="6 至 64 个字符" autocomplete="off"')+
 btn('reveal','显示密码','','text')+
 note(join?'请使用自己的浏览器。每个房间限两人，邀请 24 小时内有效。':'请勿复用账号密码。邀请 24 小时内有效，只能使用一次。密码不会出现在邀请链接中。')+
 (!renew?note('本浏览器会记住你的身份。进入后请点右上角头像保存个人入口，以便更换设备。'):''),
 op,'',join?'加入房间':renew?'生成新邀请':'创建并邀请')
}
function availableInvite(){return data.room&&data.users.length===1&&Date.parse(data.until)>Date.now()}
function shareRoom(fresh=false){
 if(!availableInvite())return roomForm('renewRoom')
 const url=base+'#room='+data.room
 open(fresh?'房间已创建':'邀请另一半',
 note('把链接或房间号发给另一半，再单独告诉对方房间密码。')+
 '<div class="roomcard"><small>房间号</small><strong id="roomNumber">'+roomLabel(data.room)+'</strong>'+btn('copyNumber','复制房间号','','text')+'</div>'+
 '<textarea id="link" aria-label="邀请链接" readonly>'+e(url)+'</textarea>'+
 btn('copy','复制邀请链接','','red wide')+
 (navigator.share?btn('share','分享邀请','','wide'):'')+
 note('仅可加入一人，有效至 '+e(new Date(data.until).toLocaleString('zh-CN'))+'。对方加入后邀请失效。')+
 btn('renew','忘记密码？重设邀请','','text')+
 btn('close','进入我的家','','wide'))
}
async function submitRoom(op,p){
 if(busy)return
 const join=op==='joinRoom',renew=op==='renewRoom'
 let room=join?parseRoom(p.room):makeRoom()
 if(!room)return error('请填写 12 位房间号，或粘贴完整的邀请链接。')
 if(p.pass.length<6||p.pass.length>64||p.pass!==p.pass.trim())return error('请填写 6 至 64 个字符，首尾不要加空格。')
 let device=token
 const pending=key+'/pending-room'
 if(!renew){
  try{
   if(localStorage.getItem(key))return error('当前已有身份，请先保存私人入口并退出。')
   localStorage.setItem(key+'/write-check','1')
   localStorage.removeItem(key+'/write-check')
   const prev=JSON.parse(sessionStorage.getItem(pending)||'null')
   if(prev?.op===op&&(!join||room===prev.room)&&mask.test(prev.device)&&roomPattern.test(prev.room)){
    device=prev.device;room=prev.room
   }else device=secret()
   sessionStorage.setItem(pending,JSON.stringify({op,room,device}))
  }catch{return error('请允许浏览器保存本地数据后再试。')}
 }
 busy=true;epoch++;document.body.classList.add('wait')
 const f=$('form'),button=f.querySelector('button:not([type])'),label=button.textContent
 button.textContent=join?'正在加入…':'正在创建…'
 try{
  const proof=await roomProof(p.pass,room)
  const body={op,token:device,rev:formRev,id:crypto.randomUUID(),p:{room,proof,name:p.name?.trim()||''}}
  let x
  try{x=await request(body)}catch(err){if(err.status)throw err;x=await request(body)}
  if(!renew){
   localStorage.setItem(key,device)
   token=device;sessionStorage.removeItem(pending)
  }
  f.reset();modal.close();modal.innerHTML=''
  if(!join)setup=true
  receive(x)
  if(join)toast('已加入房间')
  else shareRoom(!renew)
 }catch(err){
  if(!renew&&err.status&&err.status<500)sessionStorage.removeItem(pending)
  if(renew&&err.status===409){busy=false;failure(err);return}
  error(err.status?err.message:'网络或浏览器存储暂时不可用，请在本页重试。')
 }finally{busy=false;document.body.classList.remove('wait');button.textContent=label}
}

function credentials(join,code=''){
 open(join?'接受邀请':'个人入口登录',note(join?'请粘贴另一半发送的邀请链接或邀请码。仅限一人使用，24 小时内有效。':'粘贴自己的私人链接或 64 位入口码。首次使用请回到首页创建房间。')+field('code',join?'邀请码或链接':'私人入口码或链接',code,'password','required autocomplete="off"')+note('仅在个人设备上登录。本浏览器将记住你的身份。')+btn('privacy','查看隐私说明','','text'),join?'join':'auth','',join?'加入餐桌':'进入餐桌')
}
async function request(body){
 const res=await fetch(api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(18000)})
 const json=await res.json()
 if(!res.ok)throw Object.assign(Error(json.error||'服务暂时不可用'),{status:res.status})
 return json
}
function exit(msg){
 epoch++;data=null;token='';who='';photo='';tab=sub=0;setup=false
 try{localStorage.removeItem(key)}catch{}
 modal.close();modal.innerHTML='';welcome(msg)
}
function receive(x){
 if(x.closed){exit('双方已确认解绑，原家庭已停止访问。');return}
 if(!x.same){data={...fields(),...x};who=who||data.me}
 if(offline||!x.same){offline=false;render()}
 if(!me().setup&&!setup){setup=true;profile()}
}
function failure(err){
 if(err.status===403){exit(err.message);return}
 if(err.status===409){error(err.message);refresh(true);return}
 if(!err.status||err.status>=500){offline=true;if(data)render()}
 error(err.status?err.message:'网络暂不可用，请重试。若刚才正在保存，请先刷新核对结果。')
}
async function login(code,join=false){
 if(busy)return
 if(!mask.test(code)){error('请粘贴完整的链接或 64 位代码');return}
 busy=true;document.body.classList.add('wait')
 try{
   let t=join?(sessionStorage.getItem(key+'/pending')||secret()):code
   if(join)sessionStorage.setItem(key+'/pending',t)
   const x=await request({token:t,op:join?'join':'read',p:join?{code}:{},id:crypto.randomUUID()})
   localStorage.setItem(key,t);token=t;sessionStorage.removeItem(key+'/pending')
   modal.close();receive(x)
 }catch(err){
   if(!join&&err.status===403&&localStorage.getItem(key)===code)localStorage.removeItem(key)
   if(!modal.open)welcome(err.status?err.message:'连接失败，请检查网络并重新打开入口。')
   else error(err.status?err.message:'连接或保存身份失败，请检查网络与浏览器存储权限。')
 }
 finally{busy=false;document.body.classList.remove('wait')}
}
function conflictView(x){
 const f=$('dialog form'),id=f.dataset.id
 if(!f.dataset.op||['profile','health','auth','join','renewRoom'].includes(f.dataset.op)){
   if(!f.dataset.op){modal.close();toast('房间有更新，已重新载入')}
   else error('资料已更新，请核对后重开编辑。')
   return
 }
 const change=['dates','meals','wishes','money','buys','tasks','stock','list','recipes','limits','goals'].flatMap(k=>(x[k]||[]).filter(y=>id?y.id===id:y.time&&data[k]?.find(z=>z.id===y.id)?.time!==y.time))[0]
 const text=change?[change.name||change.category,change.date,change.state,change.cents!=null?price(change.cents):'',change.kcal!=null?change.kcal+' kcal':''].filter(Boolean).map(e).join(' · '):''
 $('#error').innerHTML='另一端已更新。草稿已保留，请先核对最新记录。'+note(text||'当前记录可能已变更。')+btn('review','已核对，继续编辑')
}
async function refresh(force=false){
 if(!token||!data||busy||polling||document.hidden)return
 polling=true
 const ticket=epoch
 try{
   const x=await request({token,op:'read',rev:force?undefined:data.rev})
   if(ticket===epoch&&!busy){
     if(modal.open&&!x.same&&x.rev!==data.rev)conflictView(x)
     receive(x)
   }
 }catch(err){if(ticket===epoch)failure(err)}finally{polling=false}
}
async function save(op,p={},cb){
 if(busy||!data)return
 const body={op,p,token,rev:modal.open?formRev:data.rev,id:crypto.randomUUID()}
 busy=true;epoch++;document.body.classList.add('wait')
 try{
  let x
  try{x=await request(body)}catch(err){if(err.status)throw err;x=await request(body)}
  modal.close();modal.innerHTML='';photo=''
  receive(x);if(data){toast('已同步');cb?.()}
 }catch(err){busy=false;failure(err)}
 finally{busy=false;document.body.classList.remove('wait')}
}


const datebar=()=>`<div class="dates">${btn('day','‹',-1)}<input aria-label="日期" type="date" id="day" value="${d}">${btn('day','›',1)}${btn('today','今天')}${btn('tomorrow','明天')}</div>`
const when=m=>m.date+' · '+slots[m.slot]
const deck=(a,b)=>`<div class="deck"><div>${a}</div><div>${b}</div></div>`
function mealRow(m,small){
 let status=m.adjust?'待调整':m.eaten?'已吃':m.cooked?'已做好':'待确认'
 let x=`<div class="item"><div class="row"><div class="grow"><b>${e(m.name)}</b> <small>${ways[m.way]} · ${status}</small></div>${btn('detail','查看',m.id,'text')}</div><div class="people">${m.people.map(person).join('')}</div>`
 if(!small)x+=note([m.prep&&'提前制作 '+m.prep,m.vendor&&e(m.vendor),m.kcal!=null?m.kcal+' kcal · '+(m.method||'带饭'):'热量未知',m.cents!=null&&price(netCost(m))].filter(Boolean).join('　'))+stamp(m)
 return x+'</div>'
}
function mealCards(day,small=false){
 return slots.map((t,i)=>{
  const a=data.meals.filter(x=>x.date===day&&x.slot===i),plan=data.plans.find(x=>x.date===day&&x.slot===i&&!x.final)
  return card(title(`<span class="sun s${i}"></span>${t}`,btn(small?'cookSlot':'meal',icon(5)+'加菜',i,'light'))+(a.map(m=>mealRow(m,small)).join('')||blank('还没安排'+t))+(plan?btn('votes','协商中 · 查看候选',plan.id,'wide'):'')+
   (!small?`<div class="actions">${btn('propose','发起或加入协商',i,'text')}${a.some(x=>!x.eaten)?btn('assign','整餐分配',i,'text'):''}</div>`:''))
 }).join('')
}
function dashboard(){
 const t=today(),todo=data.list.filter(x=>!x.bought),rem=[...notices(data.stock),...data.checks.map(x=>x.name+' · '+x.diff)]
 const boxes=data.meals.filter(m=>!m.eaten&&(m.source||m.prep)).sort((a,b)=>a.date.localeCompare(b.date))
 const people=data.users.map(u=>{
  const z=stats(data,u.id,t,t)
  return `<div class="daily">${person(u.id)}<p><strong>${z.total??'—'}</strong> / ${u.goal??'未设目标'} kcal</p><progress max="${u.goal||1}" value="${u.goal?z.total||0:0}"></progress>${note(z.known<z.mine.length?'含未知热量':z.mine.length?'今日已记录':'暂无实际饮食')}</div>`
 }).join('')
 return `<section class="banner"><div><div class="kicker">${dt(t)}</div><h1>今天的两人生活</h1>${btn('nav','一起选菜 '+icon(7),1,'red')}</div><img alt="" src="./table.svg"></section>`+
 deck(house.todayCards(),mealCards(t,true)+card(title('今日热量',btn('nav','统计',3,'text'))+`<div class="grid">${people}${data.users.length<2?btn('invite','＋ 邀请另一半','','dashed'):''}</div>`)+
 card(title('采购与库存',btn('nav','去查看',2,'text'))+btn('shopping','待采购 '+todo.length+' 项','','light')+(rem.map(x=>note(e(x))).join('')||note('暂无库存提醒')))+
 card(title('带饭提醒',btn('boxes','全部','','text'))+(boxes.slice(0,4).map(x=>btn('detail',e(x.name)+' · '+when(x)+(x.adjust?' · 待调整':''),x.id,'wide')).join('')||blank('还没有带饭安排'))))
}
const dishes=()=>[...data.recipes,...book]
function library(){
 const recent=[...new Set(data.meals.filter(m=>m.eaten).sort((a,b)=>b.date.localeCompare(a.date)).map(m=>m.name))]
 const items=filter===2?recent.map((name,i)=>dishes().find(x=>x.name===name)||{id:'recent-'+data.meals.find(x=>x.eaten&&x.name===name).id,name}):dishes().filter(r=>!filter||data.favorites.includes(r.id))
 return card(title('菜品库',add('recipe','新建菜品'))+tags(['全部','我收藏的','最近吃过'],'filter',filter)+
 '<input id="search" type="search" placeholder="搜索菜名或食材" aria-label="搜索菜品">'+
 note('每份为参考配方，选择后可按实际用量修改。')+btn('sources','查看食材热量依据','','text')+
 `<div class="recipes">${items.map(x=>`<div class="recipe" data-search="${e(x.name+x.partsText)}">${x.image?`<img alt="" src="${e(x.image)}">`:''}<b>${e(x.name)}</b>${note((x.kcal==null?'未知':x.kcal+' kcal')+' · '+(x.yieldN||1)+' 份')}<div class="actions">${btn('use','加入菜单',x.id,'light')}${!x.id.startsWith('recent-')?btn('star',data.favorites.includes(x.id)?'★ 已收藏':'☆ 收藏',x.id,'text'):''}${btn('recipeView','详情',x.id,'text')}</div></div>`).join('')||blank('这里还没有菜品')}</div>`)
}
function menu(){
 let x='<div class="tags">'+[5,0,1,2,3,4].map(i=>btn('sub',['日菜单','周计划','月历','菜品库','带饭','选菜'][i],i,i===sub?'active':'')).join('')+'</div>'
 if(sub===5)return x+house.kitchen()
 if(sub===3)return x+library()
 if(sub===4)return x+boxes()
 x+=datebar()
 if(sub===0)return x+mealCards(d)+card(title('提前制作')+(data.meals.filter(m=>m.prep===d).map(m=>mealRow(m,false)).join('')||blank('今天没有需要提前制作的餐食')))
 const start=sub===1?monday(d):monday(d.slice(0,8)+'01')
 return x+card(`<div class="calendar c${sub}">${Array.from({length:sub===1?7:42},(_,i)=>{
  const a=plus(start,i),rows=data.meals.filter(m=>m.date===a)
  return btn('date',`<b>${sub===1?dt(a):Number(a.slice(-2))}</b>${sub===1?slots.map((t,j)=>note(t+'　'+(rows.filter(m=>m.slot===j).map(m=>e(m.name)).join('、')||'—'))).join(''):note(rows.length?rows.length+' 道':'·')}`,a,a===d?'active':sub===2&&d.slice(5,7)!==a.slice(5,7)?'dim':'')
 }).join('')}</div>`+note('每周从周一开始，点日期安排三餐。'))
}
function boxes(){
 const left=data.meals.filter(m=>m.cooked&&m.left>0)
 return card(title('剩菜与预留')+(left.map(m=>{
  const r=reserved(data.meals,m)
  return row(e(m.name)+note(`${m.date} · 剩余 ${Math.max(0,m.left-r.used)} 份，预留 ${r.held} 份，可用 ${r.free} 份`),r.free?btn('pack','安排带饭',m.id):'')
 }).join('')||blank('做饭时填写剩余份数，做好后在这里安排带饭。')))+card(title('带饭计划')+note('也可以给未来菜单设置提前制作日期，或在做饭前选择「多做带饭」。')+(data.meals.filter(m=>m.source||m.prep).map(m=>mealRow(m,false)).join('')||blank('暂无安排')))
}
function inventory(){
 let x=tags(['食材','待核对','采购清单','采购支出','剩菜'],'sub',sub)
 if(sub===4)return x+boxes()
 if(sub===1)return x+card(title('待核对')+note('请核实实际库存并在食材页修正，或手动加入采购。')+(data.checks.map(r=>row(e(r.name)+note(e(r.diff)),btn('listCheck','采购',r.id)+btn('check','已核实',r.id,'light'))).join('')||blank('没有待核对的食材')))
 if(sub===2)return x+card(title('采购清单',add('list','手动添加'))+btn('generate','按菜单生成清单','','wide')+note('勾选只标记购买状态，实物入库请单独更新库存。')+'<div class="stocktiles">'+(data.list.map(x=>row(btn('buy',(x.bought?'☑ 已购 ':'□ ')+e(x.name),x.id,x.bought?'dim':'light')+note(e(x.note))+stamp(x),btn('list','修改',x.id,'text'))).join('')||blank('还没有采购项'))+'</div>')
 if(sub===3)return x+card(title('采购支出',add('bill','记一笔'))+(data.buys.map(x=>row(`<b>${x.date}　${price(netCost(x))}</b>`+note(e(x.detail))+stamp(x),btn('bill','修改',x.id,'text'))).join('')||blank('还没有采购记录')))
 const a=notices(data.stock)
 return x+(a.length?card(title('库存提醒')+a.map(n=>note(e(n))).join(''),'warn'):'')+card(title('家庭库存',add('stock','添加食材'))+btn('sub','待核对 '+data.checks.length+' 项',1,'light')+btn('shopping','采购清单','','text')+'<div class="stocktiles">'+(data.stock.map(r=>`<div class="item">${row(`<b>${e(r.name)}</b>　${r.q==null?'数量未知':qty(r.q,r.u)} · ${r.state}`+note(r.exp?'到期 '+r.exp:'')+stamp(r),btn('stock','更新',r.id))}</div>`).join('')||blank('从一袋大米、一盒鸡蛋开始。'))+'</div>')
}
function report(){
 const a=period===0?d:period===1?monday(d):d.slice(0,8)+'01',b=period===0?a:period===1?plus(a,6):plus(plus(a,32).slice(0,8)+'01',-1)
 const z=stats(data,who,a,b),v=user(who)
 const metric=(t,val)=>`<div class="metric">${t}<strong>${val}</strong></div>`
 return datebar()+tags(['按日','按周','按月'],'period',period)+`<div class="pick">${data.users.map(u=>btn('who',person(u.id),u.id,u.id===who?'selected':'')).join('')}</div>`+note(a+' 至 '+b+' · 北京时间')+
 deck(card(title('个人热量')+grid(metric('已知合计 · kcal',z.total??'—'),metric('完整日平均',z.avg==null?'暂无数据':fmt(z.avg)))+note('仅统计已确认饮食。三餐热量都已知的完整日有 '+z.complete+' 天，所选范围内未知热量 '+(z.mine.length-z.known)+' 项。')+note('每日目标 '+(v.goal??'未设')+' kcal'+(v.goal&&z.avg!=null?' · 平均差值 '+fmt(z.avg-v.goal):v.goal&&period===0&&z.total!=null?' · 已知进度 '+Math.round(z.total/v.goal*100)+'%':''))+slots.map((x,i)=>row(x,(z.byMeal[i]??'—')+' kcal')).join(''))+
 card(title('就餐方式')+ways.map((w,i)=>row(w,`${z.methods[i]} 次 · ${z.den?Math.round(z.methods[i]/z.den*100)+'%':'—'}`)).join('')+note('同人同日同餐每种方式计一次，混合餐按方式分别计数。合计 '+z.den+' 次。'))+
 card(title('常吃菜品')+(z.foods.map(([n,k])=>row(e(n),k+' 次')).join('')||blank('暂无饮食记录'))),
 card(title('外部就餐 · 人民币')+grid(metric('个人消费',price(z.spent)),metric('本人付款',price(z.paid)))+row('家庭合计',price(z.cost))+note('缺金额 '+z.missing+' 项。消费与付款分开统计。')+z.ext.map(m=>btn('detail',m.date+' '+e(m.name)+' · '+price(netCost(m)),m.id,'wide')).join(''))+
 card(title('家庭采购',price(z.grocery))+z.buys.map(q=>btn('bill',q.date+' · '+price(netCost(q)),q.id,'wide')).join(''))+
 card(title('饮食历史')+(z.mine.map(m=>btn('detail',when(m)+' · '+e(m.name)+' '+(m.shares[who]??'—')+' kcal',m.id,'wide')).join('')||blank('暂无实际饮食'))))
}
function account(){
 const others=data.users.filter(u=>u.id!==data.me)
 return deck(card(title('我的资料')+row(person(data.me),btn('profile','昵称与头像'))+btn('health','热量目标与身体资料','','wide')+note('身体资料默认只有自己可见。'))+
 card(title('双人房间')+(others.map(u=>row(person(u.id),data.health[u.id]?btn('viewBody','查看共享资料',u.id):'身体资料未共享')).join('')||btn('invite',availableInvite()?'查看邀请':'邀请另一半','','red'))+
 (data.room?note('房间号　'+roomLabel(data.room)):'')+(data.until?note('邀请有效至 '+e(new Date(data.until).toLocaleString()))+btn('revoke','撤销邀请'):'')+
 (others.length?btn('unlink',data.unlink===data.me?'撤回解绑申请':data.unlink?'另一方已申请解绑 · 去确认':'申请解绑','','wide'):'')),
 card(title('设备与隐私')+btn('backup','保存我的私人入口','','wide')+btn('export','导出可见记录','','wide')+btn('privacy','隐私说明','','wide')+btn('logout','退出此设备','','wide')+note('更换设备或清除浏览器数据前，请先保存私人入口。')))
}
const house=makeHome({e,btn,add,card,row,note,title,grid,deck,tags,field,num,area,dateF,select,byName,check,person,face,stamp,blank,dt,people,open,go,save,toast,error,render,user,lookup,dishes,mealRow,datebar,fileField,getPhoto:()=>photo,setPhoto:v=>photo=v,setDay:v=>{d=v;house.set(data,d,sub)},mealForm})
function wrapKitchen(){return '<div class="actions">'+btn('nav','库存',2,'text')+btn('nav','统计',3,'text')+'</div>'}
function render(){
 if(!data)return
 house.set(data,d,sub)
 app.innerHTML=`<div class="frame"><header>${logo}<div class="actions">${btn('sync',icon(8)+(offline?'重试同步':'刷新'),'','text')}${btn('nav',data.users.map(u=>face(u.avatar)).join('')+'<span class="sr">我的房间</span>',4,'headpic')}</div></header>
 <main>${offline?card('连接中断，当前记录可能已过时。请刷新后操作。','warn'):''}${tab&&tab<5?row('<h1>'+cats[tab]+'</h1>',tab===1?wrapKitchen():tab===4?btn('nav','家庭库存',2,'text'):btn('nav','回到吃饭',1,'text')):''}${[dashboard,menu,inventory,report,account,house.planPage,house.wishPage,house.ledger][tab]()}</main>
 <nav>${[0,1,5,6,7].map((i,j)=>btn('nav',ic(['home','food','date','heart','wallet'][j])+cats[i],i,(tab===i||i===1&&[2,3].includes(tab))?'on':'')).join('')}</nav></div>`
}


function profile(){
 photo=me().avatar
 open('昵称与头像',field('name','怎么称呼你',me().setup?me().name:'','text','required maxlength="18"')+
 `<div id="preview">${face(photo)}</div><div class="pick">${['cat','dog','bear','bun'].map(a=>btn('face',face(a),a,'animal')).join('')}</div>`+
 fileField('选照片或已保存的微信头像')+note('可以跳过头像，之后随时修改。头像仅用于辨认成员。')+(!me().setup?btn('close','稍后再说','','text'):''),'profile')
}
function fileField(t){return `<label>${t}<input type="file" id="file" accept="image/png,image/jpeg,image/webp"></label>`}
async function crop(f){
 if(!f||!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5*1024*1024)throw Error('请选择小于 5 MB 的 JPG、PNG 或 WebP 图片')
 const b=await createImageBitmap(f)
 if(b.width*b.height>24000000){b.close();throw Error('照片尺寸较大，请裁剪后再试')}
 const c=document.createElement('canvas');c.width=c.height=160
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,160,160)
 const side=Math.min(b.width,b.height);ctx.drawImage(b,(b.width-side)/2,(b.height-side)/2,side,side,0,0,160,160);b.close()
 return c.toDataURL('image/jpeg',.76)
}
function health(){
 const x=data.health[data.me]||{}
 open('热量目标与身体资料',num('goal','每日目标 · kcal（选填）',me().goal)+note('可直接填目标。下列资料均选填，仅在点击估算时计算。')+
 grid(num('age','周岁',x.age),select('sex','生理性别',byName(['','男','女']),x.sex),num('height','身高 cm',x.height),num('weight','体重 kg',x.weight))+
 select('factor','日常活动量',[['','未选择'],['1.55','轻 · 1.55'],['1.85','中 · 1.85'],['2.2','高 · 2.20']],x.factor)+btn('estimate','按以上资料估算目标','','wide')+
 note('限 19 至 78 岁一般成人。Mifflin–St Jeor 静息估算为 10×体重＋6.25×身高－5×年龄，加 5（男）或减 161（女），再乘所选活动系数。仅供参考，不适用于孕哺期或特殊健康情况，不构成医疗建议。')+
 check('shared','让另一半查看身体资料',x.shared)+note('热量目标和日常饮食在家庭内可见，身体资料需单独勾选。'),'health')
}
const recipeById=id=>id.startsWith('recent-')?lookup('meals',id.slice(7)):dishes().find(x=>x.id===id)
const partField=v=>area('parts','食材和用量 · 每行一种',v,'大米 150g\n鸡蛋 2个\n生抽')+note('克重资料完整且在食材表内，可自动估算。缺少数量只写名称。')
function recipeForm(id){
 const x=id?recipeById(id):{}
 photo=x.image||''
 open(id?'编辑菜品':'新建菜品',field('name','菜名',x.name,'text','required')+partField(x.partsText)+grid(num('yieldN','菜谱份数',x.yieldN||1),num('kcal','整道热量 kcal',x.kcal))+area('steps','做法',x.steps)+fileField('菜品图片')+`<div id="preview">${photo?face(photo):''}</div>`,'recipe',id)
}
function mealForm(slot,x={},op='meal',rid=''){
 let from=!!x.id
 const w=x.way||0
 const opts=dishes().map(t=>[t.id,t.name])
 const a=x.people?.[0]
 const body=grid(dateF('date','用餐日期',x.date||d),select('slot','餐次',slots,slot))+
 select('way','就餐方式',ways.slice(0,4),w)+
 select('dish','从菜品库带入',[['','自行填写或选一道菜'],...opts],rid)+
 field('name','菜名或购买内容',x.name)+people(x.people)+
 grid(num('portions','总份数',x.portions||x.yieldN||1),num('kcal','总热量 kcal（选填）',x.kcal))+
 `<div id="home" ${w?'hidden':''}>${partField(x.partsText)}${grid(num('left','剩余份数',x.left||0),dateF('prep','提前制作日（选填）',x.prep).replace('required',''))}${note('用量与热量均按本次总份数填写。剩余份数不计入此次摄入。')}</div>
 <div id="out" ${w?'':'hidden'}>${field('vendor','商家（选填）',x.vendor)}${grid(num('amount','总金额 ¥',x.cents!=null?x.cents/100:''),select('payer','实际付款人',data.users.map(u=>[u.id,u.name]),x.payer||data.me))}${num('custom','第一位食用人消费 ¥（留空均分）',x.costs?.[a]!=null?x.costs[a]/100:'')}</div>`+
 `<details><summary>两人热量分配 · 默认平分</summary>${select('split','分配方式',byName(['平均','比例','重量','份数','手动热量']),x.split)}${grid(num('splitA',e(data.users[0].name),x.splitA),num('splitB',e(data.users[1]?.name||'另一人'),x.splitB))}${note('比例、重量、份数按两个数的占比分配。手动输入两人的实际 kcal 时，合计需与食用热量一致。')}</details>`+
 (x.actual?check('clearActual','把热量改为整道总量，按剩余份数折算')+note('原值为实际摄入。更改热量数字将按整道总量计算。'):'')+
 (x.cooked?note('保存将按原扣减量回滚并重算，未完成的关联带饭需重新调整。'):'')
 open(op==='propose'?'提出候选菜':from?'修改记录':'安排一道菜',body,op,x.id,op==='propose'?'加入协商':'保存')
}
function detail(id){
 const m=lookup('meals',id)
 const p=m.people.map(x=>row(person(x),`${m.shares[x]??'—'} kcal${m.cents!=null?' · '+price(costShare(m,x)):''}`)).join('')
 open(when(m),mealRow(m,false)+p+(m.cents!=null?note('付款人 '+e(user(m.payer).name)):'')+
 (m.energyRows?note(m.energyRows.map(y=>e(y.name)+' '+y.kj+' kJ / 100 '+y.unit+' × '+y.q+' '+y.unit).join('\n')):'')+(m.actual?note('按实际摄入记录，未再扣剩余份数'):'')+(m.partsText?note(e(m.partsText)):'')+(m.adjust?note('原菜已变动，请取消该预留后按现有份数重新安排。'):'')+
 (m.way===0?note(`共 ${m.portions} 份 · 剩余 ${m.left} 份 · ${m.cooked?'已做好':'未确认做饭'}`):'')+
 `<div class="actions">${!m.eaten&&!m.adjust?btn('eat','确认吃过',id,'red'):''}${m.way===0&&!m.cooked?btn('cook','做好了',id,'light'):''}${m.cooked?btn('uncook','撤销做饭',id):''}${!m.actual&&!m.way&&!m.cooked&&!m.eaten?btn('pack','多做带饭',id):''}${m.cooked&&m.left?btn('pack','安排带饭',id):''}${!m.source?btn('edit','修改',id):''}${btn('cancel','取消记录',id,'danger')}</div>`)
}
function linkBox(code,join){
 const url=base+(join?'#join=':'#open=')+code
 open(join?'邀请另一半':'仅你本人使用',note(join?'只发给要加入的另一半，有效期 24 小时，使用一次后失效。新邀请会使旧邀请失效。':'持有这条链接的人可以作为你访问餐桌。请私下保存，切勿发给另一半。')+
 `<textarea id="link" readonly>${url}</textarea>`+btn('copy','复制链接','','red wide')+(join&&navigator.share?btn('share','系统分享','','wide'):''))
}
function go(i,j=+i===1?5:0){modal.close();tab=+i;sub=j;d=today();render();window.scrollTo(0,0);refresh()}
function click(a,id){
 if(a==='review'){formRev=data.rev;$('#error').innerHTML='';return}
 if(data&&house.click(a,id))return
 switch(a){
 case 'login':return credentials(false)
 case 'create':return roomForm('createRoom')
 case 'accept':return roomForm('joinRoom')
 case 'renew':return roomForm('renewRoom')
 case 'reveal':{
   const input=$('[name=pass]');input.type=input.type==='password'?'text':'password'
   $('[data-a=reveal]').textContent=input.type==='password'?'显示密码':'隐藏密码';return
 }
 case 'copyNumber':return navigator.clipboard.writeText(data.room).then(()=>{$('[data-a=copyNumber]').textContent='✓ 房间号已复制'}).catch(()=>error('请长按房间号复制'))
 case 'help':return open('第一次来',note('一人创建房间并设置房间密码。把邀请链接或房间号发给另一人，密码请另行告知。')+note('另一人选择「加入房间」，输入房间号与密码。每人使用自己的浏览器。换设备前请点右上角头像保存个人入口。')+btn('create','创建房间','','red wide')+btn('accept','加入房间','','wide'))
 case 'privacy':return open('隐私说明',note('公开网页由 GitHub Pages 提供。设备入口码保存在此浏览器，房间密码只用于一次性加入，不会写入链接。持有私人入口的人可以作为你访问餐桌。请仅使用可信设备，不要分享私人入口。')+note('使用时，昵称、缩略图、饮食、库存、心愿、日程、家务及收支经 HTTPS 发送至新加坡的 Supabase 并由两人共享。个人身体资料选填，默认不向对方公开。网络服务商可能留存必要访问日志。')+note('解绑需双方确认，之后停止访问并保留记录。可点右上角头像导出可见数据或退出设备。网页版只显示站内提醒。继续表示了解上述使用方式。'))
 case 'close':return modal.close()
 case 'nav':return go(id)
 case 'sync':return refresh(true)
 case 'sub':sub=+id;break
 case 'day':d=plus(d,+id);break
 case 'today':d=today();break
 case 'tomorrow':d=plus(today(),1);break
 case 'date':d=id;sub=0;break
 case 'filter':filter=+id;break
 case 'period':period=+id;break
 case 'who':who=id;break
 case 'boxes':return go(1,4)
 case 'shopping':return go(2,2)
 case 'profile':return profile()
 case 'face':photo=id;$('#preview').innerHTML=face(id);$('#file').value='';return
 case 'health':return health()
 case 'viewBody':{const x=data.health[id];return open('对方共享的资料',note([x.age?x.age+' 岁':'',x.sex,x.weight?x.weight+' kg':'',x.height?x.height+' cm':'',x.factor?'活动系数 '+x.factor:''].filter(Boolean).join(' · ')||'尚未填写'))}
 case 'estimate':{const n=estimate(Object.fromEntries(new FormData($('form'))));if(!n)return error('请补全资料并检查适用年龄和范围');$('[name=goal]').value=n;$('#error').textContent='已填入估算值 '+n+' kcal，保存前可以修改。';return}
 case 'invite':return shareRoom()
 case 'backup':return linkBox(token,false)
 case 'copy':$('#link').select();return navigator.clipboard.writeText($('#link').value).then(()=>{$('[data-a="copy"]').textContent='✓ 已复制'}).catch(()=>error('请长按选中的链接复制'))
 case 'share':return navigator.share({title:'一起安排三餐',url:$('#link').value}).catch(()=>{})
 case 'logout':if(confirm('请先保存私人入口。确定退出这台设备？'))exit('已退出');return
 case 'export':{
   const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   const a=document.createElement('a');a.href=url;a.download='日常餐桌-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);return
 }
 case 'revoke':return save('revoke')
 case 'unlink':if(confirm(data.unlink===data.me?'撤回申请？':data.unlink?'确认后双方都会失去原家庭访问权，历史保留。确定解绑？':'发出解绑申请？需另一方确认才生效。'))return save('unlink',{cancel:data.unlink===data.me});return
 case 'stockName':$('[name=name]').value=id;$('[name=u]').value=id==='鸡蛋'?'个':'g';return
 case 'stock':{
   const x=lookup('stock',id)||{}
   return open(id?'更新库存':'添加食材',field('name','食材名称',x.name,'text','required')+
     (!id?'<div class="actions">'+['鸡蛋','番茄','大米','鸡胸肉'].map(n=>btn('stockName',n,n)).join('')+'</div>':'')+
     grid(num('q','当前总量（可留空）',x.q==null?'':x.q/1000/factor(x.u)),select('u','单位',byName(units),x.u))+
     select('state','状态',byName(['有货','快用完','缺货']),x.state)+dateF('exp','到期日期（选填）',x.exp).replace('required','')+note('数量留空时只记状态。到期前 3 天开始提醒。'),'stock',id)
 }
 case 'check':case 'eat':case 'star':return save(a,{id})
 case 'buy':return save('buy',{id,done:!lookup('list',id).bought})
 case 'listCheck':case 'list':{
   const x=lookup(a==='list'?'list':'checks',id)||{}
   return open('采购项目',field('name','名称',x.name,'text','required')+field('note','数量或说明',x.note||x.diff),'list',a==='list'?id:'')
 }
 case 'generate':return open('按菜单生成清单',grid(dateF('start','开始日期',d),dateF('end','结束日期',plus(d,6)))+note('按制作日计算未完成的菜品。手动调整和已购记录保留。'),'generate','','生成清单')
 case 'bill':{
   const x=lookup('buys',id)||{}
   return open('采购支出',dateF('date','采购日',x.date||today())+num('amount','整笔总额 ¥',x.cents!=null?x.cents/100:'')+area('detail','明细（选填，每行名称和金额）',x.detail,'鸡蛋 15.50\n大米 65')+check('accept','明细合计不符时，以总额为准')+house.paymentFields(x),'bill',id)
 }
 case 'sources':return open('食材参考热量',note('水煮鸡蛋参考哈佛大学餐饮标签，大号一枚约 78 kcal。包装千焦乘实际用量，除以 100 再除以 4.184。')+note('USDA FoodData Central · SR Legacy。下列为每 100 克参考千卡与 FDC 编号，米饭按熟重，其余依原条目。菜品配方为自编估算。')+Object.entries(nutrients).map(([n,[k,f]])=>row(n+'　'+k+' kcal',`<a target="_blank" rel="noreferrer" href="https://fdc.nal.usda.gov/food-details/${f}/nutrients">${f}</a>`)).join(''))
 case 'recipe':return recipeForm(id)
 case 'recipeView':{
   const x=recipeById(id)
   return open(e(x.name),note(e(x.partsText)||'未记录食材')+note(e(x.steps))+note((x.method||'历史记录')+' · '+(x.kcal??'—')+' kcal')+btn('use','加入菜单',id,'red')+(lookup('recipes',id)?btn('recipe','编辑',id):''))
 }
 case 'use':{
   let x=recipeById(id)
   return mealForm(1,{name:x.name,partsText:x.partsText,kcal:x.kcal,yieldN:x.yieldN,way:x.way===4?0:x.way},'meal',id)
 }
 case 'meal':case 'propose':if(tab===0)d=today();return mealForm(+id,{},a)
 case 'assign':return open('分配未确认菜品',people()+note('本餐未确认的菜品将按所选人员平均分配。'),'assign',id)
 case 'edit':{const m=lookup('meals',id);return mealForm(m.slot,m)}
 case 'detail':return detail(id)
 case 'votes':{
   const x=lookup('plans',id)
   const tied=Object.keys(x.votes).length===2
   return open('一起选一道',x.options.map(m=>card(e(m.name)+note(data.users.filter(u=>x.votes[u.id]===m.id).map(u=>e(u.name)).join('、')||'暂无投票')+btn('vote','投票',id+'/'+m.id)+(x.host===data.me&&tied?btn('settle','定案',id+'/'+m.id,'red'):''))).join('')+btn('propose','添加候选',x.slot))
 }
 case 'vote':case 'settle':return save(a,{id:id.split('/')[0],option:id.split('/')[1]})
 case 'cook':if(confirm('按菜谱扣减现有库存。数量不足或用量不明的部分会进入「库存 → 待核对」。确认做好了？'))return save(a,{id},()=>{if(data.checks.some(c=>c.meal===id))toast('已扣减可用库存，差额请在「库存 → 待核对」查看')});return
 case 'uncook':case 'cancel':if(confirm('确认'+(a==='cancel'?'取消此条饮食记录':'撤销本次做饭')+'？已扣库存将恢复，关联未完成带饭需调整。'))return save(a,{id});return
 case 'pack':{
   const m=lookup('meals',id)
   return open(m.cooked?'安排剩菜带饭':'增加制作份数',dateF('date','带饭日',plus(m.date,1))+select('slot','餐次',slots,1)+num('portions','带饭份数',1)+people()+note(m.cooked?'先预留，吃过后才扣除剩菜。':'按当前菜谱比例增加原料和总热量，完成制作时扣库存。'),'pack',id)
 }
 }
 render()
}


modal.addEventListener('cancel',ev=>{if(busy)ev.preventDefault()})
modal.addEventListener('close',()=>{if(!modal.open)modal.innerHTML=''})
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-a]');if(!busy&&b)click(b.dataset.a,b.dataset.id)
})
document.addEventListener('submit',ev=>{
 ev.preventDefault();if(busy)return
 const f=ev.target,op=f.dataset.op,id=f.dataset.id,fd=new FormData(f),p=Object.fromEntries(fd)
 if(['createRoom','joinRoom','renewRoom'].includes(op))return submitRoom(op,p)
 if(['auth','join'].includes(op)){
   if(p.code.includes('#room='))return roomForm('joinRoom',parseRoom(p.code))
   if(op==='join'&&p.code.includes('#open='))return error('这是个人入口，请让对方从「我的」发出邀请。')
   if(op==='auth'&&p.code.includes('#join='))return error('这是邀请链接，请选择「接受邀请」。')
   const code=p.code.trim().split(/#(?:open|join)=/).pop()
   return login(code,op==='join')
 }
 if(id)p.id=id
 if(house.submit(op,p))return
 if(op==='assign'){p.slot=+id;p.date=d}
 if(op==='recipe')p.image=photo
 if(op==='profile')p.avatar=photo
 if(op==='bill')p.accept=fd.has('accept')
 if(op==='health')p.shared=fd.has('shared')
 if(op==='pack')p.extra=!lookup('meals',id).cooked
 if(op==='meal'||op==='propose'){
   p.clearActual=fd.has('clearActual')
   const dish=p.dish&&recipeById(p.dish)
   if(dish&&String(dish.kcal)===p.kcal&&dish.method!=='手动')p.method='参考估算'
   if(!dish&&id){const old=lookup('meals',id);if(old?.kcal===+p.kcal&&old.method!=='手动')p.method='参考估算'}
 }
 p.people=fd.getAll('people')
 save(op,p,()=>{if(op==='meal'){d=p.date;tab=1;sub=0;render()}if(op==='pack')go(1,4)})
})
document.addEventListener('input',ev=>{
 if(data)house.input(ev.target)
 if(ev.target.id==='search')for(const k of $$('[data-search]'))k.hidden=!k.dataset.search.includes(ev.target.value.trim())
})
document.addEventListener('change',async ev=>{
 const x=ev.target
 if(x.id==='day'&&x.value){d=x.value;render()}
 if(x.name==='way'){
  $('#home').hidden=x.value!=='0';$('#out').hidden=x.value==='0'
  if(x.value!=='0'){$('[name=kcal]').value='';$('[name=name]').value='';$('[name=dish]').value=''}
 }
 if(x.name==='dish'&&x.value){
  const r=recipeById(x.value)
  for(const [n,v] of Object.entries({name:r.name,kcal:r.kcal,parts:r.partsText,portions:r.yieldN||1}))$('[name='+n+']').value=v??''
 }
 if(x.id==='file'&&x.files.length){
   const f=$('form'),b=f.querySelector('button:not([type])');b.disabled=true
   try{const src=await crop(x.files[0]);if(f===$('form')){photo=src;$('#preview').innerHTML=face(src)}}catch(err){error(err.message)}finally{b.disabled=false}
 }
})
document.addEventListener('error',ev=>{if(ev.target.matches?.('img.avatar'))ev.target.outerHTML=face('')},true)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
window.addEventListener('storage',ev=>{if(ev.key===key&&ev.newValue!==token)location.reload()})
setInterval(()=>refresh(),12000)
function enter(){
 const h=takeLink()
 let saved=''
 try{saved=localStorage.getItem(key)||''}catch{}
 const link=h.get('open'),join=h.get('join'),room=parseRoom(h.get('room'))
 if(mask.test(saved)&&(room||join||link&&link!==saved)){
   if(!data)login(saved).then(()=>{if(!data&&room&&!localStorage.getItem(key))roomForm('joinRoom',room)})
   toast('此浏览器已有身份，请先保存私人入口并退出，再使用其他链接。')
   return
 }
 if(room){welcome();roomForm('joinRoom',room);return}
 if(join){welcome();credentials(true,join);return}
 if(mask.test(link))login(link)
 else if(mask.test(saved))login(saved)
 else welcome()
}
window.addEventListener('hashchange',enter)
enter()
