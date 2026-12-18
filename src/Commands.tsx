import {useLayoutEffect,useRef,useState} from 'react'
import {BookMarked,ArrowDown,ArrowUp,Bookmark,CornerDownLeft,Download,Github,House,LayoutGrid,Mail,Monitor,Moon,Search,Sun,UserRound,Wrench,X,type LucideIcon} from 'lucide-react'
import type {Appearance} from './appearance'
import {goToView} from './navigation'
import {github,resume} from './links'

type Item={label:string;icon:LucideIcon;keywords?:string;group:string;run:()=>void}
type Props={
 theme:Appearance
 dismiss:()=>void
 navigate:(section:string)=>void
 projects:{name:string;icon:LucideIcon;tags:string[];id:string}[]
 openProject:(index:number)=>void
}
function normalize(text:string){
 return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
}
function link(url:string,download=false){
 const a=document.createElement('a')
 a.href=url
 if(download)a.download=''
 else {a.target='_blank';a.rel='noopener noreferrer'}
 document.body.appendChild(a)
 a.click()
 a.remove()
}

export default function Commands({theme,dismiss,navigate,projects,openProject}:Props){
 const [query,search]=useState('')
 const [active,select]=useState(0)
 const modal=useRef<HTMLDialogElement>(null)
 const input=useRef<HTMLInputElement>(null)
 const list=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const dialog=modal.current!
  dialog.showModal()
  input.current?.focus({preventScroll:true})
  return ()=>dialog.close()
 },[])
 const destination=(label:string,id:string,icon:LucideIcon,keywords=''):Item=>({
  label,icon,keywords,group:'Go to',run:()=>navigate(id)
 })
 const actions:Item[]=[
  {label:'Personalize portfolio',icon:Sun,group:'Actions',keywords:'accent color sound preferences theme',run:()=>window.dispatchEvent(new Event('personalize'))},
  {label:'Developer mode',icon:LayoutGrid,group:'Go to',keywords:'editor terminal code playground api github globe leetcode hackerrank',run:()=>window.dispatchEvent(new Event('open-lab'))},
  {label:'Recruiter mode',icon:UserRound,group:'Go to',keywords:'résumé cv hiring availability career timeline',run:()=>goToView('/recruiter')},
  {label:'Interview highlights',icon:BookMarked,group:'Go to',keywords:'recruiter questions',run:()=>goToView('/recruiter#highlights')},
  destination('Projects','projects',LayoutGrid,'work gallery portfolio'),
  destination('Project case studies','studies',BookMarked,'engineering'),
  destination('GitHub activity','activity',Github,'commits repositories'),
  destination('About me','about',UserRound,'bio education'),
  destination('Technical skills','skills',Wrench,'skill matrix tech stack'),
  destination('Engineering notes','notes',BookMarked,'blog writing articles'),
  destination('Project architecture','architecture',LayoutGrid,'systems diagram'),
  destination('Compare projects','compare',BookMarked,'comparison'),
  destination('Contribution heatmap','contributions',Github,'github activity calendar commits'),
  destination('Training and coursework','certifications',UserRound,'credentials certifications'),
  destination('Get in touch','contact',Mail,'contact email hire message'),
  destination('Saved projects','saved',Bookmark,'bookmarks favorites'),
  destination('Home','home',House,'back to top'),
  {label:'Print profile',icon:BookMarked,group:'Actions',keywords:'paper pdf',run:()=>requestAnimationFrame(()=>window.print())},
  {label:'Download résumé',icon:Download,group:'Actions',keywords:'cv pdf',run:()=>link(resume,true)},
  {label:theme.dark?'Switch to light mode':'Switch to dark mode',icon:theme.dark?Sun:Moon,group:'Actions',keywords:'theme toggle appearance',run:theme.toggle},
  ...(theme.manual?[{label:'Use device theme',icon:Monitor,group:'Actions',keywords:'system auto appearance',run:theme.reset}]:[]),
  {label:'Open GitHub profile',icon:Github,group:'Actions',keywords:'source code repos',run:()=>link(github)},
  ...projects.map((p,i)=>({label:p.name,icon:p.icon,group:'Open project',keywords:[p.id,...p.tags,p.id==='canteen'?'Java':''].join(' '),run:()=>openProject(i)}))
 ]
 const words=normalize(query.trim()).split(/\s+/)
 const matches=actions.filter(item=>{
  const text=normalize(item.label+' '+(item.keywords||''))
  return words.every(word=>word==='java'?/\bjava\b/.test(text):text.includes(word))
 })
 const current=matches[active]?active:0
 useLayoutEffect(()=>{
  if(!list.current)return
  if(!current){list.current.scrollTop=0;return}
  list.current.querySelector('[aria-selected="true"]')?.scrollIntoView({block:'nearest',behavior:'instant'})
 },[current,query])
 function execute(item:Item){
  modal.current?.close()
  dismiss()
  item.run()
 }
 return <dialog ref={modal} className="palette" aria-label="Command palette"
  onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===modal.current)dismiss()}}>
  <div className="paletteInner">
   <div className="commandSearch">
    <Search aria-hidden="true"/>
    <input ref={input} placeholder="Search commands and projects…" aria-label="Search commands and projects" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="commands"
     aria-activedescendant={matches.length?'command-'+current:undefined}
     autoComplete="off" autoCapitalize="off" spellCheck={false} value={query}
     onChange={e=>{search(e.target.value);select(0)}}
     onKeyDown={e=>{
      if(e.nativeEvent.isComposing||!matches.length)return
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
       e.preventDefault()
       select((current+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length)
      }else if(e.key==='Enter'){
       e.preventDefault()
       execute(matches[current])
      }
     }}/>
    <button aria-label="Close command palette" className="icon" onClick={dismiss}><X/></button>
   </div>
   <div id="commands" ref={list} role="listbox" aria-label="Commands" className="commandList">
    {matches.map(({label,icon:Icon,group},i)=><div key={label} role="presentation">
     {matches[i-1]?.group!==group&&<div aria-hidden="true" className="commandGroup">{group}</div>}
     <div id={'command-'+i} role="option" aria-selected={current===i}
      onMouseDown={e=>e.preventDefault()} onClick={()=>execute(matches[i])}>
      <Icon aria-hidden="true"/><span>{label}</span>{current===i&&<CornerDownLeft aria-hidden="true"/>}
     </div>
    </div>)}
   </div>
   {!matches.length&&<div role="status" className="noCommands">No results. Try “React”, “résumé” or “theme”.</div>}
   <div className="commandHelp" aria-hidden="true"><kbd><ArrowUp/></kbd><kbd><ArrowDown/></kbd>Navigate<kbd>Enter</kbd>Open<kbd>Esc</kbd>Close</div>
  </div>
 </dialog>
}
