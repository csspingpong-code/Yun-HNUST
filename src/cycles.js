import {M} from './geo.js';
import {PI,TAU,cos,sin} from './math.js';
import {scooterBody} from './gates.js';
import {parkBlue} from './xiaolan.js';

// City and touring frames face local +Z. The rental model faces local +X.
const rubber=0x23282b,steel=0xa9b2b1,graphite=0x42484a,leather=0x6f422c;
const axleY=.34,axleZ=.536;
export function bicycle(b,city=true,detail=true){
 const paint=city?0x78aea0:0xb44b2d,seat=city?leather:rubber;
 const rod=(p,q,r=.013,color=steel)=>b.rod(p,q,r,r,color,M.METAL,detail?7:5,false);
 const chain=(pts,r,col)=>{for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,col)};
 const bb=[0,.296,-.08],crown=[0,.745,.413],collar=[0,.768,-.22];
 function wheel(z){
   b.at(0,axleY,z,PI/2,()=>{
     b.ring(0,0,0,.317,.023,rubber,M.TARTAN,detail?28:16,detail?7:4,true);
     if(detail){
       b.ring(0,0,0,.295,.009,steel,M.METAL,28,4,true);
       for(let i=0;i<20;i++){
         const t=i*TAU/20;
         rod([0,0,i%2?.032:-.032],[.295*cos(t),.295*sin(t),0],.0027,0xb2bab8);
       }
       for(const k of [-1,1])b.box(.212*k,0,0,.061,.021,.011,0xe49127,M.GLASS);
       if(city){
         for(let i=0;i<12;i++){
           const p=a=>[.355*cos(a),.355*sin(a),0];
           b.beam(p(i*PI/12),p((i+1)*PI/12),.055,.018,paint,M.METAL);
         }
       }
     }
   });
   rod([-.076,axleY,z],[.076,axleY,z],.033,steel);
 }
 wheel(-axleZ);wheel(axleZ);
 rod(bb,collar,.023,paint);rod(bb,crown,.025,paint);
 if(city)chain([[0,.506,-.142],[0,.547,.061],[0,.8,.406]],.018,paint);
 else rod(collar,[0,.81,.4],.019,paint);
 rod([0,.68,.442],[0,.899,.369],.024,paint);
 for(const k of [-1,1]){
   const rear=[k*.061,axleY,-axleZ];
   rod(rear,[k*.028,.296,-.08],.014,paint);
   rod(rear,[k*.024,.72,-.209],.013,paint);
   chain([[k*.067,axleY,axleZ],[k*.062,.489,.479],[k*.028,.71,.426]],.016,paint);
   if(detail){
     rod(rear,[k*.078,.731,-.565],.009,graphite);
     rod([k*.072,.71,-.656],[k*.078,.725,-.268],.011,graphite);
   }
 }
 rod(collar,[0,.908,-.255],.015,steel);
 b.ball(0,.913,-.286,.089,.033,.106,seat,M.TARTAN,10,5);
 b.ball(0,.909,-.181,.041,.025,.077,seat,M.TARTAN,8,4);
 b.box(0,.733,-.477,.146,.021,.371,graphite,M.METAL);
 b.box(0,.709,-.668,.056,.035,.021,0xc22415,M.GLASS);
 const y=city?1.093:1.012;
 chain([[0,.87,.382],[0,y-.052,.34],[0,y-.046,.4]],.017,steel);
 for(const k of [-1,1]){
   chain([[0,y-.046,.4],[k*.137,y-.043,.4],[k*.22,y,.346]],.012,steel);
   rod([k*.216,y,.348],[k*.326,y,.299],.019,seat);
   if(detail){
     rod([k*.219,y-.022,.353],[k*.286,y-.036,.373],.008,graphite);
     chain([[k*.184,y,.357],[k*.144,.856,.563],[0,.696,.445]],.004,rubber);
   }
 }
 rod([-.12,bb[1],bb[2]],[.12,bb[1],bb[2]],.032,graphite);
 if(detail){
   b.at(.09,bb[1],bb[2],PI/2,()=>b.ring(0,0,0,.098,.011,graphite,M.METAL,16,4,true));
   for(const k of [-1,1]){
     rod([.088,.339+k*.035,-axleZ],[.088,.296+k*.097,-.08],.006,rubber);
     const tip=[k*.11,.296+k*.147,-.08+k*.069];
     rod([k*.11,.296,-.08],tip,.014,steel);
     b.box(k*.166,tip[1],tip[2],.128,.025,.066,rubber,M.TARTAN);
     b.box(k*.166,tip[1],tip[2]+.034,.074,.015,.004,0xe9a331,M.GLASS);
   }
   rod([0,.667,.442],[0,.667,.517],.036,graphite);
   b.ball(0,.667,.514,.034,.034,.017,0xeee9cf,M.GLASS,8,4);
 }
 rod([-.035,.3,-.17],[-.221,.008,-.34],.012,graphite);
 if(!city)return;
 // Open wire basket with a rolled lip and twin stays.
 b.box(0,.755,.605,.309,.016,.209,graphite,M.METAL);
 for(const k of [-1,1])rod([k*.068,axleY,axleZ],[k*.121,.747,.606],.009,steel);
 const basket=(a,t,z)=>[a*(.15+t*.042),.754+t*.217,.605+z*(.103+t*.041)];
 for(let i=0;i<=(detail?4:1);i++){
   const t=detail?i/4:i;
   chain([[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,z])=>basket(a,t,z)),i===0||t===1?.008:.004,graphite);
 }
 for(const k of [-1,1]){
   for(let i=0;i<=(detail?7:1);i++){
     const a=detail?i/3.5-1:i*2-1;
     rod(basket(a,0,k),basket(a,1,k),.004,graphite);
   }
   if(detail)for(const z of [-.5,0,.5])rod(basket(k,0,z),basket(k,1,z),.004,graphite);
 }
}

// Store only transforms at each parking bay. All the bays share these
// meshes, and the small parts of pedal bikes are only drawn close up.
export const cycles={
 bikeCity:(b,near)=>bicycle(b,true,near),
 bikeTour:(b,near)=>bicycle(b,false,near),
 mopedCream:(b,near)=>scooterBody(b,0xe6daca,true,near),
 mopedWine:(b,near)=>scooterBody(b,0x95342e,false,near)
};

export function parkCycle(s,model,x,y,z,yaw){
 if(model==='bikeBlue'){
   parkBlue(s,x,y,z,yaw-PI/2);
   s.interact('bike',x,z,y+.94,'骑上小蓝',{range:2.63,bias:.16});
   return;
 }
 const pedal=model==='bikeCity'||model==='bikeTour';
 s.instance(model,x,y,z,yaw);
 s.obstacle(x,z,pedal?.57:.69,pedal?1.76:1.87,yaw,y+(pedal?1.12:1.28),y-.05,pedal?'bicycle':'scooter');
 s.reserve(x,z,.797,pedal?1.91:2.024,yaw,'bike');
 s.shadow(x,z,pedal?.62:.84,2,pedal?.39:.62,yaw,.37,true);
}
