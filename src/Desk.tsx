import {useState} from 'react'

const keys = [
 [12,12,12,12,12,12,12,12,12,12,12,12,12,24],
 [19,12,12,12,12,12,12,12,12,12,12,12,12,17],
 [23,12,12,12,12,12,12,12,12,12,12,12,27],
 [29,12,12,12,12,12,12,12,12,12,12,35],
 [15,15,15,89,15,15,15,15]
]
function Keyboard(){
 return <g transform="matrix(1 .147 -.88 .51 99 303)">
  <path fill="#111" transform="translate(17 18)" d="M0 0H235V96H0Z"/>
  <path fill="url(#shade)" d="M0 92V0H232l14 15v91H14Z"/>
  <path fill="url(#dots)" d="M0 92v-9l232 9 14 14H14Z"/>
  <rect width="232" height="92" rx="5"/>
  <rect x="8" y="7" width="216" height="78" rx="3" fill="#141414"/>
  {keys.map((row,i)=>{let x=7;return <g key={i} strokeWidth="1.45">{row.map((w,j)=>{
   x+=w+2
   return <g transform={'translate('+(x-w)+' '+(7+15*i)+')'} key={j}><path d={'M0 11V3h'+w+'l3 4v8H4Z'} fill="#aaa"/><rect width={w} height={11} rx={1.8}/></g>
  })}</g>})}
 </g>
}
const stars = [[66,121,12],[437,60,15],[466,94,6],[71,222,6],[383,361,8],[508,185,8],[159,24,6]]
export default function Desk(){
 const [face,setFace]=useState(0)
 return <button className="desk" title="Change the computer screen" aria-label="Change the illustration's computer screen" onClick={()=>setFace(i=>(i+1)%3)}>
 <svg viewBox="0 0 536 416" role="img" aria-label="Illustration of a smiling retro computer, keyboard and a steaming coffee mug" fill="white" stroke="#131313" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
  <defs>
   <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".87" fill="#111" stroke="none"/><circle cx="3" cy="3" r=".87" fill="#111" stroke="none"/></pattern>
   <pattern id="shade" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#f5f5f5" stroke="none"/><path strokeWidth="1.3" d="M-1 1L1 -1M0 5L5 0M4 6L6 4"/></pattern>
   <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse"><path stroke="#343434" strokeWidth="1" d="M0 2H4"/></pattern>
  </defs>
  <g stroke="none" fill="#121212">{stars.map(([x,y,r])=><path transform={'translate('+x+' '+y+') scale('+r/10+')'} key={x} d="M0 -13Q1 -1 11 0Q1 1 0 13Q-1 1 -11 0Q-1 -1 0 -13"/>)}</g>
  <path fill="url(#dots)" stroke="none" d="M79 310L258 253 508 291 511 317 305 392 20 355Z"/>
  <path fill="none" strokeWidth="4" d="M382 249c72 5 3 40 35 55s-34 9-36 29-38 6-72 13M146 276C27 263 21 314 111 330"/>
  <path fill="#111" d="M129 282L401 246 423 284 340 337 128 305Z"/>
  <path fill="url(#shade)" d="M133 254L403 238 402 275 332 325 133 295Z"/>
  <path d="M133 254L333 282V325L133 295Z"/>
  <path fill="url(#dots)" d="M133 254L333 282V312L133 284Z" stroke="none"/>
  <path d="M110 64Q110 54 123 51L204 28Q212 26 222 27L402 46Q420 48 420 65V249Q420 261 412 265L341 309 110 268Z"/>
  <path fill="url(#shade)" d="M332 89L412 53Q420 54 420 67V249Q420 261 412 265L341 309Z"/>
  <path d="M349 88L363 80V295L341 309Z"/>
  <path fill="#131313" d="M388 77L411 66V258L387 271Z" stroke="none"/>
  {Array.from({length:31},(_,i)=><path key={i} d={'M386 '+(79+i*6.25)+'l27 -'+(12+i*.055)} stroke="#eee" strokeWidth="1.3"/>)}
  <g transform="matrix(1 .127 0 1 110 51)">
   <rect width="240" height="231" rx="15"/>
   <rect x="13" y="14" width="214" height="158" rx="14" fill="url(#dots)" strokeWidth="2"/>
   <path fill="#161616" d="M27 20C77 15 168 16 211 21Q221 23 222 37Q226 98 221 152Q220 164 210 165C165 169 78 169 31 164Q19 163 18 148Q13 94 18 37Q19 23 27 20Z"/>
   <rect x="22" y="22" width="196" height="142" rx="16" fill="url(#lines)" stroke="none"/>
   <path fill="none" d="M29 59V41Q29 30 40 30H58" stroke="#666" strokeWidth={2}/>
   <g stroke="none" fill="white" key={face} className="face">
    {face===0?<><path className="eyes" d="M83 61H96V87H83ZM144 61H157V87H144Z"/><path d="M76 104h11v11h11v9h44v-9h11v-11h11v12h-10v10h-11v9H97v-9H86v-10H76Z"/></>:face===1?<path stroke="white" strokeWidth="9" fill="none" strokeLinecap="square" d="M80 75L54 95l26 20m53 -55 -26 72m52 -57 26 20 -26 20"/>:<path d="M120 68L108 56H78V66H67v35h12v12h12v12h12v12h12v9h10v-9h12v-12h12v-12h12v-12h12V66h-11V56h-30Z"/>}
   </g>
   <rect x="136" y="191" width="86" height="6" rx="3" fill="#111"/>
   <path d="M210 208h9" strokeWidth="4"/>
   <path d="M20 191h20v20H20Z" strokeWidth="2"/><path d="M25 196h10v5H25Z" fill="#111" strokeWidth="1"/>
   <path strokeWidth="1.5" d="M8 222L231 222"/>
  </g>
  <Keyboard/>
  <g transform="translate(390 248)">
   <ellipse cx="57" cy="91" rx="58" ry="11" fill="#161616" stroke="none"/>
   <path d="M75 17C130 -8 135 67 77 68L77 56C117 52 116 11 79 30Z"/>
   <path d="M0 4Q2 67 8 80C14 96 72 97 79 80Q85 68 86 4Z"/>
   <path d="M70 11L85 6 79 72Q78 84 52 88Q70 76 70 11" fill="url(#dots)" stroke="none"/>
   <ellipse cx="43" cy="4" rx="43" ry="11"/><ellipse cx="43" cy="7" rx="36" ry="6" fill="#111" strokeWidth="1"/>
   <path strokeWidth="3.5" fill="none" d="M28 40L19 49l9 8m16 -22L35 61m17 -21 9 9 -9 8"/>
   <path className="steam" d="M42 -22C24 -42 65 -48 47 -72M58 -20C52 -30 70 -37 65 -50" fill="none" strokeWidth="2.7"/>
  </g>
 </svg></button>
}
