import {ArrowUpRight} from 'lucide-react'
import {notes} from './noteIndex'
export default function Notes(){
 return <section className="wrap writing" id="notes" aria-labelledby="writing-title">
  <h2 id="writing-title">Engineering notes</h2>
  <div>{notes.map(note=><a key={note.id} href={'/notes/'+note.slug}>
   <span>{note.topic}<ArrowUpRight aria-hidden="true"/></span>
   <h3>{note.title}</h3><p>{note.intro}</p>
  </a>)}</div>
 </section>
}
