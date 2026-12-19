import {$,t,lang,switchLanguage,esc,api,sendOnce,sensitive,privacy,clock,ic,brand,langBtn,badge,countUnread,state,kinds,message,composer,ratingView,sheet,toast} from './client.js'
import {art,bell} from './art.js'
const main = $('#main'), dock = $('#dock'), box = $('#sheet')
let data = {tickets:[],messages:[]}, chat = JSON.parse(localStorage.getItem('bagong-chat') || '[]')
let pending = false, posting = false, refreshing = 0, offline = false
const drafts = {}
const page = () => location.hash.slice(1) || 'home'
const current = () => data.tickets.find(o=>o.id===page())
const nav = where => { if(page()===where) render(); else location.hash=where }
const hide = ()=>box.close()
const pairLink = () => `<button class="textlink" data-act="pair">${t('前台配对与演示','Pair a front desk')} ${ic('external',14)}</button>`
const contact = () => `<button class="contact" data-act="contact">${bell}${t('联系前台','Front desk')}</button>`
function header(){
  $('#header').innerHTML=`<div class="wrap nav">${brand()}<div class="menu">
    <button class="plain" data-act="guide">${ic('book')}<span>${t('住宿须知','Stay guide')}</span></button>
    <button class="plain" data-act="inbox">${ic('mail')}<span>${t('我的消息','Messages')}</span>${badge(countUnread(data.tickets))}</button>
    ${langBtn()}</div></div>`
}
const questions = ()=>[
  ['key',t('几点可以入住和退房？','When can I check in and out?')],
  ['cup',t('早餐在哪里，几点供应？','Where and when is breakfast served?')],
  ['compass',t('附近哪里适合散步？','Where can I go for a walk nearby?')],
  ['pin',t('怎么去汉口火车站？','How do I get to Hankou Railway Station?')]
]
const tools = ()=>[
  ['building',t('读懂巴公房子','Inside Bagong'),t('从一扇窗读百年往事','A century in the details')],
  ['route',t('街巷漫步','Local walks'),t('按空闲时间选条路线','Pick a walk to suit your time')],
  ['taxi',t('打车回酒店','Taxi card'),t('给司机看中文地址','Show the driver our address')]
]
function home(){
  main.innerHTML=`<div class="wrap home">
   <div class="hero">
    <figure><img src="/hero.webp" alt="${t('巴公房子红砖街角手绘风插画','Illustration of the red-brick façade at Bagong House')}" width="1200" height="800" fetchpriority="high"><figcaption>${t('AI 插画','AI illustration')}</figcaption></figure>
    <section class="welcome"><div class="kicker"><i></i> ${t('随身礼宾','GUEST CONCIERGE')} <i></i></div>
      <h1>${t('欢迎来到巴公房子','Welcome to Bagong House')}</h1>
      <p>${t('从入住到街巷漫游，有什么想问的？','From check-in to a stroll around Hankou, how can I help?')}</p>
      <div class="questions">${questions().map(([icon,q])=>`<button data-ask="${esc(q)}">${ic(icon,22)}<span>${esc(q)}</span>${ic('arrow')}</button>`).join('')}</div>
    </section>
   </div>
   <div class="tools">${tools().map(([name,label,hint])=>`<button data-tool="${name}">${art(name)}<span><b>${label}</b><small>${hint}</small></span>${ic('angle',17)}</button>`).join('')}</div>
   </div>`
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
  const options=[]
  if(answer.handoff) options.push(`<button class="primary small" data-act="contact">${ic('bell',16)}${t('转到前台','Ask the front desk')}</button>`)
  if(taxi) options.push(mini('taxi'))
  if(route && (!budget || time)) options.push(mini('route',time))
  if(building) options.push(mini('building'))
  if(!options.length) {
    if(/wifi|wi-fi|无线|网络|早餐|入住|退房|check|breakfast/i.test(q)) options.push(`<button class="pill" data-act="guide">${ic('book',16)}${t('住宿须知','Stay guide')}</button>`)
    else options.push(mini('taxi'))
  }
  if (options.length<2 && !answer.handoff) options.push(chip(building?t('还有什么建筑特色？','What architectural details should I look for?'):route?t('附近有什么特色小吃？','What local food should I try?'):t('巴公房子有什么故事？','What’s the story behind Bagong House?')))
  return `<div class="actions">${options.join('')}</div>`
}
function turn(item,i) {
  if(item.role==='user') return `<article class="bubble mine"><div class="copy">${esc(item.text)}</div></article>`
  const refs = (item.sources||[]).filter(x=>/^https?:\/\//i.test(x.url))
  return `<article class="answer"><small>${ic('building',18)} ${t('随身礼宾','Concierge')} · ${item.mode==='ai'?t('AI 回答','AI response'):t('礼宾指南','Guest guide')}</small>
    <div class="copy">${esc(item.text)}</div>
    ${refs.length?`<div class="refs">${t('出处','Sources')} ${refs.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)} ${ic('external',14)}</a>`).join('')}</div>`:''}
    ${i===chat.length-1?follow(chat[i-1]?.text||'',item):''}</article>`
}
function conversation() {
  main.innerHTML=`<section class="thread"><div class="bar"><button class="plain" data-act="home">${ic('back')}${t('首页','Home')}</button><h2>${t('随身礼宾','Concierge')}</h2>
  <button class="textlink" data-act="erase" ${pending?'disabled':''}>${t('清空对话','Clear chat')}</button></div>
  <div class="stream" aria-live="polite">${chat.map(turn).join('')}
  ${pending?`<div class="thinking"><span class="spin"></span>${t('正在为您查找…','Looking that up…')}</div>`:''}
  ${!chat.length ? `<div class="actions">${questions().map(([,q])=>chip(q)).join('')}</div>`:''}</div></section>`
}
function replyLanguage(text) {
  if(/用英语|用英文|in English\b/i.test(text))return 'en'
  if(/用中文|in Chinese\b/i.test(text))return 'zh'
  const rest=text.replace(/巴公房子|巴公饭店|武汉巴公|巴公|汉口火车站|武汉天河机场|黎黄陂路|江汉路|汉口江滩|武汉|汉口|武昌|汉阳/g,' ')
  const chinese=rest.match(/[\u3400-\u9fff]/g)
  if(chinese){
    const english=rest.match(/[a-z]+/ig)||[]
    if(english.length>=2 && /\b(?:how|where|when|what|is|are|can|could|will|would|please|does|do|which|who|why)\b/i.test(rest) && english.length>=chinese.length/2)return 'en'
    return 'zh'
  }
  if(/[a-z]{3}/i.test(text)&&!/^\s*(wi[ -]?fi|wlan|bagong)(\s|[?！!？.])*$/i.test(text))return 'en'
  return /[\u3400-\u9fff]/.test(text)?'zh':lang
}
async function ask(text) {
  text = text.trim()
  if(!text)return
  if(pending){
    toast(t('正在处理上一条问题，请稍后再问。','Just finishing your previous question. Please try again in a moment.'))
    nav('chat')
    return
  }
  if(sensitive(text))return toast(privacy())
  if (text.length>500) return toast(t('问题请控制在 500 字内。','Please keep your question under 500 characters.'))
  hide()
  drafts.ask=''
  const history = chat.slice(-6).filter(item=>!sensitive(item.text)).map(({role,text})=>({role,text}))
  chat.push({role:'user',text})
  pending=true
  if(page()!=='chat') location.hash='chat'
  render()
  try {
    const reply=await api('guest/ask',{text,lang:replyLanguage(text),history})
    chat.push({...reply,role:'assistant',text:reply.answer})
    chat=chat.slice(-60)
    localStorage.setItem('bagong-chat',JSON.stringify(chat))
  }catch(err){
    chat.pop()
    if(!drafts.ask)drafts.ask=text
    toast(err.message)
  }finally{
    pending=false
    if(page()==='chat') render()
    else if(page()==='home') bottom()
  }
}
function guide(){
  const c = data.config
  if(!c) return toast(t('暂时无法获取须知，请稍后再试。','The guide is unavailable. Please try again.'))
  const rows=[
    [t('入住 / 退房','Check-in / out'),c.checkin+' / '+c.checkout],
    [t('早餐','Breakfast'),c.breakfast+' · '+t(c.place,c.placeEn)],
    ['Wi-Fi',c.wifi],[t('无线密码','Password'),c.password],[t('客房电话拨前台','From your room'),t('拨 ','Dial ')+c.phone]
  ]
  sheet(t('住宿须知','Stay guide'),`<p class="muted">${t('演示用自拟须知，实际安排请以酒店确认为准。','Sample house rules for this demo. Please confirm arrangements with the hotel.')}</p>
    <dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    <p class="copy">${esc(t(c.notice,c.noticeEn))}</p><div class="between">${pairLink()}${contact()}</div>`)
}
function pair(){
  if(!data.code) return toast(t('正在连接，请稍后重试。','Connecting. Please try again shortly.'))
  sheet(t('前台配对与演示','Pair a front desk'),`<p>${t('先发送一条前台请求。在同一浏览器打开前台工作台，选择「连接本机住客」即可接单。','Send a request first. In this browser, open the front desk and select “Connect this guest” to respond.')}</p>
  <p>${t('换一台设备演示时，访问下方网址并输入配对码。配对后可查看和回复本次入住的全部服务消息、修改住宿须知。','On another device, visit the address below and enter your code. It gives access to all your service messages and lets the desk update your stay guide.')}</p>
  <a class="url" target="_blank" rel="noopener" href="/desk">${esc(location.origin)}/desk</a>
  <details class="code"><summary>${t('显示配对码 · 仅向可信人员提供','Reveal pairing code · Keep private')}</summary><b>${esc(data.code)}</b><button class="iconbtn" data-act="copy" aria-label="${t('复制配对码','Copy pairing code')}">${ic('copy')}</button></details>
  <a class="primary full" target="_blank" rel="noopener" href="/desk">${t('打开前台工作台','Open front desk')} ${ic('external',18)}</a>`)
}
function contactForm(){
  const last = page()==='chat'?chat.findLast(x=>x.role==='user')?.text:''
  const text = $('#ask textarea')?.value.trim() || last || ''
  const kind = /打扫|清洁|清扫|clean/i.test(text)?'housekeeping':/坏|修|漏|空调|broken|working|repair/i.test(text)?'repair':/毛巾|牙刷|枕头|送|towel|toothbrush|pillow/i.test(text)?'supplies':'other'
  sheet(t('联系前台','Contact the front desk'),`<form class="fields" id="request">
   <p class="muted">${t('演示前台。仅发送下方内容，请勿填写证件信息。','Demo front desk. Only the details below are shared. Please leave out ID or passport information.')}</p>
   <div class="columns"><label>${t('服务类型','Request type')}<select name="kind">${Object.entries(kinds()).map(([k,v])=>`<option value="${k}" ${kind===k?'selected':''}>${v}</option>`).join('')}</select></label>
   <label>${t('房号（选填）','Room (optional)')}<input name="room" autocomplete="off" placeholder="${t('如 302','e.g. 302')}" maxlength="12" pattern="[A-Za-z0-9\\-]{1,12}"></label></div>
   <label>${t('需要什么帮助？','How can we help?')}<textarea name="text" required rows="4" maxlength="500" placeholder="${t('例如，麻烦送两条浴巾。','Could I have two more bath towels?')}">${esc(text)}</textarea></label>
   <button class="primary full" ${posting?'disabled':''}>${ic('bell')}${t('确认发送给前台','Send to front desk')}</button></form>
   <div class="between">${pairLink()}<button class="textlink" data-act="inbox">${t('查看服务消息','View requests')}</button></div>`)
}
function inbox(){
  const last=chat.findLast(x=>x.role==='user')
  sheet(t('我的消息','Messages'),`
    <button class="row" data-act="chat">${ic('building',27)}<span><b>${t('随身礼宾','Concierge')}</b><small>${esc(last?.text || t('入住、交通、街区历史…','Your stay, transport and local history…'))}</small></span>${ic('angle')}</button>
    <div class="between"><h3>${t('前台服务','Front desk')}</h3><button class="textlink" data-act="contact">＋ ${t('新请求','New request')}</button></div>
    <div id="tickets"></div><div class="between">${pairLink()}</div>`)
  ticketList()
}
function ticketList(){
  if(!$('#tickets')) return
  $('#tickets').innerHTML=data.tickets.map(o=>{
    const m=data.messages.findLast(m=>m.ticketId===o.id)
    return `<button class="row" data-page="${esc(o.id)}"><span><b>${kinds()[o.kind]} ${badge(o.unread)}</b><small>${esc(m?.[lang]||m?.text)}</small><small>${esc(o.number)} · ${clock(o.updatedAt,true)}</small></span>${state(o)}${ic('angle')}</button>`
  }).join('')||`<p class="muted">${t('暂无服务消息。前台回复会显示在这里。','No requests yet. Replies from the desk will appear here.')}</p>`
}
function rating(){
  if(!current())return
  sheet(t('评价本次服务','Rate your service'),`<form class="fields" id="rate"><p>${t('这次服务让您满意吗？','How was your experience?')}</p><div class="stars">${[1,2,3,4,5].map(i=>`<label><input name="rating" type="radio" value="${i}" aria-label="${i}" required><span>★</span></label>`).join('')}</div>
    <label>${t('留言（选填）','Comment (optional)')}<textarea rows="3" name="comment" maxlength="300"></textarea></label>
    <button class="primary">${t('提交评价','Submit rating')}</button></form>`)
}
function ticketBody(){
  const o=current()
  if(!o || !$('#threadBody'))return
  const messages = data.messages.filter(m=>m.ticketId===o.id).map(message).join('')
  $('#threadBody').innerHTML=`<div class="summary">${state(o)} ${esc(o.number)} ${o.room?' · '+t('房间 ','Room ')+esc(o.room):''} ${pairLink()}</div>
    ${messages}
    ${o.status==='done'?o.rating?ratingView(o):`<div class="rated"><button class="primary small" data-act="rate">${t('评价本次服务','Rate your service')}</button><small>${t('继续发送消息会重新开启请求。','Sending a message will reopen your request.')}</small></div>`:''}`
  markRead()
}
async function markRead(){
  const o=current()
  if(!o?.unread || document.hidden || box.open)return
  try{await api('guest/read',{ticketId:o.id}); if(o===current()){o.unread=0;header()}}catch{}
}
function bottom(){
  const o=current()
  dock.innerHTML=`<div class="wrap"><div class="barbox">${o?composer('reply',t('回复前台…','Reply to front desk…'),drafts[page()],posting):composer('ask',matchMedia('(max-width:780px)').matches?t('问问随身礼宾…','Ask the concierge…'):t('问问礼宾，关于入住、街区或这栋老房子…','Ask about your stay, the neighbourhood or the building…'),drafts.ask,pending)+contact()}</div>
  <div class="foot">${offline?t('连接中断，正在重试…','Offline. Reconnecting…'):t('住宿须知为自拟示例 · 请勿发送证件信息','Sample stay guide · Please keep ID details private')}${o?'':pairLink()}</div></div>`
}
function scrollEnd(){requestAnimationFrame(()=>window.scrollTo(0,document.body.scrollHeight))}
function render(){
  header()
  const o=current()
  if(page()==='chat')conversation()
  else if(page()==='home')home()
  else if(o) {
    main.innerHTML=`<section class="thread"><div class="bar"><button class="plain" data-act="inbox">${ic('back')}${t('消息','Messages')}</button><h2>${kinds()[o.kind]}</h2><button class="textlink" data-act="home">${t('首页','Home')}</button></div><div id="threadBody" class="stream" aria-live="polite"></div></section>`
    ticketBody()
  } else if(!data.code) main.innerHTML=`<div class="thinking">${t('正在加载…','Loading…')}</div>`
  else {nav('home');return}
  bottom()
  if(page()==='home')window.scrollTo(0,0)
  else scrollEnd()
}
async function refresh() {
  const id=++refreshing
  try{
    const next=await api('guest')
    if(id!==refreshing)return
    const wasOffline=offline
    offline=false
    if(wasOffline)bottom()
    if(JSON.stringify(next)===JSON.stringify(data)){markRead();return}
    const previous=current()
    data=next
    header()
    if(box.open)ticketList()
    if(!['home','chat'].includes(page())&&!previous)render()
    else if(current()){
      const nearEnd = document.documentElement.scrollHeight-window.innerHeight-window.scrollY<100
      ticketBody()
      if(nearEnd)scrollEnd()
    }
  }catch{
    if(id===refreshing&&!offline){offline=true;bottom()}
  }
}
document.addEventListener('input',e=>{
  if(e.target.matches('#ask textarea'))drafts.ask=e.target.value
  if(e.target.matches('#reply textarea'))drafts[page()]=e.target.value
})
document.addEventListener('submit',async e=>{
  const form=e.target
  if(!['request','ask','rate','reply'].includes(form.id))return
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(form))
  if(form.id==='ask') return ask(fields.text)
  if(posting)return
  if(Object.values(fields).some(sensitive))return toast(privacy())
  if('text' in fields&&!fields.text.trim())return toast(t('请先填写内容','Please write a message.'))
  const where=page()
  const button=form.querySelector('button')
  const label=button.innerHTML
  posting=button.disabled=true
  form.querySelectorAll('textarea,input,select').forEach(f=>f.disabled=true)
  button.innerHTML='<span class="spin"></span>'
  try{
    if(form.id==='request'){
      const result=await sendOnce('guest/ticket',fields)
      if(!data.tickets.some(o=>o.id===result.ticket.id))data.tickets.unshift(result.ticket)
      if(!data.messages.some(m=>m.id===result.message.id))data.messages.push(result.message)
      if(box.open && form.isConnected && where===page()){
        hide()
        drafts.ask=''
        nav(result.ticket.id)
      }else if(box.open)ticketList()
      toast(t('已发给演示前台','Sent to the demo desk.'))
    } else {
      if(form.id==='rate'){
        const result=await api('guest/rate',{...fields,rating:Number(fields.rating),ticketId:where})
        if(current()?.id===where)Object.assign(current(),result.ticket)
        if(form.isConnected)hide()
        toast(t('感谢您的评价','Thank you for your feedback.'))
      }else {
        const result=await sendOnce('guest/message',{...fields,ticketId:where})
        if(!data.messages.some(m=>m.id===result.message.id))data.messages.push(result.message)
        if(drafts[where]===fields.text){
          drafts[where]=''
          if(page()===where && $('#reply textarea')){
            $('#reply textarea').value=''
            $('#reply textarea').rows=1
          }
        }
      }
      if(where===page()){ticketBody();scrollEnd()}
    }
    refresh()
  }catch(err){toast(err.message)}
  finally {
    posting=button.disabled=false
    button.innerHTML=label
    form.querySelectorAll('textarea,input,select').forEach(f=>f.disabled=false)
    const reply=$('#reply button')
    if(reply){reply.disabled=false;reply.innerHTML=ic('up',23)}
    if($('#request button'))$('#request button').disabled=false
  }
})
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act],[data-ask],[data-page],[data-tool]')
  if(!el||el.disabled)return
  const {act,ask:q,page:where,tool,minutes}=el.dataset
  if(q)return ask(q)
  if(where){hide();nav(where);return}
  if(tool){
    try{
      const {openExplore}=await import('./explore.js')
      openExplore(tool,lang,(text,fromLanguage)=>{
        if(fromLanguage&&fromLanguage!==lang)switchLanguage()
        ask(text)
      },Number(minutes)||undefined)
    }catch(err){console.error(err);toast(t('暂时无法打开，请稍后再试。','Unable to open. Please try again.'))}
    return
  }
  switch(act){
    case 'lang':switchLanguage();render();break
    case 'inbox':inbox();break
    case 'guide':guide();break
    case 'contact':contactForm();break
    case 'pair':pair();break
    case 'copy':try{await navigator.clipboard.writeText(data.code);toast(t('已复制配对码','Pairing code copied.'))}catch{toast(t('请长按选择并复制配对码','Select and copy the pairing code.'))}break
    case 'home':case 'chat':hide();nav(act);break
    case 'rate':rating();break
    case 'erase':sheet(t('清空礼宾对话？','Clear concierge chat?'),`<p>${t('仅清空本机的礼宾对话，前台服务消息将保留。','This clears concierge chat on this device. Front desk messages are kept.')}</p><button class="primary full" data-act="delete">${t('确认清空','Clear chat')}</button>`);break
    case 'delete':chat=[];localStorage.removeItem('bagong-chat');hide();nav('home');break
  }
})
window.addEventListener('hashchange',()=>{hide();render()})
document.addEventListener('translated',refresh)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
render()
refresh()
setInterval(()=>{if(!document.hidden)refresh()},4000)
