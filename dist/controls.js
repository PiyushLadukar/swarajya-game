// SPDX-License-Identifier: MIT
// See controls-LICENSE.txt. Physical inputs map to stable simulation actions.
export const actions=[
 ['w','पुढे','Forward'],['s','मागे','Backward'],['a','डावीकडे','Left'],['d','उजवीकडे','Right'],
 ['shift','धावा','Sprint'],['alt','घोडा सावकाश','Walk horse'],[' ','उडी','Jump'],['c','वाका','Crouch'],
 ['j','वार','Strike'],['k','बचाव','Block'],['q','चकवा','Dodge'],['e','कृती / शिडी','Interact / climb'],
 ['h','घोडा बोलवा','Call horse'],['f','बसा / उतरा','Mount / dismount'],['g','मार्गाने चला','Follow route'],['t','घोड्यांची शर्यत','Time trial'],
 ['m','नकाशा','Map'],['i','सामान','Inventory'],['r','ध्येयाकडे पहा','Face objective'],['v','माहिती लपवा','Toggle HUD'],
 ['arrowleft','कॅमेरा डावीकडे','Look left'],['arrowright','कॅमेरा उजवीकडे','Look right'],['arrowup','वर पहा','Look up'],['arrowdown','खाली पहा','Look down']
]
export const keyName=k=>({' ':'Space',shift:'Shift',alt:'Alt',arrowleft:'←',arrowright:'→',arrowup:'↑',arrowdown:'↓'})[k]||k.toUpperCase()
export const allowed=k=>/^[a-z0-9 ]$/.test(k)||['shift','alt','arrowleft','arrowright','arrowup','arrowdown'].includes(k)
export function lookup(bindings,k){return actions.find(([a])=>(bindings[a]||a)===k)?.[0]}
export function bind(bindings,action,k){
 if(!allowed(k))return false
 let swap=lookup(bindings,k)
 if(swap)bindings[swap]=bindings[action]||action
 bindings[action]=k
 return true
}
export function joystick(base){
 let v={x:0,y:0},id
 function move(e){
 if(e.pointerId!==id)return
 let r=base.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 let l=Math.hypot(x,y),limit=r.width*.33,m=Math.max(limit,l)
 v.x=l<.12*limit?0:x/m;v.y=l<.12*limit?0:y/m
 base.firstChild.style.transform='translate('+v.x*limit+'px,'+v.y*limit+'px)'
 }
 base.onpointerdown=e=>{id=e.pointerId;base.setPointerCapture(id);move(e)}
 base.onpointermove=move
 v.reset=()=>{v.x=v.y=0;id=undefined;base.firstChild.style.transform=''}
 base.onlostpointercapture=base.onpointercancel=base.onpointerup=e=>{if(id===e.pointerId)v.reset()}
 return v
}
let previous=[]
export function gamepad(){
 let pad
 try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.mapping==='standard')}catch{}
 let axis=i=>{let v=pad?.axes[i]||0;return Math.sign(v)*Math.max(0,(Math.abs(v)-.16)/.84)}
 let mapping=[' ','q','j','e','k','f','k','shift','m','escape','c','r','h','i','g','t']
 let keys={},pressed=[]
 mapping.forEach((k,i)=>{if(pad?.buttons[i]?.pressed){keys[k]=true;if(!previous[i])pressed.push(k)}})
 previous=pad?.buttons.map(b=>b.pressed)||[]
 return {keys,pressed,stick:{x:axis(0),y:axis(1)},x:axis(2),y:axis(3)}
}
