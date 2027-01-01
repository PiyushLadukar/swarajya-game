import {districts} from './districts.js'
import {relief} from './elevation.js'
export {districts,relief}
const rad=Math.PI/180
export const point=(lat,lon)=>({x:(lon-77)*105137,z:(19-lat)*111195})
export const coords=({x,z})=>[19-z/111195,77+x/105137]
export function kilometres(a,b){
 const [lat,lon]=coords(a),[other,east]=coords(b)
 const q=Math.sin((lat-other)*rad/2)**2+Math.cos(lat*rad)*Math.cos(other*rad)*Math.sin((lon-east)*rad/2)**2
 return 12742.018*Math.asin(Math.sqrt(Math.min(1,q)))
}
export function altitude(x,z){
 let u=Math.min(1599.999,Math.max(0,(x+500000)/600)),v=Math.min(1299.999,Math.max(0,(z+370000)/600))
 let i=Math.floor(u)+1601*Math.floor(v),a=u%1,b=v%1
 return 6*((1-b)*((1-a)*relief[i]+a*relief[i+1])+b*((1-a)*relief[i+1601]+a*relief[i+1602]))
}
// References are in GEODATA.txt. UNESCO property areas are not the wall footprint.
const forts=[
 ['शिवनेरी','Shivneri',19.196667,73.858333,0,'triangle','सात दरवाजे आणि शिवजन्मस्थान','Seven gates and the birthplace pavilion'],
 ['रायगड','Raigad',18.236111,73.444444,5,'court','महादरवाजा, नगारखाना आणि राजसदर','Maha Darwaja, Nagarkhana and the royal court'],
 ['राजगड','Rajgad',18.246111,73.6825,4,'wings','पद्मावती, संजीवनी आणि सुवेळा माची','Padmavati, Sanjivani and Suvela spurs'],
 ['प्रतापगड','Pratapgad',17.935833,73.578611,2,'tier','वरचा गड आणि खालचा गड','Upper and lower defences'],
 ['पन्हाळा','Panhala',16.811111,74.108056,7,'grain','तीन दरवाजा आणि अंबरखाना','Teen Darwaza and the Ambarkhana granaries'],
 ['लोहगड','Lohagad',18.71,73.476667,13,'tail','विंचूकाट्याची लांब तटबंदी','The long Vinchukata spur'],
 ['साल्हेर','Salher',20.7225,73.9425,null,'ridge','बागलाणमधील डोंगरी किल्ला','Hill fort in Baglan'],
 ['खांदेरी','Khanderi',18.703889,72.813333,12,'isle','बेटावरील आरमारी चौकी','Island naval outpost'],
 ['सुवर्णदुर्ग','Suvarnadurg',17.816389,73.084444,null,'isle','हरणे बंदरासमोरील जलदुर्ग','Island fort off Harnai'],
 ['विजयदुर्ग','Vijaydurg',16.560833,73.333333,null,'shore','खाडीच्या तोंडावरील तटबंदी','Ramparts at the creek entrance'],
 ['सिंधुदुर्ग','Sindhudurg',16.0425,73.459722,null,'hidden','वळणामागे लपलेला प्रवेशमार्ग','Concealed approach behind the bastion'],
 ['तोरणा','Torna',18.2716,73.618,1,'ridge','प्रचंडगडाचा डोंगरमाथा','The ridge of Prachandagad'],
 ['पुरंदर','Purandar',18.289,73.9748,9,'tier','माची आणि बालेकिल्ला','Lower terrace and high citadel'],
 ['सिंहगड','Sinhagad',18.366,73.7556,10,'ridge','कोंढाण्याची तटबंदी','Ramparts of Kondhana'],
 ['विसापूर','Visapur',18.7225,73.49,14,'plateau','लोहगडाजवळचे पठार','Plateau above Lohagad'],
 ['राजमाची','Rajmachi',18.82968,73.39741,15,'twin','श्रीवर्धन आणि मनरंजन हे दोन गड','Shrivardhan and Manaranjan twin forts'],
 ['सज्जनगड','Sajjangad',17.64969,73.91194,17,'plateau','साताऱ्याजवळचा डोंगरी गड','Hill fort near Satara'],
 ['विशाळगड','Vishalgad',16.90611,73.74333,18,'ridge','सह्याद्रीतील दुर्गम घाटवाट','A high pass through the Sahyadris'],
 ['देवगिरी','Devagiri',19.94272,75.21316,null,'cone','दौलताबादचा बालेकिल्ला','The citadel of Daulatabad'],
 ['नरनाळा','Narnala',21.23647,77.02528,null,'plateau','सातपुड्यातील दुर्ग','Fort in the Satpura hills'],
 ['गाविलगड','Gawilgad',21.38222,77.33389,null,'twin','मेळघाटातील डोंगरी किल्ला','Hill fort in Melghat']
]
// UNESCO inscribed property, including landscape. This is distinct from the walled area.
const hectares=[78.97,340.77,269.26,79.3,181.02,26.6,335.96,6.65,5.23,9.27,19.11]
export const markers=forts.map(([mr,en,lat,lon,local,style,note,extra],id)=>({id,ha:hectares[id],mr,en,lat,lon,local,style,note,extra,fort:true,...point(lat,lon)}))
const cities={6:['कुडाळ','Kudal'],27:['अलिबाग','Alibag'],33:['मुंबई','Mumbai'],34:['वांद्रे','Bandra']}
districts.forEach(([m,e,lat,lon,rings],i)=>{
 let [mr,en]=cities[i]||[m,e]
 markers.push({id:markers.length,mr,en,lat,lon,local:i===17?6:null,style:'town',fort:false,district:i,note:m+' जिल्हा',extra:e+' district',...point(lat,lon)})
})
export const byLocal=i=>markers.find(m=>m.local===i)
const shapes=districts.map(([m,e,a,b,rings])=>{
 let x0=180,x1=0,z0=90,z1=0
 for(let r of rings)for(let [x,y] of r){x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z0,y);z1=Math.max(z1,y)}
 return {x0,x1,z0,z1,rings}
})
export function districtAt(p){
 let [y,x]=coords(p)
 return shapes.findIndex(({x0,x1,z0,z1,rings})=>{
 if(x<x0||x>x1||y<z0||y>z1)return false
 let yes=false
 for(let r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){
 let [a,b]=r[i],[c,d]=r[j]
 if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes
 }
 return yes
 })
}
export function closest(p){
 return markers.reduce((a,b)=>Math.hypot(p.x-b.x,p.z-b.z)<Math.hypot(p.x-a.x,p.z-a.z)?b:a)
}
import {villages} from './villages.js'
for(let [mr,en,lat,lon,ref] of villages){
 let pos=point(lat,lon),district=districtAt(pos),[m,e]=districts[district]
 let kind=lon<73.55?'coast':lon<74.25?'hill':lat>20.2||lon>78?'grove':'plain'
 let detail={coast:['नारळीच्या बागा','Palm groves'],hill:['डोंगरवस्ती','Hill settlement'],grove:['रानवाट','Forest trail'],plain:['शिवार','Farmland']}[kind]
 markers.push({mr,en,lat,lon,ref,district,kind,...pos,id:markers.length,fort:false,style:'village',village:true,local:null,note:m+' · '+detail[0],extra:e+' · '+detail[1]})
}
