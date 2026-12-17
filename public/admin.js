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
 for(const id of ['metrics','bars','messages','alerts','start','end'])by(id).replaceChildren()
 cursor=0
}
function render(data,append){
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
  add(card,'a','Reply to '+msg.email).href='mailto:'+encodeURIComponent(msg.email).replace('%40','@')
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
  const res=await fetch('/api/admin?days='+by('range').value+(append?'&before='+cursor:''),{cache:'no-store',signal:task.signal})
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
