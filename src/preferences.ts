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
let audio:AudioContext|undefined,master:GainNode|undefined
let level=35,enabled=false
export function volumeValue(raw:string){
 const n=raw.trim()?Number(raw):35
 return Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):35
}
export function audioSettings(on:boolean,value:number){
 enabled=on;level=value
 if(master&&audio)master.gain.setTargetAtTime(on?level/100:0,audio.currentTime,.015)
}
export function chime(water=false){
 if(!enabled||!level||typeof AudioContext==='undefined')return
 try{
  const ctx=audio??=new AudioContext()
  if(!master){master=ctx.createGain();master.gain.value=level/100;master.connect(ctx.destination)}
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
  const time=ctx.currentTime
  function tone(at:number,f:number,to:number,peak:number,length:number){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=time+at
   o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+length*.6)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.012)
   g.gain.exponentialRampToValueAtTime(.0001,t+length)
   o.connect(g);g.connect(master!);o.start(t);o.stop(t+length)
  }
  if(!water)return tone(0,680,920,.045,.12)
  const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.82),ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
  src.buffer=noise;filter.type='bandpass';filter.frequency.setValueAtTime(1800,time)
  filter.frequency.exponentialRampToValueAtTime(360,time+.8)
  g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(.16,time+.075)
  g.gain.exponentialRampToValueAtTime(.0001,time+.8)
  src.connect(filter);filter.connect(g);g.connect(master);src.start()
  tone(.018,350,105,.11,.28)
  ;[.13,.23,.39,.62,.89,1.17].forEach((delay,i)=>{
   const hz=[500,780,390,670,460,830][i]
   tone(delay,hz,hz*1.85,.066/(1+i*.3),.205)
  })
 }catch{/* Audio is optional. */}
}
