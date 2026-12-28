import {M} from './geo.js';
import {PI,sin,cos,min,max,tint} from './math.js';
import {solid} from './space.js';
import {stair,plaza,label} from './craft.js';
import {doubleDoors,glass,markBuilding,platform,railing,shell,white,silver,ink} from './architecture.js';
import {sedan} from './parking.js';
import {addTree} from './flora.js';

// Stop at the yellow perimeter, so the cross-hatching never spills into
// either the raised footway or the staggered side walls.
function keepClear(b,x,y,z,w,d){
 const paint=0xf3c56e;
 for(const side of [-1,1]){
   b.floor(x+side*w/2,y,z,.093,d,paint,M.LINE);
   b.floor(x,y,z+side*d/2,w,.093,paint,M.LINE);
   for(let i=-w/2-d/2+1;i<w/2+d/2;i+=1.59){
     const u=max(-w/2,i-d/2),v=min(w/2,i+d/2);
     if(v-u<.2)continue;
     b.strip([[x+u,z+(i-u)*side],[x+v,z+(i-v)*side]],.116,y+.002,paint,M.LINE);
   }
 }
}
function serviceDoor(b,s,a,name,civil){
 const base=civil?0:.098,w=civil?15.7:14.69,h=civil?10.29:10.88;
 const frame=0x8e5946,paint=0x31605a,shutter=0x5b5346;
 const doorW=civil?4.696:4.36,doorH=civil?4.95:5.625;
 const col=civil?0xb5b0a2:0xd6d6d1;
 shell(b,s,0,-14.91,w,29.82,h,col);
 markBuilding(b,s,name,0,-14.91,w,29.82,h);
 b.box(0,.337,.041,w,.711,.104,tint(col,.73),M.GRANITE);
 for(const k of [-1,1]){
   const x=k*(w*.5-.164);
   b.box(x,h/2,.076,.268,h,.222,white,M.WALL);
   b.at(0,0,-14.91,k*PI/2,()=>{
    for(let j=-2;j<=2;j++){
      glass(b,j*5.48,h-1.91,w/2+.031,4.06,2.268,5,0x384953,ink);
      b.box(2.72+j*5.48,4.498,w/2+.013,.254,8.978,.218,tint(col,.99),M.WALL);
    }
   });
   if(civil){
    b.box(k*6.413,h-.936,.126,2.34,.135,.16,white,M.GRANITE);
    b.beam([k*5.351,h-1.047,.126],[k*7.451,h-.111,.126],.16,.164,white,M.GRANITE);
   }else{
    glass(b,k*4.93,3.826,.084,3.32,3.91,4,0x425768,ink,2);
    glass(b,k*4.93,8.054,.072,3.644,2.64,3,0x355068,ink);
    b.detail(()=>{
     for(let i=-10;i<=10;i++)b.box(k*4.93+i*.156,3.827,.181,.033,3.892,.042,ink,M.METAL);
     for(let i=-1;i<=1;i++)b.box(k*4.93,3.826+i*1.133,.184,3.348,.045,.049,ink,M.METAL);
    });
   }
 }
 const line=0x99958d;
 for(let i=1;i<h/1.432;i++)b.face(0,1.432*i,.016,w-.37,.017,line,M.GRANITE);
 const steel=civil?shutter:paint;
 solid(b,s,0,doorH*.5+base,.143,doorW,doorH,.134,steel,M.METAL,'doorway');
 for(let q of [-1,1])b.box(q*(doorW/2+.019),doorH*.5,.17,.103,doorH+.31,.264,silver,M.METAL);
 b.detail(()=>{
   const n=civil?78:39;
   for(let j=0;j<n;j++){
    if(civil)b.face(0,(j+.71)*doorH/n,.222,doorW-.119,.015,tint(steel,.72),M.METAL);
    else b.box((j+.5-n/2)*doorW/n,doorH*.5,.22,.039,doorH,.076,tint(steel,.78),M.METAL);
   }
   if(!civil){
    b.box(0,doorH/2,.264,.103,doorH,.049,ink,M.METAL);
    b.box(0,1.94,.307,.436,.564,.031,0xb39d75,M.METAL);
    for(const k of [-1,1])b.box(k*.115,1.227,.331,.046,.314,.093,ink,M.METAL);
   }
 });
 if(civil){
   // Rust-red tiled rain hood with a recessed centre and turned-down ends.
   b.box(0,6.202,.431,8.16,1.173,.903,frame,M.CERAMIC);
   for(const q of [-1,1])b.box(q*3.38,5.212,.434,1.399,.846,.897,frame,M.CERAMIC);
   b.box(0,5.527,.437,5.377,.143,.87,0xcbc1ae,M.WALL);
   b.box(0,5.27,.274,doorW+.15,.578,.573,0x786651,M.METAL);
   b.box(0,5.411,.698,2.295,.092,.143,0xffebce,M.LAMP);
 }else{
   glass(b,0,7.431,.061,4.377,2.738,3,0x344d5a,ink);
   b.box(0,5.965,.722,5.982,.233,1.65,frame,M.GRANITE);
   b.box(0,5.831,.722,5.931,.061,1.622,white,M.WALL);
   for(const q of [-1,1])b.post(q*1.799,5.759,1.016,.149,.053,0xf5ead0,M.LAMP,10);
 }
 const nameY=civil?8.451:9.861;
 label(b,a,name,.033,nameY-.047,.042,8.22,.876,{color:0x483931,face:'SimSun,serif',pixels:74});
 label(b,a,name,0,nameY,.079,8.22,.876,{color:civil?0x896d63:0x966d57,face:'SimSun,serif',pixels:74});
 b.box(2.838,1.782,.149,.878,.781,.074,0x13548a,M.METAL);
 for(let j=0;j<2;j++)label(b,a,j?'禁止停车':'网格线内',2.838,1.929-.299*j,.201,.753,.214,{face:'Microsoft YaHei,sans-serif',pixels:40,bright:true});
 s.light(...b.local(0,5.271,1.514),1.031,0xffdfb2,9.267);
 keepClear(b,0,base+.019,3.738,w-.92,6.492);
}

