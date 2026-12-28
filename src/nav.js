import {insideCampus,byRoad} from './plan.js';
import {hypot,abs,floor,min,max,sq,lerp} from './math.js';

// Lazy 2 m navigation grid. The A* cost favours paving. Narrow lake crossings
// and doors are tested against the same collision data as walking.
const W=614,H=692,N=W*H,Z=270;
const ix=(x,z)=>Math.round((z-Z)/2)*W+Math.round(x/2);
const X=i=>(i%W)*2,Y=i=>floor(i/W)*2+Z;
const neighbours=[1,W,-1,-W,1+W,1-W,W-1,-W-1];
const returnDir=[2,3,0,1,7,6,5,4];
const NAV_RADIUS=.443;
class Heap {
 constructor(){this.a=[]}
 push(idx,f){
   const a=this.a;let i=a.length,p;
   while(i>0&&a[p=(i-1)>>1][1]>f){a[i]=a[p];i=p}
   a[i]=[idx,f];
 }
 pop(){
   let a=this.a,val=a[0],c=a.pop();if(!a.length)return val;
   let i=0;
   for(;;){
    let l=i*2+1;
    if(l>=a.length)break;
    if(l+1<a.length&&a[l+1][1]<a[l][1])l++;
    if(a[l][1]>=c[1])break;
    a[i]=a[l];i=l;
   }
   a[i]=c;return val;
 }
}
export class Router {
 constructor(s) {
   this.s=s;this.weights=new Uint8Array(N);
   this.tested=new Uint8Array(N);this.open=new Uint8Array(N);
   this.cost=new Float32Array(N);this.from=new Int32Array(N);this.closed=new Uint8Array(N);
   this.current=null;this.points=[];this.remain=0;this.timer=0;
 }
 sample(x,z){
   if(!insideCampus(x,z))return 255;
   const s=this.s,f=s.floorAt(x,z);
   if(f.water)return 255;
   const hit=s.resolve(x,z,f.y,NAV_RADIUS,1.7,true);
   if(hit&&hit.type!=='door')return 255;
   if(f.bridge)return 10;
   if(byRoad(x,z))return 10;
   if(f.deck||f.kind==='path'||f.kind==='stone')return 12;
   return 17;
 }
 weight(i) {
   if(i<0||i>=N)return 255;
   return this.weights[i]||(this.weights[i]=this.sample(X(i),Y(i)));
 }
 // The vertices alone do not catch thin objects such as a rail or a sign.
 // Sweep between grid nodes, cache both directions and recheck after a
 // layer of route simplification. The reading room door is user-operable.
 clear(x,z,tx,tz,r=NAV_RADIUS){
   const s=this.s,l=hypot(tx-x,tz-z);
   const n=Math.max(1,Math.ceil(l/.312));
   let h=s.floorAt(x,z).y;
   for(let i=1;i<=n;i++){
     const u=lerp(x,tx,i/n),v=lerp(z,tz,i/n);
     const f=s.floorAt(u,v);
     if(f.water||abs(f.y-h)>.457||!insideCampus(u,v))return false;
     const hit=s.resolve(u,v,f.y,r,1.69,true);
     if(hit&&hit.type!=='door')return false;
     h=f.y;
   }
   return true;
 }
 edge(i,j,k){
   const mask=1<<j;
   if((this.tested[i]&mask)!==0)return (this.open[i]&mask)!==0;
   const flip=1<<returnDir[j];
   this.tested[i]|=mask;this.tested[k]|=flip;
   if(!this.clear(X(i),Y(i),X(k),Y(k)))return false;
   this.open[i]|=mask;this.open[k]|=flip;return true;
 }
 compress(path){
   if(path.length<=2)return path;
   const out=[path[0]];
   let i=0;
   while(i<path.length-1){
    const [x,z]=path[i];
    let d=0,j=i+1;
    for(let k=i+1;k<path.length;k++){
      d+=hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]);
      if(k===i+1)continue;
      if(d>16.2)break;
      const [tx,tz]=path[k];
      if(hypot(tx-x,tz-z)>d*.914&&this.clear(x,z,tx,tz)){j=k}
    }
    if(sq(out[out.length-1][0]-path[j][0])+sq(out[out.length-1][1]-path[j][1])>.002)out.push(path[j]);
    i=j;
   }
   return out;
 }
 closest(x,z){
   let start=ix(x,z),d=Infinity,answer=-1;
   const radius=this.s.floorAt(x,z).kind==='stand'?9:3;
   for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
    const k=start+i+j*W,r=sq(x-X(k))+sq(z-Y(k));
    if(r<d&&this.weight(k)!==255&&this.clear(x,z,X(k),Y(k),.329)){d=r;answer=k}
   }
   return answer;
 }
 path(x,z,tx,tz){
   const start=this.closest(x,z),end=this.closest(tx,tz);
   if(start<0||end<0)return [];
   const g=this.cost,prev=this.from,visited=this.closed;
   g.fill(Infinity);prev.fill(-1);visited.fill(0);g[start]=0;
   const heap=new Heap();heap.push(start,0);

   let iterations=0;
   const targetX=X(end),targetZ=Y(end);
   while(heap.a.length&&++iterations<176000){
    const [i]=heap.pop();
    if(visited[i])continue;
    if(i===end){
       const path=[[tx,tz]];
       let l=0;
       for(let k=i;k>=0;k=prev[k]){if(k-prev[k]!==l){path.push([X(k),Y(k)]);l=k-prev[k]}}
       path.push([x,z]);return this.compress(path.reverse());
    }
    visited[i]=1;
    for(let j=0;j<8;j++){
      const k=i+neighbours[j];
      if(visited[k])continue;
      const w=this.weight(k);
      if(w===255)continue;
      let next=g[i]+w*(j<4?1:1.4142);
      if(next>=g[k]-.003)continue;
      if(!this.edge(i,j,k))continue;
      g[k]=next;prev[k]=i;
      const dx=abs(X(k)-targetX),dz=abs(Y(k)-targetZ);
      heap.push(k,next+6.38*(max(dx,dz)+.414*min(dx,dz)));
    }
   }
   return [];
 }
 update(p,target,dt){
   if(!target){this.current=null;this.points.length=0;this.remain=0;return}
   this.timer+=dt;
   if(target!==this.current||this.timer>.68&&(sq(p.x-this.lastX)+sq(p.z-this.lastZ)>36)){
    this.timer=0;this.current=target;this.lastX=p.x;this.lastZ=p.z;
    this.points=this.path(p.x,p.z,target.x,target.z);
   }
   if(this.points.length>1){
    this.points[0]=[p.x,p.z];
    while(this.points.length>2&&hypot(this.points[1][0]-p.x,this.points[1][1]-p.z)<1.38)this.points.splice(1,1);
   }
   this.remain=0;
   for(let j=1;j<this.points.length;j++){
    const a=this.points[j-1],d=this.points[j];this.remain+=hypot(a[0]-d[0],a[1]-d[1]);
   }
 }
}

