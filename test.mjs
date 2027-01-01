import {Campaign,dist} from './dist/sim.js'
import assert from 'node:assert/strict'
for(let id=0;id<16;id++){
let s=new Campaign(id),p=s.p
s.act('f');assert(p.mounted);s.act('f');assert(!p.mounted);s.act(' ');s.tick(.05);assert(p.jump>0)
while(s.target){
let step=s.step;if(s.target.type==="stealth")s.act("c")
s.act('g')
for(let i=0;i<4000&&s.travel;i++)s.tick(1/60,{shift:true})
console.log(id,step,dist(s.p,s.goal),s.p.x,s.p.z)
if(s.target.type==='fight'){for(let i=0;i<600&&s.step===step;i++)s.tick(1/60,{j:true})}
else{s.act("e");if(s.direction){for(let j=0;j<220;j++)s.tick(1/60)}if(!step){assert(s.events.includes('talk'));s.next();if(id===4){s.act('h');s.act('f')}}}
assert(s.step>step)
s=new Campaign(id,JSON.parse(JSON.stringify(s.snapshot())))
}
}
let game=new Campaign(0)
game.p.x=-10.5;game.p.z=1.7
for(let y of [6,0]){game.act('e');for(let i=0;i<180;i++)game.tick(1/60);assert.equal(game.climb,y)}
game.act('c');assert(game.p.crouch);game.act('q');assert(game.p.dodge>0)
game.p.x=10;game.p.z=-7;game.p.hp=50;game.tick(.03);assert.equal(game.p.hp,75)
let fight=new Campaign(2,{step:1});fight.p.x=-86;fight.p.z=-26
for(let i=0;i<240;i++)fight.tick(1/60,{k:true})
assert.equal(fight.p.hp,100);assert(fight.events.includes('block'))
for(let i=0;i<1800&&fight.p.hp;i++)fight.tick(1/60)
assert(fight.events.includes('dead'))
console.log('Climbing, crouch, dodge, coins, blocking and defeat passed.')
import {actions,bind,lookup,gamepad} from './dist/controls.js'
import {course} from './dist/sim.js'
let bindings={}
assert(bind(bindings,'w','j'))
assert.equal(lookup(bindings,'j'),'w')
assert.equal(lookup(bindings,'w'),'j')
assert.equal(new Set(actions.map(([k])=>bindings[k]||k)).size,actions.length)
assert(!bind(bindings,'a','escape'))
let pad={mapping:'standard',axes:[.06,-.58,.8,0],buttons:Array.from({length:16},(_,i)=>({pressed:[2,7].includes(i)}))}
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[pad]},configurable:true})
let input=gamepad();assert.equal(input.stick.x,0);assert(Math.abs(input.stick.y+.5)<.001)
assert(input.pressed.includes('j')&&input.keys.shift);assert.equal(gamepad().pressed.length,0)
const roam=new Campaign(0,{free:true})
assert(!roam.target)
roam.tick(.1,{stick:input.stick});assert(roam.p.speed>0&&roam.p.speed<2)
roam.p.hp=63;roam.p.x=roam.guide.x;roam.p.z=roam.guide.z+2
assert(roam.trainingNear)
for(let attack of [true,false]){
 roam.act('e');assert(roam.spar)
 for(let i=0;i<1500&&roam.spar;i++)roam.tick(1/60,{j:attack})
 assert(roam.events.includes(attack?'trained':'lost'));assert.equal(roam.p.hp,63)
}
Object.assign(roam.p,roam.camps[0]);roam.act('e')
assert(roam.events.includes('rest'));assert.equal(roam.p.hp,100)
roam.act('t');assert(roam.racing&&roam.p.mounted)
for(let i=0;i<2000&&roam.racing;i++){
 let g=roam.goal,p=roam.p
 roam.yaw=Math.atan2(g.x-p.x,p.z-g.z)
 roam.tick(1/60,{w:true,shift:true})
}
assert.equal(roam.gate,course.length);assert(roam.events.includes('finish'));assert(roam.timer>8)
console.log('Key swaps, simulated gamepad, analog movement, sparring, campfire and 11 horse gates passed.')
let ids=[0,1,2,4,5,7,9,10,6,13,14,15,16,17,18,19,20,21,22]
for(let mounted of [true,false]){
 let s=new Campaign(0,{free:true,p:{mounted}})
 for(let i of [...ids,...ids.slice(0,-1).reverse()]){
 s.setRoute(i);s.act('g');for(let j=0;j<6000&&s.travel;j++)s.tick(1/60,{shift:true})
 assert.equal(s.lastPlace,i)
 }
}
let spar=new Campaign(0,{free:true});spar.p.x=spar.guide.x;spar.p.z=spar.guide.z+1.5;spar.act('e')
spar.enemy.attack=.12
for(let i=0;i<10;i++)spar.tick(1/60,{k:true})
assert(spar.events.includes('parry'));spar.tick(1/60,{j:true});assert.equal(spar.enemy.hp,4)
import {Round,eye,ends,scale} from './dist/archery.js'
for(let aspect of [1.5,.46]){
 let r=new Round()
 for(let [d,x,y,w,f] of ends){
 r.hold=true;r.tick(.7)
 r.point((x+w*Math.sin((r.elapsed+d/55)*f))/(d*scale(aspect)*aspect),(y-eye)/(d*scale(aspect)))
 assert(r.shoot(aspect));assert(!r.shoot(aspect))
 for(let n=0;n<165;n++)r.tick(1/120)
 }
 assert(r.done);assert.equal(r.score,60)
}
console.log('Navigation, parry, counter and archery scoring passed')
let explore=new Campaign(0,{free:true})
assert.equal(explore.places.length,19)
assert.equal(explore.limit,248)
for(let id of explore.places){
 assert(!explore.warp(id))
 explore.found.push(id)
 assert(explore.warp(id));assert(!explore.solid(explore.p.x,explore.p.z))
}
console.log('19 destinations reached on foot and horseback. All fast travel points accessible.')

