export const progress=(offset:number,range:number)=>range<=0?0:Math.max(0,Math.min(1,offset/range))
export const ease=(t:number)=>t*t*(3-2*t)
export function swipeStep(dx:number,dy:number,ms:number){
 return ms<=700&&Math.abs(dx)>=72&&Math.abs(dx)>Math.abs(dy)*2?(dx<0?1:-1):0
}

// Only animate explicit section jumps. Wheel, touch and keyboard scrolling stay native.
export function sectionLinks(){
 let frame=0
 function stop(){cancelAnimationFrame(frame);frame=0}
 function jump(e:MouseEvent){
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!(e.target instanceof Element))return
  const link=e.target.closest<HTMLAnchorElement>('a[href^="#"]')
  if(!link||link.closest('dialog')||link.target||link.hasAttribute('download'))return
  const id=link.hash.slice(1)
  const dest=document.getElementById(id)
  if(!dest)return
  e.preventDefault()
  stop()
  if(location.hash!==link.hash){
   history.pushState(null,'',link.hash)
   window.dispatchEvent(new Event('hashchange'))
  }
  const start=scrollY
  const padding=Math.max(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0,(document.querySelector('.mast')?.getBoundingClientRect().height||0)+12)
  const distance=Math.abs(dest.getBoundingClientRect().top-padding)
  const duration=distance<2||matchMedia('(prefers-reduced-motion: reduce)').matches?0:
   Math.min(1160,340+Math.sqrt(distance)*11)
  const time=performance.now()
  function tick(now:number){
   if(!dest?.isConnected||document.querySelector('dialog[open]'))return
   const t=duration?progress(now-time,duration):1
   const limit=document.documentElement.scrollHeight-innerHeight
   const end=id==='home'?0:Math.max(0,Math.min(limit,scrollY+dest.getBoundingClientRect().top-padding))
   window.scrollTo({top:start+(end-start)*ease(t),behavior:'instant'})
   if(t<1)frame=requestAnimationFrame(tick)
   else{
    frame=0
    if(!dest.hasAttribute('tabindex'))dest.tabIndex=-1
    dest.focus({preventScroll:true})
   }
  }
  frame=requestAnimationFrame(tick)
 }
 const events=['wheel','touchstart','pointerdown','keydown','popstate','pagehide']
 events.forEach(type=>window.addEventListener(type,stop,{passive:true}))
 document.addEventListener('click',jump)
 return ()=>{stop();events.forEach(type=>window.removeEventListener(type,stop));document.removeEventListener('click',jump)}
}
