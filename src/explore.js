const hotel = '武汉风貌巴公邸酒店'
const address = '武汉市江岸区洞庭街73号'
const englishAddress = '73 Dongting Street, Jiang’an District, Wuhan'
const opening = 'https://www.wuhan.gov.cn/sy/whyw/202412/t20241206_2494358.shtml'
const repairs = 'https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml'
const walkRefs = [
  'https://www.wuhan.gov.cn/sy/whyw/202305/t20230510_2198424.shtml',
  'https://www.wuhan.gov.cn/sy/whyw/202602/t20260215_2730584.shtml',
  'https://sw.wuhan.gov.cn/xwdt/mtbd/202310/t20231004_2274212.shtml'
]
const icons = {
  back:'M19 12H4m7-7-7 7 7 7',
  away:'M5 19 19 5M7 5h12v12',
  go:'M5 12h14m-7-7 7 7-7 7',
  copy:'M8 8h12v13H8zM4 16V3h11',
  save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  flip:'M4 10a8 8 0 0 1 14-3l2 3m0-6v6h-6M20 14a8 8 0 0 1-14 3l-2-3m0 6v-6h6',
  map:'M3 10 21 3l-7 18-3-8z'
}
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`
const external = (url, label, cls = '') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${label}${icon('away')}</a>`
const mapURL = name => 'https://uri.amap.com/search?keyword='+encodeURIComponent(name)+'&city=420100&view=map&src=bagong1910'
const select = (key, options, current) => `<div class="bx-choices">${options.map((item,i)=>`<button data-${key}="${i}" aria-pressed="${current===i}">${item}</button>`).join('')}</div>`
const credit = t => t('AI 建筑插画 · 仅作示意','AI illustration · Artistic interpretation')
function architecture(t) {
  return [
    [t('街角穹顶','The dome'),t('顺着穹顶，找到两座房子','Two buildings, one skyline'),
      t('站在黎黄陂路，先找屋顶那道圆弧。沿着两侧红墙往里看，这座公寓其实分成两座。小巴公靠黎黄陂路，大巴公靠兰陵路，中间藏着一方三角形天井。',
        'Look up from Lihuangpi Road to spot the curve of the dome. Behind this corner are two apartment buildings. Little Bagong faces Lihuangpi Road and Big Bagong faces Lanling Road. A triangular courtyard lies between them.'),
      t('谁建了巴公房子？','Who built Bagong House?'),opening],
    [t('清水红砖','Brickwork'),t('老砖为什么深浅不一？','Why do the bricks vary in colour?'),
      t('留意窗边的砖色。修缮时，工匠一点点剥掉旧涂层，让砖面重新露出来，再逐块检查。整栋楼的清水墙约有 56 万块砖，深浅不同的红色也就留了下来。',
        'Look beside the windows for subtle changes in colour. Craftspeople removed old layers of paint to reveal the original brickwork, inspecting some 560,000 bricks individually. You can still see the variations in the reds.'),
      t('红砖是怎么修复的？','How was the red brickwork restored?'),repairs],
    [t('门廊立柱','The portico'),t('门柱上的小石子','The pebbles in the pillars'),
      t('仔细看门厅的立柱，细小的石子露在表面。这叫水刷石。工匠要等砂浆半干，再一遍遍刷洗，让石子自然显露。仅一个门厅的四根门柱就花了七天。',
        'Tiny stones show through the surface of the entrance columns. Craftspeople waited until the mortar was partly set, then washed it in stages to expose the pebbles. Four columns at one entrance took seven days.'),
      t('巴公房子还有哪些建筑特色？','What other architectural details should I look for?'),repairs],
    [t('大门','Entrance'),t('门后，公寓变成了酒店','From apartments to guest rooms'),
      t('推门而入，长长的走廊串起一间间屋子。这里曾是公寓，改成酒店时保留了许多旧有格局。开业时的 45 间客房，户型各不相同。',
        'Beyond the entrance, a long corridor connects the rooms of what was once an apartment house. The hotel kept much of the original layout, giving its 45 guest rooms a striking variety of floor plans.'),
      t('巴公房子什么时候变成酒店的？','When did Bagong House open as a hotel?'),opening],
    [t('内院','Courtyard'),t('从内院走上万里茶道','A courtyard on the Tea Road'),
      t('红墙背后还有一段茶叶往事。汉口曾是中俄茶叶贸易的重要港口。开业报道记载，大巴公一楼中庭的万里茶道展览馆里，能看到茶刀、天平和砖茶模具。参观前请向前台确认开放安排。',
        'Hankou was an important port in the tea trade between China and Russia. When the hotel opened, the Tea Road exhibition in Big Bagong’s ground-floor courtyard displayed tea knives, scales and moulds for tea bricks. Ask reception about visiting today.'),
      t('巴公房子与万里茶道有什么关系？','How is Bagong House connected to the Tea Road?'),opening]
  ]
}
function building(t, active) {
  const stories = architecture(t)
  const [,title,body,ask,source] = stories[active]
  return `<div class="bx-story">
    <section>
      <div class="bx-picture"><img src="/hero.webp" alt="${t('街角的巴公房子','Bagong House on the corner')}">
        ${stories.slice(0,4).map(([name],i)=>`<button class="bx-pin bx-p${i}" data-section="${i}" aria-label="${name}" aria-pressed="${i===active}"><span>0${i+1}</span></button>`).join('')}
      </div>
      <div class="bx-caption">${credit(t)}</div>
      ${select('section',stories.map((s,i)=>(i+1)+' · '+s[0]),active)}
    </section>
    <section class="bx-text" aria-live="polite">
      <small>0${active+1} &nbsp; / &nbsp; 0${stories.length}</small><h2>${title}</h2>
      <p>${body}</p>
      ${external(source, t('出处 · 长江日报，','Source · Changjiang Daily, ')+(source===repairs?'2022.05.25':'2024.12.06'),'bx-source')}
      <button class="bx-ask" data-ask>${ask}${icon('go')}</button>
    </section>
    <section class="bx-years">
      <h2>${t('从公寓到酒店','From apartments to a hotel')}</h2>
      <ol>${[
        ['1910',t('俄国茶商巴诺夫兄弟建成巴公房子。','The Banov brothers, Russian tea merchants, built Bagong House.')],
        ['2021',t('列为湖北省文物保护单位。','The building received provincial heritage protection.')],
        ['2023.05',t('修缮后的红砖外墙亮相。','The restored brick façade was unveiled.')],
        ['2024.12',t('12 月 5 日，武汉风貌巴公邸酒店开业。','The hotel opened on 5 December.')]
      ].map(([date,entry])=>`<li><b>${date}</b>${entry}</li>`).join('')}</ol>
      ${external(opening,t('时间轴出处 · 武汉市人民政府','Timeline source · Wuhan Municipal Government'),'bx-source')}
    </section></div>`
}

