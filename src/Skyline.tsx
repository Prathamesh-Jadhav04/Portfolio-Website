import {useEffect, useRef} from 'react'

const gray = (v:number) => 'rgb('+v+','+v+','+v+')'
const walker = [
 '   aaaaa   ',
 '  abbbbba  ',
 '  abcccbaa ',
 '  abbdddba ',
 '  aabddada ',
 '   aaddba  ',
 ' aaabbbaa  ',
 ' acacaabba ',
 ' abacdbaba ',
 ' abaacbada ',
 ' aaaabbaa  ',
 '   acaca   '
]

// Draw at a deliberately low resolution. A shared pixel grid keeps the
// moving objects, windows and silhouette edges aligned at every zoom.
function scene(canvas:HTMLCanvasElement, finale:boolean) {
 const scale=Math.max(2.5,Math.min(canvas.clientWidth/410,canvas.clientHeight/230))
 const W=canvas.width=Math.round(canvas.clientWidth/scale)
 const H=canvas.height=Math.round(canvas.clientHeight/scale)
 const floor=Math.round(H*(finale?.82:.79))
 const ctx=canvas.getContext('2d')!
 const layer=document.createElement('canvas')
 layer.width=W;layer.height=H
 let c=layer.getContext('2d')!
 let seed=finale?129:75
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function box(x:number,y:number,w:number,h:number,v:number){
  c.fillStyle=gray(v);c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function halo(x:number,y:number,r:number,v:number){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,gray(v));g.addColorStop(1,'transparent')
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 box(0,0,W,H,0)
 halo(W*.5,floor,Math.max(H*.43,W*.41),finale?18:12)
 const stars=Array.from({length:Math.floor(W*H/820)},()=>({
  x:Math.floor(rnd()*W),y:Math.floor(rnd()*H*.62),light:30+rnd()*90,phase:rnd()*6,kind:rnd()
 }))
 const moonX=Math.floor(W*(finale?.5:.813)),moonY=Math.floor(H*.161)
 const radius=finale?18:8
 halo(moonX,moonY,radius*3,finale?8:11)
 for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
  if(x*x+y*y<=radius*radius && (finale||(x-4)**2+(y+3)**2>=(radius-1)**2))box(moonX+x,moonY+y,1,1,finale?55:174)
 }
 const clouds=Array.from({length:Math.round(W/70)+1},(_,i)=>({
  x:i*80+rnd()*30,y:Math.round(H*(.05+.23*rnd())),width:18+Math.floor(rnd()*30),v:7+rnd()*8
 }))
 const glints:{x:number,y:number,phase:number}[]=[]
 function tower(x:number,w:number,h:number,near:boolean){
  let y=floor-h
  const base=near?7:13
  const light=near?47:24
  if(rnd()>.26){
   let tx=x+Math.floor(w*.4),th=Math.floor(3+rnd()*9)
   box(tx,y-th,1,th,light-3)
   if(rnd()>.45)box(tx-1,y-th,3,1,light)
   else if(near)glints.push({x:tx,y:y-th,phase:rnd()*6})
   box(tx-2,y-2,5,2,base+8)
  }
  if(rnd()>.55)box(x+2,y-3,w*.45,3,base+5)
  box(x,y,w,h,base);box(x,y,w,1,light);box(x,y,1,h,light*.7)
  const step=near?(rnd()>.47?5:6):3
  const ww=near?step-2:1
  const columns=Math.floor((w-2)/step)
  const edge=Math.round((w-(columns*step-2))/2)
  for(let j=y+3;j<floor-3;j+=step+1){
   for(let k=0;k<columns;k++){
    const left=x+edge+k*step
    const lit=rnd()
    const v=lit<.36?base+3:base+Math.floor((near?65:25)*(lit-.34))+(lit>.94&&near?32:0)
    box(left,j,ww,ww+1,v)
    if(near&&lit>.53)box(left,j,1,ww+1,v*.67)
   }
  }
 }
 for(let x=-10;x<W;){
  let w=11+Math.floor(rnd()*17)
  let h=Math.floor(H*(.07+rnd()*.106))
  tower(x,w,h,false);x+=w+Math.floor(rnd()*7)
 }
 const tall=[.26,.355,.205,.275,.16,.22,.18,.285,.19,.34,.24]
 const n=W<235?5:11
 for(let i=0;i<n;i++){
  const w=Math.round(W/(n-1)*(.48+rnd()*.28))
  const x=Math.round(W*i/(n-1)-w/2)
  let h=tall[i]!
  if(n===5)h=[.315,.17,.105,.205,.34][i]
  if(finale)h=.06+Math.abs(i/(n-1)-.5)*.6
  tower(x,w,Math.round(H*h),true)
 }
 const shadow=c.createLinearGradient(0,floor-H*.21,0,floor)
 shadow.addColorStop(0,'transparent');shadow.addColorStop(1,'rgba(0,0,0,.64)')
 c.fillStyle=shadow;c.fillRect(0,floor-H*.21,W,H*.21)
 box(0,floor,W,1,43);box(0,floor+1,W,5,6)
 for(let x=-1;x<W;x+=15)box(x,floor+3,8,1,23)
 box(0,floor+6,W,1,14)
 function lamp(x:number){
  const y=floor-28
  box(x-1,floor-3,3,3,46);box(x,y,1,28,55);box(x,y-1,8,1,55)
  box(x+3,y,5,1,147)
  c.save();c.globalCompositeOperation="lighter"
  for(let j=1;j<28;j++)box(x+4-j*.27,y+j,3+j*.54,1,Math.round(14-j*.35))
  c.restore()
  halo(x+5,y+1,9,49);halo(x+5,floor-1,10,26)
 }
 lamp(Math.floor(W*(finale?.64:.075)))
 if(W>235)lamp(Math.floor(W*.868))
 c=ctx
 return (t:number)=>{
  c.drawImage(layer,0,0)
  for(const {x,y,light,phase,kind} of stars){
   if(Math.abs(x-moonX)<radius+3&&Math.abs(y-moonY)<radius+3)continue
   if(y>H*.365&& (x<W*.21||x>W*.79))continue
   const b=light*(.75+.25*Math.sin(t*1.4+phase))
   if(kind>.947){
    box(x-1,y,3,1,b);box(x,y-1,1,3,b);box(x,y,1,1,b+56)
   }else box(x,y,kind>.87?2:1,kind>.87?2:1,b)
  }
  for(const cloud of clouds){
   const x=(cloud.x+t*1.8)%(W+65)-55,y=cloud.y,w=cloud.width
   c.globalAlpha=.68
   box(x,y,w,2,cloud.v);box(x+4,y-2,w*.7,2,cloud.v);box(x+10,y-4,w*.32,2,cloud.v)
   c.globalAlpha=1
  }
  for(const {x,y,phase} of glints)box(x,y,1,1,55+Math.max(0,Math.sin(phase+t*2))*89)
  const position=(W*(finale?.48:.14)+Math.floor(t*5))%(W+16)-8
  const step=Math.floor(t*5)%4
  const top=floor-14+(step%2)
  box(position-2,floor,14,1,8)
  const tones:Record<string,number>={a:28,b:135,c:75,d:211}
  walker.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!==' ')box(position+x,top+y,1,1,tones[ch])}))
  for(const dx of (step%2?[4,5]:[2,7])){
   box(position+dx,floor-2,2,2,83);box(position+dx,floor-1,3,1,132)
  }
 }
}

export default function Skyline({finale=false}:{finale?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const el=ref.current!
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let draw=scene(el,finale),visible=false,timer=0,time=0
  function update(){
   window.clearInterval(timer)
   draw(time)
   if(visible&&!motion.matches&&!document.hidden)
    timer=window.setInterval(()=>{time+=.1;draw(time)},100)
  }
  const watchSize=new ResizeObserver(()=>{draw=scene(el,finale);update()})
  const watchView=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()})
  watchSize.observe(el);watchView.observe(el)
  motion.addEventListener('change',update);document.addEventListener('visibilitychange',update)
  return ()=>{watchSize.disconnect();watchView.disconnect();window.clearInterval(timer);motion.removeEventListener('change',update);document.removeEventListener('visibilitychange',update)}
 },[finale])
 return <canvas className="city" aria-hidden="true" ref={ref}/>
}
