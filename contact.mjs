export async function contact(request,db,env={},ctx){
 const reply=(status)=>Response.json({ok:status===201},{status,headers:{'Cache-Control':'no-store'}})
 if(request.method!=='POST')return reply(405)
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply(415)
 if(Number(request.headers.get('content-length'))>16000)return reply(413)
 let data
 try{
  if(!request.body)return reply(400)
  const reader=request.body.getReader(),decoder=new TextDecoder()
  let bytes=0,body=''
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   bytes+=value.byteLength
   if(bytes>16000){void reader.cancel().catch(()=>{});return reply(413)}
   body+=decoder.decode(value,{stream:true})
  }
  data=JSON.parse(body+decoder.decode())
 }catch{return reply(400)}
 if(!data||data.website||['name','email','message'].some(x=>typeof data[x]!=='string'))return reply(400)
 const [name,email,message]=[data.name,data.email,data.message].map(v=>v.trim())
 if(!name||name.length>90||!message||message.length>2400||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return reply(400)
 const now=Date.now()
 try{
  const saved=await db.prepare('INSERT INTO inquiries(name,email,message,received_at) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM inquiries WHERE received_at>? AND email=? COLLATE NOCASE)<3 AND (SELECT COUNT(*) FROM inquiries WHERE received_at>?)<40').bind(name,email,message,now,now-300000,email,now-300000).run()
  if(!saved.meta.changes)return reply(429)
  if(env.RESEND_API_KEY&&env.PORTFOLIO_FROM_EMAIL){
   const task=alertOwner(env,{name,email,message},saved.meta.last_row_id??crypto.randomUUID()).then(ok=>typeof countEvent==='function'&&countEvent(db,ok?'accepted':'failed'))
   if(ctx?.waitUntil)ctx.waitUntil(task)
   else await task
  }
  return reply(201)
 }catch{return reply(503)}
}

// The recipient and subject are controlled by the site, never by a visitor.
async function alertOwner(env,{name,email,message},id){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),6000)
 try{
  const r=await fetch('https://api.resend.com/emails',{
   method:'POST',redirect:'error',signal:controller.signal,
   headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json',
    'Idempotency-Key':'portfolio-inquiry-'+id},
   body:JSON.stringify({from:env.PORTFOLIO_FROM_EMAIL,to:['Prathamesh.jadhav.office@gmail.com'],
    subject:'New portfolio inquiry',reply_to:email,
    text:'New portfolio inquiry from '+name+' <'+email+'>\n\n'+message})
  })
  if(!r.ok)console.warn('Portfolio alert not accepted',r.status)
  return r.ok
 }catch{console.warn('Portfolio alert unavailable');return false}
 finally{clearTimeout(timer)}
}
