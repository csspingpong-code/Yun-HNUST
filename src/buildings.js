import {ligong,plumCrossing} from './ligong.js';
import {firstGym} from './gym.js';
import {photoNorth} from './north.js';
import {yifu} from './yifu.js';
import {fifthHall,foreignLanguages} from './faculties.js';
import {engineering} from './engineering.js';
import {geoscience} from './geoscience.js';
import {swimmingPool} from './pool.js';
import {dining} from './dining.js';
import {jinxiHall} from './jinxi.js';
import {lide,lifeScience} from './landmarks.js';
import {M,UP} from './geo.js';
import {PI,TAU,abs,max,min,sin,cos,atan2,floor,ceil,round,clamp,hypot,hash,rng,lerp,blend,tint,inRect,rectPoly} from './math.js';
import {solid,plot,deck,anchor} from './space.js';
import {plaza,stair,label,hip,lamp,planter,brass,iron,stone,edge} from './craft.js';
import {ground,byRoad,lakeAt} from './plan.js';

export const looks={
 brick:{wall:0xac5537,light:0xe8ae72,glass:0x38536a,sill:0x773925,side:0x983922,roof:0x557483,bay:4.15,wallType:M.BRICK},
 cream:{wall:0xe6d8bc,light:0xf6eed8,glass:0x435f72,sill:0xada996,side:0xbdad91,roof:0x48626e,bay:4.2,wallType:M.WALL},
 science:{wall:0xd9d8cc,light:0xf2ecdb,glass:0x366384,sill:0x9facae,side:0xaeab9f,roof:0x4a6676,bay:3.83,wallType:M.WALL},
 dorm:{wall:0xddd6bf,light:0xe9ebdb,glass:0x3d5a70,sill:0x889896,side:0xb49164,roof:0x608599,bay:3.63,wallType:M.WALL},
 rose:{wall:0xc59374,light:0xebc2a4,glass:0x395872,sill:0x9c644e,side:0x9d503a,roof:0x4b6979,bay:3.91,wallType:M.BRICK},
 classic:{wall:0xd3b18c,light:0xfcdfb3,glass:0x445265,sill:0x9d6642,side:0x925c3e,roof:0x9f4e31,bay:3.66,wallType:M.WALL},
 silver:{wall:0xc8c9bc,light:0xedeee1,glass:0x285571,sill:0x748189,side:0x728a92,roof:0x44667c,bay:4.64,wallType:M.WALL},
 library:{wall:0xf3eddb,light:0xfffaef,glass:0x4a6e85,sill:0xaaa795,side:0xc0ae8c,roof:0x426677,bay:3.94,wallType:M.WALL}
};

