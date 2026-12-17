// This small Worker is built with the static bundle and the contact handler.
export default {
 async fetch(request,env) {
  const url=new URL(request.url)
  const path=url.pathname==='/'?'/index.html':url.pathname==='/recruiter/'?'/recruiter':url.pathname
  if(path==='/api/contact')return contact(request,env.DB)
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  if(!Object.hasOwn(assets,path))return new Response('Page not found',{status:404})
  const [type,data]=assets[path]
  const headers={'Content-Type':type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':path.startsWith('/assets/')?'private, max-age=31536000, immutable':'private, no-cache'}
  if(type==='application/pdf')headers['Content-Disposition']='attachment; filename="Prathamesh-Jadhav-Resume.pdf"'
  const body=request.method==='HEAD'?null:Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  return new Response(body,{headers})
 }
}
