import {PI,TAU,sin,cos,atan2,hypot,abs,dist,min,max,ceil,floor,lerp,tint,blend,rng} from './math.js';
import {M,UP} from './geo.js';
import {solid,deck,plot,anchor} from './space.js';

export const stone=0xc9c2af, edge=0xe0d9c5, red=0x9f3721, beam=0x713425, brass=0xc7994e, iron=0x374043;
export function stair(b,s,x,z,w,run,h,steps,col=stone,rails=false,low=0){
 // At +Z is the bottom of the stairs. A smooth collision incline prevents camera jitter.
 const rise=h/steps,tread=run/steps,base=b.frame.y;
 for(let i=0;i<steps;i++) {
  const y=h-rise*i;
  b.box(x,low+y/2-.04,z+tread*(i+.5),w,y+.08,tread+.004,tint(col,1-i%3*.023),M.GRANITE,.75);
  b.detail(()=>b.box(x,low+y-.018,z+tread*(i+1),w+.014,.041,.055,tint(col,1.15),M.GRANITE));
 }
 deck(b,s,x,z+run/2,w,run+.06,v=>low+base+max(.015,min(h,(.5-v/run)*h+.072)));
 plot(b,s,x,z+run*.5,w+.3,run+.35);
 if(rails)for(const j of [-1,1]){
   const a=[x+(w/2-.18)*j,low+h+.16,z],d=[a[0],low+.155,z+run+.13];
   b.beam(a,d,.35,.38,tint(col,1.13),M.GRANITE);
   if(h>1.21){
    b.rod([a[0],a[1]+.78,a[2]],[d[0],d[1]+.78,d[2]],.048,.048,0xb4ac98,M.METAL,9);
    for(let i=0;i<=4;i++){
     const t=i/4;b.post(a[0],lerp(a[1],d[1],t),lerp(a[2],d[2],t),.043,.78,0xc7bdac,M.METAL,7);
    }
   }
 }
}
export function plaza(b,s,x,z,w,d,c=0xcec5b1,m=M.TILE,y=.086,band=true) {
 if(!band||min(w,d)<=1.32)b.floor(x,y,z,w,d,c,m);
 else{
   // A flush inset shares edges with the paving. Nothing is drawn under
   // the granite, even when the camera looks across it at a shallow angle.
   const rim=inset=>{
     const u=w/2-inset,v=d/2-inset;
     return [[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v]];
   };
   const face=(p,color,mat)=>b.quad(...p,color,mat,p.flatMap(([u,,v])=>[u-x+w/2,z+d/2-v]),UP);
   const outside=rim(0),border=rim(.3),inside=rim(.66);
   face(inside,c,m);
   for(let i=0;i<4;i++){
     const j=(i+1)%4;
     face([outside[i],outside[j],border[j],border[i]],c,m);
     face([border[i],border[j],inside[j],inside[i]],tint(c,.68),M.GRANITE);
   }
 }
 plot(b,s,x,z,w,d);
 deck(b,s,x,z,w,d,y);
}
export function label(b,atlas,name,x,y,z,w,h,options={}){
 const {color=0xfff5cc,board=0,bright=false,face='KaiTi,STKaiti,serif',pixels=88}=options;
 if(board)b.box(x,y,z,w+.5,h+.28,.105,board,M.WOOD);
 const uv=atlas.text(name,{h:pixels,font:face});
 b.sign(x,y,z+(board?.061:0),w,h,uv,color,bright?M.SCREEN:M.PRINT);
}
export function hip(b,x,y,z,w,d,h,color=0x496778,trim=0xc8c9bc){
 const eave=.23,mid=max(0,(w-d)*.5);
 const p=[[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2]];
 const ridge=[[-mid,y+h,0],[mid,y+h,0]];
 b.at(x,0,z,0,()=>{
  b.box(0,y-.133,0,w+.04,.29,d+.04,trim,M.WALL);
  b.box(0,y+.013,0,w+.1,.12,d+.1,tint(color,.76),M.METAL);
  for(let i=0;i<4;i++){
   let a=p[i],q=p[(i+1)%4],r=ridge[(i===0||i===1)?1:0],l=ridge[(i===1||i===2)?1:0];
   let delta=hypot(d*.5,h);
   if(i%2||mid===0)b.tri(a,q,r,color,M.ROOF,[0,0,d,0,d*.5,delta]);
   else b.quad(a,q,r,l,color,M.ROOF,[0,0,w,0,w*.5+mid,delta,w*.5-mid,delta]);
   b.beam(a,l,.155,.17,tint(color,1.17),M.ROOF);
  }
  if(mid>.05)b.box(0,y+h,0,mid*2,.17,.17,color,M.ROOF);
 });
}
export function wallRail(b,s,a,d,y,kind='red',step=2.12,collide=true) {
 const dx=d[0]-a[0],dz=d[1]-a[1],length=hypot(dx,dz),n=ceil(length/step),l=length/n;
 const stonework=kind==='stone',metal=kind==='metal';
 const width=stonework?.26:metal?.084:.162;
 const color=stonework?0xd4cdb7:metal?0x465159:0x9d3a23;
 const top=stonework?0xded8c4:metal?0x8b948d:0x6f2d1e;
 const p=b.world(...a),q=b.world(...d);
 if(collide)s.wall(p,q,width,y+b.frame.y+1.05,y+b.frame.y-.44);
 b.at(a[0],y,a[1],atan2(dx,dz),()=>{
  b.box(0,.96,length/2,width, .118,length+.11,top,stonework?M.GRANITE:M.WOOD);
  b.box(0,.226,length/2,width*.84, .115,length,color,stonework?M.GRANITE:M.WOOD);
  for(let i=0;i<=n;i++){
    b.box(0,.55,i*l,width,1.15,width,color,stonework?M.GRANITE:M.WOOD,.72);
    b.box(0,1.114,i*l,width*1.28,.086,width*1.28,top,stonework?M.GRANITE:M.WOOD);
    if(stonework)b.ball(0,1.25,i*l,.135,.17,.135,top,M.GRANITE,7,4);
    if(i===n)break;
    if(stonework) {
     b.box(0,.565,(i+.5)*l,.115,.52,l-.14,color,M.GRANITE);
     b.detail(()=>{
      b.box(0,.567,(i+.5)*l,.126,.36,l-.38,tint(color,.89),M.GRANITE);
      b.box(0,.565,(i+.5)*l,.134,.27,l-.51,tint(color,1.025),M.GRANITE);
     });
    }else{
     b.detail(()=>{
      for(let k=1;k<=8;k++)b.box(0,.568,(i+k/9)*l,.05,.72,.053,color,M.WOOD);
      if(!metal)b.box(0,.767,(i+.5)*l,.071,.065,l,color,M.WOOD);
     });
    }
  }
 });
}
export function lamp(b,s,x,y,z,style=0) {
 const c=style===0?iron:brass;
 const h=style===0?3.58:2.44;
 const [p,q]=b.world(x,z);
 b.post(x,y,z,.163,.37,c,M.METAL,8,.134,.68);
 b.post(x,y+.33,z,.094,h-.41,c,M.METAL,8,.058);
 b.post(x,y+h-.22,z,.154,.17,c,M.METAL,9,.184);
 b.ball(x,y+h,z,.231,.278,.231,0xffe4ad,M.LAMP,10,6);
 b.post(x,y+h+.177,z,.274,.136,c,M.METAL,9,.066);
 b.post(x,y+h+.293,z,.046,.12,brass,M.METAL,7,.013);
 s.circle(p,q,.16,y+b.frame.y+h,y+b.frame.y-.16);
 s.light(p,b.frame.y+y+h,q,.84,0xffdc99,8.1);
}
export function planter(b,s,x,y,z,w,d,h,col=0x667e35){
 b.box(x,y+.18,z,w,.37,d,0x9f9383,M.GRANITE,.68);
 b.box(x,y+.355,z,w+.15,.09,d+.15,0xc9bba4,M.GRANITE);
 b.box(x,y+.403,z,w-.28,.047,d-.26,0x644d33,M.EARTH);
 const [u,v]=b.world(x,z);
 s.reserve(u,v,w,d,b.frame.yaw,'flowerbed');
 s.obstacle(u,v,w,d,b.frame.yaw,b.frame.y+y+h+.2,b.frame.y+y,'hedge');
 s.shadow(u,v,w+.3,d+.28,.43,b.frame.yaw,.81);
 const n=max(2,ceil(w/1.05)),m=max(1,ceil(d/1.24));
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const [a,c]=b.world(x-w*.5+w*(i+.5)/n,z-d*.5+d*(j+.5)/m);
  s.bushes.push({x:a,z:c,y:b.frame.y+y+.39,h,c:col,r:max(w/n,d/m)*.72});
 }
}
export function mottoLamp(b,s,a,x,z,yaw=0){
 const steel=0xa8aaab;
 b.at(x,0,z,yaw,()=>{
  b.box(0,.232,0,.452,.149,.476,0x706656,M.GRANITE);
  b.post(0,.231,0,.123,1.126,0x1b6499,M.METAL,10,.093);
  b.post(0,1.321,0,.094,5.783,0xdbdad5,M.WALL,10,.062);
  b.rod([0,6.91,0],[-1.634,7.315,0],.06,.051,steel,M.METAL);
  b.ball(-1.891,7.26,0,.427,.113,.181,0xffe2ab,M.LAMP,10,5);
  for(const y of [2.831,4.717])b.box(-.434,y,0,.968,.035,.036,steel,M.METAL);
  b.box(-.492,3.778,0,.731,1.874,.022,0x93c4cd,M.WALL);
  b.box(-.495,3.04,0,.737,.384,.024,0x226392,M.WALL);
  for(const q of [0,PI])b.at(-.492,0,0,q,()=>{
   b.sign(-.134,3.971,.023,.255,1.247,a.vertical('唯实惟新'),0x173976);
   b.sign(.134,3.95,.024,.255,1.247,a.vertical('至诚致志'),0x173976);
  });
  s.circle(x,z,.179,7.15);
  s.light(...b.local(-1.89,7.238,0),.938,0xffe3ab,10.62);
 });
}
