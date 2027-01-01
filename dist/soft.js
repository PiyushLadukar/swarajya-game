import {art} from './surface.js'
// Triangle rasterizer for WebGL-disabled devices. Perspective correct UVs and a per-pixel depth buffer.
import * as T from './three.js'
export function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false})
 let W,H,F,img,buf,depth,fx,fy,ambient,sun,sky
 const mat=new T.Matrix4(),mvp=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere(),light=new T.Vector3(),col=new T.Color()
 const rgb=(r,g,b)=>255<<24|min(255,b)<<16|min(255,g)<<8|min(255,r),{min,max,floor,ceil,abs,sqrt}=Math
 let X=[],Y=[],Z=[],U=[],V=[],R=0,G=0,B=0,tx=null,scale=1,fr,fg,fb
 let levels,shadow,redLight,greenLight,blueLight,redAir,greenAir,blueAir
 function tri(ax,ay,az,au,av,bx,by,bz,bu,bv,cx,cy,cz,cu,cv){
 let a=1/az,b=1/bz,c=1/cz
 ax=fx+ax*F*a;ay=fy-ay*F*a;bx=fx+bx*F*b;by=fy-by*F*b;cx=fx+cx*F*c;cy=fy-cy*F*c
 if(min(ax,bx,cx)>=W||max(ax,bx,cx)<0||min(ay,by,cy)>=H||max(ay,by,cy)<0)return
 if(ay>by){let t=ax;ax=bx;bx=t;t=ay;ay=by;by=t;t=a;a=b;b=t;t=au;au=bu;bu=t;t=av;av=bv;bv=t}
 if(by>cy){let t=bx;bx=cx;cx=t;t=by;by=cy;cy=t;t=b;b=c;c=t;t=bu;bu=cu;cu=t;t=bv;bv=cv;cv=t}
 if(ay>by){let t=ax;ax=bx;bx=t;t=ay;ay=by;by=t;t=a;a=b;b=t;t=au;au=bu;bu=t;t=av;av=bv;bv=t}
 let h=cy-ay,k=by-ay,ab=bx-ax,ac=cx-ax,det=ab*h-ac*k
 if(abs(det)<.23)return
 let dz=((b-a)*h-(c-a)*k)/det,dy=((c-a)*ab-(b-a)*ac)/det,du,dv,eu,ev
 if(levels){let ox=floor(au),oy=floor(av);au-=ox;bu-=ox;cu-=ox;av-=oy;bv-=oy;cv-=oy}
 if(tx){au*=a;av*=a;bu*=b;bv*=b;cu*=c;cv*=c;du=((bu-au)*h-(cu-au)*k)/det;dv=((bv-av)*h-(cv-av)*k)/det;eu=((cu-au)*ab-(bu-au)*ac)/det;ev=((cv-av)*ab-(bv-av)*ac)/det}
 let color=rgb(R,G,B)
 let mip=levels?min(4,max(0,floor(Math.log2((abs(du)+abs(dv)+abs(eu)+abs(ev))*300/(a+b+c))))):0
 let size=512>>mip,mask=size-1,map=levels?.[mip]
 for(let y=max(0,ceil(ay));y<min(cy,H);y++){
 let l=ax+ac*(y-ay)/h,r=y<by?ax+ab*(y-ay)/k:bx+(cx-bx)*(y-by)/(cy-by)
 let x=max(0,ceil(min(l,r))),end=min(W,ceil(max(l,r))),i=y*W+x,z=a+dz*(x-ax)+dy*(y-ay),u=au+du*(x-ax)+eu*(y-ay),v=av+dv*(x-ax)+ev*(y-ay)
 for(;x<end;x++,i++,z+=dz){
 if(z>depth[i]){
 if(levels){
 let inv=size/z,px=map[(floor(v*inv)&mask)*size+(floor(u*inv)&mask)]
 if((px>>>24)>108){
 depth[i]=z
 buf[i]=rgb((px&255)*redLight+redAir,((px>>8)&255)*greenLight+greenAir,((px>>16)&255)*blueLight+blueAir)
 }
 }else if(shadow){
 const old=buf[i],xx=u/z-.5,yy=v/z+.5,strength=.52*max(0,1-4*(xx*xx+yy*yy))
 buf[i]=rgb((old&255)*(1-strength),((old>>8)&255)*(1-strength),((old>>16)&255)*(1-strength))
 }else if(tx){depth[i]=z;{let t=tx[(floor(v/z)&255)*256+(floor(u/z)&255)]/170;buf[i]=rgb(R*t,G*t,B*t)}
 }else {buf[i]=color;depth[i]=z}
 }
 if(tx){u+=du;v+=dv}
 }
 }
 }
 function clip(i,j,k){
 let a=[],b=[i,j,k],prev=k
 for(let n of b){if((Z[n]<.1)!==(Z[prev]<.1)){let t=(.1-Z[prev])/(Z[n]-Z[prev]),v=f=>f[prev]+t*(f[n]-f[prev]);a.push([v(X),v(Y),.1,v(U),v(V)])}
 if(Z[n]>=.1)a.push([X[n],Y[n],Z[n],U[n],V[n]]);prev=n}
 for(let x=2;x<a.length;x++)tri(...a[0],...a[x-1],...a[x])
 }
 function draw(obj){
 if(!obj.isMesh)return
 const g=obj.geometry,m=obj.material
 if(!g.boundingSphere)g.computeBoundingSphere()
 sphere.copy(g.boundingSphere).applyMatrix4(obj.matrixWorld)
 if(!frustum.intersectsSphere(sphere))return
 mat.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld)
 let e=mat.elements,p=g.attributes.position.array,uv=g.attributes.uv?.array,index=g.index?.array
 levels=m.map?.userData?.levels;shadow=m.userData.shadow;tx=levels||shadow||m.map?.userData?.grey;scale=(levels||shadow?1:256)*(m.map?.repeat.x||1)
 for(let n=0,l=0;n<p.length;n+=3,l++){
 let x=p[n],y=p[n+1],z=p[n+2]
 X[l]=x*e[0]+y*e[4]+z*e[8]+e[12];Y[l]=x*e[1]+y*e[5]+z*e[9]+e[13];Z[l]=-(x*e[2]+y*e[6]+z*e[10]+e[14])
 U[l]=tx?uv[l*2]*scale:0;V[l]=tx?-uv[l*2+1]*scale:0
 }
 col.copy(m.color).convertLinearToSRGB()
 let r=col.r*255,green=col.g*255,b=col.b*255
 for(let n=0,total=index?index.length:p.length/3;n<total;n+=3){
 let i=index?index[n]:n,j=index?index[n+1]:n+1,k=index?index[n+2]:n+2
 let a=Z[i],d=Z[j],c=Z[k];if(max(a,d,c)<.1)continue
 let x=X[j]-X[i],y=Y[j]-Y[i],z=a-d,u=X[k]-X[i],v=Y[k]-Y[i],w=a-c,nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
 let side=nx*X[i]+ny*Y[i]-nz*a
 if(side>=0&&m.side!==2)continue
 let f=clampFog((a+d+c)/3),lit=m.isMeshBasicMaterial?1:ambient+sun*max(0,(nx*light.x+ny*light.y+nz*light.z)*(side>0?-1:1)/(sqrt(nx*nx+ny*ny+nz*nz)||1))
 if(g.attributes.color){let colors=g.attributes.color.array;lit*=Math.sqrt((colors[i*3]+colors[j*3]+colors[k*3])/3)}
 if(levels){
 if(m.userData.leaf)lit=ambient+.3*sun
 if(m.userData.weave)lit=.46*lit+.54*(ambient+.3*sun)
 if(m.userData.portrait)lit=.14*lit+.86*(ambient+.43*sun)
 let q=lit*(1-f)/255
 redLight=r*q*1.09;greenLight=green*q*.99;blueLight=b*q*.88
 redAir=fr*f;greenAir=fg*f;blueAir=fb*f
 }
 R=r*lit*(1-f)+fr*f;G=green*lit*(1-f)+fg*f;B=b*lit*(1-f)+fb*f
 if(min(a,d,c)<.1)clip(i,j,k)
 else tri(X[i],Y[i],a,U[i],V[i],X[j],Y[j],d,U[j],V[j],X[k],Y[k],c,U[k],V[k])
 }
 }
 let camera,fog=0
 function clampFog(t){return min(.98,max(0,(t-6)*fog))}
 return {resize(w,h){W=canvas.width=w;H=canvas.height=h;img=ctx.createImageData(w,h);buf=new Uint32Array(img.data.buffer);depth=new Float32Array(w*h);fx=w/2;fy=h/2},
 render(scene,cam,dir,day,skyTop,haze){
 camera=cam;camera.updateMatrixWorld();scene.updateMatrixWorld()
 F=fy*camera.projectionMatrix.elements[5];mvp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(mvp)
 light.copy(dir).transformDirection(cam.matrixWorldInverse);ambient=.37+.39*day;sun=.13+.52*day;fog=1/(scene.fog.far-6)
 col.copy(haze).convertLinearToSRGB();fr=col.r*255;fg=col.g*255;fb=col.b*255
 col.copy(skyTop).convertLinearToSRGB()
 let hy=fy+cam.matrixWorld.elements[6]*F
 let north=Math.atan2(-cam.matrixWorld.elements[8],cam.matrixWorld.elements[10])
 let pan=art.panorama,lightness=.38+.62*day
 if(pan){
 let xx=new Int32Array(W)
 for(let x=0;x<W;x++)xx[x]=floor((.5+(north+Math.atan2(x-fx,F))/Math.PI)*2048)&4095
 for(let y=0;y<H;y++){
 if(y>hy+.32*H){buf.fill(rgb(fr,fg,fb),y*W,(y+1)*W);continue}
 let offset=min(767,max(0,floor(525+Math.atan2(y-hy,F)*640)))*2048
 for(let x=0;x<W;x++){
 let j=xx[x],px=pan[offset+(j>2047?4095-j:j)]
 buf[y*W+x]=rgb((px&255)*lightness,((px>>8)&255)*lightness,((px>>16)&255)*(.3+.7*lightness))
 }
 }
 }else
 for(let y=0;y<H;y++){let t=max(0,min(1,(hy-y)/(.65*H)));buf.fill(rgb(col.r*255*t+fr*(1-t),col.g*255*t+fg*(1-t),col.b*255*t+fb*(1-t)),y*W,(y+1)*W)}
 depth.fill(0)
 let objects=[],shadows=[]
 scene.traverseVisible(o=>{
 if(!o.isMesh)return
 if(o.material.userData.shadow)shadows.push(o)
 else{
 if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
 sphere.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld)
 if(!frustum.intersectsSphere(sphere))return
 o._sort=sphere.center.distanceTo(camera.position)
 objects.push(o)
 }
 })
 objects.sort((a,b)=>a._sort-b._sort)
 for(let o of objects)draw(o)
 for(let o of shadows)draw(o)
 ctx.putImageData(img,0,0)
 }}
}
