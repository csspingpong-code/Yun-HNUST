import {PI} from './math.js';
import {solid,anchor,deck} from './space.js';
import {plaza,label,iron} from './craft.js';
import {M} from './geo.js';
import {roof} from './waterside.js';
import {emblem} from './ornament.js';

// Compact electric mopeds parked along the wall at Gate 7 and outside East Gate.
// Head is along local +Z. Tyres, footboard, mirrors & kickstand are solid geometry.
export function scooter(b,s,x,z,yaw,paint=0x9bc7ba,box=true,level=.112){
 const [u,y,v]=b.local(x,level,z),angle=yaw+b.frame.yaw;
 s.obstacle(u,v,.63,1.825,angle,y+1.26,y-.12,'scooter');s.reserve(u,v,.855,2.024,angle,'bike');
 s.shadow(u,v,.893,2.1,.72,angle,.49);
 b.detail(()=>b.at(x,level,z,yaw,()=>scooterBody(b,paint,box)));
}
export function scooterBody(b,paint,box,near=true){
   const black=0x242729,chrome=0x9da7a0,white=0xe1e4db;
   for(const k of [-1,1]){
    const z=k*.604;
    if(!near){
      b.rod([-.084,.242,z],[.084,.242,z],.242,.242,black,M.TARTAN,12);
      b.rod([-.09,.242,z],[.09,.242,z],.134,.134,chrome,M.METAL,8);
      continue;
    }
    b.rod([-.079,.242,z],[.079,.242,z],.242,.242,black,M.TARTAN,16);
    b.rod([-.091,.242,z],[.091,.242,z],.169,.169,chrome,M.METAL,12);
    b.rod([-.103,.242,z],[.103,.242,z],.14,.14,0x484c4c,M.METAL,12);
    b.rod([-.121,.242,z],[.121,.242,z],.057,.057,chrome,M.METAL,8);
    if(k>0){
      b.ball(0,.473,z-.005,.147,.072,.247,paint,M.METAL,9,5);
      for(const d of [-1,1])b.rod([d*.118,.23,z],[d*.118,.654,.491],.025,.028,chrome,M.METAL,7);
    }
    b.rod([k*.131,.246,-.596],[k*.141,.334,-.05],.052,.052,iron,M.METAL,7);
   }
   b.ball(0,.542,-.341,.294,.22,.44,paint,M.METAL,near?12:7,near?7:4);
   b.box(0,.375,-.223,.408,.315,.427,paint,M.METAL);
   b.box(0,.225,.164,.412,.119,.634,0x3b3e3d,M.TARTAN);
   b.box(0,.243,.148,.43,.055,.693,paint,M.METAL);
   b.beam([0,.257,.342],[0,.892,.506],.424,.148,paint,M.METAL);
   b.ball(0,.658,.471,.248,.232,.126,paint,M.METAL,near?12:7,near?6:4);
   b.rod([0,.636,.5],[0,.995,.411],.071,.06,black,M.METAL,8);
   b.ball(0,.73,-.31,.299,.108,.409,black,M.TARTAN,near?12:7,near?6:4);
   b.rod([-.345,.994,.473],[.345,.994,.473],.026,.026,chrome,M.METAL,8);
   b.ball(0,1.03,.495,.239,.122,.162,paint,M.METAL,10,6);
   b.ball(0,1.031,.624,.143,.091,.06,white,M.GLASS,10,5);
   if(near)b.rod([-.15,.292,-.077],[-.31,.012,-.23],.017,.017,iron,M.METAL,6);
   if(near)for(const k of [-1,1]){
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
}
// The eave board is read from the right. Draw its seal-script strokes directly
// so its lettering doesn't depend on an installed decorative font.
function eaveBoard(a){
 return a.add('east-eave',324,112,c=>{
  c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';c.lineJoin='round';
  c.stroke(new Path2D('M48 11Q42 17 12 27M39 18L91 23M30 29L69 31V45H30ZM21 87V52H80V87M36 65H65M51 65V88Q51 97 32 99 '+
   'M121 92L117 17H189V29H132M132 29L132 47M136 43H195M136 56H195M149 43L144 57M168 43Q167 63 146 76M137 88L134 70L186 69L181 79M169 69L144 88Q167 94 197 89L204 82 '+
   'M221 39L227 23M226 30H254M237 30V11M269 11Q260 73 295 91L305 87M263 33L291 36M239 36L224 48L246 52M250 43L229 63L255 59L252 54M241 65V93M231 75L223 84M252 71L260 83'));
 });
}
function lattice(b,color){
 // Three bays of open timber fretwork. The innermost pattern is close range only.
 for(let i=-1;i<=1;i++){
   const x=i*.948;
   b.box(x-.474,5.89,1.554,.06,2.056,.076,color,M.WOOD);
   for(const y of [5.411,6.374]){
     for(const k of [-1,1]){
       b.box(x+k*.304,y,1.55,.033,.634,.042,color,M.WOOD);
       b.box(x,y+k*.30,1.55,.628,.033,.042,color,M.WOOD);
     }
     b.detail(()=>{
       for(const k of [-1,1]){
         b.box(x+k*.136,y,1.55,.025,.291,.043,color,M.WOOD);
         b.box(x,y+k*.136,1.55,.291,.025,.043,color,M.WOOD);
         for(const j of [-1,1]){
           b.box(x+k*.222,y+j*.346,1.55,.023,.236,.042,color,M.WOOD);
           b.box(x+k*.345,y+j*.226,1.55,.258,.023,.042,color,M.WOOD);
         }
       }
     });
   }
 }
 for(const y of [4.9,5.89,6.86])b.box(0,y,1.55,3.04,.079,.109,color,M.WOOD);
}
export function eastPavilion(b,s,a){
 const x=1155.46,z=817.51,wood=0x362521,dark=0x252222;
 b.at(x,0,z,0,()=>{
   b.box(0,.168,0,7.33,.105,7.33,0xa6a195,M.GRANITE);
   b.box(0,.278,0,6.85,.119,6.85,0xbcb8ae,M.GRANITE);
   deck(b,s,0,0,7.34,7.34,.22);deck(b,s,0,0,6.87,6.87,.338);
   for(let j=0;j<4;j++)b.at(0,0,0,j*PI/2,()=>{
     for(const [u,r] of [[2.694,.157],[1.603,.136]]){
       b.post(u,.327,u,r,3.72,wood,M.WOOD,14);
       b.post(u,.336,u,r+.059,.116,0x84847c,M.GRANITE,12,r+.026);
       s.circle(...b.world(u,u),r+.043,4.461,0,'column');
     }
     b.box(1.55,5.71,1.55,.245,3.18,.245,0x514b44,M.WOOD);
     b.box(0,3.911,2.694,5.87,.331,.245,dark,M.WOOD);
     b.box(0,3.742,2.691,5.601,.056,.314,wood,M.WOOD);
     b.box(0,7.055,1.55,3.45,.304,.217,dark,M.WOOD);
     b.box(0,4.706,1.55,3.39,.34,.338,0x99948a,M.GRANITE);
     for(const k of [-1,1]){
       b.box(k*2.681,4.091,2.71,.79,.165,.543,wood,M.WOOD);
       b.box(k*2.681,4.2,2.71,.53,.148,.769,wood,M.WOOD);
       b.beam([k*2.682,3.24,2.695],[k*2.036,3.856,2.695],.1,.095,wood,M.WOOD);
       b.beam([k*2.682,3.819,2.695],[k*1.603,3.819,1.603],.151,.201,wood,M.WOOD);
       b.box(k*1.551,7.111,1.581,.56,.219,.398,0x4d4540,M.WOOD);
     }
     lattice(b,dark);
     if(j===1||j===3){
       b.box(0,3.882,2.851,2.147,.502,.098,0x261e1e,M.WOOD);
       b.sign(0,3.89,2.907,1.39,.46,eaveBoard(a),0xf5cb74);
       b.box(0,7.021,1.686,1.07,.476,.126,0x712e21,M.WOOD);
       b.sign(0,7.023,1.756,.735,.377,a.text('紫盈',{h:66}),0xffcc73);
       for(const k of [-1,1]){
         b.box(k*2.694,2.367,2.859,.282,2.61,.07,0x32201d,M.WOOD);
         const motto=k<0?'唯实惟新':'至诚致志';
         for(let i=0;i<4;i++)b.sign(k*2.694,3.2-i*.55,2.902,.213,.311,a.text(motto[i],{h:48}),0xeabc66);
       }
     }
   });
   roof(b,0,4.089,0,5.385,1.246,4,false,0,true);
   roof(b,0,7.169,0,4.097,1.626,4,false,0,true);
   b.post(0,3.94,0,.25,.161,0xffcc79,M.LAMP,10);
   s.light(x,3.85,z,.87,0xffcf81,8.05);
   s.shadow(x,z,7.76,7.76,.7,0,1.65);s.features.push({type:'pavilion',name:'东门外亭',x,z,w:7,d:7});
   anchor(b,s,'story',0,1.833,1.229,'听檐下的雨声',{title:'门外小亭',text:'从双层飞檐下往西看，草坪上的五个字母后面就是月湖。雨大时，路过的人会在这里等一会儿。',range:2.55,omni:true});
 });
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

