import {chime} from './preferences'
import {flushSync} from 'react-dom'
import {cancelTheme,revealTheme} from './themeWipe'
import {useEffect,useRef,useState} from 'react'

const themeKey='pj-theme'
type Theme='dark'|'light'
function getPreference(){
 try {
  const value=localStorage.getItem(themeKey)
  if(value==='light'||value==='dark')return value
 }catch{}
 return null
}
function apply(theme:Theme){
 document.documentElement.dataset.theme=theme
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#141418':'#ffffff')
}
export function useAppearance(){
 const requested=useRef<Theme>('light')
 const [dark,setDark]=useState(false)
 const [manual,setManual]=useState(false)
 const [mac,setMac]=useState(false)
 useEffect(()=>{
  setMac(/Mac|iPhone|iPad/.test(navigator.platform))
  const system=matchMedia('(prefers-color-scheme: dark)')
  function sync(){
   const saved=getPreference()
   const theme=saved??(system.matches?'dark':'light')
   cancelTheme()
   requested.current=theme
   apply(theme)
   setManual(!!saved)
   setDark(theme==='dark')
  }
  function storage(e:StorageEvent){if(!e.key||e.key===themeKey)sync()}
  sync()
  system.addEventListener('change',sync)
  window.addEventListener('storage',storage)
  return ()=>{system.removeEventListener('change',sync);window.removeEventListener('storage',storage)}
 },[])
 function choose(value:Theme|null){
  const theme=value??(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
  try{
   if(value)localStorage.setItem(themeKey,value)
   else localStorage.removeItem(themeKey)
  }catch{}
  requested.current=theme
  const commit=()=>{apply(theme);setManual(!!value);setDark(theme==="dark")}
  if(document.documentElement.dataset.theme===theme){cancelTheme();commit()}
  else {chime(true);revealTheme(()=>flushSync(commit))}
 }
 return {dark,manual,mac,choose,toggle:()=>choose(requested.current==='dark'?'light':'dark'),reset:()=>choose(null)}
}
export type Appearance=ReturnType<typeof useAppearance>