import {scenes,gazetteer} from './dist/chronicle.js'
import {sources,sequence} from './dist/story.js'
assert(sources.every(a=>a.length===2&&a[1].startsWith('https://')))
for(let i of sequence)assert(scenes[i].length===4)
for(let i of new Campaign(0,{free:true}).places)assert(gazetteer[i].length===2)
for(let i of [2,8,13]){
 let game=new Campaign(i,{arena:true})
 for(let n=0;n<2000&&game.target&&game.p.hp;n++)game.tick(1/60,{j:true})
 assert(game.events.includes('victory'),String(i))
 assert.equal(game.wave+1,game.battle.waves.length)
 assert(!game.events.includes('win'))
 let ongoing=new Campaign(i,{step:1,wave:0})
 ongoing.clearLine()
 let back=new Campaign(i,ongoing.snapshot())
 assert.equal(back.wave,1)
 assert.equal(back.target.type,'fight')
 assert.equal(back.enemy.hp,back.battle.waves[1][0])
}
assert.equal(new Campaign(13,{step:1}).step,2)
console.log('All battle waves, campaign reloads, stories, sources and map notes passed')
import {Journey} from './dist/journey.js'
import {kilometres,markers,districtAt} from './dist/geography.js'
assert.equal(markers.length,167)
assert.equal(new Set(markers.filter(m=>!m.fort).map(districtAt)).size,36)
assert(Math.abs(kilometres(markers[0],markers[1])-115.36)<.15)
for(let at of markers){
 let j=new Journey({at})
 assert.equal(j.site.id,at.id)
 for(let gate of j.site.plan.gates)assert(!j.solid(at.x+gate.x,at.z+gate.z),at.en+" gate")
 assert(!j.solid(j.p.x,j.p.z),at.en)
 assert(districtAt(at)>=0)
 j.act('f');assert(j.p.mounted)
 for(let i=0;i<60;i++)j.tick(1/60,{w:true,shift:true})
 assert(j.found.includes(at.id),at.en)
 j.pin=markers[(at.id+1)%markers.length]
 let resume=new Journey(JSON.parse(JSON.stringify(j.snapshot())))
 assert(dist(resume.p,j.p)<.001);assert(resume.pin.id===j.pin.id)
}
console.log('Maharashtra destinations, distances and saves passed')
import {stops} from './dist/relay.js'
for(let [index,l] of stops.entries()){
 const mission=new Journey({at:l.at,relay:{index,choice:1}})
 assert(!mission.solid(l.x,l.z),l.at.en+' contact')
 mission.act('g')
 for(let i=0;i<9600&&mission.travel;i++)mission.tick(1/60,{shift:true})
 console.log(l.at.en,dist(mission.p,l))
 assert(mission.contact,l.at.en+' guided path')
 mission.act('e')
 assert(mission.events.includes('dispatch'))
}
for(let at of markers.filter(a=>a.fort)){
 let j=new Journey({at,tour:{id:at.id,index:0}})
 j.act('g')
 for(let i=0;i<16500&&j.travel;i++)j.tick(1/60,{shift:true})
 if(j.tourStop)console.log('Missed',at.en,j.tourStop.en,dist(j.p,j.tourStop))
 assert(!j.tourStop,at.en+' walk')
 assert(j.events.includes('tourDone'))
}
console.log('Guided walks passed for all forts')
import {Watch,watches} from './dist/watch.js'
for(let watch=0;watch<watches.length;watch++){
 let mission=new Watch({watch})
 for(let beat of mission.objectives){
 assert(!mission.solid(beat.x,beat.z),beat.e)
 if(beat.type!=='fight'){
 assert(beat.prop&&dist(beat,beat.prop)>1.4)
 assert(mission.solid(beat.prop.x,beat.prop.z))
 }
 let old=mission.index
 mission.act('g')
 for(let i=0;i<3600&&mission.index===old&&mission.p.hp;i++){
 if(mission.ready)mission.act('e')
 else mission.tick(1/60,{shift:true,j:mission.engaged})
 }
 console.log(beat.e,mission.p.hp,mission.index,mission.current&&dist(mission.p,mission.current))
 assert(mission.index>old)
 if(mission.current){
 let resumed=new Watch(mission.snapshot())
 assert.equal(resumed.index,mission.index)
 assert(!resumed.solid(resumed.p.x,resumed.p.z))
 assert.equal(resumed.p.hp,mission.p.hp)
 mission=resumed
 }
 }
 assert(mission.events.includes('watchWon'))
}

// Skipping at any point must land in the same playable state as a full viewing.
import {direct,land,duration} from './dist/direction.js'
const opening=new Campaign(0)
for(let frame=0;frame<duration*24;frame++){
 direct(opening,frame/24)
 const {p,guide,horse}=opening
 assert([p,guide,horse].every(a=>Number.isFinite(a.x+a.z+a.angle)))
 if(p.mounted)assert.equal(dist(p,horse),0)
}
land(opening)
assert.equal(opening.shot,undefined)
assert(opening.near&&!opening.p.mounted&&!opening.solid(opening.p.x,opening.p.z))
for(const t of [0,3,7,10,15,21.55,25.9]){
 const skipped=new Campaign(0)
 direct(skipped,t);land(skipped)
 assert.deepEqual(skipped.snapshot(),opening.snapshot())
}
const after=new Campaign(0,opening.snapshot())
assert(after.near)
after.act('e')
assert(after.events.includes('talk'))
console.log('Prologue playback, skip and save restoration passed')
