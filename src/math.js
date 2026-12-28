// Coordinates follow the supplied plan. North is −Z, east is +X. Heights are in game metres.
export const PI=Math.PI, TAU=PI*2, DEG=PI/180, {cos,sin,abs,min,max,sqrt,hypot,atan2,floor,ceil,round}=Math;
export const clamp=(x,a=0,b=1)=>max(a,min(x,b)), lerp=(a,b,t)=>a+(b-a)*t, sq=x=>x*x;
export const smooth=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t) };
export const ease=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const angle=a=>atan2(sin(a),cos(a));
export const heading=(dx,dz)=>atan2(-dx,-dz);
export const bearing=(dx,dz)=>atan2(dx,dz);
export const dist=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
export const mixPoint=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
export const rotate=(x,z,yaw)=>[x*cos(yaw)+z*sin(yaw),z*cos(yaw)-x*sin(yaw)];
export function rng(seed) {
  let a=seed|0;
  function r(l=0,h=1){
    a=(a+0x6D2B79F5)|0;
    let t=Math.imul(a^(a>>>15),1|a);
    t=t+Math.imul(t^(t>>>7),61|t)^t;
    return l+(h-l)*(((t^(t>>>14))>>>0)/4294967296);
  }
  r.pick=xs=>xs[floor(r()*xs.length)];
  r.chance=p=>r()<p;
  return r;
}
export function hash(x,z){
 let a=Math.imul(x|0,0x1f1f1f1f)^Math.imul(z|0,0x2948af03);
 a=Math.imul(a^(a>>>16),0x7feb352d);
 a=Math.imul(a^(a>>>15),0x846ca68b);
 return ((a^(a>>>16))>>>0)/4294967296;
}
export function noise(x,z) {
 const u=floor(x),v=floor(z), s=smooth(0,1,x-u),t=smooth(0,1,z-v);
 return lerp(lerp(hash(u,v),hash(u+1,v),s),lerp(hash(u,v+1),hash(u+1,v+1),s),t);
}
export const rgb=c=>[(c>>>16)&255,(c>>>8)&255,c&255];
export const pack=(r,g,b)=>(clamp(round(r),0,255)<<16)|(clamp(round(g),0,255)<<8)|clamp(round(b),0,255);
export const tint=(c,t)=>pack(((c>>16)&255)*t,((c>>8)&255)*t,(c&255)*t);
export const blend=(c,d,t)=>pack(lerp((c>>16)&255,(d>>16)&255,t),lerp((c>>8)&255,(d>>8)&255,t),lerp(c&255,d&255,t));
export const hex=c=>'#'+c.toString(16).padStart(6,'0');
export function bounds(points) {
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
 for(const [x,z] of points){x0=min(x,x0);x1=max(x,x1);z0=min(z,z0);z1=max(z,z1)}
 return {x0,x1,z0,z1};
}
export function inside(x,z,poly){
 let odd=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const a=poly[i],b=poly[j];
   if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])odd=!odd;
 }
 return odd;
}
export function segmentD2(x,z,a,b) {
 const dx=b[0]-a[0],dz=b[1]-a[1], t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));
 return sq(x-a[0]-t*dx)+sq(z-a[1]-t*dz);
}
export function lineDistance(x,z,line,loop=false){
 let d=Infinity;
 for(let i=1;i<line.length;i++)d=min(d,segmentD2(x,z,line[i-1],line[i]));
 if(loop)d=min(d,segmentD2(x,z,line[0],line.at(-1)));
 return sqrt(d);
}
// Chaikin rounds corners without shifting straight road ends or overshooting a shore.
export function roundPath(points,iterations=2,closed=false) {
 let p=points;
 for(let i=0;i<iterations;i++) {
   const q=[]; if(!closed)q.push(p[0]);
   for(let j=0;j<p.length-(closed?0:1);j++){
     const a=p[j],b=p[(j+1)%p.length];
     q.push(mixPoint(a,b,.25),mixPoint(a,b,.75));
   }
   if(!closed)q.push(p.at(-1));p=q;
 }
 return p;
}
export function ellipse(x,z,w,d,n=40) {
 return Array.from({length:n},(_,i)=>[x+cos(TAU*i/n)*w*.5,z+sin(TAU*i/n)*d*.5]);
}
export function offsetLine(p,d,closed=false) {
 const n=p.length;
 return p.map(([x,z],i)=>{
  const a=p[i?i-1:closed?n-1:0],b=p[i<n-1?i+1:closed?0:n-1];
  const d0=hypot(x-a[0],z-a[1])||1,d1=hypot(b[0]-x,b[1]-z)||1;
  let dx=(x-a[0])/d0+(b[0]-x)/d1, dz=(z-a[1])/d0+(b[1]-z)/d1;
  const scale=d/max(.001,hypot(dx,dz));
  return [x-dz*scale,z+dx*scale];
 });
}
export function measure(p,closed=false){
 const points=closed?[...p,p[0]]:p, marks=[0];
 for(let i=1;i<points.length;i++)marks.push(marks[i-1]+dist(points[i-1],points[i]));
 const length=marks.at(-1);
 function at(s,side=0) {
   s=closed?((s%length)+length)%length:clamp(s,0,length);
   let l=1,h=points.length-1;
   while(l<h){const m=(l+h)>>1;if(marks[m]<s)l=m+1;else h=m}
   const start=points[l-1],end=points[l],span=max(.00001,marks[l]-marks[l-1]);
   const dx=(end[0]-start[0])/span,dz=(end[1]-start[1])/span;
   return {x:start[0]+dx*(s-marks[l-1])-side*dz,z:start[1]+dz*(s-marks[l-1])+side*dx,dx,dz,yaw:atan2(dx,dz)};
 }
 return {points,length,at,marks};
}
export class Grid {
 constructor(step=12){this.step=step;this.cells=new Map()}
 key(x,z){return floor(x/this.step)+floor(z/this.step)*32768}
 put(o,x0,z0,x1,z1) {
  for(let i=floor(x0/this.step);i<=floor(x1/this.step);i++){
   for(let j=floor(z0/this.step);j<=floor(z1/this.step);j++){
    const k=i+j*32768;
    let a=this.cells.get(k); if(!a)this.cells.set(k,a=[]); a.push(o);
   }
  }
  return o;
 }
 get(x,z){return this.cells.get(this.key(x,z))||empty}
}
const empty=Object.freeze([]);
export function toLocal(o,x,z){
 let a=x-o.x,b=z-o.z;
 return [a*o.c-b*o.s,b*o.c+a*o.s];
}
export function oriented(x,z,w,d,yaw=0,extra={}) {
 const s=sin(yaw),c=cos(yaw),hw=w/2,hd=d/2;
 return {x,z,hw,hd,yaw,c,s,ex:abs(hw*c)+abs(hd*s),ez:abs(hw*s)+abs(hd*c),...extra};
}
export function putRect(grid,o,r=0){return grid.put(o,o.x-o.ex-r,o.z-o.ez-r,o.x+o.ex+r,o.z+o.ez+r)}
export function inRect(o,x,z,r=0){
 const a=x-o.x,b=z-o.z;return abs(a*o.c-b*o.s)<o.hw+r&&abs(b*o.c+a*o.s)<o.hd+r;
}
export function rectPoly(o){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[o.x+o.c*o.hw*s+o.s*o.hd*t,o.z-o.s*o.hw*s+o.c*o.hd*t]);
}

