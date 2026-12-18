import {IconSwap} from './IconSwap'
import {confirmAction} from './feedback'
import {usePublishing} from './publishing'
import {useEffect,useRef,useState,type FormEvent} from 'react'
import {CheckCircle2,Github,Mail,Linkedin,Share2,Copy,Check,LoaderCircle} from 'lucide-react'
import {email,linkedin,external,github} from './links'
export function MessageForm({online}:{online:boolean}){
 const [state,setState]=useState<'ready'|'sending'|'sent'|'error'|'limited'|'timeout'>('ready')
 const [count,setCount]=useState(0)
 const pending=useRef<AbortController|null>(null)
 const busy=state==='sending'
 useEffect(()=>()=>pending.current?.abort(),[])
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget
  if(!online||!form.reportValidity()||pending.current)return
  const controller=new AbortController()
  pending.current=controller
  const timer=window.setTimeout(()=>controller.abort(),15000)
  setState('sending')
  try{
   const response=await fetch('/api/contact',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
   if(response.status===429){setState('limited');return}
   if(!response.ok||!(await response.json()).ok)throw Error()
   setState('sent');form.reset();setCount(0)
  }catch{setState(controller.signal.aborted?'timeout':'error')}
  finally{clearTimeout(timer);pending.current=null}
 }
 return state==='sent'?<div className="success" role="status"><Check size={28}/><h3 className="mt-3">Message received</h3><p>Thank you for getting in touch.</p><button className="btn primary mt-5" onClick={()=>setState('ready')}>Write another message</button></div>:
   <form aria-busy={state==='sending'} onSubmit={submit} className="grid gap-5">
   <div className="grid sm:grid-cols-2 gap-5">
    <label>Name<input readOnly={busy} name="name" autoComplete="name" required pattern=".*\S.*" maxLength={90} placeholder="Your name…"/></label>
    <label>Email<input readOnly={busy} name="email" autoComplete="email" type="email" pattern=".+@.+[.].+" title="Include a complete email address such as you@example.com" spellCheck={false} required maxLength={254} placeholder="you@example.com"/></label>
   </div>
   <label>Message<span className="messageCount">{count} / 2400</span><textarea readOnly={busy} onChange={e=>setCount(e.target.value.length)} name="message" rows={5} required maxLength={2400} placeholder="Tell me about the role or project…" onInput={e=>e.currentTarget.setCustomValidity(e.currentTarget.value.trim()?'':'Enter a message.')}/></label>
   <input hidden name="website" autoComplete="off" tabIndex={-1}/>
   <button className="btn primary justify-self-start" disabled={!online||state==='sending'}><IconSwap active={state==='sending'}><Mail/><LoaderCircle className={state==='sending'?'spin':''}/></IconSwap>{state==='sending'?'Sending…':'Send message'}</button>
   {state==='timeout'&&<p role="alert">Delivery couldn’t be confirmed. Your text is still here. You can also <a href={'mailto:'+email}>email me directly</a>.</p>}
   {!online&&<p role="status">You’re offline. Keep this page open and send your message when you reconnect.</p>}
   {online&&state==='error'&&<p role="alert">Your message couldn’t be sent. Try again or <a href={'mailto:'+email}>email me directly</a>.</p>}
   {state==='limited'&&<p role="alert">Too many messages. Please try again in a few minutes.</p>}
   </form>
}

export default function Contact({online}:{online:boolean}){
 const hiring=usePublishing().open
 const [copied,setCopied]=useState('')
 const [emailStatus,setEmailStatus]=useState('')
 const resetCopy=useRef(0)
 useEffect(()=>()=>clearTimeout(resetCopy.current),[])
 async function copyEmail(button:HTMLButtonElement){
  try{await navigator.clipboard.writeText(email);setEmailStatus('Email copied');confirmAction(button)}
  catch{setEmailStatus('Select the address to copy it')}
  clearTimeout(resetCopy.current)
  resetCopy.current=window.setTimeout(()=>setEmailStatus(''),3500)
 }
 async function share(){
  const url=location.origin+'/'
  try{
   if(navigator.share){await navigator.share({title:document.title,url});return}
   await navigator.clipboard.writeText(url);setCopied('Link copied');setTimeout(()=>setCopied(''),3000)
  }catch(e){if((e as Error).name!=='AbortError')setCopied(url)}
 }

 return <section id="contact" className="wrap contact"><div className="contactPanel">
  <div className="split">
   <div className="contactLead"><span className="available"><CheckCircle2/>{hiring?'Open to opportunities':'Currently unavailable for new roles'}</span>
    <h2>Let’s talk<span>.</span></h2>
    <p>{hiring?'I’m looking for Java backend and full-stack roles. Have a project or a position in mind? I’d love to hear from you.':'Have a question about one of my projects? Send me a message.'}</p>
    <div className="addressLine">
     <a className="directEmail" href={'mailto:'+email}><Mail/><span>{email.split("@")[0]}<wbr/>@{email.split("@")[1]}</span></a>
     <button className="icon" aria-label="Copy email address" title="Copy email address" onClick={e=>copyEmail(e.currentTarget)}><IconSwap active={emailStatus==='Email copied'}><Copy/><Check/></IconSwap></button>
    </div><small className="contactStatus" role="status">{emailStatus}</small>
    <div className="links">
     <a href={linkedin} {...external}><Linkedin/>LinkedIn</a>
     <a href={github} {...external}><Github/>GitHub</a>
     <button aria-live="polite" type="button" onClick={share}>{copied?<Copy/>:<Share2/>}{copied||'Share portfolio'}</button>
    </div>
   </div>
  <div className="contactForm"><MessageForm online={online}/></div>
  </div></div>
 </section>
}

