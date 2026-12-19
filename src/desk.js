import {$,t,lang,switchLanguage,esc,api,sendOnce,sensitive,privacy,guestKey,clock,ic,brand,langBtn,badge,countUnread,state,kinds,states,message,composer,ratingView,sheet,toast} from './client.js'
import {art} from './art.js'
const main=$('#main')
const storage='bagong-desk'
let data, selected='', filter='all', serial=0, busy=false, offline=false
let drafts={}
const current=()=>data?.tickets.find(o=>o.id===selected)
const mobile=()=>matchMedia('(max-width:760px)').matches
const guestPage=()=>`<a class="textlink" href="/" target="_blank" rel="noopener">${t('住客端','Guest page')} ${ic('external',15)}</a>`
function header(){
  $('#header').innerHTML=`<div class="wrap nav">${brand()}<div class="menu">${data?`<button class="plain" data-act="config">${ic('book')}${t('编辑须知','Edit guide')}</button><button class="plain" data-act="logout">${t('退出','Sign out')}</button>`:guestPage()}${langBtn()}</div></div>`
}
function login(){
  header()
  main.innerHTML=`<div class="wrap entry"><figure><img src="/hero.webp" alt=""><figcaption>${t('AI 插画','AI illustration')}</figcaption></figure><div><div class="kicker"><i></i>BAGONG 1910<i></i></div>
  <h1>${t('前台工作台','Front desk')}</h1>
  <p class="muted">${t('在住客端底部打开「前台配对与演示」，查看配对码。仅连接该次入住的服务请求与住宿须知。','On the guest page, open “Pair a front desk” to find the code. It connects only that guest’s requests and stay guide.')}</p>
  <form id="login" class="fields"><label>${t('配对码','Pairing code')}<input required name="code" placeholder="XXXX-XXXX-XXXX" autocomplete="off" type="password" maxlength="128"></label>
    <button class="primary">${t('登录前台','Sign in')} ${ic('arrow')}</button></form>
  ${localStorage.getItem('bagong-guest') ? `<button class="pill full" data-act="local">${t('演示 · 连接本机住客','Demo · Connect this guest')}</button>`:''}
  </div></div>`
}
async function connect(key){
  if(busy)return
  busy=true
  const btn=$('#login button')
  if(btn)btn.disabled=true
  try{
    if(!key) key=(await api('guest',undefined,guestKey())).code
    data=await api('desk',undefined,key)
    sessionStorage.setItem(storage,key)
    offline=false
    dashboard()
  }catch(err){toast(err.message)}
  finally{busy=false;if(btn)btn.disabled=false}
}
function logout(){
  serial++
  data=null
  filter='all'
  selected=''
  drafts={}
  sessionStorage.removeItem(storage)
  $('#sheet').close()
  login()
}
function dashboard(){
  header()
  main.innerHTML=`<div class="wrap office"><div class="office-title"><div><h1>${t('前台工作台','Front desk')}</h1><span id="connection"></span></div>${guestPage()}</div>
  <div class="board"><aside><div class="filters"></div><div class="queue"></div></aside><section id="conversation"></section></div></div>`
  list()
  display()
}
function list(){
  $('#connection').innerHTML=offline?t('连接中断，正在重试…','Offline. Reconnecting…'):`<i></i>${data.admin?t('总前台','Hotel admin'):t('已配对 · 仅本次入住','Paired · One stay')}`
  $('.filters').innerHTML=Object.entries({all:t('全部','All'),...states()}).map(([key,name])=>`<button data-filter="${key}" aria-pressed="${key===filter}">${name} <span>${key==='all'?data.tickets.length:data.tickets.filter(o=>o.status===key).length}</span></button>`).join('')
  const rows=data.tickets.filter(o=>filter==='all'||o.status===filter)
  $('.queue').innerHTML=rows.map(o=>{
    const m=data.messages.findLast(m=>m.ticketId===o.id)
    return `<button class="job" aria-pressed="${o.id===selected}" data-id="${o.id}"><div><b>${kinds()[o.kind]} ${badge(o.unread)}</b>${state(o)}</div><p>${esc(m?.[lang]||m?.text)}</p><div><small>${esc(o.number)} ${o.room?' · '+t('房 ','Rm ')+esc(o.room):''}</small><small>${clock(o.updatedAt,true)}</small></div></button>`
  }).join('')||`<p class="muted">${t('暂无服务请求','No requests yet')}</p>`
  document.title=(countUnread(data.tickets)?'('+countUnread(data.tickets)+') ':'')+t('巴公 1910 · 前台工作台','Bagong 1910 · Front desk')
}
function display(){
  const o=current()
  $('.board').classList.toggle('focused',!!o)
  const panel=$('#conversation')
  if(!o){
    panel.innerHTML=`<div class="idle">${art('building')}<h2>${t('住客服务','Guest services')}</h2><p>${data.tickets.length?t('选择左侧请求以查看消息。','Select a request to view the conversation.'):t('住客点击「联系前台」并发送请求后，您就能在这里接单和回复。','Guests can use “Front desk” to send a request. Accept and reply to it here.')}</p>${guestPage()}</div>`
    return
  }
  panel.innerHTML=`<div class="job-head"><button class="iconbtn" data-act="list" aria-label="${t('返回列表','Back to requests')}">${ic('back')}</button>
   <div><h2>${kinds()[o.kind]} ${o.room?' · '+t('房间&nbsp;','Room&nbsp;')+esc(o.room):''}</h2><small>${esc(o.number)} · ${clock(o.createdAt,true)}</small></div>
   <div id="step"></div></div>
   <div id="feed" class="stream" aria-live="polite"></div>
   <div class="desk-compose"><div class="quick"></div>${composer('reply',t('回复住客，请勿索取证件信息…','Reply without requesting any ID details…'),drafts[selected])}</div>`
  thread()
}
function thread(keep=false){
  const o=current()
  if(!o)return
  const feed=$('#feed')
  const follow= !keep || feed.scrollHeight-feed.scrollTop-feed.clientHeight<60
  $('#step').innerHTML=state(o)+(o.status==='done'?'':`<button data-act="advance" class="primary small">${ic('check',17)}${o.status==='open'?t('接单','Accept'):t('标记完成','Complete')}</button>`)
  feed.innerHTML=data.messages.filter(m=>m.ticketId===o.id).map(message).join('')+(o.rating?ratingView(o):'')
  if(follow)feed.scrollTop=feed.scrollHeight
  const replies=[t('已收到您的请求，我们会尽快处理。','We’ve received your request and will be with you shortly.'),t('请问您的房间号是多少？','May I have your room number?'),t('已送达，祝您入住愉快！','Delivered. Enjoy your stay!')]
  $('.quick').innerHTML=replies.map((r,i)=>`<button class="pill" data-text="${esc(r)}">${[t('确认收到','Acknowledge'),t('询问房号','Ask room no.'),t('确认送达','Delivered')][i]}</button>`).join('')
  markRead()
}
async function markRead(){
  const o=current()
  if(o?.unread&&!document.hidden&&!$('#sheet').open){
    try{await api('desk/read',{ticketId:o.id}); if(o===current()){o.unread=0;list()}}catch{}
  }
}
function config(){
  const c=data.config
  const labels={checkin:t('入住时间','Check-in'),checkout:t('退房时间','Check-out'),breakfast:t('早餐时段','Breakfast hours'),phone:t('前台分机','Desk extension'),place:t('早餐地点 · 中文','Breakfast venue · Chinese'),placeEn:t('早餐地点 · 英文','Breakfast venue · English'),wifi:t('无线网络','Wi-Fi network'),password:t('无线密码','Wi-Fi password'),notice:t('补充说明 · 中文','Additional notes · Chinese'),noticeEn:t('补充说明 · 英文','Additional notes · English')}
  sheet(t('编辑住宿须知','Edit stay guide'),`<form class="fields" id="config"><p class="muted">${data.admin?t('将修改酒店默认须知。','This updates the default guide.'):t('仅更新已配对住客的自拟须知和礼宾问答。','Updates the sample stay guide and concierge answers for this guest only.')}</p>
  <div class="columns">${Object.entries(labels).map(([k,label])=>`<label>${label}${k.startsWith('notice')?`<textarea rows="3" maxlength="500" name="${k}">${esc(c[k])}</textarea>`:`<input name="${k}" value="${esc(c[k])}" maxlength="100" required>`}</label>`).join('')}</div>
  <button class="primary">${t('保存须知','Save guide')}</button></form>`)
}
async function refresh(){
  if(!data||busy)return
  const id=++serial
  try{
    const next=await api('desk')
    if(id!==serial||!data||busy)return
    const changed=JSON.stringify(next)!==JSON.stringify(data)
    if(changed||offline){
      data=next
      offline=false
      list()
      if(current())thread(true)
      else if(selected||changed)display()
    }else markRead()
  }catch(err){
    if(id!==serial)return
    if(err.status===401){logout();toast(err.message)}
    else{offline=true;list()}
  }
}
async function save(action,fields,btn){
  if(busy||!data)return
  if(Object.entries(fields).some(([key,val])=>key!=='ticketId'&&sensitive(val)))return toast(privacy())
  busy=btn.disabled=true
  const label=btn.innerHTML
  btn.innerHTML='<span class="spin"></span>'
  const owner=data
  const form=btn.form
  if(form)form.querySelectorAll('textarea,input,select').forEach(f=>f.disabled=true)
  try{
    if(action==='message')await sendOnce('desk/message',fields)
    else await api('desk/'+action,fields)
    if(data!==owner)return
    if(action==='config'){
      $('#sheet').close()
      toast(t('须知已更新','Guide updated.'))
    }
    if(action==='message' && drafts[fields.ticketId]===fields.text){
      drafts[fields.ticketId]=''
      if(current()?.id===fields.ticketId){$('#reply textarea').value='';$('#reply textarea').rows=1}
    }
  }catch(err){toast(err.message)}
  finally{busy=btn.disabled=false;btn.innerHTML=label;if(form)form.querySelectorAll('textarea,input,select').forEach(f=>f.disabled=false);refresh()}
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const {act,id,filter:next,text}=btn.dataset
  if(act==='lang'){switchLanguage();data?dashboard():login();return}
  if(act==='local')return connect()
  if(!data)return
  if(act==='logout')return logout()
  if(act==='config')return config()
  if(act==='advance')return save('status',{ticketId:selected,status:current().status==='open'?'working':'done'},btn)
  if(next){filter=next;selected='';list();display()}
  if(id||act==='list'){
    selected=id||''
    list()
    display()
    if(mobile())window.scrollTo(0,0)
  }
  if(text&&!busy){
    const area=$('#reply textarea')
    area.value=text
    area.dispatchEvent(new Event('input',{bubbles:true}))
    area.focus()
  }
})
document.addEventListener('input',e=>{if(e.target.matches('#reply textarea'))drafts[selected]=e.target.value})
document.addEventListener('submit',e=>{
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(e.target))
  if(e.target.id==='login')return connect(fields.code.trim())
  if(e.target.id==='reply'){
    if(!fields.text.trim())return toast(t('请输入回复','Write a reply first.'))
    return save('message',{...fields,ticketId:selected},$('#reply button'))
  }
  if(e.target.id==='config')save('config',fields,$('#config button'))
})
document.addEventListener('translated',refresh)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
login()
if(sessionStorage.getItem(storage))connect(sessionStorage.getItem(storage))
setInterval(()=>{if(!document.hidden)refresh()},3500)
