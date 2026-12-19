import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {bundle} from './build.mjs'

// Same SQLite statements, scoped to the local preview process.
export class MemoryDB {
  constructor(){this.db=new DatabaseSync(':memory:')}
  prepare(sql){
    const statement=(args=[])=>{
      const execute=()=>{
        const stmt=this.db.prepare(sql)
        if(stmt.columns().length)return {results:stmt.all(...args),success:true,meta:{changes:0}}
        const {changes}=stmt.run(...args)
        return {results:[],success:true,meta:{changes}}
      }
      return {bind:(...values)=>statement(values),first:async()=>execute().results[0]??null,
        all:async()=>execute(),run:async()=>execute(),execute}
    }
    return statement()
  }
  async batch(statements){
    this.db.exec('BEGIN')
    try{
      const results=statements.map(s=>s.execute())
      this.db.exec('COMMIT')
      return results
    }catch(e){this.db.exec('ROLLBACK');throw e}
  }
  close(){this.db.close()}
}
export async function preview(port=15332){
  const env={DB:new MemoryDB(),SAIG_KEY:process.env.SAIG_KEY,DESK_KEY:process.env.DESK_KEY}
  let source,worker
  const server=createServer(async(req,res)=>{
    const fail=status=>{res.writeHead(status,{'Cache-Control':'no-store'});res.end()}
    try{
      const host=req.headers.host
      if(!['127.0.0.1:'+server.address().port,'localhost:'+server.address().port].includes(host))return fail(403)
      const origin='http://'+host
      const url=new URL(req.url,origin)
      if(url.origin!==origin)return fail(400)
      const headers=new Headers({'CF-Connecting-IP':'127.0.0.1'})
      for(const name of ['authorization','origin','content-type','sec-fetch-site']){
        if(req.headers[name])headers.set(name,req.headers[name])
      }
      const chunks=[]
      let size=0
      for await(const chunk of req){
        if((size+=chunk.length)>32000)return fail(413)
        chunks.push(chunk)
      }
      const next=bundle()
      if(source!==next){
        worker=(await import('data:text/javascript;base64,'+Buffer.from(next).toString('base64'))).default
        source=next
      }
      const method=req.method
      const body=['GET','HEAD'].includes(method)?undefined:Buffer.concat(chunks)
      const response=await worker.fetch(new Request(url,{method,headers,body}),env)
      res.writeHead(response.status,Object.fromEntries(response.headers))
      res.end(Buffer.from(await response.arrayBuffer()))
    }catch{fail(500)}
  })
  await new Promise((ok,fail)=>{server.once('error',fail); server.listen(port,'127.0.0.1',ok)})
  server.once('close',()=>env.DB.close())
  return server
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  await preview()
  console.log('http://127.0.0.1:15332/   /desk   Ctrl+C 停止。重启清空本地演示工单。')
  if(!process.env.SAIG_KEY)console.warn('未配置模型密钥，仅使用双语知识库及常用短语。')
}
