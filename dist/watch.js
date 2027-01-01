import {Journey} from './journey.js'
import {markers} from './geography.js'
import {dist} from './sim.js'
// Fictional incidents, staged in the same fort models as the guided walks.
export const watches=[
 {id:1,sky:'rain',title:['पावसातला खलिता','The rain-soaked dispatch'],hour:['पहाट','Dawn'],
 brief:['राजे, वादळात बाजारपेठेचा पहारा तुटला. निरोप्याने खलिता धान्याच्या पोत्यात लपवलाय. तो नगारखान्यात पोहोचला तरच दुसरी तुकडी वेळेत निघेल.','Raje, the storm broke the market watch. Our courier hid a dispatch among the grain sacks. The relief patrol needs it at the drum house before it can march.'],
 beats:[
 [0,9,'fight','महादरवाजा मोकळा करा','Clear the main gate',[[2,2]]],
 [-5,-55,'letter','बाजारात खलिता शोधा','Recover the dispatch at the market'],
 [0,-131,'fight','बाजारपेठेत दबा धरलेल्या तुकडीला रोखा','Repel the ambush in the market',[[3,2],[4]]],
 [0,-221,'flag','नगारखान्यात खलिता द्या','Deliver the orders at Nagarkhana']],
 end:['नगारा तीनदा वाजला. खिंडीत पहारा द्यायला राखीव तुकडी निघाली.','Three drumbeats carry over the market. The relief patrol sets out for the pass.']},
 {id:4,sky:'night',title:['अंबरखान्याचा पहारा','The granary watch'],hour:['मध्यरात्र','Midnight'],
 brief:['राजे, धान्यकोठाराकडची मशाल विझली. पहारेकरी परतला नाही. तीन दरवाजातून आत जा आणि आग पसरण्यापूर्वी राखणदारांना इशारा द्या.','The flame by the grain store has gone out. Its sentry never returned. Cross the triple gate and warn the keepers before the fire spreads.'],
 beats:[
 [0,12,'flame','पहिली मशाल पेटवा','Light the first brazier'],
 [0,-67,'fight','तीन दरवाजापुढे हल्ला परतवा','Hold the inner approach',[[3],[2,3]]],
 [-36,-131,'flame','पश्चिमेकडची मशाल पेटवा','Light the western signal'],
 [8,-126,'fight','अंबरखान्याचा बचाव करा','Defend the Ambarkhana',[[3,3],[5]]],
 [37,-132,'flame','पूर्वेकडच्या पहाऱ्याला इशारा द्या','Signal the eastern watch']],
 end:['दोन्ही बाजूंच्या मशाली पेटल्या. पहारेकऱ्यांनी कोठाराबाहेरची आग विझवली. गावासाठी राखलेले धान्य शाबूत आहे.','Both signals burn. The keepers put out the fire outside the granary. The village grain is safe.']},
 {id:10,sky:'sunset',title:['समुद्रावरचा इशारा','Signal at sea'],hour:['सूर्यास्त','Dusk'],
 brief:['वळणावरच्या बुरुजाआड शत्रू लपलाय. किनाऱ्यावरचे खलाशी आपल्या इशाऱ्याची वाट पाहताहेत. तटावर दिवा लावून त्यांना मार्ग दाखवा.','Raiders hide behind the turning bastion. Our sailors are waiting for a light. Secure the entrance and bring them in before dark.'],
 beats:[
 [10,31,'fight','बंदराजवळचा मार्ग उघडा','Secure the landing',[[3,2]]],
 [0,-12,'letter','खलाशाची खूण उचला','Retrieve the sailor’s pennant'],
 [-17,-27,'fight','पश्चिम तट सांभाळा','Hold the western wall',[[3,3],[4,3]]],
 [-46,-41,'flame','आरमारासाठी दिवा पेटवा','Light the fleet beacon']],
 end:['लाटांमधून भगवा झेंडा दिसला. शेवटचे गलबतही सुरक्षित पोहोचले.','A saffron pennant rises above the waves. The last vessel has made it home.']}
]
export class Watch extends Journey{
 constructor(save){
 const w=watches[save.watch],fort=markers[w.id]
 super({at:fort})
 this.watch=w;this.number=save.watch;this.homeFort=fort
 this.arena=true;this.index=save.index||0;this.parries=save.parries||0
 this.kills=save.kills||0;this.seconds=save.seconds||0;this.p.hp=save.hp||100
 this.objectives=w.beats.map(([x,z,type,m,e,waves])=>({x:fort.x+x,z:fort.z+z,type,m,e,waves}))
 // Leave the objective centre open for guided arrivals and checkpoint restores.
 this.props=[]
 for(let b of this.objectives){
 if(b.type==='fight')continue
 for(let [dx,dz] of [[1.62,0],[-1.62,0],[0,-1.62],[0,1.62],[1.15,-1.15],[-1.15,-1.15]]){
 let x=b.x+dx,z=b.z+dz
 if(!super.solid(x,z,.58)){
 b.prop={x,z};this.props.push(b.prop);break
 }
 }
 }
 if(this.index){
 let prev=this.objectives[this.index-1]
 Object.assign(this.p,{x:prev.x,z:prev.z})
 }
 this.horse={x:this.p.x-2,z:this.p.z+1,angle:.4}
 this.time=[13,161,85][this.number]+this.seconds
 this.found=[fort.id]
 this.refresh();this.setObjective()
 }
 solid(x,z,pad=.35,y=-5000){
 if(super.solid(x,z,pad,y))return true
 return !!this.props?.some(a=>Math.hypot(a.x-x,a.z-z)<.48+pad)
 }
 get goal(){return this.engaged?this.enemy:this.current}
 get ready(){return this.current&&!this.engaged&&dist(this.p,this.current)<3.4}
 get rank(){return 1+Number(this.parries>=1)+Number(this.p.hp>=65)}
 setObjective(){
 this.current=this.objectives[this.index];this.travel=false;this.path=[]
 this.engaged=false;this.step=0;this.targets=[];this.wave=0
 if(!this.current){this.events.push('watchWon');return}
 this.yaw=Math.atan2(this.current.x-this.p.x,this.p.z-this.current.z)
 this.savePoint={stateworld:true,watch:this.number,index:this.index,parries:this.parries,kills:this.kills,hp:this.p.hp,seconds:this.seconds}
 }
 progress(){
 this.p.hp=Math.min(100,this.p.hp+10)
 this.index++
 this.setObjective()
 if(this.current)this.events.push('watchStep')
 }
 engage(){
 if(this.p.mounted)super.act('f')
 this.travel=false;this.path=[];this.engaged=true;this.step=1;this.targets=[null,this.current]
 this.battle={waves:this.current.waves}
 this.spawn()
 this.events.push('engage')
 }
 spawn(){
 let p=this.p,o=this.current
 let heading=Math.atan2(o.x-p.x,p.z-o.z)
 this.enemies=o.waves[this.wave].map((hp,i,arr)=>{
 let pos=null
 for(let n=0;n<18;n++){
 let a=heading+(arr.length===1?0:i?.26:-.26)+n*.4
 let d=Math.max(3.7,Math.min(7,dist(p,o)))
 let x=p.x+Math.sin(a)*d,z=p.z-Math.cos(a)*d
 if([.25,.5,.75,1].every(t=>!this.solid(p.x+(x-p.x)*t,p.z+(z-p.z)*t,.48))){pos={x,z};break}
 }
 return {...(pos||o),hp,maxHp:hp,angle:heading+Math.PI,walk:0,pace:0,attack:0,cool:.7+.45*i,flash:0,stun:0,fall:0}
 })
 }
 clearLine(){
 this.kills+=this.enemies.length
 if(this.wave+1<this.current.waves.length){
 this.wave++;this.p.hp=Math.min(100,this.p.hp+12);this.spawn();this.events.push('reinforce')
 }else this.progress()
 }
 act(k){
 if(this.engaged&&['f','h','e'].includes(k))return
 if(k==='g'&&this.engaged){
 let e=this.enemy;if(e)this.yaw=Math.atan2(e.x-this.p.x,this.p.z-e.z)
 return
 }
 if(k==='e'&&this.ready){
 if(this.current.type==='fight')this.engage()
 else this.progress()
 return
 }
 super.act(k)
 }
 tick(dt,k={}){
 if(!this.current||this.p.hp<=0)return
 if(dist(this.current,this.p)>540){
 let post=this.objectives[this.index-1]||{x:this.homeFort.x,z:this.homeFort.z+this.homeFort.plan.entry}
 this.p.x=post.x;this.p.z=post.z;this.travel=false;this.events.push('rally')
 }
 this.seconds+=dt
 super.tick(dt,this.travel&&!k.alt?{...k,shift:true}:k)
 if(!this.engaged&&this.current?.type==='fight'&&dist(this.p,this.current)<10)this.engage()
 if(this.engaged&&this.enemies.some(e=>e.hp>0&&dist(e,this.p)>23)){
 this.p.x=this.current.x;this.p.z=this.current.z+3;this.travel=false;this.spawn();this.events.push('rally')
 }
 }
 snapshot(){return this.savePoint}
}
