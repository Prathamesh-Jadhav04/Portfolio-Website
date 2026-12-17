const pictures = [
 <g transform="rotate(-8 100 74)">
  <path d="M106 41V6l30 7-30 11" fill="#111"/>
  <path d="M43 69C43 4 157 4 157 69Z"/>
  <path d="M73 43l-3 3m22 -10 1 -3m18 6 4 2m18 6 3 3m-36 3 2 -2m-39 7 2 -1" strokeWidth="4"/>
  <rect x="41" y="78" width="118" height="25" rx="12" fill="#171717"/>
  <path d="M44 97H156Q157 122 140 122H60Q43 121 44 97ZM49 72L94 94 147 70Z"/>
  <path d="M44 65H155Q168 76 155 81Q151 83 141 77Q134 73 125 79Q116 85 106 78Q100 73 93 78Q84 84 76 79Q69 73 60 78Q42 87 38 76Q37 70 44 65Z"/>
  <path d="M148 105q-2 9 -12 9h-13" fill="none" strokeWidth="2.5"/>
 </g>,
 <g transform="rotate(6 100 80)">
  <path d="M33 40L100 51 167 40V115L100 130 33 115Z" fill="#111"/>
  <path d="M100 121Q72 105 37 107V31Q70 24 100 43Q125 22 163 29V105Q130 102 100 121Z"/>
  <path d="M100 43V121M47 21Q80 15 100 43Q116 17 151 17" fill="none"/>
  <path d="M53 51q17 -1 33 7M53 65q17 -1 33 7M53 79q17 -1 26 4m37 -23q15 -10 33 -11m-33 25q15 -10 33 -11m-33 25q15 -10 25 -10" strokeWidth={3}/>
  <path fill="#111" d="M128 29v33l8 -9 8 4V26Z"/>
 </g>,
 <g transform="rotate(-7 100 75)">
  <path d="M85 54V33C85 2 126 2 126 33V53" fill="none"/>
  <path fill="#161616" d="M143 40L161 115 143 125H56L62 40Z"/>
  <path d="M54 40H135L143 125H44Z"/>
  <path d="M72 52V35C72 2 115 2 115 35V52M74 82Q92 109 114 82" fill="none"/>
  <path d="M146 82L151 111 160 115" fill="none" stroke="white" strokeWidth="2"/>
 </g>,
 <g transform="rotate(7 100 72)">
  <rect x="76" y="21" width="48" height="43" rx="9" strokeWidth="8"/>
  <rect x="43" y="44" width="120" height="82" rx="13" fill="#111"/>
  <rect x="37" y="39" width="120" height="82" rx="13"/>
  <path d="M88 55H106V71H122V89H106V105H88V89H72V71H88Z" fill="#111"/>
 </g>,
 <g transform="rotate(-9 100 80)">
  <rect x="42" y="43" width="126" height="85" rx="10" fill="#111"/>
  <rect x="36" y="37" width="126" height="85" rx="10"/>
  <rect x="86" y="14" width="26" height="33" rx="6"/>
  <circle cx="70" cy="73" r="12" fill="#111"/>
  <path d="M50 105Q52 76 90 96V105Z" fill="#111"/>
  <path d="M103 70h42M103 83h30m-30 13h20"/>
 </g>,
 <g transform="rotate(5 100 72)">
  <path fill="#111" d="M68 47H165V114H151V131L128 114H68Z"/>
  <path d="M36 21H140V97H74L50 119V97H36Z"/>
  <path fill="#111" d="M88 79L62 55C58 40 78 33 88 48C103 32 119 45 114 56Z"/>
 </g>
]
export default function Art({index}:{index:number}){
 return <svg viewBox="0 0 200 146" stroke="#141414" fill="white" strokeLinejoin="round" strokeLinecap="round" strokeWidth="4" aria-hidden="true">
 <ellipse cx="102" cy="132" rx="59" ry="3.4" stroke="none" fill="#191919"/>
 {pictures[index]}
 <path stroke="none" d="M25 20q1 10 10 10 -9 1 -10 11 -1 -10 -10 -11 9 0 10 -10M180 71q1 8 8 8 -7 1 -8 9 -1 -8 -8 -9 7 0 8 -8M169 8q1 6 6 6 -5 1 -6 7 -1 -6 -6 -7 5 0 6 -6" fill="black"/>
 </svg>
}
