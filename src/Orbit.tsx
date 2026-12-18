import {useState,useEffect} from 'react'
import {RefreshCw} from 'lucide-react'
import {commits} from './Calendar'
import {byDate,asOf} from './history'
import {activityRows} from './labData'
import {github,external} from './links'
export default function Orbit(){
 const [feed,set]=useState({data:byDate,until:asOf,live:false})
 const [status,mark]=useState('Checking GitHub…'),[rev,refresh]=useState(0)
 const [repo,choose]=useState(''),[limit,more]=useState(6),[angle,rotate]=useState(0)
 useEffect(()=>{
  const c=new AbortController()
  let active=true
  const timer=setTimeout(()=>c.abort(),15000)
  mark('Checking GitHub…')
  commits(c.signal).then(next=>{
   if(active){set({...next,live:true});choose('');more(6);mark('')}
  }).catch(()=>{if(active)mark('Refresh unavailable. Showing last available data.')}).finally(()=>clearTimeout(timer))
  return ()=>{active=false;clearTimeout(timer);c.abort()}
 },[rev])
 const rows=activityRows(feed.data,repo)
 const repos=Array.from(new Set(Object.values(feed.data).flatMap(d=>Object.keys(d)))).sort()
 const days=new Map(rows.map(r=>[r.day,r.total]))
 const end=Date.parse(feed.until)
 return <div className="labActivity">
 <div className="labLine"><h2>Commit history</h2><button onClick={()=>refresh(rev+1)} disabled={status==='Checking GitHub…'}><RefreshCw/>Refresh</button></div>
 <p role="status">{feed.live?'Public author commits':'Repository snapshot including collaborators'} · {feed.until} UTC. {status}</p>
 <select aria-label="Filter commit history" value={repo} onChange={e=>{choose(e.target.value);more(6)}}>
 <option value="">All repositories</option>{repos.map(name=><option key={name}>{name}</option>)}</select>
 <div className="orbitBox">
 <svg viewBox="-116 -116 232 232" role="img" aria-label="Commit globe. One dot per day. Larger pink dots indicate more commits.">
 {Array.from({length:365},(_,i)=>{
  const y=1-2*(i+.5)/365,r=Math.sqrt(1-y*y),a=i*2.399963+angle*Math.PI/180,z=r*Math.cos(a)
  const day=new Date(end-i*86400000).toISOString().slice(0,10),n=days.get(day)||0
  return <circle key={i} cx={102*r*Math.sin(a)} cy={102*y} r={(n?Math.min(6,2.5+Math.log2(n)):1.65)*(1+.23*z)} fill={n?'var(--color-accent)':'currentColor'} opacity={z<0?.15:n?1:.48}><title>{day+' · '+n}</title></circle>
 })}
 </svg>
 <div><b>{rows.reduce((n,r)=>n+r.total,0)}</b> commits<br/><b>{rows.length}</b> active days
 <label>Rotate globe<input type="range" min="0" max="360" value={angle} onChange={e=>rotate(+e.target.value)}/></label></div>
 </div>
 <ol>{rows.slice(0,limit).map(row=><li key={row.day}><time>{row.day}</time><span>{row.entries.map(([name,n])=><a key={name} {...external} href={(name.includes('/')?'https://github.com/':github+'/')+name+'/commits/?since='+row.day+'T00:00:00Z&until='+row.day+'T23:59:59Z'}>{name.split('/').pop()} · {n}</a>)}</span></li>)}</ol>
 {limit<rows.length&&<button onClick={()=>more(limit+10)}>Earlier commits</button>}
 </div>
}
