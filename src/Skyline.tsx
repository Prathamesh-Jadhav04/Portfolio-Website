import {frameClock} from './frameClock'
import {useEffect,useRef} from 'react'

type Ink=string|CanvasGradient
function world(el:HTMLCanvasElement,day:boolean) {
 // A closed dialog has no layout until showModal runs. ResizeObserver paints it once visible.
 if(!el.clientWidth||!el.clientHeight)return (_time:number)=>{}
 const pixel=Math.max(1.65,el.clientWidth/610,el.clientHeight/435)
 const W=el.width=Math.max(1,Math.round(el.clientWidth/pixel)), H=el.height=Math.max(1,Math.round(el.clientHeight/pixel))
 const narrow=W/H<.93
 const horizon=Math.round(H*.76),ground=Math.round(H*.882)
 function make(){const l=document.createElement('canvas');l.width=W;l.height=H;return l}
 const sky=make(),blocks=make(),roof=make(),output=el.getContext('2d')!
 let c=sky.getContext('2d')!
 let seed=80347
 const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const int=(a:number,b:number)=>a+Math.floor(random()*(b-a+1))
 const choose=(night:string,light:string)=>day?light:night
 function rect(x:number,y:number,w:number,h:number,color:Ink){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function line(x:number,y:number,x1:number,y1:number,col:string){
  const size=Math.ceil(Math.max(Math.abs(x1-x),Math.abs(y1-y)))||1
  for(let n=0;n<=size;n++)rect(x+(x1-x)*n/size,y+(y1-y)*n/size,1,1,col)
 }
 function gradient(top:number,end:number,stops:[number,string][]){
  const bg=c.createLinearGradient(0,top,0,end)
  for(const [stop,color] of stops)bg.addColorStop(stop,color)
  return bg
 }
 function glow(x:number,y:number,r:number,color:string){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)
 }
 function sprite(x:number,y:number,rows:string[],map:Record<string,string>,scale=1){
  rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(map[ch])rect(x+i*scale,y+j*scale,scale,scale,map[ch])}))
 }
 const space=day?['#93d0fa','#bce1ff','#dff1ff','#ffdfbe','#ffc199']:['#06091d','#111438','#242358','#57489d','#ad73bf','#ffb59b']
 const colors:[number,string][]=space.map((s,i)=>[(day?[0,.24,.54,.7,.78]:[0,.31,.51,.647,.721,.789])[i],s])
 rect(0,0,W,H,gradient(0,H,colors))
 const moonX=Math.round(W*(narrow?.825:.824)),moonY=Math.round(H*(narrow?.19:.235))
 const r=Math.max(9,Math.round(Math.min(H*.058,W*.047)))
 glow(moonX,moonY,r*4.4,choose('#9079ff45','#fffadbcc'))
 glow(moonX,moonY,r*2.2,choose('#e2c7ff39','#fff5d3c0'))
 const intensity=(x:number,y:number)=>y<H*.126?.14:y>H*.26&&y<H*.56&&x>W*.11&&x<W*.89?.28:1
 const stars=Array.from({length:Math.round(W*H/348)},()=>({x:int(0,W),y:int(0,H*.699),f:random()*7,k:random()}))
 function sparkle(x:number,y:number,size:number,col:string){
  rect(x-size,y,2*size+1,1,col);rect(x,y-size,1,2*size+1,col)
  if(size>=3)rect(x-1,y-1,3,3,col)
 }
 if(!day)for(const s of stars){
  if(Math.hypot(s.x-moonX,s.y-moonY)<r+5)continue
  c.globalAlpha=(.18+random()*.54)*intensity(s.x,s.y)
  sparkle(s.x,s.y,s.k>.979?2:s.k>.94?1:0,s.k<.4?'#a8b3ff':'#fff9fc')
 }
 c.globalAlpha=1
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
  if(i*i+j*j>r*r)continue
  if(!day&&(i-r*.43)**2+(j+r*.29)**2<(.925*r)**2)continue
  rect(moonX+i,moonY+j,1,1,day?'#fffbe1':i<-.78*r?'#ebe4ff':'#fff8ec')
 }
 // Stepped bands of backlit cloud. Keep the centre clear for the name.
 function bank(x:number,y:number,w:number,h:number,top:string,base:string,rim:string){
  const lobes=Array.from({length:Math.ceil(w/12)},()=>({x:random()*w,r:random()*h*.66+2}))
  const fill=gradient(y-h,y,[[0,top],[1,base]])
  for(let j=0;j<w;j+=2){
   let height=1
   for(const p of lobes)height=Math.max(height,p.r-Math.pow((j-p.x)/(p.r*1.7),2)*p.r)
   height=Math.round(height*Math.sin(Math.PI*j/w))
   if(height<=0)continue
   rect(x+j,y-height,2,height,fill)
   if(height>1&&random()>.22)rect(x+j,y,2,1,rim)
  }
  for(let i=0;i<w/6;i++)rect(x+int(0,w*.88),y+int(1,Math.max(2,h*.31)),int(2,w*.14),1,base)
 }
 for(const [x,y,w,h] of [[-.08,.25,.29,.058],[.058,.235,.12,.02],[.86,.335,.25,.06],[.75,.293,.12,.018],[-.14,.43,.26,.065],[.9,.48,.25,.05]]){
  c.globalAlpha=.77
  bank(W*x,H*y,W*w,H*h,choose('#222455','#ffffff'),choose('#343064','#f5f6ff'),choose('#544484','#fff'))
 }
 c.globalAlpha=1
 for(let i=0;i<13;i++){
  const w=int(.11*W,.32*W),x=i%2?int(-w*.5,W*.18):int(W*.72,W),y=int(.55*H,.7*H)
  bank(x,y,w,int(H*.018,H*.065),choose('#433780','#fff'),choose('#6b4d99','#ffefe4'),choose('#c485be','#ffcbb2'))
 }
 c=blocks.getContext('2d')!
 const ink=choose('#07091b','#283457'),edge=choose('#292652','#505986')
 const lamps=day?['#b0d8ff','#fff1cc','#7594c3']:['#ffc995','#ffd891','#c69dff','#9da5ff','#ffa58d']
 const beacons:{x:number,y:number,f:number}[]=[]
 // The Sahyadri ridges, distant neighbourhoods and apartment blocks
 for(let j=0;j<3;j++){
  const paint=day?['#caa0b3','#958bb2','#6979a0']:['#715099','#493c80','#332e65']
  let fuzz=0
  for(let x=0;x<W;x++){
   const u=x/W
   fuzz=fuzz*.91+random()*1.5-.75
   const y=horizon+H*(.025*j-.048-Math.abs(u-.5)*.143+.016*Math.sin(u*24+j*8)+.013*Math.cos(u*50+j*4))+fuzz
   rect(x,y,1,H,paint[j])
  }
 }
 function building(x:number,y:number,w:number,layer:number){
  const hue=day?['#827fa3','#545e8a','#39446e','#262e4f']:['#433772','#252254','#161638','#0c0f29']
  const side=day?['#bfacba','#898cae','#5e6b93','#424f79']:['#725191','#473975','#332961','#1e1c43']
  const base=hue[layer],lit=side[layer],s=layer<=1?1:2
  const h=ground-y+4
  rect(x,y,w,h,base);rect(x,y,w,1,lit);rect(x+(x<W*.5?w-3:0),y+1,3,h,lit)
  if(random()>.28)rect(x+2,y-2,w*.55,2,base)
  if(layer>0&&random()>.35){
   let ax=x+int(2,w-2),ay=y-int(5,layer*6+4)
   rect(ax,ay,1,y-ay,base)
   if(random()>.52){line(ax-2,ay+2,ax+2,ay+2,base);line(ax-1,ay+4,ax+1,ay+4,base)}
   else beacons.push({x:ax,y:ay,f:random()*6})
  }
  for(let j=y+3;j<ground;j+=s+2){
   for(let i=x+2;i<x+w-2;i+=s+2){
    const bright=random()
    if(bright<.32)continue
    const color=bright>.78?lamps[int(0,4)]:lit
    c.globalAlpha=bright>.78?(.48+.5*random()):.68
    rect(i,j,s,layer===3?3:s,color)
    c.globalAlpha=1
    if(bright>.967&&!day)glow(i,j,4,'#ff997736')
   }
  }
 }
 for(let l=0;l<3;l++){
  for(let x=-3;x<W;){
   const w=int(5+3*l,9+l*7)
   let y=horizon+H*(l*.042-.015-Math.abs(x/W-.5)*.12)-int(0,.046*H)
   building(x,Math.floor(y),w,l);x+=w+int(0,2)
  }
 }
 for(const [u,y,w] of [[-.03,.58,.08],[.063,.66,.042],[.132,.713,.055],[.244,.79,.06],[.35,.74,.043],[.61,.754,.067],[.81,.665,.05],[.87,.606,.061],[.938,.69,.08]]){
  building(Math.round(u*W),Math.round(y*H),Math.round(w*W),3)
 }
 // A lit commuter train passes on the elevated track.
 const track=ground-Math.round(H*.039)
 rect(0,track,W,4,ink);rect(0,track,W,1,edge)
 for(let x=3;x<W;x+=30){rect(x,track+2,4,ground-track,ink);line(x,track+8,x+7,track+1,ink)}
 c=roof.getContext('2d')!
 // Rooftop railings, utility poles, suspended cables and plants
 const deck=choose('#050714','#192440')
 function pole(x:number,y:number){
  rect(x,y,3,ground-y,ink);rect(x+2,y,1,ground-y,edge)
  for(const off of [3,9]){
   rect(x-7,y+off,17,2,ink)
   for(const dx of [-6,-3,5,8])rect(x+dx,y+off-2,1,3,ink)
  }
  rect(x-2,y+15,4,7,ink);line(x+2,y+24,x+8,y+10,ink)
 }
 function wire(x:number,y:number,x2:number,y2:number,dip:number){
  let old=y
  for(let j=x;j<=x2;j++){
   const u=(j-x)/(x2-x),v=y+(y2-y)*u+4*dip*u*(1-u)
   line(j,old,j,v,ink);old=v
  }
 }
 let px=Math.round(.945*W),py=Math.round(.467*H),px2=Math.round(.76*W),py2=Math.round(.73*H)
 if(narrow){py=Math.round(.656*H);px=Math.round(.949*W)}
 pole(px,py);pole(px2,py2)
 for(const n of [0,1,2]){
  wire(px-5,py+3+n*4,W+1,py-14+n*6,3+n)
  wire(px2,py2+3+n*3,px-5,py+3+n*4,Math.floor((py2-py)*.29)+n*2)
  wire(px2-44,ground+n*3,px2,py2+3+n*3,5+n*2)
 }
 const mast=Math.round(W*.045),mTop=Math.round(H*(narrow?.62:.47))
 rect(mast,mTop,2,ground-mTop,ink)
 for(let j=0;j<4;j++)line(mast-4+j,mTop+3+j*4,mast+6-j,mTop+3+j*4,ink)
 wire(-3,mTop-7,mast,mTop+18,7);wire(mast,mTop+18,Math.round(W*.156),ground,Math.round(H*.07))
 rect(0,ground,W,H-ground,deck);rect(0,ground,W,2,edge);rect(0,ground+4,W,1,ink)
 for(let i=0;i<W;i+=int(8,18))rect(i,ground,int(3,9),1,choose('#514580','#8d86a8'))
 for(const [a,b] of [[0,.131],[.312,.55],[.685,1]]){
  const y=ground-14
  rect(a*W,y,(b-a)*W,2,ink);rect(a*W,y+7,(b-a)*W,1,ink)
  for(let i=a*W;i<=b*W;i+=12)rect(i,y,1,14,ink)
  rect(b*W,y,1,14,ink)
 }
 for(const side of [0,1])for(let j=0;j<250;j++){
  const u=random()*.125,x=Math.round(Math.abs(side-u)*W),depth=(.13-u)/.13
  const y=ground-int(0,H*.077*depth)
  line(x,ground,x+int(-3,3),y,deck)
  rect(x-1,y,3,3,random()>.79?edge:deck)
 }
 // A traveller with a windswept scarf and a cat on a low parapet.
 const bx=Math.round(W*.205),by=ground-5
 rect(bx-18,by,42,6,deck);rect(bx-19,by,44,1,edge)
 const hero=[
 '     ll l       ',
 '   llbbblbl     ',
 '  lbbbbbbaal    ',
 ' labbbbaabbaal  ',
 ' labbaaaaaaal   ',
 ' lbaaaaaaaaabl  ',
 '  baaaaabbbfs   ',
 '  laaaabaffff   ',
 '   aaaaaffff    ',
 '    abbbfsf     ',
 '   pppppppp     ',
 '  dbbbbbbbbl    ',
 ' ldbbbbbbbbbl   ',
 ' lbbdddddbbbbl  ',
 ' labdaaaadbaal  ',
 ' laadaaaadbaas  ',
 ' laadddddabaaf  ',
 ' laadaaaadbaaa  ',
 '  aadddddabaa   ',
 '   abbbbbbaa    ',
 '   caaaaaaac    ',
 '   caaa aaal    ',
 '   caaa aaal    ',
 '   caaa aaal    ',
 '   aaaa aaaaa   ',
 '  lllll llllll  ']
 const character={a:'#090b20',b:'#24203e',c:'#383761',d:'#64589c',l:'#b69cf1',p:'#eb856d',f:'#ffd2a2',s:'#bc7568'}
 const cat=['l     l ','laa aab ','laaaaab ','laayaya ',' aaaaa  ','  abaa  ',' laaaba ',' laaaaba','laaaaaaa','laaaaaaa']
 sprite(bx-8,by-26,hero,character)
 sprite(bx+10,by-10,cat,{l:'#a59ad1',a:'#0a0b22',b:'#373455',y:'#ffc579'})
 const twinkles=day?[]:stars.filter(s=>s.k>=.899&&Math.hypot(s.x-moonX,s.y-moonY)>=r+5)
  .map(s=>({...s,alpha:intensity(s.x,s.y)}))
 const lamp=output.createRadialGradient(0,0,0,0,0,7)
 lamp.addColorStop(0,'#ffdd9766')
 lamp.addColorStop(1,'#ffdd9700')
 c=output
 return (t:number)=>{
  c.drawImage(sky,0,0)
  if(!day){
   twinkles.forEach(s=>{
    c.globalAlpha=s.alpha*(.5+.5*Math.sin(t*1.9+s.f))**3
    sparkle(s.x,s.y,s.k>.98?2:0,'#fffde9')
   })
   c.globalAlpha=1
   const tick=(t+1.1)%8
   if(tick<1.6){
    const x=W*.33-tick*W*.19,y=H*(.113+tick*.095)
    for(let i=0;i<26;i++){
     c.globalAlpha=Math.sin(Math.PI*tick/1.6)*(1-i/26)
     rect(x+i,y-i*.5*H/W,1,1,'#d0beff')
    }
    c.globalAlpha=1
   }
  }
  c.drawImage(blocks,0,0)
  for(const b of beacons){
   c.globalAlpha=.24+.76*Math.pow(.5+.5*Math.cos(t*2+b.f),4)
   rect(b.x,b.y,1,1,'#ff858e')
  }
  c.globalAlpha=1
  const head=Math.round(((t+(narrow?12:8))%32/24)*(W+210))-192
  for(let j=0;j<4;j++){
   const x=head+33*j
   rect(x,track-8,32,8,edge);rect(x,track-8,32,1,'#8e86bd')
   rect(x,track-2,32,1,'#bb627f')
   for(let n=0;n<7;n++)rect(x+2+n*4,track-6,3,2,n%3?'#ffcd95':'#f1a684')
  }
  if(!day){
   c.save()
   c.translate(head+132,track-3)
   rect(-7,-7,14,14,lamp)
   c.restore()
  }
  c.drawImage(roof,0,0)
  for(let i=0;i<14;i++)rect(bx-5-i,by-16+Math.sin(t*3-i*.42)*i*.12,1,2,i>10?'#c36173':'#ef836b')
  const tail=bx+17
  line(tail,by-1,tail+4,by-2,character.a);line(tail+4,by-2,tail+5+Math.sin(t*2)*2,by-5,character.a)
 }
}

