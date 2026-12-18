import {projects} from './projects'
import {repositoryName} from './links'
export const keywords=['JavaScript','React','.NET','Java','SQL','Python','Selenium','Spring Boot']
export function parseStack(text:string|null){
 const values=(text||'').toLowerCase().split(',').map(t=>t.trim())
 return keywords.filter(key=>values.includes(key.toLowerCase()))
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
export function normalize(value:string){
 return value.toLowerCase().replace(/\bspring[-_ ]?boot\b/g,'spring boot').replace(/\bdot[- ]?net\b/g,'.net').replace(/(^|[ ,/])js\b/g,'$1javascript').replace(/(^|[ ,/])ts\b/g,'$1typescript').replace(/[,\/]+/g,' ')
}
export function matches(i:number,title:string,query:string){
 const p=projects[i]
 const text=normalize([p.name,title,p.copy,repositoryName(p.repo),p.stage,...p.tags,techMatch(i,'Java')?'Java':''].join(' '))
 return normalize(query).trim().split(/\s+/).every(word=>word==='java'?/\bjava\b/.test(text):text.includes(word))
}
