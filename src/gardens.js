import {M,UP} from './geo.js';
import {PI,TAU,cos,sin,max,ceil,sq,lerp,rng,tint,hypot,bounds,dist} from './math.js';
import {ground,byRoad,lakeAt,sakura,square,westSteps,westBank,southBank,libraryPond,pondSteps} from './plan.js';
import {anchor,deck,plot} from './space.js';
import {plaza,stair,brass,iron,label} from './craft.js';
import {addTree} from './flora.js';

const granite=0xb9b5ae,cap=0xd3d0c5;
// All heights are relative to the bottom landing. Keep the treads, cheek
// stones and collision ramps on exactly the same profile as the terrain.
function flights(b,s,profile,w,steps,kind){
 const {h,run,landing}=profile;
 const top=profile.top||0,mid=landing>0?h*.5:0;
 const levels=landing>0?[[top,h,mid],[top+run+landing,mid,0]]:[[top,h,0]];
 for(const [start,high,low] of levels){
   stair(b,s,0,start,w,run,high-low,steps,granite,false,low);
   for(const q of [-1,1]){
     const x=q*(w/2+.114),fat=kind==='square';
     const bar=fat?.78:.135;
     const a=[x,high+bar,start],d=[x,low+bar,start+run];
     b.beam(a,d,fat?.37:.275,.167,cap,M.GRANITE);
     if(fat||kind==='grove'){
       const n=ceil(run/.52);
       for(let j=0;j<n;j++){
         const v=start+run*(j+.5)/n,y=lerp(high,low,(j+.5)/n)+bar;
         b.box(x,y*.5-.05,v,fat?.35:.247,y+.084,run/n+.005,0x97958e,M.GRANITE);
       }
     }
     if(kind==='cherry'){
       for(let j=0;j<=6;j++){
         const v=start+run*j/6,y=lerp(high,low,j/6);
         b.post(x,y-.23,v,.065,1.288,iron,M.METAL,8);
         b.post(x,y+.911,v,.074,.072,brass,M.METAL,8);
       }
       for(const y of [1.068,.63])b.rod([x,high+y,start],[x,low+y,start+run],.059,.059,y>1?0x7b4330:iron,M.METAL,8);
     }
     if(kind!=='grove')s.wall(b.world(x,start),b.world(x,start+run),.23,b.frame.y+high+1.13,b.frame.y+low-.4,'rail');
   }
 }
 if(landing>0){
   const v=top+run+landing/2;
   b.box(0,mid-.235,v,w+.31,.456,landing+.04,0x87847d,M.GRANITE);
   plaza(b,s,0,v,w+.36,landing+.018,0xb4afa5,M.TILE,mid,false);
   for(const q of [-1,1]){
     const x=q*(w/2+.114);
     if(kind==='cherry'){
       b.box(x,mid+.64,v,.085,.096,landing,iron,M.METAL);
       b.box(x,mid+1.066,v,.109,.105,landing,0x794533,M.WOOD);
       s.wall(b.world(x,v-landing/2),b.world(x,v+landing/2),.14,b.frame.y+mid+1.09,b.frame.y+mid-.16);
     }else if(kind==='square'){
       b.box(x,mid-.164,v,.35,1.891,landing,0x97958e,M.GRANITE);
       b.box(x,mid+.78,v,.37,.172,landing,cap,M.GRANITE);
       s.wall(b.world(x,v-landing/2),b.world(x,v+landing/2),.35,b.frame.y+mid+.85,b.frame.y+mid-.4);
     }
   }
 }
}
function lantern(b,s,x,y,z){
 const ink=0x26292b;
 b.at(x,y,z,0,()=>{
  b.post(0,-.12,0,.164,.39,ink,M.METAL,10,.135);
  b.post(0,.21,0,.092,2.43,ink,M.METAL,10,.056);
  for(const h of [.31,.36,1.95,2.46,2.52])b.post(0,h,0,h<.5?.127:.086,.054,ink,M.METAL,9);
  b.post(0,2.57,0,.155,.099,ink,M.METAL,6);
  b.post(0,2.659,0,.134,.484,0xffe2a6,M.LAMP,6,.25);
  for(let j=0;j<6;j++){
    const u=cos(j*PI/3),v=sin(j*PI/3);
    b.rod([u*.143,2.628,v*.143],[u*.266,3.162,v*.266],.023,.022,ink,M.METAL,5);
  }
  b.post(0,3.136,0,.31,.06,ink,M.METAL,6);
  b.post(0,3.196,0,.298,.185,ink,M.METAL,6,.044);
  b.ball(0,3.401,0,.055,.072,.055,brass,M.METAL);
  const [u,h,v]=b.local(0,0,0);s.light(u,h+2.85,v,.91,0xffe7bc,7);
  s.circle(u,v,.139,h+3.42,h-.21);
 });
}

