import {story,sites,locale,battles} from './story.js'
export const {sin,cos,atan2,hypot,min,max,abs,PI}=Math, clamp=(x,a,b)=>max(a,min(x,b)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const forts=[0,1,2,4,5,7,9,10], bridges=[-45,62,-148,168], river=z=>36+4*sin(z/22)
export const citadels=[13,14,15,16,17,18],villages=[19,20,21,22]
const highlands=[...forts,...citadels]
const smooth=t=>t*t*(3-2*t)
export function terrain(x,z,agra=false,raw=false){
 if(agra)return 0
 let h=(sin(x*.09)+cos(z*.09)+sin(x*.18+z*.11)*.4)*.72
 let outer=max(abs(x),abs(z))>125
 if(outer){
 let f=smooth(clamp((max(abs(x),abs(z))-125)/40,0,1))
 let h2=3.7+sin(x*.042+z*.018)*3+cos(z*.057)*3.6+sin((x-z)*.078)*1.65
 h+=h2*f
 for(let i of villages){
 let [a,b]=sites[i]
 h+=(2.5-h)*smooth(clamp((33-max(abs(x-a),abs(z-b)))/14,0,1))
 }
 }
 for(let i of (outer?highlands:forts)){
 let [a,b]=sites[i],r=max(abs(x-a),abs(z-b+9)*1.12)
 if(r<36)h+=( [7,11,8,0,10,9,0,8,0,8,10,0,0,15,12,16,13,14,17][i]-h)*smooth(clamp((36-r)/22,0,1))
 }
 let d=abs(x-river(z))
 if(d<8){
 if(!raw&&bridges.some(v=>abs(z-v)<2.2)&&d<6)return 0.4
 h=h*smooth(clamp((d-6)/2,0,1))-2.5*smooth(clamp((6-d)/3,0,1))
 }
 return h
}
function rng(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
export const course=[[0,38],[-5,49],[0,61],[16,62],[31,62],[45,62],[61,62],[79,56],[79,41],[79,29],[79,19]].map(([x,z])=>({x,z}))
export class Campaign{
 constructor(id,save={}){
 this.id=id;this.base=locale[id];this.coast=id===10||id===14;this.agra=[3,10,13,14].includes(id);this.time=save.time??({8:92,9:164,12:157,13:36,15:8}[id]||0);this.step=save.step??0;this.events=[]
 this.arena=!!save.arena;this.wave=save.wave??0;this.battle=battles[id];this.parries=0
 if(id===0&&!save.sealQuest&&save.step>=2&&!save.free)this.step=story[0][10].length
 if(id===13&&this.step>0&&save.wave===undefined&&!this.arena)this.step++
 if(this.arena)this.step=1
 this.targets=story[id][10].map(([x,z,m,e,type])=>({x:x+(id===4?0:sites[this.base][0]),z:z+(id===4?0:sites[this.base][1]),m,e,type}))
 const a={...this.targets[0]};this.targets[0].x+=1.6
 this.p={x:a.x,z:a.z+4.5,angle:0,hp:100,mounted:false,...save.p,jump:0,vy:0,dodge:0,attack:0,walk:0,pace:0,speed:0,run:0,lean:0,tuck:0,combo:0,block:false,guard:0,landing:0,brace:0,crouch:false}
 this.yaw=save.yaw||0;this.pitch=.089;this.zoom=1;this.shake=0;this.horse=save.horse||{x:a.x-2.3,z:a.z+4.4,angle:.48};this.coins=save.coins||[];this.found=save.found||[]
 this.free=!!save.free;this.limit=this.agra?52:this.free?248:124;this.blocks=[];this.trees=[];this.build=[];this.loot=[];this.enemies=[];this.path=[];this.travel=false
 this.areas=this.agra?this.coast?[]:[this.base]:this.free?highlands:forts
 this.places=this.agra?[this.base]:this.free?[...forts,6,...citadels,...villages]:[...forts,6]
 for(let i of this.areas){
 const [x,z]=sites[i]
 for(let side of [-1,1]){
 this.box(x+side*9,z,12,2,7);this.box(x+side*14,z-10,2,20,6)
 this.box(x+side*6,z,6,6,10);this.box(x+side*13,z-19,5,5,8)
 }
 this.box(x,z-20,28,2,6);this.box(x,z-18.5,9,1,4)
 if(i===0)for(let d of [-1,1])this.box(x+8*d,z-12,5,5,11)
 if(i===2||i===4||i===1||i===13||i===16)this.box(x-9,z-14,5.4,5.4,12)
 if(i===2||i===4||i===14||i===17)this.box(x+8,z-13,6,6,11)
 this.loot.push({x:x+10,z:z-7})
 }
 const house=(x,z,type)=>{this.build.push({x,z,type});this.box(x,z,5,4,5)}
 if(!this.agra){
 for(let x of [-12,12])for(let z of [75,88,100])house(x,z,'house')
 house(0,68,'palace');this.box(0,68,13,4.6,8);house(-26,61,'tent');house(-22,85,'temple');house(-13,22,'temple');house(13,27,'house');house(17,-36,'tent');house(24,-32,'tent');house(-72,-15,'tent')
 this.loot.push({x:-22,z:89},{x:20,z:-31})
 for(let [x,z] of [[-10,38],[-15,46],[-78,96],[86,49],[2,65],[-7,94]])this.build.push({x,z,type:'stall'})
 }else{for(let x of [-12,12])for(let z of [22,35])this.build.push({x,z,type:'stall'})}
 if(id===13)house(-18,11,'tent')
 if(id===10)for(let x of [-19,20])for(let z of [14,26,37])house(x,z,'house')
 this.guards=id===9?[{x:-4,z:76,angle:Math.PI},{x:2,z:78,angle:Math.PI}]:[]
 if(this.battle&&this.step<=1){
 this.enemies=[{},{}]
 if(this.arena){this.p.z=a.z-5;this.p.x=a.x;this.time=id===8?107:26}

 }
 if(this.free){
 // Retain the original ten pickup indices in existing saves.
 this.loot.push(...this.loot.splice(8,6))
 for(let i of villages){
 let [x,z]=sites[i]
 for(let d of [-1,1]){
 for(let j=-1;j<=1;j++)house(x+10*d,z+j*10,'house')
 this.build.push({x:x+d*5,z:z-5,type:'stall'})
 }
 house(x,z-14,i%2?'temple':'palace')
 if(i%2===0)this.box(x,z-14,13,5,8)
 this.loot.push({x:x+4,z:z+10})
 }
 for(let i of citadels){
 let [x,z]=sites[i]
 for(let d of [-1,1])house(x+d*11,z+18,i%2?'tent':'house')
 this.build.push({x:x-7,z:z+9,type:'stall'})
 }
 }
 this.spatial=new Map()
 for(let b of this.blocks){
 for(let i=Math.floor((b.x-b.w-1)/16);i<=Math.floor((b.x+b.w+1)/16);i++)
 for(let j=Math.floor((b.z-b.d-1)/16);j<=Math.floor((b.z+b.d+1)/16);j++){
 let key=i*64+j
 if(!this.spatial.has(key))this.spatial.set(key,[])
 this.spatial.get(key).push(b)
 }}
 let r=rng(89)
 for(let i=0;i<(this.agra?85:this.free?4420:1080);i++){
 let span=i<1080?255:513,x=(r()-.5)*span,z=(r()-.5)*span,size=.7+r()*1.4
 if(i>=1080&&max(abs(x),abs(z))<125)continue
 if(this.coast&&z<7||abs(x)<5||abs(x-river(z))<8||bridges.some(b=>abs(z-b)<3)||this.areas.some(i=>abs(x-sites[i][0])<18&&z<sites[i][1]+6&&z>sites[i][1]-24||abs(x-sites[i][0])<5&&z>sites[i][1]&&z<sites[i][1]+36)||this.build.some(b=>hypot(x-b.x,z-b.z)<5)||this.targets.some(t=>hypot(x-t.x,z-t.z)<4))continue
 this.trees.push({x,z,size})
 }
 this.guide={...this.targets[0],angle:PI};this.friends=this.agra?[{x:9,z:31,role:0},{x:-7,z:17,role:1}]:[{x:-6,z:88,role:0},{x:18,z:-32,role:1},{x:6,z:29,role:2}]
 this.free=!!save.free
 if(this.free){
 this.step=this.targets.length
 this.enemies=[{x:a.x,z:a.z,angle:PI,hp:0,walk:0,pace:0,attack:0,cool:0}]
 }
 this.camps=this.agra?[]:[[-4,25],[11,60],[73,45],[-72,101],[-91,-21],[-32,67],[58,-55],[-15,-48]].map(([x,z])=>({x,z}))
 this.deer=this.agra?[]:[[-6,18],[-7,20],[9,47],[11,47],[68,48],[-55,91],[-58,94],[-42,-32],[19,-23]].map(([x,z],i)=>({x,z,angle:i*1.7,walk:0,pace:0}))
 if(this.free){
 for(let i of [...citadels,...villages]){
 let [x,z]=sites[i]
 this.camps.push({x:x+4,z:z+14})
 this.deer.push({x:x-8,z:z+28,walk:0,pace:0,angle:i})
 if(villages.includes(i))this.friends.push({x:x-4,z:z+3,role:i%3})
 }}
 this.climb=0;this.direction=0;this.ladder=null
 if(this.battle&&this.step<=1&&!this.free)this.deploy(save.enemies)
 }
 box(x,z,w,d,h){this.blocks.push({x,z,w:w/2,d:d/2,h})}
 height(x,z){
 let h=terrain(x,z,this.agra)
 for(let i of this.areas){
 let dx=abs(x-sites[i][0]),dz=z-sites[i][1]
 if(dx<(i===5?7:4.5)&&dz>=-18.75&&dz<=-13.25)return h+.35
 if(dx<1.55&&dz<-12.3&&dz>-13.25)return h+clamp((-dz-12.3)*.37,0,.35)
 }
 return h
 }
 deploy(health){
 let point=this.targets[1],line=this.battle.waves[this.wave]
 this.enemies.forEach((e,i)=>{
 let x=point.x+(line.length===1?0:i?1.68:-1.68),z=point.z+i*1.5
 if(this.wave){ // Reinforcements use the closest clear approach towards the player.
 let p=this.p
 for(let n=0;n<12;n++){
 let a=this.yaw+(i?.52:-.52)+n*PI/6,ok=true
 for(let j=1;j<=6;j++)if(this.solid(p.x+j*sin(a),p.z-j*cos(a),.45))ok=false
 if(ok){x=p.x+6*sin(a);z=p.z-6*cos(a);break}
 }}
 Object.assign(e,{x,z,hp:health?.[i]??line[i]??0,maxHp:line[i]||0,angle:PI,attack:0,cool:.55+i*.38,walk:0,pace:0,flash:0,stun:0,fall:0})
 })
 }
 clearLine(){
 if(this.spar)return this.endSpar('trained')
 if(this.wave+1<this.battle.waves.length){
 this.wave++;this.p.hp=min(100,this.p.hp+15);this.deploy();this.events.push('reinforce')
 }else if(this.arena){this.step=this.targets.length;this.events.push('victory')}
 else this.next()
 }
 get target(){return this.targets[this.step]}
 get enemy(){return this.enemies.filter(e=>e.hp>0).sort((a,b)=>dist(a,this.p)-dist(b,this.p))[0]}
 get trainingNear(){return this.free&&!this.spar&&!this.racing&&dist(this.guide,this.p)<3.6}
 endSpar(result){
 this.spar=false;this.enemies[0].hp=0;this.p.hp=this.beforeSpar
 this.events.push(result)
 }
 get camp(){return !this.spar&&!this.racing&&this.camps.find(c=>dist(c,this.p)<3)}
 get canNavigate(){return this.free&&!this.racing&&!this.spar&&!this.climb&&!this.direction}
 warp(id){
 if(!this.canNavigate||!this.places.includes(id)||!this.found.includes(id))return false
 let [x,z]=sites[id];z+=this.areas.includes(id)?10:1
 if(this.solid(x,z))return false
 Object.assign(this.p,{x,z,angle:0,speed:0,walk:0,pace:0,jump:0,vy:0,dodge:0,attack:0})
 this.horse={x:x+(this.p.mounted?0:2.3),z,angle:0}
 this.yaw=0;this.pitch=.09;this.pin=null;this.travel=false;this.path=[];this.time+=9
 return true
 }
 setRoute(id){
 if(!this.canNavigate)return
 this.travel=false
 if(id===-1){this.pin=null;return}
 let [x,z]=sites[id]
 this.pin={x,z:id===6?z:z+4,id}
 this.path=this.route()
 if(!this.path.length&&dist(this.pin,this.p)>=3)this.pin=null
 }
 get goal(){if(this.spar)return this.enemy;if(this.racing)return course[this.gate];if(this.free)return this.pin;return this.target?.type==='fight'?this.enemy:this.target}
 get ladderNear(){
 return this.areas.find(i=>hypot(this.p.x-sites[i][0]+10.5,this.p.z-sites[i][1]-1.68)<2.6)
 }
 get near(){return this.target&&this.target.type!=='fight'&&dist(this.p,this.target)<(this.target.type==='climb'?2.55:3.3)}
 get friend(){return this.friends.find(e=>dist(this.p,e)<3)}
 snapshot(){let {x,z,hp,mounted,angle}=this.p;return {sealQuest:true,id:this.id,wave:this.wave,p:{x,z,hp,mounted,angle},yaw:this.yaw,time:this.time,horse:this.horse,step:this.step,coins:this.coins,found:this.found,enemies:this.enemies.map(e=>e.hp)}}
 solid(x,z,pad=.34,y=-100){
 if(this.coast&&z<2||abs(x)>this.limit||abs(z)>this.limit)return true
 if(!this.agra&&abs(x-river(z))<4.5&&!bridges.some(b=>abs(z-b)<2.05)&&y<0)return true
 return !!this.spatial.get(Math.floor(x/16)*64+Math.floor(z/16))?.some(b=>abs(x-b.x)<b.w+pad&&abs(z-b.z)<b.d+pad&&y<this.height(b.x,b.z)+b.h)
 }
 move(p,x,z){if(!this.solid(p.x+x,p.z))p.x+=x;if(!this.solid(p.x,p.z+z))p.z+=z}
 route(destination){
 let g=destination||this.goal,p=this.p
 if(!g||dist(g,p)<2)return []
 // Binary heap for the routing frontier. Leave enough room for the bridge turns.
 let q=[],seen=new Set()
 const stop=(x,z)=>(!this.stateworld&&!this.agra&&abs(x-river(z))<5.8&&!bridges.some(v=>abs(z-v)<=1))||this.solid(x,z,.56)
 function enqueue(x,z,prev,cost){
 let key=x*1100000+z
 if(seen.has(key)||stop(x,z))return
 if(prev&&x!==prev.x&&z!==prev.z&&(stop(prev.x,z)||stop(x,prev.z)))return
 let item={x,z,prev,cost,rank:cost+hypot(x-g.x,z-g.z)}
 seen.add(key)
 let i=q.length
 while(i>0){
 let j=(i-1)>>1
 if(q[j].rank<=item.rank)break
 q[i]=q[j];i=j
 }
 q[i]=item
 }
 for(let x=Math.floor(p.x)-1;x<=Math.ceil(p.x)+1;x++)for(let z=Math.floor(p.z)-1;z<=Math.ceil(p.z)+1;z++){
 if(hypot(x-p.x,z-p.z)>1.67||this.solid((x+p.x)*.5,(z+p.z)*.5))continue
 enqueue(x,z,null,hypot(x-p.x,z-p.z))
 }
 while(q.length&&(!this.stateworld||seen.size<50000)){
 let a=q[0],end=q.pop()
 if(q.length){
 let i=0
 while(2*i+1<q.length){
 let j=i*2+1
 if(j+1<q.length&&q[j+1].rank<q[j].rank)j++
 if(q[j].rank>=end.rank)break
 q[i]=q[j];i=j
 }
 q[i]=end
 }
 if(dist(a,g)<1.9){let path=[];while(a){path.unshift(a);a=a.prev}return path}
 for(let [x,z] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]])enqueue(a.x+x,a.z+z,a,a.cost+hypot(x,z))
 }return []
 }
 next(){this.step++;this.travel=false;this.events.push(this.target?'progress':'win')}
 act(k){
 let p=this.p
 if(this.direction)return
 if(this.free&&k==='e'&&this.trainingNear&&!this.climb){
 this.beforeSpar=p.hp;this.pin=null;this.spar=true;this.travel=false
 if(p.mounted)this.act('f')
 p.hp=100;Object.assign(this.enemies[0],{x:this.guide.x,z:this.guide.z,hp:6,walk:0,pace:0,cool:.8,attack:0,stun:0,flash:0})
 this.events.push('practice');return
 }
 if(this.spar&&k==='e'){this.endSpar('leave');return}
 if(this.spar&&['t','f','h'].includes(k))return
 if(this.free&&k==='t'&&!this.climb){
 this.travel=false;this.pin=null;this.racing=!this.racing;this.timer=0;this.gate=0
 if(this.racing){Object.assign(p,{x:0,z:30,angle:PI,mounted:true,crouch:false,speed:0,jump:0,vy:0});this.horse={x:p.x,z:p.z,angle:PI};this.yaw=PI;this.pitch=.15}
 return
 }
 if(k==='g'&&this.free&&(!this.pin||this.racing||this.spar))return
 if(k==='e'&&this.camp&&!this.climb&&!this.near&&!this.friend&&this.ladderNear===undefined){this.time+=65;p.hp=100;this.events.push('rest');return}
 if(this.climb){if(k==='e'||k==='g')this.direction=-1;return}
 if(this.near&&this.target.type==='climb'&&k==='e'&&p.mounted){this.act('f');return}
 if(k==='e'&&this.ladderNear!==undefined&&!p.mounted&&(!this.near||this.target.type==='climb')){
 let i=this.ladderNear;this.ladder=i;this.direction=1;this.travel=false;p.x=sites[i][0]-10.5;p.z=sites[i][1]+1.68;p.angle=0;this.yaw=0;this.pitch=.19;p.jump=p.vy=0;p.crouch=false;return
 }
 if(k==='g'){this.travel=!this.travel;this.path=this.travel?this.route():[];if(!this.path.length)this.travel=false}
 if(k==='e'){
 if(this.near){if(this.target.type==='stealth'&&!p.crouch){this.events.push('hide');return}
 if(this.step===0)this.events.push('talk');else this.next()}
 else if(this.friend)this.events.push('friend')
 else if(dist(p,this.horse)<3.5)this.act('f')
 }
 if(k==='h'&&!p.mounted){for(let a=0;a<7;a+=.6){let x=p.x+2*cos(a),z=p.z+2*sin(a);if(!this.solid(x,z)){this.horse={x,z,angle:p.angle};this.events.push('horse');break}}}
 if(k==='f'&&(p.mounted||dist(p,this.horse)<3.5)){
 p.mounted=!p.mounted;p.crouch=false;if(!p.mounted)this.act('h');this.events.push('ride')
 }else if(k==='f')this.events.push('call')
 if(k===' '&&!p.jump){p.vy=5.9;p.crouch=false}
 if(k==='c'&&!p.mounted)p.crouch=!p.crouch
 if(k==='q'&&!p.dodge&&!p.mounted){p.dodge=.55;this.events.push('dodge')}
 if(k==='j'&&!p.attack&&!p.block){
 p.combo=(p.combo+1)%3;p.attack=.44;let e=this.enemy;this.events.push('swing')
 if(e&&(this.step===1||this.spar)&&dist(e,p)<3.45){e.hp=max(0,e.hp-(e.stun>0?2:1));e.stun=0;this.shake=.09;p.angle=atan2(e.x-p.x,p.z-e.z);e.flash=.23;this.clash={x:e.x,z:e.z,age:0};this.events.push('hit');if(!e.hp)e.fall=.43;if(!this.enemy)this.clearLine()}
 }
 }
 tick(dt,k={}){
 let p=this.p;this.time+=dt;this.shake=max(0,this.shake-dt)
 if(!this.stateworld&&this.pin&&dist(p,this.pin)<2.85){this.events.push('arrived');this.lastPlace=this.pin.id;this.pin=null;this.travel=false}
 p.landing=max(0,p.landing-dt)
 if(this.clash){this.clash.age+=dt;if(this.clash.age>.32)this.clash=null}
 if(this.spar&&dist(this.guide,p)>14)this.endSpar('leave')
 if(this.racing){
 if(this.gate)this.timer+=dt
 if(p.mounted&&dist(p,this.goal)<2.65){
 if(++this.gate===course.length){this.racing=false;this.events.push('finish')}
 else this.events.push('gate')
 }
 }
 for(let a of this.deer){
 let d=dist(a,p)
 if(d>39)continue
 if(d<9){a.angle=atan2(a.x-p.x,p.z-a.z);a.pace=1}
 else a.pace=max(0,a.pace-dt*.54)
 if(a.pace){let step=dt*6.2*a.pace;this.move(a,step*sin(a.angle),-step*cos(a.angle));a.walk+=step*2}
 }
 if(this.guards.length&&this.target?.type==='stealth'){
 for(let [i,b] of this.guards.entries()){
 b.x=(i?1:-4)+2.7*sin(this.time*.94+i);b.walk=this.time*6;b.angle=cos(this.time*.94+i)>0?PI/2:-PI/2;b.pace=.6
 if(dist(b,p)<4.45&&(!p.crouch||p.mounted)){p.z=91;p.x=0;p.speed=0;this.travel=false;this.events.push('hide')}
 }
 }
 if(k.arrowleft||k.arrowright)this.yaw+=((+!!k.arrowright)-(+!!k.arrowleft))*dt*1.95
 this.pitch=clamp(this.pitch+((+!!k.arrowdown)-(+!!k.arrowup))*dt,-.12,.96)
 if(this.climb||this.direction){
 let top=this.ladder===1?8:6
 this.climb=clamp(this.climb+dt*this.direction*2.35,0,top)
 p.walk+=dt*6;p.pace=this.direction?.7:0
 if(this.climb===top&&this.target?.type==='climb')this.next()
 if(!this.climb||this.climb===top)this.direction=0
 return
 }
 p.attack=max(0,p.attack-dt);p.dodge=max(0,p.dodge-dt);p.block=!!k.k&&!p.attack
 p.guard=p.block?p.guard+dt:0
 p.brace+=(+p.block-p.brace)*(1-Math.exp(-dt*19))
 if(k.j)this.act('j')
 let f=(+!!k.w)-(+!!k.s),r=(+!!k.d)-(+!!k.a),length=hypot(f,r)
 if(!length&&k.stick){f=-k.stick.y;r=k.stick.x;length=min(1,hypot(f,r))}
 if(length)this.travel=false
 let a=this.yaw+atan2(r,f),moving=!!length
 if(this.travel){
 while(this.path.length&&dist(this.path[0],p)<.29)this.path.shift()
 let t=this.path[0]
 if(!t||this.near&&dist(p,this.goal)<2.1||this.target?.type==='fight'&&dist(p,this.enemy)<2.6)this.travel=false
 else{a=atan2(t.x-p.x,p.z-t.z);moving=true;this.yaw+=atan2(sin(a-this.yaw),cos(a-this.yaw))*min(1,dt*5)}
 }
 if(p.dodge>.29){moving=true;if(!length)a=this.yaw+PI}
 let speed=p.dodge>.29?9:p.block?1.9:p.crouch?1.95:p.mounted?(k.shift?14:k.alt?3:7.8):k.shift?6.75:3.55
 if(length&&p.dodge<=.29)speed*=min(1,length)
 const follow=(value,target,response)=>value+(target-value)*(1-Math.exp(-dt*response))
 if(moving){
 let delta=atan2(sin(a-p.angle),cos(a-p.angle))
 let rate=p.mounted?7.8:15
 p.angle+=delta*(1-Math.exp(-dt*rate));p.lean=follow(p.lean,clamp(delta,-1,1),9)
 }else p.lean=follow(p.lean,0,10)
 p.speed=follow(p.speed,moving?speed:0,p.dodge>.29?40:moving?(p.mounted?6:12):19)
 p.tuck=follow(p.tuck,+p.crouch,12)
 p.run=follow(p.run,clamp((p.speed-(p.mounted?7:3))/(p.mounted?6:3.4),0,1),9)
 p.pace=follow(p.pace,clamp(p.speed/2.5,0,1),14)
 if(p.speed>.045){
 let direction=moving&&(!p.mounted||this.travel)?a:p.angle
 let step=dt*p.speed,ox=p.x,oz=p.z
 this.move(p,sin(direction)*step,-cos(direction)*step)
 let actual=hypot(p.x-ox,p.z-oz)
 if(actual<step*.15){p.speed*=.52;p.pace*=.68}
 p.walk+=actual*(p.mounted?1.19-.32*p.run:3.55-1.24*p.run)
 }
 
 if(p.jump||p.vy){p.jump=max(0,p.jump+p.vy*dt);p.vy-=14*dt;if(!p.jump){p.vy=0;p.landing=.24}}
 if(p.mounted)this.horse={x:p.x,z:p.z,angle:p.angle}
 this.friends.forEach((b,i)=>{b.base??=b.x;let night=cos(this.time*.024-1.15)<-.45;b.x=b.base+(night?0:sin(this.time*.43+i)*1.8);b.angle=cos(this.time*.43+i)>0?PI/2:-PI/2;b.walk=this.time*4;b.pace=night?0:.45})
 for(let e of this.enemies)if(e.fall)e.fall=max(0,e.fall-dt)
 if((this.spar||this.target?.type==='fight')&&this.enemy&&(p.attack||p.block||this.arena&&!length)){
 let e=this.enemy,look=atan2(e.x-p.x,p.z-e.z)
 if(dist(e,p)<9)this.yaw+=atan2(sin(look-this.yaw),cos(look-this.yaw))*min(1,dt*3.9)
 if(p.block&&!moving)p.angle=look
 }
 if(this.step===1||this.spar)for(let e of this.enemies){
 if(!e.hp)continue
 if(e.stun>0){e.stun=max(0,e.stun-dt);e.pace=0;continue}
 e.cool-=dt;e.flash=max(0,(e.flash||0)-dt);let d=dist(e,p)
 e.angle=atan2(p.x-e.x,e.z-p.z);e.pace=0
 if(e.attack>0){
 e.attack=max(0,e.attack-dt)
 if(!e.attack&&d<2.85&&p.dodge<=.22){this.shake=p.block?.04:.16;if(p.block)this.clash={x:p.x,z:p.z,age:0};p.hp=max(0,p.hp-(p.block?0:e.maxHp>=4?19:14));if(p.block&&p.guard<=.24){e.stun=1.3;e.cool=.6;this.parries++;this.events.push('parry')}
 else this.events.push(p.block?'block':'hurt');if(!p.hp){if(this.spar)this.endSpar('lost');else this.events.push('dead');return}}
 }else if(d<(this.arena?25:10)&&d>1.8){
 let speed=e.maxHp>=4?2.94:2.35,arc=this.battle&&this.enemies.every(u=>u.hp)&&d<5?(e===this.enemies[0]?-.37:.37):0
 this.move(e,sin(e.angle+arc)*dt*speed,-cos(e.angle+arc)*dt*speed);e.pace=1;e.walk+=dt*7}
 else if(d<=1.8&&e.cool<=0){e.attack=e.maxHp>=4?.46:.54;e.cool=e.maxHp>=4?1.25:1.65}
 }
 this.loot.forEach((l,i)=>{if(!this.coins.includes(i)&&dist(l,p)<1.8){this.coins.push(i);p.hp=min(100,p.hp+25);this.events.push('coin')}})
 for(let i of this.places)if(!this.found.includes(i)&&hypot(p.x-sites[i][0],p.z-sites[i][1])<14){this.found.push(i);this.events.push('discover')}
 }
}
