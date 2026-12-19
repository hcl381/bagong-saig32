// Mobile-first guest app. Shares storage keys and APIs with the desktop page at /web.
import {$,t,lang,switchLanguage,esc,api,sendOnce,sensitive,privacy,clock,ic,brand,badge,countUnread,state,kinds,message,composer,ratingView,sheet,toast,replyLanguage,guessKind} from './client.js'
import {art,bell} from './art.js'
const main = $('#main'), dock = $('#dock'), box = $('#sheet'), tabs = $('#tabs')
let data = {tickets:[],messages:[]}, chat = JSON.parse(localStorage.getItem('bagong-chat') || '[]')
let pending = false, posting = false, refreshing = 0, offline = false
const drafts = {}
const TABS = ['home','chat','explore','inbox']
const page = () => location.hash.slice(1) || 'home'
const current = () => data.tickets.find(o=>o.id===page())
const tab = () => TABS.includes(page()) ? page() : 'inbox'
const nav = where => { if(page()===where) render(); else location.hash=where }
const hide = () => box.close()
const unread = () => countUnread(data.tickets)

const questions = () => [
  ['key',t('几点可以入住和退房？','When can I check in and out?')],
  ['cup',t('早餐在哪里，几点供应？','Where and when is breakfast served?')],
  ['compass',t('附近哪里适合散步？','Where can I go for a walk nearby?')],
  ['pin',t('怎么去汉口火车站？','How do I get to Hankou Railway Station?')],
  ['building',t('巴公房子有什么故事？','What’s the story behind Bagong House?')]
]
const tools = () => [
  ['building',t('读懂巴公房子','Inside Bagong'),t('五处细节，从一扇窗读百年往事','Five details, a century of stories')],
  ['route',t('街巷漫步','Local walks'),t('按空闲时间和兴趣选路线','Walks to suit your time and interests')],
  ['taxi',t('打车回酒店','Taxi card'),t('给司机看的中文地址卡','A Chinese address card for drivers')]
]
const services = () => [
  ['supplies','spark',t('送物','Supplies')],
  ['housekeeping','home',t('清洁','Cleaning')],
  ['repair','key',t('报修','Repairs')],
  ['other','chat',t('其他','Other')]
]
const pairLink = (label=t('前台配对与演示','Pair a front desk')) => `<button class="textlink" data-act="pair">${label} ${ic('external',14)}</button>`