export function windows(b,face,x,y,z,w,h,panes,color,sill=0x768082,level=0){
 if(w<=.05||h<=.05)return;
 b.face(x,y,z,w,h,color,M.WINDOW,panes,1,0,0,[.76,.72,.89,.92]);
 if(!level)b.box(x,y-h*.5-.052,z+.057,w+.144,.126,.24,sill,M.GRANITE);
 b.detail(()=>{
   b.face(x,y+h*.132,z+.026,w,.069,sill,M.METAL);
   b.face(x,y+h*.5-.06,z+.016,w,.11,tint(sill,.82),M.METAL);
 },1);
}
function ac(b,x,y,z){
 b.box(x,y,z,.76,.478,.36,0xcbcabc,M.WALL);
 b.face(x+.096,y,z+.187,.427,.374,0x676e6c);
 for(let j=-2;j<=2;j++)b.face(x+.096,y+j*.064,z+.193,.42,.025,0xc3c6bb);
 b.box(x-.19,y-.257,z,.443,.056,.44,0x6e6c5e,M.METAL);
}
export function facade(b,w,height,floors,sty,opts={}){
 const h=height/floors,{wall,light,sill,glass,wallType}=sty;
 const n=max(1,round((w-1.7)/sty.bay)),width=w-1.44,bay=width/n;
 const {side=false,dorm=false,brick=false,court=false,sealed=false,modern=false,simple=false,seed=8}=opts;
 const R=rng(seed);
 if(sealed||w<5)return;
 const bands=side&&n<7;
 const ratio=dorm?.59:brick?.54:modern?.65:.56;
 const span=width-(bands?.78:0);
 const colWidth=brick?.89:modern?.42:dorm?.53:.73;
 for(let i=0;i<floors;i++){
  let y=i*h+h*(.52+(i===0?.036:0)),wh=h*(i===0?.61:ratio);
  windows(b,1,0,y,.038,span,wh,round(span/(dorm?.94:1.06)),glass,sill,simple?1:0);
  if(dorm&&!bands){
   b.box(0,i*h+.157,.27,w-.71,.189,.84,light,M.WALL);
   b.face(0,i*h+.69,.69,w-.83,.811,0x455b64,M.WINDOW,n*4,1);
   b.box(0,i*h+1.086,.687,w-.76,.095,.124,light,M.METAL);
   if(!simple)b.detail(()=>{
    for(let j=0;j<n;j++)if(R.chance(.43)) {
     const a=-width*.5+(j+.5)*bay;
     b.face(a+.31,y+.29,.59,.633,.794,R.pick([0x56789d,0xeee7ce,0xbd756b,0x876677,0xc9b493]),M.WALL);
    }
   });
  }else if(!simple){
   if(brick||i===0||i===floors-1||modern){
    b.box(0,i*h+.17,.094,w+.21,brick?.142:.208,.238,light,M.WALL);
    b.face(0,i*h+.041,.138,w,.073,tint(sill,.78));
   }
   if(brick||modern)b.detail(()=>{
     b.box(0,y+wh*.5+.07,.134,span+.55,.128,.34,brick?sill:light,M.WALL);
     if(modern)b.box(0,y-.29,.131,span,.061,.111,light,M.METAL);
   });
  }
 }
 for(let j=0;j<=n;j++){
   const x=-width*.5+j*bay;
   if(j===n||j===0||(!simple&&j%2===0&&!dorm)){
     const d=j===n||j===0?.31:brick?.238:.19;
     b.box(x,height*.5,d*.5+.026,colWidth,height+.12,d,j===0||j===n?wall:modern?light:wall,wallType,.77);
   }else {
     b.face(x,height*.5,.074,colWidth,height-.04,wall,wallType,colWidth,height,0,0,[.75,.75,1,1]);
   }
   if(dorm&&!bands)b.face(x,height*.5,.763,.14,height-.05,light,M.WALL);
   if(!simple&&j>0&&j<n&&j%3===0){
    b.detail(()=>{
     b.post(x,.15,.286,.059,height-.22,tint(light,.82),M.METAL,6);
     for(let i=1;i<floors;i++)if(R.chance(.68))ac(b,x-.18,i*h+.558,.36);
    },2);
   }
 }
 if(!simple)for(const sign of [-1,1]){
   b.box(sign*(w/2-.153),height/2,.119,.302,height+.06,.229,light,M.WALL,.67);
 }
}
function core(b,s,w,d,floors,sty,options){
 const {floorHeight=3.41,simple=false,dorm=false,brick=false,modern=false,hipped=false,roof=sty.roof,seed=42,skipGround=false,noSide=false,baseColor=sty.wall}=options;
 const height=floors*floorHeight;
 const h0=skipGround?floorHeight:0,h=height-h0;
 solid(b,s,0,h0+h/2,0,w,h,d,baseColor,sty.wallType,'building',.72);
 if(!skipGround){
  b.box(0,.312,0,w+.124,.652,d+.133,sty.sill,M.GRANITE,.65);
  plot(b,s,0,0,w+1.48,d+1.44,'building');
 }
 for(let i=0;i<4;i++){
  if(noSide&&i%2)continue;
  const span=i%2?d:w,depth=i%2?w:d;
  b.at(0,h0,0,i*PI*.5,()=>b.at(0,0,depth*.5,0,()=>{
    facade(b,span,h,floors-(skipGround?1:0),sty,{side:!!(i%2),dorm,brick,modern,simple,seed:seed+i*518,sealed:(dorm&&i%2&&d<12)});
    if(i%2&&dorm) {
      b.box(-span*.207,h*.51,.217,span*.29,h*.977,.492,sty.side,sty.wallType,.65);
      b.face(-span*.207,h*.5,.47,span*.21,h*.978,sty.wall,sty.wallType);
    }
  }));
 }
 b.box(0,height-.016,0,w+.54,.38,d+.56,sty.light,M.WALL,.76);
 b.box(0,height+.256,0,w+.74,.154,d+.73,tint(sty.sill,.8),M.METAL);
 if(hipped)hip(b,0,height+.49,0,w+1.052,d+1.06,min(d*.213,3.25),roof,sty.light);
 else {
  b.box(0,height+.377,0,w+.19,.091,d+.17,tint(sty.light,.63),M.GRANITE);
  for(const sign of [-1,1]){
    b.box(0,height+.612,sign*(d/2-.079),w,.49,.17,sty.wall,M.WALL);
    b.box(sign*(w/2-.078),height+.611,0,.171,.49,d,sty.wall,M.WALL);
  }
  if(!simple){
    b.box(w*.19,height+1.618,-d*.109,6.42,2.47,4.48,sty.wall,M.WALL);
    b.box(w*.19,height+2.914,-d*.109,6.91,.17,4.96,sty.sill,M.METAL);
    b.detail(()=>{
     b.post(w*.19,height+2.9,-d*.109,.044,3.84,iron,M.METAL,6);
     b.post(-w*.285,height+.41,-d*.19,.87,1.53,0xb7b4a4,M.METAL,12);
     for(let q=0;q<3;q++)b.box(-w*.3+q*1.72,height+1.03,d*.25,1.25,1.27,1.25,0xa5a99e,M.METAL);
    });
  }
 }
 return height;
}
export function entry(b,s,atlas,name,width,style,opt={}) {
 const w=min(max(6,width*.29),opt.dorm?7.1:15.4),height=opt.dorm?3.16:4.56,h=opt.dorm?.215:.613;
 const col=style.light,c=style.sill;
 solid(b,s,0,height*.47,.415,w,height,.931,style.side,style.wallType,'doorway');
 b.face(0,h+(height-h)*.45,.759,w*.87,(height-h)*.91,0x324354,M.WINDOW,round(w*.88),2);
 b.box(0,height+.015,1.716,w+1.184,.41,3.889,col,M.WALL);
 b.box(0,height+.202,1.716,w+1.34,.125,3.974,c,M.METAL);
 b.box(0,height-.215,1.758,w+1.08,.073,3.68,tint(c,.81),M.WALL);
 for(const k of [-1,1]){
  solid(b,s,k*(w/2-.44),height*.5,2.91,.452,height,.52,style.wall,M.GRANITE,'column');
  b.box(k*(w/2-.44),.484,2.91,.62,.97,.665,c,M.GRANITE);
  b.box(k*.935,1.52+h,.813,1.8,3,.087,0x4e626a,M.GLASS);
  b.box(k*1.86,1.52+h,.883,.138,3,.18,0xa1998a,M.METAL);
  b.box(k*.19,1.37+h,.916,.069,.95,.126,brass,M.METAL);
  b.box(k*(w/2-.86),height-.338,2.69,.294,.153,.248,0xffe3ab,M.LAMP);
 }
 b.box(0,h*.5,2.049,w+1,h,4.36,0xb7af9a,M.GRANITE);
 deck(b,s,0,2.05,w+1,4.36,h);
 plot(b,s,0,2.66,w+1.54,6.6,'entry');
 stair(b,s,0,4.23,w+.89,opt.dorm?.618:1.54,h,opt.dorm?2:4,0xcebeab);
 if(name) {
  const ww=min(w-.24,name.length*.94);
  b.box(0,height-.036,3.717,ww+.58,.893,.124,opt.brick?0x5c2118:0x233f49,M.METAL);
  label(b,atlas,name,0,height-.014,3.794,ww,.747,{color:0xffedb5,bright:true,pixels:72});
 }
 if(!opt.dorm){
  const p=b.local(0,height-.58,2.64);
  s.light(...p,1.04,0xffe8ad,9.4);
 }
}
export function block(b,s,atlas,name,x,z,w,d,floors,style='cream',yaw=0,opts={}) {
 const sty=looks[style],seed=round(x+z*411),floorHeight=opts.floorHeight||(style==='dorm'?3.01:3.43);
 const opt={dorm:style==='dorm',brick:style==='brick'||style==='rose',modern:style==='silver',hipped:style==='brick'||style==='classic'||style==='rose',seed,floorHeight,...opts};
 b.at(x,opts.y||0,z,yaw,()=>{
   const h=core(b,s,w,d,floors,sty,opt);
   if(!opts.noEntry&&!opts.tower)b.at(0,0,d/2,0,()=>entry(b,s,atlas,name,w,sty,opt));
   if(opts.tower){
    const coreWidth=min(w*.254,12),th=h+.61;
    solid(b,s,0,th/2,d*.5+.41,coreWidth,th,1.9,sty.side,sty.wallType);
    b.face(0,th*.5,d*.5+1.38,coreWidth-.45,th*.98,sty.glass,M.WINDOW,ceil(coreWidth),floors*2);
    for(let j of [-1,1])b.box(j*coreWidth*.498,th*.5,d*.5+1.339,.446,th+.48,.522,sty.light,M.WALL);
    b.box(0,h+1.071,d*.5+.46,coreWidth+1.084,.71,2.4,sty.light,M.WALL);
    if(!opts.noEntry)b.at(0,0,d/2+1.44,0,()=>entry(b,s,atlas,name,w,sty,opt));
   }
   if(opts.eastTitle){
     // The vertical gilt inscription is on the narrow east return.
     b.at(w/2,0,0,PI/2,()=>{
       const u=-d*.33;
       b.box(u,h*.5,.27,1.63,h,.56,sty.wall,sty.wallType);
       [...name].forEach((ch,i)=>{
         const y=h-2.55-i*1.25;
         label(b,atlas,ch,u+.043,y-.048,.563,.92,.99,{color:0x694e27,pixels:86});
         label(b,atlas,ch,u,y,.61,.92,.99,{color:0xffdc86,pixels:86,bright:true});
       });
     });
   }else if(name&&!opts.simple&&!opt.dorm){
    const ww=min(w*.66,name.length*1.72);
    const col=opt.brick?0xffe5a3:0x782d22;
    const y=h-1.471;
    b.box(0,y,d*.5+(opts.tower?1.56:.387),ww+1.54,2.49,.39,sty.wall,sty.wallType);
    label(b,atlas,name,0,y,d*.5+(opts.tower?1.77:.609),ww,1.622,{color:col,face:'STXingkai,KaiTi,serif',pixels:108});
   }
   const p=b.world(0,0);
   if(name)s.features.push({name,x:p[0],z:p[1],type:'building',w,d,yaw:b.frame.yaw,h});
  });
}


