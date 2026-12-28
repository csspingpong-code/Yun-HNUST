import {firstTrack,pitch} from './levels.js';
import {trackTerraces} from './terraces.js';
import {emblem} from './ornament.js';
import {M,UP} from './geo.js';
import {PI,TAU,abs,sin,cos,atan2,min,max,clamp,lerp,hypot,ellipse,tint,blend,rng,measure} from './math.js';
import {solid,plot,deck,anchor} from './space.js';
import {wallRail,label,stair,brass,stone,edge,iron} from './craft.js';

export const tracks=[
 firstTrack,
 {name:'第二田径场',x:267,z:704,r:19.9,straight:46.1,stand:false},
 {name:'第三田径场',x:1041,z:1057,r:19.6,straight:43.4,stand:true}
];
export function oval(radius,straight,n=36){
 const p=[];
 for(const k of [1,-1]){
  for(let i=0;i<=n;i++){
   const a=i*PI/n;
   p.push([radius*cos(a)*k,(straight*.5+radius*sin(a))*k]);
  }
 }
 return p;
}
export function sportsLight(b,s,x,z,turn){
 b.at(x,0,z,turn,()=>{
  const gray=0xa2a8a4;
  b.post(0,.05,0,.514,.87,0xb1aca3,M.GRANITE,10,.494);
  b.post(0,.838,0,.278,18.68,gray,M.METAL,11,.154);
  b.box(0,19.105,0,4.808,.197,.287,gray,M.METAL);
  b.box(0,19.366,-.18,4.39,1.95,.184,0x5a6267,M.METAL);
  for(let k=-3;k<=3;k++)for(let j=0;j<3;j++){
    const yy=18.681+j*.66;
    b.box(k*.641,yy,.135,.568,.512,.451,0x7b8888,M.METAL);
    b.box(k*.641,yy,.384,.493,.451,.051,0xfff9e3,M.LAMP);
  }
  b.detail(()=>{
   for(let i=0;i<47;i++)b.box(0,.8+i*.381,-.295,.511,.036,.129,gray,M.METAL);
   b.box(0,18.131,-.288,4.72,.053,1.37,gray,M.METAL);
  });
  const p=b.world(0,0);
  s.circle(...p,.497,b.frame.y+19.75,b.frame.y,'floodlight');
  const [a,c]=b.world(0,9);s.light(a,b.frame.y+18.53,c,1.13,0xfff6e7,31);
 });
}
function grandstand(b,s,a,width,large=true){
 const base=b.frame.y,rows=large?14:10,step=.817,rise=.367;
 const depth=rows*step,white=0xe9ece5,blue=0x2a7092,rail=0x245057;
 const blocks=6,bay=width/blocks,aisle=2.01,backH=(rows-1)*rise+.564;
 // The seven stair lanes and the six seat blocks share one local frame.
 // Keep a walkable cross-aisle behind the last row, clear of all masts.
 for(let i=0;i<rows;i++){
   const y=.51+i*rise,z=-i*step;
   b.box(0,y*.5-.05,z,width,y+.108,step+.004,0xa7a8a1,M.GRANITE);
   b.box(0,y,z,width,.082,step+.014,0xb2b3aa,M.WALL);
   for(let j=0;j<blocks;j++){
    const x=(j-(blocks-1)/2)*bay,w=bay-aisle;
    const isCentre=large&&(j===2||j===3);
    const color=isCentre?(i>=rows-3?0xb64332:0x63a9bd):i>rows-4?0x438aaa:0x3786a8;
    const count=Math.floor(w/.536),gap=w/count;
    b.box(x,y+.163,z-.08,w-.22,.249,.196,tint(blue,.68),M.METAL,.6);
    b.box(x,y+.298,z+.029,w,.084,.4,tint(color,.81),M.TARTAN);
    b.box(x,y+.486,z-.187,w,.349,.063,tint(color,.86),M.TARTAN,.7);
    b.detail(()=>{
     for(let k=0;k<count;k++){
      const t=x-w/2+(k+.5)*gap;
      b.box(t,y+.332,z+.038,gap-.021,.064,.416,color,M.TARTAN,.63);
      b.box(t,y+.537,z-.158,gap-.039,.334,.089,color,M.TARTAN,.83);
      b.box(t,y+.692,z-.161,gap-.105,.05,.077,tint(color,1.13),M.METAL);
      b.face(t,y+.503,z-.112,gap*.56,.065,tint(color,.88));
     }
    },2);
    // Physical riser with its own height. Even when a player jumps against
    // the side of a chair, there is no gap behind the backrest.
    const [px,pz]=b.world(x,z);
    s.obstacle(px,pz,w,.538,b.frame.yaw,base+y+.75,base-.1,'seating');
    if(i===0||i===Math.floor(rows/2)||i===rows-1)for(const side of [-1,1]){
      const t=x+side*(w*.5-.315);
      anchor(b,s,'sit',t,y+.48,z+.049,'坐在看台上',{yaw:b.frame.yaw-PI,seatY:base+y+.39,range:1.767,stadium:true});
    }
   }
   for(let j=0;j<=blocks;j++){
    const k=j===0?1:j===blocks?-1:0;
    const x=(j-blocks/2)*bay+k*aisle*.25,stairW=(k===0?aisle:aisle/2)-.033;
    if(i>0){
      b.box(x,y-.14,z+step*.753,stairW,.368,step*.495,0xadaea9,M.GRANITE);
      b.box(x,y+.037,z+step*.975,stairW-.046,.023,.03,0xded4bb,M.METAL);
    }
    b.box(x,y+.054,z+step*.46,stairW,.024,.055,0xe4d8ba,M.METAL);
   }
 }
 // Smooth the stair camera while keeping the collision surface at tread level.
 deck(b,s,0,-(rows-1)*step*.5,width,depth+.054,d=>base+.557+clamp(.5-d/((rows-1)*step))*rise*(rows-1),'stand');
 const rear=-depth-1.132;
 b.box(0,backH*.5,rear+.52,width,backH,2.069,0xd1d4cd,M.WALL);
 deck(b,s,0,rear+.52,width,2.14,backH,'stand');
 s.wall(b.world(-width*.5,rear-.45),b.world(width*.5,rear-.45),.16,base+backH+1.29,base-1,'rail');
 b.box(0,backH+1.096,rear-.45,width,.076,.092,rail,M.METAL);
 b.box(0,backH+.193,rear-.45,width,.069,.066,rail,M.METAL);
 b.box(0,backH-.029,rear-.585,width,.369,.275,0x467aa0,M.WALL);
 b.detail(()=>{
   const bars=Math.ceil(width/.156);
   for(let k=0;k<=bars;k++){
     const w=k%10===0?.069:.023;
     b.box((k/bars-.5)*width,backH+.55,rear-.45,w,1.078,w,rail,M.METAL);
   }
 });
 for(const q of [-1,1]){
  b.beam([q*width/2,.548,.382],[q*width/2,backH,-depth],.254,.277,stone,M.GRANITE);
  b.beam([q*width/2,1.488,.382],[q*width/2,backH+.94,-depth],.075,.078,rail,M.METAL);
  for(let j=0;j<rows;j++)b.box(q*width/2,.984+j*rise,-j*step,.056,1.086,.056,rail,M.METAL);
  b.box(q*width/2,backH+.94,rear+1.18,.084,.083,3.32,rail,M.METAL);
  s.wall(b.world(q*width/2,.28),b.world(q*width/2,rear-.45),.16,base+backH+1.11,base-1,'rail');
 }
 b.box(0,.143,.596,width,.273,.511,0xd3ccbe,M.GRANITE);
 deck(b,s,0,.607,width,.587,.279,'stand');
 // Rear facade facing the adjacent basketball court.
 b.at(0,0,rear-.561,PI,()=>{
   for(let j=-2;j<=2;j++){
    const x=j*width*.178;
    b.face(x,2.33,0,3.84,1.26,0x385976,M.WINDOW,4,1);
    b.box(x,1.684,.049,4.03,.098,.147,0x8d998f,M.GRANITE);
   }
 });
 const ribs=large?10:8,span=width/ribs,H=backH+4.2;
 const roofPoint=(i,t,v)=>{
  const x=lerp(-width/2,width/2,(i+t)/ribs);
  return [x,H+sin(t*PI)*(1.218+.66*v)+v*v*1.685+.223*sin(PI*v),lerp(rear-.96,4.74,v)];
 };
 for(let i=0;i<=ribs;i++){
  const x=width*(i/ribs-.5),mast=large?H+7.428:H+4.481;
  // Twin lattice masts visible in the photographs behind the membrane roof.
  for(let q of [-1,1]){
    b.post(x,backH,rear+q*.283,.09,mast-backH-.096,white,M.METAL,8,.061);
    b.rod([x,mast-.096,rear+q*.283],[x,mast+.13,rear],.062,.059,white,M.METAL,7);
  }
  const bays=Math.round((mast-backH)/1.471);
  for(let k=0;k<bays;k++){
    const t=lerp(backH,mast-.16,k/bays),u=lerp(backH,mast-.16,(k+1)/bays);
    const q=.279*(k%2?-1:1);
    b.rod([x,t,rear+q],[x,u,rear-q],.038,.038,white,M.METAL,5,false);
  }
  const [px,pz]=b.world(x,rear);
  s.obstacle(px,pz,.279,.737,b.frame.yaw,base+mast+.2,base,'mast');
  // Support arms join the truss overhead, well above the top step.
  b.rod([x,backH+2.81,rear+.277],[x,H-.15,-depth*.61],.117,.103,white,M.METAL,7);
  b.rod([x,mast,rear],[x,H+1.688,4.721],.035,.035,0x898e86,M.METAL,6,false);
  b.rod([x,mast,rear],[x,H+.173,rear-.96],.038,.039,0x999e96,M.METAL,6,false);
  for(let j=0;j<7;j++){
   const p=roofPoint(i,0,j/7),q=roofPoint(i,0,(j+1)/7);
   b.rod(p,q,.094,.095,white,M.METAL,7,false);
   b.rod([p[0],p[1]-.711,p[2]],[q[0],q[1]-.712,q[2]],.073,.074,white,M.METAL,6,false);
   b.rod([p[0],p[1]-.71,p[2]],q,.045,.045,white,M.METAL,5,false);
  }
  if(i===ribs)continue;
  for(let j=0;j<12;j++){
    const t=j/12,tt=(j+1)/12;
    for(let k=0;k<5;k++){
     const p=roofPoint(i,t,k/5),q=roofPoint(i,tt,k/5),d=roofPoint(i,t,(k+1)/5),v=roofPoint(i,tt,(k+1)/5);
     b.quad(d,v,q,p,0xf3eee4,M.WALL,[t*span,k*3,tt*span,k*3,tt*span,(k+1)*3,t*span,(k+1)*3]);
     if(k===4||k===0)b.rod(d,v,.063,.063,white,M.METAL,6,false);
     if(k===4){
       const top=d.map((u,l)=>l===1?u+.33:u),top2=v.map((u,l)=>l===1?u+.33:u);
       b.rod(top,top2,.053,.053,white,M.METAL,6,false);
       b.rod(top,d,.031,.031,white,M.METAL,5,false);
     }
    }
  }
  b.rod(roofPoint(i,0,1),roofPoint(i,1,1),.089,.089,white,M.METAL,6);
  b.rod([x,H*.94,-depth*.504],[x+span,H*.94,-depth*.504],.079,.079,white,M.METAL,6);
  b.box(x+span/2,H-1.127,-depth*.502,.722,.185,.472,0xfff4d7,M.LAMP);
  if(i%2){
    const [u,w]=b.world(x+span/2,-depth*.502);
    s.light(u,base+H-1.25,w,.8,0xffecd5,10.82);
  }
 }
 // Elevated press desk and banner leave the walkway clear.
 const signY=backH+2.962,signZ=rear+3.867;
 b.box(0,signY,signZ,width*.425,1.49,.155,0x15519c,M.WALL);
 for(const q of [-1,0,1])b.post(q*span,signY+.71,signZ,.049,1.118,white,M.METAL,7);
 if(large){

   b.box(0,signY,signZ+.08,3.16,3.16,.15,0x15519c,M.WALL);
   b.sign(0,signY,signZ+.172,3,3,emblem(a),0xffffff,M.SCREEN);
 }else label(b,a,'湖 南 科 技 大 学',0,signY,signZ+.086,width*.267,1.206,{face:'STXingkai,KaiTi,serif',color:0xfffcf2,bright:true,pixels:108});
 b.box(0,signY-.79,signZ,width*.431,.105,.17,white,M.METAL);
 s.obstacle(...b.world(0,signZ),width*.43,.16,b.frame.yaw,base+signY+.76,base+signY-.856,'banner');
 plot(b,s,0,-depth/2,width+1.58,depth+6.48,'stadium');
}