/* ---------- chrome ---------- */
function header(){
  const o = current(), p = page()
  const back = (to,label) => `<button class="m-back" data-nav="${to}" aria-label="${label}">${ic('back',22)}</button>`
  let left = brand(), title = '', right = `<button class="m-lang" data-act="lang" aria-label="${t('切换到英文','Switch to Chinese')}">${ic('globe',17)}${t('EN','中')}</button>`
  if(p==='chat'){
    left = back('home',t('返回首页','Back to home'))
    title = `<div class="m-title"><b>${t('随身礼宾','Concierge')}</b><small>${pending?t('正在查找…','Looking that up…'):t('入住 · 交通 · 街区历史','Stay · Transport · History')}</small></div>`
    right = `<button class="m-iconlink" data-act="erase" ${pending||!chat.length?'disabled':''}>${t('清空','Clear')}</button>`
  } else if(o){
    left = back('inbox',t('返回消息','Back to messages'))
    title = `<div class="m-title"><b>${kinds()[o.kind]}</b><small>${esc(o.number)}${o.room?' · '+t('房间 ','Room ')+esc(o.room):''}</small></div>`
    right = state(o)
  } else if(p==='explore') title = `<div class="m-title"><b>${t('探索','Explore')}</b></div>`
  else if(p==='inbox') title = `<div class="m-title"><b>${t('消息','Messages')}</b></div>`
  $('#header').innerHTML = `<div class="m-bar ${title?'has-title':''}">${left}${title}${right}</div>`
}
function tabBar(){
  const items = [
    ['home','home',t('首页','Home')],
    ['chat','chat',t('礼宾','Concierge')],
    ['explore','compass',t('探索','Explore')],
    ['inbox','mail',t('消息','Messages')]
  ]
  tabs.innerHTML = items.map(([id,icon,label])=>`<a href="#${id}" class="${tab()===id?'on':''}" ${tab()===id?'aria-current="page"':''}>${ic(icon,23)}<span>${label}</span>${id==='inbox'?badge(unread()):''}</a>`).join('')
}
function bottom(){
  const o = current(), p = page()
  if(p==='chat') dock.innerHTML = composer('ask',t('问问随身礼宾…','Ask the concierge…'),drafts.ask,pending)
  else if(o) dock.innerHTML = composer('reply',t('回复前台…','Reply to front desk…'),drafts[p],posting)
  else dock.innerHTML = ''
  if(offline) dock.insertAdjacentHTML('afterbegin',`<p class="m-offline">${t('连接中断，正在重试…','Offline. Reconnecting…')}</p>`)
  document.body.classList.toggle('m-docked', !!dock.innerHTML)
  document.body.style.setProperty('--dock',dock.offsetHeight+'px')
}
function aside(){
  $('#aside').innerHTML = `<div>${brand()}
    <p class="m-aside-kicker">${t('移动端优先','Designed for phones')}</p>
    <h2>${t('请在手机上打开随身礼宾','Open the concierge on your phone')}</h2>
    <p>${t('住客在房间、街巷和出租车上随时使用。电脑上也可直接试用右侧手机界面。','Guests use it in their room, on a walk or in a taxi. You can try the phone view on the right.')}</p>
    <p class="m-aside-url">${esc(location.origin)}</p>
    <div class="m-aside-links"><a href="/web">${ic('desktop',18)}${t('桌面版','Desktop version')}</a><a href="/desk" target="_blank" rel="noopener">${ic('bell',18)}${t('前台工作台','Front desk')}</a></div></div>`
}

/* ---------- pages ---------- */
function home(){
  const c = data.config
  const hour = new Date().getHours()
  const greet = hour<11?t('早上好','Good morning'):hour<18?t('下午好','Good afternoon'):t('晚上好','Good evening')
  main.innerHTML = `<div class="m-page m-home">
    <section class="m-hero">
      <img src="/hero.webp" alt="${t('巴公房子红砖街角手绘风插画','Illustration of the red-brick façade at Bagong House')}" width="1200" height="800" fetchpriority="high">
      <div class="m-hero-text"><span class="m-kicker">${greet} · ${t('随身礼宾','Guest concierge')}</span>
        <h1>${t('欢迎来到巴公房子','Welcome to Bagong House')}</h1></div>
      <small class="m-credit">${t('AI 插画','AI illustration')}</small>
    </section>
    <button class="m-askbar" data-act="focus-ask">${ic('chat',20)}<span>${t('问问礼宾，入住、街区或这栋老房子…','Ask about your stay, the area or the building…')}</span>${ic('arrow',18)}</button>
    <div class="m-chips" role="list">${questions().map(([icon,q])=>`<button role="listitem" data-ask="${esc(q)}">${ic(icon,17)}<span>${esc(q)}</span></button>`).join('')}</div>

    <section class="m-card m-service">
      <div class="m-card-head"><h2>${t('前台服务','Front desk')}</h2><button class="m-more" data-nav="inbox">${t('我的请求','My requests')}${badge(unread())}${ic('angle',15)}</button></div>
      <div class="m-service-grid">${services().map(([kind,icon,label])=>`<button data-act="contact" data-kind="${kind}"><span>${ic(icon,22)}</span>${label}</button>`).join('')}</div>
      <button class="m-call" data-act="contact">${bell}<span><b>${t('联系前台','Contact the front desk')}</b><small>${t('中英文自动互译，前台实时回复','Auto-translated, replies in real time')}</small></span>${ic('angle',18)}</button>
    </section>

    <section class="m-card m-stay">
      <div class="m-card-head"><h2>${t('住宿须知','Stay guide')}</h2><button class="m-more" data-act="guide">${t('全部','View all')}${ic('angle',15)}</button></div>
      ${c?`<dl class="m-facts">
        <div><dt>${ic('key',18)}${t('入住 / 退房','Check-in / out')}</dt><dd>${esc(c.checkin)} / ${esc(c.checkout)}</dd></div>
        <div><dt>${ic('cup',18)}${t('早餐','Breakfast')}</dt><dd>${esc(c.breakfast)}<small>${esc(t(c.place,c.placeEn))}</small></dd></div>
        <div><dt>${ic('wifi',18)}Wi-Fi</dt><dd>${esc(c.wifi)}<button class="m-copy" data-act="copy-wifi">${esc(c.password)} ${ic('copy',14)}</button></dd></div>
      </dl>`:`<p class="muted">${t('正在加载…','Loading…')}</p>`}
    </section>

    <section class="m-section">
      <div class="m-card-head"><h2>${t('探索街区','Explore')}</h2><button class="m-more" data-nav="explore">${t('更多','More')}${ic('angle',15)}</button></div>
      <div class="m-rail">${tools().map(([name,label,hint])=>`<button class="m-tool" data-tool="${name}">${art(name)}<b>${label}</b><small>${hint}</small></button>`).join('')}</div>
    </section>
    ${notice()}
  </div>`
}
const notice = () => `<p class="m-notice">${t('住宿须知为自拟示例 · 请勿发送证件信息','Sample stay guide · Please keep ID details private')}<br>${pairLink()}<a class="textlink" href="/web">${t('桌面版','Desktop')}</a></p>`

