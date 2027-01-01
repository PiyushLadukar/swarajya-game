import {gazetteer} from './chronicle.js'
import {sites} from './story.js'
import {bridges,river,terrain,clamp} from './sim.js'
const width=1450
let paper
// Generate contour bands once. Coordinates on the parchment match the playable terrain.
function base(s){
 if(paper)return paper
 let c=document.createElement('canvas')
 c.width=c.height=width
 let g=c.getContext('2d'),r=s.limit,k=width/(2*r),seed=47
 let random=()=>((seed=seed*16807%2147483647)/2147483647)
 g.translate(width/2,width/2);g.scale(k,k)
 let grad=g.createRadialGradient(0,0,0,0,0,325)
 grad.addColorStop(0,'#eed29b');grad.addColorStop(.78,'#ceaa6b');grad.addColorStop(1,'#9f713c')
 g.fillStyle=grad;g.fillRect(-r,-r,2*r,2*r)
 let last=new Float32Array(2*r)
 for(let z=-r;z<r;z++){
 let prev=0
 for(let x=-r;x<r;x++){
 let h=terrain(x,z),line=Math.floor(h*.65)
 let alpha=clamp(.035+h*.016+(line!==prev||line!==last[x+r]?.12:0)+random()*.064,0,.56)
 g.fillStyle='rgba(87,48,15,'+alpha.toFixed(2)+')';g.fillRect(x,z,1.2,1.2)
 last[x+r]=line;prev=line
 }}
 for(let a of s.trees){
 g.fillStyle='#59451d59';g.beginPath();g.moveTo(a.x,a.z-a.size);g.lineTo(a.x-a.size*.62,a.z+a.size);g.lineTo(a.x+a.size*.62,a.z+a.size);g.fill()
 }
 g.lineWidth=.4;g.strokeStyle='#8657285b'
 for(let x=-200;x<=200;x+=50){g.beginPath();g.moveTo(x,-r);g.lineTo(x,r);g.moveTo(-r,x);g.lineTo(r,x);g.stroke()}
 for(let z of bridges){g.fillStyle='#fff0b096';g.fillRect(-r,z-1,r*2,2)}
 g.beginPath();for(let z=-r;z<=r;z++)g.lineTo(river(z),z)
 for(let [w,col] of [[11,'#695639'],[9,'#476e72'],[6,'#709999']]){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 for(let z of bridges){g.fillStyle='#5f3619';g.fillRect(river(z)-7,z-2,14,4)}
 for(let b of s.blocks){g.fillStyle='#442d18aa';g.fillRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2)}
 for(let j of [5,8]){
 g.strokeStyle='#66421f';g.lineWidth=j===5?1.1:.45;g.strokeRect(-r+j,-r+j,2*r-2*j,2*r-2*j)
 }
 g.translate(-211,-204)
 g.fillStyle='#553319';g.textAlign='center';g.font='bold 10px Georgia';g.font='bold 10px Mar';g.fillText('उत्तर',0,-18)
 for(let i=0;i<8;i++){
 g.rotate(Math.PI*.25);let n=i%2?16:10
 g.fillStyle='#533717';g.beginPath();g.moveTo(0,-n);g.lineTo(-3.5,0);g.lineTo(0,0);g.fill()
 g.fillStyle='#fde3a4';g.beginPath();g.moveTo(0,-n);g.lineTo(3.5,0);g.lineTo(0,0);g.fill()
 }
 paper=c;return c
}
export function atlas(s,{tr,place,act,modal,num}){
 let unit=tr(' मी.',' m'),selected=s.pin?.id??s.places.reduce((a,b)=>distance(a)<distance(b)?a:b)
 function distance(i){let [x,z]=sites[i];return Math.hypot(x-s.p.x,z-s.p.z)}
 let cx=0,cz=0,zoom=1,r=s.limit,route=null
 let buttons=s.places.map(i=>'<button class="dest" data-site="'+i+'"><span>'+place(i)+'</span><small>'+(s.found.includes(i)?'✓ ': '')+num(Math.round(distance(i)))+unit+'</small></button>').join('')
 modal('map',tr('सह्याद्री','Sahyadri'),'<section class="cartography"><canvas id="terrainMap" width="1450" height="1450"></canvas><div class="scales"><button id="out" aria-label="'+tr('लहान करा','Zoom out')+'">−</button><button id="centre" aria-label="'+tr('मध्यभागी आणा','Recenter')+'">◎</button><button id="in" aria-label="'+tr('मोठे करा','Zoom in')+'">+</button></div></section><aside><h3>'+tr('सह्याद्री','Sahyadri')+'</h3><div class="meta">'+tr('खेळाचा नकाशा','Game map')+' · '+num(s.found.length)+' / '+num(s.places.length)+' '+tr('ठिकाणे पाहिली','places visited')+'</div><div class="destList">'+buttons+'</div><section id="travel"></section></aside>')
 document.getElementById('veil').className='atlas'
 let $=id=>document.getElementById(id),c=$('terrainMap'),g=c.getContext('2d'),background=base(s)
 let factor=()=>width*zoom/(r*2),X=x=>width*.5+(x-cx)*factor(),Z=z=>width*.5+(z-cz)*factor()
 function draw(){
 let k=factor(),w=width*zoom
 g.drawImage(background,X(-r),Z(-r),w,w)
 g.textAlign='center';g.lineJoin='round'
 function dot(x,z,radius,color){
 g.fillStyle=color;g.strokeStyle='#361907';g.lineWidth=3;g.beginPath();g.arc(X(x),Z(z),radius,0,7);g.fill();g.stroke()
 }
 function note(x,z,t,color='#72401e',size=26){
 g.font='bold '+size+'px Mar';g.lineWidth=6;g.strokeStyle='#eace9a';g.strokeText(t,X(x),Z(z));g.fillStyle=color;g.fillText(t,X(x),Z(z))
 }
 note(-129,-111,'जावळीचे खोरे')
 note(-132,68,'घाटवाट')
 note(119,94,'पूर्व घाट')
 note(-49,145,'दक्षिण पठार')
 note(91,-122,'सह्याद्री')
 for(let z of bridges)note(river(z)+(z===-45?-26:26),z+1,z===-148?'उत्तर पूल':z===168?'दक्षिण पूल':'पूल','#395152',21)
 if(zoom>1.45){
 for(let i of s.areas){let [x,z]=sites[i];note(x,z-15,'सदर','#55321d',19);note(x-11,z-3,'शिडी','#713d25',17)}
 for(let a of s.camps)note(a.x,a.z+6,'शेकोटी','#9d3e0e',19)
 }
 for(let a of s.camps)dot(a.x,a.z,7,'#ff8720')
 if(!s.p.mounted)dot(s.horse.x,s.horse.z,12,'#75eaff')
 if(route){
 g.beginPath();g.moveTo(X(s.p.x),Z(s.p.z));for(let a of route)g.lineTo(X(a.x),Z(a.z))
 g.lineWidth=10;g.strokeStyle='#592f11';g.stroke();g.lineWidth=5;g.strokeStyle='#ffdc68';g.setLineDash([12,7]);g.stroke();g.setLineDash([])
 }
 for(let i of [...s.places.filter(i=>i!==selected),selected]){
 let [x,z]=sites[i],sel=i===selected
 g.save();g.translate(X(x),Z(z))
 g.fillStyle=sel?'#a32d08':s.found.includes(i)?'#335342':'#422913'
 g.strokeStyle=sel?'#ffe173':'#ffe3a2';g.lineWidth=3;g.beginPath();g.arc(0,0,sel?27:22,0,7);g.fill();g.stroke()
 g.fillStyle='#ffedc5'
 if(s.areas.includes(i)){
 g.fillRect(-12,-5,24,15);for(let j of [-12,-3,6])g.fillRect(j,-11,6,8)
 }else{g.beginPath();g.moveTo(-14,0);g.lineTo(0,-12);g.lineTo(14,0);g.fill();g.fillRect(-9,-1,18,11)}
 g.fillStyle='#462719';g.fillRect(-3,2,6,8)
 g.font=(sel?'bold 34':'bold 31')+'px Mar,Georgia'
 let label=sites[i][2],y=i===9||i===1||zoom>1.45?57:-35
 g.lineWidth=8;g.strokeStyle=sel?'#6d240c':'#f3d7a2';g.strokeText(label,0,y);g.fillStyle=sel?'#ffe3a1':'#322013';g.fillText(label,0,y)
 g.restore()
 }
 g.save();g.translate(X(s.p.x),Z(s.p.z));g.rotate(s.p.angle)
 g.beginPath();g.moveTo(0,-21);g.lineTo(15,17);g.lineTo(0,10);g.lineTo(-15,17);g.closePath();g.lineWidth=5;g.strokeStyle='#241608';g.stroke();g.fillStyle='#ffffff';g.fill();g.restore()
 }
 function bounds(){let n=r-r/zoom;cx=clamp(cx,-n,n);cz=clamp(cz,-n,n);draw()}
 function pick(id,focus=true){
 selected=id
 for(let b of document.querySelectorAll('.dest')){let yes=+b.dataset.site===id;b.classList.toggle('selected',yes);if(yes)b.scrollIntoView({block:'nearest'})}
 let [x,z]=sites[id],known=s.found.includes(id)
 if(zoom>1&&focus){cx=x;cz=z}
 route=s.route({x,z:z+(s.areas.includes(id)?4:0)})
 $('travel').innerHTML='<strong>'+sites[id][2]+tr('',' · '+place(id))+'</strong><span>'+tr(s.areas.includes(id)?'किल्ला':'वस्ती',s.areas.includes(id)?'Fort':'Settlement')+' · '+num(Math.round(distance(id)))+unit+'</span><p class="gazette">'+gazetteer[id][0]+tr('','<br>'+gazetteer[id][1])+'</p><div>'+act('pin'+id,tr('मार्गाने चला','Follow route'),'cta')+(known?act('warp'+id,tr('थेट जा','Fast travel'),'direct'):'')+'</div>'+(s.pin?act('unpin',tr('मार्ग काढा','Clear route')):known?'':'<small>'+tr('प्रथम भेट दिल्यावर थेट प्रवास उपलब्ध होईल.','Visit once to unlock fast travel.')+'</small>')
 bounds()
 }
 for(let b of document.querySelectorAll('.dest'))b.onclick=()=>pick(+b.dataset.site)
 let drag
 c.onpointerdown=e=>{drag={x:e.clientX,z:e.clientY,cx,cz};c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{if(!drag)return;let k=2*r/zoom/c.clientWidth;cx=drag.cx-(e.clientX-drag.x)*k;cz=drag.cz-(e.clientY-drag.z)*k;bounds()}
 c.onpointerup=e=>{
 if(!drag)return
 let moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.z);drag=null
 if(moved>7)return
 let b=c.getBoundingClientRect(),x=(e.clientX-b.left)*width/b.width,z=(e.clientY-b.top)*width/b.height
 let hit=72,id
 for(let i of s.places){let [u,v]=sites[i],n=Math.hypot(x-X(u),z-Z(v));if(n<hit){hit=n;id=i}}
 if(id!==undefined)pick(id,false)
 }
 c.onpointercancel=()=>drag=null
 function magnify(n){zoom=clamp(zoom*n,1,3.5);bounds()}
 $('in').onclick=()=>magnify(1.45);$('out').onclick=()=>magnify(1/1.45)
 $('centre').onclick=()=>{zoom=1;cx=cz=0;draw()}
 c.onwheel=e=>{e.preventDefault();magnify(e.deltaY>0?.8:1.25)}
 pick(selected)
}
