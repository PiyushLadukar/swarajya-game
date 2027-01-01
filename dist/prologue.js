import {icon} from './icons.js'
import {direct,land,duration} from './direction.js'

export const lines=[
 [0,'शिवनेरी','Shivneri','गडावरचं धान्य संपत आलं होतं.','Shivneri’s grain stores were nearly empty.'],
 [4,'केशव','Keshav','“पुण्याहून धान्य मागवलं होतं. पण खलिता परत आला!”','“We asked Pune for grain. The letter came back!”'],
 [8.5,'','','पायथ्याच्या वाटेवरून महाराजांची स्वारी येत होती.','Maharaj was riding up from the valley.'],
 [14,'केशव','Keshav','“राजे, पावसात मोहर पुसली गेली. पहारेकऱ्याने खलिता नाकारला.”','“Raje, the rain washed away the seal. The guard refused the letter.”'],
 [17.1,'महाराज','Maharaj','“मग पुन्हा मोहर उमटवू. पितळी शिक्का कुठे आहे?”','“Then we’ll seal it again. Where’s the brass stamp?”'],
 [21.55,'केशव','Keshav','“त्या शेकोटीजवळ, राजे!”','“By the campfire, Raje!”'],
 [24.55,'','','','']
]
export function prologue(root,cfg,tr,game,view,score,finish){
 const title=tr('प्रस्तावना','Prologue'),skip=tr('वगळा','Skip')
 root.className='prologue'
 root.innerHTML=`
 <div class="reel" role="dialog" aria-modal="true" aria-label="${title}">
  <header><i></i>${title} &nbsp; · &nbsp; ${tr('काल्पनिक कथा','Dramatized story')}</header>
  <div class="subtitle" aria-live="polite" aria-atomic="true"></div>
  <div class="transport">
   <button data-film="play"></button><button data-film="audio"></button>
   <div class="track"><div></div></div>
   <button data-film="skip">${skip}<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M5 5v14l11-7zM17 5h2v14h-2z"/></svg></button>
  </div>
 </div>`
 const [play,audio,skipBtn]=root.querySelectorAll('button')
 const track=root.querySelector('.track div'),sub=root.querySelector('.subtitle'),reel=root.firstElementChild
 let current=-1,closed=false,paused=false,last=0,t=0,dirty=true
 // Use a render of the same camera path for unaccelerated displays.
 // Custom outfits always use the live actor rig.
 const liveScore=score
 let recording,stall
 if((!view.gl||!cfg.quality)&&!game.outfit){
  const film=document.createElement('video')
  if(film.canPlayType('video/mp4; codecs="avc1.64001f"')){
   score=recording=film
   film.playsInline=true;film.volume=liveScore.volume;film.muted=liveScore.muted
   film.setAttribute('aria-hidden','true')
   film.onended=close;film.onerror=fallback;film.onwaiting=watch
   film.onplaying=()=>clearTimeout(stall)
   film.src='shivneri-ride.mp4'
   reel.prepend(film)
  }
 }
 function watch(){
  clearTimeout(stall)
  if(!paused&&recording)stall=setTimeout(fallback,5500)
 }
 function fallback(){
  if(!recording||closed)return
  clearTimeout(stall)
  recording.pause();recording.remove()
  score=liveScore;score.muted=recording.muted;recording=null
  last=0;dirty=true
  if(!paused)score.play().catch(()=>{})
 }
 function run(){
  watch()
  score.play().catch(e=>{
   if(paused||closed||e.name==='AbortError')return
   if(e.name==='NotAllowedError'&&!score.muted){score.muted=true;controls();run()}
   else fallback()
  })
 }
 const button=(btn,key,label)=>{btn.innerHTML=icon(key);btn.title=label;btn.setAttribute('aria-label',label)}
 function controls(){
  button(play,paused?'resume':'pause',paused?tr('पुढे पहा','Play'):tr('थांबा','Pause'))
  button(audio,score.muted?'mute':'sound',score.muted?tr('आवाज सुरू करा','Unmute'):tr('आवाज बंद करा','Mute'))
 }
 function render(){
  if(!recording||dirty||t>=25){
   direct(game,t)
   view.frame()
  }
  if(recording)recording.style.visibility=recording.readyState>=2?'visible':'hidden'
  const i=lines.findLastIndex(c=>c[0]<=t)
  if(i!==current){
   current=i
   const [,m,e,line,translation]=lines[i]
   sub.classList.toggle('place',!i)
   sub.innerHTML='<div>'+(m?'<h2>'+tr(m,e)+'</h2>':'')+'<p>'+tr(line,translation)+'</p>'+(!cfg.en&&cfg.sub?'<small lang="en">'+translation+'</small>':'')+'</div>'
  }
  track.style.transform='scaleX('+t/duration+')'
  reel.style.opacity=Math.min(1,duration-t)
 }
 function frame(now){
  if(closed)return
  if(!paused){
   if(recording)t=score.currentTime
   else if(last)t+=Math.max(0,(now-last)/1000)
   last=now
   if(t>=duration)return close()
   if(!recording&&score.readyState>=2&&Math.abs(score.currentTime-t)>.32)score.currentTime=t
  }
  if(!paused||dirty){render();dirty=false}
 }
 function close(){
  if(closed)return
  closed=true
  window.removeEventListener('resize',resize)
  document.removeEventListener('visibilitychange',visibility)
  clearTimeout(stall);score.pause()
  if(recording){
   recording.onerror=recording.onended=recording.onwaiting=null
   recording.removeAttribute('src');recording.load()
  }
  root.replaceChildren()
  land(game);view.frame()
  finish()
 }
 function visibility(){if(document.hidden&&!paused)toggle()}
 function resize(){dirty=true}
 function toggle(){
  paused=!paused;last=0
  if(paused){clearTimeout(stall);score.pause()}
  else run()
  controls()
 }
 play.onclick=toggle
 audio.onclick=()=>{score.muted=!score.muted;if(!score.muted&&!paused)score.play().catch(()=>{});controls()}
 skipBtn.onclick=close
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',visibility)
 controls();render();dirty=false
 run()
 return {frame,skip:close,toggle}
}
