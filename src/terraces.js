import {M,UP} from './geo.js';
import {sin,cos,atan2,lerp,dist,ceil,tint} from './math.js';
import {firstTrack,terrace,stadiumSections,stadiumRim,rimPoint,stadiumGround} from './levels.js';
import {deck,plot,solid} from './space.js';
import {railing} from './architecture.js';

const {base}=firstTrack,{inner,outer,rows}=terrace;
const green=0x225c47,clay=0xc77751,sage=0x699580,tile=0xe1e0d1;
const vertex=([x,z],y)=>[x,y,z];

// Short sections share their end posts even where the fence curves round
// the bend. Only the post-and-rail silhouette is needed in the distance.
function fence(b,s,p,q,y,kerb=false){
 const length=dist(p,q),n=ceil(length/.172),h=y+(kerb?.167:0);
 const a=b.world(...p),d=b.world(...q);
 s.wall(a,d,.142,h+1.065,y-.366,'rail');
 if(kerb)b.beam(vertex(p,y+.05),vertex(q,y+.05),.253,.263,tile,M.CERAMIC);
 b.beam(vertex(p,h+.191),vertex(q,h+.191),.044,.047,green,M.METAL);
 b.rod(vertex(p,h+.991),vertex(q,h+.991),.048,.048,green,M.METAL,8,false);
 b.post(p[0],h-.067,p[1],.048,1.086,green,M.METAL,7);
 b.detail(()=>{
   for(let i=1;i<n;i++){
     const t=i/n;
     b.box(lerp(p[0],q[0],t),h+.588,lerp(p[1],q[1],t),.024,.764,.024,green,M.METAL);
   }
 },2);
}
function tier(b,p,q,u,v,floor,top,c,step){
 const w=dist(p,q),d=dist(p,u);
 b.quad(vertex(p,top),vertex(u,top),vertex(v,top),vertex(q,top),c,M.TARTAN,
     [0,0,0,d,w,d,w,0],UP,[1,.908,.908,1]);
 b.quad(vertex(q,floor-.012),vertex(p,floor-.012),vertex(p,top),vertex(q,top),
     tint(c,.824),M.WALL,[0,0,w,0,w,top-floor,0,top-floor],null,[.69,.69,.96,.96]);
 b.detail(()=>{
   b.beam(vertex(p,top-.014),vertex(q,top-.014),.036,.039,
     step?0xd5cec1:tint(c,1.11),M.GRANITE);
 });
}
function section(b,s,{a,b:q,side,i,stair,start,end}){
 const count=stair?rows*2:rows;
 const color=stair?0xbab8af:side==='south'&&i<15?clay:side==='north'&&i>45?0xbb784e:side==='east'?0xa69856:sage;
 for(let j=0;j<count;j++){
    const r=lerp(inner,outer,j/count),r1=lerp(inner,outer,(j+1)/count);
    const y=base*(1-j/count)+.052,top=base*(1-(j+1)/count)+.052;
    tier(b,rimPoint(a,r),rimPoint(q,r),rimPoint(a,r1),rimPoint(q,r1),y,top,tint(color,j%2?.95:1),stair);
 }
 if(!stair){
    fence(b,s,rimPoint(a,outer),rimPoint(q,outer),.038,true);
    fence(b,s,rimPoint(a,inner),rimPoint(q,inner),base+.059);
    return;
 }
 // At the stair edges a white tiled stringer closes the gap between
 // one seating riser and the pair of half-height treads alongside it.
 for(const [open,r] of [[start,a],[end,q]])if(open){
   const p=vertex(rimPoint(r,inner),base+.24),u=vertex(rimPoint(r,outer),.21);
   b.beam(p,u,.221,.412,tile,M.CERAMIC);
   railing(b,s,p,u,.881,green);
 }
}
function standEnds(b,s){
 const [west,end]=stadiumRim[0];
 const u=outer*cos(terrace.turn),iv=inner*cos(terrace.turn);
 for(const q of [-1,1]){
   const z=q*end,v=q*(firstTrack.straight/2+inner*sin(terrace.turn));
   b.box((west+u)/2,base/2,z,u-west,-base+.123,.245,0xb8b5a6,M.CONCRETE);
   s.wall(b.world(west,z),b.world(u,z),.199,1.16,base-.184,'wall');
   const n=ceil((u-west)/1.63);
   for(let i=0;i<n;i++)fence(b,s,[lerp(west,u,i/n),z],[lerp(west,u,(i+1)/n),z],0,true);
   b.tri([iv,base,v],[u,base,z],[u,.088,z],0xbdbdb7,M.GRANITE,[0,0,4,0,4,2]);
   const start=[iv,base+.161,v],finish=[u,.186,z];
   b.beam(start,finish,.216,.395,tile,M.CERAMIC);
   railing(b,s,start,finish,.928,green);
 }
 b.box(west,base/2,0,.198,-base+.156,end*2,0x959896,M.CONCRETE);
 s.wall(b.world(west,-end),b.world(west,end),.127,.11,base-.139,'wall');
}
function flagPlatform(b,s){
 b.at(0,base,firstTrack.straight/2+31.03,0,()=>{
  solid(b,s,0,.186,0,3.843,.257,1.393,0x775750,M.GRANITE,'plinth');
  solid(b,s,0,.353,0,3.596,.158,1.158,0xaa7c6c,M.GRANITE,'plinth');
  for(const side of [-1,0,1]){
    const h=side?9.825:10.721,x=side*1.281;
    b.post(x,.375,0,.114,.669,0x807867,M.GRANITE,9);
    b.post(x,.751,0,.066,h-.751,0xb8bcb7,M.CHROME,9,.033);
    b.ball(x,h,0,.073,.076,.073,0xdfbc65,M.METAL,8,4);
    s.circle(...b.world(x,0),.126,base+h,base,'post');
  }
 });
}
function apron(b,s,{a,end}){
 if(!end)return;
 const before=rimPoint(a,outer);
 // The middle of a two-section opening is the start of the second section.
 b.at(before[0],0,before[1],atan2(a[0],a[1]),()=>{
    const d=a[1]===0?1.08:3.76;
    b.floor(0,.057,d*.5,3.367,d+.082,0xb9b5a9,M.TILE);
    plot(b,s,0,d*.5,3.67,d+.324,'entry');
    for(const k of [-1,1]){
     b.post(k*1.416,.045,d*.73,.079,.696,0xe3b542,M.METAL,8);
     b.post(k*1.416,.529,d*.73,.084,.113,0x242d30,M.METAL,8);
     s.circle(...b.world(k*1.416,d*.73),.084,.777,0,'bollard');
    }
 });
}
export function trackTerraces(b,s){
 const {x,z}=firstTrack;
 b.at(x,0,z,0,()=>{
   b.poly(stadiumRim,base+.025,0xa95140,M.TARTAN);
   const edge=stadiumRim.map(([u,v])=>b.world(u,v));
   plot(b,s,-5.5,0,84,132,'stadium').edge=edge;
   deck(b,s,-5.5,0,84,132,(v,u)=>{
     const y=stadiumGround(x+u-5.5,z+v);
     return y+(y>base&&y<-.11?.155:.065);
   },'track').edge=edge;
   for(const span of stadiumSections){
     section(b,s,span);
     apron(b,s,span);
   }
   standEnds(b,s);
   flagPlatform(b,s);
 });
}
