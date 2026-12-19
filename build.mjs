import {readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const mime={
  html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',
  svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',ico:'image/x-icon',
  avif:'image/avif',gif:'image/gif',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',otf:'font/otf',
  mp3:'audio/mpeg',mp4:'video/mp4',webmanifest:'application/manifest+json'
}
function assets(dir='',out={}){
  for(const item of readdirSync('src'+dir,{withFileTypes:true})){
    const path=dir+'/'+item.name
    if(path==='/server'||item.name.startsWith('.')) continue
    if(item.isDirectory()){ assets(path,out);continue }
    const ext=item.name.split('.').pop().toLowerCase()
    if(!Object.hasOwn(mime,ext)||!item.isFile())continue
    const binary=!['svg','html','js','mjs','css','json','webmanifest'].includes(ext)
    out[path]=[mime[ext]+(binary?'':'; charset=utf-8'),read('src'+path,binary?'base64':'utf8'),binary]
  }
  return out
}
export function bundle(){
  const files=['privacy','knowledge','model','index']
  return files.map(file=>read('src/server/'+file+'.js','utf8')).join('\n')+
    '\nconst resources='+JSON.stringify(assets())+'\n'+serve.toString()+'\nexport default {fetch:serve}\n'
}
async function serve(req,env) {
  let path
  try { path=decodeURIComponent(new URL(req.url).pathname) } catch {return new Response(null,{status:400})}
  if(path.startsWith('/api/')) return router(req,env,path)
  if(path==='/')path='/index.html'
  if(path==='/desk'||path==='/desk/')path='/desk.html'
  if(path==='/web'||path==='/web/')path='/web.html'
  if(!Object.hasOwn(resources,path)||!['GET','HEAD'].includes(req.method))return new Response('Not found',{status:404})
  const [type,data,binary]=resources[path]
  const body=req.method==='HEAD'?null:binary?Uint8Array.from(atob(data),c=>c.charCodeAt(0)):data
  return new Response(body,{headers:{
    'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
    'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; form-action 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
  }})
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const code=bundle()
  mkdirSync('dist/server',{recursive:true})
  mkdirSync('dist/.openai',{recursive:true})
  copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
  write('dist/server/index.js',code)
  console.log('dist/server/index.js',Buffer.byteLength(code),'bytes')
}
