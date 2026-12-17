import {useEffect,useState} from 'react'
import {ArrowUpRight,BookMarked,GitCommitHorizontal,Github,RefreshCw} from 'lucide-react'
import {external,github} from './links'
import {snapshot,type Revision} from './repositories'

import {owner,get,validName,resetCache,repositories,type Repo} from './githubData'
const names=Object.keys(snapshot).sort((a,b)=>a.localeCompare(b))
const firstRepo='minimal-content-reader'
const seed=names.map(name=>({name,language:null}))
export function GitHubAvatar(){
 const [missing,fail]=useState(false)
 return <span className="profileAvatar" aria-hidden="true">{missing?'PJ':<img loading="lazy" width="64" height="64" alt="" referrerPolicy="no-referrer" src="https://avatars.githubusercontent.com/u/147986921?v=4&size=128" onError={()=>fail(true)}/>}</span>
}
function parse(items:unknown[]):Revision[]{
 return items.flatMap(item=>{
  const r=item as {sha?:string;commit?:{message?:string;committer?:{date?:string}}}
  const at=r?.commit?.committer?.date,subject=r?.commit?.message
  if(!r?.sha||!/^[a-f0-9]{40}$/.test(r.sha)||!at||isNaN(Date.parse(at))||typeof subject!=='string')return []
  return [{sha:r.sha,at,message:subject.split('\n')[0].slice(0,170)}]
 })
}
function day(at:string){
 return new Date(at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
}
export default function GitHubActivity({open}:{open:(name:string)=>void}){
 const [selected,pick]=useState(firstRepo)
 const [repos,setRepos]=useState<Repo[]>(seed)
 const [source,setSource]=useState<{repo:string;rows:Revision[];at:number;cached:boolean}|null>(null)
 const [busy,loading]=useState(false)
 const [refresh,request]=useState(0)
 const [remote,live]=useState(false)
 const [failed,error]=useState(false)
 useEffect(()=>{
  const retry=()=>request(v=>v+1)
  window.addEventListener('online',retry)
  return ()=>window.removeEventListener('online',retry)
 },[])
 useEffect(()=>{
  const c=new AbortController()
  let disposed=false
  const timer=setTimeout(()=>c.abort(),8000)
  repositories(c.signal,refresh>0).then(valid=>{
   if(disposed)return
   setRepos(valid)
   pick(previous=>valid.some(r=>r.name===previous)?previous:valid[0].name)
   live(true)
  }).catch(()=>{if(!disposed){setRepos(seed);live(false);pick(previous=>names.includes(previous)?previous:firstRepo)}}).finally(()=>clearTimeout(timer))
  return ()=>{disposed=true;c.abort();clearTimeout(timer)}
 },[refresh])
 useEffect(()=>{
  if(!validName(selected))return
  let disposed=false
  const c=new AbortController()
  const timer=setTimeout(()=>c.abort(),8000)
  loading(true);error(false)
  get('repos/'+owner+'/'+selected+'/commits?per_page=3',c.signal,false)
   .then(({data,at,cached})=>{
    const rows=parse(data)
    if(!rows.length)throw Error('No commits')
    if(!disposed)setSource({repo:selected,rows,at,cached})
   }).catch(()=>{if(!disposed)error(true)}).finally(()=>{clearTimeout(timer);if(!disposed)loading(false)})
  return ()=>{disposed=true;clearTimeout(timer);c.abort()}
 },[selected,refresh])
 const repo=github+'/'+selected
 const current=source?.repo===selected?source:null
 const rows=current?.rows||snapshot[selected]||[]
 const repoList=repos.map(r=>r.name)
 const hasCase=names.includes(selected)&&selected!==owner
 const language=repos.find(r=>r.name===selected)?.language
 return <section className="wrap activity" id="activity" aria-labelledby="activity-title">
  <div className="activityLead">
   <h2 id="activity-title">GitHub activity</h2>
   <a className="identity" href={github} {...external}><GitHubAvatar/><span>Prathamesh Jadhav<small>@{owner}</small></span><ArrowUpRight/></a>
   <a className="repoTotal" href={github+'?tab=repositories'} {...external}><BookMarked/>{repos.length} public repositories <ArrowUpRight/></a>
   <p>{remote?'Public projects and coursework on my GitHub profile.':'Repository list from 17 Dec 2026.'} Choose a repository to explore its commit history.</p>
   <a className="btn primary" href={github} {...external}><Github/>View GitHub profile</a>
  </div>
  <div className="history">
   <div className="historyHead">
    <label>Repository<select aria-label="GitHub repository" value={selected} onChange={e=>pick(e.target.value)}>{repoList.map(n=><option key={n}>{n}</option>)}</select></label>
    <button className="icon refresh" title="Refresh GitHub activity" aria-label="Refresh GitHub activity" disabled={busy} onClick={()=>{resetCache();request(v=>v+1)}}><RefreshCw className={busy?'spin':''}/></button>
   </div>
   <div className="historyStatus"><strong>Recent commits</strong><span role="status">{busy?'Checking GitHub…':current?(failed?'Last success · ':current.cached?'Cached · ':'GitHub · ')+new Date(current.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):rows.length?'Snapshot · 17 Dec 2026':'Unavailable'}</span></div>
   {rows.length?<ol>{rows.map(c=><li key={c.sha}><GitCommitHorizontal aria-hidden="true"/><a href={repo+'/commit/'+c.sha} {...external}><span>{c.message}</span><small><code>{c.sha.slice(0,7)}</code> · {day(c.at)}</small></a><ArrowUpRight aria-hidden="true"/></li>)}</ol>:<p>{busy?'Loading commits…':'No commits available. Try again or open the repository.'}</p>}
   <div className="historyFoot">
    <a href={repo} {...external}>View repository <ArrowUpRight/></a>
    {language&&<span>{language}</span>}
    {hasCase&&<button onClick={()=>open(selected)}>Project details</button>}
   </div>
  </div>
 </section>
}
