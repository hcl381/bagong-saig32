class APIError extends Error {
  constructor(status,en,zh){super(en);this.status=status;this.zh=zh}
}
function check(ok,status=400,en='Please check the form and try again.',zh='请核对填写内容。'){
  if(!ok)throw new APIError(status,en,zh)
}
function privateInfo(input){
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
function publicText(value,max=500,min=1){
  check(typeof value==='string'&&value.trim().length>=min&&value.length<=max)
  check(!privateInfo(value),422,'Do not share ID or passport details. Please remove them.','请勿提交证件信息，请移除后再发送。')
  return value.trim()
}
async function boundedJSON(input,cap){
  const reader=input.body?.getReader()
  if(!reader)throw Error()
  const decoder=new TextDecoder()
  let size=0,text=''
  while(true){
    const {done,value}=await reader.read()
    if(done)break
    if((size+=value.length)>cap){await reader.cancel();throw Error()}
    text+=decoder.decode(value,{stream:true})
  }
  return JSON.parse(text+decoder.decode())
}
async function readInput(req){
  check(req.headers.get('content-type')?.split(';')[0]==='application/json',415,'Only plain text in JSON is accepted.','只接收文字，不支持附件。')
  let data
  try{data=await boundedJSON(req,32000)}catch{check(false)}
  check(data&&typeof data==='object'&&!Array.isArray(data))
  for(const [key,value] of Object.entries(data)){
    if(key==='ticketId'||key==='messageId'||key==='requestId')check(typeof value==='string'&&uuidPattern.test(value))
    else if(key==='history'){
      check(Array.isArray(value))
      for(const turn of value){
        check(['user','assistant'].includes(turn?.role)&&Object.keys(turn).length===2)
        publicText(turn.text,3000)
      }
    }else if(key==='rating')check(Number.isInteger(value))
    else publicText(value,1000,0)
  }
  return data
}
