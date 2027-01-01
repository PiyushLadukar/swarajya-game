import {renderer} from './dist/world.js'
import {Campaign} from './dist/sim.js'
globalThis.window={addEventListener(){}}
globalThis.innerWidth=1360;globalThis.innerHeight=936
globalThis.Image=class{width=1280;height=1280;async decode(){}}
function ctx(){return {drawImage(){},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4).fill(255)}},putImageData(){},fillRect(){}}}
globalThis.document={createElement:()=>({getContext:()=>ctx()})}
let r=renderer({getContext:t=>t==='2d'?ctx():null})
for(let id=0;id<16;id++){
 let s=new Campaign(id)
 console.time("setup");await r.setup(s);console.timeEnd("setup")
 for(let lvl of [1,0]){
 r.resize(lvl);r.frame(.52)
 let start=performance.now()
 for(let i=0;i<2;i++){r.frame();s.tick(1/30,{w:true})}
 console.log(id,lvl,(performance.now()-start)/2)
 }
}
import {Round} from './dist/archery.js'
let game=new Campaign(0);game.range=new Round()
await r.setup(game);r.resize(1);r.frame();game.range.shoot(1.5);game.range.tick(.17);r.frame()
console.log('Archery render passed')
let scout=new Campaign(0,{free:true});console.time('large map');await r.setup(scout);console.timeEnd('large map')
for(let site of scout.places){scout.found.push(site);scout.warp(site);r.frame()}
let viewer=new Campaign(0);viewer.studio=true;viewer.previewAngle=Math.PI
await r.setup(viewer)
for(let outfit of [0,1,2]){viewer.outfit=outfit;r.frame()}
console.log('Forts, villages and costumes rendered')
for(let i of [2,8,13]){
 const duel=new Campaign(i,{arena:true})
 await r.setup(duel)
 for(let gesture of [{j:true},{k:true},{w:true,shift:true}]){
 for(let n=0;n<26;n++)duel.tick(1/60,gesture)
 r.frame()
 }
 duel.clearLine();r.frame()
}
console.log('Battle poses and transitions rendered')
import {Journey} from './dist/journey.js'
import {markers} from './dist/geography.js'
for(let id of [0,1,2,5,10,21,53]){
 let j=new Journey({at:markers[id]})
 await r.setup(j);r.frame();j.pin=markers[3];j.tick(.024,{w:true});r.frame()
 j.p.z+=850;j.tick(.03,{});r.frame()
}
console.log('State terrain, travel, fort plans and villages rendered')
import {stops} from './dist/relay.js'
for(let [index,l] of stops.entries()){
 let trip=new Journey({at:l.at,relay:{index}})
 await r.setup(trip);r.frame();trip.p.x=l.x;trip.p.z=l.z+2;trip.tick(.05);r.frame()
}
console.log('Quest villages, contacts and markets rendered')
import {Watch} from './dist/watch.js'
for(let watch of [0,1,2]){
 let s=new Watch({watch})
 await r.setup(s);r.frame()
 for(let beat of s.objectives){
 let i=s.index
 s.act('g')
 while(i===s.index&&s.p.hp&&s.seconds<300){
 if(s.ready)s.act('e')
 else s.tick(1/60,{shift:true,j:s.engaged})
 if(s.engaged&&!beat.seen){r.frame();beat.seen=true}
 }
 r.frame()
 }
}
console.log('Fort weather, combat and signals rendered')