function roundCorner(b){
 // Continuous bands wrap the south stairwell in the photograph.
 const cream=0xd3cbb2,shade=0x526069;
 const point=(i,y,r)=>[-5.731-r*sin(i*PI/24),y,-2.04+r*cos(i*PI/24)];
 for(let k=0;k<7;k++){
   const y=k*3.372;
   for(let i=0;i<12;i++){
    for(const [lo,hi,c,m,r] of [[0,1.315,cream,M.WALL,3.17],[1.315,3.176,shade,M.GLASS,3.142],[3.176,3.372,cream,M.WALL,3.17]]){
     b.quad(point(i,lo+y,r),point(i+1,lo+y,r),point(i+1,hi+y,r),point(i,hi+y,r),c,m,[0,0,.41,0,.41,hi-lo,0,hi-lo]);
    }
    if(i%2===0)b.detail(()=>b.rod(point(i,y+1.314,3.158),point(i,y+3.186,3.158),.031,.031,silver,M.METAL,5,false));
   }
 }
 b.post(-5.731,23.587,-2.04,3.189,.165,cream,M.GRANITE,32);
}

function civilEast(b,s,a){
 const light=0xd7d5c8,blue=0x3b4f62;
 const z=.193;
 roundCorner(b);
 s.circle(...b.world(-5.731,-2.04),3.168,b.frame.y+23.6,b.frame.y,'building');
 b.box(0,8.97,.242,11.872,1.171,.49,0xc59c94,M.CERAMIC);
 for(let j=-1;j<=1;j++)glass(b,3.134*j,6.814,z,2.964,2.89,2,blue,silver,2);
 for(const q of [-1,1]){
   b.box(q*4.885,4.499,.332,.476,8.93,.818,light,M.WALL);
   b.box(q*5.633,14.964,.236,.31,18.26,.794,light,M.WALL);
 }
 for(let i=0;i<4;i++){
   const y=9.796+3.374*i;
   glass(b,0,y+1.138,.163,10.96,2.493,8,blue);
   b.box(0,y,.732,11.219,.247,1.498,light,M.GRANITE);
   b.box(0,y+.642,1.36,11.458,1.027,.227,light,M.CERAMIC);
   b.box(0,y+1.173,1.366,11.47,.101,.285,0x969893,M.GRANITE);
   for(const q of [-1,1])b.box(q*2.269,y+1.266,.913,.306,2.989,.331,light,M.WALL);
 }
 b.box(0,22.123,1.246,11.35,1.302,.447,0x8c918c,M.GRANITE);
 for(let i=-5;i<=5;i++)b.box(1.09*i,23.148,1.069,.143,2.816,1.939,0xa5a5a0,M.GRANITE);
 for(const q of [-1,1]){
  b.post(q*4.46,23.5,-1.676,.073,4.01,white,M.METAL,7);
  for(let j=0;j<2;j++)b.box(q*(4.681+j*.463),26.04,-1.558,.228,1.746,.247,0xd5d6cf,M.METAL);
 }
 b.box(0,8.91,.538,2.322,1.081,.106,0xcab36c,M.METAL);
 label(b,a,'土 木 楼',0,9.016,.61,1.911,.499,{pixels:64,color:0x422918});
 label(b,a,'Civil Engineering',0,8.637,.609,1.54,.124,{pixels:24,face:'Georgia',color:ink});
 glass(b,0,3.361,.19,9.359,3.771,6,0x394f5c,silver,1,[0,3.801]);
 for(let k of [-1,1])doubleDoors(b,s,k*1.567,1.696,.311,2.858,2.821);
 for(let q of [-1,1])b.box(q*4.382,3.51,.558,.4,4.089,.347,ink,M.GRANITE);
 b.box(0,5.49,.541,9.17,.656,.437,ink,M.GRANITE);
 platform(b,s,0,1.232,9.529,2.461,1.697,0x9b958c);
 stair(b,s,0,2.458,8.783,3.821,1.697,10,0xbab1a2,true);
 for(const q of [-1,1]){
   railing(b,s,[q*4.299,1.697,.552],[q*4.299,1.697,2.429]);
   s.wall(b.world(q*4.29,2.409),b.world(q*4.29,6.286),.204,b.frame.y+2.7,b.frame.y,'rail');
 }
 b.box(0,5.079,.94,3.522,.06,.111,0xffe5ba,M.LAMP);
 s.light(...b.local(0,4.978,1.122),1.074,0xffe6ba,8.7);
}

