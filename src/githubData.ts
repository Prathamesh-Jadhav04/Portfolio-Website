const api='https://api.github.com/'
export const owner='Prathamesh-Jadhav04'
export type Repo={name:string;language:string|null}
type Page={at:number;data:unknown[]}
const mem=new Map<string,Page>()
export const validName=(s:unknown):s is string=>typeof s==='string'&&/^[\w.-]+$/.test(s)&&s!=='.'&&s!=='..'
export function resetCache(){mem.clear()}
export async function get(path:string,signal:AbortSignal,force=false){
 const last=mem.get(path)
 if(!force&&last&&Date.now()-last.at<300000)return {...last,cached:true}
 const response=await fetch(api+path,{credentials:'omit',referrerPolicy:'no-referrer',signal,headers:{Accept:'application/vnd.github+json'}})
 if(!response.ok)throw Error('Unavailable')
 const data:unknown=await response.json()
 if(!Array.isArray(data)||signal.aborted)throw Error('No data')
 const page={at:Date.now(),data}
 mem.set(path,page)
 return {...page,cached:false}
}
export async function repositories(signal:AbortSignal,force=false){
 const repos=new Map<string,Repo>()
 for(let page=1;;page++){
  const {data}=await get('users/'+owner+'/repos?per_page=100&sort=full_name&type=owner&page='+page,signal,force)
  const prev=repos.size
  for(const item of data){
   const r=item as {name?:unknown;owner?:{login:string};private:boolean;language:unknown}
   if(r?.private!==false||r.owner?.login?.toLowerCase()!==owner.toLowerCase()||!validName(r.name))continue
   repos.set(r.name.toLowerCase(),{name:r.name,language:typeof r.language==='string'?r.language:null})
  }
  if(data.length<100)break
  if(prev===repos.size)throw Error('Repeated repository page')
 }
 if(!repos.size)throw Error('Empty repository list')
 return [...repos.values()].sort((a,b)=>a.name.localeCompare(b.name))
}
