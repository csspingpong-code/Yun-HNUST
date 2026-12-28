import {M,UP} from './geo.js';
import {PI,TAU,sin,cos,min,max,abs,floor,atan2,lerp,clamp,tint,blend,rng,dist,rectPoly,oriented,inRect} from './math.js';
import {solid,plot,deck} from './space.js';
import {stair,plaza,hip,planter,label,lamp,stone,edge,brass,iron} from './craft.js';
import {block,looks} from './buildings.js';
import {outline,roads,byRoad,ground,lakeAt,insideCampus} from './plan.js';
import {addTree} from './flora.js';

// Residence courts follow the eight labelled groups on the campus index. The
// precise count of rooms and individual floor plans are intentionally compressed.
const groups=[
 ['一区',[[981,1463,29,10],[1021,1456,34,11],[1022,1476,34,11],[1025,1496,36,11],[1024,1516,31,10],[972,1543,33,11],[987,1559,41,10]]],
 ['二区',[[804,1343,31,10,1.57],[804,1381,29,10,1.57],[765,1336,28,11],[762,1392,34,11],[762,1423,33,11],[759,1443,35,11],[756,1463,39,10],[749,1483,45,11],[741,1504,55,12],[730,1525,68,12],[721,1543,76,10],[803,1435,38,11,1.57],[803,1484,42,11,1.57],[806,1533,33,10,1.57]]],
 ['三区',[[966,1192,31,12],[966,1261,32,12],[987,1377,33,11],[1023,1276,39,11],[1027,1298,40,11],[1019,1317,31,10]]],
 ['四区',[[1022,913,34,10,.28],[1015,946,26,11],[1015,967,26,11],[1015,985,25,10],[1055,902,34,10,.06],[1015,1146,28,12]]],
 ['五区',[[237,815,18,8],[231,832,21,10],[232,851,21,10],[232,881,21,10],[231,903,21,11],[275,815,30,10],[273,833,30,11],[274,851,31,11],[273,882,32,11],[271,902,31,11],[190,843,29,10],[195,883,20,12],[198,906,19,11],[342,821,31,12],[340,855,30,10],[341,877,30,11],[396,822,31,11],[396,856,31,11],[396,876,31,11],[396,911,33,10]]],
 ['六区',[[270,569,42,12],[273,588,43,12],[270,607,43,12],[269,627,41,10],[175,667,39,11],[177,686,36,10],[179,706,34,10],[181,726,30,10],[183,746,28,10],[184,766,29,10],[185,785,30,10],[221,612,37,11,1.56],[146,659,26,11,1.57],[134,632,37,11]]],
 ['七区',[[266,331,49,10],[264,358,44,10],[265,376,42,10],[267,393,43,9],[268,410,41,10],[271,429,35,10],[278,450,24,10],[343,359,47,11],[344,377,46,11],[342,389,44,8]]],
 ['八区',[[451,855,34,11],[451,876,34,11],[453,911,36,11],[510,857,33,11],[510,877,34,10],[720,473,21,10],[747,502,30,10],[718,524,21,10],[758,527,29,11],[733,541,26,10],[776,548,32,11],[742,561,19,10],[788,568,25,9],[765,590,21,10],[806,597,26,10],[769,608,22,10],[817,615,25,10],[788,634,34,10],[795,653,35,10],[811,671,33,10],[826,707,27,10],[847,725,30,11],[856,743,31,11],[877,760,37,11]]]
];
function overlaps(s,x,z,w,d,yaw=0,pad=.67,ignoreRoad=false){
 const volume=oriented(x,z,w,d,yaw);
 for(let u=-w/2;u<=w/2+1;u+=2.11)for(let v=-d/2;v<=d/2+1;v+=2.11){
   const a=x+u*volume.c+v*volume.s,b=z+v*volume.c-u*volume.s;
   if(!insideCampus(a,b)||lakeAt(a,b)||(!ignoreRoad&&byRoad(a,b,pad)))return true;
   for(const o of s.plots.get(a,b))if(inRect(o,a,b,pad))return true;
 }
 return false;
}
function residences(b,s,a) {
 const R=rng(801);
 const fits=[];
 for(const [name,rows] of groups) {
  let i=0;
  for(let [x,z,w,d,yaw=0] of rows){
    const candidates=[[0,0],[-1.48,0],[1.42,0],[0,-1.88],[0,1.93],[0,3.48],[2.3,-1.47],[0,-3.72],[-4,-1.19]];
    let pt;
    for(const f of [1,.92,.81]) {
      pt=candidates.find(([u,v])=>!overlaps(s,x+u,z+v,w*f,d,yaw,.31));
      if(pt){w*=f;break}
    }
    if(!pt)continue;
    x+=pt[0];z+=pt[1];i++;
    const style=name==='八区'&&x>660?'rose':'dorm';
    const h=style==='rose'?7:(R.chance(.17)?7:6);
    block(b,s,a,'',x,z,w,d,h,style,yaw,{simple:true,noEntry:true,dorm:true,hipped:style==='rose',floorHeight:3.03,baseColor:R.pick([0xf0e8d1,0xe2d8c5,0xd7d3c2])});
    b.at(x,0,z,yaw,()=>{
     b.box(0,1.578,d*.5+.48,3.791,3.15,.79,0x70766e,M.GRANITE);
     b.face(0,1.427,d*.5+.89,2.217,2.817,0x2d5158,M.WINDOW,2,1.32);
     b.box(0,3.122,d*.5+.84,4.75,.21,1.86,style==='rose'?0xd1a184:0xeee6d2,M.WALL);
     b.box(0,.085,d*.5+1.19,4.884,.17,1.331,0xa1a097,M.GRANITE);
     b.detail(()=>{
      const sign=a.text(name+' · '+String(name==='六区'&&i>=8?i+1:i).padStart(2,'0'),{bg:'#295c66',font:'Microsoft YaHei,sans-serif',h:40,w:196});
      b.sign(0,2.79,d*.5+.914,1.944,.403,sign,0xfffdeb,M.SCREEN);
      b.box(0,2.955,d*.5+1.347,.525,.11,.132,0xffe8bb,M.LAMP);
     });
     s.light(...b.local(0,2.835,d*.5+1.45),.58,0xffd38d,5.61);
    });
    s.features.push({type:'residence',name:name+'宿舍',x,z,w,d,yaw,h:h*3.03});
  }
  fits.push(i);
 }
 s.residences=fits;
 const halls=[
  ['一食堂',843,1473,27,13],
  ['四食堂',1017,871,18,14],['五食堂',324,913,38,14],['六食堂',169,622,35,14],
  ['七食堂',344,382,40,15],['学苑餐厅',455,826,28,11]
 ];
 for(const [name,x,z,w,d] of halls){
  let found=false;
  for(let radius=0;radius<=36&&!found;radius+=4)for(let angle=0;angle<TAU&&!found;angle+=PI/6){
    const u=x+sin(angle)*radius,v=z+cos(angle)*radius;
    if((u>1015&&v<885&&v>784)||(u>869&&u<938&&v>1442)||overlaps(s,u,v,w+1.2,d+8))continue;
    block(b,s,a,name,u,v,w,d,3,'cream',0,{hipped:true});found=true;
  }
 }
}
function northGate(b,s,atlas){
 s.reserve(563,859,35,19,0,'lawn');
 b.at(563.4,0,876,.06,()=>{
  plaza(b,s,0,0,42.111,16.43,0xb4b2a6,M.TILE,.071);
  const tile=0xddd9cc;
  for(const q of [-1,1]){
    const x=q*11.8;
    solid(b,s,x,7.45,0,3.7,14.9,3.4,tile,M.CERAMIC,'gate');
    for(let i=-8;i<=8;i++){
      const rise=1.15-Math.sqrt(Math.max(0,1-(i/8)**2));
      b.box(x+i*.217,14.89+rise/2,0,.22,rise,3.4,tile,M.CERAMIC);
    }
    for(const side of [-1,1]){
      const curve=t=>[q*(11.79+side*6.85*t*t),12.7-7.61*t,0];
      for(let j=0;j<20;j++)b.beam(curve(j/20),curve((j+1)/20),3.71,.96,tile,M.CERAMIC);
    }
    for(const z of [-1.718,1.718]){
      b.box(x,12.66,z,2.6,.2,.059,0x918b80,M.GRANITE);
      for(let i=0;i<5;i++)b.box(x,9.2+i*.35,z,1.65,.091,.063,0x847869,M.METAL);
    }
    for(let i=0;i<4;i++){
      const u=q*(6.7+i*.88);
      solid(b,s,u,.58,0,.14,1.1,.14,iron,M.METAL,'post');
      b.post(u,.84,0,.11,.14,0xffc344,M.LAMP,9);
    }
    s.light(...b.local(x,4.7,-2),1.1,0xffe6ba,11);
  }
  b.box(0,5.28,0,20.41,.79,2.86,tile,M.CERAMIC);
  label(b,atlas,'湖南科技大学',0,5.31,1.451,6.1,.68,{color:0x873428});
  b.at(0,0,0,PI,()=>label(b,atlas,'北　门',0,5.28,1.45,3,.65,{color:0x863c2b}));
  b.at(16.12,0,-3.36,PI,()=>{
    solid(b,s,0,1.72,0,8.3,3.44,4.6,tile,M.CERAMIC,'gate');
    for(const x of [-2.53,0,2.53]){
      b.face(x,1.63,2.33,2.19,x?1.67:2.94,0x283849,M.WINDOW,3,2);
      b.box(x,2.5,2.39,2.3,.08,.17,iron,M.METAL);
    }
    b.box(0,3.51,0,8.67,.83,5.06,0x153a72,M.METAL);
    label(b,atlas,'公安警务室   POLICE',0,3.53,2.56,6.88,.53,{bright:true});
    b.box(0,2.86,2.46,6.8,.4,.12,0x191d26,M.METAL);
    label(b,atlas,'平安校园　文明出行',0,2.87,2.55,4.88,.285,{color:0xff4027,bright:true});
  });
 });
}
function gardenStone(b,s,atlas){
 b.at(394,0,703,1.3,()=>{
  const R=rng(2651);
  const rings=[[-.067,1.89,.974,.09],[.311,1.71,.921,-.021],[1.456,1.77,.897,.045],[2.62,1.52,.72,-.02],[3.54,1.13,.617,-.14],[4.015,.775,.477,-.092],[4.23,.22,.183,.17]];
  const row=rings.map(([y,w,d,u],j)=>Array.from({length:12},(_,i)=>{
    const a=i*TAU/12;return [u+w*sin(a)*R(.92,1.07),y+R(-.117,.114),i<3||i>9?d*.9+.01*cos(a):d*cos(a)*R(.94,1.13)]
  }));
  for(let i=0;i<6;i++)for(let j=0;j<12;j++){
    const a=row[i][j],q=row[i][(j+1)%12],r=row[i+1][(j+1)%12],v=row[i+1][j];
    b.quad(a,q,r,v,tint(0xc4a77d,R(.92,1.08)),M.WALL,[a[0],a[1],q[0],q[1],r[0],r[1],v[0],v[1]],null,[.77,.82,1,.93]);
  }
  const p=b.world(0,0);s.circle(...p,1.501,4.351,0,'stone');
  s.shadow(...p,6.33,5.05,.85,0,1,true);s.reserve(...p,4.82,3.251,0,'stone');
  for(let i=0;i<3;i++)b.sign(.14,3.26-i*.74,.71+i*.103,.67,.69,atlas.text('樱花园'[i],{h:96,font:'KaiTi'}),0xd62724);

 });
}
function horizon(b,s) {
 const R=rng(432);
 // Façade bands in the surrounding neighbourhood catch evening light.
 for(let i=0;i<outline.length;i++) {
   const a=outline[i],u=outline[(i+1)%outline.length],l=dist(a,u);
   for(let j=0;j<l;j+=R(29,75)){
    const m=R(87,241);
    let x=lerp(a[0],u[0],j/l)+m*(u[1]-a[1])/l,z=lerp(a[1],u[1],j/l)-m*(u[0]-a[0])/l;
    if(insideCampus(x,z)||R.chance(.28))continue;
    const w=R(21,43),d=R(12,22),h=R(23,57);
    if([[-1,-1],[1,-1],[-1,1],[1,1]].some(([f,g])=>insideCampus(x+w*f,z+d*g)))continue;
    const col=R.pick([0xe1dac8,0xbac7c5,0xcab89c,0xb3aca1]);
    b.at(x,-1,z,R(-.08,.04),()=>{
     b.box(0,h*.5,0,w,h,d,col,M.WALL);
     b.box(0,h+.237,0,w+1,.371,d+1,0xb0aa99);
     b.box(0,h+1.37,0,7,2.171,7,0xb5b0a0,M.WALL);
     for(let k=0;k<4;k++)b.at(0,0,0,k*PI/2,()=>{
      const ww=k%2?d:w,dd=k%2?w:d;
      b.face(0,h*.5,dd*.5+.05,ww-2.24,h-2.67,0x3f5963,M.WINDOW,Math.round(ww/2),Math.round(h/3.27));
      for(let i=1;i<h/3.27;i++)b.face(0,i*3.27,dd*.5+.128,ww,.88,col,M.WALL);
     });
    });
   }
 }
}
import {seventhGate} from './gates.js';
export function districts(b,s,a) {
 seventhGate(b,s,a);
 northGate(b,s,a);
 gardenStone(b,s,a);
 residences(b,s,a);
 horizon(b,s);
}

