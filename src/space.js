import {Grid,oriented,putRect,rectPoly,inRect,inside,toLocal,cos,sin,atan2,abs,min,max,floor,ceil,sqrt,hypot,clamp,dist,lerp,sq,segmentD2,lineDistance} from './math.js';
import {outline,insideCampus,lakeAt,byRoad,baseLevel,lakeBed} from './plan.js';

// World collision data has the same local frames as the render geometry.
// Concave buildings are several volumes so arcades, courtyards and halls stay open.
export class Space {
 constructor(){
  this.solids=new Grid();this.surfaces=new Grid();this.plots=new Grid(16);this.buildings=[];this.joints=[];
  this.lights=[];this.objects=[];this.gardens=[];this.walkways=[];this.features=[];this.occupied=[];this.soundZones=[];
  this.stamps=[];this.benches=[];this.trees=[];this.reeds=[];this.bushes=[];this.models=new Map();this.movers=[];
 }
 obstacle(x,z,w,d,yaw=0,h=20,base=-1,type='building'){
  const o=oriented(x,z,w,d,yaw,{h,base,type});
  putRect(this.solids,o,1.7);
  if(type==='building')this.buildings.push(o);
  return o;
 }
 circle(x,z,r,h=9,base=0,type='post') {
  const o={x,z,r,h,base,type};const a=r+1.65;
  return this.solids.put(o,x-a,z-a,x+a,z+a);
 }
 wall(a,b,w=.14,h=1.2,base=-.1,type='rail'){
  return this.obstacle((a[0]+b[0])*.5,(a[1]+b[1])*.5,w,dist(a,b)+.06,atan2(b[0]-a[0],b[1]-a[1]),h,base,type);
 }
 reserve(x,z,w,d,yaw=0,kind='paving'){
  const o=oriented(x,z,w,d,yaw,{kind});
  putRect(this.plots,o,8);this.occupied.push(o);return o;
 }
 clear(x,z,pad=0,ignore=null){
  if(byRoad(x,z,pad)||lakeAt(x,z))return false;
  for(const o of this.plots.get(x,z))if(o.kind!==ignore&&inRect(o,x,z,pad)&&
    (!o.edge||inside(x,z,o.edge)||lineDistance(x,z,o.edge,true)<pad))return false;
  for(const o of this.solids.get(x,z)){
    if(o.r?((x-o.x)**2+(z-o.z)**2<(o.r+pad)**2):inRect(o,x,z,pad))return false;
  }
  return true;
 }
 // y is a height or a function of local forward distance and sideways offset.
 deck(x,z,w,d,yaw,y,kind='stone',bridge=false) {
  const o=oriented(x,z,w,d,yaw,{y,kind,bridge});
  putRect(this.surfaces,o,.65);
  this.walkways.push(o);
  if(bridge)this.reserve(x,z,w+.6,d+.2,yaw,'bridge');
  return o;
 }
 bridge(a,b,w,y,kind='wood'){
  const l=dist(a,b);
  return this.deck((a[0]+b[0])/2,(a[1]+b[1])/2,w,l+.32,atan2(b[0]-a[0],b[1]-a[1]),y,kind,true);
 }
 floorAt(x,z,feet=0,level=baseLevel(x,z)) {
  let y=level,kind='',bridge=false,deck=false;
  for(const o of this.surfaces.get(x,z)){
   if(!inRect(o,x,z,.04)||o.edge&&!inside(x,z,o.edge))continue;
   const lx=x-o.x,lz=z-o.z;
   const yy=typeof o.y==='number'?o.y:o.y(lx*o.s+lz*o.c,lx*o.c-lz*o.s);
   // A high walkway has a second usable surface underneath. Only step
   // onto it from the stairs or when already above the slab.
   if(o.upper&&yy>feet+.48)continue;
   if(yy>y){y=yy;kind=o.kind;deck=true}
   if(o.bridge)bridge=true;
  }
  if(!kind){const r=byRoad(x,z);kind=r?r.style==='road'?'stone':'path':'grass';if(r)y+=.07}
  return {y,kind,bridge,water:level===lakeBed&&!bridge,deck};
 }
 nearbyBoundary(x,z,margin=3){
   if(insideCampus(x,z))return false;
   return lineDistance(x,z,outline,true)>margin;
 }
 safe(x,z,y=0,r=.35,h=1.68,checkEdge=true) {
  if(checkEdge&&this.nearbyBoundary(x,z))return false;
  const f=this.floorAt(x,z,y);
  if(f.water)return false;
  return this.resolve(x,z,y===0?f.y:max(y,f.y),r,h,true,true)===null;
 }
 // Return the shortest horizontal separation from the colliding capsule. Substeps
 // in move() prevent thin railings from being crossed at full bicycle speed.
 resolve(x,z,y,r,h,testOnly=false,moving=false) {
  let changed=false;
  const cells=this.solids.get(x,z),n=cells.length,count=n+(moving?this.movers.length:0);
  for(let i=0;i<count;i++) {
   const o=i<n?cells[i]:this.movers[i-n];
   if(o.off||y>=o.h-.015||y+h<=o.base+.01)continue;
   let a=x-o.x,b=z-o.z;
   if(o.r){
    const q=a*a+b*b,rr=o.r+r;
    if(q>=rr*rr)continue;
    if(testOnly)return o;
    let k=rr/(sqrt(q)||1);
    x=o.x+(q<1e-10?rr:a*k);z=o.z+b*k;
   } else {
    if(abs(a)>o.ex+r||abs(b)>o.ez+r)continue;
    let u=a*o.c-b*o.s,v=b*o.c+a*o.s;
    const dx=abs(u)-o.hw,dz=abs(v)-o.hd;
    if(dx>=r||dz>=r)continue;
    const sx=u<0?-1:1,sz=v<0?-1:1;
    if(dx>0&&dz>0){
      const d=sqrt(dx*dx+dz*dz);if(d>=r)continue;
      u+=sx*(r/d-1)*dx;v+=sz*(r/d-1)*dz;
    }else if(dx>dz)u=sx*(o.hw+r);else v=sz*(o.hd+r);
    if(testOnly)return o;
    x=o.x+u*o.c+v*o.s;z=o.z+v*o.c-u*o.s;
   }
   changed=true;
  }
  return changed?{x,z}:null;
 }
 move(p,dx,dz,r=.33,h=1.68) {
  const count=ceil(max(abs(dx),abs(dz))/.22)||1;
  let blocked='',onFloor=p.grounded;
  for(let i=0;i<count;i++){
   const px=p.x,pz=p.z;let x=px+dx/count,z=pz+dz/count;
   for(let j=0;j<3;j++){
     const q=this.resolve(x,z,p.y,r,h,false,true);
     if(!q)break;
     x=q.x;z=q.z;
   }
   // Carry the supporting height between substeps. At low frame rates a
   // sprint can cross several risers in one tick on an upper-level stair.
   let feet=p.y,drop=false;
   const test=(u,v)=>{
    if(this.nearbyBoundary(u,v,2.9)){blocked='edge';return false}
    const f=this.floorAt(u,v,p.y);
    if(f.water){blocked='water';return false}
    if(f.y>p.y+.48&&f.y>this.floorAt(px,pz,p.y).y+.48)return false;
    drop=f.y<p.y-.48;
    feet=onFloor&&!drop&&f.y<=p.y+.48?f.y:p.y;
    return true;
   };
   // A correction by the last wall can move the capsule back into an earlier
   // one at an inside corner. Validate the settled pose before committing it.
   const fits=(u,v)=>test(u,v)&&!this.resolve(u,v,feet,r-.00001,h,true,true);
   if(!fits(x,z)){
     const nx=px+dx/count,nz=pz+dz/count;
     if(abs(nx-px)>1e-7&&fits(nx,pz)){x=nx;z=pz}
     else if(abs(nz-pz)>1e-7&&fits(px,nz)){x=px;z=nz}
     else break;
   }
   p.x=x;p.z=z;
   if(drop)onFloor=false;
   p.y=feet;
  }
  return blocked;
 }
 closest(x,z,y,forward,filter){
  let target=null,score=Infinity;
  for(const o of this.objects) {
   if((filter&&!filter(o))||o.disabled)continue;
   const dx=o.x-x,dz=o.z-z,dy=(o.y??1)-y,dd=dx*dx+dz*dz+dy*dy*.32;
   if(dd>o.range*o.range)continue;
   const d=sqrt(dd)||.01, dot=(dx*forward.x+dy*forward.y+dz*forward.z)/d;
   if(dot<.28&&d>1.62&&!o.omni)continue;
   const priority=d*(1.28-clamp(dot)*.60)+(o.bias||0);
   if(priority<score){score=priority;target=o}
  }
  return target;
 }
 interact(type,x,z,y,label,opts={}){
  const o={type,x,z,y,label,range:3.2,...opts};this.objects.push(o);return o;
 }
 instance(name,x,y,z,yaw=0,s=1,tint=0xffffff){
  let a=this.models.get(name);if(!a)this.models.set(name,a=[]);
  const o={x,y,z,yaw,s,tint};a.push(o);return o;
 }
 light(x,y,z,strength=1,color=0xffdb97,r=9) {
  const o={x,y,z,strength,color,r};this.lights.push(o);return o;
 }
 shadow(x,z,w,d,amount=.4,yaw=0,blur=1.8,round=false){
   this.stamps.push({x,z,w,d,amount,yaw,blur,round});
 }
}
// Common geometry + collision helpers keep the world, map and interaction anchors aligned.
export function solid(b,s,x,y,z,w,h,d,c,m=0,kind='building',shade=.8){
 b.box(x,y,z,w,h,d,c,m,shade);
 const [u,v]=b.world(x,z);
 const top=b.frame.y+y+h/2,base=top-h;
 const o=s.obstacle(u,v,w,d,b.frame.yaw,top,base,kind);
 if(base<.7&&h>.35)s.shadow(u,v,w+.2,d+.2,.36,b.frame.yaw,kind==='building'?2.7:.7);
 return o;
}
export function deck(b,s,x,z,w,d,y,kind='stone',bridge=false){
 const [u,v]=b.world(x,z);
 return s.deck(u,v,w,d,b.frame.yaw,typeof y==='number'?y+b.frame.y:y,kind,bridge);
}
export function plot(b,s,x,z,w,d,kind='paving'){
 const [u,v]=b.world(x,z);
 return s.reserve(u,v,w,d,b.frame.yaw,kind);
}
export function anchor(b,s,type,x,y,z,label,opts={}){
 const [u,h,v]=b.local(x,y,z);
 return s.interact(type,u,v,h,label,{yaw:b.frame.yaw,...opts});
}

