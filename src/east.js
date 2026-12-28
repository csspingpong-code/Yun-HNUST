import * as T from 'three';
import {eastPavilion} from './gates.js';
import {M} from './geo.js';
import {PI,TAU,sin,cos,atan2,clamp,lerp,min,max,hypot,dist,ceil,floor,tint,rng} from './math.js';
import {deck,anchor,plot,solid} from './space.js';
import {stair,plaza,label,wallRail,planter,lamp,brass,edge,stone} from './craft.js';

function letters() {
 const block=pts=>new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
 const H=block([[0,0],[0,5.4],[1.22,5.4],[1.22,3.32],[3.02,3.32],[3.02,5.4],[4.24,5.4],[4.24,0],[3.02,0],[3.02,2.12],[1.22,2.12],[1.22,0]]);
 const N=block([[0,0],[0,5.4],[1.18,5.4],[3.19,2.15],[3.19,5.4],[4.36,5.4],[4.36,0],[3.2,0],[1.18,3.28],[1.18,0]]);
 const U=new T.Shape();
 U.moveTo(0,5.4);U.lineTo(1.24,5.4);U.lineTo(1.24,2.06);
 U.bezierCurveTo(1.24,.78,3.18,.78,3.18,2.06);U.lineTo(3.18,5.4);U.lineTo(4.42,5.4);U.lineTo(4.42,2.01);
 U.bezierCurveTo(4.42,-.81,0,-.81,0,2.01);U.closePath();
 const S=new T.Shape();
 S.moveTo(4.14,3.9);
 S.bezierCurveTo(4.08,6.02,.195,6.005,.096,3.992);
 S.bezierCurveTo(-.012,2.04,2.923,2.49,2.932,1.565);
 S.bezierCurveTo(2.932,.85,1.283,.803,1.193,1.793);
 S.lineTo(0,1.793);
 S.bezierCurveTo(.065,-.8,4.21,-.556,4.194,1.651);
 S.bezierCurveTo(4.19,3.614,1.352,3.153,1.352,4.02);
 S.bezierCurveTo(1.352,4.617,2.856,4.626,2.926,3.9);
 S.closePath();
 const T0=block([[0,5.4],[4.16,5.4],[4.16,4.28],[2.71,4.28],[2.71,0],[1.45,0],[1.45,4.28],[0,4.28]]);
 return [[H,4.24],[N,4.36],[U,4.42],[S,4.2],[T0,4.16]];
}
export function eastGate(b,s,atlas){
 // Local +Z is east. The red U is aligned with the short staircase, as in the photographs.
 b.at(1066,0,836,PI*.5,()=>{
  const glyphs=letters(),gap=1.11;
  const length=glyphs.reduce((t,[,w])=>t+w,0)+4*gap;
  const base=1.09;
  plot(b,s,0,0,36,13,'letters');
  b.box(0,.346,0,length+2,.78,3.14,0x5f5a50,M.GRANITE,.69);
  b.box(0,.769,0,length+2.3,.118,3.47,0xbfb7a6,M.GRANITE);
  b.box(0,.894,0,length+.83,.146,1.123,0x595851,M.GRANITE);
  b.box(0,1.01,0,length+.53,.121,.968,0xb6af9e,M.METAL);
  deck(b,s,0,0,length+2.2,3.5,.845);
  stair(b,s,0,1.71,6.18,2.5,.842,5,0xc3b9a4,true);
  b.at(0,0,0,PI,()=>stair(b,s,0,1.71,5.6,2.3,.842,5,0xb5afa1));
  let left=-length*.5;
  glyphs.forEach(([shape,w],i)=>{
    const c=i===2?0xb31319:0xf6f6ec;
    b.fromThree(new T.ExtrudeGeometry(shape,{depth:.62,bevelEnabled:true,bevelSegments:3,bevelSize:.054,bevelThickness:.045,curveSegments:28}),left,base,-.31,c);
    const [x,z]=b.world(left+w*.5,0);
    s.obstacle(x,z,w+.16,1.04,b.frame.yaw,6.55,0,'letter');
    s.shadow(x,z,w+.15,1.35,.65,b.frame.yaw,1.68);
    for(const t of [-1,1]) {
     b.box(left+w/2,.881,t*1.18,.66,.088,.175,0x4e503f,M.METAL);
     b.box(left+w/2,.928,t*1.18,.581,.025,.134,0xffebba,M.LAMP);
    }
    s.light(x+1.12,1.76,z,.91,0xffe1b0,5);
    left+=w+gap;
  });
  // Low banks frame the monument and meet the pavement on each side.
  for(let side of [-1,1])for(const dir of [-1,1]){
   let a=side*3.28,d=side*(length/2+1.1),e=side*(length/2+5);
   const p=[a,.815,dir*1.577],q=[d,.815,dir*1.577],r=[e,0,dir*6.28],t=[a,0,dir*6.28];
   b.quad(p,q,r,t,0x90a04c,M.LAWN,[0,0,11,0,15,5,0,5],[0,.987,.17*dir]);
   b.tri(q,[e,0,0],r,0x90a04c,M.LAWN,[0,0,4,0,4,6],[side*.2,.97,.14*dir]);
   b.tri(q,[d,.815,0],[e,0,0],0x90a04c,M.LAWN,[0,0,0,1.58,5,1.58],[side*.2,.97,0]);
   deck(b,s,(a+d)*.5,dir*3.89,Math.abs(d-a),4.81,z=>clamp((2.394-z*dir)/4.71)*.81,'grass');
  }
  for(const dir of [-1,1]) {
    b.beam([dir*3.19,.79,1.54],[dir*3.19,.02,6.22],.22,.231,edge,M.GRANITE);
    b.beam([dir*3,.79,-1.54],[dir*3,.03,-6.22],.22,.231,edge,M.GRANITE);
  }
  plaza(b,s,0,41.55,6.26,75.82,0xddcfb4,M.TILE,.081);
  plaza(b,s,0,13.91,48,5.81,0xd5c7b0,M.TILE,.084);
  plaza(b,s,0,-16.05,5.6,24.81,0xcbc0aa,M.TILE,.078);
  plaza(b,s,0,-26.4,58.5,4.53,0xc8c2ad,M.TILE,.081,false);
  for(let j of [-1,1]){
    for(let i of [12,35,58,78])lamp(b,s,j*23.35,.055,i,0);
    for(let i of [19,44,67]) {
      const [x,z]=b.world(j*19.93,i);
      s.benches.push({x,z,yaw:j<0?0:PI,y:.08});
    }
  }
  anchor(b,s,'story',-4.05,.96,5.4,'读东门寄语',{title:'从这里出发',text:'把第一张照片留给东门的红色 U。往西穿过草坪，沿湖走到冠亭。天快黑的时候，湖边的灯会一盏盏亮起来。',range:3.75});
  b.at(-4.05,0,5.4,-.26,()=>{
    solid(b,s,0,.5,0,.86,.99,.145,0x534f45,M.METAL,'sign');
    b.box(0,1,0,.94,.045,.2,0xce9953,M.METAL);
    label(b,atlas,'东门草坪',0,.79,.084,.76,.21,{color:0xffe7b9,pixels:48});
    label(b,atlas,'H N U S T',0,.53,.084,.57,.09,{color:0xffe7b9,pixels:40,face:'Georgia'});
  });
 });
 eastPavilion(b,s,atlas);
 // Gate piers, narrow turnstiles, security kiosk and timber battens.
 b.at(1145,0,822,PI*.5,()=>{
  plaza(b,s,0,0,42,17,0xcac8b8,M.TILE,.065);
  for(const side of [-1,1]){
   solid(b,s,side*24.2,2.48,0,1.35,4.96,1.7,0x9b7b60,M.GRANITE,'pier');
   b.box(side*24.2,5,0,1.87,.185,2.12,0xe0dcce,M.GRANITE);
   for(let i=0;i<4;i++)solid(b,s,side*(11.12+1.32*i),.54,-.44,.135,1.08,.136,0x85755a,M.METAL,'turnstile');
  }
  solid(b,s,.38,1.53,-.8,4.42,3.02,3.74,0xa9a599,M.WALL,'kiosk');
  b.box(.38,1.86,-.8,4.48,1.29,3.83,0x426a7e,M.WINDOW);
  b.box(.38,3.22,-.81,5.88,.39,4.65,0xbdb4a5,M.METAL);
  label(b,atlas,'湖南科技大学',.38,2.77,1.081,3.66,.52,{color:0x542524});
 });
}

