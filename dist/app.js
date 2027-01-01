import {prologue} from './prologue.js'
import {creator,credit} from './creator.js'
import {Watch,watches} from './watch.js'
import {stops,relayTitle} from './relay.js'
import {stateMap} from './stateMap.js'
import {Journey} from './journey.js'
import {markers,districts,byLocal,kilometres} from './geography.js'
import {scenes} from './chronicle.js'
import {battles} from './story.js'
import {atlas} from './atlas.js'
import {Round} from './archery.js'
import {actions,allowed,lookup,keyName,bind,joystick,gamepad} from './controls.js'
import {loadField,field,clang,mini} from './field.js'
import {course} from './sim.js'
import {icon} from './icons.js'
import {Campaign,dist,river,bridges} from './sim.js'
import {story,sites,cargo,locale,sequence,sources,years} from './story.js'
const $=id=>document.getElementById(id),hud=$('hud'),home=$('home'),veil=$('veil'),song=$('song'),world=$('world')
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('swarajya3-'+key))??fallback}catch{return fallback}}
let local=true
function write(key,value){try{localStorage.setItem('swarajya3-'+key,JSON.stringify(value))}catch{local=false}}
let cfg=read('prefs',{en:false,sub:true,volume:45,mute:false,quality:1}),save=read('save',null),medals=read('medals',[]),s,view,mode='home',held={},selection=0,film=0,previous=0,fromPause=false,ac,drag,toastTime,autoSave=0
const en=()=>Number(cfg.en),tr=(mr,eng)=>cfg.en?eng:mr,place=i=>sites[i][2+en()],num=i=>String(i).replace(/\d/g,d=>cfg.en?d:'०१२३४५६७८९'[d]),pref=()=>write('prefs',cfg)
const act=(key,label,cls='',more='')=>'<button class="'+cls+'" data-act="'+key+'" '+more+'>'+label+'</button>'
const ib=(key,k,name)=>act(key,icon(k),'','aria-label="'+name+'" title="'+name+'"')
const key=k=>'<kbd>'+k+'</kbd>',row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'
const caption=(m,e)=>cfg.en?'<p lang="en">'+e+'</p>':'<p lang="mr">'+m+'</p>'+(cfg.sub?'<p class="note" lang="en">'+e+'</p>':'')
let bindings=read('controls',{}),capture='',best=read('best',0)
const buttonName=k=>keyName(bindings[k]||k),sens=()=>cfg.sens??1
function music(){
 song.volume=cfg.volume*.006
 if(cfg.mute||!cfg.volume)song.pause()
 else if(song.paused)song.play().catch(()=>{})
 if(!ac&&window.AudioContext){ac=new AudioContext();loadField(ac)}
 if(ac?.state==='suspended')ac.resume()
}
function effect(type){
 if(!ac||cfg.mute||!cfg.volume)return
 if((type==='block'||type==='hit')&&clang(ac,cfg.volume*.01))return
 let [f,end,t,gain]=({swing:[280,38,.17,.08],hit:[490,50,.19,.13],block:[940,550,.22,.11],hurt:[155,37,.22,.17],coin:[1050,1500,.18,.07],ride:[140,64,.16,.09],step:[95,38,.09,.056],hoof:[157,52,.1,.14],dodge:[95,44,.16,.11],click:[465,220,.064,.055]})[type]||[]
 if(!f)return
 let osc=ac.createOscillator(),amp=ac.createGain(),n=ac.currentTime
 osc.type=type==='block'||type==='hit'?'triangle':'sine';osc.frequency.setValueAtTime(f,n);osc.frequency.exponentialRampToValueAtTime(end,n+t)
 amp.gain.setValueAtTime(cfg.volume*.01*gain,n);amp.gain.exponentialRampToValueAtTime(.0001,n+t);osc.connect(amp).connect(ac.destination);osc.start(n);osc.stop(n+t)
}
function sparks(){
 $('sparks').innerHTML=Array.from({length:48},()=>'<b style="left:'+Math.random()*96+'%;bottom:'+Math.random()*15+'%;animation-duration:'+(4+Math.random()*9)+'s;animation-delay:-'+Math.random()*14+'s"></b>').join('')
}
function quick(){
 home.classList.toggle('moonlit',!!cfg.night)
 let sceneName=cfg.night?tr('सूर्यास्त','Switch to sunset'):tr('चांदणी रात्र','Switch to moonlight')
 $('quick').innerHTML=ib('light',cfg.night?'sun':'moon',sceneName)+ib('sound',cfg.mute||!cfg.volume?'mute':'sound',tr('आवाज','Sound'))+(document.fullscreenEnabled?ib('full','full',tr('पूर्ण स्क्रीन','Full screen')):'')
}
function choose(i){
 let buttons=[...$('choices').children];selection=(i+buttons.length)%buttons.length
 buttons.forEach((el,j)=>el.classList.toggle('on',selection===j))
}
const rangeTitle=()=>tr('धनुर्विद्या','Archery')
let record=read('archery',0),lastPad=false
function scoreLabel(){return tr('सर्वोत्तम','Best')+' · '+num(record)+' / '+num(60)}
function summary(){
 let r=s.range
 let improved=r.score>record
 if(improved){record=r.score;write('archery',record)}
 modal('results',rangeTitle(),'<div class="points">'+num(r.score)+' <small>/ '+num(60)+'</small></div><p class="label">'+(improved?tr('नवा विक्रम','New personal best'):scoreLabel())+'</p><div class="shots">'+r.scores.map(n=>'<b>'+num(n)+'</b>').join('')+'</div>'+act('shoot',tr('पुन्हा खेळा','Play again'),'cta')+act('home',tr('मुख्य मेनू','Main menu')),false)
 veil.className='results'
}
function release(){
 if(s.range.shoot(innerWidth/innerHeight)){effect('swing');held.j=false}
}
function aim(e){
 s.range.point(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
}
function rangeFrame(dt,pad){
 let r=s.range
 let vx=(+!!(held.arrowright||held.d))-(+!!(held.arrowleft||held.a))+pad.stick.x+pad.x
 let vy=(+!!(held.arrowup||held.w))-(+!!(held.arrowdown||held.s))-pad.stick.y-pad.y
 let step=dt*(held.shift?.24:.87)
 if(vx||vy)r.point(r.aim.x+vx*step*innerHeight/innerWidth,r.aim.y+vy*step)
 if(lastPad&&!pad.keys.j&&r.hold)release()
 lastPad=!!pad.keys.j
 for(let rest=dt;rest>0;rest-=1/120){
 let n=r.tick(Math.min(rest,1/120))
 if(n!==undefined)effect(n?'coin':'step')
 }
 if(r.done){summary();return}
 s.time=9+r.time*.55
 view.frame()
 update('tally','<strong>'+rangeTitle()+'</strong><span>'+tr('बाण ','Arrow ')+num(r.index+1)+' / '+num(6)+' &nbsp; ◆ &nbsp; '+num(-r.target.z)+' m</span><b>'+num(r.score)+' <small>/ '+num(60)+'</small></b>')
 let cross=$('reticle')
 cross.style.left=(r.aim.x+1)*50+'%';cross.style.top=(1-r.aim.y)*50+'%'
 cross.style.transform='translate(-50%,-50%) scale('+(1-r.pull*.25)+')'
 let n=r.flight?.result
 update('impact',n===undefined?'':n===0?tr('नेम चुकला','Miss'):n===10?tr('अचूक! +१०','Bullseye! +10'):'+'+num(n))
}
function menu(){
 mode='home';home.inert=false;s=null;home.hidden=false;veil.hidden=hud.hidden=true;world.hidden=true
 document.documentElement.lang=cfg.en?'en':'mr'
 let items=[['new','play','नवीन खेळ','New Game'],['maha','globe','महाराष्ट्र','Maharashtra'],['roam','map','मुक्त भ्रमंती','Free Roam'],['studio','shield','वेशभूषा','Wardrobe'],['story','book','शिवचरित्र','Life & Chapters'],['controls','pad','नियंत्रणे','Controls'],['settings','gear','सेटिंग्ज','Settings']]
 if(save)items.unshift(['continue','resume','पुढे खेळा','Continue'])
 $('choices').innerHTML=items.map(([k,i,m,e])=>act(k,icon(i)+'<span>'+tr(m,e)+'</span>')).join('')
 Array.from($('choices').children).forEach((b,i)=>{b.onpointerenter=b.onfocus=()=>choose(i)})
 $('convoy').innerHTML='<span>'+tr('कथा मोहीम','Story quest')+'</span><strong>'+tr(...relayTitle)+'</strong>'
 $('battle').innerHTML='<span>'+tr('रणांगण','Battle')+'</span><strong>'+tr('गडाचा पहारा','Fort watch')+'</strong>'
 $('featured').innerHTML='<span>'+tr('आव्हान','Challenge')+'</span><strong>'+rangeTitle()+'</strong>'
 choose(0);quick()
 $('creator').innerHTML=credit(tr)
 $('keys').innerHTML='<span>'+key('↑')+key('↓')+tr('निवड','Navigate')+'</span><span>'+key('Enter')+tr('निश्चित करा','Select')+'</span>'
 $('lang').innerHTML=icon('globe')+act('mr','मराठी',cfg.en?'':'active')+'<span>│</span>'+act('en','English',cfg.en?'active':'')
}
function modal(name,title,html,close=true){
 held={};drag=null;stick.reset();capture='';mode=name;home.inert=hud.inert=true;veil.hidden=false;veil.className=''
 veil.innerHTML='<article class="panel">'+(close?act('back',icon('x'),'close','aria-label="'+tr('मागे','Back')+'"'):'')+'<h2>'+title+'</h2>'+html+'</article>'
}
let aboutFrom
function about(){
 aboutFrom=mode
 modal('about',tr('स्वराज्य खेळाचा निर्माता','About the creator'),creator(tr))
 veil.className='creator'
 const panel=veil.firstElementChild
 panel.setAttribute('role','dialog')
 panel.setAttribute('aria-modal','true')
 panel.querySelector('h2').id='creatorTitle'
 panel.setAttribute('aria-labelledby','creatorTitle')
 panel.querySelector('.close').focus({preventScroll:true})
 const more=panel.querySelector('.moreWork')
 more.ontoggle=()=>{if(more.open)panel.scrollTop+=more.getBoundingClientRect().top-panel.getBoundingClientRect().top-20}
}
function options(){
 const toggle=a=>a?tr('चालू','On'):tr('बंद','Off')
 modal('settings',tr('सेटिंग्ज','Settings'),row(tr('भाषा','Language'),act('language',tr('मराठी','English')))+row(tr('इंग्रजी उपशीर्षके','English subtitles'),act('sub',toggle(cfg.sub)))+row(tr('आवाज','Sound'),act('sound',toggle(!cfg.mute&&cfg.volume)))+'<label class="row">'+tr('आवाजाची पातळी','Volume')+'<input type="range" id="vol" value="'+cfg.volume+'"></label>'+row(tr('दृश्य गुणवत्ता','Graphics'),act('quality',cfg.quality?tr('उच्च','High'):tr('हलकी','Low')))+(view?'<p class="note">'+(view.gl?'WebGL 2':tr('सॉफ्टवेअर रेंडरिंग','Software rendering'))+'</p>':'')+act('about',credit(tr),'line aboutLine')+act('back',tr('पूर्ण','Done'),'cta'))
 $('vol').oninput=e=>{cfg.volume=+e.target.value;cfg.mute=false;music();pref();quick()}
 $('vol').onchange=options
}
const historyName=()=>tr('छत्रपती शिवाजी महाराज','Chhatrapati Shivaji Maharaj')
const year=i=>num(years[i])
const order=i=>num(sequence.indexOf(i)+1)
function battleHall(){
 let cards=watches.map((w,i)=>{
 let rank=read('stars'+i,0),m=markers[w.id]
 return act('fort'+i,'<small>'+tr(...w.hour)+'</small><strong>'+tr(m.mr,m.en)+'</strong><span>'+tr(...w.title)+'</span><em>'+(rank?'★'.repeat(rank)+'☆'.repeat(3-rank):read('watch'+i,null)?tr('पुढे खेळा','Continue'):tr('मोहीम सुरू करा','Begin mission'))+'</em>','sceneCard art'+i)
 }).join('')
 modal('battles',tr('गडाचा पहारा','Fort watch'),'<div class="label">'+tr('तीन काल्पनिक मोहिमा','Three dramatized missions')+'</div><div class="sceneCards">'+cards+'</div><div class="oldFights">'+act('classic',icon('play')+tr('तलवारबाजी • जावळी, पन्हाळा व जिंजी','Sword battles · Javli, Panhala and Gingee'),'direct')+'</div>')
 veil.className='battleHall'
}
function watchIntro(i){
 let w=watches[i],m=markers[w.id],save=read('watch'+i,null)
 modal('brief',tr(...w.title),'<div class="label">'+tr(m.mr,m.en)+' · '+tr(...w.hour)+'</div>'+caption(...w.brief)+'<div class="beatList">'+w.beats.map((b,j)=>'<div class="'+(j<(save?.index||0)?'complete':'')+'">'+icon(b[2]==='fight'?'play':'map')+tr(b[3],b[4])+'</div>').join('')+'</div><p class="note">'+key(buttonName('g'))+tr(' वाटेने चला ',' Follow ')+key(buttonName('j'))+tr(' वार ',' Strike ')+key(buttonName('k'))+tr(' ढाल ',' Block ')+key(buttonName('e'))+tr(' कृती',' Interact')+'</p>'+act('guard'+i,save?tr('मागील टप्प्यापासून','Resume checkpoint'):tr('मोहीम सुरू करा','Start mission'),'cta')+(save?act('fresh'+i,tr('पुन्हा सुरुवात','Restart')):''))
 veil.className='missionIntro art'+i
}
function watchLog(){
 let w=s.watch
 modal('bag',tr(...w.title),'<div class="label">'+tr(s.homeFort.mr,s.homeFort.en)+'</div><div class="beatList">'+w.beats.map((b,i)=>'<div class="'+(i<s.index?'complete':i===s.index?'present':'')+'">'+(i<s.index?'✓':num(i+1))+' '+tr(b[3],b[4])+'</div>').join('')+'</div>'+row(tr('यशस्वी प्रतिवार','Parries'),num(s.parries))+row(tr('पराभूत शत्रू','Enemies defeated'),num(s.kills))+'<p class="note">'+tr('एक तारा मोहीम पूर्ण केल्यावर, एक प्रतिवारासाठी आणि एक शेवटी ६५ किंवा जास्त आरोग्यासाठी.','Earn one star for finishing, one for a timed parry and one for finishing with at least 65 health.')+'</p>'+act('resume',tr('पुढे खेळा','Resume'),'cta')+act('battles',tr('मोहिमा','Missions')))
}
function watchWin(){
 let i=s.number,rank=s.rank
 write('watch'+i,null);write('stars'+i,Math.max(read('stars'+i,0),rank))
 modal('results',tr(...s.watch.title),'<div class="stars">'+'★'.repeat(rank)+'☆'.repeat(3-rank)+'</div>'+caption(...s.watch.end)+row(tr('पराभूत शत्रू','Enemies defeated'),num(s.kills))+row(tr('यशस्वी प्रतिवार','Parries'),num(s.parries))+row(tr('आरोग्य','Health'),num(s.p.hp))+row(tr('वेळ','Time'),num(Math.floor(s.seconds/60)+':'+String(Math.floor(s.seconds%60)).padStart(2,'0')))+act('fort'+((i+1)%3),tr('पुढची मोहीम','Next mission'),'cta')+act('battles',tr('मोहिमा','Missions'))+act('home',tr('मुख्य मेनू','Main menu')),false)
}

function battlesMenu(){
 modal('battles',tr('रणांगण','Sword battles'),'<div class="warArt"></div><p>'+tr('महाराजांच्या भूमिकेतून या काल्पनिक चकमकी खेळा. शिवचरित्रातील तुमची प्रगती जतन राहील.','Play as Shivaji Maharaj in dramatized skirmishes. Your campaign save stays intact.')+'</p>'+[2,8,13].map(id=>{
 let b=battles[id]
 return act('skirmish'+id,'<strong>'+tr(b.mr,b.en)+'</strong><small>'+tr('हल्ले ','Waves ')+num(b.waves.length)+(read('cleared'+id,false)?' ✓':'')+'</small>','line duelSelect')
 }).join('')+'<p class="note">'+key(buttonName('j'))+tr(' वार ',' Strike ')+key(buttonName('k'))+tr(' बचाव ',' Block ')+key(buttonName('q'))+tr(' चकवा',' Dodge')+'</p>')
}
function intro(id){
 let b=battles[id]
 modal('brief',tr(b.mr,b.en),'<div class="label">'+place(locale[id])+' • '+year(id)+'</div>'+caption(...b.goal)+'<p class="note">'+tr('वार होण्याच्या क्षणी ढाल उचला. शत्रू गोंधळताच प्रतिहल्ला करा.','Raise the shield just before impact. Counter while your opponent is stunned.')+'</p>'+act('duel'+id,tr('लढाई सुरू करा','Start battle'),'cta')+act('battles',tr('मागे','Back')))
}
function victory(){
 write('cleared'+s.id,true)
 modal('results',tr('विजय','Victory'),'<div class="label">'+tr(s.battle.mr,s.battle.en)+'</div>'+row(tr('हल्ले परतवले','Waves cleared'),num(s.wave+1))+row(tr('यशस्वी प्रतिवार','Parries'),num(s.parries))+row(tr('आरोग्य','Health'),num(s.p.hp))+'<p>'+tr({2:'प्रतापगडाचा मार्ग खुला झाला.',8:'विशाळगडाची वाट आता मोकळी आहे.',13:'पाण्याचा साठा सुरक्षित आहे.'}[s.id],{2:'The road to Pratapgad is open.',8:'The company can move towards Vishalgad.',13:'The water supply is secure.'}[s.id])+'</p>'+act('battles',tr('दुसरी लढाई','Choose battle'),'cta')+act('home',tr('मुख्य मेनू','Main menu')),false)
}
function chapters(){
 modal('story',historyName(),'<aside><img class="sheetPortrait" src="reference.webp" alt="'+historyName()+'"><div><small>'+tr('चित्रकाराची कल्पना','Artistic interpretation')+'</small><h3>'+historyName()+'</h3><span>'+num('1630 — 1680')+'</span></div></aside><section><div class="label">'+tr('शिवचरित्र','Life & Chapters')+' &nbsp; ◆ &nbsp; '+num(medals.length)+' / '+num(sequence.length)+'</div><p class="note">'+tr('अध्याय निवडा. इतिहास वाचा किंवा मोहीम खेळा.','Choose an episode to read its history or play the mission.')+'</p><div class="list">'+sequence.map(i=>act('read'+i,'<time>'+year(i)+'</time><span>'+story[i][en()]+'</span><small>'+(medals.includes(i)?'✓ ':'')+place(locale[i])+'</small>','entry')).join('')+'</div><details><summary>'+tr('ऐतिहासिक संदर्भ','Historical sources')+'</summary>'+sources.map(([n,u])=>'<a class="line" href="'+u+'" target="_blank" rel="noopener">'+n+'</a>').join('')+'</details></section>')
 veil.className='history'
 veil.querySelector('.list').insertAdjacentHTML('beforebegin',act('prologue',icon('resume')+tr('प्रस्तावना पहा','Watch prologue'),'prologueLink'))
}
function page(i){
 let c=story[i],n=sequence.indexOf(i)
 modal('read',c[en()],'<div class="label">'+year(i)+' &nbsp; ◆ &nbsp; '+place(locale[i])+' &nbsp; ◆ &nbsp; '+order(i)+' / '+num(sequence.length)+'</div><div class="passage">'+caption(c[2],c[3])+'<details><summary>'+tr('मोहिमेची पार्श्वभूमी • काल्पनिक','Mission scene • dramatized')+'</summary>'+caption(scenes[i][0],scenes[i][1])+'</details></div><div class="actions">'+act('chapter'+i,tr('मोहीम खेळा','Play mission'),'cta')+(n<sequence.length-1?act('read'+sequence[n+1],tr('पुढे वाचा','Read next')):'')+act('story',tr('सर्व अध्याय','All chapters'))+'</div>')
}
function help(){
 modal('controls',tr('नियंत्रणे','Controls'),'<p class="note" id="keyMsg">'+tr('कळ बदलण्यासाठी तिच्यावर क्लिक करा आणि नवीन कळ दाबा.','Select a key and press its replacement. Shared keys swap places.')+'</p><section class="binds">'+actions.map(([k,m,e],i)=>row(tr(m,e),act('bind'+i,buttonName(k),'binding'))).join('')+'</section><label class="row">'+tr('कॅमेरा वेग','Camera sensitivity')+'<input type="range" min="30" max="220" value="'+sens()*100+'" id="sens"></label>'+row(tr('उभी दिशा उलट करा','Invert vertical look'),act('invert',cfg.invert?tr('चालू','On'):tr('बंद','Off')))+
 '<p class="note">'+tr('माऊस ओढा • क्लिक करून वार करा • उजवे बटण दाबून बचाव करा • स्क्रोल करून झूम करा. Esc दाबून विराम घ्या.','Drag to look, scroll to zoom, click to strike and hold right-click to block. Esc pauses.')+'</p><p class="note">'+tr('गेमपॅड • डावी स्टिक हालचाल, उजवी कॅमेरा, A उडी, B चकवा, X वार, Y कृती, LT बचाव, RT धावा, RB घोडा.','Gamepad • Sticks move and look. A jumps, B dodges, X strikes, Y interacts. LT blocks, RT sprints, RB mounts. D-pad up calls your horse. Start pauses.')+'</p>'+act('reset',tr('मूळ नियंत्रणे','Reset controls'),'cta')+act('back',tr('पूर्ण','Done'),'cta'))
 veil.className='controls'
 $('sens').oninput=e=>{cfg.sens=e.target.value/100;pref()}
}
function trial(){
 s.act('t');events()
 if(s.racing)show(tr('पहिल्या वर्तुळापासून वेळ सुरू होईल','Ride through the first ring to start the timer'))
}
function control(k){
 if(!k)return
 if(k==='escape')return pause()
 if(s.range){if(k==='j'&&!s.range.flight)s.range.hold=true;return}
 if(k==='r'){s.yaw=s.goal?Math.atan2(s.goal.x-s.p.x,s.p.z-s.goal.z):s.p.angle;s.pitch=.089;return}
 if(k==='m')return chart()
 if(k==='i')return inventory()
 if(k==='v'){hud.classList.toggle('clear');return}
 if(k==='t'&&s.free&&!s.stateworld)return trial()
 if(k==='enter'&&!s.target&&!s.free)return win()
 if(k==='e'&&!s.ready&&!s.contact&&!s.spar&&!s.trainingNear&&!s.near&&!s.camp&&!s.friend&&!s.climb&&s.ladderNear===undefined&&dist(s.horse,s.p)<3.5)k='f'
 s.act(k);events()
}
function pause(){
 if(s.watch){
 checkpoint()
 modal('pause',tr(...s.watch.title),act('resume',tr('पुढे खेळा','Resume'),'cta')+act('bag',tr('उद्दिष्टे','Mission log'),'line')+act('controls',tr('नियंत्रणे','Controls'),'line')+act('settings',tr('सेटिंग्ज','Settings'),'line')+act('battles',tr('मोहिमा','Choose mission'),'line')+act('home',tr('मुख्य मेनू','Main menu'),'line')+'<p class="note">'+tr('टप्प्याच्या सुरुवातीपासून पुन्हा खेळता येते.','You can resume from the start of this objective.')+'</p>')
 return
 }
 if(s.range){
 s.range.hold=false;lastPad=false
 modal('pause',rangeTitle(),'<p>'+scoreLabel()+'</p>'+act('resume',tr('पुढे खेळा','Resume'),'cta')+act('shoot',tr('पुन्हा खेळा','Restart'),'line')+act('sound',tr('आवाज','Sound')+' · '+(cfg.mute?tr('बंद','Off'):tr('चालू','On')),'line')+act('home',tr('मुख्य मेनू','Main menu'),'line'))
 return
 }
 checkpoint();modal('pause',tr('विराम','Paused'),[['resume','resume','पुढे खेळा','Resume'],['map','map','नकाशा','Map'],['bag','bag','सामान','Inventory'],['controls','pad','नियंत्रणे','Controls'],['settings','gear','सेटिंग्ज','Settings'],['home','book','मुख्य मेनू','Main menu']].map(([id,k,m,e])=>act(id,'<span>'+icon(k)+tr(m,e)+'</span>','line')).join('')+'<p class="note">'+(local?tr('प्रगती या ब्राउझरमध्ये जतन केली आहे.','Progress saved in this browser.'):tr('प्रगती फक्त या सत्रात उपलब्ध आहे.','Progress is only available for this session.'))+'</p>')
}
function inventory(){
 if(s.watch)return watchLog()
 if(s.leg)return convoy()
 if(s.stateworld)return modal('bag',tr('महाराष्ट्र','Maharashtra'),row(tr('भेट दिलेली ठिकाणे','Places visited'),num(s.found.length)+' / '+num(markers.length))+'<p>'+s.found.map(i=>tr(markers[i].mr,markers[i].en)).join(' · ')+'</p>'+act('maha',tr('नकाशा','Explore map'),'cta'))
 modal('bag',tr('सामान','Inventory'),row(tr('शस्त्रे','Equipment'),tr('तलवार आणि ढाल','Talwar and shield'))+row(tr('सोन्याची नाणी','Gold coins'),num(s.coins.length)+' / '+num(s.loot.length))+row(tr('पूर्ण अध्याय','Chapters completed'),num(medals.length)+' / '+num(sequence.length))+row(tr('भेट दिलेली ठिकाणे','Landmarks visited'),s.found.map(place).join(', ')||'—')+row(tr('मोहिमेतील वस्तू','Mission item'),s.target&&s.step===s.targets.length-1?cargo[s.id][en()]:'—')+'<p class="note">'+tr('नाणे सापडल्यावर आरोग्य २५ गुणांनी वाढते.','Pick up a coin to restore 25 health.')+'</p>')
}
function convoy(){
 let prior=read('convoy',null),idx=prior?.relay?.index??0,leg=stops[idx]
 let list=stops.map((a,i)=>'<li class="'+(i===idx?'current':'')+'">'+(i<idx?'✓ ':num(i+1)+'  ')+tr(a.at.mr,a.at.en)+'</li>').join('')
 modal('relay',tr(...relayTitle),'<div class="label">'+tr('काल्पनिक मोहीम · महाराष्ट्र','Dramatized quest · Maharashtra')+'</div>'+caption('बारा गाड्या निघाल्या. आठच पोहोचल्या. गाडीवानाला शिक्षा होण्याआधी तुटलेल्या मोहरेचं रहस्य शोधा.','Twelve grain carts left Junnar. Eight reached the fort. Follow a broken seal and clear the carter’s name before he is punished.')+'<ol class="stops">'+list+'</ol><p class="task">'+tr(...leg.task)+'</p><p class="note">'+key(buttonName('g'))+tr(' वाटेने चला. ',' Follow the path. ')+key(buttonName('e'))+tr(' जवळ गेल्यावर बोला.',' Talk when you arrive.')+'</p>'+(prior?act('resumeConvoy',tr('मोहीम पुढे सुरू ठेवा','Continue quest'),'cta'):act('newConvoy',read('convoyWon',false)?tr('पुन्हा खेळा','Play again'):tr('जुन्नरला जा','Start in Junnar'),'cta')))
}
function travelLeg(relay,prior){
 checkpoint()
 let found=[...new Set([...(prior?.found||[]),...(read('journey',{}).found||[]),...(s?.stateworld?s.found:[])])]
 start(0,prior?{...prior,found}:{stateworld:true,relay,at:stops[relay.index].at,found,time:[18,38,66,86,6,34][relay.index]})
}
function dispatch(){
 let l=s.leg,i=s.relay.index,last=i===stops.length-1,next=stops[i+1]
 let copy=s.relay.choice&&l.alt||l.line
 let onward=next?'<p class="note">'+tr('पुढचा टप्पा','Next stop')+' · '+tr(next.at.mr,next.at.en)+' · '+num(kilometres(l.at,next.at).toFixed(1))+tr(' किमी सरळ अंतर',' km straight line')+'</p>':''
 modal('dispatch',tr(...l.who),'<div class="label">'+tr(...relayTitle)+' · '+num(i+1)+' / '+num(stops.length)+'</div>'+caption(...copy)+onward+act(last?'verdict':'legA',tr(...l.first),'cta')+(l.second?act('legB',tr(...l.second),'direct'):''))
}
function compass(){
 let g=s.goal,c=$('bearing'),p=s.p
 c.hidden=!g||!!s.range||!!(s.engaged&&dist(g,p)<5)
 if(c.hidden)return
 let d=dist(g,p),aim=s.travel&&s.path.length?s.path[Math.min(6,s.path.length-1)]:g
 let a=Math.atan2(aim.x-p.x,p.z-aim.z),diff=a-s.yaw
 diff=Math.atan2(Math.sin(diff),Math.cos(diff))
 let cardinal=tr(['उत्तर','ईशान्य','पूर्व','आग्नेय','दक्षिण','नैऋत्य','पश्चिम','वायव्य'],['N','NE','E','SE','S','SW','W','NW'])[(Math.round(a*4/Math.PI)+8)%8]
 let action=d<3.5?tr('पोहोचलात','Arrived'):Math.abs(diff)>2.49?tr('मागे वळा','Turn around'):Math.abs(diff)<.34?tr('सरळ','Ahead'):diff>0?tr('उजवीकडे','Right'):tr('डावीकडे','Left')
 c.firstElementChild.style.transform='rotate('+diff+'rad)'
 let guide=s.stateworld&&!s.localRoute?tr('नकाशा','Map'):s.travel?tr('थांबा','Stop'):tr('वाट दाखवा','Guide')
 update('bearingText',cardinal+' · '+action+(d>3.5&&!s.spar&&s.target?.type!=='fight'?'<small>'+guide+'</small>':''))
}

function openState(){
 let prior=read('journey',{}),visited=s?.stateworld?s.found:prior.found||[]
 let nearby=s?.free&&!s.stateworld?s.places.map(i=>({x:sites[i][0],z:sites[i][1],i})).filter(a=>byLocal(a.i)).sort((a,b)=>dist(a,s.p)-dist(b,s.p))[0]?.i:s?.base
 let origin=s?.stateworld?s.p:byLocal(nearby)??prior.at??markers[0]
 stateMap({s,origin,modal,tr,num,act,visited,resumeTrip:!s?.stateworld&&prior.at,enter(p,track,tour){
 if(track&&s?.stateworld){s.pin=p;s.travel=false;s.path=[];checkpoint();resume();return}
 checkpoint()
 let relay=!tour&&s?.leg?.at.id===p.id?s.relay:null
 start(0,{stateworld:true,at:p,found:visited,relay,tour:tour?{id:p.id,index:0}:null})
 }})
}
function chart(localMap=false){
 if(s.watch)return watchLog()
 if(!localMap&&(s.stateworld||s.canNavigate))return openState()
 if(s.canNavigate)return atlas(s,{tr,place,act,modal,num})
 modal('map',tr('नकाशा','World map'),'<canvas id="chart" width="820" height="820"></canvas><p class="note">'+tr('पांढरा बिंदू तुमचे स्थान दाखवतो. सोनेरी खूण हे ध्येय आहे.','The white dot shows your position. Gold marks your objective.')+'</p>'+'<p class="note">'+tr('केशरी • शेकोटी &nbsp; निळा • घोडा','Orange • campfire &nbsp; Blue • horse')+'</p>'+(s.goal&&(!s.free||s.pin)?act('guide',tr('मार्गाने चला','Follow route'),'cta'):''))
 let c=$('chart'),g=c.getContext('2d'),r=s.limit,k=410/r;c.style.width='min(100%,52vh)';c.style.height='auto'
 g.translate(410,410);g.scale(k,k);g.fillStyle='#c79958';g.fillRect(-r,-r,r*2,r*2)
 for(let z=-r;z<r;z+=2)for(let x=-r;x<r;x+=2){let h=s.height(x,z)
 g.fillStyle='rgba(71,51,21,'+(Math.max(0,h+1.45)*.044)+')';g.fillRect(x,z,2.1,2.1)}
 if(s.coast){g.fillStyle='#327c84';g.fillRect(-r,-r,2*r,r)}
 if(!s.agra){g.strokeStyle='#387877';g.lineWidth=8;g.beginPath();for(let z=-r;z<=r;z++)g.lineTo(river(z),z);g.stroke()
 for(let b of bridges){g.fillStyle='#6e3612';g.fillRect(river(b)-7,b-2,14,4)}}
 g.fillStyle='#55361c';for(let b of s.blocks)g.fillRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2)
 g.font='bold '+(31/k)+'px Mar,Georgia';g.textAlign='center';g.fillStyle='#26180e'
 for(let i of s.places)g.fillText(sites[i][2],sites[i][0],sites[i][1]-(i===6?8:23))
 g.fillText('उत्तर',r-48/k,-r+50/k)
 for(let a of s.camps){g.fillStyle='#ff7a0a';g.strokeStyle='#58331b';g.lineWidth=1;g.beginPath();g.arc(a.x,a.z,2,0,7);g.fill();g.stroke()}
 if(!s.p.mounted){g.fillStyle='#94ffff';g.fillRect(s.horse.x-2,s.horse.z-2,4,4)}
 if(s.goal){g.beginPath();g.moveTo(s.p.x,s.p.z);for(let a of s.route())g.lineTo(a.x,a.z);g.strokeStyle='#fff2af';g.lineWidth=4/k;g.stroke()}
 for(let [a,col] of [[s.goal,'#ffad11'],[s.p,'white']])if(a){g.beginPath();g.arc(a.x,a.z,11/k,0,Math.PI*2);g.fillStyle=col;g.fill();g.strokeStyle='#321810';g.lineWidth=4/k;g.stroke()}
}
function checkpoint(){
 if(s?.watch){if(s.current&&s.p.hp)write('watch'+s.number,s.snapshot());return}
 if(!s||s.studio||s.arena||s.range||!s.p.hp||s.direction)return
 if(s.stateworld){
 let snap=s.snapshot();write('journey',snap)
 if(s.leg)write('convoy',snap)
 return
 }
 if(s.free){if(!s.racing&&!s.spar)write('roam',s.snapshot());return}
 save=s.snapshot();write('save',save)
}
function show(text){clearTimeout(toastTime);$('toast').textContent=text;toastTime=setTimeout(()=>$('toast').textContent='',2400)}
let cinema
function opening(replay=false){
 const score=new Audio('dispatch.mp3')
 score.volume=(cfg.volume||45)/100;score.muted=!!cfg.mute||!cfg.volume
 return start(0,undefined,{replay,score})
}
function roll({replay,score}){
 modal('cinema','','',false)
 song.pause()
 cinema=prologue(veil,cfg,tr,s,view,score,()=>{
  cinema=null
  music()
  if(replay){
   menu();chapters();veil.querySelector('.prologueLink').focus({preventScroll:true})
  }else{
   checkpoint();resume();show(tr('अध्याय १ · शिवनेरी','Chapter 1 · Shivneri'))
  }
 })
}
function launch(id){return id===0?opening():start(id)}
function confirmStart(id){
 if(!save)return launch(id)
 modal('confirm',story[id][en()],'<p>'+tr('या अध्यायापासून सुरुवात केल्यास सध्या जतन केलेला खेळ बदलला जाईल.','Starting here will replace your current saved position.')+'</p>'+act('start'+id,tr('सुरू करा','Start'),'cta')+act('back',tr('रद्द करा','Cancel')))
}
async function start(id,data,intro){
 modal('load',data?.stateworld?tr('महाराष्ट्र','Maharashtra'):data?.studio?tr('वेशभूषा','Wardrobe'):data?.archery?rangeTitle():place(locale[id]),'<p>'+tr('खेळ सुरू होत आहे…','Loading the world…')+'</p>',false)
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 try{
 view??=(await import('./world.js')).renderer(world)
 s=data?.watch!=null?new Watch(data):data?.stateworld?new Journey(data):new Campaign(id,data);s.outfit=cfg.royalOutfit??0;if(data?.studio){s.studio=true;s.previewAngle=Math.PI-.17;s.p.x=s.p.z=0;s.time=10}if(data?.archery)s.range=new Round();view.resize(cfg.quality);await view.setup(s)
 home.hidden=true;world.hidden=false;hud.hidden=true;fromPause=false;$('toast').textContent=''
 world.dataset.weather=s.watch?.sky||'';if(s.studio)return wardrobe()
 if(data){if(s.stateworld)checkpoint();resume();if(s.tourStop&&!s.pin&&data.walking!==false)s.act('g');if(s.arena&&!s.watch)show(tr('पहिला हल्ला','First wave'));return}
 if(intro)return roll(intro)
 checkpoint()
 const c=story[id];mode='film';film=.01;veil.className='film'
 veil.innerHTML='<article><div class="label">'+tr('अध्याय ','Chapter ')+order(id)+' &nbsp; ◆ &nbsp; '+place(locale[id])+' &nbsp; ◆ &nbsp; '+year(id)+'</div><h2>'+c[en()]+'</h2>'+caption(c[2],c[3])+'<p class="note">'+tr('मोहिमा आणि संवाद काल्पनिक आहेत. प्रत्येक अध्यायात महाराजांचे प्रौढ रूप प्रतीक म्हणून दिसते.','Missions and dialogue are dramatized. The adult figure of Shivaji Maharaj represents him throughout the story.')+'</p>'+act('resume',tr('मोहीम सुरू करा','Begin mission'),'cta')+'</article>'
 }catch(err){console.error(err);modal('error',tr('खेळ सुरू झाला नाही','Could not load the world'),act('home',tr('मुख्य मेनू','Main menu'),'cta'),false)}
}
function wardrobe(){
 modal('studio',tr('वेशभूषा','Wardrobe'),'<div class="label">'+historyName()+'</div><div class="fabrics">'+[['हस्तिदंती','Ivory silk'],['माणिक','Ruby brocade'],['मोरपंखी','Peacock teal']].map(([m,e],i)=>act('wear'+i,'<i></i>'+tr(m,e),'fabric')).join('')+'</div><div class="turn">'+act('leftspin','↶','','aria-label="'+tr('डावीकडे','Rotate left')+'"')+act('zoomfit',tr('जवळून पहा','Close-up'))+act('rightspin','↷','','aria-label="'+tr('उजवीकडे','Rotate right')+'"')+'</div>'+act('equip',tr('निवड जतन करा','Equip outfit'),'cta')+'<p class="note">'+tr('पात्र फिरवण्यासाठी ओढा.','Drag to rotate the character.')+'</p>')
 veil.className='studio'
 veil.querySelector('.turn').insertAdjacentHTML('beforebegin',act('portrait',tr('संदर्भ चित्र','Reference portrait'),'portraitSwitch'))
 veil.insertAdjacentHTML('afterbegin','<img class="royalArt" alt="'+historyName()+'" src="royal-view.webp">')
 highlight()
}
function highlight(){
 veil.querySelectorAll('.fabric').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.outfit)))
}
function resume(){
 mode='play';held={};stick.reset();hud.classList.remove('clear');$('trial').hidden=s.stateworld||!s.free; $('radar').ariaLabel=tr('लघुनकाशा','Minimap');veil.hidden=true;veil.className='';hud.hidden=false;fromPause=false;previous=performance.now();document.activeElement?.blur();home.inert=false;hud.inert=false
 hud.classList.toggle('range',!!s.range);world.dataset.weather=s.watch?.sky||'';hud.dataset.weather=world.dataset.weather;$('bearing').hidden=true
 if(s.range){
 lastPad=false
 $('options').innerHTML=ib('pause','pause',tr('विराम','Pause'))
 $('instruction').innerHTML=tr('नेम धरून सोडा • हलत्या लक्ष्याच्या थोडे पुढे नेम धरा','Hold and release to shoot • Lead moving targets')+'<span>'+tr('बाण कळा','Arrows')+' + '+key(buttonName('j'))+'</span>'
 return
 }
 $('options').innerHTML=(s.watch?ib('bag','book',tr('मोहीम','Mission log')):ib('map','map',tr('नकाशा','Map'))+ib('bag','bag',tr('सामान','Inventory')))+ib('pause','pause',tr('विराम','Pause'))
 $('hints').innerHTML=[[['w','a','s','d'].map(buttonName).join(''),'चाला','Move'],s.watch?[buttonName('m'),'मोहीम','Mission']:s.stateworld?[buttonName('m'),'नकाशा','Map']:s.free?[buttonName('t'),'शर्यत','Race']:[buttonName('g'),'मार्ग','Follow'],[buttonName('f'),'घोडा','Ride'],[buttonName('j'),'वार','Strike'],[buttonName('v'),'दृश्य','HUD'],['Esc','विराम','Pause']].map(([k,m,e])=>'<span>'+key(k)+tr(m,e)+'</span>').join('')
 $('touch').querySelector('[data-k=g]').hidden=s.free
}
function talk(more=false){
 let c=story[s.id],line=scenes[s.id]
 modal('talk',c[4+en()],(more?caption(c[8],c[9]):caption(line[0],line[1])+'<div class="task">'+tr(s.targets[1].m,s.targets[1].e)+'</div>')+act('accept',tr('मोहीम स्वीकारा','Accept mission'),'cta')+(!more?act('detail',tr('वाट दाखवाल का?','Which way?')):''))
}
function friend(){
 let f=s.friend
 let [n,e,m,d]=[['दत्तू • व्यापारी','Dattu • Merchant','नाण्यांसाठी बुरुजाजवळ शोध घे. थकवा दूर होईल.','Search by the bastions for coins to restore health.'],['बापू • शिपाई','Bapu • Soldier','गडावर जायचं तर मुख्य दरवाजाची वाट धर.','Take the main gate to enter the fort.'],['गणू • मोतद्दार','Ganu • Groom','घोडा मागे राहिला तर त्याला हाक मार.','Call the horse with '+buttonName('h')+' if it falls behind.']][f.role]
 modal('friend',tr(n,e),caption(m,d)+act('resume',tr('धन्यवाद','Thank you'),'cta'))
}
function win(){
 if(!medals.includes(s.id)){medals.push(s.id);write('medals',medals)}
 checkpoint();modal('win',s.id===15?tr('स्वराज्याचा वारसा','The legacy of Swarajya'):tr('मोहीम पूर्ण','Mission complete'),(s.id===15?'<div class="closing"><img src="portrait.webp" alt="'+historyName()+'"><div>'+historyName()+'<br>'+num('1630 — 1680')+'</div></div>'+caption('महाराजांच्या पश्चातही गडांवरचा पहारा आणि स्वराज्याची जबाबदारी पुढच्या पिढीने सांभाळली.','The next generation took up the watch at the forts and the responsibility of defending Swarajya.'):'')+'<p>'+story[s.id][en()]+' &nbsp; ◆ &nbsp; '+place(s.base)+'</p>'+caption(...scenes[s.id].slice(2))+'<p class="label">'+tr('सन्मानचिन्ह मिळाले','Honour earned')+' · '+num(medals.length)+' / '+num(sequence.length)+'</p>'+(s.id!==15?act('start'+sequence[sequence.indexOf(s.id)+1],tr('पुढचा अध्याय','Next chapter'),'cta'):act('home',tr('मुख्य मेनू','Main menu'),'cta'))+act('resume',tr('परिसर फिरा','Free roam')),false)
}
function back(){
 if(mode==='cinema')return cinema.skip()
 if(mode==='about'){
 if(location.hash==='#about')history.replaceState(history.state,'',location.pathname+location.search)
 if(aboutFrom==='settings'){options();veil.querySelector('[data-act=about]').focus({preventScroll:true})}
 else{menu();$('creator').focus({preventScroll:true})}
 return
 }
 if(mode==='relay'&&s?.stateworld)return openState()
 if(mode==='brief')return veil.classList.contains('missionIntro')?perform('battles'):perform('classic')
 if(mode==='classic')return battleHall()
 if(mode==='studio'||mode==='results'||mode==='battles')return menu()
 if(mode==='pause'||mode==='film')return resume()
 if(mode==='dead'||mode==='error')return menu()
 if(mode==='read')return chapters()
 if(mode==='load')return
 if(mode==='win')return resume()
 if(s)fromPause?pause():resume()
 else menu()
}
function perform(k){
 if(k==='about')return about()
 if(mode==='pause'&&k!=='back')fromPause=true
 if(k==='light'){cfg.night=!cfg.night;pref();quick();$('quick').firstElementChild.focus({preventScroll:true});return}
 if(k==='sound'){cfg.mute=!!(!cfg.mute&&cfg.volume);if(!cfg.volume)cfg.volume=45;pref();music();quick();if(mode==='settings')options();if(mode==='pause'&&s?.range)pause();return}
 music();effect('click')
 if(k==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});return}
 if(['en','mr','language','sub','quality'].includes(k)){
 if(k==='quality'){cfg.quality=1-cfg.quality;view?.resize(cfg.quality)}
 else if(k==='sub')cfg.sub=!cfg.sub
 else cfg.en=k==='language'?!cfg.en:k==='en'
 pref();document.documentElement.lang=cfg.en?'en':'mr';return mode==='home'?menu():options()
 }
 if(k.startsWith('bind')){
 veil.querySelectorAll('.binding').forEach((b,i)=>{b.textContent=buttonName(actions[i][0]);b.classList.remove('listening')})
 capture=actions[+k.slice(4)][0];let b=veil.querySelector('[data-act="'+k+'"]');b.textContent='…';b.classList.add('listening');return
 }
 if(k==='reset'){bindings={};cfg.sens=1;cfg.invert=false;pref();write('controls',bindings);return help()}
 if(k==='invert'){cfg.invert=!cfg.invert;pref();let b=veil.querySelector('[data-act=invert]');b.textContent=cfg.invert?tr('चालू','On'):tr('बंद','Off');return}
 if(k==='battles'){checkpoint();s=null;home.hidden=false;world.hidden=hud.hidden=true;fromPause=false;return battleHall()}
 if(k==='classic'){battlesMenu();mode='classic';return}
 if(k.startsWith('fort'))return watchIntro(+k.slice(4))
 if(k.startsWith('guard')||k.startsWith('fresh')){
 let i=+k.slice(5);return start(0,k.startsWith('fresh')?{watch:i}:read('watch'+i,{watch:i}))
 }
 if(k.startsWith('skirmish'))return intro(+k.slice(8))
 if(k.startsWith('duel'))return start(+k.slice(4),{arena:true})
 if(k==='relay'){checkpoint();return convoy()}
 if(k==='newConvoy')return travelLeg({index:0,choice:0})
 if(k==='resumeConvoy'){let prior=read('convoy',null);if(!prior)return convoy();return travelLeg(prior.relay,{...prior,pin:null})}
 if(k==='legA'||k==='legB')return travelLeg({index:s.relay.index+1,choice:s.leg.second?Number(k==='legB'):s.relay.choice})
 if(k==='verdict'){
 s.relay=null;write('convoy',null);write('convoyWon',true);checkpoint();effect('coin')
 return modal('reward',tr('मोहीम पूर्ण','Quest complete'),'<div class="label">'+tr(...relayTitle)+'</div>'+caption('गणू पहाटे पुन्हा वाटेला लागला. यावेळी त्याच्या खिशात गावकऱ्यांच्या सह्यांची पोच होती.','Ganu set out again at dawn. This time he carried a receipt signed by the villagers.')+act('resume',tr('रायगड फिरा','Explore Raigad'),'cta')+act('home',tr('मुख्य मेनू','Main menu')))
 }
 if(k==='orient'){
 if(!s.goal)return
 if(s.stateworld&&!s.localRoute)return openState()
 if(s.ready||s.contact)return control('e')
 if(s.spar||s.target?.type==='fight'||dist(s.goal,s.p)<3.5){s.yaw=Math.atan2(s.goal.x-s.p.x,s.p.z-s.goal.z);return}
 return control('g')
 }
 if(k==='maha')return openState()
 if(k==='localchart')return chart(true)
 if(k==='resumeTrip'){checkpoint();return start(0,read('journey'))}
 if(k==='portrait'){
 let active=veil.classList.toggle('portrait')
 veil.querySelector('.portraitSwitch').textContent=active?tr('३डी पात्र','3D character'):tr('संदर्भ चित्र','Reference portrait')
 return
 }
 if(k==='studio')return start(0,{studio:true})
 if(k==='leftspin'||k==='rightspin'){s.previewAngle+=k==='leftspin'?-.62:.62;return}
 if(k==='zoomfit'){
 s.closeup=!s.closeup
 veil.querySelector('[data-act=zoomfit]').textContent=s.closeup?tr('संपूर्ण','Full view'):tr('जवळून पहा','Close-up');return
 }
 if(k.startsWith('wear')){s.outfit=+k.slice(4);highlight();return}
 if(k==='equip'){cfg.royalOutfit=s.outfit;pref();menu();return}
 if(k.startsWith('warp')){
 let id=+k.slice(4)
 if(s.warp(id)){checkpoint();resume();show(place(id))}
 return
 }
 if(k==='range'){
 modal('range',rangeTitle(),'<div class="rangeArt"></div><div class="label">'+scoreLabel()+'</div><p>'+tr('सहा बाण. सहा लक्ष्ये. शेवटची तीन लक्ष्ये हलतात. मध्यभागी नेम लागल्यास १० गुण मिळतात.','Six arrows. Six targets. The last three move. Hit the centre for 10 points.')+'</p><p class="note">'+tr('माऊस किंवा स्पर्शाने नेम धरा. बाण ओढण्यासाठी दाबून ठेवा आणि सोडा.','Aim with the mouse or touch. Hold to draw a faster arrow, then release. Use the arrow keys for fine aim and hold '+buttonName('j')+' to draw.')+'</p>'+act('shoot',tr('सुरू करा','Start challenge'),'cta'))
 veil.className='rangeIntro';return
 }
 if(k==='shoot')return start(0,{archery:true})
 if(k.startsWith('pin')){s.setRoute(+k.slice(3));let ok=s.pin;resume();if(ok)s.act('g');else show(tr('मार्ग सापडला नाही','Route unavailable'));return}
 if(k==='unpin'){s.setRoute(-1);return chart(true)}
 if(k==='trial')return trial()
 if(k==='roam')return start(0,{step:story[0][10].length,...read('roam',{}),free:true})
 if(k.startsWith('read'))return page(+k.slice(4))
 if(k.startsWith('chapter'))return confirmStart(+k.slice(7))
 if(k==='prologue')return opening(true)
 if(k.startsWith('start'))return launch(+k.slice(5))
 ;({new:()=>confirmStart(0),continue:()=>start(save.id,save),story:chapters,controls:help,settings:options,back,home:menu,pause,resume,map:chart,bag:inventory,detail:()=>talk(true),accept:()=>{s.next();resume();events()},guide:()=>{resume();s.travel=false;s.act('g')},retry:()=>s.watch?start(0,s.snapshot()):start(s.id,s.arena?{arena:true}:undefined),use:()=>{if($('use').dataset.key==='win')return win();s.act($('use').dataset.key);events()}})[k]?.()
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b)perform(b.dataset.act);else if(e.target===veil&&mode!=='film')back()})
function keyText(){return buttonName('j')+' '+tr('वार','Strike')+' · '+buttonName('k')+' '+tr('ढाल','Block')}
function events(){
 while(s.events.length){
 let e=s.events.shift();effect(e)
 switch(e){
 case 'engage':show(tr('शत्रू समोर आहे','Enemy ahead')+' · '+keyText());break
 case 'rally':show(tr('पहाऱ्याकडे परत या','Return to your post'));break
 case 'watchStep':checkpoint();effect('coin');show(tr('टप्पा पूर्ण','Checkpoint reached')+' · '+num(s.index)+' / '+num(s.objectives.length));break
 case 'watchWon':effect('coin');watchWin();break
 case 'victory':effect('coin');victory();break
 case 'reinforce':checkpoint();show(tr('पुढचा हल्ला','Next wave')+' · '+num(s.wave+1)+' / '+num(s.battle.waves.length));break
 case 'practice':show(tr('तलवार सराव सुरू','Sword practice started'));break
 case 'trained':effect('coin');show(tr('सराव जिंकलात!','Sparring victory!'));break
 case 'leave':show(tr('सराव थांबवला','Practice ended'));break
 case 'lost':show(tr('पुन्हा प्रयत्न करा','Challenge the trainer to try again'));break
 case 'parry':effect('block');show(tr('वार परतवला! प्रतिहल्ला करा','Parried! Strike for double damage'));break
 case 'edge':show(tr('सीमा • नकाशावर ठिकाण निवडा','State boundary · Choose a place on the map'));break
 case 'dispatch':checkpoint();dispatch();break
 case 'distant':openState();break
 case 'blockedRoute':show(tr('थोडे पुढे जाऊन पुन्हा प्रयत्न करा','Move into open ground and try again'));break
 case 'tourLeg':show(num(tr(s.lastStop.mr,s.lastStop.en))+' ✓');checkpoint();break
 case 'tourDone':show(tr('गडफेरी पूर्ण','Fort walk complete')+' · '+tr(s.site.mr,s.site.en));effect('coin');checkpoint();break
 case 'stateFound':show(tr(s.site.mr,s.site.en)+' · '+num(s.found.length)+' / '+num(markers.length));checkpoint();break
 case 'stateReached':show(tr('ठिकाणी पोहोचलात','Waypoint reached'));checkpoint();break
 case 'arrived':show(place(s.lastPlace));checkpoint();break
 case 'rest':show(tr('विश्रांती घेतली • पूर्ण आरोग्य','Rested at camp • health restored'));checkpoint();break
 case 'gate':effect('coin');$('toast').textContent='';break
 case 'finish':best=best?Math.min(best,s.timer):s.timer;write('best',best);effect('coin');show(tr('शर्यत पूर्ण','Finished')+' • '+s.timer.toFixed(2)+' s');checkpoint();break
 case 'progress':checkpoint();show(tr('पुढचे ध्येय','New objective'));break
 case 'talk':talk();break
 case 'friend':friend();break
 case 'win':win();break
 case 'dead':modal('dead',tr('तुम्ही जखमी झालात','You fell in battle'),act('retry',tr('पुन्हा प्रयत्न करा','Try again'),'cta')+act('home',tr('मुख्य मेनू','Main menu')),false);break
 case 'coin':show(tr('सोन्याचे नाणे मिळाले','Gold coin found'));checkpoint();break
 case 'discover':show(place(s.found.at(-1)));break
 case 'hurt':$('hurt').style.opacity=.9;setTimeout(()=>$('hurt').style.opacity=0,260);break
 case 'call':show(tr(buttonName('h')+' दाबून घोडा बोलवा','Press '+buttonName('h')+' to call your horse'));break
 case 'hide':show(tr('घोड्यावरून उतरा व '+buttonName('c')+' दाबून वाका.','Spotted! Dismount and press '+buttonName('c')+' to crouch.'));break
 case 'ride':show(s.p.mounted?tr('घोडेस्वारी','Mounted'):tr('घोड्यावरून उतरलात','Dismounted'));break
 case 'block':show(tr('वार अडवला','Strike blocked'));break
 }
 }
}
function update(id,value){let e=$(id);if(e._html!==value){e.innerHTML=value;e._html=value}}
function draw(pos){
 let {p,goal:g,target:t}=s
 let fighting=s.spar||t?.type==='fight',mark=$('mark')
 mark.hidden=!g||!!(fighting&&dist(g,p)<5)
 if(g&&pos){mark.style.left=pos[0]+'%';mark.style.top=pos[1]+'%';mark.lastElementChild.textContent=s.stateworld&&dist(g,p)>999?num(kilometres(g,p).toFixed(1))+tr(' किमी',' km'):num(Math.round(dist(g,p)))+tr(' मी.',' m')}
 compass();mini($('radar').firstChild,s)
 $('trial').hidden=s.stateworld||!s.free||!!s.spar
 $('touch').querySelector('[data-k=g]').hidden=s.stateworld?!s.localRoute||!!s.engaged:s.free&&!s.pin
 let alert=fighting&&s.enemy
 let incoming=alert&&s.enemies.filter(a=>a.hp&&a.attack>0).sort((a,b)=>a.attack-b.attack)[0]
 $('duel').classList.toggle('warning',!!incoming)
 $('duel').classList.toggle('counter',!incoming&&!!alert?.stun)
 $('duel').classList.toggle('timed',!!incoming&&incoming.attack<=.24)
 update('duel',alert?'<span>'+Array.from({length:s.spar?6:alert.maxHp||3},(_,i)=>'<i class="'+(i<alert.hp?'alive':'')+'"></i>').join('')+'</span>'+(incoming?key(buttonName('k'))+(incoming.attack<=.24?tr('आता ढाल उचला','Block now'):tr('सावध','Get ready')):alert.stun>0?key(buttonName('j'))+tr('प्रतिहल्ला','Counter'):''):'')

 if(s.spar){
 update('objective','<strong>'+tr('तलवार सराव','Sword practice')+' • '+num(6-s.enemy.hp)+' / '+num(6)+'</strong>'+key(buttonName('j'))+tr('वार','Strike')+' &nbsp; '+key(buttonName('k'))+tr('बचाव','Block')+' &nbsp; '+key(buttonName('q'))+tr('चकवा','Dodge'))
 }else if(s.watch){
 let title=tr(s.homeFort.mr,s.homeFort.en),step=s.current
 let tip=s.engaged?keyText()+' · '+buttonName('q')+' '+tr('चकवा','Dodge'):s.ready?key(buttonName('e'))+tr(' कृती',' Interact'):key(buttonName('g'))+(s.travel?tr(' थांबा',' Stop'):tr(' वाटेने चला',' Follow path'))
 update('objective','<strong>'+title+' · '+num(Math.min(s.index+1,s.objectives.length))+' / '+num(s.objectives.length)+'</strong>'+(step?tr(step.m,step.e):tr('विजय','Victory'))+'<small>'+tip+'</small>')
 }else if(s.stateworld){
 let m=s.site,near=dist(p,m)<m.plan.extent+90
 let title=near?tr(m.mr,m.en):districts[s.district]?.[en()]||tr('महाराष्ट्र','Maharashtra')
 let metric=target=>kilometres(p,target)<1?num(Math.round(kilometres(p,target)*1000))+tr(' मी.',' m'):num(kilometres(p,target).toFixed(1))+tr(' किमी',' km')
 let hint=s.tourStop&&!s.pin?num(tr(s.tourStop.mr,s.tourStop.en))+' · '+num(s.tour.index+1)+' / '+num(s.waypoints.length)+'<small>'+key(buttonName('g'))+tr(' गडफेरी',' Fort walk')+'</small>':s.leg&&!s.pin?tr(...s.leg.task)+'<small>'+num(s.relay.index+1)+' / '+num(stops.length)+' · '+key(buttonName('g'))+(s.travel?tr(' थांबा',' Stop'):tr(' वाटेने चला',' Follow path'))+'</small>':g?tr(g.mr,g.en)+' · '+metric(g):near?tr(m.note,m.extra):tr('जवळचे ठिकाण','Nearest')+' · '+tr(m.mr,m.en)+' · '+metric(m)
 update('objective','<strong>'+title+'</strong>'+hint)
 }else if(s.free){
 update('trial',key(buttonName('t'))+(s.racing?tr('शर्यत थांबवा','End trial'):tr('शर्यत सुरू करा','Start time trial')))
 let goal=s.pin?place(s.pin.id)+' · '+key(buttonName('g'))+(s.travel?tr('थांबा','Stop'):tr('मार्गाने चला','Follow route')):s.racing?(p.mounted?tr('वर्तुळ','Ring')+' '+num(s.gate+1)+' / '+num(course.length)+' &nbsp; '+s.timer.toFixed(1)+' s':tr('घोड्यावर बसा','Mount your horse')):tr('नकाशावर मार्ग निवडा','Choose a route on the map')+' · '+num(s.found.length)+' / '+num(s.places.length)
 update('objective','<strong>'+(s.racing?tr('शिवनेरी ते राजगड','Shivneri to Rajgad'):tr('मुक्त भ्रमंती','Free roam'))+'</strong>'+goal+(best?'<small>'+tr('सर्वोत्तम वेळ','Personal best')+' · '+best.toFixed(2)+' s</small>':''))
 }else update('objective','<strong>'+(s.arena?tr(s.battle.mr,s.battle.en):story[s.id][en()])+'</strong>'+(t?tr(t.m,t.e):tr('मुक्त भ्रमंती','Free roam'))+(t&&!cfg.en&&cfg.sub?'<small>'+t.e+'</small>':'')+(fighting?'<div>'+buttonName('j')+' · '+tr('वार','Strike')+' &nbsp; '+buttonName('k')+' · '+tr('बचाव','Block')+' &nbsp; '+tr('हल्ला ','Wave ')+num(s.wave+1)+' / '+num(s.battle.waves.length)+'</div>':''))
 update('hp',icon('shield')+'<meter min="0" max="100" value="'+p.hp+'"></meter>'+num(p.hp))
 let use=$('use'),k='e',label=''
 if(s.ready)label=tr(s.current.m,s.current.e)
 else if(s.contact)label=tr('बोला','Talk')
 else if(s.spar)label=tr('सराव थांबवा','End practice')
 else if(s.trainingNear)label=tr('तलवार सराव','Sword practice')
 else if(s.near&&s.target.type==='climb'&&p.mounted){k='f';label=tr('उतरा','Dismount')}
 else if(s.direction)label=''
 else if(s.climb)label=tr('खाली उतरा','Climb down')
 else if(!p.mounted&&s.ladderNear!==undefined&&(!s.near||s.target?.type==="climb"))label=tr('शिडी चढा','Climb ladder')
 else if(s.near)label=s.step?tr(t.m,t.e):tr('बोला','Talk')
 else if(s.friend)label=tr('बोला','Talk')
 else if(s.camp)label=tr('विश्रांती घ्या','Rest at camp')
 else if(!fighting&&(!p.mounted||!s.racing)&&dist(s.horse,p)<3.5){label=p.mounted?tr('उतरा','Dismount'):tr('घोड्यावर बसा','Mount horse');k='f'}
 else if(!t&&!s.free){label=tr('अध्याय पूर्ण','Mission complete');k='win'}
 use.dataset.key=k;update('use',label?key(k==='win'?'Enter':buttonName(k))+label:'')
}
function loop(now){
 let dt=Math.max(0,Math.min(.18,(now-previous)/1000));previous=now
 const pad=gamepad()
 if(mode==='cinema'){
  if(pad.pressed.some(k=>k==='escape'||k==='e'))cinema.skip()
  else if(pad.pressed.includes(' '))cinema.toggle()
  else cinema.frame(now)
  requestAnimationFrame(loop);return
 }
 if(mode==='play'){
 for(let k of pad.pressed){control(k);if(mode!=='play')break}
 }else if(mode==='pause'&&pad.pressed.includes('escape'))resume()
 else if(['brief','results','range','friend','film','talk','detail','win','dead'].includes(mode)&&pad.pressed.some(k=>k===' '||k==='e'))veil.querySelector('.cta')?.click()
 else if(['map','bag'].includes(mode)&&pad.pressed.some(k=>['escape','q','m','i'].includes(k)))back()
 field(ac,cfg.mute?0:cfg.volume*.01,mode==='play'?s.p:null)
 if(mode==='studio'){
 s.time+=dt;view.frame()
 }
 if(mode==='film'){film+=dt;s.time+=dt;view.frame(.12+Math.sin(film*.18)*5)}
 if(mode==='play'&&s.range){rangeFrame(dt,pad)}else if(mode==='play'){
 s.yaw+=pad.x*2.5*dt*sens();s.pitch+=pad.y*1.65*dt*sens()*(cfg.invert?-1:1)
 let input={...held,...pad.keys,stick:stick.x||stick.y?stick:pad.stick}
 let count=Math.ceil(dt*60)
 for(let i=0;i<count&&mode==='play';i++){s.tick(dt/count,input);events()}
 draw(view.frame())
 if((autoSave+=dt)>4){checkpoint();autoSave=0}
 }
 requestAnimationFrame(loop)
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.target.tagName==='INPUT'&&e.key!=='Escape')return
 let k=e.key.toLowerCase()
 if(mode==='cinema'){
  if(k==='escape'||(k==='enter'&&!e.target.closest('button'))){e.preventDefault();if(!e.repeat)cinema.skip()}
  if(k===' '&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)cinema.toggle()}
  return
 }
 if(capture){
 e.preventDefault();if(e.repeat)return
 if(k==='escape')return help()
 if(!allowed(k)){$('keyMsg').textContent=tr('अक्षर, अंक, बाण, Shift, Alt किंवा Space निवडा.','Use a letter, number, arrow, Shift, Alt or Space.');return}
 bind(bindings,capture,k);write('controls',bindings)
 let scroll=veil.firstChild.scrollTop;help();veil.firstChild.scrollTop=scroll;return
 }
 if(mode==='studio'){
 if(k==='arrowleft'||k==='arrowright'){s.previewAngle+=k==='arrowleft'?-.13:.13;return}
 if(k==='escape')return menu()
 if(k==='enter'&&!e.target.closest('button'))return perform('equip')
 return
 }
 if(mode==='home'){
 if(k==='m')return openState()
 if(k==='arrowdown'||k==='arrowup'){e.preventDefault();choose(selection+(k==='arrowdown'?1:-1));$('choices').children[selection].focus();return}
 if(k==='enter'&&!e.target.closest('button')){e.preventDefault();$('choices').children[selection].click()}return
 }

 if(!['escape','enter'].includes(k))k=lookup(bindings,k)
 if(mode!=='play'){
 if(e.repeat)return
 if(k==='escape'||k==='m'&&mode==='map'||k==='i'&&mode==='bag')back()
 else if((k==='enter'||k==='e')&&!e.target.closest('button')){e.preventDefault();veil.querySelector('.cta')?.click()}
 return
 }
 if(!k)return
 e.preventDefault();if(e.repeat)return
 held[k]=true;control(k)
})
window.addEventListener('keyup',e=>{
 let k=lookup(bindings,e.key.toLowerCase())
 if(mode==='play'&&s.range&&k==='j'&&held.j&&s.range.hold)release()
 delete held[k]
})
window.addEventListener('blur',()=>{held={};drag=null;stick.reset();if(mode==='play')checkpoint()})
window.addEventListener('pagehide',()=>{if(mode==='play')checkpoint()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()})
world.onwheel=e=>{if(mode==='play'){e.preventDefault();s.zoom=Math.max(.78,Math.min(1.55,s.zoom+e.deltaY*.001))}}
world.oncontextmenu=e=>e.preventDefault()
world.onpointerdown=e=>{
 if(mode==='studio'){world.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX};return}
 if(mode!=='play')return
 world.setPointerCapture(e.pointerId)
 if(s.range){if(e.button===0&&!s.range.flight){aim(e);s.range.hold=true;drag={id:e.pointerId}}return}
 if(e.button===2)held.k=true
 else drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}
}
world.onpointermove=e=>{
 if(mode==='studio'&&drag?.id===e.pointerId){s.previewAngle-=(e.clientX-drag.x)*.012;drag.x=e.clientX;return}
 if(mode==='play'&&s.range){if(!s.range.flight&&(!drag||drag.id===e.pointerId))aim(e);return}
 if(!drag||drag.id!==e.pointerId||mode!=='play')return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 s.yaw-=dx*.006*sens();s.pitch+=dy*.004*sens()*(cfg.invert?-1:1);drag.x=e.clientX;drag.y=e.clientY;if(dx||dy)drag.moved=true
}
world.onpointerup=e=>{
 if(mode==='studio'){drag=null;return}
 if(mode==='play'&&s.range){if(drag?.id===e.pointerId){aim(e);release();drag=null}return}
 held.k=false;if(drag&&!drag.moved&&mode==='play')s.act('j');drag=null}
world.onpointercancel=()=>{if(s?.range)s.range.hold=false;held.k=false;drag=null}
$('touch').innerHTML='<div id="stick"><i></i></div><div>'+[['g','↝'],['h','H'],['f','F'],['shift','⇧'],[' ','⤒'],['q','Q'],['c','C'],['k',icon('shield')],['j','⚔']].map(([k,l])=>'<button data-k="'+k+'">'+l+'</button>').join('')+'</div>'
const stick=joystick($('stick'))
for(let b of $('touch').querySelectorAll('button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held[b.dataset.k]=true;s.act(b.dataset.k);events()}
 b.onpointercancel=b.onpointerup=()=>delete held[b.dataset.k]
}
$('use').dataset.act='use'
sparks();menu();requestAnimationFrame(loop)
function openCreatorLink(){
 if(mode==='home'&&location.hash==='#about')about()
}
window.addEventListener('hashchange',openCreatorLink)
openCreatorLink()