function blossomHill(b,s){
 const {x,z,h}=sakura;
 b.at(x,.094,z,0,()=>{
   b.post(0,h-.18,0,6.751,.187,0xcbbca4,M.TILE,48);
   b.ring(0,h+.012,0,6.41,.042,0x8d7759,M.GRANITE,48,4);
   for(const yaw of [0,PI/2,PI])b.at(0,0,0,yaw,()=>{
     flights(b,s,sakura,3.64,20,'cherry');
     for(const side of [-1,1])lantern(b,s,side*2.37,h,5.82);
   });
 });
 plot(b,s,x,z,13.5,13.5,'paving');
 deck(b,s,x,z,11.1,11.1,h+.1);
 for(const [u,v] of [[-4,-4],[-4,4],[4,-4],[4,4]]){
   const yaw=Math.atan2(u,v);
   for(let i=0;i<4;i++){
     const a=yaw+(i-1.5)*.135,tx=x+sin(a)*7.18,tz=z+cos(a)*7.18;
     s.bushes.push({x:tx,z:tz,y:ground(tx,tz)-.12,r:.74,h:.86,c:0xaed06a});
   }
 }
}


// The concrete fan meets the back of the Minxing Road kerb. The north edge
// follows the angled stairhead, while the south edge follows the street.
function mingApron(b,s){
 const {x,z,yaw,top}=square;
 const lip=u=>[x+u*cos(yaw)-top*sin(yaw),z-u*sin(yaw)-top*cos(yaw)];
 const edge=[lip(-22),lip(23.8),[471.3,701.9],[473,707.02],[418.5,707.02],[420,704.4],[424.2,683.4]];
 const y=.12;
 b.poly(edge,y,0xaaa8a5,M.CONCRETE);
 for(let i=0;i<edge.length;i++){
   const a=edge[i],d=edge[(i+1)%edge.length],l=dist(a,d);
   b.quad([a[0],y,a[1]],[d[0],y,d[1]],[d[0],-.12,d[1]],[a[0],-.12,a[1]],
    0x898680,M.GRANITE,[0,0,l,0,l,.24,0,.24]);
 }
 const {x0,x1,z0,z1}=bounds(edge);
 const size=[(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,0];
 s.deck(...size,y).edge=edge;
 s.reserve(...size).edge=edge;
}

// The sculpture overlooks two flights and a broad, lower lakeside terrace.
export function mingSteps(b,s){
 const {x,z,h,yaw}=square;
 mingApron(b,s);
 b.at(westSteps.a[0],.102-h,westSteps.a[1],westSteps.yaw,()=>{
   flights(b,s,westSteps,3.13,14,'square');
 });
 b.at(x,.12-h,z,yaw,()=>{
   b.at(0,0,0,PI,()=>flights(b,s,square,11.36,10,'square'));
   plaza(b,s,0,-19.69,24.4,12.85,0x989693,M.TILE,.001);
   b.box(0,-.165,-19.69,24.4,.302,12.85,0x89867f,M.GRANITE);
   b.post(-1.93,.002,-18.61,.335,.013,0x63625f,M.METAL,24);
   b.ring(-1.93,.016,-18.61,.298,.012,0x424542,M.METAL,24,4);
   // Rounded white stone balustrade just inside the surveyed shoreline.
   const rail=t=>[t,-25.71-.0065*t*t];
   for(let i=-6;i<6;i++){
     const p=rail(i*2),q=rail(i*2+2);
     b.beam([p[0],-.066,p[1]],[q[0],-.066,q[1]],.44,.174,0xbcb6aa,M.GRANITE);
     b.beam([p[0],.932,p[1]],[q[0],.932,q[1]],.146,.132,0xe8e5d7,M.GRANITE);
     b.beam([p[0],.188,p[1]],[q[0],.188,q[1]],.166,.143,0xe1dacc,M.GRANITE);
     s.wall(b.world(...p),b.world(...q),.18,b.frame.y+1.24,b.frame.y-.36);
     for(let j=0;j<7;j++){
       const [u,v]=rail(i*2+j*2/7);
       b.box(u,.554,v,.071,.743,.092,0xe9e4d7,M.GRANITE);
     }
   }
   for(let i=-6;i<=6;i++){
     const [u,v]=rail(i*2);
     b.box(u,.54,v,.205,1.18,.202,0xd2cfc2,M.GRANITE);
     b.box(u,1.13,v,.252,.098,.25,0xf3eee2,M.GRANITE);
     b.ball(u,1.267,v,.113,.15,.11,0xeee7d6,M.GRANITE,8,5);
   }
   for(const side of [-1,1]){
     lantern(b,s,side*5.442,h/2,-7.51);
      lantern(b,s,side*11.41,.01,-20.37);
     for(let i=0;i<9;i++){
       const [u,v]=b.world(side*(7.19+.64*sin(i*.63)),-4.81-i);
       const y=ground(u,v);
       s.bushes.push({x:u,z:v,y:y-.16,r:1.07,h:1.11,c:i>3?0x995d53:0x93a35b});
     }
     for(const [u,v] of [[10.74,-11.43],[13.71,-17.56],[17.55,-10.2]]){
       const p=b.world(side*u,v);
       if(!byRoad(...p,.82)&&!lakeAt(...p))addTree(s,...p,0,1.01);
     }
   }
   // Recess the deck fascia into the bank. Its metal rail ends at the stair cheek.
   b.box(13.56,h-.79,.43,15.17,1.65,9.21,0x817c74,M.GRANITE);
   b.box(13.56,h+.008,.43,15.34,.162,9.31,0x774533,M.WOOD);
   plaza(b,s,13.56,.43,15.32,9.3,0x9a5337,M.WOOD,h+.096,false);
   for(let i=0;i<76;i++)b.floor(6+i*.2,h+.1,.43,.012,9.26,0x522d1f,M.FLAT);
   for(const [a,d] of [[[5.98,-4.12],[21.12,-4.12]],[[5.98,-4.12],[5.98,-1.15]]]){
     const n=ceil(hypot(d[0]-a[0],d[1]-a[1])/2);
     for(let i=0;i<=n;i++){
       const u=lerp(a[0],d[0],i/n),v=lerp(a[1],d[1],i/n);
       b.post(u,h+.107,v,.052,1.033,0xc6c4bf,M.METAL,7);
     }
     for(const height of [.28,.456,.638,.829,1.01,1.14]){
       const radius=height>1.1?.058:.016;
       b.rod([a[0],h+height,a[1]],[d[0],h+height,d[1]],radius,radius,height>1.1?0x632e1e:0xcac8bb,M.METAL,7);
     }
     s.wall(b.world(...a),b.world(...d),.11,b.frame.y+h+1.35,b.frame.y+h-.42);
   }
   plot(b,s,2,-4,40,30,'terrace');
 });
}

function libraryShore(b,s){
 const {bank,edge}=libraryPond;
 // Both flights face the water and join the same lower walkway.
 for(const p of pondSteps){
   b.at(p.x,bank+.094,p.z,p.yaw,()=>{
     flights(b,s,p,p.width,13,'cherry');
     plaza(b,s,0,p.run+.86,p.width+.26,1.84,0xc1b8a7,M.TILE,.008,false);
     for(const side of [-1,1]){
       lantern(b,s,side*2.73,p.h-.03,0);
       b.box(side*2.24,.095,p.run,.36,.38,.36,granite,M.GRANITE);
     }
   });
   // The two crossings line up with the foot of the library forecourt
   // and the north approach to the cherry pavilion.
   const road=byRoad(p.x,p.z+(p.yaw?2:-2),0,null,true);
   const q=road.c.at(p.x-road.p[0][0]);
   b.at(q.x,.111,q.z,q.yaw,()=>{
     const count=2*Math.floor(road.width/1.6)+1;
     for(let j=0;j<count;j++)b.floor((j-(count-1)/2)*.74,0,0,.416,3.96,0xf0ecdb,M.LINE);
   });
 }
 plaza(b,s,sakura.x,634.89,4.28,4.06,0xc2b9a8,M.TILE,.088,false);
 s.reserve(sakura.x,704.8,6.8,25.5,0,'lawn');
 s.reserve(sakura.x,726.5,8.5,19.5,0,'lawn');
 // Low flowering shrubs frame the two stair runs without obscuring the
 // sightline between the library and the pavilion.
 for(const p of pondSteps)for(const side of [-1,1]){
   for(let i=0;i<10;i++){
     const x=p.x+side*(3.28+.42*cos(i*2.39)+Math.max(0,i-6)*.61);
     const z=p.z+(p.yaw?-1:1)*(.75+Math.min(i,6)*.49+.15*sin(i*1.13));
     const y=ground(x,z);
     if(byRoad(x,z,.44))continue;
     s.bushes.push({x,z,y:y-.18,r:.71+.12*cos(i*1.62),h:.76+.13*sin(i),c:0x98b46b});
     if(i%3===1)s.bushes.push({x:x+side*.2,z,y:y+.24,r:.54,h:.49,c:0xffdfdf,flowers:true});
   }
 }
 for(const [x,z,type,scale] of [[338.7,656.6,3,.9],[346,652.3,2,.79],[385,650.1,3,.91],
   [391,654,2,.85],[336,686,3,.94],[345,687,2,.86],[381,689,3,.88],[390,685,2,.89]]){
   if(s.clear(x,z,.97)&&ground(x,z)>-.16)addTree(s,x,z,type,scale,x+z);
 }
 // Dark timber handrails on stone piers follow the coping. One pier per
 // joint avoids overlapping end posts at the rounded corners of the pond.
 for(let i=0;i<edge.length;i++){
   const a=edge[i],d=edge[(i+1)%edge.length],n=ceil(dist(a,d)/2.62);
   for(let j=0;j<n;j++){
     const x=lerp(a[0],d[0],j/n),z=lerp(a[1],d[1],j/n);
     b.box(x,bank+.564,z,.147,.956,.147,0x817b70,M.GRANITE);
     b.box(x,bank+.22,z,.24,.194,.24,granite,M.GRANITE);
   }
   b.beam([a[0],bank+1.063,a[1]],[d[0],bank+1.063,d[1]],.156,.101,0x77452e,M.WOOD);
   for(const h of [.42,.715])b.beam([a[0],bank+h,a[1]],[d[0],bank+h,d[1]],.046,.048,iron,M.METAL);
   s.wall(a,d,.18,bank+1.13,bank-.31,'rail');
 }
 s.interact('water',sakura.x,654.45,bank+1.06,'投石戏水',{range:2.85,target:[sakura.x,661],omni:true});
}

export function northernGardens(b,s,a){
 libraryShore(b,s);
 blossomHill(b,s);
 osmanthus(b,s,a);
}

// Wood slats over two shaped concrete end frames. The interaction is at the
// front edge of each seat, so standing up returns to the pavement.
function gardenSeat(b,s,x,z,yaw,upper=false){
 const y=ground(x,z)+.083;
 b.at(x,y,z,yaw,()=>{
   const metal=upper?0x24554a:0x999d99;
   for(const q of [-1,1]){
     b.box(q*.887,.179,.017,.126,.476,.614,metal,upper?M.METAL:M.GRANITE);
     b.box(q*.887,.036,.017,.219,.115,.687,metal,M.GRANITE);
     b.beam([q*.887,.29,-.164],[q*.887,.951,-.313],.105,.114,metal,M.METAL);
     b.box(q*.887,.421,.028,.116,.038,.533,0x45514c,M.METAL);
     for(let j=0;j<3;j++)b.rod([q*.889,.594+j*.136,-.193-j*.031],[q*.89,.59+j*.136,-.152-j*.031],.013,.012,0x4c4b45,M.METAL,6);
   }
   for(let i=0;i<4;i++){
     b.box(0,.457,.264-i*.134,1.995,.079,.121,i%2?0xb67244:0xa96131,M.WOOD);
     if(i!==3)b.box(0,.593+i*.136,-.197-i*.031,1.995,.118,.062,i%2?0xb67244:0xad6332,M.WOOD);
   }
   s.obstacle(x,z,2,.69,yaw,y+.98,y-.33,'bench');
   s.shadow(x,z,2.32,1.027,.61,yaw,.851);
   anchor(b,s,'sit',0,.76,.311,'坐在桂树下',{seatY:y+.494,yaw:yaw+PI,range:2.5,bench:true});
 });
}
function pathLamp(b,s,x,z){
 const y=ground(x,z);
 b.post(x,y-.16,z,.058,2.75,0xa6a191,M.METAL,8,.047);
 b.post(x,y+2.481,z,.073,.374,0xeee4cb,M.LAMP,12,.221);
 for(let i=0;i<4;i++)b.post(x,y+2.526+i*.071,z,.115+i*.03,.018,0x726c5d,M.METAL,12);
 b.post(x,y+2.852,z,.276,.084,0x514f43,M.METAL,12,.069);
 b.post(x,y+2.929,z,.044,.085,0x605c54,M.METAL,8);
 s.circle(x,z,.09,y+3.02,y-.11);
 s.light(x,y+2.64,z,.64,0xffedc9,6.2);
}
function clippedHedge(b,s,x,z,w,d,h,col=0x88a746){
 const y=ground(x,z),n=ceil(max(w,d)/.83);
 b.box(x,y+h*.435,z,w-.115,h*.81,d-.115,tint(col,.668),M.EARTH,.57);
 s.obstacle(x,z,w,d,0,y+h,y-.17,'hedge');
 s.shadow(x,z,w+.3,d+.34,.62,0,.71);
 for(let i=0;i<n;i++){
   const u=x+(w>d?w*((i+.5)/n-.5):0),v=z+(w>d?0:d*((i+.5)/n-.5));
   s.bushes.push({x:u,z:v,y:ground(u,v)+.057,r:.69,h:h*.98,c:tint(col,1.04+.087*sin(i*2.336))});
 }
}
// Stiff, pinnate leaves radiate from a low scaly trunk in the north parterre.
function cycad(b,s,x,z,scale){
 const y=ground(x,z);
 b.post(x,y-.04,z,.229*scale,.788*scale,0x594329,M.BARK,10,.153);
 s.circle(x,z,.38*scale,y+1.2*scale,y-.1,'tree');
 b.detail(()=>{
   for(let i=0;i<25;i++){
     const a=i*2.4,dx=sin(a),dz=cos(a),k=(i%5)/4,L=(1.1+.92*k)*scale;
     const at=(t,w)=>[x+dx*L*t+w*dz,y+scale*(.63+1.97*t-1.86*k*t*t),z+dz*L*t-w*dx];
     const c=i%3===1?0x527033:0x344e27;
     for(let j=0;j<8;j++){
       const t=j/8,r=t+.125;
       b.rod(at(t,0),at(r,0),.017,.012,0x4b642b,M.BARK,4,false);
       for(const q of [-1,1]){
         const w=.234*scale*q*sin((t+.1)*PI);
         b.tri(at(t,0),at(r+.035,w),at(r,0),c,M.FLAT,[0,0,1,0,1,1],UP);
         b.tri(at(t+.068,0),at(r+.09,w),at(r+.02,0),tint(c,1.25),M.FLAT,[0,0,1,0,1,1],UP);
       }
     }
   }
 },2);
}


function gardenTerraces(b,s){
 const {x,z,h}=westBank;
 // Rose-coloured planting boxes alternate with benches along the upper walk.
 for(const mid of [564.7,571.5,582.5,589.3,596.1,602.9]){
   b.at(x-.562,h+.076,mid,0,()=>{
     for(const q of [-1,1]){
       b.box(0,.17,q*2.274,1.06,.624,2.218,0xbd8870,M.WALL);
       b.box(0,.489,q*2.274,.848,.04,1.99,0x54372a,M.EARTH);
       for(let i=-1;i<=1;i++)s.bushes.push({x:x-.562,z:mid+q*2.274+i*.58,y:h+.535,r:.452,h:.536,c:0xc2be68});
       s.obstacle(x-.562,mid+q*2.274,1.06,2.218,0,h+1.06,h-.252,'hedge');
     }
   });
   gardenSeat(b,s,x-.69,mid,-PI/2,true);
 }
 for(const [l,r] of [[561.4,574.9],[579.1,604.86]]){
   // Mossy battered retaining wall with individual courses and a granite cap.
   const width=r-l;
   b.quad([x,h+.105,l],[x,h+.105,r],[x+3.93,.034,r],[x+3.93,.034,l],
     [0x989386,0x928e83,0x676942,0x5f623e],M.STONE,[0,0,width,0,width,4.87,0,4.87],[.59,.807,0],[.87,.94,.67,.78]);
   b.box(x-.019,h+.138,(l+r)/2,.235,.178,width,0x969589,M.GRANITE);
   b.box(x+3.943,.102,(l+r)/2,.21,.27,width,0x827a65,M.GRANITE);
   for(let j=1;j<9;j++){
     const t=j/9;
     b.box(x+3.93*t+.024,h+.105-(h+.071)*t,(l+r)/2,.036,.036,width,0x504e39,M.STONE);
   }
 }
 b.floor(x-.44,h+.093,z,.9,3.78,granite,M.GRANITE);
 b.at(x,.094,z,PI/2,()=>flights(b,s,westBank,3.64,10,'grove'));
 b.at(southBank.x,.094,southBank.z,PI,()=>flights(b,s,southBank,3.32,11,'grove'));
 for(const q of [-1,1]){
   const x=southBank.x+q*2.54;
   for(let i=0;i<9;i++){
     const z=625.6-i*.677;
     s.bushes.push({x,z,y:ground(x,z)-.13,r:.89,h:1.047,c:0x9db27a});
   }
   s.obstacle(x,622.47,1.277,6.75,0,2.68,-.15,'hedge');
 }
 for(let j=0;j<29;j++){
   const z=561.5+j*1.5;
   b.floor(410.86,h+.076,z,3.19,1.504,0xb89981,M.TILE);
   for(let i=0;i<7;i++)b.floor(409.53+i*.443,h+.08,z,.186,1.5,0x916b61,M.TILE);
 }
 plot(b,s,410.91,582.48,4.4,43,'paving');
 deck(b,s,410.91,582.48,4.4,43,h+.08);
}

function osmanthus(b,s,a){
 const R=rng(150827);
 plot(b,s,439,588,68,84,'garden');
 gardenTerraces(b,s);
 for(const [x,z,w,d] of [
   [431,558.2,7.3,1],[431,568.6,7.3,1],[427.79,563.4,1,9.52],[434.09,563.4,1,9.52],
   [451,558.2,11,1],[451,568.6,11,1],[445.97,563.4,1,9.52],[456,563.4,1,9.52],
   [467.4,558.9,1.07,19.36],[428,551.3,11,1],[416.64,591.44,1,15.3]
 ])clippedHedge(b,s,x,z,w,d,.74);
 for(const [x,z,k] of [[431,563.8,1.04],[448.6,562.64,.975],[453.3,564.7,.96]])cycad(b,s,x,z,k);
 for(const [x,z] of [[430,552.9],[419.8,560.6],[461.11,563.4],[465.15,549.7],[445.18,561.2]]){
   s.bushes.push({x,z,y:ground(x,z),r:1.55,h:1.61,c:0x9a4c3a});
 }
 // Hand-placed furnishings face the path, with space left for the player's feet.
 for(const [x,z,yaw] of [[428.97,579.51,PI],[451.85,598.53,-1.85],[440.34,604.4,1.064],[424.53,605.72,.24],[460.03,593.48,-.3],[446.26,571.98,.21]])gardenSeat(b,s,x,z,yaw);
 for(const [x,z] of [[423,579.918],[426.32,568.26],[441.32,587.15],[453.41,592.27],[440.33,610.7],[439.13,599.32],[418.42,603.9],[464.44,574.55],[427.71,618.97]])pathLamp(b,s,x,z);
 // The south steps frame the sculpture beyond the trees.
 b.at(434.8,ground(434.8,626),626,PI,()=>{
   b.post(0,0,0,.048,2.76,0xb1b2ab,M.METAL);
   b.box(0,2.47,0,1.84,.428,.073,0x28628b,M.METAL);
   label(b,a,'←  明湖广场',0,2.465,.045,1.62,.275,{pixels:54});
   s.circle(434.8,626,.084,b.frame.y+2.77,b.frame.y);
 });
 const trees=[];
 for(let i=0;i<345;i++){
   const x=R(417.5,472.5),z=R(546,622.7);
   if(x<459&&z<571&&x>424||z>615&&x>443||z>608&&x<439&&x>425)continue;
   if(sq(x-446)+sq(z-609.2)<4||sq(x-430)+sq(z-588)<4)continue;
   if(byRoad(x,z,.76)||lakeAt(x,z)||s.resolve(x,z,ground(x,z),.74,1.75,true))continue;
   if(trees.some(t=>sq(t.x-x)+sq(t.z-z)<sq(5.45)))continue;
   const t=addTree(s,x,z,0,R(.71,1.015),R(0,6.28),R.pick([0xe1ebcf,0xc8d9bb,0xecf1d0,0xc1d5c1]),i%2);
   trees.push(t);
 }
 for(const z of [562,568,574,581.4,588.2,595.6,602.3]){
   addTree(s,408.37,z,0,1.1,z*.58,0xe6ebd7,1);
 }
 // Dry individual leaves are only batched at short viewing distances.
 b.detail(()=>{
   const hues=[0xb19050,0x886642,0xb77637,0x886436,0xc39861,0x735440,0xb99d55];
   for(let i=0;i<5700;i++){
     const x=R(417.4,467.1),z=R(573,618.43);
     if(byRoad(x,z,.045)&&R.chance(.917))continue;
     const y=ground(x,z)+(byRoad(x,z)?.064:.016),u=R(.051,.15),v=R(.012,.063),a=R(0,TAU),dx=u*cos(a),dz=u*sin(a);
     b.quad([x-dx,y,z-dz],[x-v*sin(a),y+.009,z+v*cos(a)],[x+dx,y+.015,z+dz],[x+v*sin(a),y+.005,z-v*cos(a)],R.pick(hues),M.FLAT,[0,0,1,0,1,1,0,1],UP);
   }
 },2);
 s.features.push({name:'桂花园',type:'garden',x:442,z:590});
}

