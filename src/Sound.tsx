import {useState,useEffect,useRef} from 'react'
import {Volume2,VolumeX} from 'lucide-react'
export default function Sound(){
 const [playing,setPlaying]=useState(false)
 const stop=useRef(()=>{})
 useEffect(()=>()=>stop.current(),[])
 function toggle(){
  if(playing){stop.current();setPlaying(false);return}
  const ctx=new AudioContext();void ctx.resume()
  const output=ctx.createGain()
  output.gain.value=.05;output.connect(ctx.destination)
  let bar=0
  function chord(){
   const notes=[[48,55,62,64],[45,52,59,60],[41,48,55,57],[43,50,57,62]][bar++%4]
   notes.forEach((n,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.02+i*.19
    o.type=i===3?'triangle':'sine'
    o.frequency.value=440*2**((n-69)/12)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i===3?.22:.46,t+.42)
    g.gain.exponentialRampToValueAtTime(.001,t+5.8)
    o.connect(g);g.connect(output);o.start(t);o.stop(t+6)
   })
  }
  chord();const loop=window.setInterval(chord,3800)
  stop.current=()=>{clearInterval(loop);output.gain.setTargetAtTime(0,ctx.currentTime,.045);window.setTimeout(()=>ctx.close(),250)}
  setPlaying(true)
 }
 return <button className="sound" aria-label={playing?'Turn off sound':'Turn on sound'} aria-pressed={playing} onClick={toggle}>{playing?<Volume2/>:<VolumeX/>}Sound {playing?'on':'off'}</button>
}

