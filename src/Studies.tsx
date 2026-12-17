import {useState} from 'react'
import {ArrowRight,ArrowUpRight,Activity,Search,Wallet} from 'lucide-react'
import {external,github} from './links'

const evidence:Record<string,{title:string;steps:string[];detail:string;refs:string[][]}>={
 reader:{title:'What survives a lost connection?',steps:['Markdown','Build','Browser cache'],detail:'The build converts essays into HTML and an Atom feed. A service worker stores the reader and the last successful news brief. Reading position belongs to the browser, so the app can restore a paragraph without waiting for the network. The RSS parser and backup validator have separate fixture tests.',refs:[['Offline logic','minimal-content-reader/blob/main/sw.js'],['Tests and CI','minimal-content-reader#tests-and-ci']]},
 causal:{title:'A timeout is an uncertain payment',steps:['Reserve stock','Check payment','Confirm or reconcile'],detail:'A timeout alone cannot prove that a charge failed. SagaOrchestrator checks the downstream result. A captured payment lets checkout continue. If the result is still unknown, the order moves to PENDING_RECONCILIATION. The local demo connects request traces to Tempo and metrics to Prometheus.',refs:[['Order workflow','CausalOTel/blob/main/services/order-service/src/main/java/com/causalotel/order/service/SagaOrchestrator.java'],['Timeout tests','CausalOTel/blob/main/services/order-service/src/test/java/com/causalotel/order/DownstreamServiceClientTimeoutTest.java']]},
 nuro:{title:'One query, several workers',steps:['Coordinator','Parallel queries','Global top K'],detail:'The search engine supports HNSW vector indexing and BM25 text search. In the distributed path, the Flask coordinator gathers worker responses in completion order, sorts the candidates by distance and returns the first K. If every worker is marked unavailable it tries the full pool again.',refs:[['Coordinator','NuroSearch/blob/main/coordinator.py'],['Search tests','NuroSearch/tree/main/tests']]},
 spends:{title:'One dashboard, two storage paths',steps:['Session type','Load records','Dashboard'],detail:'The data hook reads browser storage for the guest account. For a signed-in user it loads several datasets in parallel and filters each Supabase query by the account ID. A delayed local save groups quick changes together. Guest data can disappear when someone clears browser storage.',refs:[['Data hook','SpendsTrack/blob/main/components/hooks/use-app-data.ts'],['Project README','SpendsTrack#readme']]},
 canteen:{title:'Why start with availability?',steps:['Staff update','Shared menu','Student view'],detail:'The first planned milestone covers authentication, categories, item management and a searchable menu. Its acceptance check is simple. Staff mark an item unavailable, then a customer loads the menu and sees the change. The tabs below model that handoff in browser memory. Checkout and pickup come later.',refs:[['Progress record','https://github.com/SmartCanteenSystem/SmartCanteenSystem/blob/main/PROGRESS.md'],['Milestones','https://github.com/SmartCanteenSystem/SmartCanteenSystem/blob/main/TODO.md']]}
}
export function Study({id}:{id:string}){
 const [shot,setShot]=useState(false)
 const s=evidence[id]
 if(!s)return null
 return <section className="engineering">
  <h3>{s.title}</h3>
  <div className="flow">{s.steps.map((label,i)=><span key={label}>{i>0&&<ArrowRight aria-hidden="true"/>}{label}</span>)}</div>
  <p>{s.detail}</p>
  <div className="references">{s.refs.map(([label,path])=><a key={label} href={path.startsWith('https:')?path:github+'/'+path} {...external}>{label}<ArrowUpRight/></a>)}</div>
  {id==='reader'&&<figure className="actual">
   <div className="sample"><button aria-pressed={!shot} onClick={()=>setShot(false)}>Reading room</button><button aria-pressed={shot} onClick={()=>setShot(true)}>Essay view</button></div>
   <img width="1180" height="800" loading="lazy" src={shot?'/reader-walk.png':'/reader-feed.png'} alt={shot?'An essay open with typography controls':'The reader’s search and topic filters'}/>
   <figcaption>Screenshot from the Minimal Reader repository</figcaption>
  </figure>}
 </section>
}

export function Experiment({id}:{id:string}){
 const [alternate,change]=useState(false)
 const causal=id==='causal',search=id==='nuro'
 const labels=causal?['Payment captured','Unresolved timeout']:search?['Both workers','Worker B offline']:['Guest','Signed in']
 return <div className="experiment">
  <div className="sample">{labels.map((label,i)=><button key={label} onClick={()=>change(!!i)} aria-pressed={alternate===!!i}>{label}</button>)}</div>
  <div aria-live="polite">{causal?<><strong>{alternate?'Pending reconciliation':'Payment confirmed'}</strong><p>{alternate?'The payment status is unknown. Keep the order pending for review.':'The service has confirmation and can continue to the inventory step.'}</p></>:search?<><strong>Closest two matches</strong><p>Worker A · 0.18, 0.43<br/>Worker B · {alternate?'No response':'0.09, 0.27'}</p><p>Ranked by distance · {alternate?'0.18, 0.43':'0.09, 0.18'}</p></>:<><strong>{alternate?'Supabase':'Browser storage'}</strong><p>{alternate?'Request the signed-in user’s transactions, goals and categories together.':'Restore the guest’s saved records on this device.'}</p></>}</div>
  <small>Illustrative example with sample data</small>
 </div>
}

export function Graphic({id}:{id:string}){
 if(id==='causal')return <span className="poster traceArt" aria-hidden="true"><span><Activity/> CausalOTel</span><span className="traceSheet"><b>Checkout trace</b>{['Order','Inventory','Payment','Confirm'].map(t=><span key={t}>{t}<i/></span>)}</span></span>
 if(id==='nuro')return <span className="poster vectorArt" aria-hidden="true"><svg viewBox="0 0 320 240">{Array.from({length:225},(_,i)=>{
  const a=i*2.4,r=Math.sqrt(i)*10.8
  return <circle key={i} cx={160+Math.cos(a)*r} cy={120+Math.sin(a)*r*.85} r={i%8===0?3.4:1.6} fill={['#7053ea','#1642a9','#6593ff','#9a75fa'][i%4]}/>
 })}</svg><span><Search/>NuroSearch</span></span>
 return <span className="poster spendArt" aria-hidden="true"><span><Wallet/>SpendsTrack</span><span className="spendSheet"><small>Monthly spending</small><b>₹12,480</b><span>{[40,63,50,87,35,62,73,40,96,53,37,61].map((height,i)=><i key={i} style={{height:height+'%'}}/>)}</span></span></span>
}
