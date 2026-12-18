// Both public views use the same React bundle. Preserve native navigation
// for downloads, external destinations, modified clicks and new tabs.
import {useEffect,useState} from 'react'
import {flushSync} from 'react-dom'
let route:ViewTransition|undefined
function rememberPosition(){
 history.replaceState({...history.state,returnY:window.scrollY},'',location.href)
}
function commitView(href:string){
 rememberPosition()
 history.pushState(null,'',href)
 window.dispatchEvent(new PopStateEvent('popstate'))
}
export function goToView(href:string){
 const root=document.documentElement
 const next=new URL(href,location.href)
 if(!document.startViewTransition||document.hidden||root.hasAttribute('data-theme-wipe')||
    matchMedia('(prefers-reduced-motion: reduce)').matches||next.pathname===location.pathname){
  commitView(href)
  return
 }
 route?.skipTransition()
 const before=location.href
 root.dataset.route=next.pathname==='/'?'back':'forward'
 try{
  const transition=document.startViewTransition(()=>{
   if(route!==transition||location.href!==before)return
   flushSync(()=>commitView(href))
   const section=document.getElementById(next.hash.slice(1))
   if(section)section.scrollIntoView({behavior:'instant'})
   else window.scrollTo({top:0,behavior:'instant'})
   const focus=section??document.querySelector<HTMLElement>('main h1')
   if(focus){focus.tabIndex=-1;focus.focus({preventScroll:true})}
  })
  route=transition
  const done=()=>{if(route===transition){route=undefined;delete root.dataset.route}}
  transition.ready.catch(()=>{})
  transition.finished.then(done,done)
 }catch{delete root.dataset.route;commitView(href)}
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
    rememberPosition()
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
  // Explicit view transitions already move and focus the new page in their commit.
  if(document.documentElement.dataset.route)return
  const id=location.hash.slice(1)
  const saved=history.state?.returnY
  const frame=requestAnimationFrame(()=>{
   if(Number.isFinite(saved)){
    window.scrollTo({top:saved,behavior:'instant'})
    return
   }
   const target=document.getElementById(id)
   if(target)target.scrollIntoView({behavior:'instant'})
   else if(!document.querySelector('.projectDialog[open]'))window.scrollTo({top:0,behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[recruiter])
 return recruiter
}
