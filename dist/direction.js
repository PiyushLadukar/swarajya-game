// All positions are in the same metres as the Shivneri mission.
// Sample absolute time so pausing, slow devices and Skip give the same landing.
const {sin,cos,PI,min,max}=Math
const ramp=(x,a,b)=>max(0,min(1,(x-a)/(b-a)))
const ease=(x,a,b)=>{let u=ramp(x,a,b);return u*u*(3-2*u)}
export const duration=26
function arrive(t,a,b,brake){
 const u=ramp(t,a,b),d=1-u
 return (d>=brake?u:1-brake/2-d*d/(2*brake))/(1-brake/2)
}
export function direct(s,t){
 const {p,horse:h,guide:g}=s
 s.time=t
 const dash=arrive(t,3,12.65,.17),run=1-ease(t,11.05,12.65)
 Object.assign(g,{x:.38+1.22*dash,z:-2+28*dash,walk:dash*72,pace:run,run:.87*run,
  angle:PI-.04+.48*ease(t,11,13.6),bow:ease(t,14.45,15.15)-ease(t,15.46,16.31),
  offer:ease(t,15.7,16.95)-ease(t,20.8,22.42),
  point:ease(t,21.34,22.18)-ease(t,23.1,24.09),dispatch:true})
 const ride=arrive(t,7.96,14.02,.34),pace=1-ease(t,12,14)
 h.z=62-31.6*ride
 h.x=-.36-1.94*ride
 h.angle=-.06+.28*ease(t,12.65,14.02)
 h.stride=ride*51
 h.gallop=pace
 const walk=arrive(t,16.65,19.77,.32),approach=ease(t,16.58,17.33)-ease(t,18.76,19.77)
 // Cut to Keshav while the rider gets down, then follow the approach on foot.
 if(t<15.45){
  Object.assign(p,{x:h.x,z:h.z,angle:h.angle,mounted:true,walk:h.stride,pace,run:pace*.86,speed:6.3*pace})
 }else{
  Object.assign(p,{x:-1.32+1.62*walk,z:31.05-2.6*walk,angle:.557-.069*walk-.488*ease(t,21.6,23.4),
   mounted:false,walk:walk*11.42,pace:.68*approach,run:0,speed:1.25*approach})
 }
 p.nod=ease(t,20.25,20.7)-ease(t,20.81,21.35)
 p.look=.38*(ease(t,18.78,19.85)-ease(t,20.2,21.58))-.35*(ease(t,21.68,22.55)-ease(t,22.86,24.36))
 // Keep distant villagers in motion; their gait matches the first simulation tick.
 s.friends.forEach((npc,i)=>{
  npc.base??=npc.x
  npc.x=npc.base+sin(t*.43+i)*1.8;npc.angle=cos(t*.43+i)>0?PI/2:-PI/2
  npc.walk=t*4;npc.pace=.45
 })
 s.shot=t
}
export function land(s){
 direct(s,duration)
 delete s.shot
 delete s.horse.gallop;delete s.horse.stride
 s.guide.run=0;s.guide.pace=0
 s.p.nod=0;s.p.look=0
}
// End with the actual collision-adjusted shoulder camera computed by world.js.
export function compose(camera,s){
 const t=s.shot,{p,guide:g}=s,aspect=camera.aspect
 const y=s.height(p.x,p.z),gy=s.height(g.x,g.z)
 const narrow=max(0,min(1,(1.42-aspect)/.95))
 function lens(ex,ey,ez,x,y,z,fov,blend=0){
  const scale=1+narrow*.38
  const v=camera.position.clone().set(x+(ex-x)*scale,ey+(ey-y)*(scale-1),z+(ez-z)*scale)
  const q=camera.quaternion.clone()
  v.lerp(camera.position,blend)
  camera.position.copy(v)
  camera.lookAt(x,y,z)
  camera.quaternion.slerp(q,blend)
  camera.fov=(fov+narrow*6)*(1-blend)+camera.fov*blend
  camera.updateProjectionMatrix()
 }
 if(t<4){
  const u=t/4,f=.5*u+.5*ease(u,0,1)
  lens(-9+17*f,22-9*f,7+17*f,-3.65+3.65*f,19.7-8.2*f,-1.5,43+5*f)
 }else if(t<8.5){
  const u=(t-4)/4.5
  lens(g.x-2.2+3.44*u,gy+.66+.97*u,g.z+3.45+1.13*u,g.x,gy+1.11,g.z,41+.52*sin(t*6))
 }else if(t<11.64){
  const u=(t-8.5)/3.14
  lens(p.x-4.87+1.35*u,y+.88+.48*u,p.z+1.2-5.2*u,p.x,y+1.46+.046*sin(p.walk),p.z-.43,44)
 }else if(t<14){
  const u=(t-11.64)/2.36
  lens(p.x+3.89+.6*u,y+1.76+.52*u,p.z-3.9+1.61*u,p.x,y+1.76,p.z-.3,38)
 }else if(t<17.1){
  const u=(t-14)/3.1
  lens(g.x-1.94+1.63*u,gy+1.41+.19*u,g.z+2.16-.48*u,g.x-.04,gy+1.378-.19*g.bow,g.z,37)
 }else if(t<21.55){
  const u=(t-17.1)/4.45
  lens(p.x+2.4-1.73*u,y+1.38+.21*u,p.z-2.51+.74*u,p.x,y+1.39+.249*u,p.z,40-5*u)
 }else{
  const u=(t-21.55)/4.45
  lens(p.x+3.47*cos(1.38*u),y+1.59+.39*sin(u*PI),p.z+1.14+2.86*u,p.x+.11,y+1.24+.38*u,p.z-1.39,46+10*u,ease(t,23.35,25.98))
 }
}