function goal(b,s,x,z,turn){
 b.at(x,0,z,turn,()=>{
   for(const q of [-1,1]){
     b.post(q*3.66,.123,0,.069,2.471,0xf8f8ed,M.METAL,10);
     b.beam([q*3.66,2.56,0],[q*3.66,1.91,-1.84],.068,.074,0xeaece1,M.METAL);
     b.post(q*3.66,.151,-1.84,.042,1.81,0xeceee3,M.METAL,7);
     b.beam([q*3.66,.16,0],[q*3.66,.16,-1.84],.064,.058,0xeaece1,M.METAL);
     s.circle(...b.world(q*3.66,0),.096,b.frame.y+2.63,b.frame.y,'goal');
   }
   b.rod([-3.66,2.588,0],[3.66,2.588,0],.073,.073,0xfffef1,M.METAL,10);
   b.detail(()=>{
    for(let j=0;j<=35;j++){
     const x=(j/35-.5)*7.32;
     b.beam([x,2.566,0],[x,1.921,-1.84],.013,.014,0xe6e2ca);
     b.beam([x,1.921,-1.84],[x,.153,-1.84],.013,.014,0xe6e2ca);
    }
    for(let j=0;j<=9;j++){
     const y=.152+j*.199;
     b.box(0,y,-1.84,7.312,.012,.012,0xeeeccf);
     for(let k of [-1,1])b.box(3.66*k,y,-.92,.014,.013,1.84,0xedeacf);
    }
   });
 });
}
function field(b,s,a,track,id){
 const {r,straight,x,z,stand,base=0}=track;
 const lane=1.021,count=8,r0=r+lane*count,{width:w,half}=pitch(track);
 const path=oval(r+lane*4,straight);
 plot(b,s,0,0,r0*2+4.8,straight+r0*2+4.2,'track');
 b.poly(oval(r0+.68,straight),.034,0xd1c7ae,M.TILE);
 b.poly(oval(r0+.311,straight),.069,0xa84938,M.TARTAN);
 b.poly(oval(r,straight),.097,track===firstTrack?0x978151:0x4e8536,M.TARTAN);
 deck(b,s,0,0,r0*2,straight+r0*2,.093,'track');
 for(let k=0;k<=count;k++)b.strip(oval(r+k*lane,straight),k===0||k===count?.109:.055,.106,0xffeee2,M.LINE,true);
 const line=0xf4eee1,l=.093;
 for(let i=0;i<14;i++){
   const d=half*2/14;
   b.floor(0,.115,-half+d*(i+.5),w,d+.003,i%2?0x598b40:0x63944a,M.TARTAN);
 }
 b.floor(0,.123,0,w,.107,line,M.LINE);
 b.strip(ellipse(0,0,13,13,48),l,.123,line,M.LINE,true);
 b.post(0,.112,0,.173,.02,line,M.LINE,16);
 for(const q of [-1,1]){
   b.floor(w*q*.5,.123,0,l,half*2,line,M.LINE);
   b.floor(0,.123,q*half,w,l,line,M.LINE);
   b.floor(0,.123,q*(half-12.3),w*.771,l,line,M.LINE);
   b.floor(0,.123,q*(half-4.807),w*.41,l,line,M.LINE);
   b.post(0,.111,q*(half-8.9),.145,.02,line,M.LINE,12);
   for(const k of [-1,1]){
    b.floor(k*w*.3855,.123,q*(half-6.15),l,12.3,line,M.LINE);
    b.floor(k*w*.205,.123,q*(half-2.4035),l,4.807,line,M.LINE);
    b.post(q*w*.5,.127,k*half,.033,1.55,0xe4dfcc,M.METAL,8);
    b.face(q*w*.5+.197,1.44,k*half,.395,.281,0xffc73a,M.FLAG,1,1);
   }
   goal(b,s,0,q*half,q<0?0:PI);
   s.wall(b.world(-3.66,q*(half+1.84)),b.world(3.66,q*(half+1.84)),.071,base+2.16,base,'net');
   for(const side of [-1,1])s.wall(b.world(3.66*side,q*half),b.world(3.66*side,q*(half+1.84)),.063,base+2.3,base,'net');
   b.floor(q*(r+lane*4),.119,straight*.464,lane*8,.139,line,M.LINE);
   for(let k of [-1,1]){
     if(track===firstTrack)b.at(0,-base,0,0,()=>sportsLight(b,s,q*35.231,k*(straight/2+12.29),atan2(-q,-k)));
     else sportsLight(b,s,q*(r0+2.34),k*(straight/2+6.41),atan2(-q,-k));
   }
 }
 for(let i=0;i<8;i++){
   const x=-(r+.51+i*lane);
   let tex=a.text(String(i+1),{font:'Arial',h:78,w:55});
   b.quad([x-.305,.134,straight*.464+1.83],[x+.303,.134,straight*.464+1.83],[x+.303,.134,straight*.464+.53],[x-.305,.134,straight*.464+.53],line,M.PRINT,[tex[0],tex[1],tex[0]+tex[2],tex[1],tex[0]+tex[2],tex[1]+tex[3],tex[0],tex[1]+tex[3]],UP);
 }
 if(stand)b.at(-r0-3.81,0,0,PI/2,()=>grandstand(b,s,a,id===0?63.241:48.1,id===0));
 // North goal has a live ball. A timed lap can be started from lane four.
 const ball={x,z:z-half+12.34,homeX:x,homeZ:z-half+12.34,r:.218,goal:z-half,id,half,track,speed:0,vy:0,vx:0,vz:0,y:base+.345};
 ball.prompt=s.interact('ball',x,ball.z,ball.y,'射门',{range:3.2,ball,omni:true});
 s.balls.push(ball);
 const start=b.world(-r-4.1,straight*.4);
 const curve=measure(path.map(([u,v])=>[u+x,v+z]),true);
 // Start the lap running north along the western straight.
 const lap={x:start[0],z:start[1],name:track.name,track,path:curve,id};
 s.laps.push(lap);s.interact('lap',lap.x,lap.z,base+1.1,'开始跑道计时',{range:4.72,lap,omni:true});
 b.at(-r-1.21,.118,straight*.4,PI*.5,()=>{
  s.circle(...b.world(0,0),.101,base+1.9,base,'timer');
  s.obstacle(...b.world(0,0),1.5,.16,b.frame.yaw,base+1.991,base+1.34,'timer');
  b.box(0,.925,0,.08,1.85,.08,iron,M.METAL);
  b.box(0,1.55,0,1.51,.651,.133,0x153b3d,M.METAL);
  label(b,a,'计时起点',0,1.55,.079,1.304,.438,{bright:true});
  b.at(0,0,0,PI,()=>label(b,a,'计时起点',0,1.55,.079,1.304,.438,{bright:true}));
 });
 s.features.push({type:'field',name:track.name,x,z,w:r0*2,d:straight+r0*2});
}