export default function Skyline({day,paused}:{day:boolean;paused:boolean}){
 const ref=useRef<HTMLCanvasElement>(null),elapsed=useRef(0)
 const sync=useRef<()=>void>(()=>{})
 const pausedRef=useRef(paused)
 useEffect(()=>{
  pausedRef.current=paused
  sync.current()
 },[paused])
 useEffect(()=>{
  const el=ref.current!
  let draw:ReturnType<typeof world>|undefined
  let w=0,h=0,visible=false
  const play=frameClock(seconds=>{
   elapsed.current+=seconds
   draw?.(elapsed.current)
  })
  function update(){
   if(!visible||document.hidden){play(false);return}
   const width=el.clientWidth,height=el.clientHeight
   if(!width||!height){play(false);return}
   if(!draw||w!==width||h!==height){
    w=width;h=height
    draw=world(el,day)
    draw(elapsed.current)
   }
   play(!pausedRef.current)
  }
  sync.current=update
  const resize=new ResizeObserver(update)
  const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()})
  resize.observe(el)
  watch.observe(el)
  document.addEventListener('visibilitychange',update)
  return ()=>{
   resize.disconnect()
   watch.disconnect()
   play(false)
   sync.current=()=>{}
   document.removeEventListener('visibilitychange',update)
  }
 },[day])
 return <canvas className="city" ref={ref} aria-hidden="true"/>
}
