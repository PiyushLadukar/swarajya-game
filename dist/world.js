import {compose} from './direction.js'
import {maharaj} from "./maharaj.js"
import {rangeScene} from './rangeScene.js'
import {surf,art,materials} from './surface.js'
import * as T from './three.js'
import {group,mesh,box,ball,cyl,stick,batch,soldier,horse} from './models.js'
import {sites} from './story.js'
import {river,bridges,terrain,dist,sin,cos,PI,abs,max,min,hypot,clamp} from './sim.js'
import {software} from './soft.js'
let seed=9
const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
function texture(color,brick=false,repeat=1){
 let c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d')
 ctx.fillStyle='#474747';ctx.fillRect(0,0,256,256)
 if(brick)for(let y=0;y<8;y++)for(let x=-1;x<4;x++){
 let l=132+rand()*73;ctx.fillStyle='rgb('+l+','+l+','+l+')';ctx.fillRect(x*64+(y%2)*32,y*32,62.5,30)
 ctx.fillStyle='#ffffff35';ctx.fillRect(x*64+(y%2)*32,y*32,62.5,2)
 }
 let pixels=ctx.getImageData(0,0,256,256),out=new Uint8Array(65536)
 for(let i=0;i<65536;i++){
 let v=(brick?pixels.data[4*i]:173+sin(i%256*.064+(i>>8)*.1)*4+sin((i>>8)*.049)*4)+rand()*23-11
 out[i]=pixels.data[i*4]=pixels.data[i*4+1]=pixels.data[i*4+2]=v
 }
 ctx.putImageData(pixels,0,0);let t=new T.CanvasTexture(c);t.userData.grey=out;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4
 return new T.MeshStandardMaterial({map:t,color,roughness:.94})
}
const wood=0x613921,gold=0xd19947,cloth=0xff5608
function makeWorld(s,scene,low){
 seed=436;let stone=s.id===3?surf.red:surf.stone,round=s.id===3?surf.red:surf.tower,roof=surf.tile,rock=surf.cliff
 let water,statics=[],flags=[],pickups=[],birds=[]
 const heights=new Map(),land=[]
 const ground=(x,z)=>{
 if(x%1||z%1)return terrain(x,z,s.agra,true)
 let k=x*1024+z
 if(!heights.has(k))heights.set(k,terrain(x,z,s.agra,true))
 return heights.get(k)
 }
 function flag(o,x,y,z,h){
 cyl(o,wood,x,y+h*.5,z,.044,.079,h);ball(o,gold,x,y+h,z,.12,.17,.12)
 let g=new T.PlaneGeometry(1,1,10,2),m=new T.MeshBasicMaterial({color:cloth,side:T.DoubleSide}),a=mesh(o,g,m,x,y+h-.12,z);flags.push(a);return a
 }
 function fort(i){
 let [x,z]=sites[i],o=group(scene,x,ground(x,z)-.18,z),red=i===3
 let wall=i===1?8:6
 const tower=(x,z,r,h)=>{
 cyl(o,round,x,h*.5-.45,z,r,r*1.13,h+1,16)
 for(let y of [h-1,h-.38,h])cyl(o,stone,x,y,z,r+.14,r+.1,.18,16)
 for(let j=0;j<14;j++){
 let a=j*PI/7
 box(o,stone,x+r*.91*sin(a),h+.48,z+r*.91*cos(a),.86,1.08,.66).rotation.y=a
 if(j%2===0)box(o,0x2b1f18,x+(r+.05)*sin(a),h-1.54,z+(r+.05)*cos(a),.19,.62,.15).rotation.y=a
 }
 }
 function parapet(x,z,length,y,side=false){
 box(o,stone,x,y/2-.38,z,side?2:length,y+1,side?length:2)
 box(o,stone,x,y-.35,z,side?2.18:length,.24,side?length:2.18)
 for(let j=-length/2+.6;j<length/2;j+=1.52)box(o,stone,x+(side?0:j),y+.5,z+(side?j:0),side?1:.94,.98,side?.94:1)
 }
 for(let d of [-1,1]){
 parapet(9*d,0,12,wall);parapet(14*d,-10,20,wall-1,true)
 tower(6*d,0,3.12,wall+2);tower(13*d,-19,2.65,wall+1.1)
 if(red||i===5||i===15||i===18){cyl(o,stone,6*d,wall+2.3,0,1.93,1.93,.4)
 for(let j=0;j<8;j++)cyl(o,0xedc59c,d*6+1.53*sin(j*.785),wall+3.5,1.53*cos(j*.785),.11,.15,2.3)
 ball(o,red?0xf8e0be:0xc16431,6*d,wall+4.7,0,2.15,1.58,2.15)}
 }
 parapet(0,-20,28,wall-1)
 for(let x of [-10.89,-10.11])cyl(o,wood,x,wall*.5+.32,1.35,.057,.068,wall+1)
 for(let j=0;j<wall/.38;j++)box(o,0xa6703f,-10.5,j*.38+.3,1.36,.85,.069,.092)
 if(i===0){
 for(let side of [-1,1]){for(let j=0;j<3;j++)box(o,j?surf.arches:surf.house,side*8,1.7+j*3.6,-12,5,3.61,5)
 cyl(o,roof,side*8,11.35,-12,.73,4.55,1.66,4).rotation.y=PI/4}
 }
 if(i===1)for(let j of [-1,1]){tower(j*19,-4,3,6.5);parapet(j*16,-4,6,5.8)}
 if(i===2||i===4||i===14||i===17){cyl(o,stone,8,3,-13,2.89,3.12,6.1,10);for(let j=0;j<5;j++)cyl(o,0xa36e43,8,6.54+j*.98,-13,2.52-j*.49,3-j*.52,1.14,8)
 ball(o,gold,8,11.28,-13,.35,.71,.36)}
 
 box(o,stone,0,7,0,6.4,2.6,2)
 for(let j=-6;j<=6;j++){
 let t=j*PI/13
 box(o,red?0xffdb9c:surf.floor,3.1*sin(t),3+3.1*cos(t),0,.77,.68,2.4).rotation.z=-t
 }
 for(let k=-3;k<=3;k++)box(o,stone,k*.92,8.57,0,.66,.85,1.3)
 for(let d of [-1,1]){box(o,wood,d*2.88,1.71,-.5,.23,3.45,2.75)
 for(let y of [.55,1.76,2.9])box(o,gold,d*2.88,y,-.5,.29,.12,2.79)}
 box(o,surf.arches,0,7.15,1.24,5.45,2.12,.53)
 box(o,roof,0,8.27,1.34,5.92,.21,1.75).rotation.x=.19
 for(let d of [-1,1]){
 box(o,surf.silk,d*5.99,wall-1.17,3.31,1.17,4.79,.06)
 for(let y of [wall+.97,wall-3.29])box(o,gold,d*5.99,y,3.36,1.2,.061,.051)
 for(let j=0;j<5;j++)cyl(o,wood,d*2.73,1.67,-1.56+.51*j,.064,.072,3.29,8)
 }
 // Pillared hall
 let w=i===5?14:9
 box(o,stone,0,.26,-16,w,.53,5.5)
 for(let k=0;k<3;k++)box(o,stone,0,.12+k*.118,-12.46-k*.33,3,.24+k*.12,.45)
 for(let d of [-1,1])for(let j of [-.46,-.24,.24,.46]){
 cyl(o,wood,j*w,2.18,-16+d*2,.14,.19,3.51);cyl(o,gold,j*w,3.69,-16+d*2,.32,.18,.41)}
 for(let d of [-1,1])box(o,red?0xd8b38b:roof,0,4.39,-16+1.62*d,w+1,.26,3.86).rotation.x=d*.36
 if(i===5){box(o,0xb12e15,0,.55,-15.7,2.8,.02,4);box(o,gold,0,1.4,-17,1.8,2,.2);box(o,0xb5220d,0,1.13,-16.61,1.75,.32,.92)}
 if(i===2||i===4||i===1||i===13||i===16)tower(-9,-14,2.6,i===4?14:11)
 batch(o);statics.push(o)
 if(!red){flag(o,-5.7,wall+2,0,5.4);flag(o,1,.2,-10,7);if(i===5||i===15||i===18)flag(o,6,wall+6,0,4.7)}
 }
 for(let i of s.areas)fort(i)
 if(s.free)for(let i of s.areas.filter(i=>i>=13)){
 let [x,z]=sites[i]
 let o=group(scene,x,ground(x,z),z)
 for(let d of [-1,1]){
 for(let j=0;j<8;j++){
 let a=mesh(o,new T.DodecahedronGeometry(1,0),surf.cliff,d*(15+rand()*1.4),-4.6,2-j*3.3)
 a.scale.set(2.7,4.55,3.14);a.rotation.y=rand()*2
 }
 if(i%2===0)flag(group(o),d*12,5.8,-3,4.6)
 }
 statics.push(batch(o))
 }
 for(let {x,z,type} of s.build){
 let o=group(scene,x,ground(x,z),z)
 if(type==='palace'){
 for(let h of [0,3.45]){
 for(let k=-1;k<=1;k++)box(o,h||k?surf.arches:surf.house,k*4.33,h+1.45,0,4.33,3.6,5)
 for(let d of [-1,1]){
 box(o,roof,0,h+3.73,d*1.6,15,.31,3.92).rotation.x=d*.32
 for(let n=-3;n<=3;n++){
 box(o,wood,n*1.88,h+.21,d*2.57,1.89,.14,.21)
 box(o,0xe1a858,n*1.88,h+2.5,d*2.58,1.31,.16,.24)
 cyl(o,wood,n*1.88+.76,h+1.5,d*3.22,.095,.135,3.1)
 }
 }}
 batch(o);flag(o,0,7.8,0,4)
 }else if(type==='house'){
 box(o,surf.house,0,1.37,0,5,3.2,4);box(o,stone,0,-.76,0,5.16,1.35,4.16)
 for(let d of [-1,1]){
 box(o,roof,0,3.3,d*1.16,6,.2,2.92).rotation.x=.49*d
 box(o,stone,0,.05,d*2,2.1,.24,1.32)
 for(let k of [-1,1])cyl(o,wood,k*2.34,1.25,d*2.32,.073,.09,2.7)
 }
 }else if(type==='temple'){
 box(o,stone,0,.1,0,5,4.3,4);box(o,wood,0,1,2,1.3,2,.2)
 for(let j=0;j<6;j++)cyl(o,j%2?0xc58245:0xe4b875,0,2.56+j*.67,0,2.22-j*.34,2.66-j*.36,.75,8)
 ball(o,gold,0,6.55,0,.36,.43,.36);batch(o);flag(o,0,6.5,0,2.25)
 }else if(type==='tent'){for(let d of [-1,1])box(o,0xe1b87b,d*1.22,1.16,0,3.6,.12,5).rotation.z=-d*.82}
 else{
 for(let d of [-1,1])for(let t of [-1,1])cyl(o,wood,d*1.82,1.13,t*1.13,.055,.071,2.47)
 for(let j=-3;j<=3;j++)box(o,j%2?0xb42d16:0xf4c983,j*.59,2.4,0,.6,.09,2.81).rotation.x=.13
 box(o,wood,0,.48,0,3.8,.86,1.5)
 for(let j=0;j<28;j++)ball(o,[0xe09325,0x9a3013,0x67902d][j%3],rand()*3.3-1.6,.98,rand()-.5,.135,.14,.13,5)
 }
 statics.push(type==="palace"||type==="temple"?o:batch(o))
 }
 // Chunk terrain for frustum culling
 let palette=[surf.grass,surf.left,surf.right,surf.road,surf.floor,surf.road]
 const shadeMap=new Float32Array(550*550)
 function stain(x,z,rx,rz,power){
 for(let i=Math.floor(x-rx);i<=x+rx;i++)for(let j=Math.floor(z-rz);j<=z+rz;j++){
 let strength=power*max(0,1-((i-x)/rx)**2-((j-z)/rz)**2)
 let k=(i+275)*550+j+275
 shadeMap[k]=max(shadeMap[k],strength)
 }}
 for(let a of s.trees)stain(a.x+1,a.z+1,2.9*a.size,2.7*a.size,.57)
 for(let a of s.blocks)stain(a.x+1,a.z+1,a.w+3,a.d+3,.68)
 palette=palette.map(m=>new T.MeshStandardMaterial({map:m.map,color:m.color,bumpMap:m.map,bumpScale:.036,roughness:.9,vertexColors:true}))
 let chunks=new Map()
 function get(x,z){let k=floor(x/25)+','+floor(z/25);if(!chunks.has(k))chunks.set(k,group(scene));return chunks.get(k)}
 let floor=Math.floor
 function path(x,z){if(abs(x)<2.72||s.areas.some(i=>abs(x-sites[i][0])<2.68&&abs(z-sites[i][1]-10)<26))return true
 return !s.agra&&(bridges.some(v=>abs(v-z)<2.2)||abs(z-83)<2.5&&x<0)}
 const edge=s.agra?60:s.free?264:132
 for(let x=-edge;x<edge;x+=22)for(let z=-edge;z<edge;z+=22){
 let parts=palette.map(()=>({pos:[],uv:[],light:[]})),d=2
 for(let a=x;a<x+22;a+=d)for(let b=z;b<z+22;b+=d){
 if(s.coast&&b<0)continue
 let n=a+1,m=b+1,j=s.agra?5:path(n,m)?3:0
 if(s.areas.some(i=>abs(n-sites[i][0])<14&&m<sites[i][1]&&m>sites[i][1]-20))j=4
 if(j===3&&(!bridges.some(v=>abs(v-m)<2.2))){
 for(let id of [0,...s.areas]){
 let center=sites[id][0]
 if((center===0||abs(m-sites[id][1]-10)<26)&&abs(n-center)<=1.51&&m>sites[id][1]-1){
 j=n<center?1:2;break
 }
 }
 }
 let r=parts[j]
 for(let [u,v] of [[0,0],[0,d],[d,0],[d,0],[0,d],[d,d]]){let x=a+u,z=b+v,L=.91+.077*sin(x*.5+z*.27)+.057*cos(x*1.73-z*.81)-(shadeMap[(x+275)*550+z+275]||0)
 r.light.push(L,L,L+.025);r.pos.push(a+u,ground(a+u,b+v),b+v);let size=j===0?3.8:j===4?4.8:4;r.uv.push(j===1||j===2?u/2:(a+u)/size,(b+v)/size)}
 }
 parts.forEach((r,i)=>{if(!r.pos.length)return;let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(r.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(r.light,3));g.setAttribute('uv',new T.Float32BufferAttribute(r.uv,2));g.computeVertexNormals();let a=mesh(scene,g,palette[i]);a.castShadow=false;land.push({x:x+11,z:z+11,a})})
 }
 if(!s.agra){
 let stream=new T.PlaneGeometry(12,2*edge+4,4,edge+2);stream.rotateX(-PI/2);let p=stream.attributes.position
 for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+river(p.getZ(i)))
 water=mesh(scene,stream,new T.MeshStandardMaterial({color:0x459694,roughness:.18,metalness:.22}),0,-.85,0)
 for(let z of bridges){let o=group(scene,river(z),.21,z)
 for(let j=-13;j<=13;j++)box(o,j%2?wood:0x8f5632,j*.52,0,0,.507,.32,4.35)
 for(let d of [-1,1]){box(o,wood,0,.89,2.17*d,14,.13,.13);for(let i=-6;i<=6;i+=2)box(o,wood,i,0,d*2.17,.13,2,.14)}
 batch(o)}
 }
 if(s.coast){
 const sea=new T.PlaneGeometry(320,182,100,74);sea.rotateX(-PI/2)
 let pos=sea.attributes.position
 for(let j=0;j<pos.count;j++)pos.setY(j,rand()*.26)
 sea.computeVertexNormals();mesh(scene,sea,new T.MeshStandardMaterial({color:0x337e82,metalness:.18,roughness:.3}),0,-.28,-90)
 for(let j=0;j<5;j++){
 let boat=group(scene,j===0?(s.id===14?1:14):rand()*74-37,0,j===0?-2:-12-rand()*20)
 let hull=ball(boat,surf.leather,0,.1,0,4,.99,1.53,12)
 cyl(boat,wood,0,4,0,.05,.13,8)
 let canvas=new T.PlaneGeometry(5.2,5.41,6,8),pos=canvas.attributes.position
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),y=pos.getY(i)
 pos.setXYZ(i,x*(.55-y*.15),y,.63*(1-x*x/7)*(1-y*y/7))
 }
 canvas.computeVertexNormals()
 let sail=mesh(boat,canvas,new T.MeshStandardMaterial({side:T.DoubleSide,color:0xf7d2a3}),0,4.6,0)
 stick(boat,wood,[-.65,7.25,0],[.65,7.25,0],.053)
 stick(boat,wood,[-3.7,.48,0],[0,7.28,0],.037)
 stick(boat,wood,[3.7,.48,0],[0,7.28,0],.037)
 boat.rotation.y=.45+rand()*.8;flag(boat,0,7.8,0,1.55)
 }
 }
 const canopy=new T.DodecahedronGeometry(1,0),plane=new T.PlaneGeometry()
 function sprig(x,z,width,height,m,angle,cross=true){
 const o=get(x,z),y=ground(x,z)+height*.47
 for(let j=0;j<(cross?2:1);j++){
 let item=mesh(o,plane,m,x,y,z);item.scale.set(width,height,1);item.rotation.y=angle+j*PI*.5;item.castShadow=height>1.5
 }
 }
 for(let {x,z,size:r} of s.trees){
 if(abs(x)>edge||abs(z)>edge||s.coast&&z<4)continue
 let n=rand()<.5
 sprig(x,z,(n?5.9:4.6)*r,5.6*r,n?surf.oak:surf.mango,rand()*PI)
 }
 for(let j=0;j<(s.agra?550:s.free?13200:3900);j++){
 let x=rand()*edge*2-edge,z=rand()*edge*2-edge
 if(path(x,z)||s.coast&&z<5||s.areas.some(i=>abs(x-sites[i][0])<14&&z<sites[i][1]&&z>sites[i][1]-20))continue
 let y=ground(x,z),o=get(x,z),r=.32+rand()*.94
 if(j%6===0)mesh(o,canopy,rock,x,y-.15,z).scale.set(r,r*.65,r*.9)
 else if(j%4===0)sprig(x,z,r*2,r*1.6,surf.bush,rand()*PI)
 else if(!s.agra)sprig(x,z,r*1.15,r*.68,surf.tuft,rand()*PI)
 }
 for(let i of s.areas){
 let [x,z]=sites[i]
 for(let d of [-1,1]){
 for(let j=0;j<74;j++){
 let u=x+d*(1.7+rand()*4.62),v=z+rand()*35+1.8,r=.11+rand()*.51
 sprig(u,v,1.45*r,r,surf.tuft,rand()*1.36-.68,false)
 }
 for(let j=0;j<16;j++){
 let u=x+d*(5+rand()*10),v=z+4+rand()*19,r=.73+rand()*1.45
 mesh(get(u,v),canopy,rock,u,ground(u,v)-.56,v).scale.set(r,r*.81,r)
 }
 sprig(x+d*9,z+17,9,9.8,d===1?surf.oak:surf.mango,.12*d)
 }
 }
  for(let o of chunks.values()){batch(o);let first=o.children[0];if(first){first.geometry.computeBoundingSphere();o.anchor=first.geometry.boundingSphere.center}}
 heights.clear()
 let actors=[]
 function person(p,k){let m=k?soldier(scene,k):maharaj(scene);actors.push([p,m]);return m}
 let hero=person(s.p,0),mount=horse(scene);hero.outfit(s.outfit);person(s.guide,1)
 s.guards.forEach(p=>person(p,2));s.friends.forEach((p,i)=>person(p,3));s.enemies.forEach(p=>person(p,2))
 const herd=s.deer.map((a,i)=>{
 let o=group(scene),fur=surf.coat,legs=[],neck=group(o,0,.86,-.35)
 ball(o,fur,0,.82,0,.166,.211,.54)
 ball(o,0xe7c998,0,.75,0,.149,.146,.467)
 ball(o,0xe7c998,0,.88,.49,.071,.132,.063).rotation.x=-.61
 ball(neck,fur,0,.17,-.1,.1,.31,.134).rotation.x=-.51
 ball(neck,fur,0,.417,-.295,.096,.11,.201).rotation.x=-.39
 ball(neck,0x29180d,0,.36,-.469,.047,.04,.05)
 for(let d of [-1,1]){
 ball(neck,0x1b1310,.084*d,.429,-.32,.022,.021,.023)
 ball(neck,fur,.1*d,.539,-.21,.049,.116,.024).rotation.z=-.85*d
 if(i%2===0){
 stick(neck,0x4c321c,[.05*d,.496,-.24],[.17*d,.85,-.12],.016)
 stick(neck,0x4c321c,[.11*d,.65,-.18],[.14*d,.76,-.29],.012)}
 for(let j of [-1,1]){
 let l=group(o,d*.104,.801,j*.345);legs.push(l)
 cyl(l,fur,0,-.206,0,.062,.031,.434,6)
 cyl(l,0x583321,0,-.59,0,.032,.023,.39,6)
 cyl(l,0x27170e,0,-.769,0,.028,.038,.083,6);batch(l)
 }}
 batch(o);batch(neck)
 return t=>{o.visible=dist(a,s.p)<39;if(!o.visible)return
 o.position.set(a.x,s.height(a.x,a.z)+a.pace*.13*abs(sin(a.walk)),a.z);o.rotation.y=-a.angle
 neck.rotation.x=(1-a.pace)*(-1.36+.8*sin(t*.97+i))
 legs.forEach((l,j)=>l.rotation.x=(j===0||j===3?1:-1)*.83*a.pace*cos(a.walk))}}
 )
 const campfires=s.camps.map(({x,z})=>{
 let o=group(scene,x,ground(x,z),z),flames=group(o)
 for(let j=0;j<9;j++){
 let a=j*PI*2/9
 ball(o,rock,.57*cos(a),.103,.57*sin(a),.19,.163,.17,6)
 stick(o,wood,[.45*cos(a),.13,.45*sin(a)],[0,.52,0],.066)
 cyl(flames,new T.MeshBasicMaterial({color:j%2?0xffda56:0xff6a09}),.18*cos(a),.548,.18*sin(a),.004,.14,.63+rand()*.51,6)
 }
 batch(o);batch(flames)
 return {o,flames}
 })
 const ember=new T.PointLight(0xff6f14,12,7);scene.add(ember)
 const ring=mesh(scene,new T.TorusGeometry(2.42,.059,6,48),new T.MeshBasicMaterial({color:0xffc453}))
 let dust=group(scene),particles=[]
 let grain=new T.IcosahedronGeometry(.022,0)
 for(let i=0;i<27;i++){
 let m=mesh(dust,grain,i%3===0?0xcba878:0x9c714a);m.castShadow=false;particles.push(m)
 }
 let rain=new T.Group();scene.add(rain)
 let drops=[]
 for(let j=0;j<180;j++){let drop=box(rain,0xd7dfe3,rand()*20-10,rand()*13,rand()*20-10,.014,.25,.014);drop.rotation.z=.09;drop.castShadow=false;drops.push(drop)}
 let shade=new T.MeshBasicMaterial({color:0x281b0d,transparent:true,opacity:.28,depthWrite:false});shade.userData.shadow=true
 let shadows=[...actors.map(b=>b[0]),s.horse].map((p,i)=>{let a=mesh(scene,new T.CircleGeometry(1,12),shade);a.rotation.x=-PI/2;a.scale.set(.42,.32,1);return a})
 for(let [i,l] of s.loot.entries()){
 let coin=cyl(scene,new T.MeshBasicMaterial({color:0xffcc32}),l.x,ground(l.x,l.z)+.74,l.z,.33,.33,.114,14);coin.rotation.x=PI/2;pickups.push(coin)
 }
 let fires=[]
 for(let [i,a] of s.targets.entries())if(a.type==='fire'){
 let o=group(scene,a.x,ground(a.x,a.z),a.z)
 cyl(o,wood,0,.75,0,.085,.13,1.5);cyl(o,0x312118,0,1.57,0,.31,.152,.28)
 let flare=ball(o,new T.MeshBasicMaterial({color:0xff9a19}),0,1.91,0,.21,.49,.21)
 let lamp=new T.PointLight(0xff7617,17,9);lamp.position.set(0,1.93,0);o.add(lamp);fires.push({i,flare,lamp})
 }
 const sparks=group(scene),glint=new T.MeshBasicMaterial({color:0xffdc78})
 for(let i=0;i<18;i++)box(sparks,glint,0,0,0,.018,.12,.014).castShadow=false
 let parcel=group(scene);box(parcel,wood,0,.23,0,.92,.46,.54)
 for(let x of [-.29,.29])box(parcel,gold,x,.24,0,.08,.5,.57)
 for(let i=0;i<7;i++){let o=group(scene);for(let d of [-1,1])box(o,0x261a10,d*.39,0,0,.8,.041,.17);birds.push(o)}
 return t=>{
 let p=s.p
 sparks.visible=!!s.clash
 if(s.clash){
 let {x,z,age:u}=s.clash;sparks.position.set(x,s.height(x,z)+1.28,z)
 sparks.children.forEach((o,i)=>{let a=i*2.41,r=(1+i%4)*u
 o.position.set(r*cos(a),u*(2+sin(i)*3-9*u),r*sin(a));o.rotation.z=a+u*8;o.scale.setScalar(max(0,1-u*3))})
 }
 herd.forEach(move=>move(t))
 ring.visible=!!s.racing
 if(s.racing){let g=s.goal;ring.position.set(g.x,s.height(g.x,g.z)+1.43,g.z);ring.rotation.y=Math.atan2(p.x-g.x,p.z-g.z)}
 let range=15;ember.visible=false
 for(let {o,flames} of campfires){
 let d=dist(o.position,p);o.visible=d<52;flames.scale.y=1+.16*sin(t*12)+.123*sin(t*23);flames.rotation.y=t*2
 if(d<range){range=d;ember.visible=true;ember.position.copy(o.position);ember.position.y+=.94;ember.intensity=12+sin(t*14)*2}
 }
 for(let {i,lamp,flare} of fires){
 lamp.visible=flare.visible=i<s.step
 flare.scale.y=.49+sin(t*12)*.095;lamp.intensity=17+cos(t*16)*4
 }
 rain.visible=!s.agra&&sin(t*.052-2)>.72
 if(water){
 let verts=water.geometry.attributes.position
 for(let i=0;i<verts.count;i++){let x=verts.getX(i),z=verts.getZ(i)
 verts.setY(i,.095*sin(3.1*x+t*1.8+z)+.062*sin(z*2.7-t*3.1))
 }
 verts.needsUpdate=true;water.geometry.computeVertexNormals()
 }
 dust.visible=!rain.visible&&!p.jump&&!s.climb&&p.speed>4.3
 if(dust.visible){
 dust.position.set(p.x,s.height(p.x,p.z),p.z);dust.rotation.y=-p.angle
 particles.forEach((m,i)=>{let a=(t*2.4+.618*i)%1
 m.position.set((.13+.34*a)*cos(i*12.2),.052+sin(a*PI)*.31,(p.mounted?.77:.13)+a*(1+p.run))
 m.scale.setScalar((1-a)*(.62+.56*p.run))})
 }
 if(rain.visible){
 rain.position.set(p.x,s.height(p.x,p.z)+s.climb,p.z)
 drops.forEach((drop,j)=>{drop.position.y=12-((t*14+j*3.127)%12)})
 }
 for(let patch of land)patch.a.visible=dist(patch,p)<(low?104:151)||s.shot!==undefined&&dist(patch,s.guide)<75
 for(let o of statics)o.visible=dist(o.position,p)<(low?76:125)
 for(let o of chunks.values())o.visible=!o.anchor||dist(o.anchor,p)<(low?47:77)||s.shot!==undefined&&dist(o.anchor,s.guide)<46
 for(let a of flags){
 let b=a.geometry.attributes.position
 for(let n=0;n<b.count;n++){let u=n%11/10,v=floor(n/11)/2;b.setXYZ(n,u*3.7,-v*1.75*(1-u)+u*.23*sin(7*u-3*t),.5*u*sin(u*9-t*4))}
 b.needsUpdate=true
 }
 p.onLadder=!!s.direction
 if(s.id===0&&!s.free&&!s.arena)s.guide.dispatch=s.step===0
 actors.forEach(([b,m],i)=>{m.visible=(b.hp!==0||b.fall>0)&&(dist(b,p)<42||s.shot!==undefined&&b===s.guide)&&!(b===s.guide&&s.spar);if(m.visible)m.pose(b,s.height(b.x,b.z)+(b===p?s.climb:0),t)
 if(b.maxHp){m.rotation.x=0;if(b.fall)m.rotateX(1.35*(1-b.fall/.43));m.scale.setScalar(b.maxHp>=4?1.08:1)}
 let a=shadows[i];a.visible=m.visible&&!(b===p&&s.climb);a.position.set(b.x,s.height(b.x,b.z)+.06,b.z);a.scale.set(b.mounted?.79:.65,b.mounted?1.32:.59,1)})
 mount.visible=dist(s.horse,p)<54;mount.pose(s.horse,s.height(s.horse.x,s.horse.z)+(p.mounted?p.jump:0),s.horse.stride??p.walk,s.horse.gallop??(p.mounted?p.pace:0),t)
 let sh=shadows.at(-1);sh.visible=!p.mounted;sh.position.set(s.horse.x,s.height(s.horse.x,s.horse.z)+.055,s.horse.z);sh.scale.set(.72,1.25,1);sh.rotation.z=s.horse.angle
 pickups.forEach((a,i)=>{a.visible=s.shot===undefined&&!s.coins.includes(i);a.rotation.z=t*2})
 parcel.visible=s.target?.type==='item';if(parcel.visible){let a=s.target;parcel.position.set(a.x,s.height(a.x,a.z)+(0),a.z)}
 birds.forEach((o,i)=>{let a=t*.23+i*.63;o.position.set(p.x+sin(a)*(23+i),18+i*.6+sin(a*3),p.z-16+cos(a)*15);o.rotation.y=a-PI/2;o.children.forEach((w,j)=>w.rotation.z=(j?1:-1)*.32*sin(5*t+i))})
 }
}
function studio(s,scene,camera){
 const hero=maharaj(scene),st=group(scene)
 cyl(st,surf.floor,0,-.097,0,2.15,2.21,.194,48)
 cyl(st,gold,0,-.126,0,2.205,2.22,.024,48)
 box(st,surf.stone,0,-.49,0,27,.59,22)
 for(let j=-7;j<=7;j++){
 box(st,surf.stone,j*1.37,.19,-4,1.38,.8,1.3)
 box(st,surf.floor,j*1.37,.603,-4,1.4,.093,1.38)
 box(st,surf.stone,j*1.37,.851,-4,.7,.53,.92)
 }
 for(let x of [-3.4,3.4]){
 cyl(st,surf.stone,x,2,-2.7,.41,.47,4.5,12)
 for(let y of [.12,.34,2.6,2.73])cyl(st,surf.floor,x,y,-2.7,.61,.64,.11,12)
 box(st,surf.ruby,x,1.87,-2.16,.55,1.8,.03)
 }
 batch(st)
 let shade=new T.MeshBasicMaterial({color:0x180f03,transparent:true,opacity:.5,depthWrite:false});shade.userData.shadow=true
 let shadow=mesh(scene,new T.CircleGeometry(.61,22),shade,0,.014,0);shadow.rotation.x=-PI/2;shadow.scale.y=.59
 return t=>{
 hero.outfit(s.outfit)
 s.p.angle=s.previewAngle
 hero.pose(s.p,0,t)
 let narrow=camera.aspect<1.05
 let reserved=narrow?min(.39,180/innerHeight):0
 let d=(s.closeup?1.24:3.44)/(1-reserved)
 let y=s.closeup?1.604:.983
 camera.fov=39;camera.updateProjectionMatrix()
 let offset=narrow?0:d*.142*camera.aspect
 camera.position.set(offset,y+.055,d)
 camera.lookAt(offset,y-reserved*.35*d,0)
 }
}
export function renderer(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
 const engine=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true}):software(canvas)
 let scene,s,update,sky,sun,hemi,w,h,quality=1,skyColor=new T.Color(),dir=new T.Vector3(),camera=new T.PerspectiveCamera(58,1,.1,320)
 let camHeight,prev,camDist,offset,fast=false,rest=0
 function resize(level=quality){
 quality=level
 let sw=level?(fast?.65:1):.51
 let ratio=min(gl?1.55:1,(gl?2100*(level?1:.75):(s?.studio?1500:1050)*sw)/innerWidth,(gl?1440*(level?1:.75):(s?.studio?1080:728)*sw)/innerHeight)
 w=Math.round(innerWidth*ratio);h=Math.round(innerHeight*ratio)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 if(gl){engine.setSize(w,h,false);engine.shadowMap.enabled=!!quality;engine.shadowMap.type=T.PCFShadowMap}
 else engine.resize(w,h)
 }
 window.addEventListener('resize',()=>resize());resize()
 async function setup(game){
 await materials()
 camera.fov=58;camera.updateProjectionMatrix();camHeight=null;prev=0;camDist=0;offset=0
 if(scene)scene.traverse(a=>{if(a.isMesh){a.geometry.dispose();a.material.map?.dispose();a.material.dispose()}})
 s=game
 resize()
 let landscape=s.coast||s.agra||s.stateworld&&(s.site.lon>75.2||s.site.level<45)?'sky':'ridge'
 art.panorama=art[landscape+'Pixels']
 // The same ridge panorama is lit by moonlight at Panhala and diffuse light at Raigad.
 let moon=s.watch?.sky==='night',rain=s.watch?.sky==='rain'
 if(!gl&&art.panorama&&(moon||rain)){
 art.panorama=art.panorama.map(px=>{
 let r=px&255,g=(px>>8)&255,b=(px>>16)&255,l=.27*r+.6*g+.13*b
 return moon?(255<<24)|(l*.85+37<<16)|(l*.55+16<<8)|(l*.32+5|0):
 (255<<24)|(l*.84+b*.1+14<<16)|(l*.8+g*.16+6<<8)|(l*.74+r*.14|0)
 })
 }
 scene=new T.Scene();scene.fog=new T.Fog(0xffd297,7,gl?124:83);sun=new T.DirectionalLight(0xffd296,2);hemi=new T.HemisphereLight(0xffefdb,0xb29985,1.55)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:.5,far:130});sun.shadow.bias=-.0005;sun.shadow.normalBias=.036;sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun,sun.target,hemi)
 if(gl){
 let env=new T.Texture(art[landscape]);env.needsUpdate=true;env.colorSpace=T.SRGBColorSpace;env.wrapS=T.MirroredRepeatWrapping
 sky=mesh(scene,new T.SphereGeometry(255,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{env:{value:env},power:{value:1},grade:{value:moon?1:rain?2:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v; uniform sampler2D env; uniform float power;uniform float grade;void main(){vec3 d=normalize(v); float u=.5+atan(d.x,-d.z)/3.141593; float y=.32+asin(d.y)*.82; vec3 rgb=texture2D(env,vec2(u,clamp(y,.001,.999))).rgb;float l=dot(rgb,vec3(.27,.6,.13));if(grade==1.)rgb=l*vec3(.07,.19,.49)+vec3(.002,.008,.032);if(grade==2.)rgb=mix(rgb,vec3(.68,.86,1.)*l,.86);gl_FragColor=vec4(rgb*power,1.);\n#include <colorspace_fragment>\n}'}))
  sky.castShadow=false;sky.receiveShadow=false
 }
 update=s.studio?studio(s,scene,camera):s.range?rangeScene(s,scene,camera):s.stateworld?stateScene(s,scene,camera,!gl):makeWorld(s,scene,!gl)
 }
 function frame(film=0){
 let {p,yaw,pitch,time:t}=s,day=.5+.5*cos(t*.024-1.15),a=t*.012-.58
 if(!gl&&quality){
 let active=(s.shot!==undefined&&s.shot<24)||p.pace>.1||p.jump||p.attack||p.dodge||s.direction||s.target?.type==='fight'
 rest=active?0:rest+1
 if(!fast&&active){fast=true;resize()}
 if(fast&&rest>8){fast=false;resize()}
 }
 let cloud=s.watch?s.watch.sky==='rain'?1:0:s.agra||s.studio?0:clamp((sin(t*.052-2)-.62)*10,0,1);day*=1-cloud*.45
 if(s.watch){
 day=[.59,.26,.83][s.number]
 a=[-.78,.88,.54][s.number]
 }
 scene.fog.far=(gl?124:83)-cloud*34
 dir.set(sin(a),.35+.57*day,-.54).normalize()
 const lightX=s.range?0:p.x,lightZ=s.range?-11:p.z
 sun.position.copy(dir).multiplyScalar(65).add(new T.Vector3(lightX,0,lightZ));sun.target.position.set(lightX,0,lightZ)
 hemi.intensity=.61+day*1.31;sun.intensity=.32+day*2.42
 scene.fog.color.set(0x39426a).lerp(new T.Color(0xffc084),min(1,day*1.52)).lerp(new T.Color(0xffedc8),max(0,day-.68)*2.8)
 skyColor.set(0x101833).lerp(new T.Color(0x669ac9),day)
 scene.fog.color.lerp(new T.Color(0x88959c),cloud*.83);if(s.coast)scene.fog.far=131
 if(s.stateworld){
 let base=s.height(p.x,p.z)
 sun.position.y+=base;sun.target.position.y=base
 scene.fog.far=292-cloud*50;scene.fog.color.lerp(new T.Color(0x968b80),day*.84)
 }
 if(s.watch){
 scene.fog.color.set([0x82959d,0x24334c,0xd39b6b][s.number])
 scene.fog.far=[107,89,211][s.number]
 hemi.color.set([0xe0f1ff,0x9fbefa,0xffefd8][s.number])
 sun.color.set([0xd5e9fb,0xafc7ed,0xffc192][s.number])
 }
 if(s.studio){
 dir.set(-.29,.72,.75).normalize()
 sun.position.copy(dir).multiplyScalar(55);sun.target.position.set(0,1,0)
 hemi.intensity=1.72;sun.intensity=2.2;day=.81
 }
 update(t)
 if(s.range||s.studio){/* Range uses a fixed viewpoint */}else if(film){
 let [x,z]=sites[s.base],a=film*.138,h=s.height(x,z);if(s.base===6)z-=16
 camera.position.set(x+sin(a)*26,h+9+sin(a)*2,z+cos(a)*29);camera.lookAt(x,h+5,z-3)
 }else{
 const dt=clamp(t-prev,0,.1);prev=t
 let melee=!!(s.spar||s.target?.type==='fight')
 if(melee)pitch+=.175
 let goalHeight=s.height(p.x,p.z)+s.climb+(melee?1.21:1.46)+(p.mounted?.76:0)+p.jump*.72-p.tuck*.23
 camHeight=camHeight===null?goalHeight:camHeight+(goalHeight-camHeight)*(1-Math.exp(-dt*16))
 let y=camHeight-.049*sin(PI*p.landing/.24)+.019*p.pace*sin(p.walk*2)+s.shake*(rand()-.5)*.5
 let fov=59+p.run*7+(p.dodge>.2?3:0)+(s.clash?1.3:0)+(p.mounted?4:0)-(p.block?4:0);if(s.shot!==undefined){camera.fov=59;camDist=0;offset=.69}else camera.fov+=(fov-camera.fov)*(1-Math.exp(-dt*7));camera.updateProjectionMatrix()
 
 let focus=new T.Vector3(p.x,y,p.z),d=(p.mounted?5.38:melee?4.86:4.05)*s.zoom,b=new T.Vector3(-sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
 for(let i=.25;i<=d;i+=.17){let x=p.x+b.x*i,z=p.z+b.z*i,h=y+b.y*i;if(s.solid(x,z,.18,h)||h<s.height(x,z)+.26||s.areas.some(n=>abs(x-sites[n][0])<3.25&&abs(z-sites[n][1])<1.28&&h-s.height(x,z)>5.3)){d=max(.32,i-.24);break}}
 camDist=!camDist||camDist>d?d:camDist+(d-camDist)*(1-Math.exp(-dt*6))
 let side=p.mounted?.49:melee?.53:p.block?.85:.69
 offset+=((camDist<2?0:side)-offset)*(1-Math.exp(-dt*8))
 let dx=offset*cos(yaw),dz=offset*sin(yaw)
 let eye=focus.clone().addScaledVector(b,camDist)
 if(!s.solid(eye.x+dx,eye.z+dz,.2,eye.y)){eye.x+=dx;eye.z+=dz;focus.x+=dx;focus.z+=dz}
 camera.position.copy(eye);camera.lookAt(focus);camera.rotateX(s.climb?-.045:p.mounted?.06:.096)
 camera.rotateZ(p.lean*.014+s.shake*(rand()-.5)*.038)
 }
 if(s.shot!==undefined)compose(camera,s)
 if(gl){sky.material.uniforms.power.value=.095+.905*day;sky.position.copy(camera.position);engine.render(scene,camera)}
 else engine.render(scene,camera,dir,day,skyColor,scene.fog.color)
 if(s.range||s.studio||!s.goal)return
 let g=s.goal,r=Math.hypot(g.x-p.x,g.z-p.z)
 let v=(s.stateworld&&r>150?new T.Vector3(p.x+50*(g.x-p.x)/r,s.height(p.x,p.z)+2.51,p.z+50*(g.z-p.z)/r):new T.Vector3(g.x,s.height(g.x,g.z)+2.51,g.z)).project(camera)
 let behind=v.z>1
 return [behind?(v.x>0?6:94):clamp(50+50*v.x,5,95),behind?50:clamp(50-50*v.y,14,78)]
 }
 return {setup,resize,frame,gl:!!gl}
}

import {landscape as stateScene} from './landscape.js'
