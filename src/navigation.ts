// Both public views use the same React bundle. Preserve native navigation
// for downloads, external destinations, modified clicks and new tabs.
import {useEffect,useState} from 'react'
export function goToView(href:string){
 history.pushState(null,'',href)
 window.dispatchEvent(new PopStateEvent('popstate'))
}
export function usePortfolioView(initial:boolean){
 const [recruiter,set]=useState(initial)
 useEffect(()=>{
  const isCV=(path:string)=>/^\/recruiter\/?$/.test(path)
  function sync(){set(isCV(location.pathname))}
  function click(e:MouseEvent){
   if(e.defaultPrevented||e.button!==0||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)return
   const link=e.target instanceof Element?e.target.closest('a[href]'):null
   if(!(link instanceof HTMLAnchorElement)||link.target||link.hasAttribute('download'))return
   const dest=new URL(link.href)
   if(dest.origin!==location.origin||!(dest.pathname==='/'||isCV(dest.pathname)))return
   if(dest.pathname==='/'&&link.getAttribute('href')?.startsWith('/?project=')){
    e.preventDefault()
    history.pushState({gallery:true},'',dest.href)
    window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}))
    return
   }
   if(isCV(dest.pathname)===isCV(location.pathname))return
   e.preventDefault()
   goToView(dest.href)
  }
  sync()
  document.addEventListener('click',click)
  window.addEventListener('popstate',sync)
  return ()=>{document.removeEventListener('click',click);window.removeEventListener('popstate',sync)}
 },[])
 useEffect(()=>{
  if(recruiter||!document.querySelector('.projectDialog[open]'))document.title='Prathamesh Jadhav | '+(recruiter?'Recruiter résumé':'Software Developer')
  document.querySelector('link[rel=canonical]')?.setAttribute('href','https://prathamesh-jadhav.juicyguild1.chatgpt.site/'+(recruiter?'recruiter':''))
  const id=location.hash.slice(1)
  const frame=requestAnimationFrame(()=>{
   if(id)document.getElementById(id)?.scrollIntoView({behavior:'instant'})
   else window.scrollTo({top:0,behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[recruiter])
 return recruiter
}
