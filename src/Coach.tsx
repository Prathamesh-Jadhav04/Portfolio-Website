import {browserModel,generate} from './localModel'
import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,ArrowRight,Check,RotateCcw} from 'lucide-react'
import {roleMatch} from './roleMatch'
import {projects} from './projects'
export type Lang='en'|'hi'|'mr'
export const tr=(lang:Lang,en:string,hi:string,mr:string)=>({en,hi,mr})[lang]
type Props={lang:Lang;close:()=>void}
const examples=[
 ['Java backend','Java, Spring Boot, SQL, Docker, AWS'],
 ['Full stack','React, TypeScript, Node.js, Express, MongoDB'],
 ['QA automation','Java, Selenium WebDriver, TestNG, Jenkins'],
 ['.NET developer','C#, ASP.NET Core, EF Core, SQL Server']
]
export function Matcher({lang,close}:Props){
 const t=tr.bind(null,lang)
 const [text,edit]=useState('')
 const [result,set]=useState<ReturnType<typeof roleMatch>|null>(null)
 const reset=()=>{set(null);edit('')}
 return <section className="coach">
 {!result?<><label htmlFor="jobText">{t('Which skills does the role need?','इस भूमिका के लिए कौन से कौशल चाहिए?','या भूमिकेसाठी कोणती कौशल्ये हवीत?')}</label>
 <textarea id="jobText" rows={5} maxLength={6000} value={text} onChange={e=>edit(e.target.value)} spellCheck={false} autoComplete="off" placeholder={t('Paste a job description or list technologies…','जॉब विवरण या तकनीकें लिखें…','नोकरीचे वर्णन किंवा तंत्रज्ञान लिहा…')}/>
 <small>{t('Checked in this browser only. Use English technology names.','जाँच इसी ब्राउज़र में होगी। तकनीकी नाम अंग्रेज़ी में लिखें।','तपासणी याच ब्राउझरमध्ये होईल. तंत्रज्ञानाची नावे इंग्रजीत लिहा.')}</small>
 <h3>{t('Try a sample','उदाहरण चुनें','उदाहरण निवडा')}</h3>
 <div className="presets">{examples.map(([label,copy])=><button key={label} aria-pressed={text===copy} onClick={()=>edit(copy)}>{label}</button>)}</div>
 <button className="btn primary" disabled={!text.trim()} onClick={()=>set(roleMatch(text))}>{t('Find projects','प्रोजेक्ट खोजें','प्रकल्प शोधा')} <ArrowRight/></button></>:
 <><div className="matchHead" role="status"><strong>{result.skills.length? (result.skills.length-result.missing.length)+' / '+result.skills.length+' '+t('skills with project evidence','कौशल प्रोजेक्ट में मिले','कौशल्ये प्रकल्पांत सापडली'):t('No recognized technologies','कोई तकनीक नहीं मिली','तंत्रज्ञान सापडले नाही')}</strong></div>
 <small>{t('Based on recognized keywords and project tags. Planned work is excluded.','पहचाने गए शब्दों और प्रोजेक्ट टैग पर आधारित। योजनाएँ शामिल नहीं हैं।','ओळखलेले शब्द आणि प्रकल्प टॅगवर आधारित. नियोजित काम वगळले आहे.')}</small>
 {result.missing.length>0&&<><h3>{t('No project tag found','इनके लिए प्रोजेक्ट टैग नहीं मिला','प्रकल्पात टॅग सापडला नाही')}</h3><p>{result.missing.join(' · ')}</p></>}
 {result.picks.length>0&&<h3>{t('Recommended projects','सुझाए गए प्रोजेक्ट','सुचवलेले प्रकल्प')}</h3>}
 {result.picks.map(({p,tags})=><a key={p.id} className="matchCard" href={'/?project='+p.id+'#projects'} onClick={close}>
 <span>{p.name} <ArrowUpRight/></span><small>{p.stage} · {tags.join(' · ')}</small></a>)}
 {result.picks.length>1&&<a href={'/?pair='+result.picks.slice(0,2).map(r=>r.p.id).join(',')+'#compare'} onClick={close}>{t('Compare top two','पहले दो की तुलना करें','पहिल्या दोन प्रकल्पांची तुलना करा')}</a>}
 <div className="presets"><button onClick={()=>set(null)}>{t('Edit description','विवरण बदलें','वर्णन बदला')}</button><button onClick={reset}>{t('Start over','फिर से शुरू करें','पुन्हा सुरू करा')}</button></div></>}
 </section>
}
const rounds=[
 ['causal',['Checkout timed out. Would you charge again?','भुगतान का जवाब नहीं आया। क्या आप फिर से पैसे लेंगे?','पेमेंटचे उत्तर आले नाही. पुन्हा पैसे घ्याल का?'],['Check the original payment. Keep an uncertain order pending and reconcile before retrying.','पहले भुगतान की स्थिति जाँचें। पुष्टि होने तक ऑर्डर लंबित रखें।','पहिल्या पेमेंटची स्थिती तपासा. खात्री होईपर्यंत ऑर्डर प्रलंबित ठेवा.']],
 ['nuro',['One search worker fails. How would you explain the results?','एक सर्च वर्कर बंद है। नतीजों के बारे में क्या बताएँगे?','एक सर्च वर्कर बंद आहे. निकालांबद्दल काय सांगाल?'],['Return the available matches, show how many workers replied and warn that a better match may be missing.','उपलब्ध नतीजे और जवाब देने वाले वर्कर की संख्या दिखाएँ। बेहतर नतीजा छूट सकता है।','उपलब्ध निकाल व प्रतिसाद दिलेल्या वर्करची संख्या दाखवा. चांगला निकाल सुटू शकतो.']],
 ['reader',['How would you resume an offline article after a font change?','फ़ॉन्ट बदलने पर ऑफलाइन लेख में पुरानी जगह कैसे खोजेंगे?','फॉन्ट बदलल्यावर ऑफलाइन लेखात जुनी जागा कशी शोधाल?'],['Cache the article separately. Store a paragraph reference locally so a different line height does not shift the reading position.','लेख अलग से कैश करें। पिक्सेल की जगह पैराग्राफ का संदर्भ सेव करें।','लेख स्वतंत्रपणे कॅश करा. पिक्सेलऐवजी परिच्छेदाचा संदर्भ जतन करा.']]
] as const
function Feedback({draft,facts}:{draft:string;facts:string}){
 const task=useRef<AbortController|null>(null)
 const [reply,set]=useState(''),[pending,busy]=useState(false)
 useEffect(()=>()=>{task.current?.abort();task.current=null},[])
 function stop(){task.current?.abort();task.current=null;busy(false)}
 async function review(){
  const model=browserModel()
  if(!model||!draft.trim()||task.current)return
  const ctrl=new AbortController()
  task.current=ctrl;busy(true);set('')
  const fallback='Feedback unavailable. Compare your answer with the sample.'
  const timer=setTimeout(()=>{if(task.current===ctrl){stop();set(fallback)}},15000)
  try{
   const result=await generate(model,draft,facts,ctrl.signal,true)
   if(task.current===ctrl)set(result||fallback)
  }catch{if(task.current===ctrl)set(fallback)}
  finally{clearTimeout(timer);if(task.current===ctrl)stop()}
 }
 return <div className="presets"><button onClick={pending?stop:review}>{pending?'Stop feedback':'On-device AI feedback'}</button>
 {reply&&<p role="status">{reply}</p>}</div>
}
export function Interview({lang,close,ai}:Props&{ai:boolean}){
 const t=tr.bind(null,lang),i={en:0,hi:1,mr:2}[lang]
 const [step,next]=useState(0),[draft,write]=useState(''),[shown,reveal]=useState(false),[review,save]=useState<number[]>([])
 function advance(revisit:boolean){
  if(revisit)save([...review,step])
  write('');reveal(false);next(step+1)
 }
 if(step===rounds.length)return <section className="coach"><h3>{t('Practice complete','अभ्यास पूरा हुआ','सराव पूर्ण झाला')}</h3>
 <p>{review.length?t('Review these projects','इन प्रोजेक्ट को दोहराएँ','या प्रकल्पांचा आढावा घ्या'):t('You marked every topic as understood.','आपने सभी विषय समझ लिए चिह्नित किए।','तुम्ही सर्व विषय समजले असे नोंदवले.')}</p>
 {review.map(n=><a key={n} href={'/?project='+rounds[n][0]+'#projects'} onClick={close}>{projects.find(p=>p.id===rounds[n][0])?.name}</a>)}
 <br/><button className="btn primary" onClick={()=>{next(0);save([])}}><RotateCcw/>{t('Practice again','फिर अभ्यास करें','पुन्हा सराव करा')}</button></section>
 const [id,question,guide]=rounds[step]
 return <section className="coach">
 <small>{step+1} / {rounds.length} · {projects.find(p=>p.id===id)?.name}</small>
 <progress value={step+1} max={rounds.length} aria-label="Interview progress"/>
 <h3 aria-live="polite">{question[i]}</h3>
 <textarea rows={3} maxLength={2000} aria-label="Practice answer" placeholder={t('Answer here or practise out loud…','यहाँ लिखें या बोलकर अभ्यास करें…','इथे लिहा किंवा बोलून सराव करा…')} value={draft} onChange={e=>write(e.target.value)}/>
 {!shown?<button className="btn primary" onClick={()=>reveal(true)}>{t('Show sample answer','उदाहरण देखें','नमुना उत्तर पहा')}</button>:<>
 <p aria-live="polite">{guide[i]}</p>
 {ai&&lang==='en'&&draft.trim()&&<Feedback key={draft} draft={draft} facts={question[0]+'\n'+guide[0]}/>}
 <small>{t('Assess your own answer','अपना उत्तर जाँचें','स्वतःचे उत्तर तपासा')}</small>
 <div className="presets"><button onClick={()=>advance(true)}>{t('Review later','बाद में दोहराएँ','पुन्हा पहा')}</button><button onClick={()=>advance(false)}><Check/>{t('Got it','समझ गया','समजले')}</button></div></>}
 </section>
}
