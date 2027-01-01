// Public profile and project links from Piyush's portfolio.
const portfolio='https://piyushladukar.vercel.app/'
const github='https://github.com/PiyushLadukar'
const mail='work.piyushladukar@gmail.com'
const projects=[
 ['LokDrishti','https://lokdrishti.online',github+'/LokDrishti'],
 ['Orbit','',github+'/Orbit'],
 ['NO CAP','https://nocap-phi.vercel.app/'],
 ['AatankDrishti','https://aatank-drishti.vercel.app/',github+'/AatankDrishti'],
 ['Why-Farmer-Suicides?','https://why-farmer-suicides.vercel.app/',github+'/Why-Farmer-Suicides-'],
 ['Anomax','','https://github.com/yasminsheikh3125/AnomaxR','https://ijpub.org/ijvra/papers/IJVRA26A4340.pdf'],
 ['SecondBrain','',github+'/SecondBrain'],
 ['QR Scanner','',github+'/QrScanByPi'],
 ['BlocksByPi','',github+'/BlocksByPi']
]
const contributions=[
 ['Saransh','https://saransh-app.vercel.app','https://github.com/imsks/Saransh'],
 ['Rajniti','https://rajniti-app.vercel.app/','https://github.com/imsks/Rajniti']
]
const symbols={
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6m0-10v.3',
 out:'M5 19 19 5M7 5h12v12',
 site:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q9 10 0 20-9-10 0-20',
 code:'M8 5 1.5 12 8 19M16 5l6.5 7-6.5 7M14 3l-4 18',
 network:'M3 3h18v18H3zM7.5 11v6m0-10v.3m4.5 9.7v-6m0 2.5c0-3.6 5-3.7 5 .1V17',
 cv:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h5',
 mail:'M2 5h20v14H2zM2 6l10 8L22 6',
 phone:'M7 2H4q-2 0-2 3c1 9 8 16 17 17q3 0 3-2v-4l-6-2-2 3q-5-2-7-7l3-2Z'
}
function glyph(k){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+symbols[k]+'"/></svg>'
}
const link=(href,label,k='',context='')=>'<a href="'+href+'"'+(href.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'')+(context?' aria-label="'+context+' · '+label+'"':'')+'>'+(k?glyph(k):'')+label+(!k?glyph('out'):'')+'</a>'
export function credit(tr){
 return glyph('info')+'<strong>'+tr('खेळाबद्दल','About')+'</strong><span>'+tr('निर्माता • पियुष लाडुकर','Built by Piyush Ladukar')+'</span>'
}
export function creator(tr){
 const group=(name,rows)=>'<section class="works"><h4>'+name+'</h4>'+rows.map(([title,live,repo,paper])=>'<div><span>'+title+'</span><div>'+(live?link(live,tr('वेबसाइट','Visit'),'',title):'')+(repo?link(repo,tr('कोड','Code'),'',title):'')+(paper?link(paper,tr('शोधनिबंध','Paper'),'',title):'')+'</div></div>').join('')+'</section>'
 const bio=tr(
 'छत्रपती शिवाजी महाराजांच्या जीवनातील प्रसंग आणि महाराष्ट्रातील गडकोट खेळातून अनुभवता यावेत म्हणून मी <b>स्वराज्य</b> हा खेळ तयार केला. शिवचरित्रात ऐतिहासिक घटनांची माहिती आहे. गडाचा पहारा या मोहिमा काल्पनिक आहेत.',
 'I built <b>SWARAJYA</b> to bring the story of Chhatrapati Shivaji Maharaj to life through the forts of Maharashtra. Life & Chapters follows his history. Fort Watch adds fictional missions you can play inside the forts.')
 return '<div class="creatorArt"><img src="piyush-ladukar.webp" width="800" height="1000" alt="Piyush Rajendra Ladukar"><div><img src="flag.svg" alt="">स्वराज्य</div></div>'+
 '<div class="creatorText"><h3>'+tr('पियुष राजेंद्र लाडुकर','Piyush Rajendra Ladukar')+'</h3>'+
 '<div class="creatorRole">'+tr('फॉरवर्ड डिप्लॉइड इंजिनिअर · एआय इंजिनिअर · भारत','Forward Deployed Engineer · AI Engineer · India')+'</div>'+
 '<p>'+bio+'</p><p>'+tr('मी आयव्हीहट्समध्ये फॉरवर्ड डिप्लॉइड इंजिनिअर म्हणून इंटर्नशिप करतो. मी एआय एजंट्स, बॅकएंड एपीआय आणि वेब ॲप्स बनवतो. लोकदृष्टी या माझ्या प्रकल्पात लोकसभेतील खासदारांचे काम पाहता येते.','I’m a Forward Deployed Engineering intern at Ivyhuts. I build AI agents, backend APIs and web apps. My project LokDrishti helps people explore the work of their representatives in the Lok Sabha.')+'</p>'+
 '<nav class="creatorLinks" aria-label="'+tr('वैयक्तिक दुवे','Profile links')+'">'+link(portfolio,tr('पोर्टफोलिओ','Portfolio'),'site')+link(github,'GitHub','code')+link('https://www.linkedin.com/in/piyush-ladukar/','LinkedIn','network')+link(portfolio+'Piyush_Rajendra_Ladukar_Resume.pdf',tr('रेझ्युमे','Résumé'),'cv')+'</nav>'+
 '<div class="creatorContact">'+link('mailto:'+mail,mail,'mail')+link('tel:+918668720984','+91 86687 20984','phone')+'</div>'+
 '<details class="moreWork"><summary>'+tr('प्रकल्प, संशोधन आणि अनुभव','Projects, research & experience')+'</summary>'+
 group(tr('माझे प्रकल्प','My projects'),projects)+group(tr('मुक्त स्रोत प्रकल्पांमध्ये योगदान','Open-source contributions'),contributions)+
 '<section class="works"><h4>'+tr('इंटर्नशिप','Internships')+'</h4>'+
 [['Ivyhuts','https://ivyhuts.com',tr('फॉरवर्ड डिप्लॉइड इंजिनिअर','Forward Deployed Engineer')],['The Boring Education','https://www.theboringeducation.com/',tr('एआय','AI')],['ESM Pvt. Ltd','https://esm.co.in/',tr('बॅकएंड डेव्हलपर','Backend Developer')]].map(([company,url,role])=>'<div><span>'+role+'</span>'+link(url,company)+'</div>').join('')+
 '</section><button data-act="back" class="direct">'+tr('पूर्ण','Done')+'</button></details></div>'
}
