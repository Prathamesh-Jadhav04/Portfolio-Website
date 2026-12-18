import {useEffect,useRef,useState} from 'react'
import {Github,RefreshCw} from 'lucide-react'
import {asOf,byDate} from './history'
import {github,external} from './links'

const owner='Prathamesh-Jadhav04'
const dayMs=86400000
const iso=(ms:number)=>new Date(ms).toISOString().slice(0,10)
const label=(d:string)=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
type Activity=typeof byDate
type Feed={data:Activity;until:string}
let cache:{feed:Feed;at:number}|undefined
export async function commits(signal:AbortSignal):Promise<Feed>{
 const until=iso(Math.max(Date.now(),Date.parse(asOf)))
 const from=iso(Date.parse(until)-364*dayMs)
 const query='author:'+owner+' author-date:'+from+'..'+until
 const data:Activity={}
 const seen=new Set<string>()
 for(let page=1;page<=10;page++){
  const url='https://api.github.com/search/commits?q='+encodeURIComponent(query)+'&per_page=100&sort=author-date&order=desc&page='+page
  const result=await fetch(url,{signal,referrerPolicy:'no-referrer',credentials:'omit',headers:{Accept:'application/vnd.github+json'}})
  if(!result.ok)throw Error('GitHub unavailable')
  const body=await result.json()
  if(!Array.isArray(body.items)||body.incomplete_results||!Number.isInteger(body.total_count)||body.total_count>1000||body.total_count<1)throw Error('Incomplete history')
  for(const row of body.items){
   const name=row.repository?.full_name
   const time=Date.parse(row.commit?.author?.date)
   if(row.repository?.private!==false||typeof name!=='string'||!/^[-.\w]+\/[-.\w]+$/.test(name)||!Number.isFinite(time)||!row.sha||seen.has(row.sha))continue
   seen.add(row.sha)
   const day=iso(time)
   if(day<from||day>until)continue
   data[day]??={}
   data[day][name]=(data[day][name]||0)+1
  }
  if(body.total_count<=100*page)break
  if(body.items.length<100)throw Error('Incomplete page')
 }
 if(!Object.keys(data).length)throw Error('No activity')
 const feed={until,data}
 cache={feed,at:Date.now()}
 return feed
}
const count=(data:Activity,day:string)=>Object.values(data[day]??{}).reduce((a,b)=>a+b,0)
const level=(value:number)=>value===0?0:value<3?1:value<6?2:value<11?3:4
const latest=(data:Activity)=>Object.keys(data).sort().at(-1)!
export default function Calendar(){
 const [live,setLive]=useState<Feed|null>(null)
 const [state,setState]=useState<'pending'|'offline'|'ready'>('pending')
 const [revision,refresh]=useState(0)
 const [selected,pick]=useState(latest(byDate))
 const [period,range]=useState('all')
 const calendar=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const c=new AbortController()
  let disposed=false
  const timer=setTimeout(()=>c.abort(),16000)
  const retry=()=>refresh(v=>v+1)
  window.addEventListener('online',retry)
  setState('pending')
  const request=cache&&Date.now()-cache.at<900000?Promise.resolve(cache.feed):commits(c.signal)
  request.then(feed=>{
   if(disposed)return
   setLive(feed);setState('ready');pick(latest(feed.data));range('all')
  }).catch(()=>{if(!disposed)setState('offline')}).finally(()=>clearTimeout(timer))
  return ()=>{disposed=true;clearTimeout(timer);c.abort();window.removeEventListener('online',retry)}
 },[revision])
 const {data,until}=live??{data:byDate,until:asOf}
 const end=Date.parse(until)
 const start=live?end-364*dayMs:Date.parse('2026-01-01')
 const days=Array.from({length:Math.round((end-start)/dayMs)+1},(_,i)=>iso(start+i*dayMs))
 const months=[...new Set(days.map(day=>day.slice(0,7)))]
 const shown=days.filter(d=>period==='all'||d.startsWith(period))
 const offset=new Date(shown[0]).getUTCDay()
 const monthMode=period!=='all'
 const weeks=Math.ceil((offset+shown.length)/7)
 const values=shown.map(day=>count(data,day))
 const total=values.reduce((a,b)=>a+b,0)
 const current=shown.includes(selected)?selected:shown.at(-1)!
 useEffect(()=>{
  const root=calendar.current
  const el=root?.querySelector<HTMLElement>('[aria-pressed=true]')
  if(root&&el)root.scrollLeft=el.offsetLeft-root.clientWidth/2
 },[period,live])
 const describe=(d:string)=>label(d)+' · '+count(data,d)+' commit'+(count(data,d)===1?'':'s')
 return <div className="commitMap">
  <div className="mapHead">
   <div><h3>{total} {live?'public commits':'repository commits'}</h3>
    <p>{values.filter(Boolean).length} active days · {label(shown[0])} – {label(shown.at(-1)!)}</p></div>
   <div><select aria-label="Calendar month" value={period} onChange={e=>{
    const month=e.target.value
    range(month)
    const group=days.filter(d=>month==='all'||d.startsWith(month))
    pick(group.filter(d=>count(data,d)).at(-1)??group.at(-1)!)
   }}><option value="all">All months</option>{months.map(m=><option key={m} value={m}>{new Date(m+'-01').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})}</option>)}</select>
   <button type="button" className="icon" aria-label="Refresh calendar" disabled={state==='pending'} onClick={()=>{cache=undefined;refresh(v=>v+1)}}><RefreshCw className={state==='pending'?'spin':''}/></button></div>
  </div>
  <div className="mapViewport" ref={calendar}>
   <div className={monthMode?'mapGrid monthGrid':'mapGrid'} style={monthMode?{}:{gridTemplateColumns:'repeat('+weeks+',1fr)',minWidth:weeks*16}} role="group" aria-label="Commit calendar. Use arrow keys to move between days.">
    {monthMode&&['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><span key={d}>{d}</span>)}
    {shown.map((day,i)=>{
     const week=Math.floor((offset+i)/7)+1
     const weekday=(offset+i)%7+1
     return <button key={day} style={{gridColumn:monthMode?weekday:week,gridRow:monthMode?week+1:weekday}} data-level={level(values[i])}
       title={describe(day)} aria-label={describe(day)} aria-pressed={current===day} tabIndex={current===day?0:-1}
       onClick={()=>pick(day)} onFocus={()=>pick(day)}
       onKeyDown={e=>{
        const diff:Record<string,number>={ArrowLeft:monthMode?-1:-7,ArrowRight:monthMode?1:7,ArrowUp:monthMode?-7:-1,ArrowDown:monthMode?7:1,Home:-i,End:shown.length-i-1}
        if(!Object.prototype.hasOwnProperty.call(diff,e.key))return
        e.preventDefault()
        const j=Math.max(0,Math.min(shown.length-1,i+diff[e.key]))
        calendar.current?.querySelectorAll('button')[j]?.focus()
       }}>{monthMode?Number(day.slice(-2)):day.endsWith('-01')&&week<=weeks-1&&<span style={{top:'calc(-25px - '+(offset+i)%7+' * (100% + 4px))'}}>{new Date(day).toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'})}</span>}</button>
    })}
   </div>
  </div>
  <div className="mapFoot"><strong aria-live="polite">{describe(current)}</strong><span>Less {[0,1,2,3,4].map(v=><i key={v} data-level={v}/>)} More</span></div>
  <div className="proofLinks">{Object.entries(data[current]??{}).map(([name,n])=><a key={name} {...external} href={(name.includes('/')?'https://github.com/':github+'/')+name+'/commits/?since='+current+'T00:00:00Z&until='+current+'T23:59:59Z'}><Github/>{name.replace(owner+'/','')} ({n})</a>)}</div>
  <p role="status">{live?'Public commits by @'+owner+' · UTC.':'Snapshot of unique commits across 27 public repositories, including collaborators · UTC.'} {state==='pending'?'Checking GitHub…':state==='offline'?'Live refresh unavailable. ':''} <a {...external} href={github}>Full GitHub contribution graph</a></p>
 </div>
}
