function dayIST(timestamp=Date.now()){
 return new Date(timestamp+19800000).toISOString().slice(0,10)
}
async function countEvent(db,field){
 if(!['home','recruiter','resume','accepted','failed'].includes(field))return
 try{
  await db.prepare('INSERT INTO daily(day,'+field+') VALUES (?,1) ON CONFLICT(day) DO UPDATE SET '+field+'='+field+'+1').bind(dayIST()).run()
 }catch{console.warn('Daily count unavailable')}
}
const states=['New','Read','Replied','Archived']
const minute=(now=Date.now())=>new Date(now+19800000).toISOString().slice(0,16)
async function track(db,request,page,id){
 const hit=(bucket,kind,label)=>db.prepare('INSERT INTO activity(bucket,kind,label) VALUES(?,?,?) ON CONFLICT(bucket,kind,label) DO UPDATE SET hits=hits+1').bind(bucket,kind,label).run()
 try{
  if(page==='project')return await hit(dayIST(),'project',id)
  await countEvent(db,page)
  const country=request.cf?.country
  await hit(dayIST(),'country',/^[A-Z]{2}$/.test(country)&&country!=='XX'?country:'ZZ')
  await hit(minute(),'recent','views')
  await db.prepare("DELETE FROM activity WHERE bucket<? AND kind='recent'").bind(minute(Date.now()-300000)).run()
 }catch{console.warn('Activity unavailable')}
}
async function portfolioSettings(db,owner=false){
 const {results}=await db.prepare("SELECT key,value FROM settings WHERE key LIKE ? ORDER BY rowid DESC").bind('gallery:%').all()
 const gallery=results.map(r=>({...JSON.parse(r.value),id:r.key.slice(8)}))
 const hidden=gallery.filter(p=>p.hidden&&!p.link).map(p=>p.id)
 const links=gallery.filter(p=>p.link&&(owner||!p.hidden))

 const row=await db.prepare("SELECT value FROM settings WHERE key=?").bind('portfolio').first()
 const data=row?JSON.parse(row.value):{}
 return {...(data.intro?{intro:data.intro}:{}),...(data.about?{about:data.about}:{}),...(hidden.length?{hidden}:{}),...(links.length?{links}:{}),open:data.open!==false,pin:publicRows.some(p=>p.id===data.pin)?data.pin:''}
}
async function dashboard(request,env,url){
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','X-Robots-Tag':'noindex'}
 const reply=(status,data={})=>Response.json(data,{status,headers})
 const writing=url.pathname==='/api/admin/update'
 if(request.method!==(writing?'POST':'GET'))return reply(405)
 const email=request.headers.get('oai-authenticated-user-email')?.toLowerCase()
 if(!email||!request.headers.get('oai-authenticated-user-id'))return reply(401)
 if(!env.PORTFOLIO_ADMIN_EMAIL||email!==env.PORTFOLIO_ADMIN_EMAIL.trim().toLowerCase())return reply(403)
 const db=env.DB
 const rows=async(sql,...args)=>(await db.prepare(sql).bind(...args).all()).results
 const recent=async()=> (await db.prepare("SELECT COALESCE(SUM(hits),0) AS n FROM activity WHERE kind='recent' AND bucket>=?").bind(minute(Date.now()-240000)).first()).n
 try{
  if(writing){
   if(request.headers.get('Origin')!==url.origin)return reply(403)
   if(request.headers.get('Content-Type')!=='application/json')return reply(415)
   if(Number(request.headers.get('Content-Length'))>6144)return reply(413)
   const data=await request.json().catch(()=>null)
   if(data?.action==='gallery'){
    const {id,op}=data
    const builtin=publicRows.some(p=>p.id===id)
    const custom=typeof id==='string'&&/^link-[a-f0-9-]{36}$/.test(id)
    if(op==='create'||op==='edit'){
     if(op==='edit'&&!custom)return reply(400)
     const fields={}
     for(const [key,limit] of Object.entries({name:80,copy:300,tags:110,link:500})){
      if(typeof data[key]!=='string'||!data[key].trim()||data[key].length>limit)return reply(400)
      fields[key]=data[key].trim()
     }
     let target
     try{target=new URL(fields.link)}catch{return reply(400)}
     if(target.protocol!=='https:'||target.username||target.password)return reply(400)
     const key='gallery:'+(op==='create'?'link-'+crypto.randomUUID():id)
     if(op==='create'){
      const result=await db.prepare("INSERT INTO settings(key,value) SELECT ?,? WHERE (SELECT COUNT(*) FROM settings WHERE key LIKE 'gallery:link-%')<40").bind(key,JSON.stringify({...fields,hidden:false})).run()
      return reply(result.meta.changes?200:409)
     }
     const result=await db.prepare("UPDATE settings SET value=json_patch(value,?) WHERE key=?").bind(JSON.stringify(fields),key).run()
     return reply(result.meta.changes?200:404)
    }
    if(!builtin&&!custom)return reply(400)
    const key='gallery:'+id
    if(op==='delete'&&custom){
     const result=await db.prepare('DELETE FROM settings WHERE key=?').bind(key).run()
     return reply(result.meta.changes?200:404)
    }
    if(op!=='hide'&&op!=='restore')return reply(400)
    const patch=JSON.stringify({hidden:op==='hide'})
    if(custom){
     const result=await db.prepare('UPDATE settings SET value=json_patch(value,?) WHERE key=?').bind(patch,key).run()
     return reply(result.meta.changes?200:404)
    }
    await db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(key,patch).run()
    return reply(200)
   }
   if(data?.action==='status'&&states.includes(data.status)&&Number.isSafeInteger(data.id)){
    const result=await db.prepare('INSERT INTO inbox_state(id,status) SELECT id,? FROM inquiries WHERE id=? ON CONFLICT(id) DO UPDATE SET status=excluded.status').bind(data.status,data.id).run()
    return reply(result.meta.changes?200:404)
   }
   if(data?.action==='settings'&&typeof data.open==='boolean'&&(data.pin===''||publicRows.some(p=>p.id===data.pin))){
    const {intro='',about=''}=data
    if(typeof intro!=='string'||typeof about!=='string'||intro.length>180||about.length>700)return reply(400)
    await db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind('portfolio',JSON.stringify({open:data.open,pin:data.pin,intro:intro.trim(),about:about.trim()})).run()
    return reply(200)
   }
   return reply(400)
  }
  if(url.pathname==='/api/admin/recent')return reply(200,{recent:await recent()})
  const before=Number(url.searchParams.get('before')??Number.MAX_SAFE_INTEGER)
  const filter=url.searchParams.get('status')||''
  if(!Number.isSafeInteger(before)||before<1||(filter&&!states.includes(filter)))return reply(400)
  const period=url.searchParams.get('days')
  const today=dayIST()
  const start=today.slice(0,8)+'01'
  const last=dayIST(Date.parse(start)-86400000)
  const first=period==='previous'?last.slice(0,8)+'01':period==='month'?start:dayIST(Date.now()-(period==='30'?29:6)*86400000)
  const end=period==='previous'?last:today
  const days=1+(Date.parse(end)-Date.parse(first))/86400000
  const [daily,counts,mail,activity,settings,views]=await Promise.all([
   rows('SELECT * FROM daily WHERE day BETWEEN ? AND ? ORDER BY day',first,end),
   rows("SELECT date(received_at/1000,'unixepoch','+330 minutes') AS day, COUNT(*) AS n FROM inquiries WHERE received_at>=? AND received_at<? GROUP BY 1",Date.parse(first)-19800000,Date.parse(end)+86400000-19800000),
   rows("SELECT i.id,name,email,message,received_at,COALESCE(s.status,'New') AS status FROM inquiries i LEFT JOIN inbox_state s ON i.id=s.id WHERE i.id<? AND (?='' OR COALESCE(s.status,'New')=?) ORDER BY i.id DESC LIMIT 21",before,filter,filter),
   rows("SELECT kind,label,SUM(hits) AS n FROM activity WHERE bucket BETWEEN ? AND ? AND kind IN ('country','project') GROUP BY kind,label ORDER BY n DESC,label",first,end),
   portfolioSettings(db,true),recent()
  ])
  return reply(200,{daily,counts,first,days,activity,settings,recent:views,projects:publicRows.map(({id,name})=>({id,name})),inquiries:mail.slice(0,20),more:mail.length>20,total:counts.reduce((n,r)=>n+r.n,0),alerts:!!(env.RESEND_API_KEY&&env.PORTFOLIO_FROM_EMAIL)})
 }catch{return reply(503)}
}
