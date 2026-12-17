import {projects} from './projects'
import {repositoryName} from './links'
export const keywords=['JavaScript','React','.NET','Java','SQL','Python','Selenium','Spring Boot']
export function parseStack(text:string|null){
 const values=(text||'').split(',')
 return keywords.filter(key=>values.includes(key))
}
export function readPair(raw:string|null){
 const ids=(raw||'').split(',')
 return ids.length===2&&ids[0]!==ids[1]&&ids.every(id=>projects.some(p=>p.id===id))?ids:['causal','nuro']
}
export function techMatch(i:number,tag:string){
 const p=projects[i]
 return p.tags.some(t=>tag==='Java'?/^java(\s|$)/i.test(t):t.toLowerCase().includes(tag.toLowerCase()))||
 (tag==='Java'&&(p.id==='canteen'||p.tags.includes('Spring Boot')))
}
export function matches(i:number,title:string,query:string){
 const p=projects[i]
 const text=[p.name,title,p.copy,repositoryName(p.repo),p.stage,...p.tags,techMatch(i,'Java')?'Java':''].join(' ').toLowerCase()
 return query.trim().toLowerCase().split(/\s+/).every(word=>word==='java'?/\bjava\b/.test(text):text.includes(word))
}
