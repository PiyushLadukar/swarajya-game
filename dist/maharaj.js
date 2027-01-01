// A jointed figure based on the supplied turnaround. In model space forward is -Z.
import * as T from './three.js'
import {surf as S} from './surface.js'
import {group,mesh,cyl,ball,batch,stick} from './models.js'
const {PI,sin,cos,abs,max,min,exp}=Math, gold=0xc99243,pearl=0xffebcc
const V=(...p)=>new T.Vector3(...p)
function tube(parent,m,points,r,n=15){
 return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,7,false),m)
}
// Joined elliptical cross sections with local circumferential pleating.
function form(parent,m,rows,repeats=1,n=32){
 let geo=new T.PlaneGeometry(1,1,n,rows.length-1),{position:v,uv}=geo.attributes
 for(let i=0;i<v.count;i++){
 let j=Math.floor(i/(n+1)),[y,w,d,z=0,fold=0,x=0]=rows[j],u=i%(n+1)/n,a=2*PI*u
 let f=1+fold*(sin(16*a)+.26*cos(23*a))
 v.setXYZ(i,x+w*f*sin(a),y,z+d*f*cos(a))
 uv.setXY(i,u*repeats,(y-rows.at(-1)[0])/(rows[0][0]-rows.at(-1)[0]))
 }
 geo.computeVertexNormals()
 return mesh(parent,geo,m)
}
function likeness(head){
 let geo=new T.PlaneGeometry(1,1,48,46),{position:v,uv}=geo.attributes
 // Texture height, elevation, half-width, depth at centre and at temples.
 let rings=[[0,.089,.093,.126,.004],[.138,.06,.095,.13,.006],[.24,.033,.095,.124,.008],
 [.35,.009,.097,.13,.009],[.51,-.028,.094,.128,.01],[.61,-.054,.092,.134,.011],
 [.68,-.075,.089,.131,.008],[.765,-.094,.09,.14,.002],[.86,-.119,.084,.142,-.016],
 [.95,-.141,.073,.137,-.035],[1,-.153,.052,.115,-.04],[1.06,-.13,.016,.034,-.018]]
 const bump=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h))
 for(let i=0;i<v.count;i++){
 let t=(1-uv.getY(i))*1.06,u=uv.getX(i),x=cos(PI*u),f=sin(PI*u),side=abs(x),j=1
 while(j<rings.length-1&&rings[j][0]<t)j++
 let a=rings[j-1],b=rings[j],get=k=>a[k]+(b[k]-a[k])*(t-a[0])/(b[0]-a[0])
 let nose=.022*bump(x,t-.393,.122,.159)+.02*bump(x,t-.459,.146,.054)+.011*bump(side-.18,t-.459,.079,.038)
 let bone=.009*bump(side-.59,t-.36,.28,.11)-.006*bump(side-.46,t-.24,.23,.05)+.006*bump(side-.41,t-.15,.32,.054)
 let lip=.005*bump(x,t-.639,.33,.033)+.008*bump(side-.36,t-.57,.33,.068)
 v.setXYZ(i,x*get(2),get(1)+max(0,t-.55)*side*side*.071,get(4)*(1-f)-(get(3)+bone+nose+lip)*f)
 uv.setXY(i,.5-x*(.468+.033*f-.065*max(0,(t-.86)/.2))+.035*f,max(.005,1-t))
 }
 geo.computeVertexNormals()
 mesh(head,geo,S.face)
 // Fine band at the upper edge of the tripundra.
 tube(head,0xffe4cd,[[-.038,.088,-.116],[0,.088,-.128],[.038,.088,-.116]],.0027,12)
 let natural=uv.array.slice(),last=0
 return time=>{
 let t=time%8.5,k=max(0,1-min(abs(t-2.4),abs(t-6.16))/.09)
 if(k===last)return
 for(let i=0;i<uv.count;i++){
 let x=abs(natural[2*i]-.5)-.222,y=natural[2*i+1]
 if(y>.68&&y<.84)uv.setY(i,y+.051*k*exp(-((x/.104)**4))*max(0,1-abs(y-.752)/.073))
 }
 uv.needsUpdate=true;last=k
 }
}
function crown(head){
 ball(head,S.mane,0,.005,.027,.1,.123,.114,24)
 ball(head,S.mane,0,-.046,-.037,.088,.091,.078,20)
 for(let d of [-1,1]){
 for(let j=0;j<8;j++){
 let a=j*.196
 ball(head,S.mane,d*.084*cos(a),-.056+.008*cos(j*3),.038+.077*sin(a),.026,.078,.031,10).rotation.z=.2*d
 }
 ball(head,S.mane,d*.09,.026,.002,.013,.056,.024,12)
 ball(head,S.mane,d*.079,-.069,-.007,.007,.021,.012,12)
 let ear=group(head,d*.099,-.003,-.005)
 ball(ear,S.warm,0,0,0,.016,.036,.021,14)
 ball(ear,0x66331d,.005*d,0,-.009,.009,.021,.015,12)
 ball(ear,S.warm,0,-.007,-.016,.007,.012,.008,10)
 let ring=mesh(ear,new T.TorusGeometry(.016,.0033,7,22),gold,d*.004,-.042,-.006)
 ring.scale.y=1.34;ring.rotation.y=-.68*d
 batch(ear)
 }
 // High front, low back folds and a pearl tassel at the rear knot.
 let turban=group(head,0,.114,.012);turban.rotation.x=.34
 ball(turban,S.pagdi,0,.017,0,.135,.086,.147,32)
 for(let i=0;i<5;i++){
 let a=mesh(turban,new T.TorusGeometry(.116-i*.005,.023,10,44),S.pagdi,0,-.008+.015*i,.005*i)
 a.rotation.order='ZXY';a.rotation.x=PI/2;a.rotation.z=.285-i*.124;a.scale.y=1.11
 let q=a.geometry.attributes.uv
 for(let j=0;j<q.count;j++)q.setXY(j,q.getX(j)*2,q.getY(j)*.33+.06*i)
 }
 ball(turban,S.pagdi,.072,.054,.087,.081,.053,.064,22)
 ball(turban,S.zari,.152,.073,.107,.023,.021,.024,14)
 batch(turban)
 let tassel=group(head,.155,.147,.136)
 ball(tassel,gold,0,0,0,.019,.019,.02,12)
 for(let j=-1;j<=1;j++){
 for(let i=1;i<12;i++)ball(tassel,pearl,j*i*.00142,-.012*i,.008,.0055,.006,.0055,6)
 ball(tassel,j?gold:0x952b18,.016*j,-.148,.008,.009,.014,.01)
 }
 batch(tassel);batch(head)
 return tassel
}
function sash(torso,front){
 let shape=new T.PlaneGeometry(1,1,12,26),{position:p,uv}=shape.attributes
 for(let i=0;i<p.count;i++){
 let t=1-uv.getY(i),u=uv.getX(i)-.5
 let x=-.165+.25*t+u*(.17-.038*t),y=.553-.423*t+u*.084*(1-t)
 let width=.17+.06*sin(PI*t)
 let z=(.136+.026*sin(PI*t))*Math.sqrt(max(.055,1-(x/width)**2))+.003*cos(u*19)+.014*(1-t)**4
 p.setXYZ(i,x,y,(front?-1:1)*z);uv.setY(i,2*t)
 }
 shape.computeVertexNormals();mesh(torso,shape,S.patka)
}
function limb(torso,side){
 let joint=group(torso,side*.204,.486,0),elbow=group(joint,0,-.295,0)
 form(joint,S.jama,[[.061,.004,.006,0,0,-side*.049],[.043,.047,.053,0,0,-side*.022],[.012,.064,.074,0,0,-side*.008],[-.022,.071,.076],[-.09,.069,.073],[-.146,.064,.067],[-.212,.059,.065],[-.229,.061,.065],[-.251,.06,.06],[-.275,.061,.062],[-.313,.061,.058],[-.326,.053,.055]])
 ball(elbow,S.jama,0,0,0,.061,.062,.061,14)
 form(elbow,S.jama,[[.003,.061,.058],[-.04,.062,.059],[-.06,.062,.057],[-.088,.06,.057],[-.215,.043,.042],[-.246,.042,.039]])
 form(elbow,S.zari,[[-.075,.063,.06],[-.118,.061,.061],[-.211,.048,.046],[-.234,.046,.044]],3)
 for(let y of [-.24,-.252])cyl(elbow,gold,0,y,0,.044,.044,.005,20)
 let hand=group(elbow,0,-.278,0)
 ball(hand,S.warm,0,-.012,0,.038,.057,.046,15)
 for(let j=0;j<4;j++){
 let z=-.028+j*.019
 let digit=group(hand,side*.015,-.029,z)
 digit.rotation.z=side*(-.45+j*.04)
 ball(digit,S.warm,0,-.018,0,.018,.028-j*.001,.011,10)
 ball(digit,S.warm,-side*.012,-.037,0,.021,.011,.01,10)
 batch(digit)
 }
 ball(hand,S.warm,-.027*side,-.015,-.029,.016,.038,.018,12).rotation.x=.52
 batch(hand);batch(joint);batch(elbow)
 return {joint,elbow,hand}
}
function leg(root,d){
 let thigh=group(root,d*.093,.958,0),knee=group(thigh,0,-.443,0)
 form(thigh,S.cotton,[[0,.107,.12],[-.22,.097,.1],[-.43,.076,.082],[-.485,.064,.072]])
 form(knee,S.cotton,[[.06,.075,.079],[0,.089,.086],[-.13,.079,.077],[-.25,.057,.06],[-.35,.048,.051],[-.408,.044,.046]])
 for(let i=0;i<7;i++)ball(knee,S.cotton,0,-.224-i*.023,0,.069-.003*i,.023,.071-.003*i,12).rotation.z=.21*sin(i*3.7)
 form(knee,S.leather,[[-.363,.058,.062],[-.405,.062,.068],[-.48,.063,.068]],2)
 ball(knee,S.leather,0,-.455,-.046,.07,.056,.142,18)
 ball(knee,0x372013,0,-.491,-.053,.071,.023,.154,18)
 tube(knee,S.leather,[[0,-.461,-.141],[0,-.47,-.178],[0,-.45,-.206],[0,-.424,-.211]],.014)
 for(let y of [-.381,-.398])cyl(knee,gold,0,y,0,.061,.061,.004,20)
 batch(thigh);batch(knee)
 return {thigh,knee}
}
function talwar(hand){
 let h=group(hand,0,-.037,0)
 stick(h,S.zari,[0,0,.104],[0,0,-.125],.018)
 for(let z of [-.105,.102])cyl(h,gold,0,0,z,.047,.048,.021,18).rotation.x=PI/2
 stick(h,gold,[0,-.09,-.113],[0,.09,-.113],.012)
 tube(h,gold,[[0,-.07,-.114],[0,-.081,-.036],[0,-.072,.056],[0,-.018,.1]],.008)
 let g=new T.CylinderGeometry(.001,.024,.9,8,26),v=g.attributes.position
 for(let j=0;j<v.count;j++){
 let t=.5+v.getY(j)
 v.setXYZ(j,v.getX(j)*.23,.191*t**3+v.getZ(j)*(1+t*2.6),-.115-.683*t)
 }
 g.computeVertexNormals();mesh(h,g,new T.MeshStandardMaterial({color:0xd1d7dc,roughness:.32,metalness:.18}))
 batch(h);return h
}
function skirt(torso){
 const parts=[]
 for(let [m,levels] of [[S.jama,[0,.15,.33,.5,.66,.79,.87,.923]],[S.zari,[.920,.961,1]]]){
 let g=new T.PlaneGeometry(1,1,64,levels.length-1),{position:v,uv}=g.attributes
 for(let i=0;i<v.count;i++){
 let u=uv.getX(i),t=levels[Math.floor(i/65)],a=u*2*PI,f=1+(.018+t*.053)*(sin(16*a)+.25*cos(24*a))
 v.setXYZ(i,(.169+.203*t)*sin(a)*f,-.695*t+.008*cos(a*16)*t,(.13+.168*t)*cos(a)*f)
 uv.setX(i,u*(m===S.zari?10:3))
 }
 g.computeVertexNormals()
 let o=mesh(torso,g,m,0,.116,0)
 parts.push({o,v,original:v.array.slice()})
 }
 return (swing,stride,crouch,ride,hop)=>{
 for(let {o,v,original:q} of parts){
 for(let i=0;i<v.count;i++){
 let x=q[i*3],y=q[i*3+1],z=q[i*3+2],t=-y/.695,d=x<0?-1:1
 let lift=ride?.36:crouch*.18+hop*.14
 let step=swing*d,zshift=ride?-.2:-.24*step-.075*stride
 v.setXYZ(i,x*(1+(ride?.6:stride*.12)*t),y+t*t*(lift+.065*abs(step)+.021*stride*cos(30*x)),z+t*t*zshift*(.38+min(.62,abs(x)*4))*(step*z<0?1.32:.65)-crouch*.177*t)
 }
 v.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 }
}
export function maharaj(root){
 let body=group(root),torso=group(body,0,.951,0),head=group(torso,0,.754,0)
 let tassel=crown(head),blink=likeness(head)
 form(torso,S.warm,[[.726,.063,.068],[.639,.065,.065],[.541,.085,.077]])
 form(torso,S.jama,[[.594,.085,.085],[.559,.161,.104],[.522,.207,.114],[.469,.222,.129],[.377,.215,.138],[.241,.18,.122],[.137,.166,.114],[.063,.173,.132]],2)
 form(torso,S.zari,[[.634,.076,.077],[.608,.08,.085],[.573,.091,.094],[.559,.109,.103]],5)
 sash(torso,true);sash(torso,false)
 for(let i=0;i<4;i++){
 let strip=form(torso,i===1?S.zari:S.patka,[[.079,.183,.145],[.036,.181,.143]],3)
 strip.position.y=i*.027;strip.rotation.z=.043*cos(i*2)
 }
 ball(torso,S.zari,0,.096,-.15,.045,.043,.012,20)
 mesh(torso,new T.TorusGeometry(.035,.003,8,28),gold,0,.096,-.161)
 ball(torso,0xb66926,0,.096,-.164,.018,.018,.005,16)
 for(let j=0;j<4;j++){
 let count=14+5*j
 for(let i=-count;i<=count;i++){
 let u=i/count,f=(1-u*u)**.71,r=j===3?.0076:.0063
 ball(torso,i%(9+j)||j===3?pearl:gold,(.084+.011*j)*u,.575-(.066+.066*j)*f,-.105-(.072+.006*j)*Math.sqrt(f),r,r,r,8)
 }}
 for(let j=0;j<2;j++){
 let y=.498-.071*j
 ball(torso,S.zari,0,y,-.195,.022,.023,.009,16)
 ball(torso,j?gold:0x941e12,0,y,-.203,.011,.012,.006,12)
 }
 // The loose end turns around the hip, following the skirt.
 let lap=new T.PlaneGeometry(1,1,10,18),lv=lap.attributes.position
 for(let i=0;i<lv.count;i++){
 let t=Math.floor(i/11)/18,u=i%11/10-.5,a=.24+1.17*t+u*.54
 lv.setXYZ(i,-(.182+.153*t)*sin(a),.058-.408*t+.039*u,-(.153+.118*t+.009*sin(u*13))*cos(a))
 }
 lap.computeVertexNormals();mesh(torso,lap,S.patka)
 // Gathered left shoulder and trailing shawl.
 ball(torso,S.patka,-.168,.519,0,.085,.045,.106,22)
 let cloth=new T.PlaneGeometry(1,1,12,23),vp=cloth.attributes.position
 let drape=group(torso,-.192,.555,.093);mesh(drape,cloth,S.patka)
 let hem=skirt(group(torso)),arms=[limb(torso,-1),limb(torso,1)],legs=[leg(body,-1),leg(body,1)]
 let sword=talwar(arms[1].hand),buckler=group(arms[0].hand,0,0,-.062)
 let disk=new T.CircleGeometry(.248,36);disk.attributes.position.setZ(0,.08);disk.computeVertexNormals()
 mesh(buckler,disk,S.shield);ball(buckler,0x391e0d,0,0,-.02,.245,.245,.036,16)
 mesh(buckler,new T.TorusGeometry(.244,.008,6,32),gold)
 for(let d of [-1,1])for(let a of [-1,1])ball(buckler,gold,.082*d,.082*a,.045,.024,.024,.016)
 batch(buckler);batch(torso)
 let fabric=[]
 body.traverse(m=>{if(m.material===S.jama)fabric.push(m)})
 body.outfit=i=>{for(let part of fabric)part.material=[S.jama,S.ruby,S.teal][i]||S.jama}
 body.pose=(p,y,time)=>{
 let a=p.walk||0,b=p.pace||0,run=p.run||0,tuck=p.tuck||0,lean=p.lean||0,ride=p.mounted,guard=p.brace||0,combo=p.combo||0
 let sw=sin(min(1,(p.attack||0)/.44)*PI),step=b*sin(a),hop=min(1,p.jump*3),land=.083*sin(PI*p.landing/.24),climb=p.onLadder
 body.position.set(p.x,y-land+p.jump+(ride?.707+.049*b*sin(a*2):0)-tuck*.23,p.z)
 body.rotation.y=-p.angle
 torso.position.y=.951+.006*sin(time*2.2)+(.022+.038*run)*abs(step)
 torso.rotation.set((p.flash||0)-land-.38*tuck-.078*b-.13*run-(p.dodge>.24?.43:0),.125*cos(a)*b+(ride?0:.021*sin(time*1.3))+sw*(combo===1?-.87:.75),-lean*.16+.032*step)
 head.rotation.set(-.45*torso.rotation.x+.078-.21*(p.nod||0)+.012*sin(time*1.6),.068*sin(time*1.28)-(p.look||0)-.4*torso.rotation.y-.3*lean,0)
 blink(time);tassel.rotation.set(-.09+.11*b*sin(a*2),0,.18*sin(time*2)+step*.24)
 hem(ride?0:step,b,tuck,ride,hop)
 for(let i=0;i<vp.count;i++){
 let t=Math.floor(i/13)/23,u=i%13/12-.5,w=sin(time*2.3-3*t)
 vp.setXYZ(i,u*(.154+.178*t)+.031*sin(4*t)-t*(.039+.039*w),-t*(.977-.31*b-.18*tuck-(ride?.19:0))+.016*sin(10*u)*t,.041+.021*cos(u*14)+t*(.165+.38*b+.065*w+(ride?.245:0))+.034*sin(9*t-time*2)*t)
 }
 vp.needsUpdate=true;cloth.computeVertexNormals()
 for(let i=0;i<2;i++){
 let d=i?1:-1,v=d*step,{joint,elbow}=arms[i],{thigh,knee}=legs[i]
 thigh.rotation.set(ride?.84:climb?.58+d*.42*sin(time*6):hop?.53*d+.26:land*3+tuck*.86+(.52+.28*run)*v+.17*b,0,ride?.84*d:(.108-.068*b)*d)
 knee.rotation.y=-d*(.21-.17*b)
 knee.rotation.x=ride?-1:climb?-.87:hop?-.83-d*.38:-land*6.8-1.38*tuck-b*max(0,d*cos(a))*(.72+.55*run)
 elbow.rotation.x=climb?.35:ride?.51:i?.33+.54*run+.27*b+.39*sw:.17+.82*guard+.62*run+.23*b
 joint.rotation.set(climb?2.53+d*.35*sin(time*6):ride?.65+sw*i: -.1-.46*v+(i?(combo===2?2.24:1.64)*sw:.72*guard),i?sw*(combo===1?.94:-.68):0,d*(.224-.104*b+(i?(combo===2?.19:.55)*sw:0)+.012*sin(time*1.6)))
 }
 sword.rotation.set(-1.045+sw*(combo===2?2.3:1.81)+(ride?.63:0)+.37*b,-1.28+(combo===1?1.59:.95)*sw+.43*b,0,"YXZ")
 sword.visible=!climb
 buckler.visible=!!(p.block||guard>.05);buckler.rotation.set(-1.56,PI,0)
 }
 return body
}
