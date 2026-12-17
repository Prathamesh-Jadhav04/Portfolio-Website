// This small Worker is built with the static bundle and the contact handler.
export default {
 async fetch(request,env,ctx) {
  const url=new URL(request.url)
  const path=url.pathname==='/'?'/index.html':url.pathname==='/recruiter/'?'/recruiter':url.pathname
  if(path==='/api/contact')return contact(request,env.DB,env,ctx)
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  const missing=!Object.hasOwn(assets,path)||path==='/404.html'
  if(missing&&(path.startsWith('/api/')||path.startsWith('/assets/')||/\.[^/]+$/.test(path)&&!path.endsWith('.html'))){
   return new Response(request.method==='HEAD'?null:'Page not found',{status:404})
  }
  const [type,data]=assets[missing?'/404.html':path]
  const headers={'Content-Type':type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':path.startsWith('/assets/')?'private, max-age=31536000, immutable':'private, no-cache'}
  if(type==='application/pdf')headers['Content-Disposition']='attachment; filename="Prathamesh-Jadhav-Resume.pdf"'
  const body=request.method==='HEAD'?null:Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  return new Response(body,{headers,status:missing?404:200})
 }
}
