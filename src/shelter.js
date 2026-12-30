import * as T from 'three';
import {M} from './geo.js';

// Top-down projection of permanent surface triangles. Only one byte per cell
// is needed. The exact same height field drives precipitation, wetness, frost,
// the sound mix and the flight ceiling. Do not project foliage or people.
export const roofW=3584,roofH=4096;
const sx=roofW/1216,sz=roofH/1408,origin=256;
const materials=new Uint8Array(64);
for(const m of [M.FLAT,M.ROOF,M.WALL,M.WOOD,M.METAL,M.STONE,M.GRANITE,M.TILE,M.BRICK,M.GLASS,M.CERAMIC,M.SKYLIGHT,M.AWNING])materials[m]=1;
export class Shelter {
 constructor(nodes){
   const grid=this.data=new Uint8Array(roofW*roofH);
   for(const node of nodes){
     if(node.userData.level===3)continue;
     const g=node.geometry;
     const p=g.attributes.position.array,uv=g.attributes.uvm.array,index=g.index.array;
     for(let i=0;i<index.length;i+=3){
       const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3,m=uv[a+2];
       if(!materials[m])continue;
       const y=p[a+1],dy=p[b+1]-y,ey=p[c+1]-y;
       // The gallery roof over the lowered island is below street eye level.
       if(m!==M.ROOF&&m!==M.AWNING&&y<2.04&&y+dy<2.04&&y+ey<2.04)continue;
       const x=p[a]*sx-.5,z=(p[a+2]-origin)*sz-.5;
       const vx=(p[b]-p[a])*sx,vz=(p[b+2]-p[a+2])*sz;
       const wx=(p[c]-p[a])*sx,wz=(p[c+2]-p[a+2])*sz;
       const det=vx*wz-wx*vz;
       if(Math.abs(det)<(m===M.ROOF?.005:1.72))continue;
       const x0=Math.max(0,Math.ceil(x+Math.min(0,vx,wx)-.0001));
       const z0=Math.max(0,Math.ceil(z+Math.min(0,vz,wz)-.0001));
       const x1=Math.min(roofW-1,Math.floor(x+Math.max(0,vx,wx)+.0001));
       const z1=Math.min(roofH-1,Math.floor(z+Math.max(0,vz,wz)+.0001));
       for(let v=z0;v<=z1;v++)for(let u=x0;u<=x1;u++){
         const f=((u-x)*wz-(v-z)*wx)/det;
         const h=((v-z)*vx-(u-x)*vz)/det;
         if(f<-.0001||h<-.0001||f+h>1.0001)continue;
         const k=v*roofW+u,top=Math.min(255,Math.round(4*(y+dy*f+ey*h)));
         if(top>grid[k])grid[k]=top;
       }
     }
   }
   const tex=this.texture=new T.DataTexture(grid,roofW,roofH,T.RedFormat,T.UnsignedByteType);
   tex.minFilter=tex.magFilter=T.NearestFilter;
   tex.generateMipmaps=false;tex.needsUpdate=true;
 }
 at(x,z){
   const i=Math.floor(x*sx),j=Math.floor((z-origin)*sz);
   if(i<0||j<0||i>=roofW||j>=roofH)return 0;
   return this.data[j*roofW+i]*.25;
 }
}

export const shuttleHalfWidth=1.075,shuttleHalfLength=2.965,shuttleHeight=2.764;
export const fleetSize=3;
export const shelterGLSL=`
uniform highp sampler2D roofHeight;
uniform vec4 shuttleCover[${fleetSize}];
uniform vec4 shuttleDir[${fleetSize}];
float coverAt(vec3 p){
 vec2 uv=(p.xz-vec2(0.,256.))/vec2(1216.,1408.);
 float h=textureLod(roofHeight,uv,0.).r*63.75;
 // Zero denotes open sky, even when the player is below street level.
 if(h==0.)h=-5.;
 for(int i=0;i<${fleetSize};i++){
   vec4 bus=shuttleCover[i];
   vec2 d=p.xz-bus.xz;
   if(dot(d,d)>18.)continue;
   vec4 dir=shuttleDir[i];
   float along=dot(d,vec2(-dir.y,dir.x));
   // Project the pitched roof vertically. The bridge rises under both axles.
   float z=(along-dir.z*bus.w)/dir.w;
   if(abs(dot(d,dir.xy))<${shuttleHalfWidth}&&abs(z)<${shuttleHalfLength}){
     h=max(h,bus.y+(bus.w-dir.z*along)/dir.w);
   }
 }
 return h;
}
`;
