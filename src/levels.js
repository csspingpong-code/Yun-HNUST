import {PI,sin,cos,abs,min,max,hypot,clamp,smooth} from './math.js';

// Shared origins for the buildings, entrance furniture and map markers.
export const gym={x:514.45,z:445};
export const gymBoard={x:gym.x-11.529,z:gym.z+21.087};
export const foreignHall={x:350.13,z:424.21};
export const internationalHall={x:280,z:499};
export const landY=-.015;

// Jinxi's west entrance is one storey above the row of shops. The
// embankment starts at the end of the shops, where the service road rises.
export const jinxi={west:551,east:589.4,north:543.4,front:557,base:-3.18,
 stairX:547.5,run:6.3,rampEnd:630,roadZ:580.6,bankStart:559.6};
const {west:hallWest,east,front,stairX,rampEnd}=jinxi;
export const jinxiCut={
 edge:[[stairX,front],[east,front],[east,551],[rampEnd,551],[rampEnd,573],
       [jinxi.bankStart,573],[jinxi.bankStart,568],[hallWest,568],[stairX,565.76]],
 bounds:[stairX,551,rampEnd,573]
};
export function jinxiGrade(x){
 return jinxi.base*(1-smooth(east,rampEnd,x));
}
export function jinxiGround(x,z){
 if(x>=jinxi.bankStart&&z>568)return jinxiGrade(x)*clamp((573-z)/5);
 if(x<east){
   if(z<front||z>min(568,565.76+(x-stairX)*.64))return 0;
   if(x<hallWest)return jinxi.base*clamp((z-front)/jinxi.run);
   return jinxi.base;
 }
 return jinxiGrade(x)*clamp((z-551)/6)*clamp((573-z)/5);
}

// Control points in the campus plan. Heights are relative to the adjoining road.
// The mesh cut, collision surface and rain depth map all use these same bounds.
export const pool={
 x:962.58,z:1139.49,halfW:13.5,halfD:17.5,base:-2.58,
 waterX:961.6,waterZ:1139.55,width:16,length:25
};
export const firstTrack={name:'第一田径场',x:447,z:425,r:21.7,straight:58.7,base:-2.24,stand:true};
// Leave a painted margin at all four corners of the rectangular pitch.
export function pitch({r,straight}){
 const width=r*1.65;
 return {width,half:straight/2+Math.sqrt((r-.58)**2-(width/2)**2)};
}
const {x:cx,z:cz,straight,base}=firstTrack;
const half=straight/2;
export const terrace={inner:31.94,outer:36.28,rows:7,west:-47.148,turn:PI-.105};
const {inner,outer,west,turn}=terrace;
const end=half+sin(turn)*outer;
// A section goes from one point on the inner railing to the next. The
// terrace, the stair openings and the terrain all use the same stations.
export const stadiumSections=[];
function sections(side,n,at,stairs){
 for(let i=0;i<n;i++)stadiumSections.push({
   a:at(i/n),b:at((i+1)/n),side,i,stair:stairs.includes(i),
   start:stairs.includes(i)&&!stairs.includes(i-1),
   end:stairs.includes(i)&&!stairs.includes(i+1)
 });
}
const arc=q=>t=>[cos(turn*t),q*sin(turn*t),q*half];
sections('south',64,t=>arc(1)(1-t),[13,14,47,48]);
sections('east',32,t=>[1,0,half-t*straight],[15,16]);
sections('north',64,arc(-1),[32,33]);
export const rimPoint=([u,v,z],r)=>[u*r,z+v*r];
export const stadiumRim=[
 [west,end],...stadiumSections.map(p=>rimPoint(p.a,outer)),
 rimPoint(stadiumSections.at(-1).b,outer),[west,-end]
];
const westRun=outer*cos(turn),slope=sin(turn)/-cos(turn);
export function stadiumGround(x,z){
 const u=x-cx,v=abs(z-cz);
 if(u<west||u>outer||v>half+outer)return 0;
 if(u<0&&v<=half-min(0,max(westRun,u))*slope)return base;
 const radius=hypot(u,max(0,v-half));
 return base*clamp((outer-radius)/(outer-inner));
}
const {x,z,halfW:w,halfD:d}=pool;
export const basins=[
 jinxiCut,
 {edge:[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]],bounds:[x-w,z-d,x+w,z+d]},
 {edge:stadiumRim.map(([u,v])=>[u+cx,v+cz]),bounds:[cx+west,cz-half-outer,cx+outer,cz+half+outer]}
];