const stops = {
  hotel:[hotel,'Back to the hotel','从洞庭街回到酒店，门牌 73 号。','Look for No. 73 on Dongting Street.'],
  corner:['巴公房子','Bagong House','站在街角人行道上，找一找圆顶和弧形露台。','Find the dome and curved terrace from the pavement.'],
  road:['黎黄陂路','Lihuangpi Road','沿街慢走，留意梧桐荫里的老窗和门牌。','Look for old windows and street numbers beneath the plane trees.'],
  cafe:['黎黄陂路','Lihuangpi Road','在街边选一家咖啡馆，给自己留会儿看街景的时间。','Choose a café and take a seat by the window to watch the street go by.'],
  quay:['粤汉码头','Yuehan Wharf','沿江大道一侧看码头街景，按现场标识过街。','Take in the wharf from Yanjiang Avenue. Use the marked crossings.'],
  river:['汉口江滩码头文化广场','Wharf Culture Square','看江面上的船影。如遇封闭，改走沿江大道。','Watch the boats on the Yangtze. Stay on Yanjiang Avenue if the park is closed.'],
  lane:['咸安坊','Xian’an Fang','从牌坊走进街巷，对比里份门楼与酒店门廊。','Step through the archway and compare the old alley gates with the hotel portico.'],
  pack:['平和打包厂旧址','Pinghe Packing Factory','从街面看老厂房的窗格与砖墙，参观以现场开放为准。','Look at the factory windows and brickwork from the street. Check signs before entering.'],
  snack:['吉庆街','Jiqing Street','沿街找找热干面和豆皮，赶时间就避开长队。','Look for hot dry noodles or doupi, a local sticky rice snack. Skip long queues if time is tight.'],
  shop:['江汉路步行街','Jianghan Road','沿步行街逛一小段，抬头看看老商铺的山墙。','Walk a short stretch of the pedestrian street and look up at the old shopfronts.']
}
// Each number includes the walk to a stop and time spent there.
const itineraries = [
  [
    [['corner',5],['road',15],['hotel',10]],
    [['road',15],['lane',30],['hotel',15]],
    [['road',20],['lane',35],['pack',35],['hotel',30]]
  ],[
    [['quay',15],['hotel',15]],
    [['road',10],['quay',15],['river',20],['hotel',15]],
    [['road',15],['quay',15],['river',30],['lane',35],['hotel',25]]
  ],[
    [['cafe',20],['hotel',10]],
    [['cafe',20],['snack',25],['hotel',15]],
    [['cafe',25],['snack',35],['shop',30],['hotel',30]]
  ]
]
const times = [30,60,120]
function walk(t, theme, duration) {
  const plan = itineraries[theme][duration]
  const titles=[
    [t('转角的红砖','Around the corner'), t('走进老里份','Through the old lanes'),t('从公寓到老厂房','Apartments to warehouses')],
    [t('到码头吹吹风','A breeze at the wharf'), t('梧桐树下走到长江边','Plane trees to the Yangtze'),t('沿江走进街巷','From the river to the lanes')],
    [t('街角一杯咖啡','Coffee on the corner'),t('咖啡与汉味小吃','Coffee and local bites'),t('一路吃到江汉路','A taste of Hankou')]
  ]
  return `<div class="bx-walk"><section class="bx-preferences">
    <h2>${t('想走多久？','How much time do you have?')}</h2>
    ${select('duration',times.map(n=>n+t(' 分钟',' min')),duration)}
    <h2>${t('今天想看什么？','What catches your eye?')}</h2>
    ${select('theme',[t('老建筑','Heritage'),t('江景','River'),t('咖啡小吃','Food & cafés')],theme)}
    <p class="bx-note">${t('从酒店出发，步行回到酒店。时间为每段步行和停留的合计估算，不含排队，赶时间请以地图为准。','All walks start and end at the hotel. Estimates include walking and time at each stop, excluding queues. Check the map before setting out.')}</p>
    </section>
    <section class="bx-plan" aria-live="polite">
      <small>${t('往返约 ','ROUND TRIP · ~')}${times[duration]}${t(' 分钟',' MIN')}</small>
      <h2>${titles[theme][duration]}</h2>
      <ol>${plan.map(([id,minutes],i)=>{
        const [zh,en,tip,tipEn] = stops[id]
        return `<li><span>${i+1}</span><div>
          <h3>${external(mapURL(zh),id==='hotel'?t('回到酒店',en):t(zh,en))}</h3>
          <p>${t(tip,tipEn)}</p></div><b>${minutes}${t(' 分钟',' min')}</b></li>`
      }).join('')}</ol>
      <p class="bx-note">${t('点站名在高德地图查看，再选「路线」步行导航。','Tap a stop to open Amap, then choose 路线 (Directions) and 步行 (Walk).')}</p>
      ${external(walkRefs[theme],t('沿途资料 · 武汉市政府网站','Local guide · City of Wuhan'),'bx-source')}
    </section></div>`
}
function taxi(t, reverse) {
  return `<section class="bx-taxi">
    <div class="bx-pass ${reverse?'bx-reverse':''}">
    ${reverse ? `<div lang="zh-CN"><small>司 机 师 傅 ， 您 好</small>
      <p>请送我到</p><h2>武汉风貌<br>巴公邸酒店</h2><strong>武汉市江岸区<br>洞庭街 73 号</strong>
      <p>如果门口不便停车，<br>请在附近安全处让我下车。谢谢！</p></div>` :
      `<div><img src="/hero.webp" alt=""><div class="bx-caption">${credit(t)}</div>
       <h2>${hotel}</h2><strong>${address}</strong><p>Hotel Banov Townscape Wuhan<br>${englishAddress}</p></div>`}
    </div>
    <button class="bx-flip" data-flip>${icon('flip')}${reverse?t('翻回地址卡','Back to address'):t('翻面给司机看','Show driver in Chinese')}</button>
    <div class="bx-actions">
      <button data-copy>${icon('copy')}${t('复制地址','Copy address')}</button>
      <button data-save>${icon('save')}${t('保存离线图片','Save image')}</button>
      ${external(mapURL(hotel),t('高德地图','Amap'))}
    </div>
    <p class="bx-note" role="status">${t('高德地图中选中酒店，点「路线」开始导航。','Select the hotel in Amap and tap 路线 for directions.')}</p>
  </section>`
}
async function saveCard() {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1440
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f8f4ea'
  ctx.fillRect(0,0,1080,1440)
  ctx.strokeStyle = '#a98046'
  ctx.lineWidth = 3
  ctx.strokeRect(42,42,996,1356)
  ctx.strokeRect(55,55,970,1330)
  ctx.textAlign = 'center'
  function line(text,y,size,red=false) {
    ctx.fillStyle = red?'#953c29':'#203c35'
    ctx.font = 'bold '+size+'px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    ctx.fillText(text,540,y,930)
  }
  line('司 机 师 傅 ， 您 好',200,50,true)
  line('请送我到',340,63)
  line('武汉风貌',545,133)
  line('巴公邸酒店',706,133)
  line('武汉市江岸区',902,76,true)
  line('洞庭街 73 号',1035,98,true)
  line('如果门口不便停车，请在附近安全处让我下车。',1210,40)
  line('Hotel Banov Townscape Wuhan',1300,42)
  const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'))
  if (!blob) throw Error('image')
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'Bagong-1910-Taxi.png'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}

