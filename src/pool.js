import {M} from './geo.js';
import {PI,abs} from './math.js';
import {solid,plot,deck} from './space.js';
import {label,plaza,stair} from './craft.js';
import {railing,white,silver,ink} from './architecture.js';
import {pool} from './levels.js';

const tile=0xbecac7,blue=0x2177a9,iron=0x313b3b;
function notice(a,i){
 const [title,l,r]=[
  ['选树大学生创新创业典型','加大典型选树培养力度','创新实践机制'],
  ['校园游泳安全须知','遵守泳池开放时间','请勿追逐或跳水'],
  ['从运动中收获快乐','坚持锻炼  增强体质','团结协作  挑战自我']
 ][i];
 return a.add('pool-guide-'+i,464,224,(g,w,h)=>{
   g.fillStyle='#e1eee9';g.fillRect(0,0,w,h);
   g.strokeStyle='#94adad';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);
   g.fillStyle='#133c59';g.font='bold 21px Microsoft YaHei,sans-serif';
   g.fillText('◉  '+title,19,43,330);
   g.fillStyle='#328496';g.fillRect(20,55,317,3);
   for(let j=0;j<2;j++){
     const x=21+j*166;
     g.fillStyle='#173949';g.font='bold 13px Microsoft YaHei,sans-serif';g.fillText('› '+[l,r][j],x,87);
     g.fillStyle='#46909d';g.fillRect(x,96,155,54);
     g.fillStyle='#afd5da';for(let k=0;k<4;k++)g.fillRect(x+11,106+k*10,k===3?75:130,3);
   }
   g.fillStyle='#305369';g.font='bold 14px KaiTi,serif';g.fillText('湖南科技大学',23,194);
   g.fillStyle='#6a889b';g.fillRect(125,186,216,2);
   g.lineCap='round';g.lineWidth=12;
   for(const [x,y,u,v,t] of [[399,115,381,150,'#2f4a6b'],[381,150,351,142,'#2f4a6b'],[399,115,417,135,'#334e69'],[417,135,437,178,'#334e69'],[397,84,378,97,'#dc9973'],[378,97,361,78,'#dc9973'],[399,82,420,96,'#dc9973'],[420,96,435,79,'#dc9973']]){
    g.strokeStyle=t;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
   }
   g.fillStyle='#b25143';g.fillRect(383,74,31,49);
   g.beginPath();g.arc(403,57,16,0,2*PI);g.fillStyle='#d59577';g.fill();
   g.beginPath();g.arc(401,54,16,PI,2*PI);g.fillStyle='#333438';g.fill();
 });
}
function westFence(b,s,a,d){
 const n=10,w=d*2/n;
 b.at(-pool.halfW,.014,0,-PI/2,()=>{
  for(let i=0;i<=n;i++){
   const x=-d+i*w;
   b.box(x,.909,0,.325,1.89,.344,0x68635d,M.GRANITE);
   b.box(x,1.843,0,.367,.085,.405,0x999487,M.GRANITE);
   if(i===n)break;
   b.box(x+w/2,1.672,0,w,.042,.065,iron,M.METAL);
   for(const sign of [-1,1]){
    b.beam([x+w/2,.069,0],[x+w/2+sign*w/2,.269,0],.194,.184,0x8f887a,M.GRANITE);
   }
   b.detail(()=>{
    const dx=w/14;
    for(let j=1;j<14;j++){
      const xx=x+j*dx;
      b.box(xx,.959,0,.024,1.584,.024,iron,M.METAL);
      for(const q of [-1,1]){
       const u=xx+dx*q*.5;
       b.rod([xx,.434,0],[u,.647,0],.011,.011,iron,M.METAL,4,false);
       b.rod([xx,.861,0],[u,.647,0],.011,.011,iron,M.METAL,4,false);
       b.rod([xx,1.655,0],[xx+q*.039,1.735,0],.01,.004,iron,M.METAL,4,false);
      }
    }
   });
   if(i%2===1||i===2){
     b.box(x+w/2,1.031,.037,2.69,1.289,.049,ink,M.METAL);
     b.sign(x+w/2,1.031,.076,2.65,1.251,notice(a,(i+1)%3));
   }
  }
  s.wall(b.world(-d,0),b.world(d,0),.334,1.785,pool.base,'rail');
 });
}
function water(b,s,a){
 const {width:w,length:d,waterX:x,waterZ:z}=pool;
 b.at(x,pool.base,z,0,()=>{
  b.floor(0,.019,0,w,d,0x2ca4c6,M.POOL);
  s.obstacle(x,z,w,d,0,.181,pool.base-1,'pool');
  for(const q of [-1,1]){
    b.box(q*(w/2+.102),.066,0,.205,.144,d+.432,white,M.CERAMIC);
    b.box(0,.066,q*(d/2+.102),w,.144,.205,white,M.CERAMIC);
    b.box(q*(w/2+.388),.09,0,.169,.03,d+.449,0x626c6a,M.METAL);
    for(const end of [-1,1]){
      const p=q*(w/2+.392),u=end*(d/2-1.297);
      for(const v of [-.315,.315]){
        b.post(p,.098,u+v,.03,.71,silver,M.CHROME);
        b.rod([p,.801,u+v],[p-.63*q,.62,u+v],.031,.03,silver,M.CHROME);
        b.post(p-.63*q,.022,u+v,.03,.6,silver,M.CHROME);
      }
      s.obstacle(x+p,z+u,.126,.769,0,pool.base+.857,pool.base,'rail');
    }
  }
  for(let i=0;i<8;i++){
   const u=-7+i*2;
   if(i>0){
     b.box(u-1,.043,0,.062,.063,d,0xecdabc,M.FLAT);
     b.detail(()=>{
       for(let j=0;j<75;j++){
         const v=(j-37)/3;
         b.box(u-1,.052,v,.104,.087,.263,abs(v)>9.51?0xdb4a37:j%2?0xeaeede:blue,M.FLAT);
       }
     });
   }
   solid(b,s,u,.324,d/2+.389,.479,.493,.459,white,M.CERAMIC,'start');
   b.box(u,.581,d/2+.369,.622,.097,.616,blue,M.TARTAN);
   label(b,a,String(i+1),u,.334,d/2+.627,.215,.286,{pixels:40,color:0x133b73,face:'Arial'});
  }
 });
}
function seats(b,s){
 b.at(974.947,pool.base+.093,pool.z,-PI/2,()=>{
  for(let i=0;i<4;i++){
   const z=3.164-i*.792,y=(i+1)*.323;
   b.box(0,y/2,z,21.067,y,.795,0x879eaa,M.CONCRETE);
   deck(b,s,0,z,21.067,.794,y);
   for(let j=-14;j<=14;j++){
     if(abs(j)<2||abs(j)>12)continue;
     const col=(i+j)%3?0x1e71bb:0x3c91cb;
     b.box(j*.781,y+.061,z+.021,.685,.122,.478,col,M.VINYL);
     b.box(j*.781,y+.26,z-.214,.672,.419,.094,col,M.VINYL);
     s.obstacle(...b.world(j*.781,z),.676,.59,b.frame.yaw,b.frame.y+y+.462,b.frame.y,'seat');
   }
  }
  for(const side of [-1,1]){
   railing(b,s,[10.465*side,.291,3.419],[10.465*side,1.319,.398],.886);
  }
 });
}
function floodlight(b,s,x,y,z){
 const metal=0x939e9b;
 b.post(x,y,z,.119,12.319,metal,M.METAL,10,.063);
 for(let j=0;j<2;j++){
  const h=y+11.439-j*1.238;
  for(const d of [-1,1]){
   b.rod([x,h,z],[x,h+.419,z+1.88*d],.056,.051,metal,M.METAL,6);
   for(let i=0;i<3;i++){
    const u=.541+i*.61;
    b.box(x,h+.126+u*.207,z+u*d,.193,.251,.431,ink,M.METAL);
    b.box(x-.112,h+.116+u*.207,z+u*d,.056,.199,.359,white,M.LAMP);
   }
  }
 }
 s.light(x-.336,y+10.126,z,1.86,0xd9f0ff,21);
 s.circle(x,z,.147,y+12.4,y,'post');
}
export function swimmingPool(b,s,a){
 const {x,z,halfW:w,halfD:d,base,waterX,waterZ,width,length}=pool;
 const left=waterX-width/2,right=waterX+width/2;
 b.at(x,0,z,0,()=>{
   plot(b,s,0,0,2*w+1.41,2*d+1.85,'paving');
   // The inner lip stops at the waterline. No road-level lawn or paving
   // crosses the depression, even when seen from the lower walkway.
   const ring=(x1,x2,z1,z2)=>b.floor((x1+x2)/2-x,base+.093,(z1+z2)/2-z,x2-x1,z2-z1,tile,M.TILE);
   ring(x-w,left,z-d,z+d);ring(right,x+w,z-d,z+d);
   ring(left,right,z-d,waterZ-length/2);ring(left,right,waterZ+length/2,z+d);
   deck(b,s,0,0,2*w,2*d,base+.093);
   for(const q of [-1,1]){
     b.box(w*q,base/2,0,.34,-base+.128,d*2,0x7e8989,M.CONCRETE);
     b.box(0,base/2,d*q,w*2+.22,-base+.129,.34,0x929a96,M.CONCRETE);
   }
   westFence(b,s,a,d);
   railing(b,s,[-w,.031,-d],[w,.031,-d],1.37,iron);
   railing(b,s,[w,.031,-d],[w,.031,d],1.37,iron);
   railing(b,s,[-w+3.101,.031,d],[w,.031,d],1.37,iron);
   // Access from the south. Descend towards the north next to lane one.
   // Carry the landing across the retaining wall before the first tread.
   b.floor(-w+1.601,.082,d-.036,2.773,.252,tile,M.GRANITE);
   deck(b,s,-w+1.601,d-.036,2.773,.252,.082);
   b.at(-w+1.601,0,d-.132,PI,()=>{
     stair(b,s,0,0,2.773,5.432,-base-.014,15,0xb2b2ad,false,base+.093);
     for(const q of [-1,1])railing(b,s,[q*1.25,.072,0],[q*1.25,base+.167,5.432],.909);
     solid(b,s,-1.494,.461,-.097,.312,1.353,.351,0x877f74,M.GRANITE,'post');
   });
   b.box(-w+5.855,1.043,d+.02,4.001,.817,.147,0x1d638c,M.METAL);
   label(b,a,'游 泳 池',-w+5.855,1.055,d+.106,2.643,.564,{color:white,pixels:60});
   plaza(b,s,-w+2.089,d+4.27,4.459,8.438,0xb9b7a6,M.TILE,.083,false);
   plaza(b,s,-w-1.244,d+2.865,2.593,2.769,0xb9b7a6,M.TILE,.08,false);
   for(const q of [-1,1]){
     const u=4.518*q,v=-d+1.624;
     b.box(u,base+2.99,v,8.856,.132,2.579,0x96b5be,M.ROOF);
     for(let i=-1;i<2;i++){
       const t=u+i*4.109;
       b.post(t,base+.098,v,.061,2.89,white,M.METAL,7);
       s.circle(...b.world(t,v),.086,base+3.05,base,'post');
     }
     solid(b,s,u,base+.311,v,7.984,.439,.673,0xbab6ac,M.GRANITE,'seat');
   }
 });
 water(b,s,a);seats(b,s);floodlight(b,s,x+w-.49,base+.093,z);
 s.features.push({name:'游泳池',x:waterX,z:waterZ,w:width,d:length,type:'pool',yaw:0,h:base+.019});
}
