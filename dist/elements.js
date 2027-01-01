import * as T from './three.js'
import {group,mesh,box,ball,cyl,stick,batch,soldier} from './models.js'
import {surf as S} from './surface.js'
import {dist} from './sim.js'
const {sin,cos,PI,max,min}=Math
const glow=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
export function weather(s,scene,low){
 const sparks=group(scene),fire=glow(0xffb13d),hot=glow(0xffef99)
 for(let i=0;i<26;i++)mesh(sparks,new T.OctahedronGeometry(.03),i%2?hot:fire)
 let birds=[]
 for(let j=0;j<7;j++){
 let o=group(scene)
 for(let f of [-1,1]){
 let wing=group(o)
 ball(wing,0x211a14,f*.39,0,0,.45,.024,.14,6)
 ball(wing,0x271b16,f*.93,.043,.07,.29,.016,.081,6)
 }
 birds.push(o)
 }
 const drizzle=group(scene),drops=[]
 let rainMat=glow(0x98b0be)
 let g=new T.PlaneGeometry(.012,.49)
 for(let j=0;j<(low?170:385);j++){
 let a=mesh(drizzle,g,rainMat);a.castShadow=false;a.rotation.z=-.21;drops.push(a)
 }
 const grit=group(scene)
 for(let j=0;j<20;j++)mesh(grit,new T.IcosahedronGeometry(.029,0),j%2?0x987148:0xd2a261)
 const shade=new T.MeshBasicMaterial({color:0x1c1108,transparent:true,opacity:.5,depthWrite:false})
 shade.userData.shadow=true
 const shadeGeo=new T.CircleGeometry(1,14)
 function shadow(){
 let o=mesh(scene,shadeGeo,shade);o.rotation.x=-PI/2;o.castShadow=false;return o
 }
 let shades=Array.from({length:13},shadow)
 let raiders=s.watch?[soldier(scene,2),soldier(scene,2)]:[]
 const props=[]
 let lamp=new T.PointLight(0xff9a33,17,13);scene.add(lamp)
 for(let [i,b] of (s.objectives||[]).entries()){
 if(b.type==='fight')continue
 let {x,z}=b.prop||b
 let o=group(scene,x,s.height(x,z),z)
 if(b.type==='flame'){
 for(let d of [0,2.09,4.18])stick(o,0x57351d,[.4*cos(d),0,.4*sin(d)],[.21*cos(d),1.38,.21*sin(d)],.067)
 cyl(o,0x32271e,0,1.32,0,.49,.25,.42,16)
 cyl(o,0xc38132,0,1.52,0,.51,.51,.06,16)
 }else{
 box(o,S.leather,0,.44,0,1,.88,.81)
 for(let d of [-1,1])box(o,0xa57543,d*.31,.44,0,.068,.9,.825)
 if(b.type==='flag'){
 cyl(o,0x613d21,0,1.84,0,.05,.08,3.69)
 let silk=new T.BufferGeometry()
 silk.setAttribute('position',new T.Float32BufferAttribute([0,3.61,0,0,2.51,0,2.05,3.22,0],3))
 mesh(o,silk,glow(0xf06914))
 }
 }
 batch(o)
 let item=group(o)
 if(b.type==='flame'){
 for(let j=0;j<8;j++){
 let h=mesh(item,new T.SphereGeometry(.16,7,7),j%2?hot:fire,.18*cos(j*2),.16,.18*sin(j*2))
 let v=h.geometry.attributes.position
 for(let n=0;n<v.count;n++){
 let u=v.getY(n)/.16,r=1-.65*u
 v.setXYZ(n,v.getX(n)*r+.08*u*u,v.getY(n)*(1.5+j*.23),v.getZ(n)*r)
 }
 h.rotation.y=2*j;h.rotation.z=.24*cos(j*2);h.castShadow=false
 }
 item.position.y=1.62
 }else{
 cyl(item,0xffdda7,0,0,0,.102,.103,.76,16).rotation.z=PI/2
 cyl(item,0xa33914,0,0,0,.111,.111,.12,16).rotation.z=PI/2
 ball(item,0xc0934f,0,0,.09,.076,.082,.057)
 item.position.y=.99
 }
 if(b.type==='flame'){
 for(let n=0;n<12;n++){
 let c=mesh(item,new T.OctahedronGeometry(.021),n%2?hot:fire);c.castShadow=false
 }
 }else batch(item)
 props.push({o,item,b,i})
 }
 return (time,locals)=>{
 let p=s.p,y=s.height(p.x,p.z)
 raiders.forEach((a,i)=>{
 let e=s.enemies[i]
 a.visible=!!(e&&(e.hp>0||e.fall>0))
 if(!a.visible)return
 a.pose(e,s.height(e.x,e.z),time);a.rotation.x=0
 if(e.fall)a.rotateX(1.44*(1-e.fall/.43))
 a.scale.setScalar(e.maxHp>=4?1.1:1)
 })
 let closest=14;lamp.visible=false
 for(let {o,item,b,i} of props){
 let d=dist(p,b)
 o.visible=d<165
 if(b.type==='flame'){
 item.visible=i<s.index
 item.scale.y=1+.17*sin(12*time)+.19*sin(time*19)
 item.rotation.y=.7*time
 if(item.visible&&o.visible)item.children.forEach((a,n)=>{
 if(n<8){
 a.scale.y=.93+.29*sin(time*13+n*7)+.12*sin(time*23+n)
 a.rotation.z=.27*sin(time*8+n)
 }else{
 let phase=(time*(.57+.031*n)+.618*n)%1
 a.position.set(.24*cos(time+n)+phase*.36,phase*1.7+.24,.15*sin(time+2*n))
 a.scale.setScalar(1-phase)
 }
 })
 if(item.visible&&d<closest){closest=d;lamp.visible=true;lamp.position.copy(o.position);lamp.position.y+=2;lamp.intensity=26+4*cos(time*14)}
 }else item.visible=i>=s.index
 }
 if(!lamp.visible&&s.watch?.sky==='night'){
 lamp.visible=true;lamp.position.set(p.x+1.9,y+3.5,p.z+1);lamp.intensity=13
 }
 for(let [j,a] of shades.entries()){
 let actor=j<locals.length?locals[j]:raiders[j-locals.length]
 a.visible=!!actor?.visible&&!(j===0&&p.mounted)
 if(!a.visible)continue
 let {x,z}=actor.position
 a.position.set(x,s.height(x,z)+.068,z)
 a.scale.set(j?.59:.88,j?.54:1.41,1)
 a.rotation.z=j?0:s.horse.angle
 }
 let rain=s.watch?s.watch.sky==='rain':sin(time*.052-2)>.72
 drizzle.visible=rain
 if(rain){
 drizzle.position.set(p.x,y,p.z);drizzle.rotation.y=-s.yaw
 for(let [i,a] of drops.entries()){
 let q=(time*(1.02+i%5*.067)+i*.0868)%1
 a.position.set(12*sin(i*23.41)-2.55*q,12-13*q,5-20*((.618*i)%1))
 }
 }
 for(let j=0;j<birds.length;j++){
 let a=j*.48+time*.163,o=birds[j]
 o.visible=!rain&&s.watch?.sky!=='night'
 o.position.set(p.x+cos(a)*34,19+y+sin(2*a)*2+j,p.z+sin(a)*29-15)
 o.rotation.y=PI-a
 o.children.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.14+.4*sin(time*4.2+j)**3))
 }
 sparks.visible=!!s.clash
 if(s.clash){
 let {x,z,age:t}=s.clash;sparks.position.set(x,s.height(x,z)+1.22,z)
 sparks.children.forEach((a,i)=>{
 let r=t*(1.9+i%5),b=i*2.399
 a.position.set(r*cos(b),t*(3+4*sin(i*17)-15*t),.66*r*sin(b))
 a.rotation.z=b+t*7;a.scale.set(.64,max(0,4-13*t),.66)
 })
 }
 grit.visible=!rain&&p.speed>4.5&&!p.jump
 if(grit.visible){
 grit.position.set(p.x,y,p.z);grit.rotation.y=-p.angle
 grit.children.forEach((a,i)=>{
 let q=(time*2+i*.618)%1
 a.position.set(.18*cos(i*2.39)*(1+q),q*.53,.36+q*1.84)
 a.scale.setScalar((1-q)*(p.mounted?1.4:.8))
 })
 }
 }
}
