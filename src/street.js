import * as T from 'three';
import {M,makeGeometry} from './geo.js';
import {PI,TAU,abs,min,max,sin,cos,atan2,lerp,dist,clamp,measure,roundPath,ellipse,sq,rng,tint,blend,oriented,inRect} from './math.js';
import {northDrive,lideDrive,xuefuRoad,eastDrive,roads,outline,lakes,mingWalk,pondWalk,byRoad,lakeAt,ground,insideCampus} from './plan.js';
import {anchor,solid,deck,plot} from './space.js';
import {lamp,wallRail,plaza,label,iron,edge,stone,brass,mottoLamp} from './craft.js';
import {addTree} from './flora.js';
import {pool,gymBoard} from './levels.js';
import {xiaolan} from './xiaolan.js';
import {cycles,parkCycle} from './cycles.js';

const frame=0x235051,navy=0x174958;
function benchModel(b) {
 for(let k of [-1,1]) {
  b.box(k*.774,.208,.08,.138,.39,.591,0x434742,M.METAL);
  b.box(k*.774,.076,.067,.244,.109,.729,0x707474,M.GRANITE);
  b.beam([k*.774,.208,-.115],[k*.774,.983,-.324],.085,.09,iron,M.METAL);
  b.rod([k*.849,.713,-.224],[k*.849,.681,.303],.042,.042,iron,M.METAL,6);
  b.post(k*.849,.36,.264,.038,.34,iron,M.METAL,6);
 }
 for(let i=0;i<5;i++){
  b.box(0,.441,.336-i*.122,1.99,.097,.108,i%2?0x9d5b34:0xb67443,M.WOOD);
  if(i<3)b.box(0,.617+i*.138,-.139-i*.045,1.966,.12,.071,i%2?0x9d5b34:0xb67443,M.WOOD);
 }
}
export function bench(s,x,z,yaw,y=.074){
 s.instance('bench',x,y,z,yaw);
 s.obstacle(x,z,1.946,.681,yaw,y+.97,y-.175,'bench');
 s.reserve(x,z,2.14,1.169,yaw,'bench');
 s.shadow(x,z,2.38,.873,.46,yaw,.546);
 const a=x+.317*sin(yaw),d=z+.317*cos(yaw);
 s.interact('sit',a,d,y+.718,'在长椅上坐一会儿',{yaw:yaw+PI,seatY:y+.48,range:2.86,bench:true});
}
function lamppost(b,twin=false) {
 const metal=0x455056;
 b.post(0,.031,0,.258,.359,0x8b8c80,M.GRANITE,8,.219);
 b.post(0,.316,0,.157,.755,metal,M.METAL,9,.103);
 b.post(0,1.021,0,.104,5.68,metal,M.METAL,8,.069);
 b.post(0,1.107,0,.112,.113,brass,M.METAL,8);
 b.post(0,6.54,0,.103,.32,brass,M.METAL,8,.078);
 for(const k of twin?[1,-1]:[1]){
   b.rod([0,6.24,0],[0,6.95,k*.686],.084,.059,metal,M.METAL,7);
   b.rod([0,6.93,k*.653],[0,7.069,k*1.66],.064,.056,metal,M.METAL,7);
   b.ball(0,7.035,k*1.67,.248,.13,.519,metal,M.METAL,9,5);
   b.ball(0,6.95,k*1.75,.215,.107,.389,0xffe7ae,M.LAMP,9,5);
 }
 if(twin){
   b.beam([0,4.815,-.863],[0,4.815,.873],.041,.087,brass,M.METAL);
   b.beam([0,3.375,-.863],[0,3.375,.873],.041,.076,brass,M.METAL);
   for(let k of [-1,1]){
     b.box(0,4.102,k*.461,.051,1.425,.644,0x9c271d,M.WALL);
     b.box(0,4.681,k*.463,.059,.08,.623,0xd19b4a,M.METAL);
   }
 }
}
function binModel(b) {
 b.box(0,.082,0,1.274,.159,.59,0x69655d,M.GRANITE);
 for(let k of [-1,1]){
  b.box(k*.305,.532,0,.564,.818,.47,0x4f544e,M.METAL);
  b.box(k*.305,.736,0,.439,.161,.49,k<0?0x326e7e:0x527359,M.METAL);
  b.box(k*.312,.949,0,.563,.178,.429,0x1f2423,M.METAL);
  b.box(k*.305,1.066,0,.645,.081,.586,0x77776d,M.METAL);
  for(let j=-2;j<=2;j++)b.box(k*.305+j*.099,.383,0,.082,.494,.495,0x86583a,M.WOOD);
 }
 b.box(0,.582,0,.071,1.17,.595,iron,M.METAL);
}
export function registerStreetMeshes(v,s){
 const library={
  bench:benchModel,lamp:b=>lamppost(b),boulevard:b=>lamppost(b,true),bin:binModel,
  ...cycles,bikeBlue:(b,near)=>xiaolan(b,near?v.assets.atlas:null,near)
 };
 const chunks=[];
 const matrix=new T.Matrix4(),white=new T.Color(0xffffff);
 for(const [name,locations] of s.models){
  const geo=makeGeometry(b=>library[name](b,true));
  const cells=new Map();
  const cycle=name==='bikeBlue'||!!cycles[name],far=name==='lamp'||name==='boulevard'?315:cycle?91:153;
  const distant=cycle?makeGeometry(b=>library[name](b,false)):null,size=cycle?24:79;
  for(const o of locations) {
   const key=Math.floor(o.x/size)+Math.floor(o.z/size)*1024;
   if(!cells.has(key))cells.set(key,[]);cells.get(key).push(o);
  }
  for(const items of cells.values()){
    let mesh=new T.InstancedMesh(geo,v.instances,items.length);
    for(let i=0;i<items.length;i++){
     const o=items[i];matrix.makeRotationY(o.yaw);
     matrix.setPosition(o.x,o.y,o.z);mesh.setMatrixAt(i,matrix);
     // Share the tinted instancing program with trees and people.
     mesh.setColorAt(i,white);
    }
    mesh.computeBoundingSphere();mesh.layers.enable(1);v.scene.add(mesh);
    const {center:p,radius:r}=mesh.boundingSphere;
    chunks.push({mesh,p,r,far,geo,distant});
  }
 }
 return (x,z)=>{
   const lod=v.opts.lod;
   for(const {mesh,p,r,far,geo,distant} of chunks){
     const d2=sq(x-p.x)+sq(z-p.z);
     mesh.visible=d2<sq(far*lod+r);
     if(distant&&mesh.visible)mesh.geometry=d2<sq(17*lod+r)?geo:distant;
   }
 };
}