function hoop(b,s,x,z,turn,full){
 b.at(x,.09,z,turn,()=>{
   const blue=0x285b76;
   b.box(0,.157,-.419,.885,.319,1.529,blue,M.METAL);
   b.box(0,1.766,0,.231,3.373,.22,blue,M.METAL);
   b.beam([0,2.832,0],[0,3.45,1.35],.19,.165,blue,M.METAL);
   b.box(0,3.387,1.341,1.809,1.096,.061,0xeae9e0,M.WALL);
   b.face(0,3.38,1.386,.652,.497,0xab4530);
   b.face(0,3.382,1.398,.548,.383,0xeeeadc);
   b.ring(0,3.088,1.662,.235,.022,0xd4411d,M.METAL,16,5);
   if(full)b.detail(()=>{
    for(let i=0;i<12;i++){
     let a=i*TAU/12;
     b.rod([sin(a)*.235,3.07,1.662+cos(a)*.235],[sin(a+.31)*.148,2.724,1.662+cos(a+.31)*.148],.011,.011,0xe1dcca,M.WOOD,3,false);
    }
   });
   s.circle(...b.world(0,0),.269,3.5,0,'post');
   s.obstacle(...b.world(0,-.42),.894,1.539,b.frame.yaw,.48,0,'hoop');
 });
}
function courts(b,s,x,z,n,m){
 const w=n*15.09,d=m*27.3;
 plot(b,s,x,z,w+1.5,d+1.5,'sports');deck(b,s,x,z,w,d,.086,'track');
 b.floor(x,.055,z,w+1,d+1,0xb95641,M.TARTAN);
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
   const u=x+(j+.5-n/2)*15.09,v=z+(i+.5-m/2)*27.3;
   b.at(u,0,v,0,()=>{
    b.floor(0,.082,0,13.61,25.662,0x388477,M.TARTAN);
    const c=0xf7f2d9;
    b.floor(0,.09,0,13.55,.082,c);
    b.strip(ellipse(0,0,3.45,3.45,18),.097,.093,c,0,true);
    for(const k of [-1,1]){
     b.floor(k*6.772,.093,0,.085,25.62,c);
     b.floor(0,.093,k*12.781,13.542,.081,c);
     b.floor(0,.105,k*10.26,4.348,5,0xb95742,M.TARTAN);
     b.strip(ellipse(0,7.73*k,3.57,3.57,20),.083,.114,c,0,true);
     b.strip(ellipse(0,10.64*k,11.14,10.77,32).filter(q=>abs(q[1])<13),.083,.101,c);
     hoop(b,s,0,k*12.906,k<0?0:PI,i===0);
    }
   });
 }
 s.features.push({type:'court',name:'篮球场',x,z,w,d});
}
export function sports(b,s,a){
 s.balls=[];s.laps=[];
 for(let i=0;i<tracks.length;i++){
  const t=tracks[i];b.at(t.x,t.base||0,t.z,0,()=>field(b,s,a,t,i));
 }
 trackTerraces(b,s);
 pondPerimeter(b,s);
 courts(b,s,391,425,1,3);courts(b,s,264,775,5,1);courts(b,s,780,1162,2,2);
 courts(b,s,972,1488,2,2);courts(b,s,965.39,1033.75,2,2);
}