// Public teaching buildings use articulated plans instead of single extrusions.
function glassLink(b,s,x,z,w,d,yaw,h=10.8){
 b.at(x,0,z,yaw,()=>{
   b.box(0,h,0,w,2.79,d,0x477181,M.WINDOW);
   for(const j of [-1,1])b.box(0,h+1.44*j,0,w+.3,.22,d+.34,0xb4a990,M.WALL);
   for(let i=-w/2;i<w/2;i+=2.7)b.box(i,h,0,.095,2.81,d+.12,0xe6d8be,M.METAL);
   s.shadow(x,z,w,d,.38,yaw,2.3);
 });
}
function glassTower(b,s,x,z,w,d,h,levels,color=0x3f677c,trim=0xece9dc){
 solid(b,s,x,h/2,z,w,h,d,0x2b4f61,M.GLASS,'building');
 b.box(x,h+.12,z,w+.45,.32,d+.45,trim,M.WALL);
 for(const i of [-1,1]){
  b.face(x,h*.5,z+i*(d*.5+.015),w-.46,h-.46,color,M.WINDOW,round(w/1.19),levels*2);
  b.box(x+i*(w*.5-.12),h*.5,z,.33,h+.39,d+.5,trim,M.WALL);
 }
 for(let j=1;j<levels;j++)b.box(x,h*j/levels,z,w+.06,.137,d+.17,trim,M.METAL);
}
function liGroup(b,s,atlas){
 lide(b,s,atlas);
 ligong(b,s,atlas);
 plumCrossing(b,s,atlas);
 block(b,s,atlas,'立言楼',740,826,44,18,6,'brick',0);
 block(b,s,atlas,'',751,804,24,12.5,5,'brick',PI,{noEntry:true});
 glassLink(b,s,750,815,13,5.2,PI*.5,12.03);
 block(b,s,atlas,'立志楼',807,804,36.9,17.08,7,'brick',0);
 block(b,s,atlas,'',794.4,819.8,12.54,16,6,'brick',PI*.5,{noEntry:true});
 glassLink(b,s,811,835,42,4.61,PI*.5,11.9);
 block(b,s,atlas,'',812,859,21,11.7,5,'brick',-.23,{noEntry:true});
 glassLink(b,s,738,852,37,4.77,PI*.5,10.7);
 block(b,s,atlas,'知行楼',629,677,65.3,17.23,6,'brick',0);
 block(b,s,atlas,'',646,704,45,14.32,5,'brick',.885,{noEntry:true});
 block(b,s,atlas,'',611,704,43,12.3,5,'brick',-1.24,{noEntry:true});
 block(b,s,atlas,'敏行楼',622,744,69.23,18,6,'brick',-.27);
 block(b,s,atlas,'',608,772,42.5,14.1,6,'brick',-.59,{noEntry:true});
 block(b,s,atlas,'',646,796,47.5,13.68,5,'brick',-.89,{noEntry:true});
 glassLink(b,s,601,753,20,5,PI*.5,13.8);
}
function northLibrary(b,s,atlas){
 const yaw=atan2(441-341,740-605);
 b.at(341,0,605,yaw,()=>{
  const style=looks.science;
  // Cream side wings flank an inset, dark continuous window strip.
  for(const q of [-1,1]){
   block(b,s,atlas,'',q*17.22,-1.19,13.84,20.6,5,'science',0,{noEntry:true,floorHeight:3.6});
   b.box(q*22.4,9.09,9.267,2.74,18.21,1.12,0xdbdace,M.WALL);
  }
  solid(b,s,0,9.65,0,23.72,19.32,24,0xdeddd5,M.WALL);
  b.box(0,19.398,-1,24.67,.281,26.041,0xebe9db,M.WALL);
  b.box(0,20.033,0,7.3,1.85,6.18,0xb5b3ad,M.WALL);
  for(let i=0;i<4;i++){
   const y=3.092+3.62*i;
   for(const q of [-1,1])b.at(0,0,0,q>0?0:PI,()=>{
     windows(b,1,0,y,12.03,20.89,2.336,19,0x292d36,0x756f6b);
     b.box(0,y-1.609,12.16,21.52,.997,.428,0xe4e2d6,M.WALL);
     b.box(0,y+1.283,12.195,21.48,.192,.54,0xf0eee0,M.WALL);
    });
   if(i>0)for(let j of [-1,1])ac(b,j*(i%2?4.68:6.9),y-1.116,12.48);
  }
  for(const k of [-1,1]){
   b.box(k*11.497,9.97,11.94,2.071,19.87,1.974,0xe8e8df,M.WALL);
   b.at(k*11.49,17.653,12.979,0,()=>{
    b.ring(0,0,0,.602,.101,0xb3ab8d,M.METAL,25,7,true);
    b.rod([0,0,-.05],[0,0,.01],.55,.55,0x39404a,M.METAL,23);
   });
  }
  b.box(0,17.821,12.56,21.18,2.96,1.116,0xeeece2,M.WALL);
  label(b,atlas,'图 书 馆',0,17.932,13.136,9.81,2.06,{color:0x222529,face:'STXingkai,KaiTi,serif',pixels:164});
  b.box(0,2.75,12.82,13.985,3.27,1.444,0x423635,M.GRANITE);
  b.face(0,3.069,13.566,11.74,2.67,0x2b4551,M.WINDOW,7,1.6);
  b.box(0,5.132,14.14,15.04,.74,5.607,0x724337,M.GRANITE);
  b.box(0,5.574,14.151,15.371,.15,5.868,0xf3e8c8,M.WALL);
  for(let q of [-1,1]){
   solid(b,s,q*6.14,3.24,16.151,.652,3.54,.653,0x694538,M.GRANITE,'column');
   b.box(q*6.14,4.795,16.151,.83,.285,.83,stone,M.GRANITE);
  }
  b.box(0,.738,13.817,24.6,1.58,7.7,0xb5a895,M.GRANITE);
  deck(b,s,0,13.818,24.61,7.7,1.546);
  stair(b,s,0,17.662,22.982,5.6,1.553,10,0xb5a487,true);
  plaza(b,s,0,26.6,41.3,13.2,0xbdb69f,M.TILE,.056);
  for(let q of [-1,1]){
    planter(b,s,q*15.61,0,14.74,5.97,3.77,1.052);
    lamp(b,s,q*14.1,.063,23.6);
  }
  // Stone plinth and a stylised bronze scholar in traditional robes.
  b.at(-8.743,0,27.19,.182,()=>{
   solid(b,s,0,.993,0,2.692,1.868,2.628,0x7f4736,M.GRANITE,'monument');
   b.box(0,1.979,0,2.79,.132,2.735,0x80503b,M.GRANITE);
   b.box(0,.192,0,3.09,.33,3.07,0x925940,M.GRANITE);
   const bronze=0x80643e,shadow=0x4d462f;
   b.post(0,2.046,0,.792,2.327,bronze,M.METAL,12,.424);
   b.ball(0,4.037,0,.77,.549,.528,bronze,M.METAL,12,7);
   b.ball(0,4.802,.111,.291,.414,.337,bronze,M.METAL,11,8);
   b.ball(0,5.109,-.006,.29,.182,.294,shadow,M.METAL);
   b.post(.017,5.189,-.03,.122,.213,bronze,M.METAL);
   b.rod([0,4.701,.292],[0,4.101,.549],.194,.055,bronze,M.METAL);
   for(let q of [-1,1]){
    b.rod([q*.499,4.053,0],[q*.57,3.514,.391],.26,.403,bronze,M.METAL);
    b.rod([q*.57,3.54,.387],[0,3.945,.59],.395,.156,bronze,M.METAL);
   }
   label(b,atlas,'孔 子',0,1.189,1.326,1.54,.59,{color:0xe9bd73});
   anchor(b,s,'story',0,1,1.82,'读石座上的字',{title:'北图之前',text:'“学而时习之，不亦说乎？”\n\n穿过北图门前的路，就能找到樱花园。',range:3.4});
  });
  s.features.push({name:'第二图书馆',x:341,z:605,yaw,type:'building',w:47,d:22,h:20});
 });
}
function teachingBlocks(b,s,a) {
 // [name, east, south, facade width, depth, floors, finish, rotation]
 const list=[
  ['第十教学楼',429,517.5,60.1,18,6,'science',0,{tower:true}],

  ['化学楼',492,557,34,13.5,6,'science'],
  ['六区八栋',493,590,36,14.3,5,'cream',0,{eastTitle:true}],
  ['齐白石艺术馆',347,570,42.1,13.5,4,'cream',0,{hipped:true}],
  ['八珍楼',668,477.4,32.35,15.2,4,'science'],
  ['第四教学楼',879,1184,48.77,18.48,6,'cream'],
  ['第三教学楼',965,1298.8,42.27,16,5,'classic'],
  ['第二教学楼',845,1438,31.6,19.58,6,'library',0,{hipped:true}],
  ['第一教学楼',968.5,1435,40.62,20.08,6,'library',0,{hipped:true}],
  ['信息楼',856,1097,39.56,15.65,5,'silver'],
  ['音乐楼',967.09,1089,42.43,18.3,5,'cream',-PI*.5],

  ['资安楼',910,1086,38.47,16,6,'cream'],
  ['南体育馆',982.46,1137.15,10.46,28.41,2,'science',0,{floorHeight:5.76}],
  ['工程训练中心',772,1029.4,43.5,17.74,4,'science'],
  ['机电楼',721,1026,46.5,19,5,'silver'],
  ['计算机楼',866,1273,45.66,17.8,5,'science'],
  ['大学生活动中心',963.1,1235,33.01,17.9,4,'cream'],
  ['学术交流中心',765,1369,27.01,18.37,4,'cream'],
  ['博物馆',972,1349,35.33,16.4,5,'cream']
 ];
 for(const [name,x,z,w,d,h,style,yaw=0,opts={}] of list)block(b,s,a,name,x,z,w,d,h,style,yaw,opts);
}
// Five District, just south of the courts. The access drive faces the T junction.
function infirmary(b,s,a){
 b.at(191,0,824,PI,()=>{
   block(b,s,a,'校医院',0,0,31.2,14.2,4,'science',0,{noEntry:true,simple:true});
   const tile=0xe5e4d8,green=0x22756f;
   for(const side of [-1,1]){
     b.box(side*9.98,7.14,7.29,1.6,14.27,.46,tile,M.CERAMIC);
     for(let i=0;i<=4;i++)b.box(side*10.56,i*3.43+.23,7.51,10,.21,.81,0xf5efe5,M.WALL);
     planter(b,s,side*11,0,9.12,6.2,1.5,.68,0x748446);
     lamp(b,s,side*9.69,.087,13.92);
   }
   solid(b,s,0,7.1,7.84,9.17,14.2,1.68,tile,M.CERAMIC);
   windows(b,1,0,7.54,8.7,7.65,4.64,8,0x35616a);
   b.box(0,13.82,7.69,10.11,.263,2.82,green,M.METAL);
   b.box(0,11.69,8.77,8.5,2.82,.378,0xeeeade,M.WALL);
   label(b,a,'校 医 院',.91,11.73,8.998,5.16,1.59,{color:green});
   const cross=(x,y,z,w)=>{
     b.box(x,y,z,w,.333*w,.11,0xc2222d,M.WALL);
     b.box(x,y,z+.01,w/3,w,.11,0xc2222d,M.WALL);
   };
   cross(-2.83,11.76,9.04,1.87);
   b.face(0,2.17,8.715,7.81,3.69,0x315464,M.WINDOW,7,1.8);
   for(let i=-3;i<=3;i++)b.box(i*1.01,2.06,8.769,.074,3.27,.092,0xc1c6c0,M.METAL);
   b.box(0,1.39,8.826,7.33,.152,.061,green,M.METAL);
   b.box(0,4.52,10.14,13.94,.62,5.92,tile,M.WALL);
   b.box(0,4.45,13.15,13.98,.824,.174,green,M.METAL);
   label(b,a,'门  诊',0,4.45,13.25,1.83,.57,{bright:true});
   for(const k of [-1,1]){
     solid(b,s,k*5.86,2.18,12.24,.52,4.36,.57,0xb0b4ad,M.GRANITE,'column');
     b.box(k*3.35,4.189,11.5,2.16,.092,.234,0xffefd9,M.LAMP);
   }
   b.box(0,.225,10.27,13.76,.48,5.73,0xb9b5aa,M.GRANITE);
   deck(b,s,0,10.27,13.76,5.73,.465);
   stair(b,s,0,13.13,12.74,1.35,.465,3,0xc6c2b4);
   plaza(b,s,0,14.22,28,5.99,0xc5bfb0,M.TILE,.069,false);
   plot(b,s,0,11,30,10,'entry');
   b.at(-12.64,0,14.84,.38,()=>{
      solid(b,s,0,1.64,0,1.61,3.28,.33,green,M.METAL,'post');
      b.box(0,2.48,.185,1.48,1.48,.09,0xf0eee4,M.WALL);
      cross(0,2.49,.279,1.16);
      label(b,a,'校医院',0,1.28,.189,1.37,.417,{bright:true});
      label(b,a,'门诊入口',0,.76,.189,1.128,.268);
   });
 });
 s.light(191,3.96,812,1.2,0xfff0ce,11);
}

export function academic(b,s,a){
 s.reserve(907,990,17,15,.23,'lawn');
 s.reserve(502,607,31,19,0,'lawn');
 firstGym(b,s,a);
 foreignLanguages(b,s,a);fifthHall(b,s,a);engineering(b,s,a);
 geoscience(b,s,a);swimmingPool(b,s,a);dining(b,s,a);
 jinxiHall(b,s,a);
 photoNorth(b,s,a);liGroup(b,s,a);yifu(b,s,a);lifeScience(b,s,a);northLibrary(b,s,a);teachingBlocks(b,s,a);infirmary(b,s,a);
}

