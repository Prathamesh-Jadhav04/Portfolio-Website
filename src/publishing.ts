import {useState,useEffect} from 'react'
type Settings={open:boolean,pin:string}
let pending:Promise<Settings>|undefined
export function usePublishing(){
 const [settings,set]=useState<Settings>({open:true,pin:''})
 useEffect(()=>{
  let active=true
  function sync(){
   pending??=fetch('/api/settings',{credentials:'omit',cache:'no-store'})
    .then(r=>r.ok?r.json():Promise.reject()).finally(()=>{pending=undefined})
   pending.then(value=>{if(active&&typeof value.open==='boolean')set(value)}).catch(()=>{})
  }
  sync()
  window.addEventListener('focus',sync)
  return ()=>{active=false;window.removeEventListener('focus',sync)}
 },[])
 return settings
}
