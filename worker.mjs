// This small Worker is built with the static bundle and the contact handler.
export default {
 async fetch(request,env,ctx) {
  const url=new URL(request.url)
  const path=url.pathname==='/'?'/index.html':url.pathname==='/recruiter/'?'/recruiter':url.pathname
  if(path==='/api/health'){
   if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
   return new Response(request.method==='HEAD'?null:JSON.stringify({ok:true,version:releaseVersion}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex'}})
  }
  if(path==='/api/projects')return projectAPI(request,publicRows)
  if(path==='/api/settings'&&request.method==='GET'){
   try{return Response.json(await portfolioSettings(env.DB),{headers:{'Cache-Control':'no-store'}})}
   catch{return new Response(null,{status:503})}
  }
  if(['/api/admin','/api/admin/update','/api/admin/recent'].includes(path))return dashboard(request,env,url)
  if(path==='/api/view'){
   const page=url.searchParams.get('page'),id=url.searchParams.get('id')
   if(request.method!=='POST'||(request.headers.get('Origin')!==url.origin&&request.headers.get('Sec-Fetch-Site')!=='same-origin')||(!['home','recruiter'].includes(page)&&!(page==='project'&&publicRows.some(p=>p.id===id))))return new Response(null,{status:400})
   if(request.headers.get('DNT')!=='1'&&request.headers.get('Sec-GPC')!=='1')await track(env.DB,request,page,id)
   return new Response(null,{status:204})
  }
  if(path==='/admin'||path==='/admin/'||path==='/admin.html'){
   const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}
   return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(assets['/admin.html'][1]),c=>c.charCodeAt(0)),{headers,status:['GET','HEAD'].includes(request.method)?200:405})
  }
  if(path==='/api/contact')return contact(request,env.DB,env,ctx)
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  const missing=!Object.hasOwn(assets,path)||path==='/404.html'
  if(missing&&(path.startsWith('/api/')||path.startsWith('/assets/')||/\.[^/]+$/.test(path)&&!path.endsWith('.html'))){
   return new Response(request.method==='HEAD'?null:'Page not found',{status:404})
  }
  const [type,data,etag]=assets[missing?'/404.html':path]
  const headers={'Content-Type':type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':path.startsWith('/assets/')?'private, max-age=31536000, immutable':'private, no-cache'}
  headers['Permissions-Policy']=path==='/index.html'?'camera=(), microphone=(self), geolocation=()':'camera=(), microphone=(), geolocation=()'
  if(etag){
   headers.ETag=etag
   const validators=request.headers.get('If-None-Match')?.split(',').map(v=>v.trim().replace(/^W\//,''))
   if(validators?.includes('*')||validators?.includes(etag.slice(2)))return new Response(null,{status:304,headers})
  }
  if(missing)headers['X-Robots-Tag']='noindex'
  if(type.startsWith('text/html')){
   headers['Content-Security-Policy']="base-uri 'self'; object-src 'none'; form-action 'self' mailto:"
  }
  if(type==='application/pdf')headers['Content-Disposition']='attachment; filename="Prathamesh-Jadhav-Resume.pdf"'
  if(type==='application/pdf'&&request.method==='GET'&&request.headers.get('DNT')!=='1'&&request.headers.get('Sec-GPC')!=='1')ctx?.waitUntil?.(countEvent(env.DB,'resume'))
  const body=request.method==='HEAD'?null:Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  const project=url.searchParams.get('project')
  if(body&&path==='/index.html'&&project&&Object.hasOwn(projectMeta,project)){
   const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
   const [title,summary]=projectMeta[project].map(escape)
   const meta=new TextDecoder().decode(body)
    .replace(/<meta property="og:url" content="([^"]+)"/,(_,base)=>'<meta property="og:url" content="'+base+'?project='+encodeURIComponent(project)+'"')
    .replace(/<title>.*?<\/title>/,()=>'<title>'+title+' | Prathamesh Jadhav</title>')
    .replace(/<meta property="og:title"[^>]*>/,()=>'<meta property="og:title" content="'+title+' | Prathamesh Jadhav"/>')
    .replace(/<meta property="og:description"[^>]*>/,()=>'<meta property="og:description" content="'+summary+'"/>')
    .replace(/<meta name="description"[^>]*>/,()=>'<meta name="description" content="'+summary+'"/>')
   return new Response(meta,{headers})
  }
  return new Response(body,{headers,status:missing?404:200})
 }
}
