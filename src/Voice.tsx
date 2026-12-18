import {useEffect,useRef,useState} from 'react'
import {Mic,Volume2,Square} from 'lucide-react'
import {tr,type Lang} from './Coach'
type Recognition={
 lang:string;start:()=>void;abort:()=>void
 onresult:(e:{results:{transcript:string}[][]})=>void
 onerror:()=>void;onend:()=>void
}
type Constructor=new()=>Recognition
export function Voice({lang,reply,fill}:{lang:Lang;reply?:string;fill:(s:string)=>void}){
 const t=tr.bind(null,lang),locale={en:'en-IN',hi:'hi-IN',mr:'mr-IN'}[lang]
 const api=window as Window&{SpeechRecognition?:Constructor;webkitSpeechRecognition?:Constructor}
 const Engine=api.SpeechRecognition??api.webkitSpeechRecognition
 const active=useRef<Recognition|null>(null)
 const audio=useRef<SpeechSynthesisUtterance|null>(null)
 const [state,set]=useState('idle')
 const fail=t('Voice unavailable. Use text.','आवाज़ उपलब्ध नहीं है। लिखें।','आवाज उपलब्ध नाही. टाइप करा.')
 function stop(){
  const mic=active.current;active.current=null;mic?.abort()
  if(audio.current){audio.current=null;window.speechSynthesis.cancel()}
  set('idle')
 }
 useEffect(()=>{set('idle');return stop},[reply,lang])
 function start(){
  if(!Engine)return
  stop()
  try{
   const mic=new Engine()
   active.current=mic
   mic.lang=locale
   mic.onresult=e=>{if(active.current===mic)fill(e.results[0][0].transcript.slice(0,180))}
   mic.onerror=()=>{if(active.current===mic){active.current=null;set('error')}}
   mic.onend=()=>{if(active.current===mic){active.current=null;set('idle')}}
   set('listening');mic.start()
  }catch{active.current=null;set('error')}
 }
 function speak(){
  stop()
  try{
   const utterance=new SpeechSynthesisUtterance(reply)
   audio.current=utterance;utterance.lang=locale
   utterance.onend=()=>{if(audio.current===utterance){audio.current=null;set('idle')}}
   utterance.onerror=()=>{if(audio.current===utterance){audio.current=null;set('error')}}
   set('speaking');speechSynthesis.speak(utterance)
  }catch{audio.current=null;set('error')}
 }
 const busy=state==='listening'||state==='speaking'
 return <div className="voiceBar">
 {busy?<button onClick={stop}><Square/>{state==='listening'?t('Stop listening','सुनना बंद करें','ऐकणे थांबवा'):t('Stop audio','रोकें','थांबवा')}</button>:<>
 {Engine&&<button onClick={()=>set(state==='confirm'?'idle':'confirm')}><Mic/>{t('Voice input','बोलें','बोला')}</button>}
 {reply&&'speechSynthesis' in window&&<button onClick={speak}><Volume2/>{t('Listen','सुनें','ऐका')}</button>}</>}
 {state==='confirm'&&<><small>{t('Your browser may send audio to its speech service. Review the text before asking.','ब्राउज़र आवाज़ को अपनी सेवा पर भेज सकता है। सवाल भेजने से पहले जाँचें।','ब्राउझर आवाज त्याच्या सेवेकडे पाठवू शकतो. प्रश्न पाठवण्याआधी तपासा.')}</small><button onClick={start}>{t('Start microphone','माइक चालू करें','माइक सुरू करा')}</button></>}
 {state==='error'&&<small role="status">{fail}</small>}
 </div>
}
