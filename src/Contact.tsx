import {useState,type FormEvent} from 'react'
import {Github,Mail,Linkedin,Share2,Copy,Check,LoaderCircle} from 'lucide-react'
import {email,linkedin,external,github} from './links'
export function MessageForm({online}:{online:boolean}){
 const [state,setState]=useState<'ready'|'sending'|'sent'|'error'|'limited'>('ready')
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget
  if(!online||!form.reportValidity()||state==='sending')return
  setState('sending')
  try{
   const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
   if(response.status===429){setState('limited');return}
   if(!response.ok||!(await response.json()).ok)throw Error()
   setState('sent');form.reset()
  }catch{setState('error')}
 }
 return state==='sent'?<div className="success" role="status"><Check size={28}/><h3 className="mt-3">Message received</h3><p>Thank you for getting in touch.</p><button className="btn primary mt-5" onClick={()=>setState('ready')}>Write another message</button></div>:
   <form onSubmit={submit} className="grid gap-5">
   <div className="grid sm:grid-cols-2 gap-5">
    <label>Name<input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={90} placeholder="Your name…"/></label>
    <label>Email<input name="email" autoComplete="email" type="email" pattern=".+@.+[.].+" title="Include a complete email address such as you@example.com" spellCheck={false} required maxLength={254} placeholder="you@example.com"/></label>
   </div>
   <label>Message<textarea name="message" rows={5} required maxLength={2400} placeholder="Tell me about the role or project…" onInput={e=>e.currentTarget.setCustomValidity(e.currentTarget.value.trim()?'':'Enter a message.')}/></label>
   <input hidden name="website" autoComplete="off" tabIndex={-1}/>
   <button className="btn primary justify-self-start" disabled={!online||state==='sending'}>{state==='sending'?<LoaderCircle className="spin"/>:<Mail/>}{state==='sending'?'Sending…':'Send message'}</button>
   {!online&&<p role="status">You’re offline. Keep this page open and send your message when you reconnect.</p>}
   {online&&state==='error'&&<p role="alert">Message could not be sent. Check your details and try again.</p>}
   {state==='limited'&&<p role="alert">Too many messages. Please try again in a few minutes.</p>}
   </form>
}

export default function Contact({online}:{online:boolean}){
 const [copied,setCopied]=useState('')
 async function share(){
  const url=location.origin+'/'
  try{
   if(navigator.share){await navigator.share({title:document.title,url});return}
   await navigator.clipboard.writeText(url);setCopied('Link copied');setTimeout(()=>setCopied(''),3000)
  }catch(e){if((e as Error).name!=='AbortError')setCopied(url)}
 }

 return <section id="contact" className="wrap contact"><div className="contactPanel">
  <div className="split">
   <div><h2>Let’s talk.</h2>
    <p>Hiring for a developer role or curious about a project? Send me a message and include the best email for a reply.</p>
    <div className="links">
     <a className="directEmail" href={'mailto:'+email}><Mail/><span>{email.split("@")[0]}<wbr/>@{email.split("@")[1]}</span></a>
     <a href={linkedin} {...external}><Linkedin/>LinkedIn</a>
     <a href={github} {...external}><Github/>GitHub</a>
     <button aria-live="polite" type="button" onClick={share}>{copied?<Copy/>:<Share2/>}{copied||'Share portfolio'}</button>
    </div>
   </div>
  <MessageForm online={online}/>
  </div></div>
 </section>
}

