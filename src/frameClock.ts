// One callback per browser paint. Reset the timestamp across visibility gaps.
export function frameClock(paint:(seconds:number)=>void){
 let frame:number|null=null
 let last:number|undefined
 function tick(now:number){
  const seconds=last===undefined?0:Math.min(.1,Math.max(0,now-last)/1000)
  last=now
  frame=requestAnimationFrame(tick)
  paint(seconds)
 }
 return (playing:boolean)=>{
  if(playing){
   if(frame===null)frame=requestAnimationFrame(tick)
  }else{
   if(frame!==null)cancelAnimationFrame(frame)
   frame=null
   last=undefined
  }
 }
}
