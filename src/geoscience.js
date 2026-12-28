import {M} from './geo.js';
import {PI,tint} from './math.js';
import {solid,anchor} from './space.js';
import {stair,planter,label} from './craft.js';
import {shell,glass,markBuilding,platform,parkRow,doubleDoors,white,silver,ink} from './architecture.js';
import {addTree} from './flora.js';

const stone=0xaba99f,blue=0x163563,metal=0xd4d3cb;
const title='地球科学与空间信息工程学院';

// An uneven outline and bevelled shoulder around a flat inscribed face.
function rock(b,s,a){
 const p=[[-1.098,.023],[-.935,1.16],[-.742,1.776],[-.322,2.149],[-.14,2.358],[.466,2.394],[.785,2.093],[.856,1.42],[1.032,.461],[.963,.008]];
 const ring=(u,w,h)=>p.map(([x,y],i)=>[x*w,1.14+(y-1.14)*h,u+(i%3-1)*.048]);
 const face=ring(.401,.855,.889),rim=ring(.083,1,1.035),back=ring(-.456,.9,.947);
 for(let i=0;i<p.length;i++){
  const j=(i+1)%p.length;
  const tri=(q,col)=>b.tri(...q,col,M.GRANITE,q.flatMap(([x,y,z])=>[x+z,y-z]));
  tri([face[j],face[i],[0,1.186,.439]],0x797a71);
  tri([back[i],back[j],[0,1.15,-.5]],0x66655f);
  for(const [f,r] of [[face,rim],[rim,back]]){
    tri([f[i],f[j],r[j]],0x777870);
    tri([r[j],r[i],f[i]],0x74756d);
  }
 }
 b.sign(-.016,1.239,.46,.359,1.591,a.vertical('風采飛揚'),0x9d2c23);
 const [x,z]=b.world(0,0);
 s.shadow(x,z,2.37,1.34,.787,b.frame.yaw,.48,true);
 s.obstacle(x,z,1.969,.946,b.frame.yaw,b.frame.y+2.38,b.frame.y-.08,'rock');
 anchor(b,s,'story',0,1.2,.57,'看石上的题字',{title:'風采飛揚',text:'四个红字从上往下读作「风采飞扬」。站在石旁，透过树荫往东看，铁栏杆下方就是露天泳池。'});
}
function screenWall(b,s){
 const c=0xdcdcd2;
 b.box(-12.87,3.258,-1.08,12.91,.488,.76,stone,M.GRANITE);
 solid(b,s,-12.87,.338,-1.08,12.91,.73,.54,stone,M.GRANITE,'wall');
 for(let i=0;i<5;i++)b.box(-19.187+3.151*i,1.859,-1.08,.303,2.493,.467,c,M.WALL);
 for(let j=0;j<3;j++){
  b.box(-12.87,.974+j*.755,-1.074,12.76,.157,.148,c,M.WALL);
  for(let i=0;i<48;i++){
   const y=1.185+j*.771+(i%2)*.185;
   b.box(-19.11+.263*i,y,-.937,.111,.571,.18,c,M.WALL);
  }
 }
 s.wall(b.world(-19.3,-1.08),b.world(-6.44,-1.08),.426,b.frame.y+3.46,b.frame.y,'wall');
 planter(b,s,-11.824,0,-.317,8.191,1.04,.329,0x405e39);
}
// The glass vestibule is set forward of the upper window wall. Its doors
// turn around the corner, on the south side under the white return canopy.
function vestibule(b,s,a){
 const frame=0xd1cfc4;
 platform(b,s,-.96,1.785,11.148,4.41,.384,0x827e76);
 stair(b,s,-.96,3.99,11.147,.737,.384,2,0x9e9b96);
 b.at(-6.534,0,2.058,-PI/2,()=>stair(b,s,0,0,3.856,.746,.384,2,0x9e9b96));
 solid(b,s,-.93,2.091,1.044,7.267,3.422,2.412,frame,M.GRANITE,'doorway');
 glass(b,-1.554,2.184,2.277,3.449,2.291,4,0x425454,silver,1,[.655,3.178]);
 glass(b,1.602,2.134,2.274,1.771,3.024,2,0x3d5150,silver,1,[.238,3.178]);
 b.at(-4.589,.384,1.123,-PI/2,()=>{
   doubleDoors(b,s,0,0,0,2.014,2.584,false,frame);
   glass(b,0,2.956,.039,1.978,.58,3);
 });
 for(const [i,name] of ['生态修复与双碳技术联合研究中心','多源遥感与地质灾害监测预警人工智能技术联合研究中心','山地灾害预警预报创新中心'].entries()){
   const x=[-4.222,-3.76,.437][i];
   b.box(x,2.041,2.327,.319,2.451,.084,0xd0bc8f,M.METAL);
   b.sign(x,1.968,2.379,.233,2.16,a.vertical(name),0x25292a);
   b.face(x,3.114,2.383,.163,.146,blue,M.METAL);
 }
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   b.box(-6.165+.583*i,2.761-j*.517,.067,.505,.343,.071,j===1?0x6790a9:0xc9b99d,M.METAL);
   b.detail(()=>b.face(-6.165+.583*i,2.747-j*.517,.108,.331,.039,ink,M.FLAT));
 }
 for(const x of [1.638,5.927])solid(b,s,x,1.985,3.195,.457,4.046,.532,0x8d8f8a,M.GRANITE,'column');
 solid(b,s,3.775,.404,3.187,4.226,.507,.527,stone,M.GRANITE,'wall');
 for(let i=0;i<11;i++)b.box(1.967+i*.361,2.157,3.192,.083,3.067,.319,white,M.WALL);
 for(let i=0;i<3;i++)b.box(3.777,1.36+i*.747,3.143,3.794,.088,.067,white,M.WALL);
 b.box(0,4.062,3.431,12.643,.823,1.781,white,M.WALL);
 b.box(-.879,4.062,1.231,10.885,.823,2.626,white,M.WALL);
 b.box(-6.623,3.462,.292,.66,.444,4.635,white,M.WALL);
 for(let i=0;i<10;i++)b.box(-5.909+i*1.299,4.062,4.331,.012,.81,.019,0x858681,M.METAL);
 for(const q of [-1,1]){
   b.box(q*3.583,3.64,2.671,.914,.033,.297,0xfff3dc,M.LAMP);
   s.light(...b.local(q*3.583,3.408,2.672),.926,0xffecce,5.46);
 }
 label(b,a,title,.024,4.032,4.349,9.854,.667,{pixels:64,color:0x181d26});
 label(b,a,title,0,4.063,4.394,9.854,.667,{pixels:64,color:blue});
}
export function geoscience(b,s,a){
 const x=920.6,z=1138.1,rise=1.143;
 b.at(x,0,z,PI/2,()=>{
   platform(b,s,-1.8,-7.55,35.58,39.28,rise,0xada79d,0,M.TILE);
   stair(b,s,0,12.09,17.71,2.78,rise-.058,7,0x898882,false,.058);
   for(const side of [-1,1]){
     const w=side<0?10.739:7.143,u=side*(8.854+w*.5);
     solid(b,s,u,.589,13.474,w,1.297,2.771,0x969189,M.GRANITE,'wall');
     planter(b,s,u,1.217,13.42,w-.222,2.49,.166,0x506831);
     for(const t of [.166,.798])addTree(s,...b.world(side*(8.86+w*t),13.451),0,1.172,side*t*2,0xffffff,1);
   }
   for(const u of [-19.536,15.927])s.wall(b.world(u,-27.1),b.world(u,12.13),.082,rise-.069,0,'wall');
   s.wall(b.world(-19.53,-27.154),b.world(15.927,-27.154),.077,rise-.065,0,'wall');
 });
 b.at(x,rise,z,PI/2,()=>{
   markBuilding(b,s,title,-1.219,-12.475,31.11,22.42,18.977);
   shell(b,s,-1.351,-17.766,31.369,11.681,18.499,0xc2c3bb,M.CONCRETE);
   shell(b,s,3.523,-5.894,20.041,11.925,17.564,stone,M.CONCRETE);
   for(const side of [-1,1]){
     b.at(0,0,0,side===-1?0:PI,()=>{
       for(let i=0;i<5;i++){
        const y=2.173+i*3.478;
        glass(b,-1.351*side,y,side===1?23.638:-11.875,30.333,2.268,28,0x3b505a);
       }
     });
     b.at(3.523+10.046*side,0,-5.894,side*PI/2,()=>{
       for(let i=0;i<5;i++)glass(b,0,1.981+i*3.408,.028,9.916,2.116,8,0x384b55);
     });
   }
   // A recessed blue-glass corner framed by plain concrete blades.
   glass(b,-2.878,10.551,.095,6.067,12.569,6,0x38536b,metal,8);
   for(let j=0;j<4;j++)b.box(-2.939,4.292+j*3.136,.169,6.181,.191,.169,white,M.METAL);
   solid(b,s,3.514,8.973,.298,6.543,17.964,.625,tint(stone,1.035),M.CONCRETE,'wall');
   b.box(7.131,9.032,.221,.642,18.065,1.075,white,M.GRANITE);
   glass(b,10.379,8.81,.121,5.17,16.344,4,0x3a505c,silver,10);
   for(let j=0;j<8;j++)b.face(3.528,1.537+j*2.188,.623,6.509,.023,0x76776e,M.WALL);
   b.box(-6.148,7.562,.163,.633,15.115,.38,stone,M.GRANITE);
   b.sign(-6.142,9.251,.366,.434,2.834,a.vertical('地学楼'),blue);
   b.box(-2.923,17.622,.218,7.087,.421,1.172,white,M.GRANITE);
   screenWall(b,s);vestibule(b,s,a);
   parkRow(b,s,-12.822,.015,3.124,10,PI,.985);
   b.at(-7.672,0,11.003,-.12,()=>rock(b,s,a));
 });
}