export function openExplore(page, language, ask, minutes) {
  if (document.querySelector('dialog.bx-guide')) return
  let english = language === 'en'
  const t = (zh,en) => english ? en : zh
  let section = 0, reverse = false, theme = 0
  let duration = times.indexOf(Number(minutes))
  if (duration < 0) duration = 1
  const dialog = document.createElement('dialog')
  dialog.className = 'bx-guide'
  dialog.setAttribute('aria-labelledby', 'bx-title')
  function render() {
    dialog.lang = t('zh-CN','en')
    const title = {building:t('读懂巴公房子','Inside Bagong House'),route:t('汉口散步','A walk in Hankou'),taxi:t('回酒店卡','Back to the hotel')}[page]
    dialog.innerHTML = `<div class="bx-container">
      <div class="bx-bar">
        <button data-back aria-label="${t('返回','Back')}">${icon('back')}</button>
        <h1 id="bx-title">${title}</h1>
        <button data-language>${t('EN','中文')}</button>
      </div>
      ${page==='building'?building(t,section):page==='taxi'?taxi(t,reverse):walk(t,theme,duration)}
    </div>`
  }
  function close() {
    if (history.state?.bgGuide === page) history.back()
    else removeGuide()
  }
  let question
  function removeGuide() {
    window.removeEventListener('popstate',removeGuide)
    dialog.close()
    dialog.remove()
    if (question) ask?.(question, t('zh','en'))
  }
  render()
  document.body.append(dialog)
  history.pushState({...history.state,bgGuide:page},'')
  window.addEventListener('popstate',removeGuide)
  dialog.addEventListener('cancel',e=>{e.preventDefault(); close()})
  dialog.addEventListener('click', async e=>{
    const target = e.target.closest('button')
    if (!target) return
    const data = target.dataset
    const note = dialog.querySelector('[role="status"]')
    if ('back' in data) return close()
    if ('ask' in data) {
      question = architecture(t)[section][3]
      return close()
    }
    if ('copy' in data) {
      const text = hotel+' · '+address
      try {
        await navigator.clipboard.writeText(text)
        note.textContent = t('已复制中文酒店名和地址。','Chinese hotel name and address copied.')
      } catch {
        const input = document.createElement('textarea')
        input.readOnly = true
        input.value = text
        input.setAttribute('aria-label',t('中文地址','Chinese address'))
        note.textContent = t('请长按或选中下方地址复制。','Select and copy the address below.')
        note.append(input)
        input.select()
      }
      return
    }
    if ('save' in data) {
      try {
        await saveCard()
        note.textContent = t('请查看下载的司机卡图片，也可直接截屏保存。','Check your downloads for the driver card, or take a screenshot.')
      } catch {note.textContent = t('请翻到司机面后截屏保存。','Show the driver side and take a screenshot.')}
      return
    }
    if ('language' in data) english = !english
    if ('section' in data) section = Number(data.section)
    if ('theme' in data) theme = Number(data.theme)
    if ('duration' in data) duration = Number(data.duration)
    if ('flip' in data) reverse = !reverse
    const focusIndex = [...dialog.querySelectorAll('button')].indexOf(target)
    render()
    dialog.querySelectorAll('button')[focusIndex]?.focus({preventScroll:true})
  })
  dialog.showModal()
}
