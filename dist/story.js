// Coordinates are in game metres. Agra has a separate scene.
export const sites=[
 [0,0,'शिवनेरी','Shivneri'],[-78,80,'तोरणा','Torna'],[-86,-40,'प्रतापगड','Pratapgad'],[0,0,'आग्रा','Agra'],[79,29,'राजगड','Rajgad'],[65,-72,'रायगड','Raigad'],[0,84,'पुणे','Pune']]
export const story=[
 ['स्वराज्याची पहाट','Dawn of Swarajya','शिवनेरी हे छत्रपती शिवाजी महाराजांचे जन्मस्थान. जुन्नरजवळच्या या किल्ल्याला तिन्ही बाजूंनी कडे आहेत.','Shivneri, a triangular hill fort near Junnar, was the birthplace of Chhatrapati Shivaji Maharaj.',
 'केशव • निरोप्या','Keshav • Messenger','मावळ्या, गडावर एक तातडीचा खलिता पोहोचवायचा आहे. घेऊन जाशील का?','A dispatch must reach the fort. Will you carry it?',
 'पश्चिमेच्या शेकोटीजवळ पितळी मोहर शोधा. दरवाजाशी ती तपासून घ्या, मग भगव्या झेंड्यापाशी खलिता द्या.','Find the brass seal near the camp to the west. Have the guard check it at the gate, then carry the dispatch to the saffron flag.',
 [[0,26,'केशवशी बोला','Speak to Keshav','talk'],[-4,22,'शेकोटीजवळ पितळी मोहर शोधा','Find the brass seal by the camp','item'],[0,3,'दिंडीपाशी मोहर दाखवा','Present the seal at the gate','seal'],[0,-10,'झेंड्याजवळ खलिता पोहोचवा','Deliver the dispatch at the flag','flag']]],
 ['पहिला विजय','The first conquest','इ.स. १६४६ मध्ये शिवाजी महाराजांनी तोरणा किल्ला ताब्यात घेतला. स्वराज्याच्या विस्तारात हा एक महत्त्वाचा टप्पा होता.','In 1646 Shivaji Maharaj took Torna, an important step in the early expansion of Swarajya.',
 'मल्हार • हवालदार','Malhar • Guard captain','तोरण्याच्या पायथ्याशी आपली मोहर हरवली आहे. ती सापडली की गडावर घेऊन ये.','Our seal went missing at the foot of Torna. Find it and bring it inside.',
 'डाव्या हाताला झाडीत शोध घे. मग मुख्य दरवाजातून गडावर ये.','Search the grove to the left, then return through the main gate.',
 [[0,26,'मल्हारशी बोला','Speak to Malhar','talk'],[-15,16,'झाडीतली मोहर शोधा','Recover the seal in the grove','item'],[0,-10,'गडावर मोहर जमा करा','Return the seal at the flag','flag']]],
 ['जावळीची वाट','The pass at Javli','१० नोव्हेंबर १६५९ रोजी प्रतापगडाच्या पायथ्याशी शिवाजी महाराज आणि अफझलखान यांची भेट झाली. त्यानंतर लढाई झाली.','On 10 November 1659 Shivaji Maharaj met Afzal Khan at the foot of Pratapgad. A battle followed.',
 'येसाजी • मावळा','Yesaji • Scout','दोन हल्लेखोरांनी वाट अडवली आहे. पहारा मोडून गडावर इशारा दे.','Two raiders block the trail. Break through and signal the fort.',
 'शत्रू जवळ येईपर्यंत थांब. वार ढालीवर झेल आणि मग तलवार चालव.','Wait for them to close in. Block a strike, then counter with your sword.',
 [[0,26,'येसाजीशी बोला','Speak to Yesaji','talk'],[0,13,'हल्लेखोरांना पराभूत करा','Defeat the raiders','fight'],[0,-10,'गडावर इशारा द्या','Signal the fort','flag']]],
 ['आग्र्याहून सुटका','Escape from Agra','इ.स. १६६६ मध्ये आग्रा येथे नजरकैदेतून सुटून शिवाजी महाराज स्वराज्यात परतले.','In 1666 Shivaji Maharaj escaped detention in Agra and returned to Swarajya.',
 'गोविंद • व्यापारी','Govind • Merchant','हळू बोल! आतल्या अंगणात एक चिठ्ठी ठेवली आहे. ती घेऊन बाजाराकडे ये.','Keep your voice down. Pick up the note in the courtyard and return to the market.',
 'कमानीतून आत जा आणि उजवीकडे वळ. परतताना तांबड्या शामियान्याकडे जा.','Pass under the arch and turn right. On your return, look for the red canopy.',
 [[0,26,'गोविंदशी बोला','Speak to Govind','talk'],[7,-7,'गुप्त चिठ्ठी घ्या','Take the hidden note','item'],[-8,36,'बाजारातून बाहेर पडा','Escape through the market','item']]],
 ['गडांचा आधार','The heartland','रायगडावर राजधानी जाण्यापूर्वी अनेक वर्षे राजगड ही स्वराज्याची राजधानी होती. इथून शिवाजी महाराजांनी राज्यकारभार पाहिला.','Rajgad served as the capital for many years before the move to Raigad. Shivaji Maharaj governed from here.',
 'सावळा • कारभारी','Savla • Steward','पुण्याहून आलेली रसद राजगडावर पोहोचव. घोडा घेऊन निघालास तर लवकर पोहोचशील.','Take the supplies from Pune to Rajgad. The horse will make the journey quicker.',
 'पूर्वेकडचा पूल ओलांड. राजगडाच्या पायथ्याशी पोहोचलास की उत्तरेकडे वळ.','Cross the eastern bridge and turn north at the foot of Rajgad.',
 [[0,80,'पुण्यात सावळ्याशी बोला','Speak to Savla in Pune','talk'],[8,82,'रसद घ्या','Collect the supplies','item'],[79,19,'राजगडावर रसद पोहोचवा','Deliver the supplies at Rajgad','flag']]],
 ['राज्याभिषेक','The coronation','इ.स. १६७४ मध्ये रायगडावर शिवाजी महाराजांचा राज्याभिषेक झाला. रायगड स्वराज्याच्या राज्यकारभाराचे केंद्र बनले.','Shivaji Maharaj was crowned at Raigad in 1674. The fort became the seat of royal administration.',
 'नारायण • दरबारी','Narayan • Courtier','राज्याभिषेकाचा दिवस उजाडला! सदरेवर फुले ठेव आणि भगव्याला मानाचा मुजरा कर.','Coronation day has come! Bring flowers to the royal court, then salute the flag.',
 'दरवाजातून आत जा. समोरच्या मंडपात फुले ठेव. जय भवानी, जय शिवाजी!','Go through the gate to the royal pavilion straight ahead. Jai Bhavani, Jai Shivaji!',
 [[0,26,'नारायणाशी बोला','Speak to Narayan','talk'],[0,-16,'सदरेवर फुले ठेवा','Place flowers at the royal court','item'],[0,-10,'भगव्याला मुजरा करा','Salute the saffron flag','flag']]]
]
export const cargo=[['खलिता','Dispatch'],['मोहर','Seal'],['इशाऱ्याचे निशाण','Signal pennant'],['चिठ्ठी','Secret note'],['रसद','Supplies'],['फुले','Flowers']]
export const controls=[
 ['W A S D','चालणे','Move'],['Shift','धावणे / घोडदौड','Sprint / Gallop'],['Space · C','उडी / खाली वाकणे','Jump / Crouch'],['E · F','संवाद / घोड्यावर चढणे व उतरणे','Interact / Mount or dismount'],['H','घोडा बोलावणे','Call horse'],['J · K · Q','वार / बचाव / चकवा','Strike / Block / Dodge'],['← → / Drag','कॅमेरा फिरवणे','Rotate camera'],['G','ध्येयाकडे आपोआप चालणे','Follow marked route'],['M · I','नकाशा / सामान','Map / Inventory'],['Esc','विराम','Pause']]

