function dayIST(timestamp=Date.now()){
 return new Date(timestamp+19800000).toISOString().slice(0,10)
}
async function countEvent(db,field){
 if(!['home','recruiter','resume','accepted','failed'].includes(field))return
 try{
  await db.prepare('INSERT INTO daily(day,'+field+') VALUES (?,1) ON CONFLICT(day) DO UPDATE SET '+field+'='+field+'+1').bind(dayIST()).run()
 }catch{console.warn('Daily count unavailable')}
}
async function dashboard(request,env,url){
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','X-Robots-Tag':'noindex'}
 const reply=(status,data={})=>Response.json(data,{status,headers})
 if(request.method!=='GET')return reply(405)
 const email=request.headers.get('oai-authenticated-user-email')?.toLowerCase()
 if(!email||!request.headers.get('oai-authenticated-user-id'))return reply(401)
 if(!env.PORTFOLIO_ADMIN_EMAIL||email!==env.PORTFOLIO_ADMIN_EMAIL.trim().toLowerCase())return reply(403)
 const before=Number(url.searchParams.get('before')??Number.MAX_SAFE_INTEGER)
 if(!Number.isSafeInteger(before)||before<1)return reply(400)
 const days=url.searchParams.get('days')==='30'?30:7
 const first=dayIST(Date.now()-(days-1)*86400000)
 try{
  const [daily,mail,total]=await Promise.all([
   env.DB.prepare('SELECT * FROM daily WHERE day>=? ORDER BY day').bind(first).all(),
   env.DB.prepare('SELECT id,name,email,message,received_at FROM inquiries WHERE id<? ORDER BY id DESC LIMIT 21').bind(before).all(),
   env.DB.prepare('SELECT COUNT(*) AS n FROM inquiries WHERE received_at>=?').bind(Date.parse(first+'T00:00:00+05:30')).first()
  ])
  return reply(200,{daily:daily.results,first,days,inquiries:mail.results.slice(0,20),more:mail.results.length>20,total:total.n,alerts:!!(env.RESEND_API_KEY&&env.PORTFOLIO_FROM_EMAIL)})
 }catch{return reply(503)}
}
