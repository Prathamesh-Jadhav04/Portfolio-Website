// The browser draws the pointer at the hardware hotspot, even during a long frame.
export function cursorArt(accent:string,dark:boolean){
 const ink=dark?'#fff':'#0d0c22',edge=dark?'#0d0c22':'#fff'
 const color=/^#[\da-f]{6}$/i.test(accent)?accent:'#ea4c89'
 const svg=(path:string,detail:string)=>'url("data:image/svg+xml,'+encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">'+
  '<path d="'+path+'" fill="'+ink+'" stroke="'+edge+'" stroke-width="1.7" stroke-linejoin="round"/>'+
  '<path d="'+detail+'" fill="'+color+'"/></svg>')+'")'
 return {
  inspect:svg('M3 2 23 15 14 16.5 9 25Z','M17 2h9v9h-2V5.5l-7 7-1.5-1.5 7-7H17Z'),
  arrow:svg('M3 2 23 15 14 16.5 9 25Z','M6.4 7.5 17 14 12 14.8 9.7 19Z'),
  link:svg('M10 13V4a2.6 2.6 0 0 1 5.2 0v6a2.5 2.5 0 0 1 4.5 1.3 2.5 2.5 0 0 1 4 2v4c0 3-1.2 6-3 8H10L3 16c-1.9-2.8 1.1-5.4 3.6-3.4L10 16Z','M12 17h8v2h-8zm2 4h5v2h-5z')
 }
}
export function installCursor(){
 const root=document.documentElement
 const media=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)')
 let enabled=true
 function refresh(){
  if(!enabled||!media.matches){
   delete root.dataset.pointer
   root.style.removeProperty('--pj-arrow')
   root.style.removeProperty('--pj-link')
   root.style.removeProperty('--pj-inspect')
   return
  }
  const accent=getComputedStyle(root).getPropertyValue('--color-accent').trim()
  const art=cursorArt(accent,root.dataset.theme==='dark')
  root.style.setProperty('--pj-arrow',art.arrow+' 3 2, auto')
  root.style.setProperty('--pj-link',art.link+' 12 2, pointer')
  root.style.setProperty('--pj-inspect',art.inspect+' 3 2, pointer')
  root.dataset.pointer='custom'
 }
 function sync(e?:Event){
  if(e instanceof CustomEvent)enabled=e.detail===true
  else try{enabled=localStorage.getItem('pj-cursor')!=='off'}catch{}
  refresh()
 }
 const observer=new MutationObserver(refresh)
 observer.observe(root,{attributes:true,attributeFilter:['data-accent','data-theme']})
 media.addEventListener('change',refresh)
 window.addEventListener('storage',sync)
 window.addEventListener('pj-cursor',sync)
 sync()
 return ()=>{
  observer.disconnect()
  media.removeEventListener('change',refresh)
  window.removeEventListener('storage',sync)
  window.removeEventListener('pj-cursor',sync)
  enabled=false
  refresh()
 }
}
