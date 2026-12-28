import {M} from './geo.js';
import {PI,abs} from './math.js';
import {solid,deck,anchor} from './space.js';
import {stair,plaza,label,planter} from './craft.js';
import {shell,glass,markBuilding,platform,parkRow,doubleDoors,white,silver,ink,railing,spaceFrame} from './architecture.js';
import {addTree} from './flora.js';

const paving=0xbdb6ac,cream=0xe4dfd3,grey=0x9b9fa2,granite=0x746e69,gilt=0xe8bd64;
const font='Microsoft YaHei,sans-serif';
function light(b,s,x,y,z){
 b.box(x,y,z,.826,.087,.396,0xffe7bf,M.LAMP);
 s.light(...b.local(x,y-.144,z),.84,0xffdfaa,5.89);
}
function shopSign(b,a,name,x,y,z,w,h,color,text=white){
 b.box(x,y,z,w,h,.108,color,M.METAL);
 label(b,a,name,x,y,z+.083,w-.194,h*.809,{face:font,pixels:54,color:text,bright:true});
}
// Stair rails follow the actual walking surface. The return landing is
// separate from the flight so it can be turned onto from either direction.
function flight(b,s,x,z,angle,w,run,start,end,n){
 b.at(x,0,z,angle,()=>{
   stair(b,s,0,0,w,run,end-start,n,granite,false,start);
   for(const dir of [-1,1]){
    const t=dir*(w*.5-.046);
    railing(b,s,[t,end+.05,0],[t,start+.067,run],1.01,white);
    b.beam([t,end-.067,0],[t,start-.058,run],.122,.215,0x6b7274,M.METAL);
   }
 });
}
function coffee(b,s,a){
 const h=4.109;
 // Street-level coffee counter and a walkable second floor gallery.
 platform(b,s,-10.289,1.144,4.356,2.341,.436,0x918c84);
 stair(b,s,-10.289,2.315,4.397,.893,.348,3,0x918c84,false,.088);
 doubleDoors(b,s,-10.289,.436,.068,3.589,2.574,false,ink);
 shopSign(b,a,'luckin coffee  瑞幸',-10.29,3.174,.156,3.621,.536,0x223446);
 for(let i=0;i<3;i++)glass(b,-7.24+i*2.291,1.978,.032,1.657,1.608,1,0x303d41,ink);
 for(const x of [-12.602,-3.099,-1.717]){
   solid(b,s,x,h*.5,1.598,.219,h,.25,silver,M.METAL,'column');
   b.box(x,6.304,1.598,.159,4.391,.181,white,M.METAL);
 }
 b.box(-8.196,h-.184,.939,13.433,.366,1.936,0xc7c8c6,M.GRANITE);
 deck(b,s,-8.196,.939,13.433,1.936,h).upper=true;
 glass(b,-7.274,6.025,.066,10.32,3.52,7,0x354044,ink,2,[.156,3.814]);
 doubleDoors(b,s,-2.396,h,.123,1.464,2.795,false,ink,3.814);
 b.box(-8.174,8.317,.994,13.538,.158,2.085,0x79858c,M.METAL);
 for(const x of [-12.094,-7.54,-3.216]){
  light(b,s,x,h-.41,1.139);light(b,s,x,8.215,1.139);
 }
 flight(b,s,-14.01,1.906,0,1.748,6.828,.087,h,23);
 railing(b,s,[-14.868,h,.04],[-14.868,h,1.925],1.161);
 railing(b,s,[-13.185,h,1.833],[-3.354,h,1.833],1.133);
 const l=2.095;
 flight(b,s,-3.41,5.858,-PI/2,1.725,3.681,.087,l,12);
 platform(b,s,-2.482,5.858,1.87,1.744,l,0x888b89);
 railing(b,s,[-3.426,l,6.679],[-1.58,l,6.679],1.021);
 railing(b,s,[-1.589,l,6.69],[-1.589,l,4.989],1.021);
 flight(b,s,-2.481,1.902,0,1.831,3.099,l,h,12);
 b.box(-8.281,h+.533,1.877,9.288,1.245,.089,white,M.METAL);
 shopSign(b,a,'戴永红零食',-7.395,h+.539,1.963,6.97,1.147,0xce5941,0xfff4d5);
 b.post(-11.85,h+.021,1.995,.041,1.089,0x254da0,M.METAL,7);
 b.rod([-11.85,h+.559,1.939],[-11.85,h+.559,2.079],.472,.472,0x1a459c,M.METAL,24);
 label(b,a,'瑞',-11.849,h+.565,2.09,.608,.612,{pixels:58,color:white});
 anchor(b,s,'story',-8.21,h+1.11,1.951,'倚栏眺望',{range:2.74,omni:true,title:'三白馆 · 二楼回廊',text:'楼下是咖啡店，楼上是零食铺。沿栏杆往南走，转过两道楼梯就能回到树荫下。'});
}
function foldedRoof(b){
 // The entrance soffit is folded diagonally from a high corner above
 // the right pier to the low inner reveal above the sliding doors.
 const l=1.884,r=14.371,t=7.736,v=4.998,back=.044,f=4.443;
 const a=[l,t,f],q=[r,t,f],p=[r-1.093,v,back],o=[l,v,back];
 const tri=(x,y,z,c)=>b.tri(x,y,z,c,M.GRANITE,[0,0,12,0,12,4]);
 tri(a,q,o,0xbfbab3);tri(q,p,o,0xd8d0c3);
 tri([l,v,f],a,q,0xe5dfd4);
 tri([l,v,f],a,o,0xdad6cd);
 tri([l,v,f],o,q,0xd2cbc0);
 b.box((l+r)/2,t+.227,2.158,r-l,.474,4.652,cream,M.WALL);
 for(let j=1;j<5;j++){
   const k=j/5;
   b.face((l+(r-l)*(1-k)*.5),v+(t-v)*k,f+.018,(r-l)*(1-k),.013,0x938d83,M.FLAT);
 }
 b.rod([l,v,f+.014],[r,t,f+.014],.03,.03,silver,M.METAL,6);
}
function sanbai(b,s,a){
 const wall=0xd5cfc2;
 b.at(1011.36,0,1176.84,-PI/2,()=>{
   markBuilding(b,s,'三白馆',0,-6.961,29.89,16.58,8.377);
   plaza(b,s,.12,6.892,32.307,13.935,paving,M.TILE,.087,false);
   shell(b,s,.856,-7.549,27.61,15.098,8.022,wall,M.WALL);
   shell(b,s,-14.033,-8.803,2.183,12.547,8.091,grey,M.CONCRETE);
   for(const q of [-1,1])b.at(q===1?14.674:-15.132,0,-8.913,q*PI/2,()=>{
     for(const y of [2.51,6.306])glass(b,0,y,.052,10.016,2.074,8,0x3e4d59);
   });
   b.at(0,0,-15.112,PI,()=>{for(const y of [2.433,6.13])glass(b,0,y,.043,26.707,2.107,22)});
   coffee(b,s,a);
   solid(b,s,.208,4.04,2.174,3.372,8.092,4.616,wall,M.GRANITE);
   solid(b,s,14.017,3.928,2.205,1.207,7.862,4.541,wall,M.GRANITE);
   for(const [x,w] of [[.208,3.372],[14.018,1.21]]){
     for(let j=0;j<13;j++){
       b.face(x,.29+j*.63,4.498,w,.016,0x878278,M.FLAT);
       for(let i=-1;i<=1;i++){
         const u=i*1.179+(j%2)*.59;
         if(abs(u)<w*.5)b.face(x+u,.607+j*.63,4.499,.014,.63,0x908b83,M.FLAT);
       }
     }
   }
   for(const [j,c] of [...'三白馆'].entries()){
     const y=5.726-1.368*j;
     label(b,a,c,.55,y-.05,4.58,.868,.989,{color:0x72562c,pixels:80});
     label(b,a,c,.511,y,4.623,.868,.989,{color:gilt,pixels:80});
   }
   b.box(1.318,1.608,4.562,.505,1.577,.098,0xbc9855,M.METAL);
   b.sign(1.32,1.638,4.624,.23,1.289,a.vertical('第三食堂'),0x6c4d2a);
   foldedRoof(b);
   platform(b,s,7.489,2.07,10.869,4.25,.402,0x99948c);
   stair(b,s,7.489,4.193,10.894,.758,.315,2,0x948d81,false,.087);
   glass(b,6.393,4.233,.081,8.42,1.272,4,0x3b474d,ink,1,[3.195,4.647]);
   for(const x of [3.729,6.395,9.061])doubleDoors(b,s,x,.402,.084,2.629,3.154,false,ink,4.647);
   for(let i=0;i<9;i++)b.box(10.866+i*.292,2.52,.89,.095,5.053,1.778,cream,M.WALL);
   s.wall(b.world(10.877,1),b.world(13.395,1),1.66,5.02,.1,'wall');
   for(const x of [3.739,9.062])light(b,s,x,4.966,.131);
   parkRow(b,s,.09,.091,6.349,4,-.04,.959);
   parkRow(b,s,13.437,.091,6.108,5,-.154,.982);
   parkRow(b,s,-8.422,.091,9.982,3,PI*.85,1.088);
   for(const i of [-14.131,-5.568,10.545]){
     const z=i>0?11.66:11.828;
     b.box(i,.084,z,1.437,.07,1.531,0x7f8179,M.GRANITE);
     b.floor(i,.121,z,1.308,1.367,0x56483d,M.EARTH);
     addTree(s,...b.world(i,z),0,1.079+i*.006,i,0xffffff,1);
   }
 });
}
function noticeboard(b,s,a,x,z){
 const w=1.183,h=1.861;
 solid(b,s,x,.981,z,w,h,.114,0x262a2d,M.METAL,'board');
 b.face(x,1.042,z+.071,w-.116,h-.254,0xfff3dd,M.WALL);
 label(b,a,'粮食来之不易',x,1.542,z+.096,w-.15,.166,{color:0x44322b,pixels:42});
 b.face(x,1.325,z+.085,.992,.138,0xc0834c,M.WALL);
 label(b,a,'一粥一饭，当思来处不易',x,1.325,z+.11,.897,.122,{color:white,pixels:36});
 for(const [i,t] of ['按需取餐','吃完再添','光盘行动，从我做起'].entries())
   label(b,a,t,x,1.093-i*.237,z+.104,i===2?.89:.548,.148,{color:0x634638,pixels:36});
 anchor(b,s,'story',x,1.179,z+.198,'阅读节粮倡议',{title:'粮食来之不易',text:'一粥一饭，当思来处不易。按需取餐，吃完再添。'});
}
function erzhi(b,s,a){
 b.at(1014.354,0,1210.013,-PI/2,()=>{
   markBuilding(b,s,'二至坊',0,-1.958,28.411,18.533,8.277);
   plaza(b,s,0,7.996,31.373,16.237,0x99928a,M.CONCRETE,.086,false);
   shell(b,s,0,-5.397,29.008,10.794,7.802,0xc7c8c4,M.WALL);
   // Both ends of the glazed cover sit on the side wings. There is no
   // market stand at the north-west corner of the entrance plaza.
   for(const q of [-1,1]){
     shell(b,s,q*11.774,4.253,5.37,8.428,7.711,grey,M.METAL);
     for(let i=0;i<4;i++)b.face(q*11.774,1.114+i*1.8,8.489,5.349,.017,0x6a7276,M.WALL);
     for(let i=-2;i<=2;i++)b.face(q*11.774+i,3.861,8.491,.015,7.674,0x83878a,M.WALL);
     glass(b,q*12.346,2.123,8.523,3.652,3.865,3,0x3e4d51,silver,2,[.096,4.151]);
     b.at(q*9.061,0,0,-q*PI/2,()=>{
       for(const i of [1.296,4.151,7.026])glass(b,i*q,3.947,.055,1.824,1.564,2,0x30393e,ink);
       glass(b,q*5.664,1.162,.058,2.824,1.837,3,0x333a3a,ink);
       shopSign(b,a,q===1?'千挑面':'资溪面包',q*2.432,5.376,.119,4.384,1.09,0x983328,0xffe7ab);
       shopSign(b,a,q===1?'二至坊便利店':'二至坊烘焙',q*5.646,2.265,.141,2.993,.694,0xba3225);
     });
     b.at(14.533*q,0,-1.387,q*PI/2,()=>{
       for(const y of [2.644,6.148])glass(b,0,y,.036,15.981,1.896,10);
     });
   }
   b.at(0,0,-10.833,PI,()=>{for(const y of [2.353,6.1])glass(b,0,y,.041,26.87,1.961,21)});
   spaceFrame(b,s,18.423,8.534,7.357,10,5,.994);
   const h=2.684;
   platform(b,s,0,1.201,17.947,2.721,h,0x7c7c77);
   flight(b,s,0,2.553,0,9.841,5.237,.087,h,15);
   for(const q of [-1,1]){
     railing(b,s,[q*4.939,h,2.53],[q*8.953,h,2.53],.988);
     const x=q*5.687;
     b.post(x,.082,7.349,.403,6.598,0xdad6cb,M.GRANITE,18);
     s.circle(...b.world(x,7.349),.427,6.674,.012,'column');
     for(const y of [.174,.344,6.351,6.591])b.post(x,y,7.349,.5,.138,silver,M.GRANITE,18);
     b.box(x,6.827,7.349,1.149,.726,1.092,white,M.WALL);
     light(b,s,q*4.867,6.364,6.609);
     noticeboard(b,s,a,x,8.023);
     b.box(q*6.531,4.148,.084,4.182,2.346,.166,0x959b9b,M.METAL);
     b.face(q*6.531,4.148,.183,4.042,2.194,0xe2eadf,M.WALL);
     label(b,a,q===1?'珍惜粮食    文明用餐':'合理膳食    营养均衡',q*6.531,4.574,.209,3.527,.357,{pixels:43,face:font,color:0x315969});
     for(let j=0;j<3;j++)b.face(q*6.531,4.017-j*.208,.213,3.305,.055,0x788289,M.WALL);
   }
   for(const x of [-2.716,0,2.716]){
     doubleDoors(b,s,x,h,.081,2.211,3.172,true,0x92795e);
     glass(b,x,6.13,.124,2.217,.451,2,0x374044);
   }
   b.rod([9.944,6.446,8.452],[9.944,6.446,8.616],.377,.377,0x295677,M.METAL,18);
   label(b,a,'二至坊',11.674,6.492,8.654,2.572,.918,{color:0x565452,pixels:72});
   label(b,a,'二至坊',11.644,6.542,8.721,2.572,.918,{color:0xffeed0,pixels:72,bright:true});
   label(b,a,'ERZHIFANG',13.631,6.384,8.603,1.103,.262,{color:white,pixels:36,face:'Arial'});
   for(const x of [10.148,13.321])b.post(x,7.874,8.08,.131,.317,silver,M.METAL);
   parkRow(b,s,11.68,.096,10.132,6,.153,.969);
   parkRow(b,s,-11.86,.092,10.085,5,.096,1.039);
   for(const side of [-1,1]){
     const x=side*12.37;
     planter(b,s,x,.082,14.011,4.184,1.459,.315);
     addTree(s,...b.world(x,14),1,1.12,side,white,2);
   }
 });
}
export function dining(b,s,a){
 sanbai(b,s,a);erzhi(b,s,a);
}
