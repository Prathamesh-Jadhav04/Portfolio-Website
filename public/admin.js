const by=id=>document.getElementById(id)
function add(parent,tag,text){
 const item=document.createElement(tag)
 item.textContent=text
 parent.append(item)
 return item
}
let cursor=0,active
function reset(){
 by('report').hidden=by('controls').hidden=by('logout').hidden=by('login').hidden=true
 by('csv').onclick=null
 for(const id of ['pin','saved','recent','country','project','metrics','bars','messages','alerts','start','end'])by(id).replaceChildren()
 cursor=0
}
function render(data,append){
 showRecent(data.recent)
 for(const kind of ['country','project'])breakdown(data,kind)
 by('csv').onclick=()=>exportDaily(data)
 if(!append){
  by('open').checked=data.settings.open
  by('pin').replaceChildren(new Option('Default order',''))
  for(const p of data.projects)by('pin').add(new Option(p.name,p.id))
  by('pin').value=data.settings.pin
  by('saved').textContent=''
 }
 const sum=k=>data.daily.reduce((n,d)=>n+d[k],0)
 const metrics=by('metrics')
 metrics.replaceChildren()
 for(const [title,value] of [['Home views',sum('home')],['Recruiter views',sum('recruiter')],['Résumé requests',sum('resume')],['Inquiries',data.total]]){
  const tile=add(metrics,'div','')
  add(tile,'small',title)
  add(tile,'strong',value)
 }
 const bars=by('bars')
 bars.replaceChildren()
 const peak=Math.max(1,...data.daily.map(r=>r.home+r.recruiter))
 for(let i=0;i<data.days;i++){
  const date=new Date(Date.parse(data.first)+86400000*i).toISOString().slice(0,10)
  const d=data.daily.find(r=>r.day===date)
  const count=d?d.home+d.recruiter:0
  const meter=add(add(bars,'span',''),'meter','')
  meter.max=peak
  meter.value=count
  meter.title=date+' · '+count+' views'
  meter.setAttribute('aria-label',meter.title)
  by('end').textContent=date
 }
 by('start').textContent=data.first
 by('alerts').textContent=data.alerts?'Email alerts configured · '+sum('accepted')+' accepted by provider · '+sum('failed')+' failed in selected period':'Email alerts off. Inquiries are saved here.'
 const inbox=by('messages')
 if(!append)inbox.replaceChildren()
 for(const msg of data.inquiries){
  const card=add(inbox,'article','')
  add(card,'b',msg.name)
  add(card,'small',' · '+new Date(msg.received_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST')
  add(card,'p',msg.message)
  const line=add(card,'div','')
  line.className='row'
  const select=add(line,'select','')
  select.setAttribute('aria-label','Status for '+msg.name)
  for(const state of ['New','Read','Replied','Archived'])select.add(new Option(state,state))
  select.value=msg.status
  select.onchange=async()=>{
   if(await change({action:'status',id:msg.id,status:select.value},select)){
    msg.status=select.value
    if(by('filter').value)await load()
    by('status').textContent='Inquiry marked '+msg.status
   }else select.value=msg.status
  }
  add(line,'a','Reply to '+msg.email).href='mailto:'+encodeURIComponent(msg.email).replace('%40','@')
  cursor=msg.id
 }
 if(!inbox.children.length)add(inbox,'p','No inquiries yet.')
 by('older').hidden=!data.more
 by('report').hidden=by('controls').hidden=false
 by('status').textContent='Updated '+new Date().toLocaleTimeString()
}
async function load(append=false){
 active?.abort()
 const task=active=new AbortController()
 by('older').disabled=true
 by('status').textContent='Loading…'
 try{
  const res=await fetch('/api/admin?days='+by('range').value+'&status='+by('filter').value+(append?'&before='+cursor:''),{cache:'no-store',signal:task.signal})
  if(res.status===401||res.status===403){
   reset()
   by('login').hidden=res.status!==401
   by('logout').hidden=res.status!==403
   by('status').textContent=res.status===401?'Sign in with the authorized ChatGPT account to view private activity.':'This account does not have dashboard access.'
   return
  }
  if(!res.ok)throw Error()
  const data=await res.json()
  if(active!==task)return
  by('logout').hidden=false
  render(data,append)
 }catch{
  if(task.signal.aborted)return
  reset()
  by('controls').hidden=false
  by('status').textContent='Dashboard unavailable. Refresh to retry.'
 }finally{if(task===active)by('older').disabled=false}
}
by('refresh').onclick=by('range').onchange=()=>load()
by('older').onclick=()=>load(true)
window.onpagehide=()=>{active?.abort();reset()}
window.onpageshow=()=>load()

function showRecent(n){
 by('recent').textContent=n+' page views · last 5 minutes'
}
function breakdown(data,kind){
 const box=by(kind)
 box.replaceChildren()
 const entries=data.activity.filter(x=>x.kind===kind)
 if(!entries.length)add(box,'p','No activity in this period.')
 for(const {label,n} of entries){
  const row=add(box,'div','')
  row.className='rank'
  let title=data.projects.find(p=>p.id===label)?.name||label
  if(kind==='country')title=label==='ZZ'?'Unknown':new Intl.DisplayNames(['en'],{type:'region'}).of(label)
  add(row,'span',title)
  add(row,'b',n)
  const bar=add(row,'progress','')
  bar.max=entries[0].n
  bar.value=n
  bar.setAttribute('aria-label',title+' · '+n)
 }
}
function exportDaily(data){
 const lines=['Date (IST),Home,Recruiter,Resume requests,Inquiries,Alerts accepted,Alerts failed']
 for(let i=0;i<data.days;i++){
  const day=new Date(Date.parse(data.first)+86400000*i).toISOString().slice(0,10)
  const d=data.daily.find(d=>d.day===day)||{}
  lines.push([day,d.home||0,d.recruiter||0,d.resume||0,data.counts.find(c=>c.day===day)?.n||0,d.accepted||0,d.failed||0].join(','))
 }
 const a=document.createElement('a')
 a.download='portfolio-'+data.first+'-to-'+by('end').textContent+'.csv'
 a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}))
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
async function change(payload,control){
 control.disabled=true
 try{
  const res=await fetch('/api/admin/update',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  if([401,403].includes(res.status)){await load();return false}
  if(!res.ok)throw Error()
  return true
 }catch{by('status').textContent='Could not save. Check your connection and try again.';return false}
 finally{control.disabled=false}
}
by('save').onclick=async()=>{
 by('saved').textContent='Saving…'
 const ok=await change({action:'settings',open:by('open').checked,pin:by('pin').value},by('save'))
 by('saved').textContent=ok?'Published':'Could not save'
}
by('filter').onchange=()=>load()
setInterval(async()=>{
 if(document.hidden||by('report').hidden)return
 try{
  const res=await fetch('/api/admin/recent',{cache:'no-store'})
  if([401,403].includes(res.status))return load()
  if(!res.ok)throw Error()
  showRecent((await res.json()).recent)
 }catch{by('recent').textContent='Live counts unavailable'}
},30000)
