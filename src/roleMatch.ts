import {projects} from './projects'

// Match explicit technologies, keeping Java distinct from JavaScript and SQL from NoSQL.
const labels=[
 ['Java','java(?![ -]script)','jdk'],['Spring Boot','spring[ -]?boot'],['SQL','sql'],['React','react(?:\\.?js)?'],
 ['JavaScript','java[ -]?script','(?<![.])js'],['TypeScript','typescript','ts'],['Python','python'],['Flask','flask'],
 ['Next.js','next\\.?js'],['Node.js','node\\.?js','node js'],['Express','express(?:\\.?js)?'],
 ['C#','c#','c sharp'],['C++','c\\+\\+'],['.NET','\\.net','dotnet','dot net','asp\\.?net'],
 ['ASP.NET Core','asp\\.?net core'],['EF Core','ef core','entity framework core'],['REST','rest(?:ful)?'],
 ['HTML','html5?'],['CSS','css3?'],['Tailwind CSS','tailwind(?: css)?'],['Redux','redux'],
 ['MongoDB','mongo(?:db)?'],['PostgreSQL','postgres(?:ql)?'],['MySQL','mysql'],['SQL Server','sql server'],
 ['Selenium','selenium'],['TestNG','testng'],['OpenTelemetry','opentelemetry','otel'],['FastAPI','fastapi'],
 ['TensorFlow','tensorflow'],['Supabase','supabase'],['Docker','docker'],['Kubernetes','kubernetes','k8s'],
 ['AWS','aws','amazon web services'],['Azure','azure'],['Kafka','kafka'],['Redis','redis'],['Angular','angular'],
 ['Vue','vue(?:\\.?js)?'],['Go','golang','go language'],['Rust','rust'],['GraphQL','graphql'],
 ['Git','git'],['Linux','linux'],['Jenkins','jenkins'],['Hibernate','hibernate'],['JUnit','junit'],['Django','django']
]
const patterns=labels.map(([name,...aliases])=>({name,re:new RegExp('(?:^|[^a-z0-9_])(?:'+aliases.join('|')+')(?![a-z0-9_])','i')}))
export function extractSkills(text:string){
 text=text.replace(/\b(node|react|next|express) js\b/gi,'$1.js')
 const found=patterns.filter(t=>t.re.test(text)).map(t=>t.name)
 return found.filter(t=>!(t==='.NET'&&found.includes('ASP.NET Core'))&&!(t==='SQL'&&found.includes('SQL Server')&&!/\bsql\b(?! server)/i.test(text)))
}
const index=projects.filter(p=>p.stage!=='Planning').map(p=>({p,tags:new Set(p.tags.flatMap(extractSkills).concat(p.tags.some(t=>t.includes('ASP.NET'))?['.NET']:[]))}))
export function roleMatch(text:string){
 const skills=extractSkills(text.slice(0,6000))
 const hits=index.map(({p,tags})=>({p,tags:skills.filter(t=>tags.has(t))})).filter(r=>r.tags.length)
  .sort((a,b)=>b.tags.length-a.tags.length||Number(!!b.p.repo)-Number(!!a.p.repo))
 const missing=skills.filter(t=>!hits.some(r=>r.tags.includes(t)))
 const remaining=new Set(skills)
 const picks:typeof hits=[]
 while(picks.length<3&&hits.length){
  const score=(r:typeof hits[number])=>r.tags.filter(t=>remaining.has(t)).length
  hits.sort((a,b)=>score(b)-score(a))
  const item=hits.shift()!
  picks.push(item)
  item.tags.forEach(t=>remaining.delete(t))
 }
 return {skills,missing,picks}
}
