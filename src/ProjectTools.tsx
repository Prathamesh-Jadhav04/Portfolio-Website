import {Bookmark,Columns2} from 'lucide-react'
import Share from './Share'

export default function ProjectTools({id,marked,toggle,title,compare}:{id:string;marked:boolean;toggle:(button:HTMLButtonElement)=>void;title:string;compare:()=>void}){
 return <div className="projectTools">
  <button aria-pressed={marked} onClick={e=>toggle(e.currentTarget)}><Bookmark fill={marked?'currentColor':'none'}/>{marked?'Saved':'Save'}</button>
  <Share path={'/?project='+encodeURIComponent(id)+'#projects'} label="Copy link" title={title}/>
  <button onClick={compare}><Columns2/>Compare</button>
 </div>
}