// Keep the separate railing along the pond west of the sunken track.
function pondPerimeter(b,s){
 const green=0x194c4e,cream=0xe0dccd,blue=0x275964;
 function section(u,v){
   const heading=atan2(v[0]-u[0],v[1]-u[1]),d=hypot(v[0]-u[0],v[1]-u[1]);
   s.wall(u,v,.432,1.62,-1,'rail');
   b.at(u[0],0,u[1],heading,()=>{
     b.box(0,.283,d/2,.453,.693,d,cream,M.TILE);
     b.box(0,.639,d/2,.504,.087,d+.01,0xcec8b9,M.GRANITE);
     b.box(0,1.512,d/2,.096,.079,d,green,M.METAL);
     b.box(0,.809,d/2,.069,.06,d,green,M.METAL);
     const n=Math.ceil(d/2.57);
     for(let j=0;j<=n;j++)b.box(0,1.116,d*j/n,.123,.982,.123,blue,M.METAL);
     b.detail(()=>{
       for(let j=0;j<n*13;j++)b.box(0,1.163,d*(j+.5)/(n*13),.032,.701,.032,green,M.METAL);
       for(let j=1;j<4;j++)for(const side of [-1,1])b.box(side*.227,j*.151,d/2,.003,.012,d,0xb1afa7,M.WALL);
     });
   });
 }
 const pts=[[381,454],[381,466],[389,476],[402,481.2],[413,483]];
 for(let j=1;j<pts.length;j++)section(pts[j-1],pts[j]);
 b.at(432,.051,488.654,.05,()=>{
   // Camera mast and small time display.
   b.post(0,0,0,.255,.636,0x958f7a,M.GRANITE,10);
   b.post(0,.423,0,.121,14.62,0xb2b6b1,M.METAL,9,.082);
   b.box(0,13.996,0,.832,.093,.115,0x797e7d,M.METAL);
   for(const q of [-1,1]){
     b.box(q*.336,14.533,0,.154,1.34,.271,0xbcc4bc,M.METAL);
     b.rod([0,11.06,0],[q*.66,11.19,-.02],.034,.034,whiteMetal,M.METAL,6);
     b.box(q*.63,11.24,0,.228,.233,.495,0xc8ccc7,M.WALL);
   }
   s.circle(...b.world(0,0),.259,15.1);
 });
}
const whiteMetal=0xd5d7d1;

