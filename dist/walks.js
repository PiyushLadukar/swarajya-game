// Guided stops on playable ground, measured relative to each entrance.
export function walk(m){
 const points=[]
 let add=(x,z,mr,en)=>points.push({x:m.x+x,z:m.z+z,mr,en})
 if(m.style==='hidden')add(9,17,'आडवळणाची वाट','Concealed approach')
 let gates=m.plan.gates.slice().sort((a,b)=>b.z-a.z)
 for(let [i,g] of gates.entries()){
 if(i===0&&m.style==='court')add(g.x,g.z,'महादरवाजा','Maha Darwaja')
 else if(i===1&&m.style==='court')add(0,-230,'नगारखाना','Nagarkhana')
 else add(g.x,g.z,'दरवाजा '+(i+1),'Gate '+(i+1))
 if(m.style==='court'&&!i){
 add(0,-54,'बाजारपेठ','Market street')
 add(-51,-162,'तलावाकडे','Reservoir overlook')
 }
 }
 let stops={
 triangle:[[0,-84,'गंगा आणि जमुना टाकी','Ganga and Jamuna tanks'],[0,-156,'शिवजन्मस्थान','Birthplace pavilion']],
 wings:[[0,-103,'बालेकिल्ला','Citadel'],[-28,-84,'मंदिराची वाट','Shrine path']],
 grain:[[0,-118,'अंबरखाना','Ambarkhana granaries'],[34,-138,'धान्यकोठार','Grain store']],
 court:[[0,-274,'राजसदर','Royal court'],[8,-360,'मंदिर','Temple']],
 tier:[[0,-86,'वरचा गड','Upper fort'],[13,-98,'मंदिर','Temple']],
 twin:[[0,-43,'मधली खिंड','Saddle'],[48,-53,'पूर्व बुरुज','Eastern bastion']],
 cone:[[0,-49,'बालेकिल्ला','Citadel'],[36,-39,'मनोरा','Tower']],
 tail:[[0,-68,'तटबंदी','Inner wall'],[-53,-94,'विंचूकाट्याची वाट','Vinchukata trail']],
 plateau:[[0,-38,'पाण्याचे टाके','Water tank'],[5,-67,'सदर','Hall']],
 ridge:[[0,-40,'पाण्याचे टाके','Water tank'],[5,-67,'मंदिर','Temple']]
 }
 for(let a of stops[m.style]||[[0,-26,'पाण्याचे टाके','Water tank'],[17,-43,'समुद्र तट','Sea wall']])add(...a)
 return points
}
