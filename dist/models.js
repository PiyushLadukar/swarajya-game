import {surf} from './surface.js'
import * as T from './three.js'
import {mergeGeometries} from './merge.js'
const {PI,sin,cos}=Math
const materials=new Map(),geoms=new Map()
export function mat(color){if(color.isMaterial)return color
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.87}))
 return materials.get(color)}
export function group(parent,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a}
export function mesh(o,g,m,x=0,y=0,z=0){let a=new T.Mesh(g,mat(m));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;o.add(a);return a}
function geom(id,gen){if(!geoms.has(id))geoms.set(id,gen());return geoms.get(id)}
export function box(o,c,x,y,z,w,h,d){let a=mesh(o,geom('b',()=>new T.BoxGeometry()),c,x,y,z);a.scale.set(w,h,d);return a}
export function ball(o,c,x,y,z,w,h,d,n=8){let a=mesh(o,geom('s'+n,()=>new T.SphereGeometry(1,n,6)),c,x,y,z);a.scale.set(w,h,d);return a}
export function cyl(o,c,x,y,z,r,s,h,n=10){let a=mesh(o,geom('c'+r/s+'-'+n,()=>new T.CylinderGeometry(r/s,1,1,n)),c,x,y,z);a.scale.set(s,h,s);return a}
export function stick(o,c,a,b,r){let p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);let m=cyl(o,c,...p.lerp(q,.5).toArray(),r,r,v.length(),6);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m}
export function batch(root){
 const parts=new Map()
 for(let o of root.children.slice()){
 if(!o.isMesh)continue
 let list=parts.get(o.material)||[];parts.set(o.material,list)
 o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);list.push(g);root.remove(o)
 }
 for(let [m,arr] of parts)mesh(root,mergeGeometries(arr),m)
 return root
}
const gold=0xe8ac46,iron=0xa4b8bf,dark=0x281811,boot=0x47231a
// Rows from the brow to the underside of the beard. Width, front and side depth
// vary independently so the chin keeps its silhouette in profile.
function sculptFace(head){
 let face=new T.PlaneGeometry(1,1,48,44),{position:v,uv}=face.attributes
 let rows=[
 [0,.102,.105,.131,.009],[.13,.068,.108,.145,.012],[.24,.035,.109,.138,.012],
 [.36,.006,.113,.145,.009],[.48,-.025,.11,.145,.008],[.58,-.052,.107,.143,.008],
 [.68,-.08,.105,.148,.007],[.78,-.111,.099,.147,-.001],[.88,-.14,.089,.149,-.015],
 [.96,-.156,.069,.139,-.033],[1,-.163,.051,.106,-.035],[1.04,-.135,.032,.03,-.011]]
 const bump=(x,y,rx,ry)=>Math.exp(-x*x/(rx*rx)-y*y/(ry*ry))
 for(let i=0;i<v.count;i++){
 let u=uv.getX(i),t=(1-uv.getY(i))*1.04,j=1
 while(j<rows.length-1&&rows[j][0]<t)j++
 let a=rows[j-1],b=rows[j],f=(t-a[0])/(b[0]-a[0])
 let val=n=>a[n]+(b[n]-a[n])*f
 let x=cos(PI*u),side=Math.abs(x),depth=sin(PI*u)
 let nose=.024*bump(x,t-.39,.117,.196)+.02*bump(x,t-.49,.167,.061)+.012*bump(side-.18,t-.50,.079,.047)
 let bone=.011*bump(side-.58,t-.375,.29,.105)-.008*bump(side-.42,t-.246,.24,.055)+.006*bump(side-.41,t-.157,.29,.054)
 let lips=.005*bump(x,t-.707,.34,.034)
 v.setXYZ(i,x*val(2),val(1)+Math.max(0,t-.57)*side*side*.062,val(4)*(1-depth)-(val(3)+bone+nose+lips)*depth)
 uv.setXY(i,.5-x*(.441+.045*depth),Math.max(.008,1-t))
 }
 face.computeVertexNormals()
 mesh(head,face,surf.guard)
 // Upper eyelids close briefly at uneven intervals.
 const original=uv.array.slice();uv.setUsage(T.DynamicDrawUsage)
 let previous=0
 return time=>{
 let cycle=time%9.7
 let amount=Math.max(0,1-Math.min(Math.abs(cycle-3.1),Math.abs(cycle-7.75))/.102)
 if(amount===previous)return
 for(let i=0;i<uv.count;i++){
 let x=original[i*2]-.5,t=1-original[i*2+1]
 if(t<.16||t>.328)continue
 let eye=Math.abs(x)-.22,falloff=Math.exp(-((eye/.102)**4))
 uv.setY(i,1-t+.059*amount*falloff*Math.max(0,1-Math.abs(t-.258)/.068))
 }
 uv.needsUpdate=true;previous=amount
 }
}
export function soldier(root,kind=0){
 let body=group(root),torso=group(body,0,.89,0),coat=[surf.ivory,0xd09756,0x365068,0x9e3330][kind],turban=[surf.stole,0xc94017,0x627487,0xf6cf96][kind],belt=surf.silk,skin=kind?0x995c3c:surf.skin
 // Angarkha, sash, leather cuirass and turban folds
 let skirt=group(torso,0,.155,0)
 let pleats=new T.CylinderGeometry(.197,.298,.443,56,4,true),vtx=pleats.attributes.position
 for(let i=0;i<vtx.count;i++){
 let a=2*PI*pleats.attributes.uv.getX(i),f=1+.056*sin(a*14)+.017*cos(a*21)
 vtx.setXYZ(i,vtx.getX(i)*f,vtx.getY(i)+.008*cos(14*a),vtx.getZ(i)*f*.78)
 }
 pleats.computeVertexNormals();mesh(skirt,pleats,coat,0,-.21,0)
 let cuirass=kind===3?surf.cotton:kind?surf.armor:coat
 ball(torso,cuirass,0,.345,0,.247,kind?.288:.226,.151,24)
 cyl(torso,cuirass,0,.32,0,.242,.201,.352,24).scale.z*=.67
 for(let i=0;i<5;i++)ball(torso,gold,.025,.21+i*.068,-.15,.012,.012,.009)
 for(let d of [-1,1]){
 if(kind)stick(torso,boot,[d*.18,.53,-.08],[-d*.114,.16,-.118],.019)
 ball(torso,cuirass,d*.225,.46,0,.104,.103,.135,12)
 cyl(torso,gold,d*.232,.43,0,.104,.104,.014,16).scale.z*=1.28
 }
 for(let j=0;j<4;j++){
 let strip=cyl(torso,belt,0,.085+j*.028,0,.23,.23,.032,16)
 strip.scale.z*=.75;strip.rotation.z=.06*sin(j)
 }
 for(let j=0;j<3;j++)cyl(torso,gold,0,-.234+j*.018,0,.319-.006*j,.322-.006*j,.008,20).scale.z*=.79
 for(let s of [-1,1]){
 stick(torso,boot,[s*.16,.54,.11],[-s*.13,.17,.135],.027)
 }
 cyl(torso,skin,0,.599,0,.068,.085,.171,24)
 if(!kind){
 cyl(torso,coat,0,.534,0,.099,.154,.072,24)
 cyl(torso,gold,0,.571,0,.099,.103,.008,28)
 for(let q of [-1,1])stick(torso,gold,[q*.092,.567,-.049],[0,.495,-.146],.005)
 }
 let head=group(torso,0,kind?.718:.746,0),blink
 if(kind){
 ball(head,dark,0,.013,.032,.121,.145,.117,18)
 const geo=new T.SphereGeometry(1,24,18,PI,PI),{position:v,uv}=geo.attributes
 for(let i=0;i<v.count;i++){
 let x=v.getX(i),y=v.getY(i),z=v.getZ(i)
 let nose=.037*Math.exp(-x*x*44-(y+.12)**2*16)+.017*Math.exp(-x*x*100-y*y*5)
 let jaw=y<0?1-.23*y:1
 v.setXYZ(i,x*.12*jaw,.153*y,z*.127-.016-nose)
 uv.setXY(i,Math.max(.004,Math.min(.996,.5-x*.56)),Math.max(.006,Math.min(.994,(y+1)*.653)))
 }
 geo.computeVertexNormals();mesh(head,geo,[null,surf.veteran,surf.young,surf.elder][kind])
 }else{
 ball(head,surf.locks,0,.004,.038,.112,.146,.117,24)
 ball(head,surf.locks,0,-.058,-.034,.1,.094,.084,20)
 for(let d of [-1,1]){
 ball(head,surf.locks,d*.098,.019,.01,.018,.076,.038,12)
 ball(head,surf.locks,d*.084,-.076,-.008,.021,.045,.025,12).rotation.z=-d*.31
 }
 }
 for(let d of [-1,1]){
 ball(head,skin,d*.114,-.009,0,.02,.04,.024,14)
 if(!kind){
 ball(head,0x65311f,d*.12,-.006,-.009,.012,.026,.016,16)
 mesh(head,new T.TorusGeometry(.012,.0035,6,16),surf.skin,d*.119,.0005,-.021).scale.y=1.76
 ball(head,surf.skin,d*.111,-.011,-.016,.009,.018,.009)
 }
 mesh(head,new T.TorusGeometry(.018,.004,4,12),gold,d*.122,-.048,0)
 }
 for(let i=0;i<6;i++){let a=ball(head,turban,0,.09+.017*i,.013,.159-i*.005,.053,.164-i*.005,28);a.rotation.z=i%2?-.19:.2;a.rotation.x=.14}
 if(kind)ball(head,gold,0,.128,-.146,.022,.039,.012)
 if(kind===0){
 // Gold armlets, layered pearl strings, belt clasp and turban ornaments.
 let pearl=0xffebca
 // Gather the shoulder sash into a brooch on the chest.
 mesh(torso,new T.TubeGeometry(new T.CatmullRomCurve3([
 new T.Vector3(-.208,.423,.17),new T.Vector3(-.197,.555,.091),
 new T.Vector3(-.184,.571,-.085),new T.Vector3(-.159,.472,-.137),
 new T.Vector3(-.209,.364,-.062),new T.Vector3(-.222,.274,.113)
 ]),26,.039,12,false),surf.stole)
 ball(torso,gold,-.159,.472,-.176,.036,.037,.012,18)
 ball(torso,0x0f634c,-.159,.472,-.185,.022,.023,.01,14)
 for(let j=0;j<12;j++){
 let a=j*PI/6
 ball(torso,pearl,-.159+.031*cos(a),.472+.031*sin(a),-.181,.0053,.0053,.0053,6)
 }
 for(let row=0;row<3;row++){
 for(let j=-11;j<=11;j++){
 let v=j/11,curvature=1-v*v
 let x=.174*v,y=.552-(.101+row*.091)*curvature
 ball(torso,j%6===0?gold:pearl,x,y,-.099-.071*curvature,.009,.009,.009,5)
 }}
 ball(torso,gold,0,.256,-.176,.038,.044,.014)
 ball(torso,0x087060,0,.256,-.188,.022,.029,.009)
 ball(torso,gold,0,.122,-.182,.046,.036,.012)
 ball(torso,0xa11219,0,.122,-.193,.031,.023,.009)
 for(let d of [-1,1]){
 for(let i=0;i<9;i++){
 let a=i*.181,lock=ball(head,surf.locks,d*.098*cos(a),-.051-.022*sin(a)+.008*cos(i*2),.039+.088*sin(a),.03,.064,.032,12)
 lock.rotation.z=d*(.24+.11*sin(i*3))
 }
 ball(head,pearl,d*.124,-.077,0,.011,.015,.011)
 }
 for(let d of [-1,1]){
 let ring=mesh(head,new T.TorusGeometry(.158,.005,5,44),gold,0,.095,.011)
 ring.rotation.x=PI/2;ring.rotation.y=d*.19
 }
 for(let k=0;k<3;k++){
 let plume=new T.PlaneGeometry(.064,.219,8,22),v=plume.attributes.position
 for(let i=0;i<v.count;i++){
 let t=plume.attributes.uv.getY(i),x=plume.attributes.uv.getX(i)-.5
 let w=sin(PI*t)**.72*(.77+.15*sin(i*7))
 v.setXYZ(i,.041+.12*t*t+.022*k*t+.058*x*w,.197+.222*t-.11*t*t*t-.016*k*t-.035*x*w,-.092+.099*t+.027*k*t+.009*Math.abs(x))
 }
 plume.computeVertexNormals()
 let m=new T.MeshStandardMaterial({color:[0xd9b375,0xffebc8,0xc6a87e][k],side:T.DoubleSide})
 mesh(head,plume,m)
 }
 ball(head,gold,.037,.173,-.111,.035,.061,.02)
 ball(head,0x0c695d,.037,.171,-.129,.019,.034,.009)
 for(let j=0;j<15;j++){
 let a=j*PI/7.5
 ball(head,pearl,.037+.028*cos(a),.17+.044*sin(a),-.131,.006,.006,.006,5)
 }
 }
 batch(head)
 if(!kind)blink=sculptFace(head)
 let tail=kind?group(torso,-.115,.823,.145):group(torso,-.194,.527,.115)
 const silk=new T.PlaneGeometry(.124,.675,5,14),vp=silk.attributes.position
 mesh(tail,silk,kind?turban:surf.stole)
 box(torso,belt,-.19,-.014,.15,.071,.38,.035).rotation.z=-.24
 if(!kind){
 ball(torso,surf.stole,-.192,.475,.007,.091,.096,.152,14)
 for(let a of [-.19,.18])box(torso,surf.ruby,-.156,-.094,.18,.089,.51,.021).rotation.z=a-.3
 }
 let shield
 if(!kind||kind===2){
 shield=group(torso,0,.335,.153)
 let disc=new T.CircleGeometry(.31,40)
 let vertex=disc.attributes.position;vertex.setZ(0,.077)
 disc.computeVertexNormals();mesh(shield,disc,surf.shield,0,0,.033)
 ball(shield,dark,0,0,.01,.308,.308,.04,16)
 mesh(shield,new T.TorusGeometry(.302,.009,6,32),gold,0,0,.032)
 for(let s of [-1,1])for(let t of [-1,1])ball(shield,gold,.104*s,.104*t,.068,.032,.032,.024)
  if(!kind){
 mesh(shield,new T.TorusGeometry(.275,.004,5,36),gold,0,0,.046)
 ball(shield,gold,0,0,.114,.041,.041,.013,12)
 for(let i=0;i<12;i++){
 let a=i*PI/6
 ball(shield,gold,sin(a)*.059,cos(a)*.059,.098,.007,.024,.008,5).rotation.z=-a
 }
 }
 batch(shield)
 }
 let dispatch,arms=[],legs=[],knees=[],elbows=[]
 for(let s of [-1,1]){
 let arm=group(torso,s*.255,.445,0),leg=group(body,s*.107,.87,0),knee=group(leg,0,-.396,0)
 let elbow=group(arm,0,-.255,0);elbows.push(elbow);arms.push(arm);legs.push(leg);knees.push(knee)
 cyl(leg,kind?coat:surf.cotton,0,-.195,0,.111,.085,.418,16)
 if(!kind){
 for(let j=0;j<4;j++)ball(leg,surf.cotton,0,-.303-.03*j,0,.101-j*.003,.046,.099-j*.002,13).rotation.z=.14*s*sin(j*5)
 cyl(knee,gold,0,-.075,0,.092,.091,.01,16)
 }
 cyl(knee,surf.leather,0,-.224,0,.087,.055,.39)
 cyl(knee,dark,0,-.1,0,.091,.089,.064)
 ball(knee,surf.leather,0,-.41,-.052,.079,.066,.15)
 if(!kind){
 cyl(arm,gold,0,-.087,0,.094,.093,.036,18)
 ball(arm,gold,.091*s,-.086,0,.016,.04,.033)
 ball(arm,0x9b1317,.105*s,-.086,0,.008,.02,.019)
 }
 cyl(arm,coat,0,-.126,0,.092,.067,.285)
 ball(arm,coat,0,-.19,0,.092,.112,.092,10)
 for(let j=0;j<3;j++)cyl(arm,coat,0,-.205-j*.023,0,.086,.08,.025)
 for(let j=0;j<3;j++)cyl(elbow,gold,.041*s,-.218+j*.029,-.096+j*.013,.065,.066,.009).rotation.x=.44
 stick(elbow,surf.leather,[0,-.014,0],[.05*s,-.265,-.13],.062)
 ball(elbow,skin,.05*s,-.285,-.144,.053,.067,.059,12)
 if(!kind){
 for(let j=0;j<4;j++)ball(elbow,skin,.043*s,-.322+j*.023,-.176-.009*j,.047,.014,.024,10).rotation.x=.39
 ball(elbow,skin,.011*s,-.266,-.176,.026,.049,.021,10).rotation.x=-.68
 }
 if(s===1&&(!kind||kind===2)){
 let h=group(elbow,.054,-.295,-.148);h.rotation.y=-1.18;h.rotation.x=-.39
 stick(h,gold,[0,-.042,.13],[0,.042,-.13],.024)
 cyl(h,gold,0,0,-.1,.078,.077,.035).rotation.x=PI/2
 let blade=new T.CylinderGeometry(.001,.037,.96,8,22),bv=blade.attributes.position
 for(let j=0;j<bv.count;j++){
 let t=.5+bv.getY(j),w=bv.getZ(j)
 bv.setXYZ(j,bv.getX(j)*.25,-.204*t+.23*t*t*t+w*(1+t*2.4),-.108-.96*t)
 }
 blade.computeVertexNormals();mesh(h,blade,new T.MeshStandardMaterial({color:0xc8d6dc,metalness:.24,roughness:.32}))
 batch(h)
 }
 if(kind===1&&s===1){
  dispatch=group(elbow,.054,-.285,-.144)
  cyl(dispatch,0xebcf93,0,0,0,.042,.042,.382,18)
  for(let d of [-1,1]){
   cyl(dispatch,0xbd843d,0,.18*d,0,.045,.045,.014,18)
   cyl(dispatch,0x962a15,0,.085*d,0,.044,.044,.022,18)
  }
  ball(dispatch,0xad1c09,0,.085,-.041,.038,.038,.016,10)
  batch(dispatch);dispatch.visible=false
 }
 batch(elbow);batch(leg);batch(knee);batch(arm)
 }
 batch(torso)
 if(!kind){
 let fabric=[]
 body.traverse(m=>{if(m.material===surf.ivory)fabric.push(m)})
 body.outfit=i=>{let m=[surf.ivory,surf.ruby,surf.teal][i]||surf.ivory;for(let panel of fabric)panel.material=m}
 }
 body.pose=(p,y,time)=>{
 const run=p.run||0,tuck=p.tuck||0,lean=p.lean||0,hit=p.flash||0,combo=p.combo||0
 let brace=p.brace||0,landing=.102*sin(PI*(p.landing||0)/.24),stun=sin(PI*(p.stun||0)/1.3)
 if(shield){shield.position.set(-.36*sin(brace*PI)-.18*brace,.335+.077*brace,.153-.53*brace);shield.rotation.y=-PI*brace}
 body.position.set(p.x,y-landing+(p.jump||0)+(p.mounted?.64+.048*p.pace*sin(p.walk*2):0)-tuck*.235,p.z);body.rotation.y=-p.angle
 const a=p.walk||0,b=p.pace||0,ride=p.mounted,sw=sin(Math.min(1,(p.attack||0)/.48)*PI)
 torso.position.y=.89+(.036+.042*run)*b*Math.abs(sin(a))+.008*sin(time*3.1)
 torso.position.x=.019*b*cos(a)
 torso.rotation.z=-lean*.18+.035*b*cos(a)+hit*1.23
 skirt.rotation.z=.06*b*cos(a);skirt.rotation.x=-.12*b-.12*run
 if(blink)blink(time)
 head.rotation.y=.08*sin(time*1.8)-.33*lean-.47*torso.rotation.y
 head.rotation.x=-.64*torso.rotation.x+.023*sin(time*2.65)
 torso.rotation.x=hit+.34*stun-landing*1.7-.41*tuck-.064*b-.18*run-(p.dodge>.24?.5:0)
 torso.rotation.y=.12*cos(a)*b+sw*(combo===1?-.89:.79)
 for(let j=0;j<vp.count;j++){
 let v=Math.floor(j/6)/14,u=j%6/5-.5
 if(!kind){
 let wind=.24+.32*b+.075*sin(time*2-v*3)
 vp.setXYZ(j,u*(.145+.085*v)-v*(wind+.068*cos(5*v-time*3)), -v*(.76-.42*b)+.021*cos(u*9)+v*.053*sin(v*7-time*4),.056+.025*cos(u*11)+v*(.28+.55*b+.13*cos(v*8-time*5))+.053*sin(v*3))
 }else vp.setXYZ(j,.128*u-v*(.21+.046*sin(time*3-v*5)+lean*.14),-.65*v*(1-.41*b)+.009*cos(u*9),.012*cos(u*11)+v*(.149+.43*b+.082*cos(v*8-time*5))+.053*sin(v*3))
 }
 vp.needsUpdate=true;silk.computeVertexNormals()
 for(let i=0;i<2;i++){
 let s=i?1:-1,v=s*b*sin(a)
 legs[i].rotation.x=ride?.69:p.jump?.62*s+.23:landing*3.4+tuck*.82+(.62+.29*run-.31*tuck)*v+.17*b
 legs[i].rotation.z=ride?.79*s:0
 knees[i].rotation.x=ride?-.95:p.jump?-.73-s*.49:-landing*7.2-1.33*tuck-b*Math.max(0,s*cos(a))*(.81+.51*run)*(1-tuck*.64)
 elbows[i].rotation.x=ride?.45:p.block?1:.16+.74*run+.23*b+.35*sw
 arms[i].rotation.x=p.block?.96:(ride?.69:-.065-.53*v)+(i?(combo===2?2.41:1.72)*sw:0)
 arms[i].rotation.y=i?sw*(combo===1?.87:-.6):0
 arms[i].rotation.z=s*(.14+(i?.56*sw:0))
 }
 if(dispatch){
  dispatch.visible=!!p.dispatch
  if(p.dispatch){
   const bow=p.bow||0,offer=p.offer||0,point=p.point||0
   torso.rotation.x-=.47*bow
   head.rotation.x-=.26*bow+.03*offer*sin(time*7)
   head.rotation.y-=.56*point
   arms[1].rotation.set(.27+offer*.96+.13*bow,-.28,.19)
   elbows[1].rotation.x=.8-.57*offer
   dispatch.rotation.set(-.75-.67*offer,0,.32)
   arms[1].rotation.x-=point*.16;arms[1].rotation.z+=point*1.18;elbows[1].rotation.x-=point*.72
   elbows[0].rotation.x+=.45*bow
  }
 }
 }
 return body
}
export function horse(root){
 let o=group(root),brown=surf.cotton,legs=[],shins=[],neck=group(o,0,1.49,-.41)
 ball(o,brown,0,1.21,0,.41,.432,1.022,16)
 ball(o,brown,0,1.24,.61,.405,.45,.482,14)
 for(let i=0;i<17;i++){
 let k=i/17
 let strand=ball(o,dark,.026*sin(i),1.54+k*.79,-.29-k*.56,.095,.185,.083,6)
 strand.rotation.x=-.82
 }
 for(let j of [-1,1]){
 stick(o,surf.leather,[j*.198,2.16,-1.14],[j*.134,1.84,-1.41],.022)
 ball(o,gold,j*.166,1.94,-1.31,.038,.04,.04)
 ball(o,dark,j*.106,1.9,-1.58,.037,.032,.041)
 stick(o,boot,[j*.422,1.44,0],[j*.39,1.02,-.19],.042)
 }
 ball(o,dark,0,1.55,0,.433,.147,.56)
 box(o,0x972f15,0,1.43,0,.83,.11,.91)
 for(let s of [-1,1]){
 box(o,surf.patka,s*.397,1.32,0,.055,.38,.81)
 box(o,gold,s*.425,1.163,0,.03,.04,.82)
 for(let t of [-1,1]){
 let l=group(o,s*.218,1.29,t*.65);legs.push(l)
 ball(l,brown,0,-.19,0,.182,.393,.24)
 stick(l,brown,[0,-.3,0],[0,-.81,-.08*t],.088)
 let shin=group(l,0,-.81,-.08*t);shins.push(shin)
 stick(shin,boot,[0,0,0],[0,-.38,.08*t+.01],.062)
 cyl(shin,dark,0,-.41,.08*t,.08,.112,.14);batch(l);batch(shin)
 }}
 ball(o,brown,0,1.665,-.747,.288,.675,.343).rotation.x=-.38
 ball(o,dark,0,1.785,-.535,.18,.65,.14).rotation.x=-.46
 ball(o,brown,0,2.044,-1.169,.218,.265,.443).rotation.x=-.56
 ball(o,boot,0,1.873,-1.47,.164,.149,.18)
 for(let s of [-1,1]){
 cyl(o,brown,.125*s,2.329,-1.02,.005,.072,.248)
 ball(o,dark,.193*s,2.115,-1.172,.034,.034,.036)
 stick(o,dark,[.15*s,1.88,-1.43],[.21*s,1.68,-.16],.016)
 }
 let tail=group(o,0,1.37,.94)
 ball(tail,dark,0,-.47,.13,.123,.627,.154,12).rotation.x=-.24
 for(let j=-2;j<=2;j++)ball(tail,dark,.036*j,-.56,.149,.058,.604,.078).rotation.x=-.28
 batch(tail)
 for(const child of o.children.slice()){
  if(child.isMesh&&child.position.y>1.52&&child.position.z<-.28){
   child.position.sub(neck.position);neck.add(child)
  }
 }
 batch(neck);batch(o)
 o.pose=(p,y,walk,pace,time=0)=>{
 neck.rotation.x=.083*pace*sin(walk+.47)+.021*sin(walk*.45)*pace+(1-pace)*(.05*sin(time*2.1)-.21*Math.pow(Math.max(0,sin(time*.82)),4))
 tail.rotation.z=sin(walk)*pace*.17+(1-pace)*.17*sin(time*2.86);tail.rotation.x=-.35*pace;o.rotation.x=.034*pace*sin(walk*2);o.position.set(p.x,y+.046*pace*sin(walk*2),p.z);o.rotation.y=-p.angle;legs.forEach((l,i)=>{let gallop=p.gallop!==undefined
 let phase=walk+(gallop?[0,2.74,.83,3.59][i]:(i===0||i===3?PI:0)+(i<2?.24:0))
 l.rotation.x=(gallop?.62:.47)*pace*sin(phase)
 shins[i].rotation.x=(gallop&&i%2?.76:-.85)*pace*Math.max(0,cos(phase))})}
 return o
}
