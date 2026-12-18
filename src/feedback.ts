// Use the previous action time, not a visitor profile. Nothing is persisted.
export function feedbackTime(interval:number){
 return interval<500?105:interval<1800?175:300
}
export function edgeDrag(dx:number,dy:number,left:number,range:number){
 if(range<=1||Math.abs(dx)<6||Math.abs(dx)<=1.6*Math.abs(dy))return 0
 if(dx>0?left>1:left<range-1)return 0
 return Math.sign(dx)*16*(1-Math.exp(-Math.abs(dx)/58))
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let previous=-Infinity
const pulses=new WeakMap<HTMLElement,Animation>()
export function confirmAction(target:HTMLElement){
 if(!target.isConnected||!target.animate||reduced())return
 const now=performance.now()
 const duration=feedbackTime(now-previous)
 previous=now
 try {
  pulses.get(target)?.cancel()
  const peak=duration<150?1.035:1.09
  const animation=target.animate([{scale:'1'},{scale:String(peak),boxShadow:'0 0 0 5px var(--ring)',offset:.39},{scale:'1'}],{duration,easing:'ease-out'})
  pulses.set(target,animation)
 }catch{ /* Keep successful actions independent of animation support. */ }
}

// Keep browser scrolling and history gestures native. Move only the strip's paint.
export function elasticStrip(strip:HTMLElement){
 const child=strip.firstElementChild
 if(!(child instanceof HTMLElement))return
 const row=child
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let origin:{x:number;y:number;left:number;range:number}|undefined
 let frame=0,offset=0
 function paint(){
  frame=0
  row.style.setProperty('--edge',offset.toFixed(2)+'px')
 }
 function release(){
  origin=undefined
  cancelAnimationFrame(frame)
  frame=0
  row.removeAttribute('data-pulling')
  row.style.removeProperty('--edge')
 }
 function start(e:TouchEvent){
  release()
  if(motion.matches||e.touches.length!==1)return
  const t=e.touches[0]
  if(t.clientX<28||t.clientX>innerWidth-28)return
  origin={x:t.clientX,y:t.clientY,left:strip.scrollLeft,range:strip.scrollWidth-strip.clientWidth}
 }
 function move(e:TouchEvent){
  if(!origin)return
  if(e.touches.length!==1)return release()
  const t=e.touches[0],dx=t.clientX-origin.x,dy=t.clientY-origin.y
  if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx))return release()
  offset=edgeDrag(dx,dy,origin.left,origin.range)
  if(!offset&&!row.hasAttribute('data-pulling'))return
  if(!row.hasAttribute('data-pulling'))row.setAttribute('data-pulling','')
  if(!frame)frame=requestAnimationFrame(paint)
 }
 const events={touchstart:start,touchmove:move,touchend:release,touchcancel:release}
 for(const [type,fn] of Object.entries(events))strip.addEventListener(type,fn as EventListener,{passive:true})
 motion.addEventListener('change',release)
 return ()=>{
  release()
  motion.removeEventListener('change',release)
  for(const [type,fn] of Object.entries(events))strip.removeEventListener(type,fn as EventListener)
 }
}

export type Notice={id:string;serial:number;text:string;added:boolean}
export function updateNotices(items:Notice[],id:string,next?:Notice){
 const rest=items.filter(item=>item.id!==id)
 return next?[...rest,next].slice(-2):rest
}
