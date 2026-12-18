export {}
type Note={target:string;message:string}
if(location.pathname==='/feedback')history.replaceState(history.state,'','/'+location.search+location.hash)
const key='pj-feedback-temp'
let notes:Note[]=[]
try{
 const data=JSON.parse(sessionStorage.getItem(key)||'[]')
 if(Array.isArray(data))notes=data.filter(n=>typeof n?.target==='string'&&typeof n?.message==='string')
}catch{}
const host=document.createElement('div')
const root=host.attachShadow({mode:'open'})
root.innerHTML=`
<style>
:host{font:15px/1.4 system-ui;color:#141322;text-align:left;color-scheme:light}
*{box-sizing:border-box}
aside{position:fixed;z-index:2147483647;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);max-width:96vw;width:max-content;display:flex;gap:3px;background:#171627;border:1px solid #ffffff45;box-shadow:0 5px 26px #08051b35;padding:5px;border-radius:32px;align-items:center}
aside.up{bottom:auto;top:max(12px,env(safe-area-inset-top))}
button{background:#f2f1f6;color:#171627;border:0;font:600 14px system-ui;border-radius:24px;min-height:44px;padding:0 14px;cursor:pointer}
aside button{background:transparent;color:white;padding:0 clamp(8px,2vw,15px)}
button[aria-pressed=true]{background:#ffdced;color:#781544}
button:disabled{opacity:.45}
button:focus-visible,textarea:focus{outline:3px solid #ec6299;outline-offset:2px}
dialog{position:fixed;inset:0;margin:auto;color:#171627;border:0;padding:22px;width:min(440px,94vw);max-height:85dvh;border-radius:24px;box-shadow:0 15px 80px #09032140;overflow:auto}
dialog::backdrop{background:#0c081f60}
h2{font-size:21px;margin:0}p{margin:9px 0 14px;font-size:14px;color:#585766;overflow-wrap:anywhere}
textarea{width:100%;padding:12px;font:16px/1.5 system-ui;border-radius:14px;border:1px solid #dedde7;resize:vertical}
footer{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:14px}
.primary{background:#171627;color:white}
article{border-top:1px solid #ddd;padding:12px 0;overflow-wrap:anywhere}
article div{white-space:pre-wrap;margin:6px 0}
article button{margin-right:6px}
output{position:fixed;bottom:85px;left:50%;translate:-50%;background:#171627;color:white;border-radius:18px;padding:10px 16px;z-index:2147483647;width:max-content;max-width:92vw;pointer-events:none}
output:empty,[hidden]{display:none}
</style>
<aside aria-label="Feedback tools"><button id="pick" aria-pressed="true">Tap to mark</button><button id="list"></button><button id="move" aria-label="Move toolbar to top">↑</button><button id="exit">Exit</button></aside>
<output></output>
<dialog aria-labelledby="heading"><h2 id="heading"></h2><p id="info"></p><section></section>
<textarea rows="4" aria-label="Requested change" placeholder="Yahan kya change karna hai?"></textarea>
<footer><button id="close">Cancel</button><button id="copy" class="primary">Copy all</button><button id="save" class="primary">Save note</button></footer></dialog>`
root.addEventListener('keydown',e=>e.stopPropagation())
const get=(id:string)=>root.getElementById(id) as HTMLButtonElement
const bar=root.querySelector('aside')!,dialog=root.querySelector('dialog')!,input=root.querySelector('textarea')!,list=root.querySelector('section')!,output=root.querySelector('output')!
let picking=true,index=-1,target='',marked:Element|null=null,timer=0
function toast(text:string){
 output.textContent=text
 clearTimeout(timer)
 timer=window.setTimeout(()=>output.textContent='',2600)
}
function count(){get('list').textContent='Notes ('+notes.length+')'}
function persist(){
 count()
 try{sessionStorage.setItem(key,JSON.stringify(notes));return true}catch{return false}
}
function unmark(){marked?.removeAttribute('data-review-target');marked=null}
const style=document.createElement('style')
style.textContent='[data-review-target]{outline:3px solid #ea4c89!important;outline-offset:3px!important}'
document.head.append(style)
function mount(){
 const container=document.querySelector('dialog:modal')||document.body
 if(host.parentElement!==container)container.append(host)
}
const observer=new MutationObserver(mount)
observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open'],childList:true})
mount()
count()
function panel(edit:boolean){
 get('heading').textContent=edit?'Request a change':'Your changes'
 get('info').textContent=edit?target:'Notes stay in this tab. Copy them and paste into ChatGPT before closing it.'
 get('save').hidden=!edit
 get('copy').hidden=edit||!notes.length
 get('close').textContent=edit?'Cancel':'Done'
 input.hidden=!edit
 input.readOnly=false
 list.replaceChildren()
 if(!dialog.open)dialog.showModal()
}
function edit(i:number,label:string){
 index=i;target=label
 panel(true)
 input.value=notes[i]?.message||''
 input.focus()
}
function review(){
 panel(false)
 if(!notes.length)list.textContent='Tap a page element to add your first note.'
 notes.forEach((note,i)=>{
  const row=document.createElement('article'),title=document.createElement('strong'),message=document.createElement('div')
  title.textContent=(i+1)+'. '+note.target
  message.textContent=note.message
  const change=document.createElement('button'),remove=document.createElement('button')
  change.textContent='Edit';remove.textContent='Remove'
  change.onclick=()=>edit(i,note.target)
  remove.onclick=()=>{notes.splice(i,1);persist();review()}
  row.append(title,message,change,remove);list.append(row)
 })
}
get('list').onclick=review
get('close').onclick=()=>dialog.close()
dialog.onclose=unmark
get('save').onclick=()=>{
 const message=input.value.trim()
 if(!message){input.focus();return}
 notes[index<0?notes.length:index]={target,message}
 const stored=persist()
 dialog.close()
 toast(stored?'Saved · '+notes.length+' notes':'Saved in memory. Copy before leaving.')
}
get('copy').onclick=async()=>{
 const text=notes.map((n,i)=>(i+1)+'. '+n.target+'\n'+n.message).join('\n\n')
 try{await navigator.clipboard.writeText(text);get('info').textContent='Copied! Paste these notes in ChatGPT.'}
 catch{input.hidden=false;input.readOnly=true;input.value=text;input.focus();input.select();get('info').textContent='Select all and copy the text below.'}
}
get('pick').onclick=()=>{
 picking=!picking
 get('pick').setAttribute('aria-pressed',String(picking))
 get('pick').textContent=picking?'Tap to mark':'Browsing'
 toast(picking?'Tap any element to comment':'Browse normally. Tap Browsing to mark again.')
}
get('move').onclick=()=>{
 const up=bar.classList.toggle('up')
 get('move').textContent=up?'↓':'↑'
 get('move').setAttribute('aria-label',up?'Move toolbar to bottom':'Move toolbar to top')
}
function select(e:MouseEvent){
 if(!picking||dialog.open||e.composedPath().includes(host)||!(e.target instanceof Element))return
 e.preventDefault();e.stopImmediatePropagation()
 const el=e.target.closest('button,a,img,input,textarea,select,h1,h2,h3,p,li,label')||e.target
 const section=el.closest('dialog,[data-project],section,header,footer')
 const area=section?.getAttribute('data-project')||section?.id||section?.getAttribute('aria-label')||section?.tagName||'Page'
 const label=el.getAttribute('aria-label')||el.getAttribute('alt')||el.getAttribute('placeholder')||el.textContent?.trim().replace(/\s+/g,' ').slice(0,75)||el.tagName
 const rect=el.getBoundingClientRect()
 const pos=Math.round(rect.left+rect.width/2)+','+Math.round(rect.top+scrollY+rect.height/2)
 unmark();marked=el;el.setAttribute('data-review-target','')
 edit(-1,location.pathname+' · '+area+' · '+label+' ('+innerWidth+'px, '+pos+')')
}
window.addEventListener('click',select,true)
get('exit').onclick=()=>{
 observer.disconnect();unmark();clearTimeout(timer)
 window.removeEventListener('click',select,true)
 host.remove();style.remove()
 const url=new URL(location.href);url.searchParams.delete('feedback')
 history.replaceState(history.state,'',url)
}
toast('Tap any element to suggest a change')
