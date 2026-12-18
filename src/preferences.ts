export const colors=['Rose','Iris','Ocean','Jade'] as const
export type Color=typeof colors[number]
export function colorFrom(value:string|null):Color{
 return colors.find(c=>c===value)??'Rose'
}
export function greeting(hour:number){
 return hour<12?'Good morning':hour<18?'Good afternoon':'Good evening'
}
export function gallerySwipe(startX:number,dx:number,dy:number,ms:number,width:number,scope:number,includeFeatured=false){
 if(startX<28||startX>width-28||ms>650||Math.abs(dx)<78||Math.abs(dx)<Math.abs(dy)*2.5)return scope
 const sequence=includeFeatured?[-1,0,4,1,2,3]:[0,4,1,2,3]
 if(!sequence.includes(scope))return scope
 return sequence[sequence.indexOf(scope)+(dx<0?1:-1)]??scope
}
let audio:AudioContext|undefined
export function chime(){
 if(typeof AudioContext==='undefined')return
 try{
  audio??=new AudioContext()
  const ctx=audio
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
  const tone=ctx.createOscillator(),gain=ctx.createGain(),time=ctx.currentTime
  tone.frequency.setValueAtTime(680,time)
  tone.frequency.exponentialRampToValueAtTime(920,time+.07)
  gain.gain.setValueAtTime(.0001,time)
  gain.gain.exponentialRampToValueAtTime(.025,time+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,time+.105)
  tone.connect(gain);gain.connect(ctx.destination);tone.start(time);tone.stop(time+.11)
 }catch{/* Audio is optional. */}
}