function explore(){
  const stories=[t('街角穹顶','The dome'),t('清水红砖','Brickwork'),t('门廊立柱','The portico'),t('大门','Entrance'),t('内院','Courtyard')]
  main.innerHTML = `<div class="m-page">
    <button class="m-feature" data-tool="building">
      <img src="/hero.webp" alt="">
      <span><small>${t('建筑故事','Architecture')}</small><b>${t('读懂巴公房子','Inside Bagong')}</b><em>${stories.map((s,i)=>`${i+1} ${s}`).join(' · ')}</em></span>
    </button>
    <section class="m-card m-walk">
      <div class="m-walk-head">${art('route')}<div><h2>${t('街巷漫步','Local walks')}</h2><p class="muted">${t('有多少空闲时间？','How much time do you have?')}</p></div></div>
      <div class="m-times">${[30,60,120].map(n=>`<button data-tool="route" data-minutes="${n}"><b>${n>=60?n/60:n}</b>${n>=60?t(' 小时',n===60?' hour':' hours'):t(' 分钟',' min')}</button>`).join('')}</div>
    </section>
    <button class="m-card m-row" data-tool="taxi">${art('taxi')}<span><b>${t('打车回酒店','Taxi card')}</b><small>${t('给司机看中文地址，可翻面、复制、保存','Show the driver our address. Flip, copy or save it')}</small></span>${ic('angle',18)}</button>
    <h3 class="m-sub">${t('问问礼宾','Ask the concierge')}</h3>
    <div class="m-list">${[
      t('附近有什么特色小吃？','What local food should I try?'),
      t('巴公房子与万里茶道有什么关系？','How is Bagong House connected to the Tea Road?'),
      t('从酒店步行到汉口江滩要多久？','How long is the walk to the Hankou riverfront?'),
      t('怎么去天河机场？','How do I get to Tianhe Airport?')
    ].map(q=>`<button data-ask="${esc(q)}">${ic('chat',18)}<span>${esc(q)}</span>${ic('arrow',16)}</button>`).join('')}</div>
    ${notice()}
  </div>`
}

