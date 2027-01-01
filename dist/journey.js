import {walk} from './walks.js'
import {stops} from './relay.js'
import {markers,closest,districtAt,altitude} from './geography.js'
import {Campaign,clamp,dist} from './sim.js'
const {abs,sin,cos,min,max,hypot}=Math
const smooth=n=>(n=clamp(n,0,1),n*n*(3-2*n))
export const waterFort=m=>['isle','hidden','shore'].includes(m?.style)
// Local fort plans use a walkable interpretation of the key features.
// Store wall centre lines once for both the renderer and collisions.
export function plan(m){
 const lines=[],towers=[],gates=[],buildings=[],pools=[]
 let wall=(x,z,u,v,h=7,w=3)=>lines.push({x,z,u,v,h,w})
 let tower=(x,z,r=6,h=11)=>towers.push({x,z,r,h})
 let gate=(x,z,height=11,span=10)=>gates.push({x,z,height,span})
 let house=(x,z,w,d,h,kind)=>buildings.push({x,z,w,d,h,kind})
 let outline=pts=>{for(let i=1;i<pts.length;i++)wall(...pts[i-1],...pts[i]);for(let [x,z] of pts.slice(1,-1))tower(x,z)}
 let style=m.style,sea=waterFort(m)
 if(m.village){
 const rows=3+m.ref%3
 for(let j=0;j<rows;j++)for(let d of [-1,1]){
 let a=m.ref+j*79+d*7,w=7+Math.abs(a%4),z=10-18*j+2*sin(a)
 let x=d*(15+4*(.5+.5*cos(a)))
 house(x,z,w,8+a%3,m.kind==='hill'?3.6:3.2+(a%4)*.24,j===0?'market':'home')
 if((a%3===0||j===1)&&m.kind!=='hill')house(d*38,z+1,9,7,3.1,'home')
 }
 house(0,-18*rows,13,10,5,m.ref%2?'shrine':'hall')
 tower(-6,-28,1.7,1)
 return {lines,towers,gates,buildings,pools,extent:123,entry:33}
 }
 if(!m.fort){
 let rows=3+m.id%4
 for(let j=0;j<rows;j++)for(let d of [-1,1]){
 let w=7+(j*3+m.id)%6
 house(d*(11+w/2),12-19*j,w,10,4+(j+m.id)%2*3,j%3===0?'market':'house')
 }
 house(0,-19*rows,24,14,8,'hall')
 pools.push([26,-9,10,18])
 return {lines,towers,gates,buildings,pools,extent:150,entry:39}
 }
 let shape={
 triangle:[[55,-24],[33,-100],[9,-189],[-27,-126],[-53,-47]],
 court:[[79,8],[98,-82],[54,-184],[-34,-212],[-93,-145],[-77,-58],[-115,-29]],
 wings:[[69,6],[166,-53],[117,-64],[59,-61],[25,-150],[-33,-134],[-60,-83],[-183,-63],[-151,-28],[-58,-39]],
 tail:[[44,-14],[56,-96],[26,-129],[-56,-111],[-171,-158],[-205,-145],[-87,-84],[-51,-61],[-44,-5]],
 tier:[[69,-22],[56,-136],[6,-167],[-42,-141],[-79,-52],[-54,-17]],
 grain:[[128,-13],[118,-164],[37,-187],[-86,-172],[-119,-75],[-97,-19]],
 ridge:[[44,-8],[85,-117],[52,-190],[7,-176],[-12,-114],[-48,-84],[-38,-26]],
 twin:[[67,12],[135,-47],[90,-144],[3,-98],[-90,-149],[-142,-52],[-65,11]],
 hidden:[[80,7],[98,-30],[89,-85],[39,-120],[-46,-101],[-102,-58],[-83,8]],
 isle:[[55,0],[65,-54],[24,-95],[-58,-88],[-69,-31],[-41,9]],
 shore:[[58,16],[81,-57],[49,-145],[-61,-131],[-86,-44],[-56,19]],
 cone:[[87,-7],[94,-99],[56,-143],[-25,-160],[-101,-80],[-84,-12]],
 plateau:[[78,-5],[103,-74],[39,-139],[-61,-112],[-98,-34],[-62,6]]
 }[style]
 // Keep the entrances human-sized. Expand each plateau in proportion to the surrounding property.
 const factor=m.ha?1+Math.sqrt(m.ha)*.058:1.19
 shape=shape.map(([x,z])=>[x*factor,z*factor])
 let extent=max(...shape.map(([x,z])=>hypot(x,z+55)))+34
 outline([[5,0],...shape,[-5,0]])
 if(style==='triangle'){
 let bend=[0,-8,-20,-21,-9,0,0]
 for(let i=0;i<7;i++){
 let z=i*23,x=bend[i]
 gate(x,z,12-i*.63,8)
 for(let d of [-1,1]){
 wall(x+d*4,z,x+d*13,z,7-i*.39)
 if(i<6)wall(x+d*13,z,bend[i+1]+d*13,z+23,5-i*.3)
 if(i%2===0)tower(x+d*13,z,4.1,9-i*.41)
 }}
 house(0,-171,15,20,9,'birth');pools.push([-19,-84,15,34],[19,-84,15,34])
 return {lines,towers,gates,buildings,pools,extent:312,entry:173}
 }
 for(let d of [-1,1])tower(d*12,0,7,style==='court'?18:sea?10:13)
 gate(0,0,style==='court'?17:sea?9:12)
 if(style==='court'){
 for(let d of [-1,1])for(let i=0;i<22;i++)house(18*d,-32-8*i,13,7.8,4,'market')
 gate(0,-230,18,12);for(let d of [-1,1])wall(d*6,-230,d*77,-230,11)
 house(0,-291,38,21,10,'court');pools.push([-81,-158,48,77]);tower(-217,-68,10,18)
 house(53,-287,16,25,9,'hall');house(-61,-295,16,19,9,'hall');house(8,-375,15,17,7,'shrine')
 }else if(style==='grain'){
 for(let i=1;i<3;i++){gate(0,-21*i,12-i);for(let d of [-1,1])wall(5*d,-21*i,34*d,-21*i)}
 for(let i=-1;i<=1;i++)house(i*47,-184,33,73,12,'grain')
 }else if(style==='wings'){
 for(let i=0;i<3;i++)wall(-105,-88-i*10,-274,-81-i*10,5+i)
 tower(0,-137,29,34);gate(0,-76,13);house(-33,-65,12,16,7,'shrine');pools.push([30,-43,19,28])
 }else if(style==='tier'){
 for(let d of [-1,1])wall(d*5,-63,d*58,-63,10)
 gate(0,-63,14);tower(-34,-88,10,23);house(14,-113,18,20,9,'shrine')
 }else if(style==='twin'){
 for(let d of [-1,1]){tower(77*d,-79,16,26);house(51*d,-67,15,19,8,'hall')}
 }else if(style==='cone'){
 tower(0,-89,35,37);tower(0,-89,17,58);tower(44,-51,4,38)
 }else if(sea){
 if(style==='hidden'){tower(-3,18,8,10);wall(-43,18,-4,18,8)}
 for(let d of [-1,1]){tower(44*d,-20,7,10);house(d*25,-57,13,18,6,'house')}
 pools.push([0,-39,10,12])
 }else{
 if(style==='tail')for(let i=0;i<3;i++)gate(0,-17*(i+1),10-i)
 house(5,-83,18,18,7,style==='ridge'?'shrine':'hall')
 pools.push([21,-35,14,24])
 if(style==='ridge')tower(29,-132,11,16)
 }
 return {lines,towers,gates,buildings,pools,extent,entry:style==='hidden'?55:40}
}
export class Journey extends Campaign{
 constructor(save={}){
 super(0,{step:2})
 this.free=this.stateworld=true;this.time=save.time??23
 this.targets=[];this.areas=[];this.places=[];this.camps=[];this.friends=[];this.deer=[];this.blocks=[];this.trees=[];this.loot=[]
 this.tour=save.tour??null;this.relay=save.relay??null;this.limit=500000;this.found=save.found||[];this.pin=save.pin||null
 let at=save.at??markers[0],m=closest(at),p=this.p
 if(at.id>=0){Object.assign(p,{x:m.x,z:m.z+plan(m).entry});this.yaw=0}
 else Object.assign(p,{x:at.x,z:at.z,angle:at.angle||0,mounted:!!at.mounted})
 this.yaw=save.yaw??0;this.pitch=.125
 this.refresh()
 if(this.solid(p.x,p.z)){p.x=m.x;p.z=m.z+this.site.plan.entry}
 this.horse={x:p.x-2,z:p.z+1,angle:.32}
 }
 get trainingNear(){return false}
 get canNavigate(){return false}
 refresh(){
 let m=closest(this.p)
 this.site={...m,plan:plan(m),level:waterFort(m)?6:max(9,altitude(m.x,m.z))}
 if(this.tour&&this.tour.id!==m.id)this.tour=null
 this.waypoints=m.fort?walk(this.site):[]
 this.district=districtAt(this.p)
 this.anchor={x:this.p.x,z:this.p.z}
 this.blocks=[]
 let a=this.site
 if(dist(a,this.p)<a.plan.extent+420){
 for(let t of a.plan.towers)this.box(a.x+t.x,a.z+t.z,2*t.r,2*t.r,t.h)
 for(let t of a.plan.buildings)this.box(a.x+t.x,a.z+t.z,t.w,t.d,t.h)
 for(let t of a.plan.lines){
 let n=Math.ceil(hypot(t.u-t.x,t.v-t.z)/3)
 for(let j=0;j<n;j++)this.box(a.x+t.x+(t.u-t.x)*j/n,a.z+t.z+(t.v-t.z)*j/n,3,3,t.h)
 }}
 }
 height(x,z){
 let m=this.site,r=hypot(x-m.x,z-m.z+55)
 let base=altitude(x,z)
 let ripple=sin(x*.058+z*.032)*1.1+cos(z*.047-x*.009)*.79+sin(x*.018-z*.024)*2.4
 if(r<m.plan.extent+230){
 let t=smooth((r-m.plan.extent)/210)
 if(waterFort(m))return 6-8*smooth((r-m.plan.extent+18)/21)
 let h=m.level
 if(m.fort)h+=35
 if(m.style==='triangle')h-=.145*clamp(z-m.z,0,166)
 return h*(1-t)+(base+ripple)*t
 }
 return base+ripple
 }
 solid(x,z,pad=.35,y=-5000){
 let a=this.site,X=x-a.x,Z=z-a.z
 if(abs(x)>499900||z< -369900||z>409900)return true
 let r=hypot(X,Z+55)
 if(waterFort(a)&&r>a.plan.extent-6&&r<a.plan.extent+230)return true
 if(r>a.plan.extent+5)return false
 let h=y-this.height(x,z),{towers,buildings,gates,lines,pools}=a.plan
 if(towers.some(t=>h<t.h&&hypot(X-t.x,Z-t.z)<t.r+pad))return true
 if(buildings.some(t=>h<t.h&&abs(X-t.x)<t.w*.5+pad&&abs(Z-t.z)<t.d*.5+pad))return true
 if(gates.some(t=>h<t.height&&abs(Z-t.z)<2.6+pad&&abs(X-t.x)<t.span/2+5+pad&&(h>t.height*.55||abs(X-t.x)>t.span/2-pad)))return true
 if(h<1&&pools.some(([u,v,w,d])=>abs(X-u)<w/2+pad&&abs(Z-v)<d/2+pad))return true
 for(let t of lines){
 let u=t.u-t.x,v=t.v-t.z,k=clamp(((X-t.x)*u+(Z-t.z)*v)/(u*u+v*v),0,1)
 if(h<t.h&&hypot(X-t.x-k*u,Z-t.z-k*v)<t.w/2+pad)return true
 }
 return false
 }
 move(p,x,z){
 super.move(p,x,z)
 if(!this.safe||dist(this.safe,p)>8){
 if(dist(this.site,p)>this.site.plan.extent+120&&districtAt(p)<0&&this.safe){Object.assign(p,this.safe);this.events.push('edge')}
 else this.safe={x:p.x,z:p.z}
 }
 }
 get leg(){return this.relay&&stops[this.relay.index]}
 get tourStop(){return this.tour&&this.waypoints[this.tour.index]}
 get goal(){return this.pin||this.leg||this.tourStop}
 get contact(){return this.leg&&dist(this.p,this.leg)<3.5}
 get localRoute(){return this.goal&&dist(this.p,this.goal)<=650}
 act(k){
 if(k==='e'&&this.contact){this.travel=false;this.events.push('dispatch');return}
 if(k==='t')return
 if(k==='g'){
 if(this.travel){this.travel=false;this.path=[];return}
 if(!this.localRoute){this.events.push('distant');return}
 this.path=this.route();this.travel=!!this.path.length
 if(!this.travel&&!this.contact)this.events.push('blockedRoute')
 return
 }
 super.act(k)
 }
 tick(dt,k){
 super.tick(dt,k)
 let p=this.p
 if(dist(p,this.anchor)>75)this.refresh()
 if(dist(p,this.site)<this.site.plan.extent+12&&!this.found.includes(this.site.id)){
 this.found.push(this.site.id);this.events.push('stateFound')
 }
 if(!this.pin&&this.tourStop&&dist(p,this.tourStop)<3){
 this.lastStop=this.tourStop
 let active=this.travel
 this.travel=false;this.path=[]
 if(++this.tour.index>=this.waypoints.length){this.tour=null;this.events.push('tourDone')}
 else{this.events.push('tourLeg');if(active)this.act('g')}
 }
 if(this.pin&&dist(p,this.pin)<(this.pin.id>=0?35:6)){this.pin=null;this.travel=false;this.path=[];this.events.push('stateReached')}
 }
 snapshot(){let {x,z,angle,mounted}=this.p;return {stateworld:true,walking:this.travel,tour:this.tour,relay:this.relay,at:{x,z,angle,mounted},time:this.time,yaw:this.yaw,found:this.found,pin:this.pin}}
}
