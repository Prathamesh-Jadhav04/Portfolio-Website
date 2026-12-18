import {projects} from './projects'
export const tabs=['Explorer','Playground','API','Architecture','Activity','Profiles'] as const
export type Tab=typeof tabs[number]
export function command(raw:string){
 const [word,...rest]=raw.toLowerCase().trim().split(/\s+/)
 const arg=rest.join(' ')
 const tab=tabs.find(t=>t.toLowerCase()===word)
 if(tab)return {tab,text:'Opened '+tab}
 if(word==='help')return {text:'ls · open reader · find java · '+tabs.join(' · ').toLowerCase()+' · clear'}
 if(word==='ls')return {text:projects.map(p=>p.id).join('  ')}
 if(word==='find'&&arg){
  const matches=projects.filter(p=>p.tags.some(t=>t.toLowerCase()===arg)||p.name.toLowerCase().includes(arg))
  return {text:matches.map(p=>p.id).join('  ')||'No results. Try find sql'}
 }
 if(word==='open'){
  const item=projects.find(p=>p.id===arg||p.name.toLowerCase()===arg)
  if(item)return {tab:tabs[0],id:item.id,text:item.name+' · '+item.stage}
  return {text:'Project not found. Type ls for project IDs.'}
 }
 return {text:'Unknown command. Type help for available commands.'}
}
export function activityRows(data:Record<string,Record<string,number>>,repo=''){
 return Object.keys(data).sort().reverse().flatMap(day=>{
  const entries=Object.entries(data[day]).filter(([name])=>!repo||name===repo)
  return entries.length?[{day,entries,total:entries.reduce((sum,[,n])=>sum+n,0)}]:[]
 })
}
