import {weather} from './elements.js'
import {settlement} from './settlements.js'
import * as T from './three.js'
import {group,mesh,cyl,box,ball,horse,batch,soldier} from './models.js'
import {maharaj} from './maharaj.js'
import {waterFort} from './journey.js'
import {surf as S} from './surface.js'
import {dist} from './sim.js'
const {PI,sin,cos,hypot,abs,max,min,floor}=Math
function flag(o,x,y,z,flags){
 cyl(o,0x573624,x,y+3,z,.065,.115,6)
 let g=new T.PlaneGeometry(1,1,9,2),m=new T.MeshBasicMaterial({color:0xf95605,side:T.DoubleSide})
 let a=mesh(group(o),g,m,x,y+3.1,z);flags.push(a)
}
function landmark(scene,s,flags){
 let m=s.site,o=group(scene,m.x,s.height(m.x,m.z),m.z),stone=S.basalt
 function ashlar(mat,x,y,z,w,h,d,axis=0){
 let geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv
 for(let j=0;j<uv.count;j++){
 let side=floor(j/4)
 uv.setXY(j,uv.getX(j)*max(1,(side<2?d:w)/7),uv.getY(j)*max(1,(side===2||side===3?d:h)/6))
 }
 let q=mesh(o,geo,mat,x,y,z);q.rotation.y=axis;return q
 }
 function crenels(x,z,u,v,h){
 let l=hypot(x-u,z-v),n=Math.ceil(l/2.6),angle=Math.atan2(z-v,u-x)
 for(let i=0;i<n;i++){let a=(i+.5)/n;box(o,stone,x+(u-x)*a,h+.53,z+(v-z)*a,1.6,1.37,1.47).rotation.y=angle}
 }
 for(let {x,z,u,v,w,h} of m.plan.lines){
 let l=hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
 ashlar(stone,(x+u)/2,h/2-1,(z+v)/2,l+.2,h+2,w,a)
 ashlar(stone,(x+u)/2,h-.56,(z+v)/2,l,.52,w+.5,a)
 crenels(x,z,u,v,h)
 }
 for(let {x,z,r,h} of m.plan.towers){
 if(m.village){
 for(let i=0;i<18;i++){
 let a=2*PI*i/18
 box(o,S.stone,x+r*sin(a),.55,z+r*cos(a),.66,1.1,.47).rotation.y=a
 }
 cyl(o,0x285459,x,.37,z,r-.2,r-.2,.06,24);continue
 }
 let g=new T.CylinderGeometry(r*.94,r,h+2.5,24),q=g.attributes.uv
 for(let j=0;j<q.count;j++)q.setXY(j,q.getX(j)*max(1,Math.round(.54*r)),q.getY(j)*h*.09)
 mesh(o,g,stone,x,h/2-1.25,z)
 for(let y of [h-1,h-.25])cyl(o,stone,x,y,z,r+.06,r,.34,24)
 let n=Math.ceil(r*2.74)
 for(let j=0;j<n;j++){
 let a=j*2*PI/n
 box(o,stone,x+.9*r*sin(a),h+.59,z+.9*r*cos(a),1.5,1.39,1.05).rotation.y=a
 if(j%2===0)box(o,0x241810,x+(r*.967+.06)*sin(a),h-2.6,z+(r*.967+.06)*cos(a),.31,1.06,.23).rotation.y=a
 }
 }
 for(let [idx,{x,z,height:h,span:w}] of m.plan.gates.entries()){
 let a=w*.5,b=h*.47
 for(let d of [-1,1]){
 ashlar(stone,x+d*(a+2.45),h/2-.5,z,5,h+1,5)
 for(let y of [b-.35,h-.33])ashlar(S.floor,x+d*(a+2.45),y,z,5.35,.42,5.55)
 ashlar(S.silk,x+d*(a+2.3),h*.61,z+2.6,1.68,h*.52,.09)
 for(let y of [h*.36,h*.39])box(o,0xdf993d,x+d*(a+2.3),y,z+2.68,1.73,.12,.1)
 for(let j=0;j<5;j++)ashlar(S.leather,x+d*(a-.1),b/2,z-2+j,.21,b,.99)
 }
 let rise=min(a,h*.34)
 for(let j=0;j<25;j++){
 let t=(j+.5)/25*2-1,v=Math.sqrt(1-t*t)
 ashlar(stone,x+a*t,(b+rise*v+h)/2,z,w/25+.03,h-b-rise*v,5)
 }
 for(let j=0;j<23;j++){
 let t=(j+.5)/23*PI
 box(o,S.floor,x+a*cos(t),b+rise*sin(t),z+2.57,a*.15,.63,.54).rotation.z=t-PI*.5
 }
 ashlar(stone,x,h-.54,z,w+10,.68,5.7)
 crenels(x-a-5,z,x+a+5,z,h)
 if(idx===0||m.style==='triangle'&&idx===6){
 // Open teak doors, recessed uprights, bronze studs and a raised stone surround.
 for(let d of [-1,1]){
 let u=x+d*(a-.25)
 ashlar(S.leather,u,b*.49,z,.43,b,5.2)
 for(let j=0;j<7;j++)for(let v of [-2,-1,0,1,2])ball(o,0xbf8447,u-.25*d,b*(j+.45)/7,z+v,.095,.095,.095,6)
 ashlar(S.floor,x+d*(a+.22),b*.5,z+2.57,.58,b,.48)
 ashlar(S.patka,x+d*(a+1.18),b+.62,z+2.86,1.18,b,.12)
 for(let k=0;k<2;k++)box(o,0xd6953b,x+d*(a+1.18),b*.5+.76+k*.23,z+2.98,1.21,.1,.12)
 }
 }
 if(idx===0||m.style==='court'||m.style==='triangle'&&idx===6)flag(o,x,h-(m.style==='triangle'?z*.145:0),z,flags)
 if(m.style==='court'&&idx===1){ashlar(S.arches,x,h+2.6,z,w+9,5.22,5);ashlar(S.tile,x,h+5.45,z,w+10,.55,6)}
 }
 for(let [x,z,w,d] of m.plan.pools){
 ashlar(stone,x,.23,z,w+1,.65,d+1);box(o,0x285953,x,.57,z,w,.04,d)
 }
 for(let {x,z,w,d,h,kind} of m.plan.buildings){
 let store=kind==='grain',market=kind==='market',hall=kind==='court'||kind==='hall'
 ashlar(stone,x,.32,z,w+1,.97,d+1)
 box(o,store?stone:hall||market?S.arches:S.house,x,h/2+.41,z,w,h,d)
 if(store){
 for(let i=-1;i<2;i++)ashlar(S.leather,x+i*w*.28,2.33,z+d/2,3,4.65,.3)
 for(let j=0;j<=6;j++)ashlar(stone,x-w/2+w*j/6,h/2,z,1.45,h,d+2)
 ashlar(S.floor,x,h+.78,z,w+2,.69,d+2)
 }else{
 for(let a of [-1,1])ashlar(S.tile,x,h+1.34,z+d*.275*a,w+2,.36,d*.62).rotation.x=a*.31
 if(!market&&kind!=='home'){
 for(let i=0;i<=6;i++)cyl(o,0x64402a,x-w/2+w*i/6,h*.45,z+d/2+1,.16,.24,h*.91,10)
 ashlar(S.tile,x,h*.925,z+d/2+1.4,w+1,.27,3.7).rotation.x=.22
 flag(o,x,h+2.4,z,flags)
 }
 }
 if(kind==='shrine')for(let j=0;j<6;j++)cyl(o,S.floor,x,h+2.4+j*1.26,z,4.6-j*.78,5.5-j*.8,1.5,8)
 if(kind==='court'){
 box(o,S.silk,x,.89,z+15,4,.08,12)
 box(o,S.zari,x,2.35,z+10,3,3,.54)
 box(o,0x942108,x,1.35,z+11,3,.88,1.5)
 }
 }
 settlement(o,m)
 batch(o)
 // Conform the seven gate approach to the uphill path.
 if(m.style==='triangle')for(let part of o.children){
 if(!part.isMesh)continue
 let v=part.geometry.attributes.position
 for(let j=0;j<v.count;j++)v.setY(j,v.getY(j)-.145*max(0,min(166,v.getZ(j))))
 part.geometry.computeVertexNormals();part.geometry.computeBoundingSphere()
 }
 return o
}
// Follow the player with a fixed pool of ground meshes. Only the newly exposed strips are resampled.
export function landscape(s,scene,camera,low){
 let body=maharaj(scene),mount=horse(scene),guard=soldier(scene,1)
 let effects=weather(s,scene,low)
 let contact=soldier(scene,3)
 let people=Array.from({length:low?4:7},(_,i)=>soldier(scene,i%2?3:1))
 body.outfit(s.outfit)
 let marker=null,flags=[],built,units=[],last='',sea
 const width=64,n=low?5:7,grid=low?14:22
 scene.fog.far=low?172:230
 for(let i=0;i<n*n;i++){
 let geo=new T.PlaneGeometry(width,width,grid,grid);geo.rotateX(-PI/2)
 let uv=geo.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*4,uv.getY(j)*4)
 let a=mesh(scene,geo,S.grass)
 a.castShadow=false;units.push({a,deco:group(scene)})
 }
 let seaPlane=mesh(scene,new T.PlaneGeometry(590,590),new T.MeshStandardMaterial({color:0x32667c,roughness:.47}));seaPlane.rotation.x=-PI/2
 const shade=new T.MeshBasicMaterial({color:0x23170c,transparent:true,opacity:.56,depthWrite:false})
 shade.userData.shadow=true
 let shadow=mesh(scene,new T.CircleGeometry(.52,20),shade);shadow.rotation.x=-PI/2
 let trees=[]
 for(let i=0;i<(low?90:166);i++){
 let o=group(scene),h=3+(i%7)*.61
 cyl(o,0x563419,0,h*.31,0,.16,.35,h*.62,7)
 for(let d=0;d<3;d++)mesh(o,new T.PlaneGeometry(h*1.5,h*1.31),i%2?S.mango:S.oak,0,h*.66,0).rotation.y=PI*d/3
 trees.push(o)
 }
 let strays=[]
 for(let i=0;i<90;i++){
 let q=mesh(scene,new T.PlaneGeometry(1.1,1.03),i%3?S.tuft:S.bush);strays.push(q)
 }
 function renew(){
 let p=s.p,m=s.site
 let ix=Math.floor(p.x/width),iz=Math.floor(p.z/width),r=n>>1
 let id=ix+':'+iz+':'+m.id
 if(last===id)return
 let change=built!==m.id
 last=id;built=m.id;sea=waterFort(m)&&dist(m,p)<m.plan.extent+240
 if(change||dist(p,m)>m.plan.extent+390){
 if(marker){marker.traverse(q=>{if(q.isMesh)q.geometry.dispose()});marker.removeFromParent();marker=null;flags=[]}
 }
 if(!marker&&dist(p,m)<m.plan.extent+330)marker=landmark(scene,s,flags)
 for(let i=ix-r;i<=ix+r;i++)for(let j=iz-r;j<=iz+r;j++){
 let {a}=units[((i%n+n)%n)*n+(j%n+n)%n]
 let x=(i+.5)*width,z=(j+.5)*width
 if(!change&&a.position.x===x&&a.position.z===z)continue
 let g=a.geometry,v=g.attributes.position,h=s.height(x,z)
 a.position.set(x,h,z)
 a.material=m.fort&&hypot(m.x-x,m.z-z-55)<m.plan.extent?(abs(m.x-x)<53||sea?S.floor:S.road):h<25?S.road:S.grass
 for(let l=0;l<v.count;l++)v.setY(l,s.height(x+v.getX(l),z+v.getZ(l))-h)
 v.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
 // Deterministic tree belts shared between neighbouring cells.
 let k=0
 for(let i=ix-r;i<=ix+r;i++)for(let j=iz-r;j<=iz+r;j++)for(let a=0;a<3;a++){
 let o=trees[k++],x=(i+.5+.48*sin(i*47+j*17+a*8))*width,z=(j+.5+.45*cos(i*31+j*7+a))*width
 o.visible=hypot(x-m.x,z-m.z+55)>m.plan.extent+2&&!sea
 if(o.visible)o.position.set(x,s.height(x,z)-.35,z)
 }
 for(;k<trees.length;k++)trees[k].visible=false
 }
 let bx,bz
 return time=>{
 let p=s.p,m=s.site
 renew()
 let x=Math.round(p.x/14),z=Math.round(p.z/14)
 if(x!==bx||z!==bz){
 bx=x;bz=z
 strays.forEach((a,j)=>{
 let u=x*14+cos(j*17+x)*34,v=z*14+sin(j*9+z)*34
 a.visible=dist(m,{x:u,z:v})>m.plan.extent&&!sea
 a.position.set(u,s.height(u,v)+.4,v)
 })
 }
 for(let o of strays)if(o.visible)o.rotation.y=-s.yaw
 for(let a of flags){
 let v=a.geometry.attributes.position
 for(let i=0;i<v.count;i++){
 let u=i%10/9,t=floor(i/10)/2
 v.setXYZ(i,4.8*u,2.8-2.44*t*(1-u)+.2*u*sin(6*u-time*3),.64*u*sin(9*u-time*4))
 }
 v.needsUpdate=true;a.frustumCulled=false
 }
 let leg=s.leg
 contact.visible=!!leg&&dist(leg,p)<85
 if(contact.visible)contact.pose({x:leg.x,z:leg.z,angle:Math.atan2(p.x-leg.x,leg.z-p.z)},s.height(leg.x,leg.z),time)
 for(let j=0;j<people.length;j++){
 let dwell=m.fort&&m.style!=='court'
 let u=time*(.18+.011*j)+j*9.1
 let x=m.x+(j%2?1:-1)*(dwell?2.65:4.8+j*.28),z=m.z+(dwell?10+5*sin(u):12-16*j+8*sin(u))
 let who=people[j]
 who.visible=!s.engaged&&(!dwell||j<2)&&Math.hypot(p.x-x,p.z-z)<51&&!s.solid(x,z,.32)
 if(who.visible)who.pose({x,z,angle:cos(u)>0?PI:0,walk:sin(u)*19,pace:Math.abs(cos(u))*.61},s.height(x,z),time)
 }
 guard.visible=!s.watch&&m.fort&&dist(m,p)<60
 if(guard.visible)guard.pose({x:m.x-3,z:m.z+6,angle:PI},s.height(m.x-3,m.z+6),time)
 seaPlane.visible=sea
 seaPlane.position.set(p.x,.09*sin(time),p.z)
 body.pose(p,s.height(p.x,p.z),time)
 shadow.position.set(p.x,s.height(p.x,p.z)+.065,p.z)
 shadow.scale.set(p.mounted?1.64:1.18,p.mounted?2.63:1.12,1);shadow.rotation.z=p.angle
 mount.visible=dist(p,s.horse)<100
 if(mount.visible)mount.pose(s.horse,s.height(s.horse.x,s.horse.z)+(p.mounted?p.jump:0),p.walk,p.mounted?p.pace:0)
 effects(time,[mount,guard,contact,...people])
 }
}
