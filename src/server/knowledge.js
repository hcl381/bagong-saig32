const sourcesById={
  fitness:['璞富腾 · 酒店设施','Preferred Hotels · Amenities','https://www.preferredhotels.cn/hotel/hotel-banov-townscape-wuhan'],
  open:['2024 · 百年巴公房子变身酒店对外开放','2024 · The opening of Hotel Banov','https://www.wuhan.gov.cn/sy/whyw/202412/t20241206_2494358.shtml'],
  restore:['2022 · 巴公房子复活记','2022 · Restoring Bagong House','https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml'],
  metro:['武汉市政府 · 地铁出行指引','City of Wuhan · Metro guide','https://3g.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml'],
  airport:['武汉市交通运输局 · 机场交通','Wuhan Transport Bureau · Airport links','https://jtj.wuhan.gov.cn/jtzx/zwdt/202311/t20231109_2298362.shtml'],
  drive:['ChinaGo · 酒店周边交通','ChinaGo · Travel times','https://chinago.id/hotels/HOTEL_BANOV_TOWNSCAPE_WUHAN'],
  airDrive:['Expedia · 机场车程','Expedia · Airport drive','https://www.expedia.com/cn/Wuhan-Hotels-Hotel-Banov-Townscape-Wuhan.h124833347.Hotel-Information'],
  trainDrive:['Hotels.com · 火车站车程','Hotels.com · Station drive','https://www.hotels.com/ho3995667104/'],
  blocks:['湖北日报 · 汉口三角街区','Hubei Daily · Triangular blocks in Hankou','https://news.hubeidaily.net/mobile/c_3857876.html'],
  streets:['极目新闻 · 汉口街道与三角建筑','Jimu News · Hankou street layout','https://www.ctdsb.net/c1734_202504/2422830.html'],
  exit:['武汉市商务局 · 江汉路站出口','Wuhan Commerce Bureau · Jianghan Road exits','https://sw.wuhan.gov.cn/xwdt/mtbd/202510/t20251004_2656206.shtml'],
  transfer:['武汉市发改委 · 三大火车站换乘','City of Wuhan · Three railway stations','https://fgw.wuhan.gov.cn/xwzx/fgyw/202001/t20200115_857840.html'],
  teaRoute:['武汉市发改委 · 老建筑与茶路','City of Wuhan · The tea trade','https://fgw.wuhan.gov.cn/xwzx/mtgz/202510/t20251030_2669200.html'],
  rail:['武汉地铁集团 · 武汉站换乘','Wuhan Metro · Wuhan Railway Station','https://www.wuhan.gov.cn/hdjl/lxgs/202404/t20240414_2388334.shtml'],
  walks:['武汉市政府 · 老街漫游','City of Wuhan · Historic streets','https://www.wuhan.gov.cn/sy/whyw/202305/t20230510_2198424.shtml'],
  river:['武汉市政府 · 沿江街区','City of Wuhan · Riverfront','https://www.wuhan.gov.cn/sy/whyw/202602/t20260215_2730584.shtml'],
  localFood:['武汉市商务局 · 吉庆街早餐','Wuhan Commerce Bureau · Jiqing Street breakfast','https://sw.wuhan.gov.cn/xwdt/gzdt/202410/t20241001_2463210.shtml'],
  food:['武汉市商务局 · 汉味小吃','Wuhan Commerce Bureau · Local food','https://sw.wuhan.gov.cn/xwdt/mtbd/202310/t20231004_2274212.shtml'],
  location:['携程 · 酒店位置','Ctrip · Hotel location','https://m.ctrip.com/html5/hotel/hoteldetail/124576571.html']
}
function guide(config){
  const cards=[]
  function add(id,topic,re,zh,en,refs=[],desk=false){
    cards.push({id,topic,re,zh,en,refs,desk})
  }
  const c=config
  const breakfastPlace=c.placeEn==='Ground floor restaurant'?'the ground-floor restaurant':c.placeEn
  const hours=c.breakfast.match(/^(\d{1,2}:\d{2})\s*[-~–—至到]\s*(\d{1,2}:\d{2})$/)
  const servingTime=hours?'from '+hours[1]+' to '+hours[2]:c.breakfast
  add('wifi','Internet name and password',/wi[\s-]?fi|get online|go online|internet|wireless|password|network|wlan|ssid|无线|上网|网络|密码/i,
    '客房可免费上网。连接「'+c.wifi+'」，密码是 '+c.password+'。连接不上可请前台协助。',
    'Wi-Fi is free. Join “'+c.wifi+'” and enter the password “'+c.password+'”. If you have trouble connecting, the front desk can help.')
  add('childrenMeal','Children’s breakfast policy and prices',/(?:child(?:ren)?|kids?|toddler|baby|year.old|儿童|孩子|宝宝|小朋友|小孩|小童).{0,45}(?:breakfast|buffet|morning meal|早餐|早饭|含早|吃早)|(?:breakfast|buffet|morning meal|早餐|早饭|含早).{0,45}(?:child(?:ren)?|kids?|toddler|baby|year.old|儿童|孩子|宝宝|小朋友|小孩|小童)/i,
    '须知没有列明儿童早餐费用，也未确认按身高或年龄减免的规则。请转前台核对订单是否含儿童早餐和当天的收费标准，再决定是否加购。',
    'The guide doesn’t specify children’s breakfast prices or any age or height limits for free meals. Ask reception whether your booking covers your child and what an extra breakfast would cost.',[],true)
  add('breakfast','Breakfast time, location and inclusion',/break\s*fast|morning meal|buffet|eat before|morning food|早[饭餐点]|早上.*吃|早上.*饭|过早/i,
    '早餐在'+c.place+'供应，时间为 '+c.breakfast+'。是否含早请看预订确认单。未含早时，请先问前台能否加购和当天价格。',
    'Breakfast is served in '+breakfastPlace+' '+servingTime+'. Your booking confirmation shows whether it’s included. If it isn’t, ask reception about adding breakfast and today’s price.')
  add('receipt','Payment receipt or invoice at departure',/\breceipts?\b|invoic|itemi[sz]ed bill|copy of (?:my|the) bill|发票|收据|账单|结算单/i,
    '收据或发票请到前台办理。若要一早离店，建议前一晚就核对账单、确认开具方式和领取时间。',
    'Ask reception for a receipt or invoice. For an early departure, review your bill the night before and confirm when and how you can collect it.',[],true)
  add('cot','Baby cot or crib, extra bed',/\bcots?\b|\bcribs?\b|bassinet|baby bed|extra bed|rollaway|婴儿床|儿童床|宝宝床|加床/i,
    '婴儿床和加床要看库存及房间空间，暂时不能保证今晚可用。请转前台说明所需床型和送达时间，确认是否可安排及费用。',
    'Baby cots and extra beds depend on stock and space in your room. I can’t guarantee one for tonight. Ask reception to confirm availability, delivery time and any charge.',[],true)
  add('pool','Swimming pool availability',/\bpool\b|swim(?:ming)?|泳池|游泳|游个泳/i,
    '酒店资料未确认有游泳池。想游泳可请前台核实是否有泳池，或推荐附近开放的泳馆。',
    'The hotel guide doesn’t confirm a swimming pool. Please check with reception before planning a swim, or ask about nearby pools.',[],true)
  add('checkout','Departure, late checkout, return keys',/check[ -]?in (?:and|&) (?:check[ -]?)?out|check[\s-]*(?:ing\s*)?out|checkout|leav(?:e|ing) (?:the|my|our) room|vacate|depart(?:ure)? time|extend (?:my|our) stay|out of (?:my|our|the) room|depart(?:ure)? day|(?:keep|hold|use|stay in) (?:my|our|the) room (?:until|till|past|longer|later)|(?:keep|hold|use) (?:my|our|the) room|stay (?:until|till|past|longer)|return (?:my|the) key|when (?:must|should|do) (?:i|we) leave|check out|退房|离店|延迟退|续住/i,
    '请在 '+c.checkout+' 前退房，把房卡交回大堂前台。想延迟退房或续住，请提前让前台确认房态和费用。',
    'Please check out by '+c.checkout+' and return your key at reception in the lobby. For a later departure or an extra night, ask the desk to confirm availability and any fee first.')
  add('charge','Phone chargers, cables and plug adapters',/\b(?:chargers?|cables?|power ?banks?|adapters?|adaptors?)\b|phone.{0,26}(?:battery|dying|charge|power)|(?:battery|power).{0,15}(?:low|dead|flat)|充电器|数据线|充电线|充电宝|手机.{0,6}(?:没电|充电)|转换插头/i,
    '可转前台询问能否借用充电器、充电线或转换插头。请说明接口类型和需要的时间，库存及是否收费需现场确认。',
    'Ask the front desk to borrow a charger, cable or plug adapter. Mention the connector you need, such as USB-C or Lightning. Staff can confirm availability and any fee.',[],true)
  add('lost','Lost and found, belongings left behind',/lost (?:and|&) found|lost property|(?:lost|misplaced|can.t find|cannot find|missing|left behind|forgot)(?: my| our| a | an | the | .{1,16} (?:in|at) )|(?:i|we)(?: may have| might have| think i| think we)? left (?:my|our|a|an|the|something).{0,45}(?:room|hotel|behind|lobby|restaurant|upstairs)|(?:charger|wallet|bag|phone|watch|coat|earrings?|belongings?).{0,15}(?:lost|missing|left behind)|失物|招领|遗失|遗落|丢失|落在|丢在|忘在|忘拿|忘记拿|没拿走|找不到[我手机包钱包充电耳机衣服物品]|东西.*不见|不见了|落下了/i,
    '请转前台登记失物，说明物品外观、最后见到的地点和大概时间。退房后也可以联系前台，请他们向客房部核查。找到前无法承诺寄回，请勿发送证件信息。',
    'Contact the front desk about lost property, even after checkout. Describe the item, where and when you last saw it, and ask staff to check with housekeeping. Return arrangements depend on finding it. Please leave out ID details.',[],true)
  add('roomKey','Lost or faulty room key, locked out, door lock',/key[ -]?card|locked out|lock(?:ed)? myself out|(?:lost|misplaced|forgot|left|replacement|spare|another|extra|replace).{0,25}\bkeys?\b|(?:room )?key.{0,20}(?:gone|lost|missing|doesn|won.t|not work|fail|stolen)|(?:can.t|cannot|unable to).{0,15}(?:open|unlock|enter|get into).{0,15}(?:door|room)|(?:door|lock).{0,15}(?:won.t|broken|stuck|jammed|not open|not work|doesn)|(?:room|door) lock|门锁|房卡|门卡|钥匙|被锁|锁在门外|门打不开|打不开.{0,4}门|开不了门|进不了房|刷不开/i,
    '房卡失灵、遗失或被锁在门外，请到一楼大堂前台现场核验后处理。遗失时请先让前台停用旧卡，再确认补卡安排。如果门锁卡住，请勿强行开门，可转前台请人检查。',
    'If your key is missing or won’t open the door, visit reception in the ground-floor lobby for an in-person check. Ask staff to deactivate a lost card and arrange a replacement. If the lock is stuck, don’t force it. Contact the desk for help.',[],true)
  add('checkin','Arrival time and process, early or late arrival',/check[\s-]*(?:ing\s*)?in|check in|check (?:us|me|them) in|lands? (?:at|around|after) (?:midnight|night|\d)|arriv(?:e|ing|al)|early access|get (?:the |my )?keys|access (?:my|our|the) room|get (?:into|to) (?:my|our|the) room|(?:room|keys?) ready|after midnight|late at night|reach (?:your |the )?hotel (?:at|after|late)|get (?:there|in|to the hotel) (?:at|after|late)|late arrival|late night arrival|入住|拿房|几点能住|就到|到达|办理入|抵达|提前到|晚到|到店|夜里到|(?:半夜|深夜|晚上|傍晚|凌晨).{0,10}(?:到|抵达)|才能到|才到/i,
    '入住从 '+c.checkin+' 开始，请到一楼大堂前台报预订信息并领取房卡。提前或深夜到店，请先联系前台确认。',
    'Check-in starts at '+c.checkin+'. Have your booking ready at the ground-floor reception desk to collect your key. For an early or late arrival, contact the desk in advance.')
  add('luggage','Bag storage before arrival or after departure',/luggage|baggage|suitcase|(?:store|keep|leave|hold|drop).{0,20}\bbags?\b|left luggage|行李|寄存|存包/i,
    '入住前或退房后可在一楼前台办理当日行李寄存。请保管好领取凭条，贵重物品随身携带，过夜存放需另行确认。',
    'You can leave bags at the ground-floor desk on the day you arrive or depart. Keep your claim ticket and take valuables with you. Ask first about overnight storage.')
  add('address','Address, directions for taxi or car',/address|located|where (?:are you|is (?:the |this )?hotel)|(?:get|go|come|head|walk|make my way|find my way)(?: back)? to (?:the |your |this )?(?:hotel|bagong|banov)|(?:get|go|come) back (?:here|there)|(?:reach|find|locate|return to|back to|take me to|drop me at) (?:the |your |this )?(?:hotel|bagong|banov)|(?:hotel|destination) in chinese|speak chinese|driver|taxi|hotel name|name of (?:the |this )?hotel|酒店名称|酒店名|cab\b|didi|ride.?hail|directions|地址|酒店在哪|回酒店|回到酒店|去酒店|怎么到|怎么走|酒店怎么去|酒店怎么回|找不到酒店|给司机|不懂中文|不会中文|打车|出租车|网约车|导航/i,
    '酒店在武汉市江岸区洞庭街 73 号。打车可向司机出示「武汉风貌巴公邸酒店，洞庭街73号」，请按现场道路指引上下车。',
    'Hotel Banov Townscape Wuhan is at 73 Dongting Street, Jiang’an District. Show your driver “请送我到武汉风貌巴公邸酒店，江岸区洞庭街73号，谢谢。” Follow local signs for the drop-off point.',['location'])
  add('metro','Nearest subway and walking distance',/metro|subway|underground|dazhi|public transit|public transport|地铁|大智路|交通|江汉路站|jianghan road station/i,
    '按 ChinaGo 的酒店交通资料，最近的地铁站是大智路站（1、6 号线）。从 A 口到酒店步行约 1 公里。江汉路站可乘 2、6 号线。请以当天导航和车站公告为准。',
    'ChinaGo lists Dazhi Road (大智路, Lines 1 and 6) as the nearest metro station. From Exit A, it’s about a 1 km walk to the hotel. Jianghan Road (江汉路) serves Lines 2 and 6. Check the station signs for service changes.',['drive','metro','location'])
  add('transfer','Airport pickup, shuttle, ride arrangements',/shuttle|airport (?:pick.?up|drop.?off|transfer)|pick .{0,8}up at the airport|接送机|接机|送机|班车/i,
    '须知未列接送机服务或班车时刻。请向前台确认当天车辆和费用，收到回复后再安排出行。',
    'The guide does not confirm an airport shuttle or pickup service. Please ask the desk about transport and fees before relying on a transfer.',[],true)
  add('airport','Wuhan Tianhe Airport by metro in either direction',/airport|flight|tianhe|air port|机场|航班|飞机|接机|送机/i,
    '往返天河机场可在江汉路站乘地铁 2 号线，机场方向请选终点为天河机场的列车。江汉路站与酒店间可步行或打车。早晚班机请先查运营时间和路况。',
    'Metro Line 2 links Jianghan Road (江汉路) and Tianhe Airport (天河机场). For the airport, choose a train marked 天河机场. Walk or take a taxi between the hotel and Jianghan Road. Check service hours for early or late flights.',['airport','metro'])
  add('rail','Train stations, Hankou and Wuhan Railway Station',/rail(?:way|road)|train station|hankou station|wuhan station|wuchang station|rail station|high.speed train|火车站|高铁|武汉站|汉口站|武昌站/i,
    '汉口站、武汉站和武昌站是不同车站，请先看车票。酒店出发可步行或打车到江汉路站。去汉口站乘 2 号线直达。去武汉站或武昌站乘 2 号线到洪山广场，换 4 号线，注意按目的地选择方向。',
    'Hankou, Wuhan and Wuchang are different stations. Check your ticket. From the hotel, walk or take a taxi to Jianghan Road (江汉路). Line 2 goes directly to Hankou Station (汉口站). For Wuhan Station (武汉站) or Wuchang Station (武昌站), take Line 2 to Hongshan Square (洪山广场) and change to Line 4 in the direction of your station.',['transfer','rail'])
  add('fromRail','Directions from a railway station to the hotel',/(?:from|arriv(?:e|ing) at|am at|[’']m at|starting at).{0,15}(?:hankou|wuchang|wuhan|railway|train).{0,16}station|(?:从|我在|刚到).{0,8}(?:武汉|汉口|武昌|高铁|火车)(?:火车)?站|(?:武汉站|武昌站|汉口站|火车站).{0,8}(?:怎么|去|到|来|出发|前往)/i,
    '从汉口站乘 2 号线直达江汉路站。从武汉站或武昌站出发，乘 4 号线到洪山广场，换乘 2 号线至江汉路站。下车后可步行，行李多可打车到「江岸区洞庭街73号，武汉风貌巴公邸酒店」。',
    'From Hankou Station, take Line 2 to Jianghan Road (江汉路). From Wuhan or Wuchang Station, take Line 4 to Hongshan Square (洪山广场), then Line 2 to Jianghan Road. Walk the rest or show your driver “武汉风貌巴公邸酒店，江岸区洞庭街73号”.',['transfer','location'])
  add('fromAir','Tianhe Airport to hotel',/(?:from|arriv(?:e|ing) at|land(?:ed|ing)? at|am at|[’']m at).{0,24}(?:airport|tianhe)|(?:机场|天河).{0,15}(?:回酒店|到酒店|到巴公|怎么走|下飞机|出发|过来|来酒店|来这)|从.{0,8}机场/i,
    '从天河机场乘地铁 2 号线直达江汉路站，出站后步行或打车到「江岸区洞庭街73号，武汉风貌巴公邸酒店」。夜间请先核对地铁末班车，错过末班可到机场正规出租车候车区乘车。',
    'From Tianhe Airport, take Metro Line 2 directly to Jianghan Road (江汉路). Walk or take a taxi to “武汉风貌巴公邸酒店，江岸区洞庭街73号”. Check the last train if you land late. Official airport taxi ranks are another option.',['airport','metro','location'])
  add('callTaxi','Request desk to call a cab',/叫车|帮.{0,8}(?:打车|叫.{0,4}车)|叫.{0,5}(出租车|网约车)|(?:arrange|call|book|order|hail|request).{0,25}\b(?:ride|car|taxi|cab)\b/i,
    '可点「转到前台」，写明目的地、上车时间、人数和行李件数，也可以用房内电话拨 '+c.phone+'。能否按时派车、车费和可能的附加费需前台确认。目前尚未订车。',
    'Choose Ask the front desk and include your destination, pickup time, party size and number of bags. You can also dial '+c.phone+' from your room. The pickup time and fare are unconfirmed. Ask for a quote first. No ride has been booked yet.',[],true)
  add('changeRoom','Switch rooms during stay',/换房|换一间|调房|room change|(?:switch|change|move|swap).{0,18}rooms?\b/i,
    '请把换房原因和需求告诉前台，由前台核对可用房间及差价。在收到确认前，请保留当前房卡。',
    'Please tell reception why you’d like to change rooms and what you need. Staff can check availability and any price difference. Keep your current key until the change is confirmed.',[],true)
  add('stationTaxi','Taxi to a railway station',/(?:\bcab\b|taxi|didi).{0,25}(?:station|train)|(?:打车|叫车|出租车).{0,12}(?:站|火车)/i,
    '请先核对车票上的车站名称，向司机出示准确的中文站名。前台可以协助叫车，出发前请查看实时路况。',
    'Show your driver the exact station name printed on your ticket. Reception can help call a taxi. Allow time for traffic and station entry.',[],true)
  add('desk','Human service, reception contact, phone',/front desk|human|staff|reception|concierge|talk to|speak to|contact|phone number|operator|前台|人工|真人|联系|电话|客服/i,
    '演示须知中前台 24 小时值班。从房内电话拨 '+c.phone+'，或到一楼大堂前台。也可以在这里转前台，提交后可查看处理进度和回复。',
    'Our sample guide lists 24-hour reception. Dial '+c.phone+' from your room or visit reception in the ground-floor lobby. You can also send a request here and follow the replies in your inbox.',[],true)
  add('name','Who was Bagong, origin of the Chinese name',/巴公.{0,20}(?:指谁|指的是|是谁|什么人|哪位|什么意思|名字|得名|含义|称呼|几个人|哪个人)|(?:谁是|为何叫|为什么叫|什么叫).{0,4}巴公|who (?:is|was|were) (?:the )?bagong|what does (?:the name )?bagong mean|name bagong/i,
    '“巴公”是当时人们对俄国茶商巴诺夫兄弟的称呼。兄弟二人于 1910 年在汉口建成这座高等公寓，因而有了“巴公房子”这个名字。',
    '“Bagong” was the local name for the Banov brothers, two Russian tea merchants. They built this upscale apartment house in Hankou in 1910, giving Bagong House its name.',['open'])
  add('history','Origins, age, original residents and name',/always (?:been )?a hotel|open(?:ed)? (?:its doors |to guests|to the public)|history|story|origins?|how old|why (?:is it|the name)|named|called|built|build\b|completed|completion|dates? (?:from|back)|began|what was (?:it|this|the building)|founded|who made|construct(?:ed|ion)|originally|used to be|banov brothers|tea merchant|russian merchants?|merchants? behind|who (?:was|were) behind|俄国商人|俄国茶商|what is bagong|tell me about (?:bagong|this building)|历史|故事|最早.{0,15}(?:做|干|用途|用来|用的)|最初用途|原先.{0,10}(?:用|做)|建成|建于|建造|建的|始建|最初|来历|由来|得名|多[少久]年|谁.*建|什么时[候间].*建|哪年|巴诺夫|茶商|原来|前身|介绍.*巴公|1910年/i,
    '1910 年，俄国茶商巴诺夫兄弟在汉口建成了巴公房子。“巴公”是人们对他们的称呼。这栋楼最初是高等公寓，也留下了汉口作为中俄茶叶贸易港口的印记。2024 年 12 月 5 日，这里以武汉风貌巴公邸酒店的身份开门迎客。',
    'The Banov brothers, Russian tea merchants known locally as “Bagong”, built this upscale apartment house in 1910. It recalls Hankou’s role in the tea trade between China and Russia. After restoration it opened as Hotel Banov Townscape Wuhan on 5 December 2024.',['open'])
  add('hotel','Opening date and number of hotel rooms',/open(?:ed|ing)?.{0,18}(?:as a |the )?hotel|(?:hotel|bagong house).{0,12}open(?:ed| as)|when did (?:the )?hotel open|bec(?:ome|ame) a hotel|turn(?:ed)? into a hotel|how many (?:guest ?)?rooms|变成酒店|改成酒店|开业|客房.*多少|多少间|几间房/i,
    '2024 年 12 月 5 日，武汉风貌巴公邸酒店正式开业。开业报道记载，老公寓改造出了 45 间客房，保留下来的原有格局让许多房间各不相同。',
    'Hotel Banov Townscape Wuhan opened on 5 December 2024. The opening report counted 45 guest rooms. The original apartment layout gave many of them distinctive floor plans.',['open'])
  add('restore','Restoration, bricks, wooden stairs, columns',/restor|renovat|preserv|brick|staircase|pillar|column|修[复缮]|保护修|翻新|红砖|清水墙|门柱|木楼梯/i,
    '为尽量保留老楼原有的清水红砖质感，工匠剥去粉刷层，检查约 56 万块红砖，用老砖和配色砖粉修补破损处。楼内 10 座木楼梯得以保留，踏板新旧相间，还能看见被脚步磨出的浅凹。',
    'To reveal the original brickwork, craftspeople stripped paint from about 560,000 red bricks, inspected them and repaired damage with old bricks and colour-matched brick powder. All ten wooden staircases survived. Look for the shallow dips worn into the old treads.',['restore','open'])
  add('shapeReason','Reason for the triangular footprint',/(?:why|reason|inspir|为什么|为何|缘由|原因|怎么会|为什么会有).{0,36}(?:triangle|triangular|shape|三角|形状|外形)|(?:triang|shape|三角形|形状).{0,25}(?:reason|why|原因|缘故|为什么|由来)/i,
    '老汉口不同时期的道路和街区边界相交，留下不少三角地块，建筑也常顺应地块布局。巴公房子的楼体和天井都呈三角形。这是街区背景，尚无所引一手设计记录能确认建筑师当时的具体动机。',
    'Streets laid out at different times created triangular plots across old Hankou. Buildings often followed those boundaries. Both the footprint and courtyard here are triangular. This gives local context, but the architect’s exact reasoning remains unconfirmed.',['restore','open','blocks','streets'])
  add('architecture','Architectural style, triangle, courtyard, facade',/architectur|shape|outline|look like|what (?:shape|materials?)|made of|style|triang|courtyard|facade|façade|dome|design of|建筑风格|建筑特色|建筑特点|什么形状|外形|造型|形状|长什么样|外墙|什么材料|俯瞰|三角|立面|天井|中庭|穹顶|大巴公|小巴公/i,
    '从上方看，巴公房子整体呈三角形。它采用古典复兴风格，砖木结构，红砖墙面配拱券、立柱和曲栏。靠兰陵路的是大巴公，靠黎黄陂路的是小巴公，两座楼之间围出三角形天井。',
    'Bagong House has a triangular footprint. Look for red brick, arches, columns and curved railings on this Classical Revival brick-and-timber building. Big Bagong faces Lanling Road and Little Bagong faces Lihuangpi Road. A triangular courtyard sits between them.',['restore','open'])
  add('teaHistory','Tea trade links and historical significance',/tea (?:road|route|trade|merchants?|business|port|leaves)|(?:history|link|connection|connected|relation|associated|bagong|house|building).{0,40}\btea\b|\btea\b.{0,40}(?:history|link|connection|bagong|house|building)|茶叶|茶商|茶道|茶路|茶港|茶贸|茶业|茶文化|茶的关系|跟茶|与茶/i,
    '俄国茶商巴诺夫兄弟于 1910 年建成巴公房子。汉口当时是向海外运茶的重要港口。这座曾容纳商贾的公寓，见证了中俄万里茶道的繁荣。可向前台询问一楼茶道展览馆的参观安排。',
    'Russian tea merchants, the Banov brothers, built Bagong House in 1910. Hankou was a major port for exporting tea. The apartment building recalls the merchants who helped trade flourish along the Tea Road between China and Russia. Ask reception about the Tea Road exhibition downstairs.',['teaRoute','open'])
  add('tea','Tea Road, exhibition, visiting the heritage site',/tea (?:road|route|trade)|museum|exhibition|tour (?:inside|the building)|non.guests?|heritage site|文物|万里茶道|博物馆|展览|参观/i,
    '这里是中俄万里茶道的重要遗存，2021 年列为湖北省文物保护单位。开业报道提到大巴公一楼中庭的万里茶道展览馆，展出茶刀、天平等物件。请向前台确认当天开放和预约方式。',
    'Bagong House is part of the historic tea route between China and Russia. It received provincial heritage protection in 2021. The opening report describes a Tea Road exhibition with tea knives and scales by Big Bagong’s ground-floor courtyard. Ask reception about current access and reservations.',['open'])
  add('tower','Yellow Crane Tower by metro',/yellow crane|黄鹤楼/i,
    '去黄鹤楼可从江汉路乘地铁 2 号线，在积玉桥换乘 5 号线，至司门口黄鹤楼站下车。景区入口和开放时间请以现场公告为准。',
    'For Yellow Crane Tower, take Line 2 from Jianghan Road to Jiyuqiao (积玉桥), then Line 5 to Simenkou Yellow Crane Tower (司门口黄鹤楼). Check entrance and opening signs on arrival.',['metro'])
  add('walk','Nearby sightseeing, walking routes, cafes, photography',/nearby|near (?:here|the hotel|us)|around (?:here|the hotel|us)|on foot|within walking distance|historic (?:buildings|streets)|old buildings|spare.{0,10}(?:hour|minutes)|stroll|wand(?:er|ering)|go for a walk|走走|漫步|老街|游览|attractions?|sightsee|visit nearby|see (?:on foot|near)|(?:walk|stroll)(?:ing)? (?:route|tour|around|near)|go for a (?:walk|stroll)|explore|lihuangpi|coffee|caf[eé]|photograph|photos?|pictures?|things to do|周[边围]|附近|好玩|拍照|打卡|黎黄陂|咖啡|散步|逛逛|景点|游玩|步行路线/i,
    '按 ChinaGo 估算，从酒店步行到黎黄陂路约 7 分钟。沿街看老窗和拱门，在街边咖啡馆歇脚。约有半小时可原路返回，有一小时可绕到咸安坊看老里份。想逛商店可以去江汉路步行街。',
    'ChinaGo estimates a 7-minute walk to Lihuangpi Road (黎黄陂路) for old façades and cafés. For a half-hour stroll, turn back along the same street. With an hour, add the lanes of Xian’an Fang (咸安坊). For shopping, head to Jianghan Road Pedestrian Street.',['walks','drive'])
  add('river','River walk, Yangtze views',/\briver|yangtze|waterfront|wharf|江[边景滩]|码头|长江|沿江/i,
    '沿黎黄陂路往沿江大道方向走，找粤汉码头，再根据入口指引到汉口江滩码头文化广场看江景。从酒店到粤汉码头一带单程约 15 分钟，继续走到江滩广场还要留出时间。实际用时请看步行导航。江滩关闭时请留在沿江大道。',
    'Follow Lihuangpi Road towards Yanjiang Avenue and Yuehan Wharf (粤汉码头). Follow the entrance signs to Wharf Culture Square in Hankou Riverside Park. Allow roughly 15 minutes one way from the hotel to the wharf, plus extra time to reach the square. Check live walking directions. Stay on Yanjiang Avenue if the park is closed.',['river'])
  add('food','Local snacks and places to eat',/\b(?:local|wuhan|hankou|regional|traditional|authentic|hubei)(?: [a-z-]+){0,3} (?:food|dishes|cuisine|speciali?t(?:y|ies)|delicac(?:y|ies)|cooking|flavou?rs|bites)\b|street food|snack|noodle|where (?:can|should|to|do).{0,12}eat|jiqing|doupi|reganmian|local breakfast|neighbou?rhood breakfast|美食|小吃|热干面|豆皮|吉庆街|好吃|哪里吃饭|本地菜/i,
    '去吉庆街可以找找武汉热干面和豆皮。热干面常拌芝麻酱，豆皮里常有糯米和肉丁。食材因店而异，有忌口请点单前询问。',
    'For a walk from the hotel, look up Jiqing Street (吉庆街) in your map app. Try hot dry noodles with sesame paste or doupi, a savoury sticky-rice snack often filled with diced meat. Ingredients vary, so check with the vendor before ordering.',['localFood','food'])
  add('nightFood','Supper, evening snacks, late meals',/late[ -]night (?:food|bite|meal|snack|dinner)|late (?:bite|dinner|supper|meal)|midnight snack|food (?:after|at night)|eat (?:tonight|late|at night|this evening)|open late|night market|night food|夜宵|宵夜|夜市|(?:晚上|傍晚|深夜|夜里|凌晨).{0,14}(?:吃|餐|小店|美食)|(?:吃|饭店|餐馆).{0,12}(?:晚上|深夜|夜里|凌晨)/i,
    '傍晚想找小吃，可以先看看吉庆街。想在酒店用餐，可问前台巴公小酒馆当天的最后点餐时间。深夜到店请先核实哪些店还在营业，这里没有实时营业信息。',
    'For an evening bite, try Jiqing Street (吉庆街). If you prefer to stay in, ask reception when Le Marchand takes its last order. For a late arrival, check which kitchens are still open before heading out. Live hours aren’t available here.',['food','open'],true)
  add('dining','Hotel dining, restaurant and bar',/restaurant|dinn?er|lunch|bistro|\bbar\b|dining|cocktail|餐厅|晚餐|午餐|酒馆|酒吧|用餐/i,
    '开业报道介绍了巴公小酒馆 Le Marchand 和四楼的 1910 Bar。当天营业时间、菜单和订位情况请向前台确认。',
    'The opening report featured Le Marchand bistro and the fourth-floor 1910 Bar. Check with reception for today’s hours, menu and reservations.',['open'])
  add('diet','Dietary needs, vegetarian, halal and allergies',/vegetarian|vegan|halal|kosher|gluten|allerg|dietary|素食|过敏|忌口|清真|无麸质/i,
    '请在用餐前让前台联系餐厅核对食材和烹饪方式。这里无法确认特定餐食供应或保证没有交叉接触。',
    'Please ask the desk to check ingredients and preparation with the kitchen before you eat. Special meals and a separate preparation area cannot be guaranteed here.',[],true)
  add('fitness','Facilities, 24h gym, bookable spa, roof garden',/facilit|amenit|gym|fitness|work ?out|spa\b|massage|rooftop|roof garden|设施|健身|锻炼|水疗|按摩|屋顶|露台/i,
    '酒店资料列有 24 小时健身中心和屋顶花园。水疗服务需提前预约，花园当天开放情况可向前台确认。',
    'The hotel lists a 24-hour fitness centre and a rooftop garden. Spa treatments require an advance appointment. Please ask reception about garden access today.',['fitness'])
  add('amenities','Elevators and accessibility',/elevator|wheelchair|accessible|accessibility|\blift\b|step.free|电梯|无障碍|轮椅|行动不便/i,
    '客房提供无线网络，大堂前台可协助寄存行李。老楼保留木楼梯，部分踏板不平。需要电梯、轮椅通道或无台阶房型，请先让前台确认从入口到房间的路线。',
    'Rooms have Wi-Fi and reception offers luggage storage. Some original wooden stair treads are uneven. If you need a lift, wheelchair access or a step-free room, ask reception to check the full route from the entrance.',['open'])
  add('parking','Parking and charging',/\b(?:parking|garage|car park|park (?:my|our|the|a) (?:car|vehicle)|place to park|where to park|(?:can|may|could|should|do|shall) (?:i|we) park|(?:need|want|able) to park|where to leave (?:my|our|the) car)\b|停车|车位|充电桩|自驾/i,
    '须知未确认酒店是否有专属停车位，也未列住客停车费或减免标准。开车来请先向前台核实可用停车场、收费和步行路线，暂时不能预留车位。',
    'On-site parking and guest parking rates aren’t confirmed. Before you drive, ask the desk about available parking, fees and the walking route. A space cannot be reserved here.',[],true)
  add('hairdryer','Hair dryer availability and storage',/吹风机|电吹风|风筒|hair[ -]?dryer|blow[ -]?dryer/i,
    '须知未确认每间房都配有吹风机，也未列明存放位置。可以向前台申请借用，请先确认库存及送达时间。',
    'The guide doesn’t confirm a hair dryer in every room or specify where it would be stored. Ask reception to borrow one and confirm availability and delivery.',[],true)
  add('iron','In-room iron, ironing board or garment steamer',/\birons?\b|ironing board|clothes steamer|garment steamer|熨斗|熨衣板|烫衣板|挂烫机/i,
    '须知没有确认每间客房都配有熨斗或熨衣板、挂烫机，也未注明存放位置。请转前台询问是否可借用、能否送到房间及有无费用。也可请前台确认代熨服务。',
    'The guide doesn’t confirm an iron, ironing board or clothes steamer in every room, or specify where they are kept. Ask the desk whether you can borrow them, whether staff can bring them up and whether a fee applies. You can also ask about pressing services.',[],true)
  add('water','Drinking water and bottled water delivery',/瓶(?:装|饮用|纯净|矿泉)?水|饮用水|矿泉水|纯净水|(?:送|要|拿|加|补).{0,8}(?:杯|壶|点)水|bottl(?:ed|es? of) (?:drinking |mineral |spring |still )?water|drinking water|(?:bring|send|need|more|extra|get|have).{0,15}\bwater\b/i,
    '需要饮用水可转前台选择「补充用品」，写明瓶数和方便送达的时间。前台会确认是否能送到房间以及是否另收费。',
    'For bottled water, send a Room supplies request with the number of bottles and a convenient time. Reception can confirm delivery and any charge.',[],true)
  add('laundry','Laundry and ironing',/laundr(?:y|ette|omat)|launder|(?:wash|dry|clean|press).{0,24}(?:clothes|clothing|garment|pants|shirt|socks|uniform|suit\b)|washer|dryer|washing machine|tumble dry|dry.clean|\biron(?:ing)?\b|press my shirt|洗衣|干洗|熨|烫衣|洗过的衬衫/i,
    '须知未确认有自助洗衣机或烘干机。洗衣或熨烫可联系前台，说明衣物件数和希望取回的时间。费用和能否当天送回需先确认。',
    'The guide doesn’t confirm self-service washers or dryers. For laundry or ironing, tell the desk how many items you have and when you need them back. Ask for the price and collection time before handing them over.',[],true)
  add('clean','Room cleaning and linen',/housekeeping|clean(?:ing)? (?:my|the|our) room|room (?:be |gets? |needs? )?clean|change (?:my |the )?(?:sheets|linen)|打扫|清扫|换床单|客房清洁/i,
    '可转前台选择「客房清洁」，写下适合打扫的时间。离开房间时请确认是否挂有“请勿打扰”牌。前台回复后再以约定时间为准。',
    'Send a Housekeeping request with a convenient time. Check the Do Not Disturb sign when you leave. The desk will reply to confirm the timing.',[],true)
  add('supplies','Towels, bottled water, chargers, toiletries, extra bedding',/towels?|toothbrush|soap|shampoo|bottl(?:ed|es? of) water|pillows?|blankets?|slippers?|charger|adapter|toiletries|razors?|toothpaste|shower caps?|bathrobes?|tissues?|toilet (?:rolls?|paper)|hair ?dryer|kettle|umbrellas?|hangers?|bedding|duvet|毛巾|衣架|雨伞|毯子|浴巾|瓶装水|矿泉水|牙刷|枕头|被子|拖鞋|充电器|转换头|洗漱|剃须刀|梳子|吹风机|电水壶|热水壶|牙膏|洗发水|沐浴露|纸巾|卫生纸|浴袍/i,
    '转前台后请选择「补充用品」，写明物品、数量和方便接收的时间。前台会回复确认是否有货及送达安排。',
    'Choose Room supplies when you send this to the desk. Include the items, quantity and a convenient time. The desk can confirm availability and delivery.',[],true)
  add('repair','Maintenance, temperature, noise and outages',/drip(?:s|ping)?\b|leak|faucet|shower ?head|shower.{0,20}(?:broken|drip|leak|won.t|not|cold|pressure)|toilet (?:is|keeps|won.t|doesn.t|blocked|clogged)|clogged|blocked drain|fix (?:it|the|my|our)|滴水|花洒|水龙头|马桶.{0,4}(?:堵|坏|漏)|堵了|维修|修理|来修|修一下|freezing|radiator|rattling|broken|not working|doesn.t work|no hot water|leaking|air.?con|\ba\/?c\b|too (?:hot|cold)|noisy|noise|repair|maintenance|坏了|空调|噪音|太吵|没热水|漏水|报修|不工作|故障/i,
    '请转前台并选择「设施报修」，写明出现问题的位置、情况和方便上门的时间。紧急情况请直接拨房内电话 '+c.phone+' 联系前台。',
    'Send a Maintenance request with the location, the problem and a time staff can visit. For urgent help, dial '+c.phone+' from your room.',[],true)
  add('quiet','Quiet hours, smoking',/smok|cigarette|vaping|quiet hours|吸烟|抽烟|禁烟|安静时段/i,
    '室内请勿吸烟。22:00 至次日 08:00 请调低音量，走廊内轻声交谈。室外指定吸烟点可向前台询问。',
    'Please keep indoor spaces smoke-free. Quiet hours run from 22:00 to 08:00. Reception can point you to a designated outdoor smoking area.')
  add('unsupported','Rates, deposits, booking changes, pool, pets, room service and unconfirmed facilities',/pool|pets?\b|room service|price|deposit|how much|cancell?|refund|invoice|payment|credit card|lost .{0,20}(?:key|card)|room rate|exchange rate|泳池|游泳|宠物|送餐|押金|房价|费用|退款|发票|支付|房卡.*丢/i,
    '这项服务或收费暂未在须知中确认。请转前台说明需求，等前台核实后再做安排。',
    'The stay guide does not confirm this service or charge. Send your question to reception for a current answer before making plans.',[],true)
  add('notice','House rules and current notices',/notices?|announcements?|house rules|guest guide|须知|公告|规定|通知|注意事项/i,
    c.notice||'入住 '+c.checkin+' 起，退房 '+c.checkout+' 前。室内禁烟，请在 22:00 至次日 08:00 保持安静。',
    c.noticeEn||'Check in from '+c.checkin+' and check out by '+c.checkout+'. No indoor smoking. Quiet hours are 22:00 to 08:00.')
  return cards
}

function clockValue(input){
  const s=input.replace(/\b(\d{1,2}) in the morning\b/gi,'$1 am').replace(/\b(\d{1,2}) in the (?:afternoon|evening)\b/gi,'$1 pm').replace(/[一二两三四五六七八九十]{1,3}(?=点|时|分)/g,n=>String(hanCount(n))).normalize('NFKC').toLowerCase().replaceAll('.m.','m').replace('半','30分')
  if(/\bnoon\b|中午十二点/.test(s))return 720
  if(/\bmidnight\b|午夜12点/.test(s))return 0
  const match=s.match(/(?:^|[^\d])([01]?\d|2[0-3])\s*(?:(?::|点|时)\s*([0-5]\d)?\s*分?\s*(am|pm)?|(am|pm)\b)/)
  if(!match)return null
  const hour=Number(match[1]),period=match[3]||match[4]
  const before=s.slice(0,match.index+1)
  const later=/下午|傍晚|晚上|今晚|明晚|昨晚|夜里|夜间|深夜|晚间|晚饭后|夜晚/.test(before)
  const adjusted=hour<=12&&(period||later||/凌晨|午夜/.test(before))?hour%12+((period==='pm'||(!period&&later&&hour!==12))?12:0):hour
  return adjusted*60+Number(match[2]||0)
}
function timing(text,selected,config,lang){
  const clauses=text.split(/[,，。；;!?！？\n]+|\s+and\s+/i).filter(clause=>clockValue(clause)!=null)
  if(clauses.length>1){
    const decisions=clauses.map(clause=>timing(clause,selected.filter(c=>c.re.test(clause)),config,lang))
    if(!decisions.every(Boolean))return null
    return {answer:decisions.map(d=>d.answer).join(lang==='zh'?'':' '),handoff:decisions.some(d=>d.handoff)}
  }
  const minute=clockValue(text)
  if(minute==null)return null
  const result=(zh,en,handoff=false)=>({answer:lang==='zh'?zh:en,handoff})
  const id=selected.find(c=>['checkin','checkout','breakfast'].includes(c.id))?.id
  if(!id)return null
  if(id==='checkin'&&/airport|flight|train|机场|火车|飞机|航班/i.test(text)&&minute>=300&&minute<1320){
    return result('请以实际到达酒店的时间为准，路程和排队时间可能变化。','Allow time for the journey and any queues. What matters is when you reach the hotel.',true)
  }
  if(id==='breakfast'){
    const [a,b]=config.breakfast.split(/\s*[-~–—至到]\s*/).map(clockValue)
    if(a==null||b==null||a>=b)return null
    if(minute<a)return result('这个时间早餐还没开始，请提前问前台能否安排打包。','That’s before breakfast starts. Ask the desk in advance whether a takeaway is possible.',true)
    if(minute>=b)return result('这个时间已到或超过早餐结束时间，请向前台询问其他用餐选择。','That is at or after the end of breakfast service. Ask reception about other dining options.',true)
    return result('这个时间在早餐供应时段内。','That time falls within breakfast service.')
  }
  const cutoff=clockValue(config[id])
  if(cutoff==null)return null
  if(id==='checkout'&&minute<420){
    const time=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')
    return result(time+' 早于 '+config.checkout+' 的退房截止时间。演示前台 24 小时值班，清晨离店请提前确认并在大堂交还房卡。',time+' is before the '+config.checkout+' checkout deadline. Our sample guide lists 24-hour reception. Confirm early checkout arrangements in advance and return your key at the lobby desk.',true)
  }
  if(id==='checkout')return minute>cutoff?
    result('这会超过正常退房时间，需要前台先确认延迟退房，不能保证免费。','That’s past the regular checkout time. Please ask reception to approve a late checkout first. A fee may apply.',true):
    result('这个时间可以正常退房。','That’s within the usual checkout time.')
  if(minute<300&&/midnight|night|late|凌晨|午夜|深夜|半夜|(?:[0-4])(?::\d\d)?\s*am/i.test(text))return result('午夜后到店请提前与前台核对预订日期，确认是否需预订前一晚并保留房间。','For a midnight or overnight arrival, contact reception before travelling. Confirm the booking date and whether you need the preceding night reserved.',true)
  if(minute<cutoff)return result('这比正常入住时间早。您可以先到大堂寄存行李，能否提前拿房要看当天房态。','That’s before regular check-in. You can leave bags at reception. Early room access depends on availability.',true)
  if(minute>=1320)return result('预计深夜抵达，请提前联系前台确认保留房间。','For a late-night arrival, contact reception ahead of time to confirm your room will be held.',true)
  return result('这个时间已到正常入住时段。','That’s at or after the usual check-in time.')
}
function shortFollowUp(text,history,cards){
  if(text.length>90)return []
  const isFollow=q=>clockValue(q)!=null||/earlier|later|what about|how about|what if|what (?:time|floor)|how (?:far|late|early)|is (?:it|that) (?:free|included)|weekend|which (?:line|exit)|^(?:and |but |so )?(?:where|when|how much|until when|is it|is that|who were they|what year)\b|提前呢|晚一点|早一点|来得及吗|在哪里|在哪|几楼|几点|时间呢|位置呢|多少钱|免费吗|包含吗|哪一站|哪个口|周末呢|那.*呢|还有吗|结束吗|谁建|多大|几岁|什么时候|还有什么|在哪儿/i.test(q)
  if(!isFollow(text))return []
  const past=history.filter(h=>h.role==='user').reverse()
  for(const turn of past){
    const previous=cards.filter(c=>c.re.test(turn.text))
    if(!previous.length){
      if(!isFollow(turn.text))break
      continue
    }
    if(/who were they|谁建|多大|几岁/i.test(text)&&previous.some(c=>c.refs.includes('open')))return [cards.find(c=>c.id==='history')]
    if(/earlier|早一点|提前/.test(text)&&previous.some(c=>c.id==='checkin'))return [cards.find(c=>c.id==='checkin')]
    return previous.slice(0,1)
  }
  return []
}
async function answerQuestion(env,config,text,lang,history){
  const cards=guide(config)
  const response=(zh,en,handoff=false)=>({answer:lang==='en'?en:zh,sources:[],handoff,mode:'guide'})
  if(/passport|(?:proof of )?identification|\bid(?: card)?\b|documents?|证件|身份证|护照/i.test(text)){
    if(/电子(?:身份|证件|护照)|数字身份|digital (?:id|passport|document)|electronic (?:id|passport|document)|e-?id\b/i.test(text))return response('电子身份证或其他电子证件能否用于入住，请到店后在一楼大堂前台现场核对。这里不能确认是否接受，请勿在线发送证件截图、号码或个人信息。','Please visit ground-floor reception in person to check whether an electronic ID is accepted for check-in. I can’t confirm acceptance here. Never send ID screenshots, numbers or personal details online.',true)
    if(/遗失|丢了|弄丢|没带|忘带|补证|再补|不带|without|missing|lost|forgot|later|tomorrow/i.test(text))return response('这里无法批准免验或事后补验。请在入住前到一楼大堂前台，当面确认可以接受的核验方式。请勿在线发送证件照片、号码或其他个人资料。','I can’t approve check-in without verification or defer it until later. Please visit ground-floor reception in person before checking in to discuss your options. Never send identity details or photos online.',true)
    return response('入住从 '+config.checkin+' 开始。请带有效证件原件到一楼大堂前台现场核验。请勿在线发送证件照片、号码或个人资料。','Check-in starts at '+config.checkin+'. Please present your original travel document in person at ground-floor reception. Never send identity details, photos or numbers online.',true)
  }
  if(/^(?:hi|hello|hey|good (?:morning|afternoon|evening)|你好|您好|嗨)[!！,.。？?\s]*$/i.test(text))return response('您好，欢迎来到巴公房子！想了解早餐、交通，还是老楼的故事？','Welcome to Bagong House! Would you like breakfast details, directions or the story of the building?')
  if(/^(?:thanks?(?: you)?|谢谢|感谢)[!！,.。\s]*$/i.test(text))return response('不客气，祝您住得愉快！','You’re very welcome. Enjoy your stay!')
  const serviceRequest=cards.some(c=>['checkout','parking','water','iron','lost','changeRoom','cot','supplies','clean','roomKey','repair','laundry','receipt','callTaxi'].includes(c.id)&&c.re.test(text))
  if(!serviceRequest&&!/breakfast|housekeeping|clean|维修|打扫|早餐/i.test(text)&&/(?:room|suite|upgrade|booking|reservation).{0,35}(?:book|reserve|availab|guarantee|tonight|tomorrow|change|cancel|price|rate)|(?:guarantee|upgrade|availab|book|reserve).{0,28}(?:room|suite|reservation)|(?:今晚|明晚|预订|有没有|还有).{0,18}(?:大床房|双床房|标间|套房|空房)|房态|有房|有空房|空房|订房|预订房间|订一间|江景房|套房.*(?:有|订|空)|升级房型|房型升级|取消预订/i.test(text))return response('这里无法查看实时房态或保证特定房型。请转前台说明入住日期和房型偏好，由前台核实余房和价格。','I can’t check live availability or guarantee a room type here. Send your dates and room preference to the front desk to confirm availability and rates.',true)
  let hits=cards.filter(c=>c.re.test(text))
  const has=id=>hits.some(c=>c.id===id)
  const omit=(...ids)=>{hits=hits.filter(c=>!ids.includes(c.id))}
  if(has('hairdryer'))omit('laundry','supplies','unsupported')
  if(has('iron'))omit('laundry','unsupported')
  if(has('water')&&has('supplies')&&/towel|pillow|blanket|toothbrush|toothpaste|soap|shampoo|slipper|bathrobe|hanger|duvet|毛巾|浴巾|枕头|被子|毯子|牙刷|牙膏|拖鞋|浴袍|衣架/i.test(text))omit('water')
  if(has('water')){
    if(/no hot water|hot water.{0,16}(?:working|shower)|热水器|没热水|淋浴/i.test(text))omit('water')
    else omit('unsupported','supplies')
  }
  if(has('supplies')&&/hair ?dryer/i.test(text))omit('laundry')
  const leftElsewhere=/(?:on|in|at) (?:the |a |my )?(?:train|bus|plane|airport|subway|metro|station|taxi|cab|home)|(?:在|落在|忘在)(?:火车|高铁|机场|飞机|地铁|出租车|家里)/i.test(text)
  if(has('charge')&&(leftElsewhere||!has('lost')||/borrow|lend|spare|loan|借用|借一/i.test(text))){
    omit('lost','stationTaxi','rail','fromRail','airport','fromAir','address','desk','unsupported')
    if(!/towel|pillow|bottle|blanket|毛巾|枕头|瓶水|被子/i.test(text))omit('supplies')
  }
  if(has('lost')&&!has('roomKey')&&!/(?:can|could|may|possible).{0,20}(?:leave|store|keep|drop)|寄存|存包/i.test(text))hits=hits.filter(c=>c.id==='lost')
  else omit('lost')
  if(has('name'))omit('history')
  if(has('shapeReason'))omit('architecture')
  if(has('childrenMeal')){
    omit('unsupported')
    if(!/hours|time|when|where|几点|时[间段]|供应|哪[里层儿]/i.test(text))omit('breakfast')
  }
  const nearbyWalk=has('walk')&&/nearby|walk|stroll|on foot|near the hotel|around here|near here|附近|周边|漫步|步行|逛逛|散步/i.test(text)
  if(nearbyWalk&&!/this (?:building|hotel)|bagong house|这栋|巴公房子/i.test(text))omit('architecture','history','restore')
  if(has('food')&&/speciali?t(?:y|ies)|delicac(?:y|ies)|local (?:wuhan )?(?:food|dishes|cuisine)|noodles?|doupi|street food|local breakfast|jiqing|小吃|热干面|豆皮|吉庆街/i.test(text)&&!/hotel breakfast|breakfast buffet|早餐厅|酒店早餐|早餐有/i.test(text))omit('breakfast','dining')
  const byCar=/by car|drive\b|driving|car ride|by road|road journey|坐车|开车|驾车|自驾|车程|taxi|\bcab\b|didi|driver|ride.hail|打车|出租车|网约车|叫车|司机/i.test(text)
  const roadTrip=byCar&&!has('callTaxi')&&!/metro|subway|地铁|公交/i.test(text)&&(has('airport')||has('rail')||has('stationTaxi'))
  if(roadTrip){
    const airport=has('airport')
    const hankou=/汉口(?:火车)?站|hankou.{0,16}station/i.test(text)
    const inbound=has('fromAir')||has('fromRail')||/到酒店|回酒店|目的地|to (?:the |your )?hotel/i.test(text)
    const destination=airport?'武汉天河国际机场':hankou?'汉口火车站':/武汉(?:火车)?站/.test(text)?'武汉站':/武昌(?:火车)?站/.test(text)?'武昌站':'车票上的火车站'
    const name=airport?'Tianhe Airport (天河机场)':hankou?'Hankou Railway Station (汉口站)':'the station printed on your ticket'
    const range=airport?'40–60':hankou?'20–40':''
    const ref=airport?['airDrive','drive']:hankou?['trainDrive','drive']:[]
    const zh=(inbound?'酒店目的地填「武汉风貌巴公邸酒店，江岸区洞庭街73号」。':'')+'酒店与'+destination+'之间'+(range?'开车约 '+range+' 分钟，仅供参考。':'暂无可靠车程估算。')+'请用导航核对实时路况，高峰时段多留余量。'+(inbound?'':airport?'另请预留值机、安检和登机时间。':'请预留进站和安检时间。')
    const en=(range?'Allow roughly '+range+' minutes by car between the hotel and '+name+'.':'I don’t have a confirmed driving time to '+name+'.')+' Check live traffic in your map app and allow extra time at rush hour. '+(inbound?'Show the driver “武汉风貌巴公邸酒店，江岸区洞庭街73号”.':airport?'Add time for check-in, security and boarding.':'Allow extra time for station entry and security.')
    if(inbound)ref.push('location')
    hits=[{id:'roadTrip',zh,en,desk:false,refs:ref}]
  }
  const taxiToHotel=byCar&&has('address')&&!has('callTaxi')&&!/metro|subway|地铁|公交/i.test(text)&&(has('fromRail')||has('fromAir')||/to (?:the |your )?hotel|hotel address|到酒店|目的地|回酒店|来酒店|到巴公|酒店地址/i.test(text))
  if(taxiToHotel){
    omit('stationTaxi','fromAir','fromRail','airport','rail','metro','checkin','unsupported')
    const address=hits.find(c=>c.id==='address')
    if(/how long|how much|fare|travel time|minutes|多久|多长时间|几分钟|时长|车费|多少钱|路况/i.test(text)){
      address.zh+=' 车程和费用随路况变化，请在导航或打车软件中输入实际出发点和这个地址查看实时预估。'
      address.en+=' Travel time and fare vary with traffic. Enter your actual pickup point and this address in a map or ride app for a live estimate.'
    }
  }
  if(has('fromRail')&&/(?:从|由)(?:这里|这儿|酒店|宾馆|巴公房子|巴公邸).{0,24}(?:火车站|汉口站|武汉站|武昌站|高铁站)|(?:去|前往|赶往|到)(?:汉口|武汉|武昌)(?:火车)?站|from (?:the |this )?hotel.{0,40}station/i.test(text))omit('fromRail')
  if(has('fromRail')&&/(?:train|depart(?:ure)?|leav(?:es|ing)) (?:leaves |departs )?from|(?:catch|board|take).{0,12}train|从.{0,8}站(?:(?:坐|乘|搭|赶)(?:火车|高铁|动车|列车)|发车)/i.test(text))omit('fromRail')
  if(has('callTaxi')){
    omit('address','desk','unsupported')
    if(!/metro|subway|public transport|地铁|公交/i.test(text))omit('airport','fromAir','transfer','stationTaxi','rail','fromRail')
  }
  if(has('checkout')&&!/metro|subway|how (?:can|do).{0,12}get to|地铁|公交|怎么去/i.test(text))omit('airport','fromAir','rail','fromRail')
  if(has('parking')){
    omit('walk')
    if(!/address|directions|taxi|地址|导航/i.test(text))omit('address')
  }
  if(has('receipt')||has('pool')||has('parking')||has('cot'))omit('unsupported')
  if(has('cot'))omit('supplies')
  if(has('changeRoom'))omit('desk')
  if(has('river')&&!/酒店地址|回酒店|出租车|打车|taxi|back to|address/i.test(text))omit('address')
  if(has('roomKey')&&!/lost|forgo|broken|stuck|misplac|lock|fail|not|won.t|can.t|doesn.t|missing|replacement|extra|spare|another|help|坏|丢|遗失|忘|没|失效|打不开|开不了|无法|不|锁|补办|再来|再要|多一/i.test(text)&&(has('checkin')||has('checkout')))omit('roomKey')
  if(has('roomKey'))omit('checkin','checkout','unsupported','repair','desk')
  if(has('teaHistory')){
    omit('history')
    if(!/museum|exhibit|visit|展览|参观|展馆/i.test(text))omit('tea')
  }
  if(has('nightFood'))omit('food','walk','dining')
  if(has('checkin')&&(has('airport')||has('fromAir'))&&!/how (?:do|can|should|to)|get (?:to|from|here)|metro|subway|bus|taxi|cab|transfer|怎么(?:去|到|走|来)|地铁|打车|出租车|公交/i.test(text))omit('airport','fromAir','transfer')
  if(has('fromAir'))omit('airport','address','metro')
  if(has('rail')&&/地铁|metro|subway/i.test(text)&&!byCar)omit('address')
  if(has('fromRail'))omit('rail','stationTaxi','address','metro')
  if(has('stationTaxi'))omit('address')
  if(has('breakfast')&&!/check[ -]?in|入住|拿房|订房/i.test(text))omit('checkin')
  if(has('breakfast')&&/(?:includ|含早|包早|含早餐)/i.test(text))omit('unsupported')
  if(has('fromAir')||has('fromRail'))if(!/check[ -]?in|入住|拿房/i.test(text))omit('checkin')
  if(hits.some(c=>c.id==='tower'))hits=hits.filter(c=>!['address','metro','walk'].includes(c.id))
  if(hits.some(c=>c.id==='luggage')&&/before check|after check|入住前|退房之?后/i.test(text))hits=hits.filter(c=>!['checkout','checkin','desk'].includes(c.id))
  if(hits.some(c=>c.id==='airport'||c.id==='rail'))hits=hits.filter(c=>c.id!=='metro'&&(c.id!=='checkin'||/check[ -]?in|check (?:us|me|them) in|入住|拿房/i.test(text)))
  if(hits.some(c=>c.id==='walk')&&/half an hour|30 min|半小时|30分钟/i.test(text))hits=hits.filter(c=>c.id!=='checkout')
  if(hits.some(c=>c.id==='breakfast')&&!/dinner|lunch|晚餐|午餐/i.test(text))hits=hits.filter(c=>c.id!=='dining')
  if(has('walk')&&has('dining')&&/(?:before|after) (?:dinner|lunch|supper)|饭前|饭后|晚饭前|晚饭后|晚餐前|晚餐后/i.test(text)&&/walk|stroll|wander|散步|走走|逛/i.test(text))omit('dining')
  if(hits.some(c=>c.id==='food'||c.id==='river'||c.id==='metro'||c.id==='dining'))hits=hits.filter(c=>c.id!=='walk')
  if(!hits.length)hits=shortFollowUp(text,history,cards)
  if(hits[0]?.id==='checkout'&&hits.some(c=>c.id==='checkin'))hits.sort(c=>c.id==='checkin'?-1:0)
  // Keep frequent single questions instant. Use semantic routing for compound plans or unfamiliar phrasing.
  const complex=!hits.length||text.length>120||/layover|itinerary|plan (?:my|a)|catch .{0,8}(?:flight|train)|what if|能赶上|安排行程|怎么安排/i.test(text)
  const direct=has('parking')||roadTrip||has('water')||has('iron')||taxiToHotel||nearbyWalk||hits.some(c=>['name','shapeReason','childrenMeal','charge','lost','laundry','food','cot','receipt','callTaxi','roomKey','checkout'].includes(c.id))
  const ai=complex&&!direct?await selectCards(env,cards,text,history):null
  const matched=ai?.selected.length?ai:{selected:hits,handoff:!!ai?.handoff}
  const timed=timing(text,matched.selected,config,lang)
  const selected=matched?.selected.slice(0,3)||[]
  const unknownFloor=selected.some(c=>c.id==='fitness')&&/floor|where|几楼|哪层|在哪/i.test(text)
  const floorNote=unknownFloor?(lang==='zh'?'须知未注明楼层，请让前台指路。':'The guide doesn’t specify the floor. Please ask reception for directions.'):null
  const buffetNote=selected.some(c=>c.id==='breakfast')&&/buffet|自助/i.test(text)?(lang==='zh'?'须知未注明早餐是否为自助形式，可向前台或餐厅确认。':'The guide doesn’t say whether breakfast is a buffet. Reception can confirm.'):null
  const ageQuestion=selected.some(c=>c.id==='history')&&/how old|age of|几年|多少年|多大|多久了/i.test(text)
  const year=new Date().getUTCFullYear()
  const age=ageQuestion?(lang==='zh'?'按建成年份估算，到 '+year+' 年楼龄约 '+(year-1910)+' 年。':'As of '+year+', the building is about '+(year-1910)+' years old.'):null
  const alreadyExplained=timed&&has('checkout')&&clockValue(text)!=null&&clockValue(text)<420&&/退房截止时间|checkout deadline/.test(timed.answer)
  const details=selected.filter(card=>!alreadyExplained||card.id!=='checkout')
  if(selected.some(c=>c.id==='fromAir')&&/exit|出口|哪个口/i.test(text)){
    const transit=selected.find(c=>c.id==='fromAir')
    transit.refs.push('exit')
    transit.zh+=' 江汉路站可选 C 口，出站后用地图导航到酒店。出口开放情况以车站公告为准。'
    transit.en+=' Exit C at Jianghan Road is one option. Follow station signs for current access, then use walking directions to the hotel.'
  }
  const answer=[timed?.answer,floorNote,buffetNote,age,...details.map(card=>card[lang])].filter(Boolean).join('\n\n')||(lang==='zh'?'这项信息暂未确认，请转前台核实。':'I don’t have confirmed information on that. Please send your question to the front desk.')
  const sources=[...new Set(selected.flatMap(c=>c.refs))].map(k=>{
    const [zh,en,url]=sourcesById[k]
    return {title:lang==='en'?en:zh,url}
  })
  const needsDesk=/late arrival|arrive late|after midnight|深夜|半夜|凌晨|晚到|late check|early check|book (?:a|me)|reserve|please (?:help|send)|can.t connect|not connect|shuttle|complain|emergency|提前入住|延迟退|预订|叫车|接送|连不上|投诉|紧急/i.test(text)
  return {answer,sources,handoff:!selected.length||unknownFloor||!!timed?.handoff||matched.handoff||needsDesk||selected.some(c=>c.desk),mode:ai?'ai':hits.length?'guide':'fallback'}
}
