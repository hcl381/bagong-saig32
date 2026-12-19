const staff = document.body.classList.contains('staff')
const langKey = 'bagong-lang' + (staff ? '-desk' : '')
export let lang = localStorage.getItem(langKey) || (navigator.language.startsWith('zh') ? 'zh' : 'en')
export const t = (zh, en) => lang === 'zh' ? zh : en
function setLang() { document.documentElement.lang = t('zh-CN','en') }
setLang()
export function switchLanguage() {
  lang = t('en','zh')
  setLang()
  localStorage.setItem(langKey,lang)
}
export const $ = s => document.querySelector(s)
export const esc = s => String(s ?? '').replace(/[&<>"']/g,x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const clock = (iso,date=false) => new Date(iso).toLocaleString(t('zh-CN','en-GB'),{hour:'2-digit',minute:'2-digit',hourCycle:'h23',...(date ? {month:'short',day:'numeric'} : {})})
export function sensitive(input){
  const normal=input.normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g,'')
  const compact=normal.replace(/[\s.·_—–-]/g,'')
  const identity=/(?:证件|身份[證証证]|护照|護照|通行证|驾照|签证|passport|identification|identity\s*(?:card)?|\bid\b|visa|driv\w*\s+licen[cs]e)/i
  if(identity.test(normal)){
    if(/https?:\/\/|www\.|\.(?:jpg|jpeg|png|gif|webp|pdf|heic)|(?:照片|扫描件|复印件|影像|号码?)\s*(?:是|为|如下|在此|见|附)|(?:号码?|照片|扫描件)\s*[=:：#]|(?:number|no\.?|copy|scan|image|photo|details)\s*(?:is|are|below|here|[:=#])\s*\S/i.test(normal))return true
    if(/(?:护照|護照|证件|身份证|签证|通行证)(?:号码?|信息)?\s*(?:是|为|如下)?\s*[a-z0-9-]{3,}|(?:passport|identity card|\bid\b|visa)\s*(?:no\.?|number|details|code|#)?\s*(?:is|are|=|:|#)?\s*[a-z0-9_-]{0,15}\d[a-z0-9_-]{0,15}\b/i.test(normal))return true
    if(/(?:passport|identification|identity card|\bid\b|护照|证件|身份证).{0,40}(?:date of birth|surname|full name|nationality|issued|expiry|expires|出生日期|有效期|签发|姓名|国籍)\s*[:：=]/i.test(normal))return true
  }
  return /\b\d{2}[a-z]{2}\d{5}\b|\d{9}|[a-z]{1,3}\d{7,9}|[a-z]\d{5,7}\([0-9a]\)|[a-z]\d{2}[a-z]\d{5}/i.test(compact) ||
    /(?:证件|身份[証证]|护照|護照|通行证|驾照|签证|passport|identification|identity\s*(?:card)?|\bid\b|visa|driv\w*\s+licen[cs]e).{0,36}?(?:\d[\s.\-_A-Z]*){3}/is.test(normal) ||
    /(?:证件|身份证|护照|護照)(?:号码?|信息|照片|扫描件)?\s*[：:=#]\s*\S|(?:passport|id\s*card|identity\s*document)\s*(?:no\.?|number|#|details)?\s*[:=#]\s*\S|[PVI]<[A-Z]{3}|data:\s*\w+\/|base64,/i.test(normal)
}
// Shared by the mobile and desktop guest pages.
export function replyLanguage(text) {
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
export const guessKind = text => /打扫|清洁|清扫|clean/i.test(text)?'housekeeping':/坏|修|漏|空调|broken|working|repair/i.test(text)?'repair':/毛巾|牙刷|枕头|送|towel|toothbrush|pillow/i.test(text)?'supplies':'other'
export const privacy = () => t('请移除证件号码、照片或链接后再发送。','Please remove ID or passport details, images and links before sending.')
export function guestKey(){
  let key = localStorage.getItem('bagong-guest')
  if (!key) {
    key = crypto.randomUUID()
    localStorage.setItem('bagong-guest',key)
  }
  return key
}
export async function api(path,data,key = staff ? sessionStorage.getItem('bagong-desk') : guestKey()) {
  let res, body
  const controller = new AbortController()
  const timeout = setTimeout(()=>controller.abort(),30000)
  try {
    res = await fetch('/api/'+path, {method:data?'POST':'GET',signal:controller.signal, cache:'no-store', headers:{Authorization:'Bearer '+key,...(data && {'Content-Type':'application/json'})},body:data ? JSON.stringify(data) : undefined})
    body = await res.json()
  } catch {
    throw new Error(t('连接中断，请检查网络后重试。','Connection lost. Check your network and try again.'))
  } finally { clearTimeout(timeout) }
  if (!res.ok) {
    const err = new Error(t(body.messageZh,body.error) || t('操作失败，请重试','Something went wrong. Please try again.'))
    err.status = res.status
    throw err
  }
  return body
}
// Keep a receipt key across lost responses and tab reloads, without storing the message body.
export async function sendOnce(path,fields){
  const token=staff?sessionStorage.getItem('bagong-desk'):guestKey()
  const body={...fields,text:fields.text.trim()}
  const data=new TextEncoder().encode(JSON.stringify([token,path,body]))
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
  const slot='bagong-pending-'+btoa(String.fromCharCode(...digest))
  const requestId=sessionStorage.getItem(slot)||crypto.randomUUID()
  sessionStorage.setItem(slot,requestId)
  try {
    const result=await api(path,{...body,requestId},token)
    if(!result.message?.id||!result.ticket?.id)throw new Error()
    sessionStorage.removeItem(slot)
    return result
  }catch(err){
    if(err.status && err.status<500)throw err
    throw new Error(t('未收到发送确认。保留原内容重试即可，也可在消息中查看。','Delivery unconfirmed. Retry with the same details or check your messages.'))
  }
}
let toastTimer
export function toast(msg) {
  clearTimeout(toastTimer)
  const el = $('#toast')
  const host = $('#sheet[open]') || document.body
  host.append(el)
  el.textContent = msg
  toastTimer = setTimeout(()=>el.textContent='',3800)
}
export function sheet(title,html) {
  const box = $('#sheet')
  if ($('#toast').parentNode===box) document.body.append($('#toast'))
  box.innerHTML = '<div class="sheet-head"><h2 id="sheetTitle">'+esc(title)+'</h2><button class="iconbtn" data-act="close" aria-label="'+t('关闭','Close')+'">'+ic('x')+'</button></div>'+html
  box.setAttribute('aria-labelledby','sheetTitle')
  if (!box.open) box.showModal()
  box.scrollTop = 0
}
$('#sheet').addEventListener('close',()=>{if($('#sheet #toast')){document.body.append($('#toast'));$('#toast').textContent=''}})
$('#sheet').addEventListener('click', e=>{
  const rect = $('#sheet').getBoundingClientRect()
  if (e.target.closest('[data-act="close"]') || (e.target === $('#sheet') && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom))) $('#sheet').close()
})
const paths={
  x:'M6 6l12 12M6 18L18 6',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  back:'M20 12H4m6-6-6 6 6 6',
  up:'M12 20V4m-7 7 7-7 7 7',
  angle:'m9 6 6 6-6 6',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2C6 6 6 18 12 22c6-4 6-16 0-20Z',
  mail:'M2.5 5.5h19v14h-19zm0 0 9.5 8 9.5-8',
  book:'M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1v14',
  key:'M13.5 10a5.5 5.5 0 1 0-1-5L2 15.5V21h5v-3h3v-3l4-4zM17 6h.1',
  cup:'M3 9h14v4a7 7 0 0 1-14 0Zm14 1h2a3 3 0 0 1 0 6h-2M2 21h17M7 2c-2 2 2 2 0 4m5-4c-2 2 2 2 0 4',
  building:'M2 21h20M4 21V10a8 8 0 1 1 16 0v11M9 21V11a3 3 0 1 1 6 0v10M9 13h6M12 8v13',
  pin:'M20 10q0 4-8 12Q4 14 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16.5 7.5 14 14l-6.5 2.5L10 10zM10 10l4 4',
  bell:'M3 17a9 9 0 0 1 18 0ZM1 20h22M12 8V5M10 5h4',
  chat:'M21 11a9 8 0 1 0-16 5l-1 5 5-2.5A9 8 0 0 0 21 11ZM8 10h8M8 14h5',
  copy:'M8 8h13v13H8ZM16 5V3H3v13h2',
  wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M8.5 16q3.5-3 7 0M12 20h.1',
  check:'M4 12l5 5L20 6',
  external:'M8 5H4v15h15v-4M11 13l9-9m-8 0h8v8',
  send:'M3 3l18 9-18 9 3-9zm3 9h15',
  spark:'M12 1c0 7 4 11 11 11-7 0-11 4-11 11 0-7-4-11-11-11C8 12 12 8 12 1Z',
  home:'M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5',
  phone:'M7 2h10v20H7zM11 18h2',
  desktop:'M2 4h20v13H2zM8 21h8M12 17v4'
}
export const ic = (name,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>'
export const brand = () => `<a class="brand" href="${staff?'/desk':location.pathname.startsWith('/web')?'/web':'/'}"><svg width="42" height="49" aria-hidden="true" viewBox="0 0 40 48" fill="none" stroke="currentColor" stroke-width="1.45">
<path d="M1 45h38M4 42V20a16 16 0 0 1 32 0v22M8 42V20a12 12 0 0 1 24 0v22M8 21h24M8 24h24M20 8v34M12 24v18M28 24v18M4 32h4m24 0h4M4 34h4m24 0h4M8 33h24M20 21 10 13m10 8 10-8M2 20h5m26 0h5M1 24h7m24 0h7M2 42h36"/>
<path fill="currentColor" d="M18 2h4l-1 6h-2z"/></svg><span>巴公 1910<small>BAGONG 1910</small></span></a>`
export const langBtn = () => `<button class="plain language" data-act="lang">${ic('globe',18)}${t('English','中文')}</button>`
export const kinds = () => ({housekeeping:t('客房清洁','Housekeeping'),repair:t('设施报修','Maintenance'),supplies:t('补充用品','Room supplies'),other:t('其他咨询','General help')})
export const states = () => ({open:t('待接单','Waiting'),working:t('处理中','In progress'),done:t('已完成','Completed')})
export const state = ticket => `<span class="state ${esc(ticket.status)}">${states()[ticket.status]}</span>`
export const badge = count => count ? `<i class="badge">${count}</i>` : ''
export const countUnread = tickets => tickets.reduce((a,b)=>a+b.unread,0)
// Browser-only previews stay in this page's memory. Never write them back to a ticket.
const previews=new Map()
function previewText(value){
  return `<div class="device-preview"><small>${t('设备译文 · 仅本机可见','On-device translation · Only visible here')}</small><div class="copy">${esc(value)}</div></div>`
}
async function translateHere(button){
  const Translator=window.Translator
  if(!Translator?.availability || !Translator?.create)return false
  const sourceLanguage=button.dataset.source
  const targetLanguage=sourceLanguage==='en'?'zh':'en'
  const pair={sourceLanguage,targetLanguage}
  const original=button.closest('article').querySelector('.copy').textContent
  let translator
  try {
    const ready=await Promise.race([Translator.availability(pair),new Promise(resolve=>setTimeout(()=>resolve('unavailable'),1200))])
    if(ready!=='available')return false
    const signal=AbortSignal.timeout(6500)
    translator=await Translator.create({...pair,signal})
    const text=(await translator.translate(original,{signal})).trim()
    if(!text||text===original)return false
    previews.set(button.dataset.retry,text)
    for(const retry of document.querySelectorAll('[data-retry]')){
      if(retry.dataset.retry===button.dataset.retry)retry.closest('small').outerHTML=previewText(text)
    }
    return true
  }catch{return false}
  finally{translator?.destroy?.()}
}
export function message(m) {
  const mine = m.from === (staff?'desk':'guest')
  const translation = m[lang]
  const changed = translation && translation.trim() !== m.text.trim()
  const sender = mine ? t('我','You') : (staff ? t('住客','Guest') : t('酒店前台','Front desk'))
  const target = changed && !mine
  const display = target ? translation : m.text
  const alternate = target ? m.text : (m.zh===m.text?m.en:m.zh)
  return `<article class="bubble ${mine?'mine':''}"><small>${sender} · ${clock(m.createdAt,true)} ${mine && m.read ? t(' · 已读',' · Read') : ''}</small><div class="copy">${esc(display)}</div>
    ${alternate && alternate!==display ? `<details><summary>${target?t('译文 · 查看原文','Translated · Show original'):t('查看翻译','Show translation')}</summary><div class="copy">${esc(alternate)}</div></details>` : previews.has(m.id) ? previewText(previews.get(m.id)) : !m.zh || !m.en ? `<small>${t('暂无翻译 · 显示原文','Translation unavailable · Original shown')} <button class="retry" data-source="${m.zh?'zh':'en'}" data-retry="${esc(m.id)}" data-ticket="${esc(m.ticketId)}">${t('重新翻译','Retry translation')}</button></small>` : ''}</article>`
}
export const ratingView = ticket => `<div class="rated"><b>${t('住客评价','Guest rating')} · ${ticket.rating}/5</b> ${esc(ticket.comment)}</div>`
export function composer(id,hint,value='',busy=false) {
  return `<form id="${id}" class="composer"><textarea rows="1" name="text" maxlength="500" placeholder="${esc(hint)}" aria-label="${esc(hint)}" required>${esc(value)}</textarea><button aria-label="${t('发送','Send')}" class="send" ${busy?'disabled':''}>${busy?'<span class="spin"></span>':ic('up',23)}</button></form>`
}
document.addEventListener('keydown',e=>{
  if(e.key==='Enter' && !e.shiftKey && !e.isComposing && e.target.closest('.composer textarea') && !e.target.form.querySelector('button').disabled){
    e.preventDefault()
    e.target.form.requestSubmit()
  }
})
document.addEventListener('input',e=>{
  if(e.target.closest('.composer textarea')) {
    e.target.rows = 1
    e.target.rows = Math.min(4,Math.max(1,Math.floor(e.target.scrollHeight/24)))
  }
})
document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-retry]')
  if(!button||button.disabled)return
  const original=button.textContent
  button.disabled=true
  button.textContent=t('翻译中…','Translating…')
  try{
    if(await translateHere(button))return
    if(!button.isConnected)return
    const {message}=await api((staff?'desk':'guest')+'/translate',{ticketId:button.dataset.ticket,messageId:button.dataset.retry})
    if(!message?.zh||!message?.en)toast(t('翻译暂不可用，已保留原文。','Translation unavailable. The original is still here.'))
    else document.dispatchEvent(new Event('translated'))
  }catch(err){toast(err.message)}
  finally{button.disabled=false;button.textContent=original}
})
