import {useState} from 'react'
import {ChevronLeft,ChevronRight,BookOpen,Boxes,Cloud,Database,FileText,HardDrive,Layers,Monitor,Network,Search,Server,Store,Wallet,Waypoints,type LucideIcon} from 'lucide-react'
type Node=[label:string,icon:LucideIcon,info:string]
type Design={start:Node;branches:[Node,Node];end:Node;caption:string}
const diagrams:Record<string,Design>={
 causal:{
  caption:'Checkout dependencies',
  start:['Order service',Server,'The Java orchestrator stores checkout progress in SQL as the order moves through each step.'],
  branches:[['Inventory',Boxes,'The order service reserves stock before asking for payment. A reservation alone does not confirm the order.'],['Payment',Wallet,'If a payment request times out, the orchestrator checks its status before making another decision.']],
  end:['Order state',Database,'The service records the result. An uncertain charge stays pending until reconciliation resolves it.']
 },
 nuro:{
  caption:'Distributed search',
  start:['Coordinator',Network,'The Flask coordinator sends one search request to the available workers using a thread pool.'],
  branches:[['Worker A',Search,'Each worker holds a subset of the documents. Hashing a document ID determines its destination during insertion.'],['Worker B',Search,'Workers search independently and return candidates with distances. A timeout can reduce coverage.']],
  end:['Top K results',Layers,'The coordinator combines candidates, sorts them by distance and returns the nearest K. Two workers are shown for illustration.']
 },
 spends:{
  caption:'Data access by session type',
  start:['React hook',Waypoints,'The dashboard data hook checks the session and selects one of two storage paths.'],
  branches:[['Guest storage',HardDrive,'A guest budget is restored from this browser’s local storage and saved back on changes.'],['Supabase',Cloud,'Signed-in sessions fetch transactions, goals and other records in parallel, scoped to the user ID.']],
  end:['Dashboard',Monitor,'The same views render transactions and goals for either session. Guest data stays on its original device.']
 },
 reader:{
  caption:'Offline reading',
  start:['Reader',BookOpen,'The browser opens an essay or a news brief. The two kinds of content are prepared separately.'],
  branches:[['Built essays',FileText,'The build turns Markdown files into HTML and generates a feed of published essays.'],['News worker',Cloud,'A separate worker collects headlines from RSS sources and returns a news brief.']],
  end:['Browser cache',HardDrive,'A service worker caches the essays and the last successful news brief. The browser also keeps reading position locally.']
 },
 canteen:{
  caption:'Proposed menu architecture',
  start:['Menu API',Server,'The planned Spring Boot API would read and update shared PostgreSQL menu data. This is a design proposal.'],
  branches:[['Staff view',Store,'Staff would update prices and mark unavailable items before a break.'],['Student view',Monitor,'Students would browse and filter the current menu before walking to the counter.']],
  end:['Shared menu',Database,'Both views would use the same menu records through the API. Checkout and pickup are later milestones.']
 }
}

export default function Architecture({id}:{id:string}){
 const [selected,pick]=useState(0)
 const model=diagrams[id]
 if(!model)return null
 const nodes=[model.start,...model.branches,model.end]
 function renderNode(i:number){
  const [label,Icon]=nodes[i]
  return <button type="button" aria-pressed={selected===i} onClick={()=>pick(i)}><Icon aria-hidden="true"/>{label}</button>
 }
 return <figure className="blueprint">
  <figcaption>{model.caption}</figcaption>
  <div className="nodeControls">
   <button type="button" className="icon" aria-label="Previous component" onClick={()=>pick((selected+nodes.length-1)%nodes.length)}><ChevronLeft/></button>
   <span>{selected+1} of {nodes.length}</span>
   <button type="button" className="icon" aria-label="Next component" onClick={()=>pick((selected+1)%nodes.length)}><ChevronRight/></button>
  </div>
  <div className="diagram" role="group" aria-label={model.caption}>
   {renderNode(0)}
   <div>{renderNode(1)}{renderNode(2)}</div>
   {renderNode(3)}
  </div>
  <p aria-live="polite" aria-atomic="true"><strong>{nodes[selected][0]}</strong> {nodes[selected][2]}</p>
 </figure>
}
