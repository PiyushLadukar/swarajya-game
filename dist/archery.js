// World forward is -Z. Each entry sets range, lateral offset, height, travel and frequency.
export const ends=[[8,0,1.65,0,0],[11,-1.15,1.45,0,0],[14,2.05,1.73,0,0],[12,0,1.61,1.35,1.36],[16,-.26,1.42,2.08,1.55],[19,.42,1.72,2.68,1.65]]
export const eye=1.65,scale=a=>Math.max(.328,.24/a)
export class Round{
 constructor(){this.time=this.index=this.elapsed=this.pull=0;this.scores=[];this.aim={x:0,y:0}}
 get score(){return this.scores.reduce((a,b)=>a+b,0)}
 get done(){return this.index===ends.length}
 get target(){
 let [d,x,y,w,f]=ends[Math.min(5,this.index)]
 return {x:x+w*Math.sin(f*this.elapsed),y,z:-d}
 }
 point(x,y){this.aim={x:Math.max(-.94,Math.min(.94,x)),y:Math.max(-.88,Math.min(.88,y))}}
 shoot(aspect){
 this.hold=false
 if(this.flight||this.done)return false
 let d=-this.target.z,h=scale(aspect)*d,t=d/(32+23*this.pull)
 let x=this.aim.x*h*aspect,y=eye+this.aim.y*h
 this.flight={x,y,d,t,age:0,v:(y-eye)/t+4.905*t}
 this.pull=0;return true
 }
 arrow(){
 let f=this.flight,u=Math.min(f.t,f.age)
 return {x:f.x*u/f.t,y:eye+f.v*u-4.905*u*u,z:-f.d*u/f.t,angle:Math.atan2(f.v-9.81*u,f.d/f.t)}
 }
 tick(dt){
 this.time+=dt
 if(this.done)return
 let f=this.flight
 if(!f||f.result===undefined)this.elapsed+=dt
 if(this.hold&&!f)this.pull=Math.min(1,this.pull+dt*1.72)
 if(!f)return
 f.age+=dt
 if(f.age>=f.t&&f.result===undefined){
 let a=this.target,r=Math.hypot(f.x-a.x,f.y-a.y)
 f.result=r<.16?10:r<.34?7:r<.53?4:r<.72?1:0
 this.scores.push(f.result);return f.result
 }
 if(f.age>=f.t+.85){this.flight=null;this.index++;this.elapsed=0}
 }
}
