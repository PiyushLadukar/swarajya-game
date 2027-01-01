import * as T from './three.js'
import {surf} from './surface.js'
import {group,mesh,cyl,box,ball,stick,batch} from './models.js'
import {eye,scale} from './archery.js'
const {PI,sin,cos}=Math,brass=0xd79934,wood=0x60321a
export function rangeScene(s,scene,camera){
 let r=s.range,seed=741,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 let ground=group(scene),leaf=new T.PlaneGeometry()
 for(let i=-7;i<=7;i++)for(let j=0;j<10;j++){
 let tile=mesh(ground,new T.PlaneGeometry(3.601,3.601),i?surf.grass:surf.road,i*3.6,0,1.8-j*3.6)
 tile.rotation.x=-PI/2
 }
 for(let d of [-1,1]){
 for(let j=0;j<188;j++){
 let x=d*(1.27+rand()**2*12),z=-rand()*30,h=.14+rand()*.55
 let m=j%9===0?surf.bush:surf.tuft
 if(j%9===0&&Math.abs(x)>4)h*=2.4
 let plant=mesh(ground,leaf,m,x,h*.44,z);plant.scale.set(h*1.45,h,1);plant.rotation.y=rand()-.5
 }
 for(let j=0;j<12;j++){
 let x=d*(6+rand()*10),z=-3-rand()*28,h=6+rand()*6
 let plant=mesh(ground,leaf,j%2?surf.mango:surf.oak,x,h*.47,z);plant.scale.set(h,h,1)
 ball(ground,surf.cliff,x,.05,z,2*rand()+.5,rand()*1.1,1.65,7).rotation.y=rand()*PI
 }
 for(let i=0;i<8;i++){
 let x=d*4.8,z=-i*4
 cyl(ground,wood,x,.56,z,.076,.116,1.18)
 cyl(ground,brass,x,1.13,z,.095,.095,.081)
 if(i<7)for(let k of [.43,.94])stick(ground,wood,[x,k,z],[x,k,z-4],.042)
 }
 }
 for(let i=-6;i<=6;i++){
 box(ground,surf.stone,i*3,.68,-29,3,1.42,1.5)
 box(ground,surf.floor,i*3,1.44,-29,3,.14,1.67)
 for(let j of [-.78,.78])box(ground,surf.stone,i*3+j,1.81,-29,.81,.67,.91)
 }
 let flags=[]
 for(let x of [-4.75,4.75])for(let z of [-9,-24]){
 cyl(ground,wood,x,2.94,z,.04,.091,6.1)
 ball(ground,brass,x,6.09,z,.12,.18,.12)
 let flag=mesh(scene,new T.PlaneGeometry(1,1,14,3),new T.MeshBasicMaterial({color:0xff5e09,side:T.DoubleSide}),x,5.96,z)
 flags.push(flag.geometry.attributes.position)
 }
 batch(ground)
 let stand=group(scene)
 for(let d of [-1,1])stick(stand,wood,[.47*d,-2,.08],[0,.51,-.12],.055)
 stick(stand,wood,[0,-2,-.75],[0,.52,-.17],.055)
 cyl(stand,surf.leather,0,0,-.082,.778,.778,.144,56).rotation.x=PI/2
 for(let [i,color] of [0xe7cb8b,0xa7240c,0xffedb4,0xb02712,0xffb920].entries()){
 let radius=[.72,.63,.53,.34,.16][i]
 mesh(stand,new T.CircleGeometry(radius,64),new T.MeshStandardMaterial({color,map:surf.royal.map}),0,0,i*.005)
 }
 for(let j=0;j<28;j++){
 let a=PI*j/14
 stick(stand,0xf3c677,[.706*cos(a),.706*sin(a),.01],[.78*cos(a),.78*sin(a),.01],.008)
 }
 batch(stand)
 let bow=group(scene),cords=[]
 cyl(bow,surf.leather,0,-.101,0,.027,.027,.207,12)
 for(let y of [-.197,-.169,-.052,-.018])cyl(bow,brass,0,y,0,.029,.03,.009)
 for(let d of [-1,1]){
 let last=[0,d<0?-.19:0,0]
 for(let i=1;i<=16;i++){
 let u=i/16,v=[0,d*(d<0?.19+u*.56:.75*u),.232*u*u-.099*u**9]
 stick(bow,i===2||i===14||i===16?brass:wood,last,v,.021-u*.013)
 last=v
 }
 let cord=group(bow,...last);cyl(cord,0xefd7a6,0,.5,0,.0018,.0018,1,5);cords.push(cord)
 }
 let wrist=group(bow,0,-.118,.018)
 stick(wrist,surf.royal,[-.392,-.312,.295],[-.115,-.09,.08],.089)
 stick(wrist,surf.armor,[-.23,-.179,.163],[-.05,-.041,.036],.065)
 ball(wrist,surf.leather,-.034,0,.01,.062,.077,.049,12)
 for(let i=0;i<4;i++)ball(wrist,surf.leather,.012,.047-i*.024,-.016,.043,.014,.025,10)
 ball(wrist,surf.leather,.008,.042,.03,.044,.018,.02).rotation.z=-.52
 batch(wrist);batch(bow)
 const shaft=group(scene)
 stick(shaft,0x9c5a27,[0,0,0],[0,0,.78],.006)
 cyl(shaft,0xb9b7af,0,0,.028,.001,.014,.073,6).rotation.x=-PI/2
 for(let d of [-1,1])box(shaft,0xe0be84,0,.012*d,.687,.004,.021,.114)
 batch(shaft)
 let vector=new T.Vector3(0,1,0)
 return t=>{
 let aspect=camera.aspect,h=scale(aspect)
 camera.fov=360/PI*Math.atan(h);camera.updateProjectionMatrix();camera.position.set(0,eye,0);camera.lookAt(0,eye,-1)
 let a=r.target
 stand.position.set(a.x,a.y,a.z)
 flags.forEach((v,j)=>{for(let i=0;i<v.count;i++){
 let u=(i%15)/14,w=Math.floor(i/15)/3
 v.setXYZ(i,u*(j<2?-2.3:2.3),-w*1.21*(1-u)+u*.21*sin(7*u-t*3),u*.27*sin(u*7-t*3+j))
 }v.needsUpdate=true})
 let pull=r.pull,z=.62+.084*pull
 let x=r.aim.x*aspect*h,y=r.aim.y*h
 bow.position.set(x*z-.08,eye+y*z-.115+.052*pull,-z)
 bow.rotation.z=.255+.012*sin(t*2)
 for(let c of cords){
 let v=new T.Vector3(.035,.01,.398+pull*.226).sub(c.position)
 c.scale.y=v.length();c.quaternion.setFromUnitVectors(vector,v.normalize())
 }
 if(r.flight){
 let f=r.arrow()
 shaft.position.set(f.x,f.y,f.z+.022);shaft.rotation.set(f.angle,-Math.atan2(f.x,-f.z),0)
 }else{
 shaft.position.set(bow.position.x+.021,bow.position.y+.015,-z-.13)
 shaft.rotation.set(Math.atan(y+.045),-Math.atan(x+.052),0)
 }
 }
}
