// A dramatized journey in the geographic world. Each stop is an actual interaction.
import {markers} from './geography.js'
export const relayTitle=['हरवलेली रसद','The Missing Convoy']
const scenes=[
 ['Junnar',-4,6,['बाजारात केशवला भेटा','Find Keshav at the market'],['केशव • निरोप्या','Keshav · Messenger'],
 ['राजे, जुन्नरहून धान्याच्या बारा गाड्या निघाल्या. शिवनेरीवर पोहोचल्या आठच. उरलेल्या चार गाड्यांचे बैल मात्र रिकामे परतले. ही तुटलेली मोहर पहा.','Raje, twelve carts left Junnar. Only eight reached Shivneri. The oxen from the other four came back without their carts. Look at this broken seal.'],
 ['मोहर घेऊन शिवनेरीवर जा','Take the seal to Shivneri']],
 ['Shivneri',0,-68,['दोन्ही टाक्यांजवळ पहारेकऱ्याला भेटा','Meet the guard by the twin tanks'],['खंडोजी • पहारेकरी','Khandoji · Gate guard'],
 ['मोहर खरी आहे. पण खलित्याच्या मागे दुसरी आज्ञा लिहिलीय. चार गाड्या वेल्ह्याला वळवा. खाली सही नाही. तिथल्या गाडीवानाला विचारा.','The seal is genuine. There is a second order on the back directing four carts to Velhe. No signature. The carter there might remember who gave it.'],
 ['वेल्ह्याला गाडीवान शोधा','Find the carter in Velhe']],
 ['Velhe',5,-18,['गाडीपाशी गणूला भेटा','Meet Ganu at the cart'],['गणू • गाडीवान','Ganu · Carter'],
 ['घाटात दरड कोसळली. खाली अडकलेल्या कुटुंबांसाठी मी धान्य उतरवलं. अजून दोन गाड्या भरलेल्या आहेत. आधी गावाला पाठवू की राजगडावर?','A landslide cut off the pass. I unloaded grain for the stranded families. Two carts are still full. Should I send them to the hamlet or to Rajgad first?'],
 ['आधी गावाला धान्य द्या','Feed the hamlet first'],['आधी गडावर रसद पाठवा','Supply the fort first']],
 ['Rajgad',0,-91,['बालेकिल्ल्याखाली हवालदाराला भेटा','Meet the captain below the citadel'],['मल्हार • हवालदार','Malhar · Captain'],
 ['गावकऱ्यांनी आपल्याला पायवाट दाखवली. उरलेली पोती त्यांनीच पाठीवरून गडावर आणली. पण बिरवाडीच्या वहीत बारा गाड्यांची पोच कशी?','The families showed us a footpath and carried the remaining sacks up themselves. So why does the Birvadi ledger say all twelve carts arrived?'],
 ['बिरवाडीत नोंद तपासा','Inspect the ledger in Birvadi'],null,
 ['गाड्या पोहोचल्या. पहाऱ्यावरच्या माणसांनी आपल्या वाट्यातलं अर्धं धान्य गावाला पाठवलं. बिरवाडीच्या वहीत मात्र बारा गाड्या दाखवल्यात.','The carts got through. The watch sent half its ration back to the hamlet. The Birvadi ledger still says twelve carts arrived.']],
 ['Birvadi',-5,-12,['बाजारात जमाखर्च तपासा','Check the market accounts'],['नारायण • कारकून','Narayan · Clerk'],
 ['ही पाहा, जुनी वही पाण्यात भिजली. नवी नोंद करताना मी गाड्या मोजल्या, पोती नाही. माझ्या चुकीची किंमत गाडीवानाने का मोजावी? दोन्ही वह्या रायगडावर न्या.','The old book was soaked. When I copied it, I counted carts dispatched instead of sacks received. Why should the carter pay for my mistake? Take both books to Raigad.'],
 ['दोन्ही वह्या रायगडावर न्या','Bring both books to Raigad']],
 ['Raigad',0,-265,['नगारखान्यातून राजसदरेकडे जा','Pass through Nagarkhana to the court'],['रायगड • राजसदर','Raigad · Royal court'],
 ['राजे, दोन्ही वह्या जुळल्या. गावाला दिलेली पोती मदत म्हणून नोंदवली. गणूवरचा आळ दूर झाला. आता प्रत्येक गाडीची एक पोच गावातही राहील.','The books balance. The village grain is recorded as relief and Ganu is cleared. From now on each village will keep its own copy of every receipt.'],
 ['निकाल नोंदवा','Record the verdict'],null,
 ['पहारेकऱ्यांनी गावाला पाठवलेला वाटा जमाखर्चात नोंदवला. गणू निर्दोष ठरला. आता रसद वाटताना गावाचा आणि गडाचा हिशेब वेगळा ठेवला जाईल.','The watch’s share for the village is in the accounts. Ganu is cleared. The village and the garrison will keep separate ration books.']]
]
export const stops=scenes.map(([name,x,z,task,who,line,first,second,alt])=>{
 const at=markers.find(m=>m.en===name)
 return {at,x:at.x+x,z:at.z+z,task,who,line,first,second,alt}
})