// Chapter IDs are stable for existing saves. Sequence sets their historical order.
export const sequence=[0,6,1,7,2,8,9,10,11,3,12,4,5,13,14,15]
export const locale=[0,1,2,3,4,5,6,2,7,6,8,9,10,11,12,5]
sites.push([-82,12,'पन्हाळा','Panhala'],[0,0,'सुरत','Surat'],[-40,47,'पुरंदर','Purandar'],[-22,-71,'सिंहगड','Sinhagad'],[0,0,'जिंजी','Gingee'],[0,0,'खांदेरी','Khanderi'])
export const years=['1630','1646','1659','1666','1670–73','1674','1640–45','1656–58','1660','1663','1664','1665','1670','1676–78','1679','1680']
const bio=[
['१९ फेब्रुवारी १६३० रोजी जुन्नरजवळील शिवनेरी किल्ल्यावर जिजाबाई आणि शहाजीराजे भोसले यांच्या पोटी शिवाजी महाराजांचा जन्म झाला. दख्खनवर वर्चस्व मिळवण्यासाठी मुघल, निजामशाही आणि आदिलशाही यांच्यात संघर्ष सुरू होता. त्या काळात डोंगरी किल्ले कुटुंबांना आश्रय देत आणि घाटवाटांवर नजर ठेवत.',
'Shivaji Maharaj was born to Jijabai and Shahaji Bhonsle at Shivneri near Junnar on 19 February 1630. The Mughals and the sultanates of Ahmadnagar and Bijapur were contesting the Deccan. Forts like Shivneri sheltered families and commanded the passes below.'],
['१६४६ मध्ये शिवाजी महाराजांनी तोरणा ताब्यात घेतला. पुण्याच्या नैऋत्येकडील हा उंच गड आसपासच्या खोऱ्यांवर लक्ष ठेवण्यासाठी महत्त्वाचा होता. जवळच मुरुंबदेवाच्या डोंगरावर राजगडाची उभारणी झाली. पुढे अनेक वर्षे राजगडावरून स्वराज्याचा कारभार चालला.',
'In 1646 Shivaji Maharaj secured Torna, a high fort overlooking the valleys southwest of Pune. On nearby Murumbdev hill he developed Rajgad. It became the centre of government for years to come. The two forts gave the emerging state a foothold in the mountains.'],
['विजापूरच्या आदिलशहाने अफझलखानाला शिवाजी महाराजांविरुद्ध पाठवले. १० नोव्हेंबर १६५९ रोजी प्रतापगडाच्या पायथ्याशी दोघांची भेट झाली. झटापटीत अफझलखान मारला गेला. पाठोपाठ झालेल्या लढाईत मराठ्यांनी विजापूरच्या सैन्याचा पराभव केला.',
'Bijapur sent Afzal Khan against Shivaji Maharaj. The two met below Pratapgad on 10 November 1659. Afzal Khan was killed in the encounter. In the fighting that followed, the Maratha forces defeated the Bijapur army. The victory opened the way to further advances.'],
['१६६६ मध्ये शिवाजी महाराज पुत्र संभाजीराजांसह आग्र्याला गेले. औरंगजेबाच्या दरबारातील भेटीनंतर महाराजांवर पहारा बसवण्यात आला. ऑगस्टमध्ये ते पहाऱ्यातून निसटले आणि पुढे राजगडावर परतले. सुटकेच्या नेमक्या पद्धतीविषयी वेगवेगळे वृत्तांत आहेत.',
'In 1666 Shivaji Maharaj travelled to Agra with his son Sambhaji. After an audience with Emperor Aurangzeb, he was placed under guard. He escaped in August and made his way back to Rajgad. Accounts disagree on exactly how the escape was carried out.'],
['१६७० नंतर महाराजांनी अनेक किल्ले पुन्हा जिंकले. स्वराज्याचा विस्तार होत असताना गडांवर धान्याचा साठा, शिबंदी आणि दारूगोळा यांची सोय करावी लागत होती. जुनी राजधानी राजगड आणि नवी राजधानी रायगड यांना घाटवाटांनी कोकणाशी जोडले होते.',
'As Shivaji Maharaj recovered forts after 1670, each garrison needed food, pay and supplies. The paths through the Ghats linked the old capital at Rajgad and the new seat at Raigad to the Konkan. Keeping those routes open was part of holding the territory.'],
['६ जून १६७४ रोजी रायगडावर शिवाजी महाराजांचा राज्याभिषेक झाला. त्यांनी छत्रपती ही पदवी धारण केली. राज्याभिषेक शक सुरू झाला. राज्यकारभारात पेशवे, अमात्य, सेनापती यांच्यासह अष्टप्रधान मंडळाला महत्त्वाचे स्थान होते.',
'On 6 June 1674 Shivaji Maharaj was crowned at Raigad and took the title Chhatrapati. A new era for dating documents began with the coronation. The eight principal ministers, including the Peshwa, the finance minister and the commander of the army, shared the work of government.'],
['शहाजीराजांची पुणे परिसरात जहागीर होती. जिजाबाईंच्या सहवासात शिवाजी महाराजांचे बालपण पुण्याच्या लाल महालात गेले. आसपासच्या मावळातील गावे, डोंगरवाटा आणि स्थानिक देशमुख यांच्याशी त्यांचा परिचय वाढला. याच भागातून स्वराज्याच्या उभारणीला साथ मिळाली.',
'Shahaji held an estate around Pune. Shivaji Maharaj spent formative years with Jijabai at the Lal Mahal. He came to know the villages, hill tracks and local leaders of Maval. The people of these valleys would supply much of the support for his early campaigns.'],
['१६५६ मध्ये मोरे घराण्याच्या ताब्यातील जावळीचा प्रदेश महाराजांनी जिंकला. जावळीच्या दाट जंगलातून कोकणात उतरणाऱ्या वाटा जात होत्या. या मार्गांवर लक्ष ठेवण्यासाठी प्रतापगड उभारण्यात आला. कल्याण आणि भिवंडीकडे स्वराज्याचा विस्तार होत असताना आरमाराची पायाभरणीही झाली.',
'In 1656 Shivaji Maharaj took Javli from the More family. Its forested valleys led down to the Konkan. Pratapgad was built to guard these approaches. Expansion towards Kalyan and Bhiwandi also gave the new state a base for building a fleet.'],
['१६६० मध्ये सिद्दी जौहरने पन्हाळ्याला वेढा दिला. जुलैच्या पावसात शिवाजी महाराज वेढ्यातून निसटून विशाळगडाकडे निघाले. घोडखिंडीत बाजीप्रभू देशपांडे आणि त्यांच्या सोबत्यांनी पाठलाग करणाऱ्या सैन्याला रोखले. बाजीप्रभूंना तिथे वीरमरण आले. ही खिंड पुढे पावनखिंड म्हणून ओळखली जाऊ लागली.',
'Siddi Jauhar besieged Panhala in 1660. In the July rains, Shivaji Maharaj broke out towards Vishalgad. At Ghod Khind, Baji Prabhu Deshpande and his companions held off the pursuit. Baji Prabhu died in the fighting. The pass came to be remembered as Pavan Khind.'],
['मुघल सरदार शाहिस्तेखानाने पुण्यातील लाल महालात मुक्काम केला होता. एप्रिल १६६३ मध्ये शिवाजी महाराजांनी निवडक साथीदारांसह रात्री महालावर छापा घातला. शाहिस्तेखान जखमी झाला. महाराज आणि त्यांचे साथीदार पुण्यातून निसटले.',
'The Mughal commander Shaista Khan had made the Lal Mahal in Pune his quarters. In April 1663 Shivaji Maharaj led a small party into the palace at night. Shaista Khan was wounded. The raiding party withdrew from Pune, having struck inside the Mughal camp.'],
['जानेवारी १६६४ मध्ये शिवाजी महाराजांच्या सैन्याने सुरतेवर छापा टाकला. मुघल साम्राज्याच्या या बंदरातून दूरदेशी व्यापार चालत असे. मोहिमेत मराठ्यांना मोठी संपत्ती मिळाली. लुटीमुळे शहरातील व्यापारी आणि रहिवाशांचे मोठे नुकसान झाले.',
'In January 1664 Shivaji Maharaj raided Surat, one of the Mughal Empire’s busiest ports. Its merchants traded across the Indian Ocean. The raid brought considerable wealth to the Marathas and caused serious losses to merchants and residents in the city.'],
['१६६५ मध्ये मिर्झाराजे जयसिंह यांच्या नेतृत्वाखाली मुघल सैन्याने पुरंदरला वेढा घातला. गडाच्या बचावात मुरारबाजी देशपांडे धारातीर्थी पडले. जूनमध्ये झालेल्या पुरंदरच्या तहानुसार महाराजांनी तेवीस किल्ले मुघलांकडे सोपवण्याचे मान्य केले. या तहानंतर आग्रा भेटीची पार्श्वभूमी तयार झाली.',
'In 1665 the Mughal army under Jai Singh besieged Purandar. Murarbaji Deshpande died defending the fort. Under the treaty concluded in June, Shivaji Maharaj agreed to surrender twenty-three forts. The agreement set the stage for his journey to the imperial court.'],
['फेब्रुवारी १६७० मध्ये तानाजी मालुसरे यांच्या नेतृत्वाखाली मावळ्यांनी कोंढाणा किल्ल्यावर हल्ला केला. लढाईत तानाजी धारातीर्थी पडले. त्यांच्या साथीदारांनी लढा सुरू ठेवून गड जिंकला. पुरंदरच्या तहानंतर गमावलेले किल्ले परत मिळवण्याच्या मोहिमेतील हा महत्त्वाचा विजय ठरला.',
'In February 1670 Tanaji Malusare led the assault on Kondhana, also known as Sinhagad. Tanaji fell in battle, but his companions continued the fight and took the fort. It was a key victory in the campaign to recover the strongholds ceded under the Treaty of Purandar.'],
['राज्याभिषेकानंतर महाराजांनी दक्षिणेकडे मोठी मोहीम काढली. १६७७ मध्ये गोवळकोंड्याच्या कुतुबशहाशी त्यांनी करार केला. जिंजीचा किल्ला मराठ्यांच्या हाती आला. दीर्घ वेढ्यानंतर १६७८ मध्ये वेल्लोरही ताब्यात आले. सह्याद्रीपासून दूर दक्षिणेत स्वराज्याला नवे ठाणे मिळाले.',
'After his coronation Shivaji Maharaj led a major southern expedition. In 1677 he concluded an alliance with the ruler of Golconda. Gingee came into Maratha hands. Vellore followed after a long siege in 1678. These forts gave the state a foothold far to the south of the Sahyadris.'],
['महाराजांनी कोकण किनाऱ्याच्या संरक्षणासाठी आरमार उभारले आणि सागरी किल्ल्यांना महत्त्व दिले. १६७९ मध्ये मुंबईजवळील खांदेरी बेटावर तटबंदीचे काम सुरू झाले. इंग्रज आणि सिद्दी यांच्या विरोधातही मराठ्यांनी बेटावरचा ताबा कायम ठेवला.',
'Shivaji Maharaj built up a fleet and fortified the coast. In 1679 the Marathas began fortifying Khanderi, an island off Bombay. Despite opposition from the English and the Siddis, the island remained in Maratha hands. Moving supplies by sea was vital to the defence.'],
['३ एप्रिल १६८० रोजी रायगडावर छत्रपती शिवाजी महाराजांचे निधन झाले. पुढे संभाजी महाराजांनी राज्याची धुरा सांभाळली. शिवनेरीपासून सुरू झालेल्या या जीवनप्रवासात महाराजांनी डोंगरी गड, सागरी ठाणी आणि स्थानिक प्रशासन यांच्या बळावर स्वराज्य उभे केले. त्यांच्या पश्चातही स्वराज्याचा लढा सुरू राहिला.',
'Chhatrapati Shivaji Maharaj died at Raigad on 3 April 1680. His son Sambhaji succeeded him. From the hill country around his birthplace to the distant southern forts, Maharaj had built a state supported by garrisons, naval bases and local administration. The struggle to preserve Swarajya continued after his death.']
]
const extra=[
['लाल महालातले बालपण','Growing up in Pune','रघू • कारकून','Raghu • Clerk','गावकऱ्यांच्या धान्याची नोंद करायची आहे. बाजारातून हिशेबाची वही आणशील का?','Can you fetch the grain ledger from the market so I can record the harvest?','मंडईत जा. वही मिळाली की ती लाल महालाच्या दाराशी आण.','Find the ledger in the market and carry it to the Lal Mahal.',[0,5],[[8,1,'हिशेबाची वही घ्या','Collect the ledger'],[-4,-12,'लाल महालात नोंद द्या','File the record at Lal Mahal']],'हिशेबाची वही','Grain ledger'],
['जावळीचे खोरे','The valleys of Javli','खंडू • वाटाड्या','Khandu • Guide','घाटाची वाट तपासून ये. अंधार पडायच्या आत दोन्ही चौक्यांवर मशाली पेटव.','Scout the pass and light the two watch fires before dusk.','पूर्वेकडची चौकी आधी गाठ. मग गडाच्या डाव्या बाजूस जा.','Start east of the trail, then circle to the left of the fort.',[0,22],[[14,13,'पहिली मशाल पेटवा','Light the eastern beacon','fire'],[-10,5,'दुसरी मशाल पेटवा','Light the western beacon','fire'],[0,-9,'गडावर मार्गाची माहिती द्या','Report the route at the fort','flag']],'घाटाचा नकाशा','Pass map'],
['पावनखिंडीचा लढा','The stand at Pavan Khind','राणू • शिलेदार','Ranu • Cavalryman','खिंडीपलीकडे आपली तुकडी अडकली आहे. वाट मोकळी करून त्यांना इशारा दे.','Our company is cut off. Clear the pass and signal the others.','पाऊस जोरात आहे. हल्लेखोरांना रोखून पश्चिमेकडच्या खडकाजवळ मशाल पेटव.','Fight off the pursuers and light the beacon by the western rocks.',[0,25],[[0,13,'वाट अडवणाऱ्यांना रोखा','Hold the pass','fight'],[-20,5,'खिंडीच्या टोकाला इशारा द्या','Light the signal at the pass','fire']],'मशाल','Torch'],
['लाल महालावर छापा','Night raid in Pune','विठू • हेर','Vithu • Scout','रात्री पहारेकऱ्यांना चुकवून महालाची वाट शोध. परतीच्या वाटेवर खूण कर.','Slip past the sentries. Mark the way out from the palace.','पहाऱ्यातून जाताना खाली वाकून चाल. उभा राहिलास तर मागे फिरावे लागेल.','Crouch with C near a sentry. If spotted, you will be sent back.',[0,10],[[-4,-12,'पहारा चुकवून महाल गाठा','Crouch past the watch to Lal Mahal','stealth'],[14,2,'परतीच्या वाटेवर खूण करा','Mark the way out','fire']],'निशाणी','Signal'],
['सुरतेचे बंदर','The port of Surat','नारो • नावाडी','Naro • Boatman','बंदरात धावपळ सुरू आहे. व्यापाऱ्यांची कागदपत्रे सुरक्षित ठिकाणी ठेवू या.','The harbour is in turmoil. Help me save the merchants’ records.','बाजारातून कागदपत्रे घे आणि किनाऱ्यावरच्या होडीपाशी ये.','Take the papers from the market to the boat on the shore.',[0,31],[[-10,17,'व्यापाऱ्यांची कागदपत्रे घ्या','Recover the merchants’ records'],[14,8,'होडीपाशी कागदपत्रे द्या','Bring the papers to the shore']],'कागदपत्रे','Papers'],
['पुरंदरचा तह','The Treaty of Purandar','महादू • चिटणीस','Mahadu • Secretary','बोलणी सुरू आहेत. तळावरून किल्ल्यांची यादी घेऊन ये.','Negotiations have begun. Bring the list of forts from camp.','उजवीकडच्या तंबूकडे जा. यादी सदरेवर पोहोचव.','Go to the tent on your right. Deliver the list to the court.',[0,26],[[11,14,'तळावरून यादी घ्या','Collect the list from camp'],[0,-16,'सदरेवर यादी द्या','Present the list to the court']],'किल्ल्यांची यादी','Fort register'],
['सिंहगडाची चढाई','The ascent of Sinhagad','शिवा • दोरखंड विणणारा','Shiva • Rope maker','तटावरची शिडी तपासून पहारा कुठे आहे ते पाहून ये.','Climb the ladder and scout the battlements.','दरवाजाच्या डावीकडे शिडी आहे. वर चढल्यावर खाली उतर आणि अंगणात ये.','Climb the ladder left of the gate, descend and enter the courtyard.',[0,25],[[-10.5,1.68,'घोड्यावरून उतरून शिडी चढा','Dismount and climb the ladder','climb'],[0,-9,'शिडी उतरून भगव्याजवळ जा','Descend and salute the flag','flag']],'तटाचा नकाशा','Rampart map'],
['दक्षिण दिग्विजय','The southern expedition','भिमा • रसद अधिकारी','Bhima • Quartermaster','दक्षिणेकडे लांबचा पल्ला गाठला आहे. पाण्याचा साठा शोधून छावणीला इशारा दे.','We are a long way south. Locate water and signal the camp.','उजवीकडच्या झाडीत शोध घे. मग डावीकडच्या तळावर मशाल पेटव.','Search the grove to the right, then light the beacon by the camp.',[0,27],[[16,16,'पाण्याचा साठा तपासा','Inspect the water store'],[-15,11,'छावणीची मशाल पेटवा','Light the camp beacon','fire'],[0,-9,'जिंजीच्या किल्ल्यावर अहवाल द्या','Report at Gingee','flag']],'छावणीचा अहवाल','Camp report'],
['दर्यावरचा पहारा','The watch at sea','कान्हू • खलाशी','Kanhu • Sailor','तटासाठी सामान घेऊन गलबत येत आहे. किनाऱ्यावर दिवे लावू या.','A ship is bringing supplies for the ramparts. Light its way ashore.','किनाऱ्याच्या दोन्ही टोकांवर मशाली पेटव आणि होडीपाशी ये.','Light both ends of the shore, then meet the boat.',[0,29],[[-16,12,'पश्चिमेकडची मशाल पेटवा','Light the western beacon','fire'],[16,9,'पूर्वेकडची मशाल पेटवा','Light the eastern beacon','fire'],[1,4,'होडीतून रसद उतरवा','Unload the supplies']],'दोरखंड','Mooring rope'],
['स्वराज्याचा वारसा','The legacy of Swarajya','जनार्दन • दफ्तरदार','Janardan • Archivist','महाराजांच्या कारकिर्दीची कागदपत्रे पुढच्या पिढ्यांसाठी जपून ठेवू या.','Help preserve the records of Maharaj’s reign for future generations.','सदरेवरची कागदपत्रे गोळा कर. मग भगव्यापाशी दिवा लाव.','Gather the records from the court, then light a lamp by the flag.',[0,25],[[0,-16,'सदरेवरची कागदपत्रे जतन करा','Preserve the court records'],[1,-10,'स्मृतिदीप लावा','Light a memorial lamp','fire']],'राजदफ्तर','Royal records']]
extra.forEach(([m,e,a,b,c,d,f,g,start,tasks,cm,ce],i)=>{
 const id=i+6
 story.push([m,e,...bio[id],a,b,c,d,f,g,[[...start,a.split(' •')[0]+' यांच्याशी बोला','Speak to '+b.split(' •')[0],'talk'],...tasks.map(([x,z,m,e,t])=>[x,z,m,e,t||'item'])]])
 cargo.push([cm,ce])
})
story.forEach((c,i)=>{c[2]=bio[i][0];c[3]=bio[i][1]})
export const sources=[
 ['मराठी विश्वकोश • शिवाजी, छत्रपति','https://vishwakosh.marathi.gov.in/33539/'],
 ['The Marathas 1600–1818 • Stewart Gordon','https://www.cambridge.org/core/books/abs/marathas-16001818/shivaji-163080-and-the-maratha-polity/77CF65447181F279BA73A6A5D6B1E048'],,
 ['Maharashtra State Gazetteer • History','https://gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/History%20Part/History_III/chapter_1.pdf'],
 ['Pune District Gazetteer','https://gazetteers.maharashtra.gov.in/Pune%20District/Pune%20District.pdf'],
 ['Lal Mahal • Pune District','https://pune.gov.in/en/tourist-place/lal-mahal/'],
 ['Pratapgad • Satara District','https://www.satara.gov.in/en/tourist-place/pratapgad/'],
 ['Sinhagad • Maharashtra Tourism','https://maharashtratourism.gov.in/fort/sinhagad/'],
 ['Raigad • Press Information Bureau','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2068819'],
 ['A History of the Maratha Navy and Merchantships','https://sahitya.marathi.gov.in/ebooks/A%20HISTORY%20OF%20THE%20MARATHA%20NAVY%20AND%20MERCHANTSHIPS.pdf']]
