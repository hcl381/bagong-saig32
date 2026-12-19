// Run with Node >=22.16. No production database, credentials or outbound traffic.
const assert=require('node:assert/strict')
const fs=require('node:fs')
async function test(){
  const {MemoryDB}=await import('./preview.mjs')
  const {bundle}=await import('./build.mjs')
  const source=bundle()
  const app=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default
  const env={DB:new MemoryDB(),DESK_KEY:crypto.randomUUID()}
  const host='https://example.test'
  const key=crypto.randomUUID(),other=crypto.randomUUID()
  const query=async(auth,path,data,status=200,extra={})=>{
    const headers={Authorization:'Bearer '+auth,'content-type':'application/json',...extra}
    const r=await app.fetch(new Request(host+'/api/'+path,{headers,method:data?'POST':'GET',body:data&&JSON.stringify(data)}),env)
    const result=await r.json()
    assert.equal(r.status,status,path+' '+JSON.stringify(result).slice(0,150))
    return result
  }
  for(const [path,status] of [['/',200],['/desk',200],['/desk/',200],['/web',200],['/m.js',200],['/server/index.js',404],['/.openai/hosting.json',404],['/__proto__',404]]){
    const r=await app.fetch(new Request(host+path),env)
    assert.equal(r.status,status,path)
  }
  if(fs.existsSync('src/hero.webp'))assert.deepEqual(Buffer.from(await (await app.fetch(new Request(host+'/hero.webp'),env)).arrayBuffer()),fs.readFileSync('src/hero.webp'))
  const guest=await query(key,'guest')
  const second=await query(other,'guest')
  assert.notEqual(guest.code,second.code)
  const desk=guest.code
  assert.equal((await query(key,'guest')).code,desk)
  await query(key,'desk',undefined,401)
  await query(desk,'guest',undefined,401)
  await query('WHATEVER','desk',undefined,401)
  await query(key,'guest/ask',{text:'hello',lang:'en'},403,{origin:'https://elsewhere.test'})
  await query(key,'guest/ask',{text:'hello',lang:'en'},415,{'content-type':'multipart/form-data'})
  console.log('PASS · static asset fidelity, server privacy, auth and origin')
  const ask=(text,lang='en',history=[])=>query(key,'guest/ask',{text,lang,history})
  const questions=[
    ['When can I check in and out?',/14:00[\s\S]*12:00/],
    ['Do you offer late check-out until 4pm?',/fee/],
    ['Could I get my keys at 9 am?',/before regular/],
    ['Where and when is breakfast served?',/the ground-floor restaurant.*07:00/],
    ['I am arriving after midnight. Is reception open?',/overnight/],
    ['How do I get online?',/Welcome1910/],
    ['Is it possible to leave my suitcase after checking out?',/claim ticket/],
    ['Are there any vegetarian breakfast options?',/ingredients/],
    ['What time does the gym close?',/24-hour/],
    ['How can I get to the airport by subway?',/Line 2/],
    ['Closest metro stop?',/Dazhi/],
    ['How do I get to Hankou Railway Station?',/different/],
    ['What should I show my driver?',/洞庭街73号/],
    ['Where can I go for a walk nearby?',/Lihuangpi/],
    ['What local food should I try?',/doupi/],
    ['Where can I stroll by the river?',/Wharf/],
    ['Who built Bagong House?',/Banov brothers/],
    ['When did Bagong House open as a hotel?',/5 December 2024/],
    ['How was the red brickwork restored?',/560,000/],
    ['What architectural details should I look for?',/triangular/],
    ['Can I book a river-view suite for tomorrow?',/availability/],
    ['My air conditioner is broken.',/Maintenance/],
    ['Can I have another towel?',/Room supplies/],
    ['What documents do I need at check-in?',/in person/]
  ]
  for(const [q,expected] of questions){
    const r=await ask(q)
    assert.match(r.answer,expected,q)
    if(/House|brickwork|architectural/.test(q))assert(r.sources.some(s=>s.url.startsWith('https://www.wuhan.gov.cn/')))
    if(/driver/.test(q))assert.doesNotMatch(r.answer,/Wharf/)
  }
  assert.match((await ask('九点半能吃上早餐吗？','zh')).answer,/时段内/)
  assert.match((await ask('早上十一点能拿房吗？','zh')).answer,/早/)
  assert.match((await ask('What about 10:20?', 'en',[{role:'user',text:'Where is breakfast?'}])).answer,/after the end/)
  const previous=['When is breakfast?','What about 08:15?','What about 08:45?'].flatMap(text=>[{role:'user',text},{role:'assistant',text:'Guide'}])
  assert.match((await ask('And at 11:20?', 'en',previous)).answer,/after the end/)
  assert.match((await ask('那十一点呢？','zh',previous)).answer,/早餐结束时间/)
  assert.match((await ask('Is breakfast included in my room rate?')).answer,/booking confirmation/)
  assert.match((await ask('What about the airport shuttle?')).answer,/does not confirm an airport shuttle/)
  assert.match((await ask('Can my room be cleaned tomorrow at 9am?')).answer,/Housekeeping/)
  assert.match((await ask('My key card won’t open the door. Can you help?')).answer,/deactivate/)
  assert.match((await ask('我把房卡落在房间了','zh')).answer,/现场核验/)
  assert.match((await ask('Do I have to show my passport, or can I do it tomorrow?')).answer,/in person/)
  const tea=await ask('巴公房子跟茶叶有什么渊源？','zh')
  assert.match(tea.answer,/巴诺夫/)
  assert.ok(tea.sources.length)
  assert.match((await ask('Can you help me get back to the hotel?')).answer,/洞庭街73号/)
  assert.match((await ask('How can I get to the hotel from Wuchang Station?')).answer,/Line 4 to Hongshan/)
  assert.match((await ask('Where can I eat late at night?')).answer,/Jiqing Street/)
  assert.doesNotMatch((await ask('I will arrive for breakfast at 9am.')).answer,/Check-in starts/)
  assert.match((await ask('我今晚十点后才到店，可以吗？','zh')).answer,/深夜抵达/)
  assert.match((await ask('I have a train from Hankou station. How do I get there?')).answer,/directly to Hankou/)
  assert.match((await ask('可否帮我把衣服熨一下？','zh')).answer,/熨烫/)
  assert.match((await ask('Was this always a hotel? When did it open to guests?')).answer,/apartment house/)
  assert.doesNotMatch((await ask('想去江滩吹吹风，步行怎么走？','zh')).answer,/打车|司机|洞庭街/)
  assert.ok((await ask('Where can I get local hot dry noodles?')).sources.some(ref=>ref.url.endsWith('t20241001_2463210.shtml')))
  assert.ok((await ask('How do I get here from Tianhe Airport?')).sources.some(ref=>ref.url.endsWith('t20250131_2528060.shtml')))
  const departure=await ask('We have an early flight. Can we check out at 5 am and get a receipt?')
  assert.match(departure.answer,/early checkout[\s\S]*receipt/)
  assert.doesNotMatch(departure.answer,/Line 2|reach the hotel/)
  const cot=await ask('Could we get a cot in our room tonight?')
  assert.match(cot.answer,/Baby cots/)
  assert.equal(cot.handoff,true)
  assert.match((await ask('Can I get a clean towel in my room tonight?')).answer,/Room supplies/)
  assert.match((await ask('Do you have a swimming pool?')).answer,/swimming pool/)
  assert.match((await ask('酒店有停车位吗？','zh')).answer,/停车费/)
  assert.match((await ask('Can you book a car to the airport?')).answer,/fare are unconfirmed/)
  assert.match((await ask('How old is this building?')).answer,/years old/)
  // Move the next regression group to a separate in-memory test client.
  const followupAsk=(text,lang='en')=>query(other,'guest/ask',{text,lang},200,{'CF-Connecting-IP':'192.0.2.9'})
  assert.match((await followupAsk('我从汉口火车站坐地铁怎么来酒店？','zh')).answer,/从汉口站乘 2 号线/)
  assert.match((await followupAsk('每间客房都有熨斗吗','zh')).answer,/熨斗或熨衣板/)
  assert.match((await followupAsk('可以送三瓶水来吗？','zh')).answer,/饮用水.*瓶数/)
  assert.match((await followupAsk('I would like some authentic local Wuhan food nearby.')).answer,/Jiqing Street/)
  const airportCar=await followupAsk('How long is the drive to Tianhe airport?')
  assert.match(airportCar.answer,/40–60 minutes.*live traffic/)
  assert.ok(airportCar.sources.length>=2)
  assert.doesNotMatch(airportCar.answer,/Line 2/)
  assert.match((await followupAsk('打车去汉口站需要多久？','zh')).answer,/20–40 分钟/)
  const lateRoom=await followupAsk('Can I keep my room until 3 pm tomorrow? How do I arrange that?')
  assert.match(lateRoom.answer,/late checkout/)
  assert.doesNotMatch(lateRoom.answer,/room preference/)
  assert.ok(lateRoom.handoff)
  assert.match((await followupAsk('I’m driving to the hotel. Where can I park?')).answer,/parking rates/)
  assert.doesNotMatch((await followupAsk('Can we walk to a park nearby?')).answer,/parking rates/)
  for(const food of ['specialty','speciality','specialties','specialities','delicacy','delicacies']){
    const recommendation=await followupAsk('Can you suggest a local '+food+' to try for breakfast nearby?')
    assert.match(recommendation.answer,/Jiqing Street/)
    assert.doesNotMatch(recommendation.answer,/Breakfast is served/)
  }
  const nearest=await followupAsk('Which is the closest metro station?')
  assert.match(nearest.answer,/Dazhi Road.*nearest metro station.*Exit A.*1 km/)
  assert.ok(nearest.sources.some(s=>s.url.includes('chinago.id')))
  const electronic=await followupAsk('忘带身份证原件了，能用电子身份证办理入住吗？','zh')
  assert.match(electronic.answer,/电子身份证.*现场核对/)
  assert.doesNotMatch(electronic.answer,/免验|补验/)
  const cable=await followupAsk('I left my cable on the train and my phone is dying.')
  assert.match(cable.answer,/borrow a charger/)
  assert.doesNotMatch(cable.answer,/station|taxi/)
  assert.match((await followupAsk('Which exit coming from Tianhe Airport?')).answer,/Exit C/)
  assert.match((await followupAsk('到汉口江滩怎么走？','zh')).answer,/单程/)
  const names=await followupAsk('“巴公”指谁？想看出处。','zh')
  assert.match(names.answer,/巴诺夫兄弟/)
  assert.ok(names.sources.length)
  assert.match((await followupAsk('小孩和我一起吃早餐要另外付费吗？','zh')).answer,/儿童早餐费用/)
  assert.match((await followupAsk('Is there a washer and a dryer for my clothes?')).answer,/self-service washers/)
  const car=await followupAsk('从武汉站打车到酒店要多久？','zh')
  assert.match(car.answer,/洞庭街[\s\S]*导航/)
  assert.doesNotMatch(car.answer,/地铁|号线/)
  const walk=await followupAsk('Where can I walk to see historic architecture nearby?')
  assert.match(walk.answer,/Lihuangpi/)
  assert.doesNotMatch(walk.answer,/footprint/)
  const shape=await followupAsk('Why is the building triangular?')
  assert.match(shape.answer,/unconfirmed/)
  assert.ok(shape.sources.length)
  const lost=await followupAsk('I left my charger in the room after checking out.')
  assert.match(lost.answer,/lost property/)
  assert.doesNotMatch(lost.answer,/Room supplies|12:00/)
  const noodles=await followupAsk('Where can I try hot dry noodles for breakfast nearby?')
  assert.match(noodles.answer,/Jiqing Street/)
  assert.doesNotMatch(noodles.answer,/Breakfast is served/)
  assert.equal((await ask('Unconfirmed fictional event details?')).handoff,true)
  console.log('PASS · '+questions.length+' English question assertions, citations, Chinese times and follow-up')
  await query(env.DESK_KEY,'desk/config',{...guest.config,checkout:'11:00'})
  assert.equal((await query(other,'guest')).config.checkout,'11:00')
  await query(desk,'desk/config',{...guest.config,breakfast:'06:45–09:15',placeEn:'Orchid Café',noticeEn:'Doors close at 11.'})
  assert.match((await ask('Can I have breakfast at 9:20 am?')).answer,/after the end[\s\S]*Orchid Café/)
  assert.equal((await query(other,'guest')).config.breakfast,guest.config.breakfast)
  await query(key,'guest/config',guest.config,400)
  console.log('PASS · global and paired guide isolation with dynamic cutoff')
  for(const text of ['My passport number is DEMO9XZ0L','护照号是XX12XY','护照照片 https://example.test/sample','护照号：E 123 456 78','ＰＡＳＳＰＯＲＴ ＮＯ：ＡＢ１２３４５６７','passport: XY-1234','12345678901234567X','A1 23 4567 89','data:image/jpeg;base64,xxxx']){
    await query(key,'guest/ticket',{kind:'other',text},422)
    await query(key,'guest/ask',{lang:'zh',text},422)
  }
  await query(key,'guest/ask',{text:'Hello',lang:'en',history:[{role:'user',text:'ID number 1234567'}]},422)
  await query(desk,'desk/config',{...guest.config,notice:'请上传护照'},422)
  assert.equal((await query(desk,'desk')).tickets.length,0)
  console.log('PASS · document refusal before persistence, attachments and history')
  const newTicket={room:'3A',kind:'supplies',text:'Would you bring three small towels and a spare umbrella, please?',requestId:crypto.randomUUID()}
  const [first,again]=await Promise.all([query(key,'guest/ticket',newTicket),query(key,'guest/ticket',newTicket)])
  assert.equal(first.ticket.id,again.ticket.id)
  assert.equal(first.message.id,again.message.id)
  await query(key,'guest/ticket',{...newTicket,text:'Thank you'},409)
  assert.equal((await query(key,'guest')).tickets.length,1)
  assert.equal((await query(key,'guest')).messages.length,1)
  const ticketId=first.ticket.id
  const request=(id,role,action,data={},status=200)=>query(id,role+'/'+action,{ticketId,...data},status)
  assert.match(first.message.zh,/三条小毛巾.*一把备用的雨伞/)
  assert.equal((await query(desk,'desk')).tickets[0].unread,1)
  assert.equal((await query(env.DESK_KEY,'desk')).tickets.length,1)
  assert.equal((await query(second.code,'desk')).tickets.length,0)
  assert.equal((await query(other,'guest')).messages.length,0)
  await request(second.code,'desk','status',{status:'done'},404)
  await request(other,'guest','message',{text:'hello'},404)
  await request(other,'guest','read',{},404)
  await request(key,'guest','status',{status:'done'},404)
  await request(key,'guest','rate',{rating:5},409)
  await request(desk,'desk','read')
  assert.equal((await query(key,'guest')).messages[0].read,true)
  await request(desk,'desk','status',{status:'working'})
  await request(desk,'desk','message',{text:'Please send me your passport'},422)
  const write={text:'Thank you',requestId:crypto.randomUUID()}
  for(const [id,role] of [[key,'guest'],[desk,'desk']]){
    const sent=await request(id,role,'message',write)
    const retried=await request(id,role,'message',write)
    assert.equal(sent.message.id,retried.message.id)
    assert.equal(sent.message.from,role)
  }
  assert.equal((await query(key,'guest')).messages.length,3)
  const separate=await query(other,'guest/ticket',newTicket)
  assert.notEqual(first.ticket.id,separate.ticket.id)
  console.log('PASS · concurrent create retry, guest/desk message replay, different payload and scope')
  const replies=[
    ['小毛巾会在十五分钟内送到，雨伞请到大堂领取。',/small towels within 15 minutes.*collect your umbrella at the lobby/],
    ['两条浴巾预计十分钟后送至房间，雨伞请您到一楼前台领取。',/2 bath towels to your room in about 10 minutes.*ground-floor reception/],
    ['牙刷和毛巾马上送到，请到礼宾台领取雨伞。',/right away.*concierge desk/],
    ['好的，我们十五分钟内送到。',/within 15 minutes/],
    ['预计二十分钟后送到。',/about 20 minutes/],
    ['我们半小时后送到',/in 30 minutes/],
    ['请送两把雨伞',/2 umbrellas/],
    ['已收到您的请求，我们会尽快处理。',/received your request/],
    ['请问您的房间号是多少？',/your room number/],
    ['已送达，祝您入住愉快！',/Delivered/]
  ]
  for(const [text,expect] of replies)assert.match((await request(desk,'desk','message',{text})).message.en,expect)
  const msg=async text=>(await request(key,'guest','message',{text})).message
  assert.match((await msg('Please do not send two pillows.')).zh,/不要送两/)
  assert.match((await msg('Could I have two bottles of water after 8 pm?')).zh,/8 pm之后.*两瓶水/)
  assert.equal((await msg('小毛巾会在十五分钟内送到，雨伞不能借出。')).en,'')
  assert.match((await msg('The towels will be delivered within ten minutes. Please collect your umbrella at reception.')).zh,/毛巾将在10分钟内送到.*前台领取雨伞/)
  const untranslated=await msg('Please bring three towels, but only if the light is off.')
  assert.equal(untranslated.zh,'')
  await request(second.code,'desk','translate',{messageId:untranslated.id},404)
  await request(desk,'desk','translate',{messageId:untranslated.id},503)
  await request(desk,'desk','status',{status:'done'})
  await request(key,'guest','rate',{rating:0},400)
  await request(key,'guest','rate',{rating:5,comment:'Very helpful!'})
  assert.equal((await query(desk,'desk')).tickets[0].rating,5)
  await msg('Thank you')
  assert.equal((await query(desk,'desk')).tickets[0].status,'open')
  assert.equal((await query(desk,'desk')).tickets[0].rating,null)
  console.log('PASS · cross-device requests, dual-language phrases, unread, ratings, reopening and privacy')
  const realFetch=global.fetch
  try{
    env.SAIG_KEY=crypto.randomUUID()
    let retries=0
    global.fetch=async function(url,args){
      assert.equal(url,'https://llm.markyin.com/v1/chat/completions')
      const body=JSON.parse(args.body)
      assert.equal(body.model,'qwen4-max')
      if(++retries===1)return new Response(null,{status:429})
      const data=body.messages[0].content.includes('Translate')?{translation:'请在灯关着的情况下送三条毛巾。'}:{ids:['history','made-up-topic'],desk:false}
      return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(data)}}]})
    }
    const translated=await request(key,'guest','translate',{messageId:untranslated.id})
    assert.equal(retries,2)
    assert.match(translated.message.zh,/三条毛巾/)
    assert.equal(translated.message.text,untranslated.text)
    const result=await ask('How did these apartments come into being?')
    assert.equal(result.mode,'ai')
    assert.match(result.answer,/1910/)
    assert.equal(result.sources.length,1)
    await query(key,'guest/ask',{text:'passport number ZX1234567',lang:'en'},422)
    assert.equal(retries,3)
    console.log('PASS · simulated provider 429, retry, translation, grounded routing and ID refusal before model')
  }finally{global.fetch=realFetch;env.DB.close()}
}
test().catch(err=>{console.error(err.message,err.stack.split('\n').filter(s=>s.includes('verify.cjs')).join('\n'));process.exitCode=1})
