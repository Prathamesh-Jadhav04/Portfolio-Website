// Each face must clear the farthest corner, including on a tall phone.
export function decagon(x:number,y:number,w:number,h:number){
 const radius=(Math.hypot(Math.max(x,w-x),Math.max(y,h-y))+2)/Math.cos(Math.PI/10)
 const polygon=(r:number)=>'polygon('+Array.from({length:10},(_,i)=>{
  const angle=i*Math.PI/5
  return (x+r*Math.cos(angle)).toFixed(2)+'px '+(y+r*Math.sin(angle)).toFixed(2)+'px'
 }).join(', ')+')'
 return {start:polygon(0),end:polygon(radius)}
}

let active:ViewTransition|undefined
function cleanup(){
 const root=document.documentElement
 root.removeAttribute('data-theme-wipe')
 root.style.removeProperty('--wipe-start')
 root.style.removeProperty('--wipe-end')
}
export function cancelTheme(){
 if(!active)return
 const previous=active
 active=undefined
 previous.skipTransition()
 cleanup()
}
export function revealTheme(change:()=>void){
 const root=document.documentElement
 if(active){
  cancelTheme()
  change()
  return
 }
 if(!document.startViewTransition||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches){
  change()
  return
 }
 const button=document.querySelector('.themeButton')?.getBoundingClientRect()
 const w=innerWidth,h=innerHeight
 const x=button?.width?button.left+button.width/2:w/2
 const y=button?.height?button.top+button.height/2:h/2
 const shape=decagon(x,y,w,h)
 root.style.setProperty('--wipe-start',shape.start)
 root.style.setProperty('--wipe-end',shape.end)
 root.setAttribute('data-theme-wipe','')
 try{
  const transition=document.startViewTransition(()=>{
   if(active===transition)change()
  })
  active=transition
  const finish=()=>{
   if(active===transition){active=undefined;cleanup()}
  }
  transition.ready.catch(()=>{})
  transition.finished.then(finish,finish)
 }catch{cleanup();change()}
}
