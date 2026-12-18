const by=id=>document.getElementById(id)
function add(parent,tag,text){
 const item=document.createElement(tag)
 item.textContent=text
 parent.append(item)
 return item
}
let cursor=0,active,initialJump=false
function reset(){
 by('report').hidden=by('controls').hidden=by('logout').hidden=by('login').hidden=true
 by('intro').value=by('about').value=by('mailSearch').value=by('mailCount').textContent=''
 clearEditor();inventory=[];by('inventory').replaceChildren();by('galleryStatus').textContent=''
 by('csv').onclick=null
 for(const id of ['pin','saved','recent','country','project','metrics','bars','messages','alerts','start','end'])by(id).replaceChildren()
 cursor=0
}
function render(data,append){
 showRecent(data.recent)
 for(const kind of ['country','project'])breakdown(data,kind)
 by('csv').onclick=()=>exportDaily(data)
 if(!append){
  inventory=[...(data.settings.links||[]),...data.projects.map(p=>({...p,hidden:data.settings.hidden?.includes(p.id)||false}))]
  drawGallery()
  by('intro').value=data.settings.intro||''
  by('about').value=data.settings.about||''
  by('open').checked=data.settings.open
  by('pin').replaceChildren(new Option('Default order',''))
  for(const p of data.projects)if(!data.settings.hidden?.includes(p.id))by('pin').add(new Option(p.name,p.id))
  by('pin').value=data.settings.hidden?.includes(data.settings.pin)?'':data.settings.pin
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
 filterMail()
 by('older').hidden=!data.more
 by('report').hidden=by('controls').hidden=false
 by('status').textContent='Updated '+new Date().toLocaleTimeString()
 if(!append&&location.hash&&['#gallery','#inbox','#metrics','#publishing'].includes(location.hash)&&!initialJump){
  initialJump=true
  document.getElementById(location.hash.slice(1))?.scrollIntoView()
 }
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
 const ok=await change({action:'settings',open:by('open').checked,pin:by('pin').value,intro:by('intro').value,about:by('about').value},by('save'))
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

let inventory=[],editing='',busy=false
function clearEditor(){
 editing=''
 by('projectForm').reset()
 by('publish').textContent='Add project'
 by('cancel').hidden=true
}
function drawGallery(){
 const box=by('inventory')
 box.replaceChildren()
 const q=by('lookup').value.toLowerCase().trim(),filter=by('visibility').value
 for(const p of inventory){
  if(![p.name,p.tags,p.copy].join(' ').toLowerCase().includes(q))continue
  if(filter==='hidden'&&!p.hidden||filter==='shown'&&p.hidden||filter==='added'&&!p.link)continue
  const row=add(box,'div','')
  row.className='entry'
  const title=add(row,'div','')
  add(title,'b',p.name)
  add(title,'small',(p.hidden?'Hidden':'Visible')+(p.link?' · Added here':' · Built-in'))
  const action=(text,fn)=>{
   const button=add(row,'button',text)
   button.disabled=busy
   button.onclick=()=>fn(button)
   button.setAttribute('aria-label',text+' '+p.name)
  }
  if(p.link)action('Edit',()=>{
   editing=p.id
   by('projectTitle').value=p.name;by('projectCopy').value=p.copy
   by('projectTags').value=p.tags;by('projectUrl').value=p.link
   by('cancel').hidden=false;by('publish').textContent='Update project'
   by('projectTitle').focus({preventScroll:true});by('projectForm').scrollIntoView({block:'start'})
  })
  action(p.hidden?'Restore':'Hide',button=>publishGallery({id:p.id,op:p.hidden?'restore':'hide'},button))
  if(p.link)action('Delete',button=>{
   if(confirm('Permanently delete “'+p.name+'”? You can hide it instead.'))publishGallery({op:'delete',id:p.id},button)
  })
 }
 if(!box.childElementCount)add(box,'p','No matching projects.')
}
async function publishGallery(payload,control){
 if(busy)return
 busy=true
 const message=by('galleryStatus')
 message.textContent='Saving…'
 by('projectForm').inert=true;by('inventory').inert=true
 try{
  if(!await change({action:'gallery',...payload},control)){
   message.textContent='Could not save. Check the HTTPS link and fields. Up to 40 added projects are supported.'
   return
  }
  if(['edit','create'].includes(payload.op)||payload.op==='delete'&&editing===payload.id)clearEditor()
  await load()
  message.textContent='Saved. Refresh the portfolio to see changes.'
 }finally{
  busy=false;by('projectForm').inert=false;by('inventory').inert=false
  drawGallery()
 }
}
by('lookup').oninput=by('visibility').onchange=drawGallery
by('cancel').onclick=clearEditor
by('projectForm').onsubmit=e=>{
 e.preventDefault()
 publishGallery({op:editing?'edit':'create',id:editing,name:by('projectTitle').value.trim(),tags:by('projectTags').value.trim(),copy:by('projectCopy').value.trim(),link:by('projectUrl').value.trim()},by('publish'))
}

function filterMail(){
 const query=by('mailSearch').value.toLowerCase().trim()
 const messages=by('messages').querySelectorAll('article')
 let n=0
 for(const message of messages){
  message.hidden=!message.textContent.toLowerCase().includes(query)
  if(!message.hidden)n++
 }
 by('mailCount').textContent=query?n+' of '+messages.length+' loaded messages match':''
}
by('mailSearch').oninput=filterMail
