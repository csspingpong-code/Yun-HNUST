import {PI,TAU,sin,cos,clamp,lerp,tint,rng,abs} from './math.js';
import {solid,anchor,deck,plot} from './space.js';
import {stair,plaza,label,iron} from './craft.js';
import {M} from './geo.js';
import {roof} from './waterside.js';
import {fret,emblem} from './ornament.js';

// Compact electric mopeds parked along the wall at Gate 7 and outside East Gate.
// Head is along local +Z. Tyres, footboard, mirrors & kickstand are solid geometry.
export function scooter(b,s,x,z,yaw,paint=0x9bc7ba,box=true,level=.112){
 const [u,y,v]=b.local(x,level,z),angle=yaw+b.frame.yaw;
 s.obstacle(u,v,.63,1.825,angle,y+1.26,y-.12,'scooter');s.reserve(u,v,.855,2.024,angle,'bike');
 s.shadow(u,v,.893,2.1,.72,angle,.49);
 b.detail(()=>b.at(x,level,z,yaw,()=>{
   const black=0x242729,chrome=0x9da7a0,white=0xe1e4db;
   for(const k of [-1,1]){
    const z=k*.604;
    b.rod([-.079,.242,z],[.079,.242,z],.239,.239,black,M.TARTAN,14);
    b.rod([-.091,.242,z],[.091,.242,z],.169,.169,chrome,M.METAL,12);
    b.rod([-.103,.242,z],[.103,.242,z],.14,.14,0x484c4c,M.METAL,12);
    b.rod([-.121,.242,z],[.121,.242,z],.057,.057,chrome,M.METAL,8);
    if(k>0){
      b.ball(0,.473,z-.005,.147,.072,.247,paint,M.METAL,9,5);
      for(const d of [-1,1])b.rod([d*.118,.23,z],[d*.118,.654,.491],.025,.028,chrome,M.METAL,7);
    }
    b.rod([k*.131,.246,-.596],[k*.141,.334,-.05],.052,.052,iron,M.METAL,7);
   }
   b.ball(0,.542,-.341,.294,.22,.44,paint,M.METAL,12,7);
   b.box(0,.375,-.223,.408,.315,.427,paint,M.METAL);
   b.box(0,.225,.164,.412,.119,.634,0x3b3e3d,M.TARTAN);
   b.box(0,.243,.148,.43,.055,.693,paint,M.METAL);
   b.beam([0,.257,.342],[0,.892,.506],.424,.148,paint,M.METAL);
   b.ball(0,.658,.471,.248,.232,.126,paint,M.METAL,12,6);
   b.rod([0,.636,.5],[0,.995,.411],.071,.06,black,M.METAL,8);
   b.ball(0,.73,-.31,.299,.108,.409,black,M.TARTAN,12,6);
   b.rod([-.345,.994,.473],[.345,.994,.473],.026,.026,chrome,M.METAL,8);
   b.ball(0,1.03,.495,.239,.122,.162,paint,M.METAL,10,6);
   b.ball(0,1.031,.624,.143,.091,.06,white,M.GLASS,10,5);
   b.rod([-.15,.292,-.077],[-.31,.012,-.23],.017,.017,iron,M.METAL,6);
   for(const k of [-1,1]){
     b.rod([k*.247,1,.47],[k*.364,1,.411],.029,.03,black,M.TARTAN,7);
     b.rod([k*.204,1.03,.478],[k*.299,1.225,.54],.01,.01,iron,M.METAL,5);
     b.ball(k*.299,1.242,.54,.064,.052,.031,iron,M.METAL,8,4);
   }
   b.box(0,.59,-.768,.204,.071,.055,0xd74832,M.GLASS);
   b.box(0,.407,-.824,.215,.135,.017,0x5da997,M.METAL);
   if(box){
    b.box(0,.785,-.817,.462,.31,.319,paint,M.METAL);
    b.box(0,.944,-.817,.474,.083,.326,black,M.METAL);
    b.box(0,.878,-.984,.379,.053,.014,0x9b2523,M.GLASS);
   }
 }));
}
export function eastPavilion(b,s,a){
 const x=1155.46,z=817.51,wood=0x452c22,dark=0x2c2723,brass=0xc38c3c,base=.308;
 b.at(x,0,z,0,()=>{
   plot(b,s,0,0,12,11,'paving');
   b.floor(0,.068,1,10.77,11.7,0xb3a893,M.GRANITE);
   b.box(0,.134,0,7.33,.141,7.33,0xa6a195,M.GRANITE);
   b.box(0,.259,0,6.85,.126,6.85,0xbbb6ad,M.GRANITE);
   deck(b,s,0,0,7.34,7.34,.179);deck(b,s,0,0,6.87,6.87,.324);
   for(let j=0;j<4;j++)b.at(0,0,0,j*PI/2,()=>{
     // The heavy main posts carry smaller inner posts and a square lantern tower.
     for(const [u,y,v,r] of [[2.694,.323,2.694,.157],[1.603,.323,1.603,.136],[1.55,4.106,1.55,.114]]){
       const h=y<1?3.67:3.178;
       b.post(u,y,v,r,h,wood,M.WOOD,14);
       if(y<1){
         b.post(u,y,v,r+.094,.203,0xa7aaa6,M.GRANITE,10,r+.036);
         s.circle(...b.world(u,v),r+.052,4.461,0,'column');
       }
       b.post(u,y+h-.269,v,r+.019,.068,brass,M.METAL,12);
     }
     b.box(0,3.938,2.694,5.87,.288,.245,dark,M.WOOD);
     b.box(0,3.791,2.691,5.601,.076,.314,wood,M.WOOD);
     b.box(0,3.428,2.698,5.424,.071,.11,dark,M.WOOD);
     b.detail(()=>fret(b,2.695,3.575,2.696,13,wood));
     b.box(0,7.055,1.55,3.36,.277,.193,dark,M.WOOD);
     for(const k of [-1,1]){
       b.box(k*2.681,4.091,2.71,.79,.165,.543,wood,M.WOOD);
       b.box(k*2.681,4.2,2.71,.53,.148,.769,wood,M.WOOD);
       b.beam([k*2.682,3.17,2.695],[k*2.036,3.856,2.695],.1,.095,wood,M.WOOD);
     }
     for(const y of [4.811,5.03,5.574,5.976,6.67,6.929])b.box(0,y,1.55,3.147,.084,.138,dark,M.WOOD);
     for(let k=-8;k<=8;k++)b.box(k*.181,5.943,1.547,k%3===0?.065:.031,2.108,.052,dark,M.WOOD);
     b.detail(()=>{for(let k=0;k<14;k++)b.box(0,5.006+k*.138,1.549,3.03,.035,.055,dark,M.WOOD)});
   });
   roof(b,0,4.089,0,5.385,1.246,4,false,0,true);
   roof(b,0,7.169,0,4.097,1.626,4,false,0,true);
   b.post(0,3.94,0,.25,.161,0xffcc79,M.LAMP,10);
   s.light(x,3.85,z,.87,0xffcf81,8.05);
   s.shadow(x,z,7.76,7.76,.7,0,1.65);s.features.push({type:'pavilion',name:'东门外亭',x,z,w:7,d:7});
   anchor(b,s,'story',0,1.833,1.229,'听檐下的雨声',{title:'门外小亭',text:'从双层飞檐下往西看，草坪上的五个字母后面就是月湖。雨大时，路过的人会在这里等一会儿。',range:2.55,omni:true});
 });
 for(let k=0;k<3;k++){
   const x=1159.93+.44*k,z=822.3+k*.71;
   b.post(x,.08,z,.101,.806,0x394241,M.METAL);
   b.post(x,.568,z,.104,.114,0xf59e31,M.WALL);
   s.circle(x,z,.117,1.05);
 }
 // Parallel fence rods leave the entrance beside the kiosk open.
 b.at(1152.66,0,812.74,0,()=>{
  for(let i=0;i<=33;i++){
    b.box(i*.244,.973,0,.034,1.847,.033,0x252e30,M.METAL);
    if(i%11===0)b.box(i*.244,1.034,0,.091,2.073,.092,0x333b3b,M.METAL);
  }
  for(const y of [.224,1.677,1.91])b.box(4.025,y,0,8.075,.047,.048,iron,M.METAL);
  s.wall(b.world(0,0),b.world(8.05,0),.089,2.01,-.1,'rail');
 });
 scooter(b,s,1150.84,817.75,1.933,0xa4252f,false,.078);
}
export function seventhGate(b,s,a){
 const x=291.31,z=318.06;
 b.at(x,0,z,0,()=>{
  const white=0xede9de;
  plaza(b,s,2.38,3.45,23.37,8.46,0x8d8a85,M.ROAD,.066,false);
  solid(b,s,0,1.887,-.334,12.01,3.86,.543,white,M.WALL,'gate');
  solid(b,s,0,3.91,0,12.422,.347,1.06,white,M.WALL,'gate');
  for(const side of [-1,1]){
    solid(b,s,side*5.941,1.96,0,.543,3.926,1.02,white,M.WALL,'gate');
    solid(b,s,side*(side<0?10.5:13.85),1.51,-.19,side<0?8.69:7.3,3.147,.319,0xd5d7cf,M.WALL,'gate');
  }
  solid(b,s,0,.211,.104,11.778,.416,.768,0x555553,M.GRANITE,'gate');
  b.face(0,2.03,.029,11.688,3.417,0x483c35,M.WOOD);
  for(let j=-31;j<=31;j++){
   b.box(j*.18,2.056,.16,.124,3.352,.207,j%2?0x84442d:0x8e5034,M.WOOD);
  }
  b.sign(-3.25,2.17,.303,1.34,1.34,emblem(a),0xffffff,M.SCREEN);
  label(b,a,'湖南科技大学',.535,2.173,.331,5.94,.99,{color:0xf6eecc,face:'STXingkai,KaiTi,serif',bright:true,pixels:102});
  label(b,a,'Hunan University of Science and Technology',.63,1.525,.332,5.748,.19,{color:0xf8ebc7,face:'Georgia',pixels:28});
  for(let k=0;k<3;k++){
    const xx=6.67+k*1.594;
    b.post(xx,.067,0,.096,.853,0x797b77,M.METAL,9);
    b.post(xx,.724,0,.098,.116,0xeee5bd,M.METAL,9);
    s.circle(...b.world(xx,0),.112,1);
  }
  s.obstacle(x,z+.146,11.51,.391,0,3.906,0,'gate');
  for(const k of [-1,1]){
    b.post(k*5.357,.324,.413,.073,.151,0xded8ce,M.LAMP,9);
    s.light(x+k*5.36,1.135,z+1.012,.612,0xffe1ae,5.54);
  }
  s.features.push({type:'gate',name:'七区北部小门',x,z,w:12,d:1});
 });
 const colors=[0x619ba4,0xf2e1bb,0x3a3f42,0x86b9a4,0xb74236];
 for(let i=0;i<6;i++)scooter(b,s,284.34+i*.83,321.6+i*.21,-2.96+i*.053,colors[i%5],i!==3,.093);
 for(let i=0;i<3;i++)scooter(b,s,303+i*.931,320.4,.31+.13*i,colors[i+1],true,.09);
}

