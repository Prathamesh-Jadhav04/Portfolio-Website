export function projectAPI(request,rows){
 const url=new URL(request.url)
 function reply(data,status=200){
  return new Response(request.method==='HEAD'?null:JSON.stringify(data),{status,headers:{
   'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Allow':'GET, HEAD'
  }})
 }
 if(!['GET','HEAD'].includes(request.method))return reply({error:'Read only'},405)
 const get=k=>(url.searchParams.get(k)||'').trim().toLowerCase()
 const id=get('id'),skill=get('skill')
 if(id.length>80||skill.length>80)return reply({error:'Filter too long'},400)
 const items=rows.filter(p=>(!id||p.id===id)&&(!skill||p.tags.some(t=>t.toLowerCase()===skill)))
  .map(({id,name,stage,tags,copy,repo,demo})=>({id,name,stage,tags,copy,repo,demo}))
 if(id&&!items.length)return reply({error:'No matching project'},404)
 return reply({count:items.length,items})
}
