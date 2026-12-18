import type {ReactNode} from 'react'

export function IconSwap({active,children}:{active:boolean;children:[ReactNode,ReactNode]}){
 return <span aria-hidden="true" className="iconSwap" data-active={active}>
  <span>{children[0]}</span><span>{children[1]}</span>
 </span>
}