function inbox(){
  const last = chat.findLast(x=>x.role==='user')
  main.innerHTML = `<div class="m-page">
    <button class="m-card m-row" data-nav="chat"><span class="m-avatar">${ic('building',22)}</span><span><b>${t('随身礼宾','Concierge')}</b><small>${esc(last?.text || t('入住、交通、街区历史…','Your stay, transport and local history…'))}</small></span>${ic('angle',18)}</button>
    <div class="m-card-head"><h2>${t('前台服务','Front desk')}</h2><button class="m-new" data-act="contact">＋ ${t('新请求','New request')}</button></div>
    <div id="tickets" class="m-tickets"></div>
    <section class="m-card m-pair"><h3>${t('前台配对与演示','Pair a front desk')}</h3>
      <p class="muted">${t('在另一台设备打开前台工作台并输入配对码，即可接单和回复。','Open the front desk on another device and enter your code to respond.')}</p>
      <button class="primary small" data-act="pair">${t('查看配对方式','How to pair')}</button></section>
    ${notice()}
  </div>`
  ticketList()
}
function ticketList(){
  if(!$('#tickets')) return
  $('#tickets').innerHTML = data.tickets.map(o=>{
    const m = data.messages.findLast(m=>m.ticketId===o.id)
    return `<button class="m-ticket" data-nav="${esc(o.id)}"><span class="m-ticket-top"><b>${kinds()[o.kind]}</b>${badge(o.unread)}${state(o)}</span><span class="m-ticket-text">${esc(m?.[lang]||m?.text)}</span><small>${esc(o.number)} · ${clock(o.updatedAt,true)}</small></button>`
  }).join('') || `<div class="m-empty">${bell}<p>${t('暂无服务请求。前台回复会显示在这里。','No requests yet. Replies from the desk will appear here.')}</p><button class="primary small" data-act="contact">${t('联系前台','Contact the front desk')}</button></div>`
}

