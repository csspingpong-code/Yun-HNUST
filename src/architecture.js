import {M,UP} from './geo.js';
import {PI,sin,cos,max,round,rng,ceil,tint,lerp} from './math.js';
import {solid,deck,plot} from './space.js';
import {iron} from './craft.js';
import {scooter} from './gates.js';
import {parkCycle} from './cycles.js';
import {leafUV} from './texture.js';

export const silver=0xbcc2bf,white=0xe2e1d9,ink=0x343e46;

// Façades face local +Z. The shell and its plan footprint share the same frame.
export function shell(b,s,x,z,w,d,h,c,m=M.WALL,y=0){
 solid(b,s,x,y+h/2,z,w,h,d,c,m,'building',.74);
 plot(b,s,x,z,w+.6,d+.6,'building');
 b.box(x,h+y+.073,z,w+.35,.182,d+.35,tint(c,1.1),M.GRANITE);
 b.floor(x,h+y+.169,z,w-.34,d-.34,0x8a908f,M.CONCRETE);
}
export function markBuilding(b,s,name,x,z,w,d,h){
 const [u,v]=b.world(x,z);
 s.features.push({type:'building',name,x:u,z:v,w,d,h:h+b.frame.y,yaw:b.frame.yaw});
}
// For a street-level window, pass the sill and ceiling heights from the
// lobby floor. Adjacent windows then open onto the same projected room.
export function glass(b,x,y,z,w,h,n=3,glass=0x394f5c,trim=silver,rows=1,lobby=null){
 b.face(x,y,z,w+.113,h+.113,tint(trim,.7),M.METAL);
 if(lobby)b.face(x,y,z+.017,w,h,glass,M.LOBBY,0,h,lobby[1],lobby[0]);
 else b.face(x,y,z+.017,w,h,glass,M.WINDOW,n,rows);
 b.detail(()=>{
   for(let i=1;i<n;i++)b.box(x+w*(i/n-.5),y,z+.047,.046,h,.055,trim,M.METAL);
   for(let j=1;j<rows;j++)b.box(x,y+h*(j/rows-.5),z+.053,w,.067,.058,trim,M.METAL);
   if(rows===1)b.face(x,y+h*.242,z+.055,w,.049,trim,M.METAL);
   b.box(x,y-h/2-.049,z+.06,w+.167,.085,.199,trim,M.GRANITE);
 });
}
export function doubleDoors(b,s,x,y,z,w,h,tape=false,frame=silver,ceiling=h+.85){
 solid(b,s,x,y+h/2,z,w,h,.14,0x243134,M.GLASS,'doorway');
 for(const q of [-1,1]){
   b.face(x+q*w*.248,y+h*.51,z+.079,w*.48,h-.117,0x2d424b,M.LOBBY,0,h-.117,ceiling,h*.01+.0585);
   for(const j of [.01,.48])b.box(x+q*w*j,y+h*.5,z+.106,.052,h,.081,frame,M.METAL);
   b.box(x+q*.125,y+1.22,z+.174,.037,.624,.054,0xcab784,M.METAL);
   if(tape)b.box(x+q*w*.25,y+1.16,z+.144,w*.466,.113,.017,0xe6ce62,M.WALL);
 }
 for(const j of [0,h])b.box(x,y+j,z+.11,w,.094,.082,frame,M.METAL);
}
export function platform(b,s,x,z,w,d,top,c=0xb0aaa2,base=0,m=M.GRANITE){
 b.box(x,(base+top)/2-.022,z,w,top-base+.044,d,c,m,.7);
 deck(b,s,x,z,w,d,top);plot(b,s,x,z,w+.17,d+.16,'entry');
}
// The two levels of the space frame are staggered half a bay in both
// directions. Each bottom node supports four corners of the glazing above.
export function spaceFrame(b,s,w,d,y,n,m,depth=.79){
 const color=0xe6e6dd,step=w/n,run=d/m;
 const top=(i,j)=>[i*step-w/2,y,j*run],low=(i,j)=>[(i+.5)*step-w/2,y-depth,(j+.5)*run];
 const pipe=(a,c,r)=>b.rod(a,c,r,r,color,M.METAL,6,false,.86);
 b.floor(0,y+.055,d/2,w,d,0xb5d2dd,M.SKYLIGHT);
 for(let i=0;i<=n;i++)b.box(i*step-w/2,y,d/2,.069,.104,d+.069,color,M.METAL);
 for(let j=0;j<=m;j++)b.box(0,y,j*run,w+.074,.115,.074,color,M.METAL);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=low(i,j);
   if(i)pipe(low(i-1,j),a,.037);
   if(j)pipe(low(i,j-1),a,.037);
   for(let u=0;u<2;u++)for(let v=0;v<2;v++)pipe(top(i+u,j+v),a,.034);
   b.detail(()=>b.ball(...a,.085,.085,.085,silver,M.METAL,6,4),2);
   if(j===m-2&&i%3===1){
     b.post(a[0],a[1]-.158,a[2],.039,.18,ink,M.METAL,6);
     b.post(a[0],a[1]-.245,a[2],.156,.119,iron,M.METAL,10,.096);
     b.post(a[0],a[1]-.251,a[2],.126,.012,0xffedce,M.LAMP,10);
     s.light(...b.local(a[0],a[1]-.285,a[2]),.96,0xffe1bb,y+1.3);
   }
 }
}
export function railing(b,s,p,q,h=.94,color=silver){
 const [x,y,z]=p,[u,v,w]=q,n=max(1,ceil(Math.hypot(u-x,w-z)/1.37));
 for(const k of [.19,.44,.68,1]){
   const r=k===1?.041:.019;
   b.rod([x,y+k*h,z],[u,v+k*h,w],r,r,color,M.METAL,7,false);
 }
 for(let i=0;i<=n;i++){
   const t=i/n;
   b.post(lerp(x,u,t),lerp(y,v,t)-.065,lerp(z,w,t),.036,h+.082,color,M.METAL,7);
   if(i<n)s.wall(b.world(lerp(x,u,t),lerp(z,w,t)),b.world(lerp(x,u,t+1/n),lerp(z,w,t+1/n)),.091,b.frame.y+lerp(y,v,t+.5/n)+h,b.frame.y+Math.min(y,v)-.3);
 }
}
export function parkRow(b,s,x,y,z,count,angle=0,spacing=1.01,covered=false){
 const R=rng(round((x+b.frame.x)*613+z+b.frame.z));
 b.at(x,y,z,angle,()=>{
  const paint=[0xeee5d3,0xb1d0d6,0x3d464b,0x424956,0x69827c,0xe9eae3,0xd19e94];
  for(let i=0;i<count;i++){
   const dx=(i-(count-1)*.5)*spacing;
   const dz=R(-.086,.087),turn=R(-.085,.093);
   const [u,h,v]=b.local(dx,0,dz),yaw=b.frame.yaw+turn;
   if(i%6===1){
     parkCycle(s,'bikeBlue',u,h,v,yaw);
   }else if(i%3===2){
     parkCycle(s,R.chance(.53)?'bikeCity':'bikeTour',u,h,v,yaw);
   }else if(!covered&&i%3===0){
     parkCycle(s,R.chance(.47)?'mopedCream':'mopedWine',u,h,v,yaw);
   }else{
     scooter(b,s,dx,dz,turn,R.pick(paint),R.chance(.47),0);
     if(covered&&i%4!==0)b.at(dx,0,dz,turn,()=>scooterHood(b));
   }
  }
 });
}
// A bowed rain hood tied to the mirrors, with a split windscreen and
// narrow ribs. Keep the parked commuter scooters distinct from rentals.
function scooterHood(b){
 const trim=0x2e404c,canvas=0x214584;
 b.detail(()=>{
   const ridge=(j,k)=>[j*.214,1.838-.039*j*j-.078*k*k,.421*k-.064];
   for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){
     b.quad(ridge(i,j+1),ridge(i+1,j+1),ridge(i+1,j),ridge(i,j),canvas,M.VINYL);
   }
   for(const k of [-1,1]){
     b.rod([.273*k,1,.435],ridge(k*2,2),.019,.019,trim,M.METAL,6);
     b.rod([.218*k,.72,-.483],ridge(k*2,-2),.017,.017,trim,M.METAL,6);
     for(let j=-2;j<2;j++)b.rod(ridge(k*2,j),ridge(k*2,j+1),.021,.021,trim,M.METAL,6,false);
   }
   b.box(0,.495,-.86,.248,.137,.019,0x18755a,M.METAL);
   b.box(0,1.383,.634,.704,.052,.028,trim,M.METAL);
 },1);
}
export function cycad(b,s,x,y,z,scale=1){
 const R=rng(round(x*38+z)),c=0x455b24;
 b.at(x,y,z,0,()=>{
   b.post(0,0,0,.167*scale,.79*scale,0x664935,M.BARK,9,.138*scale);
   for(let i=0;i<31;i++){
    const angle=i*2.4,l=R(1.08,1.51)*scale*(1-.46*i/31),w=l*.157;
    const rise=(.43+i*.029)*scale;
    const point=(t,q)=>[sin(angle)*t*l+cos(angle)*w*q,.71*scale+rise*t-l*.86*t*t+.35*t*l,cos(angle)*t*l-sin(angle)*w*q];
    const a=point(0,-1),d=point(0,1),p=point(1,1),r=point(1,-1);
    b.quad(a,d,p,r,tint(0x839556,R(.78,1.18)),M.LEAF,leafUV(i%2?9:11),UP,[.42,.42,.92,.88]);
    b.detail(()=>{
      for(let j=0;j<12;j++){
       const t=.17+j*.067;
       b.tri(point(t,0),point(t+.07,0),point(t+.16,1.15-j*.039),c,M.FLAT,undefined,UP);
       b.tri(point(t,0),point(t+.13,-1.15+j*.039),point(t+.07,0),0x566c34,M.FLAT,undefined,UP);
      }
    },2);
   }
   s.circle(...b.world(0,0),.27*scale,b.frame.y+1.1,b.frame.y-.2,'tree');
   s.shadow(...b.world(0,0),2.61*scale,2.67*scale,.78,0,.6,true);
 });
}