const high=2.36;
export function engineering(b,s,a){
 // A shared elevated court keeps the lab and both entrances above the drive.
 platform(b,s,911.42,1019.33,37.36,44.26,high,0x8d8980,0,M.ROAD);
 const north=997.2,east=930.1;
 b.at(905.81,0,north,PI,()=>{
   stair(b,s,0,0,8.84,5.47,high-.088,14,0xb7b0a0,false,.088);
   for(let q of [-1,1])railing(b,s,[4.36*q,high,0],[4.36*q,.07,5.48]);
   plaza(b,s,0,8.16,9.86,5.44,0xb5aea0,M.TILE,.092,false);
 });
 b.at(east,0,1008.86,PI/2,()=>{
   stair(b,s,0,0,13.26,5.48,high-.077,14,0xaca8a2,false,.077);
   for(let q of [-1,1]){
    b.beam([q*6.612,high+.044,0],[q*6.612,.126,5.473],.281,.184,white,M.GRANITE);
    s.wall(b.world(q*6.612,0),b.world(q*6.612,5.48),.239,high+.1,0);
   }
 });
 // A second stair connects the lab yard on the south with the cross street.
 b.at(924.93,0,1041.46,0,()=>{
   stair(b,s,0,0,5.324,2.914,high-.096,12,0xa49e90,false,.096);
   for(const k of [-1,1])railing(b,s,[2.55*k,high,0],[k*2.55,.092,2.912]);
 });
 for(const [x,z,u,v] of [[892.82,north,901.48,north],[910.2,north,930,north],[930,north,930,1002.31],[930,1015.415,930,1041.41],[930,1041.41,927.48,1041.41],[922.36,1041.41,892.82,1041.41],[892.82,1041.41,892.82,north]]){
   b.beam([x,high-.867,z],[u,high-.867,v],.318,1.972,0x907f6e,M.STONE);
   b.beam([x,high+.064,z],[u,high+.064,v],.39,.164,0xc8c5b7,M.GRANITE);
   railing(b,s,[x,high,z],[u,high,v]);
   s.wall([x,z],[u,v],.314,high,.018,'retaining');
 }
 b.at(906.6,high,1008.86,0,()=>{
   shell(b,s,0,0,25.916,16.122,23.604,0xd2d1c6);
   b.at(12.958,0,0,PI/2,()=>civilEast(b,s,a));
   for(const q of [-1,1])b.at(0,0,q*8.061,q<0?PI:0,()=>{
     for(let j=0;j<7;j++){
       glass(b,0,1.964+j*3.372,.036,24.823,1.794,20);
       for(let i=-3;i<=3;i++)b.box(i*3.32,1.914+j*3.372,.099,.456,2.438,.161,0xe1dfd1,M.WALL);
     }
   });
   b.at(-12.958,0,0,-PI/2,()=>{for(let i=0;i<7;i++)glass(b,0,1.94+i*3.372,.064,14.454,2.116,12)});
   // Keep the north entrance aligned with the landing of the Yuehu bridge.
   b.at(0,0,-8.19,PI+.23,()=>{
     markBuilding(b,s,'土木楼',0,-8.14,25.916,16.16,23.6);
     solid(b,s,0,3.118,0,8.491,6.234,2.793,0xd0caba,M.WALL);
     glass(b,0,2.612,1.427,7.832,4.795,6,0x385160,silver,2,[.214,5.147]);
     for(const k of [-1,1])doubleDoors(b,s,k*1.362,0,1.508,2.602,2.986,false,silver,5.147);
     b.box(0,4.14,1.812,8.872,.732,1.175,0xb49d83,M.GRANITE);
     label(b,a,'土 木 楼',0,4.144,2.416,3.971,.601,{color:0xffe5ab,bright:true,pixels:59});
     s.light(...b.local(0,3.716,1.994),1,0xffedc7,7.46);
   });
 });
 b.at(922.79,high,1032.156,PI/2,()=>serviceDoor(b,s,a,'土木实验中心',true));
 b.at(927.65,0,1060.711,PI/2,()=>{
   plaza(b,s,0,4.048,15.747,8.12,0x8c8983,M.ROAD,.098,false);
   serviceDoor(b,s,a,'资安实验中心',false);
 });
 for(const z of [999.86,1018.16,1025.16,1035.26]){
   addTree(s,933.1,z,0,1.146,z*.143,0xdce9c5);
 }
 for(const z of [1054.28,1069.68])addTree(s,934.68,z,0,1.056,z*.137,0xdfe5cb);
 sedan(b,s,924.58,1018.767,PI/2-.058,0xe5e6e0,true,high+.015);
 sedan(b,s,925.56,1000.118,PI/2+.038,0x525960,false,high+.015);
 s.reserve(933.17,1008.86,5.986,23.22,0,'lawn');
}
