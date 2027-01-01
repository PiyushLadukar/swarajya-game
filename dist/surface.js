import * as T from './three.js'
export const surf={}, art={}
const decoded=new Map()
async function decode(name){
 const im=new Image();im.src=name+'.webp';await im.decode();decoded.set(name,im)
}
function tile(name,file,u,v,w,h,repeat=1,color=0xffffff,foliage=false){
 let image=decoded.get(file)
 let c=document.createElement('canvas');c.width=c.height=512;let ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(image,u*image.width,v*image.height,w*image.width,h*image.height,0,0,512,512)
 if(name==='left'||name==='right'){
 let grass=surf.grass.map.image.getContext('2d').getImageData(0,0,512,512).data
 let data=ctx.getImageData(0,0,512,512),px=data.data
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
 let x=name==='left'?i:511-i,k=(j*512+i)*4
 let t=Math.min(1,Math.max(0,(135-x+Math.sin(j*.02454)*36+Math.cos(j*.07362)*12+(Math.random()-.5)*64)*.016+.5))
 for(let n=0;n<3;n++)px[k+n]=px[k+n]*(1-t)+grass[k+n]*t*[.73,.84,.74][n]
 }
 ctx.putImageData(data,0,0)
 }
 let tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.repeat.set(repeat,repeat)
 const makeLevel=(size)=>{
 let a=document.createElement('canvas');a.width=a.height=size;let g=a.getContext('2d');g.drawImage(c,0,0,size,size)
 return new Uint32Array(g.getImageData(0,0,size,size).data.buffer)
 }
 tex.userData.levels=[512,256,128,64,32].map(makeLevel)
 let m=new T.MeshStandardMaterial({map:tex,color,roughness:.89})
 if(foliage){m.side=T.DoubleSide;m.alphaTest=.42;m.userData.leaf=true}
 else if(['atlas','costume','facades'].includes(file)){m.bumpMap=tex;m.bumpScale=name==='stone'||name==='tower'?.11:.038}
 surf[name]=m
}
export async function materials(){
 if(surf.stone)return
 await Promise.all(['atlas','cloth','trees','sky','ridge','costume','faces','facades','brocade','regalia','visage','royal-view'].map(decode))
 for(let [name,u,v,r,c] of [['stone',0,0,2,0xf4e3d3],['tower',0,0,4,0xf8eadb],['red',0,0,2,0xffab7b],['grass',1,0,1,0xc4d6bd],['road',0,1,1,0xffeacf],['floor',1,1,1,0xdacdbf],['rock',1,1,1,0xa89b8e]])tile(name,'atlas',.5*u+.003,.5*v+.003,.494,.494,r,c)
 for(let k of ['left','right'])tile(k,'atlas',.002,.503,.494,.494,1,0xffeacf)
 for(let [k,a,b] of [['shield',0,0],['cotton',1,0],['leather',0,1],['saffron',1,1]])tile(k,'cloth',a*.5+.002,b*.5+.002,.496,.496)
 for(let [k,x,y,w,h] of [['oak',0,0,.552,.54],['mango',.563,0,.437,.557],['bush',0,.57,.475,.43],['tuft',.488,.57,.512,.43]])tile(k,'trees',x,y,w,h,1,0xffffff,true)
 for(let [file,names] of [['brocade',['ivory','ruby','teal','stole']],['costume',['royal','silk','armor','coat']],['faces',['young','veteran','guard','elder']],['facades',['house','arches','tile','cliff']]]){
 names.forEach((name,i)=>tile(name,file,.5*(i%2)+.003,.5*(i>>1)+.003,.494,.494,name==='tile'?2:1))
 }
 for(let name of ["young","veteran","guard","elder"])surf[name].userData.portrait=true
 tile('skin','faces',.044,.165,.065,.079,1,0xb69288)
 tile('locks','faces',.363,.928,.072,.062,1,0xb0a5a1)
 tile('face','royal-view',642/1080,145/1456,112/1080,134/1456);surf.face.userData.portrait=true
 tile('jama','royal-view',537/1080,825/1456,112/1080,216/1456,1,0xeee9e3);surf.jama.userData.weave=true
 tile('patka','regalia',.502,.003,.495,.49);surf.patka.side=T.DoubleSide
 tile('pagdi','regalia',.005,.502,.49,.49)
 tile('zari','royal-view',622/1080,1088/1456,128/1080,47/1456)
 tile('basalt','atlas',.003,.003,.494,.494,2,0xafaeb0)
 tile('mane','visage',.345,.79,.28,.184)
 tile('warm','visage',.126,.359,.108,.092,1,0xc8bfba)
 surf.stole.side=T.DoubleSide
 surf.silk.side=T.DoubleSide
 for(let k of ['sky','ridge']){
 art[k]=decoded.get(k)
 let c=document.createElement('canvas');c.width=2048;c.height=768
 let ctx=c.getContext('2d');ctx.drawImage(art[k],0,0,2048,768);art[k+'Pixels']=new Uint32Array(ctx.getImageData(0,0,2048,768).data.buffer)
}
}
