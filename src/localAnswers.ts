import {projects} from './projects'
import {email,linkedin,resume} from './links'
import {tr,type Lang} from './Coach'
import {roleMatch} from './roleMatch'
type Reply={text:string;links:[string,string][];project?:string;facts?:string}
export function localized(q:string,lang:Lang,previous?:string):Reply|null{
 const t=tr.bind(null,lang)
 const tech=q.replace(/जावा\s*स्क्रिप्ट/g,'JavaScript').replace(/जावा/g,'Java').replace(/पायथन/g,'Python').replace(/रिएक्ट|रिअॅक्ट/g,'React').replace(/एसक्यूएल/g,'SQL')
 const named=projects.find(p=>q.includes(p.name.toLowerCase()))
 const prior=projects.find(p=>p.id===previous)
 const target=named??(/^(its |iska |याचे |इसका |त्याचे )?(stack|tech stack|technologies|तंत्रज्ञान|तकनीक|स्टैक|टेक स्टैक|तंत्रज्ञाने|demo|डेमो|more|अधिक|और|details|माहिती)$/.test(q)?prior:undefined)
 if(lang!=='en'){
  if(/संपर्क|ईमेल|contact|email|sampark/.test(q))return {text:email,links:[[t('Email','ईमेल','ईमेल'),'mailto:'+email],['LinkedIn',linkedin]]}
  if(/रिज्यूमे|रेझ्युमे|रिज़्यूमे|सीवी|resume|résumé|cv/.test(q))return {text:t('Résumé','प्रथमेश का रिज़्यूमे','प्रथमेशचा रेझ्युमे'),links:[['PDF',resume]]}
  if(/शिक्ष|पढ़ाई|कॉलेज|education|college|padhai/.test(q))return {text:t('','प्रथमेश MET Nashik में C-DAC का PGCP-AC कर रहे हैं।','प्रथमेश MET Nashik येथे C-DAC चा PGCP-AC अभ्यासक्रम करत आहे.'),links:[[t('','परिचय','परिचय'),'#about']]}
  if(/skills|कौशल|कौशल्य|तंत्रज्ञान|तकनीक/.test(q)&&!target)return {text:t('','प्रमुख कौशल','मुख्य कौशल्ये')+' · Java, Spring Boot, C#, ASP.NET Core, SQL, JavaScript',links:[[t('','कौशल देखें','कौशल्ये पाहा'),'#skills']]}
  if(target){
   const links:Reply['links']=[[t('','प्रोजेक्ट खोलें','प्रकल्प उघडा'),'/?project='+target.id+'#projects']]
   if(target.repo)links.push(['GitHub',target.repo])
   if(target.demo)links.push([t('','डेमो','डेमो'),target.demo])
   return {text:target.name+' · '+(target.stage==='Planning'?t('','योजना में','नियोजन सुरू'):target.stage)+' · '+t('','तकनीकें','तंत्रज्ञान')+' — '+target.tags.join(', '),project:target.id,links}
  }
 }
 if(named||target)return null
 const {skills,picks,missing}=roleMatch(tech)
 if(skills.length&&(lang!=='en'||skills.length>1||/recommend|suggest|दिखाओ|दाखव/.test(q))){
  return {text:(picks.length?t('Relevant projects','संबंधित प्रोजेक्ट','संबंधित प्रकल्प')+' — '+picks.map(({p,tags})=>p.name+' ('+tags.join(', ')+')').join(' · '):'')+(missing.length?' '+t('No project tag for','इनका टैग नहीं मिला','यांचा टॅग सापडला नाही')+' — '+missing.join(', '):''),links:picks.map(({p})=>[p.name,'/?project='+p.id+'#projects']),project:picks.length===1?picks[0].p.id:undefined}
 }
 if(lang==='en')return null
 if(/प्रोजेक्ट|प्रकल्प|projects|काम/.test(q))return {text:t('','इनमें से किसी प्रोजेक्ट का नाम पूछें।','यापैकी एखाद्या प्रकल्पाचे नाव विचारा.'),links:projects.filter(p=>['reader','causal','nuro','spends'].includes(p.id)).map(p=>[p.name,'/?project='+p.id+'#projects'])}
 return {text:t('','प्रोजेक्ट का अंग्रेज़ी नाम, कौशल, शिक्षा या संपर्क पूछें।','प्रकल्पाचे इंग्रजी नाव, कौशल्ये, शिक्षण किंवा संपर्क विचारा.'),links:[]}
}
