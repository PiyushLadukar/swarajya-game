import * as T from './three.js'
import {mesh,stick,cyl,box,ball} from './models.js'
import {surf as S} from './surface.js'
const {sin,cos,PI}=Math
const wood=0x653619,oak=0x8c5029
function wagon(o,x,z){
 for(let side of [-1,1]){
 let u=x+side*.86
 let rim=mesh(o,new T.TorusGeometry(.66,.073,6,24),wood,u,.735,z);rim.rotation.y=PI/2
 for(let j=0;j<10;j++){
 let a=j*PI/5
 stick(o,oak,[u,.735,z],[u,.735+.62*sin(a),z+.62*cos(a)],.038)
 }
 cyl(o,wood,u,.73,z,.12,.12,.28,10).rotation.z=PI/2
 box(o,oak,x+.61*side,.74,z+1.68,.1,.13,4.9)
 for(let j=0;j<4;j++)box(o,wood,x+.7*side,1.14,z-1+j*.68,.08,.78,.08)
 for(let j=0;j<2;j++)box(o,oak,x+.7*side,1.1+j*.25,z,.09,.14,2.38)
 }
 box(o,wood,x,.82,z,1.45,.18,2.32)
 for(let j=0;j<5;j++)ball(o,S.cotton,x+.34*(j%2?1:-1),1.18+.43*(j===4),z+.52*(j<2?1:-1),.34,.33,.57,10)
}
function stall(o,x,z,seed){
 for(let d of [-1,1])for(let e of [-1,1])cyl(o,wood,x+d*2.45,1.39,z+e, .064,.09,2.9-.34*e,8)
 for(let j=-3;j<=3;j++){
 let cloth=j%2?S.jama:seed%2?S.saffron:S.ruby
 box(o,cloth,x+j*.77,2.84,z,.78,.07,2.72).rotation.x=.17
 box(o,cloth,x+j*.77,2.46,z+1.3,.78,.34,.07)
 }
 box(o,wood,x,.545,z,4.97,1.1,1.67)
 for(let i=-2;i<=2;i++){
 let u=x+i*.92
 cyl(o,oak,u,1.22,z+.27,.46,.27,.31,10)
 ball(o,[0xd89228,0x709140,0xa13d1d,0xd5ae6c,0x874222][i+2],u,1.35,z+.27,.41,.23,.41,10)
 }
}
export function settlement(o,m){
 if(m.fort){
 if(m.style==='court'){
 for(let d of [-1,1])for(let j=0;j<6;j++)stall(o,d*9,-30-29*j,j)
 wagon(o,-7,-79)
 }
 for(let [i,g] of m.plan.gates.entries()){
 for(let d of [-1,1]){
 let x=g.x+d*(g.span*.5+.84),z=g.z+3.16
 stick(o,wood,[x,1.72,z-.7],[x,2.9,z],.078)
 cyl(o,0x2e2119,x,2.87,z,.23,.12,.3)
 ball(o,0xff8b0c,x,3.2,z,.155,.37,.15)
 ball(o,0xffdd78,x,3.14,z+.089,.1,.22,.115)
 }
 }
 return
 }
 let max=0
 for(let [j,b] of m.plan.buildings.entries()){
 let {x,z,w,d,h,kind}=b
 max=Math.min(max,z)
 if(kind==='market'&&Math.abs(x)<25)stall(o,x,z+d/2+2,j)
 if(kind!=='home'&&kind!=='market')continue
 let front=z+d/2
 box(o,wood,x,1.25,front+.08,1.37,2.48,.16)
 for(let e of [-1,1]){
 box(o,0x2f2116,x+w*.32*e,2.1,front+.09,1.14,1.27,.14)
 for(let n=-2;n<=2;n++)box(o,oak,x+w*.32*e+n*.22,2.1,front+.19,.052,1.31,.09)
 }
 for(let n=0;n<3;n++)cyl(o,0x984121,x-1.48-n*.49,.32,front+.45,.19,.32,.67,10)
 }
 wagon(o,7.3,-19);wagon(o,-7.9,18)
 let lane=new T.PlaneGeometry(12,58-max,6,32),uv=lane.attributes.uv,verts=lane.attributes.position
 for(let j=0;j<uv.count;j++){
 let v=uv.getY(j)
 uv.setXY(j,uv.getX(j)*1.5,v*(58-max)/8)
 verts.setX(j,verts.getX(j)*(1+.061*sin(63*v)+.04*cos(j*32))+.39*sin(v*12))
 }
 let road=mesh(o,lane,S.road,0,.036,(max+58)/2)
 road.rotation.x=-PI/2
 road.receiveShadow=true
 for(let d of [-1,1]){
 for(let i=0;i<3;i++){
 let z=14-i*22,x=d*(m.kind==='hill'?37:55)
 box(o,S.road,x,.04,z,14,.07,20)
 for(let j=0;j<11;j++){
 box(o,j%2?0x777235:0x576127,x-6+j*1.2,.21,z,.91,.41,19.4)
 }
 for(let f of [-1,1]){
 box(o,wood,x,.63,z+f*9.85,14,.078,.072)
 for(let j=-2;j<=2;j++)box(o,oak,x+3.34*j,.45,z+f*9.85,.094,.93,.095)
 }
 }
 for(let j=0;j<8;j++){
 let x=d*(24+3*sin(j*14+m.id)),z=32-j*13
 let h=4.2+sin(25*m.id+j)*1.3
 cyl(o,wood,x,h*.48,z,.16,.34,h,7)
 for(let f=0;f<3;f++)mesh(o,new T.PlaneGeometry(9,8.4),m.kind==='hill'?S.oak:S.mango,x,h*.82,z).rotation.y=f*PI/3
 }
 }
}