export const busLine=measure(roundPath([
 [306,515],[308,554],[307,643],[309,719],[310,793],[310,804],[321,805],[420,805],[507,827],[606,871],[658,910],[682,938],[709,992],
 [788,1009],[803,1006],[812,1113],[814,1243],[820,1312],[872,1334],[870,1470],[870,1572],[870,1583],[883,1583],[925,1582],[936,1582],[936,1571],
 [936,1313],[942,1151],[942,1061],[941,1048],[927,1048],[895,1048],[880,1048],[880,1034],[880,1011],[880,992],[897,985],[907,980],[902,974],[897,968],[869,935],[864,929],[829,890],[776,890],...Array.from({length:19},(_,i)=>{
   // Stay in one lane through the curved median, including both axle offsets.
   const p=lideDrive.c.at(120-i*4.25,-2.14);
   return [p.x,p.z];
 }),[690,920],[665,919],[657,911],[605,871],[572,855],
 [560,850],[558,832],...Array.from({length:18},(_,i)=>{
   const p=northDrive.c.at(108+i*6.7,-2.16);
   return [p.x,p.z];
 }),[574,662],[576,646],
 // Follow the actual bend around the new lotus pond, then turn west
 // onto Minghu North Road after clearing the bank with the rear axle.
 ...northDrive.p.filter(([,z])=>z<640&&z>=499),
 [488,497.7],[473,497.8],[385,495],[320,493],[305,493],[305,505]
],3,true),true);
export const stations=[
 ['北图',308,614],['樱花园',309,753],['五区',401,805],['北门',553,845],
 ['月湖西',749,1002],['南校体育区',812,1146],['南图',870,1432],['南门',937,1543],
 ['逸夫楼',803,1021],['立德楼',804,889],['敏行楼',566,753],['明湖',575,622],['十教',430,497]
].map(([name,x,z])=>{
 let t=0,d=1e9;
 for(let i=0;i<busLine.length;i+=1){
  const p=busLine.at(i);let l=sq(x-p.x)+sq(z-p.z);
  if(l<d){t=i;d=l}
 }
 return {name,x,z,at:t,point:busLine.at(t)};
});
function compassMap(c,w,h){
 c.fillStyle='#eee9d9';c.fillRect(0,0,w,h);
 c.save();
 c.translate(14,39);c.scale((w-26)/1150,(h-59)/1360);c.translate(-24,-288);
 function path(p){c.beginPath();for(const [x,z] of p)c.lineTo(x,z)}
 path(outline);c.fillStyle='#94b490';c.fill();
 for(const l of lakes){path(l.edge);c.fillStyle='#629aba';c.fill()}
 c.fillStyle='#449db7';c.fillRect(pool.waterX-pool.width/2,pool.waterZ-pool.length/2,pool.width,pool.length);
 for(const r of roads){path(r.p);c.lineWidth=r.width+3;c.strokeStyle='#fffae9';c.stroke()}
 c.restore();c.fillStyle='#204743';c.fillRect(0,0,w,42);
 c.textAlign='center';c.font='bold 25px Microsoft YaHei,sans-serif';c.fillStyle='#fffde5';
 c.fillText('校 园 导 览',w/2,30);
}
function stopBoard(b,s,a,name,x,z,yaw){
 b.at(x,0,z,yaw,()=>{
  const wide=3.916;
  b.floor(0,.119,0,wide+.69,2.584,0xb7b7ae,M.TILE);
  const art=a.add('guide',324,456,compassMap);
  for(let j of [-1,1]) {
   b.box(j*1.84,1.53,-.659,.154,3.06,.147,frame,M.METAL);
   s.circle(...b.world(j*1.84,-.659),.111,3.04,0,'stop');
  }
  b.box(0,3,0,4.32,.146,2.528,frame,M.METAL);
  b.box(0,2.908,-.07,3.49,.084,.436,0xfce8b0,M.LAMP);
  b.box(0,2.931,1.129,4.412,.442,.298,navy,M.METAL);
  label(b,a,'校车站  ·  '+name,0,2.951,1.292,3.38,.341,{face:'Microsoft YaHei,sans-serif',bright:true,pixels:50});
  solid(b,s,-.894,1.502,-.62,1.464,2.28,.118,navy,M.METAL,'stop');
  b.sign(-.894,1.514,-.552,1.327,2.084,art,0xfff8e9,M.SCREEN);
  solid(b,s,.781,1.841,-.621,1.761,1.481,.136,navy,M.METAL,'stop');
  label(b,a,name,.78,2.094,-.543,1.26,.432,{face:'Microsoft YaHei,sans-serif',bright:true});
  label(b,a,'CAMPUS BUS',.789,1.658,-.542,1.43,.147,{face:'Arial',bright:true,pixels:38});
  solid(b,s,.753,.455,-.216,1.766,.146,.542,0xa67445,M.WOOD,'bench');
  s.reserve(x,z,4.723,2.101,yaw,'bus');
  s.shadow(x,z,4.8,3.819,.54,yaw,.746,true);
  s.light(...b.local(0,2.68,0),.67,0xffe5bc,6.7);
  s.interact('station',x,z,1.56,'乘坐环校巴士',{name,range:4.92,omni:true});
  s.features.push({type:'station',name,x,z});
 });
}
const bayWidth=.89;
function bikeRack(s,x,z,yaw,y,models) {
 const R=rng(Math.round(x*781+z));
 for(let i=0;i<models.length;i++){
   const d=(i-(models.length-1)*.5)*bayWidth;
   parkCycle(s,models[i],x+cos(yaw)*d,y,z-sin(yaw)*d,yaw+R(-.047,.047));
 }
}