const mini = (name,minutes) => `<button class="pill" data-tool="${name}" data-minutes="${minutes||''}">${ic(({building:'building',route:'compass',taxi:'pin'})[name],16)}${tools().find(x=>x[0]===name)[1]}${minutes?' · '+minutes+t(' 分钟',' min'):''}</button>`
const chip = text => `<button class="pill" data-ask="${esc(text)}">${esc(text)}</button>`
function follow(q,answer) {
  const taxi = /司机|地址|打车|出租车|约车|酒店在哪|导航|怎么回|(?:回|返回|到|去)(?:咱们|这家|我们)?(?:酒店|巴公|饭店)|driver|address|taxi|\bcab\b|didi|ride.?hail|directions|(?:get|go|come|find|take me|way|return|back).{0,28}(?:hotel|bagong|banov|巴公)|where is (?:the |this )?hotel/i.test(q)
  const route = /周边|逛|步行|散步|漫步|游览|路线|附近|街巷|打卡|空闲|nearby|walk|stroll|route|explore|spare time|time to kill/i.test(q)
  const building = /历史|建筑|砖|年代|故事|谁建|谁是|history|built|architect|story|brick|old is/i.test(q)
  const minute = q.match(/(\d{1,3})\s*(?:分钟|min)/i)
  const hours = q.match(/(\d+)\s*(?:个?小时|hours?|hrs?)/i)
  const budget = minute?Number(minute[1]):hours?Number(hours[1])*60:/半小时|半个小时|half an hour/i.test(q)?30:/两小时|两个小时|two hours/i.test(q)?120:null
  const time = budget&&[120,60,30].find(n=>n<=budget)
  const options = []
  if(answer.handoff) options.push(`<button class="primary small" data-act="contact">${ic('bell',16)}${t('转到前台','Ask the front desk')}</button>`)
  if(taxi) options.push(mini('taxi'))
  if(route && (!budget || time)) options.push(mini('route',time))
  if(building) options.push(mini('building'))
  if(!options.length) {
    if(/wifi|wi-fi|无线|网络|早餐|入住|退房|check|breakfast/i.test(q)) options.push(`<button class="pill" data-act="guide">${ic('book',16)}${t('住宿须知','Stay guide')}</button>`)
    else options.push(mini('taxi'))
  }
  if(options.length<2 && !answer.handoff) options.push(chip(building?t('还有什么建筑特色？','What architectural details should I look for?'):route?t('附近有什么特色小吃？','What local food should I try?'):t('巴公房子有什么故事？','What’s the story behind Bagong House?')))
  return `<div class="actions">${options.join('')}</div>`
}
function turn(item,i) {
  if(item.role==='user') return `<article class="bubble mine"><div class="copy">${esc(item.text)}</div></article>`
  const refs = (item.sources||[]).filter(x=>/^https?:\/\//i.test(x.url))
  return `<article class="answer"><small>${ic('building',16)} ${t('随身礼宾','Concierge')} · ${item.mode==='ai'?t('AI 回答','AI response'):t('礼宾指南','Guest guide')}</small>
    <div class="copy">${esc(item.text)}</div>
    ${refs.length?`<div class="refs">${t('出处','Sources')} ${refs.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)} ${ic('external',13)}</a>`).join('')}</div>`:''}
    ${i===chat.length-1?follow(chat[i-1]?.text||'',item):''}</article>`
}
function conversation() {
  main.innerHTML = `<section class="m-page m-thread"><div class="stream" aria-live="polite">
    ${!chat.length?`<div class="m-welcome">${art('building')}<h2>${t('您好，我是随身礼宾','Hello, I’m your concierge')}</h2><p class="muted">${t('入住、早餐、交通、街巷与建筑故事，都可以问我。需要人工服务时，我会帮您转给前台。','Ask about your stay, breakfast, transport, walks or the building. I’ll pass anything else to the front desk.')}</p></div>
      <div class="m-list">${questions().map(([icon,q])=>`<button data-ask="${esc(q)}">${ic(icon,18)}<span>${esc(q)}</span>${ic('arrow',16)}</button>`).join('')}</div>`:''}
    ${chat.map(turn).join('')}
    ${pending?`<div class="thinking"><span class="spin"></span>${t('正在为您查找…','Looking that up…')}</div>`:''}
  </div></section>`
}
function ticketPage(){
  main.innerHTML = `<section class="m-page m-thread"><div id="threadBody" class="stream" aria-live="polite"></div></section>`
  ticketBody()
}
function ticketBody(){
  const o = current()
  if(!o || !$('#threadBody')) return
  const messages = data.messages.filter(m=>m.ticketId===o.id).map(message).join('')
  $('#threadBody').innerHTML = `<p class="m-ticket-note">${t('消息会自动中英互译，可展开查看原文。','Messages are translated automatically. Expand to see the original.')} ${pairLink(t('配对前台','Pair desk'))}</p>
    ${messages}
    ${o.status==='done'?o.rating?ratingView(o):`<div class="rated"><button class="primary small" data-act="rate">${t('评价本次服务','Rate your service')}</button><small>${t('继续发送消息会重新开启请求。','Sending a message will reopen your request.')}</small></div>`:''}`
  markRead()
}

/* ---------- sheets ---------- */
function guide(){
  const c = data.config
  if(!c) return toast(t('暂时无法获取须知，请稍后再试。','The guide is unavailable. Please try again.'))
  const rows = [
    [t('入住 / 退房','Check-in / out'),c.checkin+' / '+c.checkout],
    [t('早餐','Breakfast'),c.breakfast+' · '+t(c.place,c.placeEn)],
    ['Wi-Fi',c.wifi],[t('无线密码','Password'),c.password],[t('客房电话拨前台','From your room'),t('拨 ','Dial ')+c.phone]
  ]
  sheet(t('住宿须知','Stay guide'),`<p class="muted">${t('演示用自拟须知，实际安排请以酒店确认为准。','Sample house rules for this demo. Please confirm arrangements with the hotel.')}</p>
    <dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    <p class="copy">${esc(t(c.notice,c.noticeEn))}</p>
    <button class="primary full" data-act="contact">${ic('bell')}${t('联系前台','Contact the front desk')}</button>`)
}
function pair(){
  if(!data.code) return toast(t('正在连接，请稍后重试。','Connecting. Please try again shortly.'))
  sheet(t('前台配对与演示','Pair a front desk'),`<p>${t('先发送一条前台请求。在同一浏览器打开前台工作台，选择「连接本机住客」即可接单。','Send a request first. In this browser, open the front desk and select “Connect this guest” to respond.')}</p>
  <p>${t('换一台设备演示时，访问下方网址并输入配对码。配对后可查看和回复本次入住的全部服务消息、修改住宿须知。','On another device, visit the address below and enter your code. It gives access to all your service messages and lets the desk update your stay guide.')}</p>
  <a class="url" target="_blank" rel="noopener" href="/desk">${esc(location.origin)}/desk</a>
  <details class="code"><summary>${t('显示配对码 · 仅向可信人员提供','Reveal pairing code · Keep private')}</summary><b>${esc(data.code)}</b><button class="iconbtn" data-act="copy" aria-label="${t('复制配对码','Copy pairing code')}">${ic('copy')}</button></details>
  <a class="primary full" target="_blank" rel="noopener" href="/desk">${t('打开前台工作台','Open front desk')} ${ic('external',18)}</a>`)
}
function contactForm(preset){
  const last = page()==='chat'?chat.findLast(x=>x.role==='user')?.text:''
  const text = last || ''
  const kind = preset || guessKind(text)
  sheet(t('联系前台','Contact the front desk'),`<form class="fields" id="request">
   <p class="muted">${t('演示前台。仅发送下方内容，请勿填写证件信息。','Demo front desk. Only the details below are shared. Please leave out ID or passport information.')}</p>
   <div class="m-kinds" role="radiogroup" aria-label="${t('服务类型','Request type')}">${Object.entries(kinds()).map(([k,v])=>`<label><input type="radio" name="kind" value="${k}" ${kind===k?'checked':''}><span>${v}</span></label>`).join('')}</div>
   <label>${t('需要什么帮助？','How can we help?')}<textarea name="text" required rows="4" maxlength="500" placeholder="${t('例如，麻烦送两条浴巾。','Could I have two more bath towels?')}">${esc(text)}</textarea></label>
   <label>${t('房号（选填）','Room (optional)')}<input name="room" autocomplete="off" inputmode="text" placeholder="${t('如 302','e.g. 302')}" maxlength="12" pattern="[A-Za-z0-9\\-]{1,12}"></label>
   <button class="primary full" ${posting?'disabled':''}>${ic('bell')}${t('确认发送给前台','Send to front desk')}</button></form>`)
}
function rating(){
  if(!current()) return
  sheet(t('评价本次服务','Rate your service'),`<form class="fields" id="rate"><p>${t('这次服务让您满意吗？','How was your experience?')}</p><div class="stars">${[1,2,3,4,5].map(i=>`<label><input name="rating" type="radio" value="${i}" aria-label="${i}" required><span>★</span></label>`).join('')}</div>
    <label>${t('留言（选填）','Comment (optional)')}<textarea rows="3" name="comment" maxlength="300"></textarea></label>
    <button class="primary">${t('提交评价','Submit rating')}</button></form>`)
}

/* ---------- behaviour ---------- */
async function ask(text) {
  text = text.trim()
  if(!text) return
  if(pending){
    toast(t('正在处理上一条问题，请稍后再问。','Just finishing your previous question. Please try again in a moment.'))
    nav('chat')
    return
  }
  if(sensitive(text)) return toast(privacy())
  if(text.length>500) return toast(t('问题请控制在 500 字内。','Please keep your question under 500 characters.'))
  hide()
  drafts.ask = ''
  const history = chat.slice(-6).filter(item=>!sensitive(item.text)).map(({role,text})=>({role,text}))
  chat.push({role:'user',text})
  pending = true
  if(page()!=='chat') location.hash = 'chat'
  else render()
  try {
    const reply = await api('guest/ask',{text,lang:replyLanguage(text),history})
    chat.push({...reply,role:'assistant',text:reply.answer})
    chat = chat.slice(-60)
    localStorage.setItem('bagong-chat',JSON.stringify(chat))
  } catch(err) {
    chat.pop()
    if(!drafts.ask) drafts.ask = text
    toast(err.message)
  } finally {
    pending = false
    if(page()==='chat') render()
  }
}
async function markRead(){
  const o = current()
  if(!o?.unread || document.hidden || box.open) return
  try { await api('guest/read',{ticketId:o.id}); if(o===current()){o.unread=0;tabBar()} } catch {}
}
function scrollEnd(){ requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo(0,document.body.scrollHeight))) }
function render(){
  const p = page(), o = current()
  document.body.dataset.page = TABS.includes(p) ? p : 'ticket'
  header()
  tabBar()
  if(p==='chat') conversation()
  else if(p==='home') home()
  else if(p==='explore') explore()
  else if(p==='inbox') inbox()
  else if(o) ticketPage()
  else if(!data.code) main.innerHTML = `<div class="thinking m-page">${t('正在加载…','Loading…')}</div>`
  else { nav('inbox'); return }
  bottom()
  if(p==='chat' || o) scrollEnd()
  else window.scrollTo(0,0)
}
async function refresh() {
  const id = ++refreshing
  try {
    const next = await api('guest')
    if(id!==refreshing) return
    const wasOffline = offline
    offline = false
    if(wasOffline) bottom()
    if(JSON.stringify(next)===JSON.stringify(data)){ markRead(); return }
    const previous = current(), homeKey = JSON.stringify([data.config,unread(),data.tickets.length])
    data = next
    tabBar()
    if(box.open) ticketList()
    if(!TABS.includes(page()) && !previous) render()
    else if(current()){
      header()
      const nearEnd = document.documentElement.scrollHeight-window.innerHeight-window.scrollY<160
      ticketBody()
      if(nearEnd) scrollEnd()
    } else if(page()==='inbox') ticketList()
    else if(page()==='home' && homeKey!==JSON.stringify([data.config,unread(),data.tickets.length])) {
      const y = window.scrollY; home(); window.scrollTo(0,y)
    }
  } catch {
    if(id===refreshing && !offline){ offline = true; bottom() }
  }
}
// Keep the composer above the on-screen keyboard and hide the tab bar while typing.
const typing = on => document.body.classList.toggle('m-typing', on)
document.addEventListener('focusin',e=>{ if(e.target.matches('.composer textarea')) typing(true) })
document.addEventListener('focusout',e=>{ if(e.target.matches('.composer textarea')) setTimeout(()=>typing(!!document.activeElement?.matches('.composer textarea')),80) })
new ResizeObserver(()=>document.body.style.setProperty('--dock',dock.offsetHeight+'px')).observe(dock)
new ResizeObserver(()=>document.body.style.setProperty('--tabs',tabs.offsetHeight+'px')).observe(tabs)

document.addEventListener('input',e=>{
  if(e.target.matches('#ask textarea')) drafts.ask = e.target.value
  if(e.target.matches('#reply textarea')) drafts[page()] = e.target.value
})
document.addEventListener('submit',async e=>{
  const form = e.target
  if(!['request','ask','rate','reply'].includes(form.id)) return
  e.preventDefault()
  const fields = Object.fromEntries(new FormData(form))
  if(form.id==='ask') return ask(fields.text)
  if(posting) return
  if(Object.values(fields).some(sensitive)) return toast(privacy())
  if('text' in fields && !fields.text.trim()) return toast(t('请先填写内容','Please write a message.'))
  const where = page()
  const button = form.querySelector('button')
  const label = button.innerHTML
  posting = button.disabled = true
  form.querySelectorAll('textarea,input,select').forEach(f=>f.disabled=true)
  button.innerHTML = '<span class="spin"></span>'
  try {
    if(form.id==='request'){
      const result = await sendOnce('guest/ticket',fields)
      if(!data.tickets.some(o=>o.id===result.ticket.id)) data.tickets.unshift(result.ticket)
      if(!data.messages.some(m=>m.id===result.message.id)) data.messages.push(result.message)
      if(box.open && form.isConnected && where===page()){ hide(); nav(result.ticket.id) }
      else if(box.open) ticketList()
      toast(t('已发给演示前台','Sent to the demo desk.'))
    } else if(form.id==='rate'){
      const result = await api('guest/rate',{...fields,rating:Number(fields.rating),ticketId:where})
      if(current()?.id===where) Object.assign(current(),result.ticket)
      if(form.isConnected) hide()
      toast(t('感谢您的评价','Thank you for your feedback.'))
      if(where===page()){ ticketBody(); scrollEnd() }
    } else {
      const result = await sendOnce('guest/message',{...fields,ticketId:where})
      if(!data.messages.some(m=>m.id===result.message.id)) data.messages.push(result.message)
      if(drafts[where]===fields.text){
        drafts[where] = ''
        if(page()===where && $('#reply textarea')){ $('#reply textarea').value=''; $('#reply textarea').rows=1 }
      }
      if(where===page()){ ticketBody(); scrollEnd() }
    }
    refresh()
  } catch(err) { toast(err.message) }
  finally {
    posting = button.disabled = false
    button.innerHTML = label
    form.querySelectorAll('textarea,input,select').forEach(f=>f.disabled=false)
    const reply = $('#reply button')
    if(reply){ reply.disabled = false; reply.innerHTML = ic('up',23) }
  }
})
document.addEventListener('click',async e=>{
  const el = e.target.closest('[data-act],[data-ask],[data-nav],[data-tool]')
  if(!el || el.disabled) return
  const {act,ask:q,nav:where,tool,minutes,kind} = el.dataset
  if(q) return ask(q)
  if(where){ hide(); nav(where); return }
  if(tool){
    try {
      const {openExplore} = await import('./explore.js')
      openExplore(tool,lang,(text,fromLanguage)=>{
        if(fromLanguage && fromLanguage!==lang) switchLanguage()
        ask(text)
      },Number(minutes)||undefined)
    } catch(err) { console.error(err); toast(t('暂时无法打开，请稍后再试。','Unable to open. Please try again.')) }
    return
  }
  switch(act){
    case 'lang': switchLanguage(); aside(); render(); break
    case 'guide': guide(); break
    case 'contact': contactForm(kind); break
    case 'pair': pair(); break
    case 'focus-ask': nav('chat'); requestAnimationFrame(()=>$('#ask textarea')?.focus()); break
    case 'copy': try { await navigator.clipboard.writeText(data.code); toast(t('已复制配对码','Pairing code copied.')) } catch { toast(t('请长按选择并复制配对码','Select and copy the pairing code.')) } break
    case 'copy-wifi': try { await navigator.clipboard.writeText(data.config.password); toast(t('已复制 Wi-Fi 密码','Wi-Fi password copied.')) } catch { toast(t('Wi-Fi 密码：','Wi-Fi password: ')+data.config.password) } break
    case 'rate': rating(); break
    case 'erase': sheet(t('清空礼宾对话？','Clear concierge chat?'),`<p>${t('仅清空本机的礼宾对话，前台服务消息将保留。','This clears concierge chat on this device. Front desk messages are kept.')}</p><button class="primary full" data-act="delete">${t('确认清空','Clear chat')}</button>`); break
    case 'delete': chat = []; localStorage.removeItem('bagong-chat'); hide(); render(); break
  }
})
window.addEventListener('hashchange',()=>{ hide(); render() })
document.addEventListener('translated',refresh)
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) refresh() })
aside()
render()
refresh()
setInterval(()=>{ if(!document.hidden) refresh() },4000)
