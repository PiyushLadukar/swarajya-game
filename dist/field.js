import {river,bridges} from './sim.js'
import {sites} from './story.js'
let sources={},records={},last=-1
export function loadField(ctx){
 for(let k of ['trot','valley','steps','clang']){
 fetch(k+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{records[k]=b}).catch(()=>{})
 }
}
function sound(ctx,name,loop){
 let src=ctx.createBufferSource(),amp=ctx.createGain()
 src.buffer=records[name];src.loop=loop;src.connect(amp).connect(ctx.destination);src.start()
 return {src,amp}
}
export function clang(ctx,level){
 if(!records.clang)return false
 let a=sound(ctx,'clang',false);a.amp.gain.value=.62*level;a.src.playbackRate.value=.89+Math.random()*.24
 return true
}
export function field(ctx,volume,p){
 if(!ctx)return
 for(let name of ['trot','steps','valley']){
 let level=volume*(!p?0:name==='valley'?.34:p.jump||p.pace<.15||!!p.mounted!==(name==='trot')?0:p.pace*.55)
 if(!level){if(sources[name]){sources[name].src.stop();delete sources[name]}continue}
 if(!records[name])continue
 let {amp,src}=sources[name]??=sound(ctx,name,true)
 amp.gain.setTargetAtTime(level,ctx.currentTime,.065)
 if(name!=='valley')src.playbackRate.setTargetAtTime(.74+p.pace*.19+p.run*.48,ctx.currentTime,.073)
 }
}
export function mini(canvas,s){
 let now=performance.now();if(now-last<90)return;last=now
 let c=canvas.getContext('2d'),p=s.p,k=p.mounted?2.9:4.15
 c.save();c.clearRect(0,0,300,300);c.translate(150,150)
 c.beginPath();c.arc(0,0,145,0,Math.PI*2);c.clip()
 let grad=c.createRadialGradient(0,0,12,0,0,150);grad.addColorStop(0,'#575031');grad.addColorStop(1,'#231d11');c.fillStyle=grad;c.fillRect(-150,-150,300,300)
 c.save();c.scale(k,k);c.translate(-p.x,-p.z)
 if(s.coast){c.fillStyle='#336268';c.fillRect(-124,-124,248,124)}
 if(!s.agra&&!s.stateworld){
 c.strokeStyle='#48757a';c.lineWidth=9;c.beginPath();for(let z=-s.limit;z<=s.limit;z+=2)c.lineTo(river(z),z);c.stroke()
 c.fillStyle='#9b7a50';for(let z of bridges)c.fillRect(-s.limit,z-1.8,2*s.limit,3.6)
 c.fillRect(-1.8,-s.limit,3.6,s.limit*2)
 for(let i of s.areas){let [x,z]=sites[i];c.fillRect(x-1.8,z,3.6,34)}
 }
 for(let a of s.trees)if(Math.abs(a.x-p.x)<54&&Math.abs(a.z-p.z)<54){c.fillStyle='#121c0a88';c.beginPath();c.arc(a.x,a.z,a.size*1.5,0,Math.PI*2);c.fill()}
 if(s.stateworld){
 let m=s.site
 for(let [x,z,w,d] of m.plan.pools){c.fillStyle='#478f9b';c.fillRect(m.x+x-w/2,m.z+z-d/2,w,d)}
 for(let gate of m.plan.gates){c.fillStyle='#f0bf64';c.fillRect(m.x+gate.x-gate.span/2,m.z+gate.z-1,gate.span,2)}
 }
 for(let b of s.blocks){if(Math.abs(p.x-b.x)>62+b.w||Math.abs(p.z-b.z)>62+b.d)continue;c.fillStyle='#271b12';c.strokeStyle='#c6a568';c.lineWidth=.33;c.fillRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2);c.strokeRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2)}
 if(s.travel&&s.path.length){
 c.beginPath();c.moveTo(p.x,p.z)
 for(let q of s.path.slice(0,90))c.lineTo(q.x,q.z)
 c.lineWidth=1.5;c.strokeStyle='#382012';c.stroke();c.lineWidth=.78;c.strokeStyle='#ffd275';c.stroke()
 }
 c.restore()
 function dot(a,color,r,bound=false,square=false){
 if(!a)return
 let x=(a.x-p.x)*k,y=(a.z-p.z)*k,f=bound?Math.max(1,Math.hypot(x,y)/127):1
 c.save();c.translate(x/f,y/f);c.rotate(Math.PI/4);c.fillStyle=color;c.strokeStyle='#241609';c.lineWidth=3
 c.beginPath();if(square)c.rect(-r,-r,r*2,r*2);else c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();c.restore()
 }
 for(let a of s.enemies)if(a.hp)dot(a,'#ff503a',8)
 if(s.free&&!s.spar&&!s.stateworld)dot(s.guide,'#fbe3ad',7,false,true)
 for(let a of s.friends)dot(a,'#c2f2c1',6)
 for(let a of s.camps)dot(a,'#f78323',7,false,true)
 if(!p.mounted)dot(s.horse,'#b6edf2',9,true)
 dot(s.goal,'#ffcf43',11,true,true)
 c.save();c.rotate(s.yaw);c.fillStyle='#fff5d229';c.beginPath();c.moveTo(0,0);c.arc(0,0,90,-2.11,-1.03);c.fill();c.restore()
 c.save();c.rotate(p.angle);c.beginPath();c.moveTo(0,-18);c.lineTo(13,13);c.lineTo(0,7);c.lineTo(-13,13);c.closePath();c.fillStyle='#fff6da';c.strokeStyle='#201305';c.lineWidth=3;c.fill();c.stroke();c.restore()
 c.fillStyle='#fff2c7';c.font='bold 23px Georgia';c.textAlign='center';c.fillText('N',0,-113);c.restore()
}
