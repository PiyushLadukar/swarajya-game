import {plan} from './journey.js'
import {markers,districts,coords,point,relief,kilometres,closest,districtAt} from './geography.js'
let layer,paths=[]
const bounds=(n,a,b)=>Math.min(b,Math.max(a,n))
function background(){
 if(layer)return layer
 let c=document.createElement('canvas');c.width=1601;c.height=1301
 let g=c.getContext('2d'),a=g.createImageData(c.width,c.height)
 for(let i=0;i<relief.length;i++){
 let e=relief[i],f=(relief[i+1]-relief[i-1])*.32+(relief[i+1601]-relief[i-1601])*.18
 let l=bounds(1+f*.04+(Math.random()-.5)*.055,.61,1.26),col=e>138?[143,133,85]:e>105?[183,159,100]:e>69?[202,177,116]:e>31?[209,190,134]:e>0?[167,171,121]:[101,140,143]
 for(let j=0;j<3;j++)a.data[i*4+j]=col[j]*l
 a.data[i*4+3]=255
 }
 g.putImageData(a,0,0)
 paths=districts.map(d=>{
 let path=new Path2D()
 for(let r of d[4]){
 r.forEach(([lon,lat],i)=>{let {x,z}=point(lat,lon);path[i?'lineTo':'moveTo']((x+500000)/600,(z+370000)/600)})
 path.closePath()
 }
 return path
 })
 g.fillStyle='#291f17a3'
 let mask=new Path2D();mask.rect(0,0,1601,1301)
 for(let path of paths)mask.addPath(path)
 g.fill(mask,'evenodd')
 g.strokeStyle='#51391e98';g.lineWidth=1.6;for(let path of paths)g.stroke(path)
 layer=c;return c
}
export function stateMap({s,origin,modal,tr,num,act,enter,visited,resumeTrip}){
 const name=a=>tr(a.mr,a.en),km=d=>d<1?num(Math.round(d*1000))+tr(' मी.',' m'):num(d.toFixed(1))+tr(' किमी',' km')
 const $=id=>document.getElementById(id)
 let selected=s?.stateworld&&s.pin||(closest(origin).id===0?markers[1]:markers[0]),start=origin
 let local=false,zoom=1,cx=800,cz=650,filter=0,drag,view,buttons=[],shown=[]
 modal('map',tr('महाराष्ट्र','Maharashtra'),'<section id="paper"><canvas id="mh"></canvas><div class="north">↑<br>उत्तर</div><div class="scales"><button id="smaller" aria-label="Zoom out">−</button><button id="reset" aria-label="Reset">◎</button><button id="larger" aria-label="Zoom in">+</button></div><div class="scaleBar"></div></section><aside><h3>महाराष्ट्र</h3><div class="meta">'+tr('३६ जिल्हे · २१ किल्ले · ११० वस्त्या','36 districts · 21 forts · 110 settlements')+'</div><input id="findPlace" aria-label="Search destinations" placeholder="'+tr('गड, गाव किंवा जिल्हा शोधा','Search for a fort, village or district')+'"><div id="layers">'+[tr('सर्व','All'),tr('किल्ले','Forts'),tr('जिल्हे','Districts'),tr('गावे','Villages')].map((x,i)=>'<button data-filter="'+i+'">'+x+'</button>').join('')+'</div><div class="destList" id="locations"></div><button data-act="relay" class="storyLink">'+tr('हरवलेली रसद • मोहीम','The Missing Convoy · Quest')+'</button><section id="journey"></section><div class="mapFoot">'+(resumeTrip?act("resumeTrip",tr("प्रवास पुढे सुरू ठेवा","Resume journey")):"")+(s&&!s.stateworld?act('localchart',tr('स्थानिक नकाशा','Local map')):'')+'<a href="GEODATA.txt" target="_blank" rel="noopener">'+tr('नकाशा संदर्भ','Map credits')+'</a></div></aside>')
 $('veil').className='atlas stateAtlas'
 let canvas=$('mh'),g=canvas.getContext('2d'),paper=background(),panel=$('paper'),D=1
 let px=p=>(p.x+500000)/600,pz=p=>(p.z+370000)/600
  // Schematic view shares the same plan as the collision and landscape code.
 function paintPlan(W,H){
 let p=selected,a=plan(p),pts=[...a.towers,...a.gates,...a.buildings,{x:0,z:a.entry}]
 let minX=Math.min(...pts.map(b=>b.x))-22,maxX=Math.max(...pts.map(b=>b.x))+22
 let minZ=Math.min(...pts.map(b=>b.z))-22,maxZ=Math.max(...pts.map(b=>b.z))+22
 let k=Math.min((W-30)/(maxX-minX),(H-96)/(maxZ-minZ))
 let x=W/2-k*(minX+maxX)/2,y=(H+4)/2-k*(minZ+maxZ)/2
 g.fillStyle='#e2c08a';g.fillRect(0,0,W,H)
 g.save();g.translate(x,y);g.scale(k,k)
 g.fillStyle='#bb915566';g.strokeStyle='#79583626';g.lineWidth=1/k
 for(let j=-650;j<680;j+=25){
 g.beginPath();g.moveTo(j,-700);g.lineTo(j,700);g.stroke()
 g.beginPath();g.moveTo(-700,j);g.lineTo(700,j);g.stroke()
 }
 g.fillStyle='#417e89'
 for(let [x,y,w,d] of a.pools)g.fillRect(x-w/2,y-d/2,w,d)
 g.strokeStyle='#593720';g.lineCap='round'
 for(let l of a.lines){
 g.lineWidth=Math.max(2/k,l.w);g.beginPath();g.moveTo(l.x,l.z);g.lineTo(l.u,l.v);g.stroke()
 }
 function circle(x,z,r,col){
 g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fillStyle=col;g.fill()
 }
 for(let b of a.towers){
 circle(b.x,b.z,b.r,'#472d20');circle(b.x,b.z,b.r*.68,'#855c37')
 }
 let keys={court:['राजसदर','Court'],grain:['अंबरखाना','Granary'],market:['बाजार','Market'],birth:['शिवजन्मस्थान','Birthplace'],shrine:['मंदिर','Temple'],hall:['सदर','Hall']}
 let seen=new Set()
 g.font='bold '+Math.min(16,Math.max(11,W/50))/k+'px Mar, Georgia'
 g.textAlign='center';g.lineJoin='round'
 function textAt(msg,x,z){
 g.lineWidth=4/k;g.strokeStyle='#ffedc6';g.strokeText(msg,x,z);g.fillStyle='#331406';g.fillText(msg,x,z)
 }
 for(let b of a.buildings){
 g.fillStyle='#8a401c';g.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
 g.fillStyle='#ba7133';g.fillRect(b.x-b.w*.45,b.z-b.d*.45,b.w*.9,b.d*.42)
 }
 for(let b of a.buildings)if(keys[b.kind]&&!seen.has(b.kind)){
 textAt(tr(...keys[b.kind]),b.x,b.z+4/k);seen.add(b.kind)
 }
 for(let [i,b] of a.gates.entries()){
 circle(b.x,b.z,8/k,'#ad370d');g.fillStyle='#fff4cf';g.fillText(num(p.style==="triangle"?a.gates.length-i:i+1),b.x,b.z+4/k)
 }
 if(s?.stateworld&&s.site.id===p.id&&s.goal&&Math.hypot(s.goal.x-p.x,s.goal.z-p.z)<a.extent+35){
 let x=s.goal.x-p.x,z=s.goal.z-p.z
 circle(x,z,9/k,'#502513');circle(x,z,6/k,'#ffa716')
 }
 if(s?.stateworld&&Math.hypot(s.p.x-p.x,s.p.z-p.z)<a.extent+35){
 circle(s.p.x-p.x,s.p.z-p.z,8/k,'#241610');circle(s.p.x-p.x,s.p.z-p.z,6/k,'#53eddc')
 }
 g.restore()
 g.textAlign='center';g.font='bold 16px Mar, Georgia';g.fillStyle='#412417'
 g.fillText(name(p)+'  ·  '+tr('खेळातील आराखडा','Game layout'),W/2,29,W*.68)
 g.font='13px Mar, Georgia'
 g.fillText(tr('अंक • दरवाजे     निळा • जलाशय','Numbers • Gates     Blue • Water'),W/2,H-21,W-34)
 }

 function render(){
 let W=panel.clientWidth,H=panel.clientHeight
 if(!W||!H)return
 D=Math.min(devicePixelRatio||1,2)
 if(canvas.width!==Math.round(W*D)||canvas.height!==Math.round(H*D)){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
 let k=Math.min(W/1601,H/1301)*zoom
 cx=bounds(cx,Math.min(800,W/2/k),Math.max(800,1601-W/2/k));cz=bounds(cz,Math.min(650,H/2/k),Math.max(650,1301-H/2/k))
 let ox=W/2-cx*k,oz=H/2-cz*k
 view={k,ox,oz}
 g.setTransform(D,0,0,D,0,0)
 panel.classList.toggle('planMode',local)
 if(local)return paintPlan(W,H)
 g.fillStyle='#302c21';g.fillRect(0,0,W,H);g.drawImage(paper,ox,oz,1601*k,1301*k)
 let xy=p=>[ox+px(p)*k,oz+pz(p)*k]
 let dist=zoom<1.7?100:zoom<3?50:zoom<8?20:zoom<18?10:zoom<40?5:2
 let bar=panel.querySelector('.scaleBar');bar.textContent=km(dist).replace('.0 ',' ').replace('.० ',' ');bar.style.width=dist*k/.6+'px'
 let idx=selected.district??districtAt(selected)
 if(idx>=0){
 g.save();g.translate(ox,oz);g.scale(k,k);g.fillStyle='#ffbb3a40';g.fill(paths[idx],'evenodd');g.strokeStyle='#ffda77';g.lineWidth=1.6/k;g.stroke(paths[idx]);g.restore()
 }
 g.font='italic 14px Georgia';g.fillStyle='#fff7c4af';g.textAlign='center'
 for(let [x,z,t] of [[155,1054,'अरबी समुद्र'],[827,100,'मध्य प्रदेश'],[628,1110,'कर्नाटक'],[1260,784,'तेलंगणा'],[201,273,'गुजरात']])g.fillText(t,ox+x*k,oz+z*k)
 let [x1,y1]=xy(start),[x2,y2]=xy(selected)
 g.strokeStyle='#693210';g.lineWidth=4;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
 g.setLineDash([6,5]);g.lineWidth=2;g.strokeStyle='#ffe193';g.stroke();g.setLineDash([])
 let used=[],order=[selected,...shown.filter(p=>p.id!==selected.id&&(!p.village||filter===3||zoom>=2.2||shown.length<40)).sort((a,b)=>Number(b.fort)-Number(a.fort))]
 buttons=[]
 function pin(p){
 let [x,y]=xy(p),active=p===selected,r=active?9:p.fort?5.8:4.2
 if(x<0||x>W||y<0||y>H)return
 buttons.push({x,y,p})
 let color=active?'#ad3209':p.fort?'#48200d':p.village?'#905d27':'#204541'
 g.fillStyle=color;g.strokeStyle=active?'#ffe88f':'#fff0c5';g.lineWidth=active?2.5:1.2
 g.beginPath();if(p.fort)g.rect(x-r,y-r,r*2,r*2);else g.arc(x,y,r,0,2*Math.PI)
 g.fill();g.stroke()
 if(p.fort){g.fillStyle='#ffdf91';g.fillRect(x-2.7,y-1,5.4,3.7);for(let j of [-2.7,-.5,1.7])g.fillRect(x+j,y-2.4,1,2)}
 }
 for(let p of order.slice().reverse())pin(p)
 g.fillStyle='#63e4fa';g.lineWidth=2;g.strokeStyle='#1c393c';g.beginPath();g.arc(x1,y1,5,0,7);g.fill();g.stroke()
 g.textAlign='left';g.lineJoin='round'
 let labels=[]
 for(let {x,y,p} of buttons.slice().reverse()){
 let active=p===selected,label=tr(p.mr,p.en)
 g.font=(active?'bold 16':W<550?'11':'13')+'px Mar'
 let w=g.measureText(label).width
 for(let [l,t] of [[x+10,y+4],[x-w-10,y+4],[x-w/2,y-13],[x-w/2,y+23]]){
 if(l<3||l+w>W||t<16||t>H-3)continue
 if(!active&&(used.some(([a,b,c])=>l<a+c+7&&l+w+7>a&&Math.abs(t-b)<19)||buttons.some(a=>a!==undefined&&a.p!==p&&a.x>l-7&&a.x<l+w+7&&a.y>=t-18&&a.y<=t+10)))continue
 used.push([l,t,w]);labels.push({l,t,w,p})
 g.lineWidth=3.7;g.strokeStyle=active?'#712606':'#ffe9b8';g.strokeText(label,l,t);g.fillStyle=active?'#fff7d1':'#2f2010';g.fillText(label,l,t)
 break
 }}
 view.labels=labels
 }
 function info(){
 let p=selected,d=kilometres(start,p),[a,b]=coords(p)
 let from=start.en?name(start):tr('तुमचे स्थान','Your position')
 $('journey').innerHTML='<strong>'+p.mr+tr('',' · '+p.en)+'</strong><p>'+tr(p.note,p.extra)+'</p><small>'+a.toFixed(4)+'° N · '+b.toFixed(4)+'° E'+(p.ha?' · UNESCO '+num(p.ha)+tr(' हे.',' ha'):'')+'</small><div class="leg"><span>'+from+'</span><b>'+km(d)+'</b></div><small>'+tr('सरळ रेषेतील अंतर','Straight-line distance')+'</small><div class="go"><button class="cta" id="visit">'+tr('येथे जा','Travel here')+'</button><button class="direct" id="measure">'+tr('येथून मोजा','Measure from here')+'</button></div>'+(s?.stateworld?'<button id="track" class="line">'+tr('दिशा दाखवा','Track waypoint')+'</button>':'')
 if(p.fort)$('journey').insertAdjacentHTML('afterbegin','<button id="fortPlan">'+(local?tr('महाराष्ट्र','State map'):tr('गडाचा आराखडा','Fort plan'))+'</button>')
 if(p.fort){
 $('journey').insertAdjacentHTML('beforeend','<button id="fortWalk" class="storyLink">'+tr('गडफेरी सुरू करा','Start guided fort walk')+'</button>')
 $('fortWalk').onclick=()=>enter(p,false,true)
 }
 if($('fortPlan'))$('fortPlan').onclick=()=>{local=!local;info();render()}
 if(s?.stateworld&&s.pin)$('journey').insertAdjacentHTML('beforeend','<button id="stopTrack">'+tr('दिशादर्शन बंद करा','Clear waypoint')+'</button>')
 if($('stopTrack'))$('stopTrack').onclick=()=>enter(null,true)
 $('visit').onclick=()=>enter(p)
 $('measure').onclick=()=>{start=p;list();info();render()}
 if($('track'))$('track').onclick=()=>enter(p,true)
 }
 function pick(p,focus=true){
 local=false;selected=p
 if(focus){cx=px(p);cz=pz(p)}
 for(let b of $('locations').children){
 let yes=Number(b.dataset.id)===p.id;b.classList.toggle('selected',yes)
 if(yes){let a=$('locations');a.scrollTop+=b.getBoundingClientRect().top-a.getBoundingClientRect().top-a.clientHeight*.35}
 }
 info();render()
 }
 function list(){
 let query=$('findPlace').value.trim().toLowerCase()
 shown=markers.filter(p=>(!filter||filter===1&&p.fort||filter===2&&p.style==='town'||filter===3&&p.village)&&[p.mr,p.en,p.note,p.extra].join(' ').toLowerCase().includes(query))
 shown.sort((a,b)=>kilometres(start,a)-kilometres(start,b))
 $('locations').innerHTML=shown.map(p=>'<button class="dest '+(p.id===selected.id?'selected':'')+'" data-id="'+p.id+'"><span>'+(visited.includes(p.id)?'✓ ':'')+name(p)+'</span><small>'+km(kilometres(start,p))+'</small></button>').join('')||'<small>'+tr('ठिकाण सापडले नाही','No matching places')+'</small>'
 for(let b of $('locations').querySelectorAll('button'))b.onclick=()=>pick(markers[+b.dataset.id])
 for(let b of $('layers').children)b.setAttribute('aria-pressed',+b.dataset.filter===filter)
 }
 for(let b of $('layers').children)b.onclick=()=>{filter=+b.dataset.filter;list();if(shown.length)pick(shown[0]);else render()}
 $('findPlace').oninput=()=>{list();if(shown.length)pick(shown[0]);else render()}
 function scale(f,x=panel.clientWidth/2,y=panel.clientHeight/2){
 let k=view.k,z=bounds(zoom*f,1,64)
 cx+=(x-panel.clientWidth/2)/k*(1-zoom/z);cz+=(y-panel.clientHeight/2)/k*(1-zoom/z);zoom=z;render()
 }
 $('larger').onclick=()=>{zoom=Math.min(64,zoom*1.8);cx=px(selected);cz=pz(selected);render()}
 $('smaller').onclick=()=>scale(.55)
 $('reset').onclick=()=>{zoom=1;cx=800;cz=650;render()}
 canvas.onwheel=e=>{e.preventDefault();if(local)return;scale(e.deltaY>0?.8:1.25,e.offsetX,e.offsetY)}
 canvas.onpointerdown=e=>{if(local)return;drag={x:e.clientX,y:e.clientY,cx,cz};canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(!drag)return;cx=drag.cx-(e.clientX-drag.x)/view.k;cz=drag.cz-(e.clientY-drag.y)/view.k;render()}
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
 if(!drag)return
 let moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);drag=null
 if(moved>6)return
 let x=e.offsetX,y=e.offsetY
 let btn=buttons.map(b=>({...b,d:Math.hypot(x-b.x,y-b.y)})).sort((a,b)=>a.d-b.d)[0]
 if(btn?.d<10)return pick(btn.p,false)
 let label=view.labels.find(b=>x>b.l-2&&x<b.l+b.w+2&&y>b.t-15&&y<b.t+4)
 if(label)return pick(label.p,false)
 let p={x:(x-view.ox)/view.k*600-500000,z:(y-view.oz)/view.k*600-370000}
 let i=districtAt(p)
 if(i>=0)pick({...p,id:-1,mr:districts[i][0],en:districts[i][1],note:'निवडलेले स्थान',extra:'Custom position',district:i},false)
 }
 if(s?.leg&&!s.pin)selected=s.leg.at
 else if(s?.stateworld&&Math.hypot(s.site.x-s.p.x,s.site.z-s.p.z)<s.site.plan.extent+35&&!s.pin)selected=markers[s.site.id]
 list();pick(selected,false)
 let ro=new ResizeObserver(()=>{if(canvas.isConnected)render();else ro.disconnect()});ro.observe(panel)
}
