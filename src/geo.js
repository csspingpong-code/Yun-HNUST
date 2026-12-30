import * as T from 'three';
import {PI,TAU,sin,cos,hypot,abs,atan2,clamp,lerp,min,max,floor,rgb,tint,rotate,offsetLine,dist} from './math.js';

export const M=Object.freeze({
 // 40–49 are reserved for the pedestrian skeleton in life.js.
 SKYLIGHT:37,POOL:38,AWNING:39,LOBBY:50,
 FLAT:0,LAWN:1,ROAD:2,TILE:3,BRICK:4,WALL:5,BARK:6,WOOD:7,ROOF:8,STONE:9,GARDEN:10,SNOW:11,EARTH:12,GRANITE:13,TARTAN:14,PLANE:15,
 WINDOW:16,GLASS:17,LAMP:18,PRINT:19,LEAF:20,GRASS:21,BUSH:22,METAL:23,FLAG:24,SCREEN:25,LINE:26,WATERJET:27,FAKE:28,BOARD:29,LED:30,CERAMIC:31,ROSETTE:32,BLOOM:33,VINYL:34,CONCRETE:35,CHROME:36,
});
export const UP=[0,1,0], DOWN=[0,-1,0], PX=[1,0,0], MX=[-1,0,0], PZ=[0,0,1], MZ=[0,0,-1];
export const norm=(x,y,z)=>{const l=hypot(x,y,z)||1;return [x/l,y/l,z/l]};
export const normal=(p,q,r)=>{
 const a=q[0]-p[0],b=q[1]-p[1],c=q[2]-p[2],d=r[0]-p[0],e=r[1]-p[1],f=r[2]-p[2];
 return norm(b*f-c*e,c*d-a*f,a*e-b*d);
};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const order=[0,1,2,0,2,3],unit=[0,0,1,0,1,1,0,1];
const identity={x:0,y:0,z:0,c:1,s:0,yaw:0};
export class Batch {
 constructor(){
  this.i=[];this.count=0;this.capacity=0;
 }
 // Build directly in the final component types instead of accumulating
 // millions of JS numbers in four growable arrays before converting them.
 grow(){
   const size=this.capacity=Math.max(128,this.capacity*2);
   const expand=(prev,Type,components)=>{
     const buffer=new Type(size*components);
     if(prev)buffer.set(prev);
     return buffer;
   };
   this.p=expand(this.p,Float32Array,3);
   this.n=expand(this.n,Int8Array,3);
   this.uvm=expand(this.uvm,Float32Array,3);
   this.dye=expand(this.dye,Uint8Array,4);
 }
 vertex(f,x,y,z,nx,ny,nz,u,v,m,color,ao=1){
   if(this.count===this.capacity)this.grow();
   const i=this.count++,k=i*3,j=i*4;
   this.p[k]=f.x+f.c*x+f.s*z;this.p[k+1]=y+f.y;this.p[k+2]=f.z+f.c*z-f.s*x;
   this.n[k]=Math.round((f.c*nx+f.s*nz)*127);this.n[k+1]=Math.round(ny*127);this.n[k+2]=Math.round((f.c*nz-f.s*nx)*127);
   this.uvm[k]=u;this.uvm[k+1]=v;this.uvm[k+2]=m;
   this.dye[j]=color>>16;this.dye[j+1]=color>>8;this.dye[j+2]=color;this.dye[j+3]=Math.round(clamp(ao)*255);
 }
}
// Prefix with the road/terrain vertices once, while packing the final
// upload. Joining by spatial cell keeps the same culling and draw count.
function geometry(batch,base=null){
 const g=new T.BufferGeometry(),offset=base?.count||0,count=offset+batch.count;
 const use=(name,key,stride,normalized=false)=>{
   const source=batch[key],used=batch.count*stride;
   let data;
   if(offset){
     data=new source.constructor(count*stride);
     data.set(base[key].subarray(0,offset*stride));
     data.set(source.subarray(0,used),offset*stride);
   }else data=used<source.length*.84?source.slice(0,used):source.subarray(0,used);
   g.setAttribute(name,new T.BufferAttribute(data,stride,normalized));
 };
 use('position','p',3);use('normal','n',3,true);
 use('uvm','uvm',3);use('dye','dye',4,true);
 // Index 65535 is reserved by WebGL 2 for primitive restart.
 const Index=count<=65535?Uint16Array:Uint32Array;
 let indices=batch.i;
 if(offset){
   indices=new Index(base.i.length+batch.i.length);
   indices.set(base.i);
   for(let i=0;i<batch.i.length;i++)indices[base.i.length+i]=batch.i[i]+offset;
 }else if(!(indices instanceof Index))indices=new Index(indices);
 g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingSphere();return g;
}
export class Builder {
 constructor(store=null) {
  this.frame=identity;this.store=store;this.mesh=new Batch();
  this.level=0;this.lastID=null;
 }
 at(x,y,z,yaw,fn) {
  const f=this.frame, a=yaw+f.yaw;
  this.frame={x:f.x+x*f.c+z*f.s,y:f.y+y,z:f.z+z*f.c-x*f.s,yaw:a,c:cos(a),s:sin(a)};
  fn(this); this.frame=f;
 }
 local(x,y,z){const f=this.frame;return [f.x+f.c*x+f.s*z,y+f.y,f.z+f.c*z-f.s*x]}
 world(x,z){const f=this.frame;return [f.x+f.c*x+f.s*z,f.z+f.c*z-f.s*x]}
 detail(fn,level=1){const prev=this.level;this.level=level;fn(this);this.level=prev}
 batch(x,z){
   if(!this.store)return this.mesh;
   const f=this.frame, size=this.level===1?70:this.level===2?42:this.level===3?288:105;
   const k=floor((f.x+x*f.c+z*f.s)/size)+floor((f.z+z*f.c-x*f.s)/size)*4096+this.level*16777216;
   if(this.lastID!==k||this.mesh.count>62000){
     this.mesh=this.store.batch(k,this.level);this.lastID=k;
   }
   return this.mesh;
 }
 vertex(a,n,u,v,m,c,ao){this.mesh.vertex(this.frame,...a,...n,u,v,m,c,ao)}
 // Local facade faces +Z. Vertices wind counterclockwise when seen from outside.
 quad(a,b,c,d,color,m=0,uv=unit,n=null,ao=1){
   const chunk=this.batch((a[0]+c[0])*.5,(a[2]+c[2])*.5),k=chunk.count;
   n=n||normal(a,b,c);
   const points=[a,b,c,d],nv=Array.isArray(n[0]),cv=Array.isArray(color),av=Array.isArray(ao);
   for(let i=0;i<4;i++){
    const p=points[i],v=nv?n[i]:n;
    chunk.vertex(this.frame,p[0],p[1],p[2],v[0],v[1],v[2],uv[i*2],uv[i*2+1],m,cv?color[i]:color,av?ao[i]:ao);
   }
   chunk.i.push(k,k+1,k+2,k,k+2,k+3);
 }
 tri(a,b,c,color,m=0,uv=unit,n=null,ao=1) {
  const chunk=this.batch(a[0],a[2]),k=chunk.count;
  n=n||normal(a,b,c);
  for(let j=0;j<3;j++){
    const p=j===0?a:j===1?b:c,v=Array.isArray(n[0])?n[j]:n;
    chunk.vertex(this.frame,p[0],p[1],p[2],v[0],v[1],v[2],uv[j*2],uv[j*2+1],m,Array.isArray(color)?color[j]:color,Array.isArray(ao)?ao[j]:ao);
  }
  chunk.i.push(k,k+1,k+2);
 }
 // Axis-aligned box in the current transform. uv lengths are real-world metres.
 box(x,y,z,w,h,d,color,m=0,shade=1) {
   const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,f=z+d*.5,k=z-d*.5;
   const g=this.batch(x,z),fr=this.frame;
   const side=(x0,z0,x1,z1,len,nx,nz)=>{
    const i=g.count;
    g.vertex(fr,x0,b,z0,nx,0,nz,0,0,m,color,shade);
    g.vertex(fr,x1,b,z1,nx,0,nz,len,0,m,color,shade);
    g.vertex(fr,x1,t,z1,nx,0,nz,len,h,m,color,1);
    g.vertex(fr,x0,t,z0,nx,0,nz,0,h,m,color,1);g.i.push(i,i+1,i+2,i,i+2,i+3);
   };
   side(l,f,r,f,w,0,1);side(r,k,l,k,w,0,-1);
   side(r,f,r,k,d,1,0);side(l,k,l,f,d,-1,0);
   const i=g.count;
   for(const q of [1,-1]){
    let yy=q>0?t:b,a=q>0?1:shade;
    g.vertex(fr,l,yy,f,0,q,0,0,0,m,color,a);
    g.vertex(fr,r,yy,f,0,q,0,w,0,m,color,a);
    g.vertex(fr,r,yy,k,0,q,0,w,d,m,color,a);
    g.vertex(fr,l,yy,k,0,q,0,0,d,m,color,a);
   }
   g.i.push(i,i+1,i+2,i,i+2,i+3,i+4,i+6,i+5,i+4,i+7,i+6);
 }
 floor(x,y,z,w,d,c,m=0,scale=1){
   const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2;
   this.quad([l,y,f],[r,y,f],[r,y,b],[l,y,b],c,m,[0,0,w/scale,0,w/scale,d/scale,0,d/scale],UP);
 }
 face(x,y,z,w,h,col,m=0,u=w,v=h,offset=0,offv=0,ao=1) {
   this.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,m,[offset,offv,offset+u,offv,offset+u,offv+v,offset,offv+v],PZ,ao);
 }
 // UV rectangles use a bottom-left origin.
 sign(x,y,z,w,h,uv,col=0xffffff,m=M.PRINT) {
   this.face(x,y,z,w,h,col,m,uv[2],uv[3],uv[0],uv[1]);
 }
 poly(p,y,c,m=0){
   const face=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]);
   for(const ids of face) {
    const t=ids.map(i=>[p[i][0],y,p[i][1]]);
    if(normal(...t)[1]<0)t.reverse();
    this.tri(...t,c,m,t.flatMap(a=>[a[0],-a[2]]),UP);
   }
 }
 strip(points,width,y,c,m=0,closed=false,offset=0,texScale=1){
  const a=offsetLine(points,offset-width*.5,closed),b=offsetLine(points,offset+width*.5,closed);
  let start=0;
  for(let i=0;i<points.length-(closed?0:1);i++){
   const j=(i+1)%points.length,end=start+dist(points[i],points[j])/texScale;
   const v=(p,idx)=>[p[0],typeof y==='number'?y:y(p[0],p[1],idx),p[1]];
   this.quad(v(a[i],i),v(b[i],i),v(b[j],j),v(a[j],j),c,m,[0,start,width/texScale,start,width/texScale,end,0,end],UP);
   start=end;
  }
 }
 // Cylinder or tapered branch from a to b, with smooth normals.
 rod(a,b,r0,r1,col,m=0,n=8,caps=true,ao=1){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz);
   if(len<.0001)return;
   const dir=[dx/len,dy/len,dz/len],u=norm(...cross(abs(dir[1])>.94?PZ:UP,dir)),v=cross(dir,u);
   const g=this.batch(a[0],a[2]),f=this.frame,k=g.count,fac=(r0-r1)/len;
   for(let i=0;i<=n;i++){
    const ca=cos(i*TAU/n),sa=sin(i*TAU/n),px=ca*u[0]+sa*v[0],py=ca*u[1]+sa*v[1],pz=ca*u[2]+sa*v[2];
    const nx=px+dir[0]*fac,ny=py+dir[1]*fac,nz=pz+dir[2]*fac,q=1/sqrt1(fac),s=(r0+r1)*PI*i/n;
    g.vertex(f,a[0]+px*r0,a[1]+py*r0,a[2]+pz*r0,nx*q,ny*q,nz*q,s,0,m,col,ao);
    g.vertex(f,b[0]+px*r1,b[1]+py*r1,b[2]+pz*r1,nx*q,ny*q,nz*q,s,len,m,col,1);
    if(i>0){const j=k+2*i;g.i.push(j-2,j,j+1,j-2,j+1,j-1)}
   }
   if(!caps)return;
   for(let j=0;j<2;j++){
    const r=j===0?r0:r1,x=j===0?a:b;
    if(!r)continue;
    const base=g.count,q=j===0?-1:1;
    for(let i=0;i<n;i++){
     let px=cos(i*TAU/n)*r,pz=sin(i*TAU/n)*r;
     g.vertex(f,x[0]+px*u[0]+pz*v[0],x[1]+px*u[1]+pz*v[1],x[2]+px*u[2]+pz*v[2],
       dir[0]*q,dir[1]*q,dir[2]*q,px,pz,m,col,j?1:ao);
     if(i>1){if(j)g.i.push(base,base+i-1,base+i);else g.i.push(base,base+i,base+i-1)}
    }
   }
 }
 post(x,y,z,r,h,c,m=0,n=8,r2=r,ao=1){this.rod([x,y,z],[x,y+h,z],r,r2,c,m,n,true,ao)}
 beam(a,b,w,h,col,m=0){
   // Rectangular beam, local width horizontal, h measured perpendicular to its length.
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz);
   if(len<.0001)return;
   this.at(a[0],a[1],a[2],atan2(dx,dz),()=>{
    const l=hypot(dx,dz),s=dy/len*h*.5,c=l/len*h*.5;
    const A=[-w*.5,c,-s],B=[w*.5,c,-s],C=[w*.5,dy+c,l-s],D=[-w*.5,dy+c,l-s];
    const E=[-w*.5,-c,s],F=[w*.5,-c,s],G=[w*.5,dy-c,l+s],H=[-w*.5,dy-c,l+s];
    const uv=[0,0,w,0,w,len,0,len],v=[0,0,h,0,h,len,0,len];
    this.quad(B,A,D,C,col,m,uv);this.quad(E,F,G,H,col,m,uv);
    this.quad(A,E,H,D,col,m,v);this.quad(F,B,C,G,col,m,v);
    this.quad(H,G,C,D,col,m);this.quad(F,E,A,B,col,m);
   });
 }
 ball(x,y,z,rx,ry,rz,c,m=0,n=10,rows=6,ao=1,wobble=0) {
  const g=this.batch(x,z),k=g.count,fr=this.frame;
  for(let j=0;j<=rows;j++) {
   const a=(j/rows-.5)*PI,cc=cos(a),ny=sin(a);
   for(let i=0;i<=n;i++){
     const b=i*TAU/n,nx=cc*cos(b),nz=cc*sin(b),r=1+wobble*(sin(3*b+a*2)*.6+sin(7*b-3*a)*.4)*cc;
     const no=norm(nx/rx,ny/ry,nz/rz);
     g.vertex(fr,x+nx*rx*r,y+ny*ry*r,z+nz*rz*r,...no,i/n*rx*TAU,j/rows*ry*PI,m,c,lerp(ao,1,j/rows));
     if(i&&j){let t=k+j*(n+1)+i;g.i.push(t-n-2,t-1,t,t-n-2,t,t-n-1)}
   }
  }
 }
 ring(x,y,z,r,t,c,m=0,n=24,sections=5,vertical=false) {
  const g=this.batch(x,z),k=g.count;
  for(let i=0;i<=n;i++)for(let j=0;j<=sections;j++){
   let a=i*TAU/n,b=j*TAU/sections,u=cos(a),v=sin(a),m0=cos(b),m1=sin(b);
   const xx=u*(r+t*m0),zz=v*(r+t*m0),yy=t*m1;
   g.vertex(this.frame,x+xx,y+(vertical?zz:yy),z+(vertical?yy:zz),u*m0,vertical?v*m0:m1,vertical?m1:v*m0,i/n*r*TAU,j/sections*t*TAU,m,c);
   if(i&&j){const q=k+i*(sections+1)+j;g.i.push(q-sections-2,q-1,q,q-sections-2,q,q-sections-1)}
  }
 }
 fromThree(geo,x,y,z,c,m=0){
   const g=this.batch(x,z),f=this.frame,k=g.count,{position:p,normal:n,uv}=geo.attributes;
   for(let i=0;i<p.count;i++){
    g.vertex(f,x+p.getX(i),y+p.getY(i),z+p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),uv?.getX(i)||0,uv?.getY(i)||0,m,c);
    if(!geo.index)g.i.push(k+i);
   }
   if(geo.index)for(const q of geo.index.array)g.i.push(k+q);
   geo.dispose();
 }
}
const sqrt1=x=>Math.sqrt(1+x*x);
export function makeGeometry(fn) {const b=new Builder();fn(b);return geometry(b.mesh)}
export class BatchPool {
 constructor(){this.pending=new Map()}
 batch(id,level) {
  let b=this.pending.get(id);
  if(b&&b.count>62000){this.flush(b,b.level);b=null}
  if(!b){b=new Batch();b.level=level;this.pending.set(id,b)}
  return b;
 }
}
export class MeshStore extends BatchPool {
 constructor(scene,mat) {
  super();
  this.scene=scene;this.mat=mat;this.nodes=[];this.tris=0;this.vertices=0;
 }
 flush(b,level,base=null){
  if(!b.count)return;
  const g=geometry(b,base),mesh=new T.Mesh(g,this.mat);
  // These coordinates are baked in world space. Their identity transforms never move.
  mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=false;
  this.tris+=g.index.count/3;this.vertices+=g.attributes.position.count;
  mesh.userData={level,center:g.boundingSphere.center,r:g.boundingSphere.radius};
  this.nodes.push(mesh);
  this.scene.add(mesh);
 }
 finish(terrain){
  if(terrain){
   for(const b of terrain.closed)this.flush(b,b.level);
   for(const [id,base] of terrain.pending){
     const b=this.pending.get(id);
     if(b)this.flush(b,b.level,base);
     else this.flush(base,base.level);
     this.pending.delete(id);
   }
   terrain.pending.clear();terrain.closed.length=0;
  }
  for(const [id,b] of this.pending){
    this.flush(b,b.level);
    this.pending.delete(id);
  }
 }
 update(x,z,far,detail,force=false){
  if(!force&&this._far===far&&this._detail===detail&&(x-this._lx)**2+(z-this._lz)**2<1.)return;
  this._far=far;this._detail=detail;this._lx=x;this._lz=z;
  const distances=[far,130*detail,56*detail,far+550];
  for(const mesh of this.nodes){
   const {center:p,r,level}=mesh.userData;
   mesh.visible=(p.x-x)**2+(p.z-z)**2<(distances[level]+r)**2;
  }
 }
}