// Additional locations are laid out for gameplay, not at geographic scale.
sites.push(
 [-184,-162,'लोहगड','Lohagad'],[-60,-182,'विसापूर','Visapur'],
 [122,-175,'राजमाची','Rajmachi'],[198,-39,'प्रतापदुर्ग','Pratapdurg'],
 [170,148,'सज्जनगड','Sajjangad'],[-155,181,'विशाळगड','Vishalgad'],
 [-192,-15,'आंबेवाडी','Ambewadi'],[-196,87,'देववाडी','Devwadi'],
 [2,188,'सोनगाव','Songaon'],[182,60,'पिंपळगाव','Pimpalgaon'])

// Small-scale dramatic encounters, separate from the biographical text.
story[13][10].splice(1,0,[0,16,'छावणीचे रक्षण करा','Defend the camp','fight'])
story[2][10][1][2]='गडाची वाट मोकळी करा'
story[2][10][1][3]='Clear the path to the fort'
story[8][10][1][2]='पाठलाग करणाऱ्यांना रोखा'
story[8][10][1][3]='Repel the pursuit'
export const battles={
 2:{waves:[[3,3],[5]],mr:'जावळीतील सापळा',en:'Ambush at Javli',goal:['प्रतापगडाकडे जाणारी वाट अडवली आहे. पहिली तुकडी हटवा. मग त्यांच्या सरदाराचा सामना करा.','The path to Pratapgad is blocked. Break the first line, then face their captain.']},
 8:{waves:[[2,2],[3,3],[4]],mr:'पन्हाळ्याहून सुटका',en:'Breakout from Panhala',goal:['पन्हाळ्याच्या पायथ्याशी तीन तुकड्या पाठलागावर आहेत. त्यांना रोखून विशाळगडाची वाट धरा.','Three patrols are in pursuit below Panhala. Hold them off and secure the road to Vishalgad.']},
 13:{waves:[[4],[3,4]],mr:'जिंजीचा पहारा',en:'The watch at Gingee',goal:['पाण्याच्या साठ्याजवळ शत्रूचा पहारेकरी आहे. त्याला हटवा आणि मदतीला येणाऱ्या पथकाला परतवा.','A sentry controls the water supply. Dislodge him and turn back the reinforcements.']}
}