// Small paved bays face the footpath. Never scatter vehicles along a
// whole road, or leave half a row when a tree or entrance takes one slot.
function campusBays(b,s){
 const sites=[
  [829,790.61,3.07],[349,797.5,0],[453.35,805.87,-.2],
  [795.47,1014.36,PI],[934.5,1077.34,PI/2],[862.74,1434.97,1.56],
  [877.45,1538.02,-PI/2],[865.94,1319.11,-.15],[997.17,1074.28,-1.55],
  [565.56,746.68,1.16],[582.45,651.34,-1.66],[493.64,485.51,-1.82],
  [337.65,486.81,-.03],[354.44,534.95,0],[345.62,648.47,-PI],
  [520,707.9,0],[314.62,662.89,-1.55],[200.68,682.09,1.59],
  [202.6,785.07,1.59],[420.2,879.99,1.57],[755.87,591.27,2.01],
  [819.02,1145.47,-1.54],[772,1401,0]
 ];
 const rows=[
   ['mopedCream','bikeBlue','bikeTour'],
   ['bikeCity','mopedWine','bikeBlue','mopedCream'],
   ['mopedWine','bikeBlue','bikeCity'],
   ['bikeTour','bikeBlue','mopedCream','bikeCity']
 ];
 for(const [i,[u,v,yaw]] of sites.entries()){
   const models=rows[i%rows.length],w=models.length*bayWidth+.32,y=.093;
   const x=u-.09*sin(yaw),z=v-.09*cos(yaw);
   b.at(x,0,z,yaw,()=>{
     for(let k=0;k<=models.length*2;k++)for(let j=-2;j<=2;j++){
       const [px,pz]=b.world((k-models.length)*bayWidth*.5,j*.45);
       if(!insideCampus(px,pz)||!s.clear(px,pz,.264)||abs(ground(px,pz))>.025)return;
     }
     b.box(0,.011,0,w-.004,.151,2.246,0x898981,M.GRANITE);
     plaza(b,s,0,0,w,2.25,0xaaa79f,M.CONCRETE,y,false);
     for(let k=0;k<=models.length;k++)b.floor((k-models.length*.5)*bayWidth,y+.006,0,.043,2,0xffdc8d,M.LINE);
     b.floor(0,y+.006,-1,models.length*bayWidth+.043,.044,0xffdc8d,M.LINE);
     bikeRack(s,x,z,yaw,y,models);
   });
 }
}
function xuefuBay(b,s){
 const p=xuefuRoad.c.at(142,xuefuRoad.half+1.15),yaw=p.yaw+PI/2;
 const y=.118+xuefuRoad.id*.00042;
 bikeRack(s,p.x,p.z,yaw+PI,y,['mopedCream','bikeBlue','bikeTour']);
 b.at(p.x,0,p.z,yaw,()=>{
   // Stop the bay at the existing back kerb. Its top is flush with the
   // pavement, but no two horizontal faces occupy the same plane.
   b.box(0,y*.5-.018,-.073,3.048,y+.024,2.244,0x8a8880,M.GRANITE);
   plaza(b,s,0,-.073,3.052,2.246,0xaaa79f,M.CONCRETE,y,false);
   for(const i of [-1.5,-.5,.5,1.5])b.floor(i*bayWidth,y+.006,-.024,.052,1.891,0xe5bc61,M.LINE);
   b.floor(0,y+.006,-.994,3*bayWidth+.052,.052,0xe5bc61,M.LINE);
 });
}
// The spur meets the south edge of the paved walk in front of the red U.
// Keep the rack off the pedestrian route and the title camera's sightline.
function eastBlueBay(b,s,a){
 const x=1087,z=841,y=.078;
 bikeRack(s,x,z,PI/2,y,['bikeCity','bikeBlue','mopedWine']);
 b.at(x,0,z,-PI/2,()=>{
   b.box(0,.019,0,3.76,.102,2.642,0x81868a,M.GRANITE);
   plaza(b,s,0,0,3.78,2.65,0x989591,M.CONCRETE,y,false);
   for(const i of [-1.5,-.5,.5,1.5])b.floor(i*bayWidth,y+.007,0,.044,2.04,0xffdd89,M.LINE);
   b.floor(0,y+.007,1.043,3*bayWidth+.044,.047,0xffdd89,M.LINE);
   b.at(1.62,y,.939,PI,()=>{
     b.post(0,0,-.045,.035,1.803,0x7c868b,M.METAL,9);
     b.box(0,1.534,0,.462,.656,.049,0xf6f6ea,M.METAL);
     b.sign(0,1.629,.027,.421,.419,a.text('P',{h:64,bg:'#146b9b',font:'Arial'}));
     label(b,a,'非机动车停放区',0,1.319,.029,.423,.082,{color:0x163d5a,pixels:39});
     s.circle(...b.world(0,0),.082,y+1.89);
   });
 });
}
// A freestanding two-sided route board by the north-west crossing. Its
// boarding position is on the bus spline, opposite the physical marker.
function yifuStop(b,s,a,st){
 st.x=811.6;st.z=1021;st.yaw=PI/2;st.available=true;
 plaza(b,s,812.98,1023.08,7.24,12.76,0xbab5a9,M.TILE,.113,false);
 campusBoard(b,s,a,st,true);
 // Use the same road tangent as the painted crossing and kerbs.
 const road=roads[4].c,p=road.at(22.72,-5.136);
 b.at(p.x,0,p.z,p.yaw,()=>{
    b.floor(0,.181,0,1.891,3.829,0xdfae45,M.TILE,.42);
    for(let j=-9;j<=9;j++)b.box(0,.186,j*.197,1.702,.017,.036,0xe5b949,M.TILE);
 });
 const tree=road.at(19.774,-6.463),lamp=road.at(24.473,-6.917);
 addTree(s,tree.x,tree.z,0,1.106,.71,0xffffff,1);
 b.at(tree.x,0,tree.z,p.yaw,()=>{
   b.floor(0,.191,0,1.675,1.67,0x594735,M.EARTH);
   for(const q of [-1,1]){
     b.box(q*.866,.169,0,.121,.108,1.839,0x8d8376,M.GRANITE);
     b.box(0,.169,q*.864,1.615,.108,.117,0x8d8376,M.GRANITE);
   }
 });
 mottoLamp(b,s,a,lamp.x,lamp.z,p.yaw);
}
function campusBoard(b,s,a,st,boarding=false){
 const {x,z,name}=st;
 b.at(x,0,z,st.yaw,()=>{
   for(const j of [-1,1])b.box(j*.316,.17,0,.068,.454,.089,0x17466a,M.METAL);
   solid(b,s,0,1.255,0,.897,1.922,.146,0xdddcd0,M.METAL,'stop');
   b.box(0,2.276,0,.193,.164,.068,0xaca9a1,M.METAL);
   const width=name.length>3?.834:.693;
   b.box(0,2.444,0,width,.253,.177,0x8a141d,M.WALL);
   const map=a.add('stop-map-'+name,373,496,(c,w,h)=>{
      compassMap(c,w,h);
      c.fillStyle='#eef2f1';c.fillRect(0,0,w,42);
      c.fillStyle='#205284';c.font='bold 21px KaiTi,serif';c.textAlign='left';c.fillText('湖南科技大学',12,29);
      c.fillStyle='#2477ab';c.fillRect(164,10,193,24);
      c.fillStyle='#edeeec';c.font='bold 16px Microsoft YaHei,sans-serif';c.fillText('校 园 平 面 索 引 简 图',176,28,171);
      c.globalAlpha=.85;
      c.fillStyle='#d5d1c5';
      for(const o of s.buildings){
        if(o.h<4||o.hw<1.15||o.hd<1.15)continue;
        c.save();c.translate(14+(o.x-24)*(w-26)/1150,39+(o.z-288)*(h-59)/1360);
        c.rotate(-o.yaw);const u=o.hw*(w-26)/1150,v=o.hd*(h-59)/1360;
        c.fillStyle='#f4eddf';c.fillRect(-u,-v,u*2,v*2);
        c.lineWidth=.36;c.strokeStyle='#344c56';c.strokeRect(-u,-v,u*2,v*2);
        c.restore();
      }
      c.fillStyle='#174752';c.font='bold 13px Microsoft YaHei,sans-serif';
      for(const [name,x,z] of [['月  湖',237,224],['北校区',104,85],['南校区',283,316],['东门',336,199],['南门',263,480]])c.fillText(name,x,z);
      const px=14+(x-24)*(w-26)/1150,pz=39+(z-288)*(h-59)/1360;
      c.globalAlpha=1;c.fillStyle='#d73723';c.beginPath();
      for(let i=0;i<10;i++){
        const r=i%2?3.04:7.5;
        c.lineTo(px+sin(i*PI/5)*r,pz-cos(i*PI/5)*r);
      }
      c.closePath();c.fill();
      c.fillText('所在位置',px+7,pz+4);
      for(let i=0;i<6;i++){
        c.fillStyle=['#d4b151','#4a7262','#53728e'][i%3];
        c.fillRect(18,304+i*21,22,14);
        c.fillStyle='#2e5d69';c.fillText(['教学楼','校园绿地','图书馆','运动场地','学生公寓','校车站'][i],50,316+i*21);
      }
   });
   for(const k of [0,1])b.at(0,0,0,k*PI,()=>{
     label(b,a,name,0,2.444,.099,width-.094,.205,{face:'Microsoft YaHei,sans-serif',pixels:61,bright:true});
     b.sign(0,1.531,.077,.778,1.017,map);
     for(const u of [-.371,.371])for(const v of [1.045,2.017])
       b.ball(u,v,.081,.011,.011,.008,0x9a998e,M.METAL,6,3);
     for(let i=0;i<2;i++)label(b,a,i?'至诚致志':'唯实惟新',i?.106:-.127,.851-i*.096,.077,.416,.082,{color:0x154278,pixels:46});
   });
   s.reserve(x,z,1.265,.642,st.yaw,'bus');
   if(!boarding){
     s.interact('map',x,z,1.533,'查看校园地图',{name,range:2.485,omni:true});
     s.features.push({type:'guide',name,x,z,yaw:st.yaw});return;
   }
   s.interact('station',x,z,1.544,'乘坐环校巴士',{name:st.name,range:4.08,omni:true});
   s.features.push({type:'station',name:st.name,x,z});
 });
}
export function street(b,s,a) {
 campusBoard(b,s,a,{name:'樱花园',x:406,z:706,yaw:-PI/2});
 campusBoard(b,s,a,{name:'第一体育馆',...gymBoard,yaw:0});
 const R=rng(481);
 for(const st of stations){
   if(st.name==='逸夫楼'){yifuStop(b,s,a,st);continue}
   const point=st.point;
   let found=false;
   for(const offset of [0,5,-5,9,-9,14,-14,19,-19,24,-24]){
    for(const side of [1,-1]){
     const t=st.at+offset;
     const v=busLine.at(t,side*7.365);
     if(!insideCampus(v.x,v.z)||!s.clear(v.x,v.z,.35)||ground(v.x,v.z)>.24)continue;
     if(![1.92,-1.92].every(z=>{
       const p=busLine.at(t+z,side*7.365);
       return s.clear(p.x,p.z,.01);
     }))continue;
     st.at=t;st.point=busLine.at(t);st.x=v.x;st.z=v.z;
     st.yaw=v.yaw+side*PI/2;
     stopBoard(b,s,a,st.name,st.x,st.z,st.yaw);
     found=true;break;
    }
    if(found)break;
   }
   st.available=found;
 }
 for(let t=0;t<busLine.length;t+=3.2){
  const q=busLine.at(t);s.reserve(q.x,q.z,2.69,3.36,q.yaw,'shuttle');
 }

 // Keep a level resting spot at the foot of the Xuefu Road path, clear
 // of the path itself, even if the surrounding procedural props change.
 b.at(714.9,0,588.81,.42,()=>{
   b.box(0,.007,.19,2.54,.082,1.65,0x8d8981,M.GRANITE);
   plaza(b,s,0,.19,2.53,1.64,0xb7af9e,M.TILE,.054,false);
   bench(s,b.frame.x,b.frame.z,b.frame.yaw,.033);
 });
 addTree(s,714.18,585.09,4,.89,.43);
 xuefuBay(b,s);
 eastBlueBay(b,s,a);
 for(const p of s.benches)bench(s,p.x,p.z,p.yaw,p.y);
 for(const r of roads){
  if(r===pondWalk)continue;
  const trail=r.style==='trail';
  const spacing=trail?35:r.width>7?23.64:29.85;
  for(let i=R(7,17),j=0;i<r.c.length-5;i+=spacing,j++) {
    const side=j%2?1:-1;
    const p=r.c.at(i,r===mingWalk?2.37:side*(r.width/2+(trail?1.02:.64)));
    if(r===eastDrive&&p.x>1020)continue; // Paired solar lamps at East Gate.
    if(byRoad(p.x,p.z,1.9,r)||lakeAt(p.x,p.z)||s.resolve(p.x,p.z,ground(p.x,p.z)+.06,.5,2,true))continue;
    if(!insideCampus(p.x,p.z)||s.plots.get(p.x,p.z).some(o=>inRect(o,p.x,p.z,.56)&&o.kind!=='lawn'))continue;
    if(trail){
      if(j%2===0&&R.chance(.57))lamp(b,s,p.x,ground(p.x,p.z),p.z,0);
    }else{
     const ang=p.yaw+side*PI/2;
     const lampY=ground(p.x,p.z);
     s.instance(r.width>=7.6?'boulevard':'lamp',p.x,lampY+.084,p.z,ang);
     s.circle(p.x,p.z,.183,7+lampY,lampY,'post');
     s.light(p.x+sin(ang)*1.71,6.941+lampY,p.z+cos(ang)*1.71,.97,0xffe2a9,11.64);
     s.shadow(p.x,p.z,.987,1.31,.56,0,.53,true);
    }
    const v=r.c.at(i+4.12,r===mingWalk?2.26:side*(r.half+1.037));
    if(s.clear(v.x,v.z,.164)&&insideCampus(v.x,v.z)){
     const ang=v.yaw+(r===mingWalk?-1:side)*PI/2;
     if(j%3===0&&!trail) {
      const y=ground(v.x,v.z);
      s.instance('bin',v.x,y,v.z,ang);s.obstacle(v.x,v.z,1.287,.614,ang,y+1.138,y,'bin');
      s.shadow(v.x,v.z,1.6,.932,.44,ang,.45,true);
     } else if(j%3===1||trail&&R.chance(.68)){
       const y=ground(v.x,v.z),dx=.774*cos(ang),dz=.774*sin(ang);
       if(Math.abs(ground(v.x+dx,v.z-dz)-y)<.046&&Math.abs(ground(v.x-dx,v.z+dz)-y)<.046)
         bench(s,v.x,v.z,ang,y-.019);
     }
    }
  }
 }
 campusBays(b,s);
}

