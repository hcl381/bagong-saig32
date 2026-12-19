const uuidPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const defaults={
  wifi:'Bagong1910-Guest',password:'Welcome1910',breakfast:'07:00–10:00',place:'一楼餐厅',
  placeEn:'Ground floor restaurant',checkin:'14:00',checkout:'12:00',phone:'0',notice:'',noticeEn:''
}
const schema=[
  'CREATE TABLE IF NOT EXISTS stays (owner TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL)',
  'CREATE TABLE IF NOT EXISTS settings (scope TEXT PRIMARY KEY, config TEXT NOT NULL)',
  "CREATE TABLE IF NOT EXISTS tickets (id TEXT PRIMARY KEY, owner TEXT NOT NULL, number TEXT NOT NULL, room TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL, rating INTEGER, comment TEXT NOT NULL DEFAULT '')",
  'CREATE INDEX IF NOT EXISTS byStay ON tickets(owner,updatedAt)',
  'CREATE TABLE IF NOT EXISTS msgs (id TEXT PRIMARY KEY, ticketId TEXT NOT NULL REFERENCES tickets(id), sender TEXT NOT NULL, text TEXT NOT NULL, zh TEXT NOT NULL, en TEXT NOT NULL, createdAt TEXT NOT NULL, seen INTEGER NOT NULL DEFAULT 0)',
  'CREATE INDEX IF NOT EXISTS chat ON msgs(ticketId,createdAt)',
  'CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, expires INTEGER NOT NULL, n INTEGER NOT NULL)'
]
let activeDB
async function initialize(db){
  if(activeDB===db)return
  await db.batch(schema.map(sql=>db.prepare(sql)))
  activeDB=db
}
async function digest(value){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
}
async function rate(db,req,action,max){
  const now=Math.floor(Date.now()/60000)
  const id=await digest(action+':'+now+':'+(req.headers.get('CF-Connecting-IP')||'local'))
  const count=await db.prepare('INSERT INTO limits(k,expires,n) VALUES(?,?,1) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n').bind(id,now+1).first()
  check(count.n<=max,429,'Please try again in a minute.','操作较频繁，请稍后重试。')
  if(Math.random()<0.03)await db.prepare('DELETE FROM limits WHERE expires<=?').bind(now).run()
}
async function identity(req,env,role){
  const db=env.DB
  const token=req.headers.get('Authorization')?.match(/^Bearer ([^\s]{1,160})$/i)?.[1]
  const authError=[401,'Please check your pairing code.','请检查配对码。']
  check(token,...authError)
  if(role==='guest'){
    check(uuidPattern.test(token),401,'Please refresh the guest page.','请刷新住客页。')
    const owner=await digest(token.toLowerCase())
    let stay=await db.prepare('SELECT code FROM stays WHERE owner=?').bind(owner).first()
    if(!stay){
      await rate(db,req,'new-stay',40)
      const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
      const code=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>alphabet[n%32]).join('').match(/.{4}/g).join('-')
      await db.prepare('INSERT INTO stays (owner,code) VALUES(?,?) ON CONFLICT(owner) DO NOTHING').bind(owner,code).run()
      stay=await db.prepare('SELECT code FROM stays WHERE owner=?').bind(owner).first()
    }
    return {role,owner,code:stay.code}
  }
  if(env.DESK_KEY&&env.DESK_KEY.length>=12&&await digest(token)===await digest(env.DESK_KEY))return {role,owner:'*',admin:true}
  const key=token.toUpperCase().replaceAll('-','')
  const stay=/^[A-Z2-9]{12}$/.test(key)&&await db.prepare('SELECT owner FROM stays WHERE code=?').bind(key.match(/.{4}/g).join('-')).first()
  if(!stay){await rate(db,req,'bad-code',20);check(false,...authError)}
  return {role,owner:stay.owner,admin:false}
}
function settingQuery(db,owner){
  return db.prepare("SELECT config FROM settings WHERE scope IN (?, '*') ORDER BY (scope='*') LIMIT 1").bind(owner)
}
function unpack(row){
  return row?{...defaults,...JSON.parse(row.config)}:{...defaults}
}
function configOf(data){
  const config={}
  for(const key of Object.keys(defaults)){
    const note=key.startsWith('notice')
    config[key]=publicText(data[key],note?500:100,note?0:1)
  }
  return config
}
const ticketFields='id,number,room,kind,status,createdAt,updatedAt,rating,comment'
function decodeMessage({sender,seen,...msg}){return {...msg,from:sender,read:!!seen}}
async function snapshot(db,{role,owner,admin,code}){
  const where=admin?'':' WHERE owner=?'
  const scoped=sql=>admin?db.prepare(sql):db.prepare(sql).bind(owner)
  const [cfg,ts,ms]=await db.batch([
    settingQuery(db,owner),
    scoped('SELECT '+ticketFields+' FROM tickets'+where+' ORDER BY updatedAt DESC,rowid DESC'),
    scoped('SELECT m.* FROM msgs m JOIN tickets t ON t.id=m.ticketId'+where+' ORDER BY m.createdAt,m.rowid')
  ])
  const messages=ms.results.map(decodeMessage)
  const unread=new Map()
  for(const m of messages)if(!m.read&&m.from!==role)unread.set(m.ticketId,(unread.get(m.ticketId)||0)+1)
  const tickets=ts.results.map(t=>({...t,unread:unread.get(t.id)||0}))
  return {code,admin,config:unpack(cfg.results[0]),tickets,messages}
}
// Scope the retry key to the caller and action. Only a successful atomic write
// reserves the id, so an interrupted request may be safely submitted again.
async function messageIdFor(user,action,requestId){
  if(!requestId)return crypto.randomUUID()
  const h=await digest([user.owner,user.role,action,requestId.toLowerCase()].join('/'))
  return [h.slice(0,8),h.slice(8,12),'4'+h.slice(13,16),'a'+h.slice(17,20),h.slice(20,32)].join('-')
}
async function previousWrite(db,mid,data,create){
  const prior=await db.prepare('SELECT * FROM msgs WHERE id=?').bind(mid).first()
  if(!prior)return null
  const ticket=await db.prepare('SELECT '+ticketFields+' FROM tickets WHERE id=?').bind(prior.ticketId).first()
  check(prior.text===data.text.trim()&&(create?
    ticket.kind===data.kind&&ticket.room===(data.room||'').trim():prior.ticketId===data.ticketId),
    409,'Request already used. Please send your updated message separately.','原请求已保存。请单独发送修改后的消息。')
  return {ticket,message:decodeMessage(prior)}
}
async function post(req,env,user,action,data){
  const db=env.DB,{role,owner,admin}=user
  const desk=role==='desk'
  if(desk)for(const value of Object.values(data)){
    if(typeof value==='string')check(!/(?:发送|传|拍照|提供|填写|发给|给我|索取|登记).{0,20}(?:证件|身份证|护照)|(?:证件|身份证|护照).{0,20}(?:发给|上传|照片|号码)|(?:send|share|upload|give|need|provide|tell|show).{0,30}(?:passport|\bid\b|identity document)|(?:passport|id card).{0,12}(?:number|photo|copy)/i.test(value),422,'Please do not request identity details.','请勿在线索取证件信息。')
  }
  await rate(db,req,action,action==='read'?150:action==='ask'?60:35)
  if(desk&&action==='config'){
    const config=configOf(data)
    await db.prepare('INSERT INTO settings(scope,config) VALUES(?,?) ON CONFLICT(scope) DO UPDATE SET config=excluded.config').bind(owner,JSON.stringify(config)).run()
    return {config}
  }
  if(!desk&&action==='ask'){
    const text=publicText(data.text)
    check(['en','zh'].includes(data.lang))
    return answerQuestion(env,unpack(await settingQuery(db,owner).first()),text,data.lang,(data.history||[]).slice(-6))
  }
  const create=!desk&&action==='ticket'
  const id=create?crypto.randomUUID():data.ticketId
  if(!create){
    check(id)
    const ticket=await db.prepare("SELECT id FROM tickets WHERE id=? AND (owner=? OR ?='*')").bind(id,owner,owner).first()
    check(ticket,404,'Request not found.','未找到该工单。')
  }
  const getTicket=db.prepare('SELECT '+ticketFields+' FROM tickets WHERE id=?').bind(id)
  if(create||action==='message'){
    const text=publicText(data.text)
    let room=''
    if(create){
      room=publicText(data.room??'',12,0)
      check(!room||/^[a-z0-9-]{1,12}$/i.test(room))
      check(['housekeeping','repair','supplies','other'].includes(data.kind))
    }
    const mid=await messageIdFor(user,action,data.requestId)
    if(data.requestId){
      const replay=await previousWrite(db,mid,data,create)
      if(replay)return replay
    }
    const translation=await translateMessage(env,text)
    const now=new Date().toISOString()
    const task=create?db.prepare('INSERT INTO tickets (id,owner,number,room,kind,createdAt,updatedAt) VALUES(?,?,?,?,?,?,?)')
      .bind(id,owner,'BG-'+id.slice(0,6).toUpperCase(),room,data.kind,now,now)
      :db.prepare(desk?'UPDATE tickets SET updatedAt=? WHERE id=?':"UPDATE tickets SET updatedAt=?,status=CASE WHEN status='done' THEN 'open' ELSE status END,rating=NULL,comment='' WHERE id=?").bind(now,id)
    const message={id:mid,ticketId:id,from:role,text,...translation,createdAt:now,read:false}
    const insert=db.prepare('INSERT INTO msgs(id,ticketId,sender,text,zh,en,createdAt) VALUES(?,?,?,?,?,?,?)')
      .bind(mid,id,role,text,translation.zh,translation.en,now)
    try{
      const result=await db.batch([task,insert,getTicket])
      return {ticket:result[2].results[0],message}
    }catch(error){
      // Concurrent retries can both miss the earlier lookup. D1 rolls back
      // the losing batch on the messages primary key before this read.
      const replay=data.requestId&&await previousWrite(db,mid,data,create)
      if(replay)return replay
      throw error
    }
  }
  const now=new Date().toISOString()
  if(action==='translate'){
    check(data.messageId)
    const row=await db.prepare('SELECT * FROM msgs WHERE id=? AND ticketId=?').bind(data.messageId,id).first()
    check(row,404,'Message not found.','未找到该消息。')
    if(row.zh&&row.en)return {message:decodeMessage(row)}
    const tr=await translateMessage(env,row.text,true)
    check(tr.zh&&tr.en,503,'Translation unavailable. Your original is safe.','翻译暂时不可用，已保留原文。')
    const fresh=await db.prepare('UPDATE msgs SET zh=?,en=? WHERE id=? AND ticketId=? RETURNING *').bind(tr.zh,tr.en,row.id,id).first()
    return {message:decodeMessage(fresh)}
  }
  if(action==='read'){
    await db.prepare('UPDATE msgs SET seen=1 WHERE ticketId=? AND sender<>? AND seen=0').bind(id,role).run()
    return {ok:true}
  }
  if(desk&&action==='status'){
    check(['open','working','done'].includes(data.status))
    const change=data.status==='done'?'':",rating=NULL,comment=''"
    const ticket=await db.prepare('UPDATE tickets SET updatedAt=?,status=?'+change+' WHERE id=? RETURNING '+ticketFields).bind(now,data.status,id).first()
    return {ticket}
  }
  if(!desk&&action==='rate'){
    check(data.rating>=1&&data.rating<=5)
    const comment=publicText(data.comment??'',500,0)
    const ticket=await db.prepare("UPDATE tickets SET updatedAt=?,rating=?,comment=? WHERE id=? AND status='done' RETURNING "+ticketFields).bind(now,data.rating,comment,id).first()
    check(ticket,409,'A request must be completed first.','工单完成后才可以评价。')
    return {ticket}
  }
  check(false,404,'Service not found.','未找到该服务。')
}
async function router(req,env,path){
  const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
  try{
    const match=path.match(/^\/api\/(guest|desk)(?:\/([a-z]+))?$/)
    check(match,404)
    const [,role,action]=match
    check(req.method===(action?'POST':'GET'),405)
    const origin=req.headers.get('origin')
    check(!origin||origin===new URL(req.url).origin,403)
    const data=action?await readInput(req):null
    await initialize(env.DB)
    const user=await identity(req,env,role)
    return json(await (action?post(req,env,user,action,data):snapshot(env.DB,user)))
  }catch(e){
    if(e instanceof APIError)return json({error:e.message,messageZh:e.zh},e.status)
    return json({error:'Service temporarily unavailable. Please retry.',messageZh:'暂时无法连接服务，请稍后再试。'},503)
  }
}
