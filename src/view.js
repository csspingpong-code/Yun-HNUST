import * as T from 'three';
import {Climate,skyVert,skyFrag} from './sky.js';
import {sceneVS,sceneFS,depthFS} from './surface.js';
import {Post} from './post.js';
import {Water} from './water.js';
import {Shelter,fleetSize} from './shelter.js';
import {Builder,MeshStore} from './geo.js';
import {min,max,clamp,sq} from './math.js';
import {canvas,loadTextures} from './texture.js';
import {groundBounds as bounds,groundSize as size} from './terrain.js';

export const PRESETS=[
 {name:'流畅',maxPixels:920000,shadow:1024,shadowFar:1024,far:280,lod:.62,ao:0,aa:1,bloom:0,mirror:0,grass:.35},
 {name:'均衡',maxPixels:1500000,shadow:1536,shadowFar:1024,far:400,lod:.85,ao:.65,aa:1,bloom:1,mirror:.35,grass:.65},
 {name:'精细',maxPixels:2150000,shadow:2048,shadowFar:1536,far:500,lod:1.05,ao:.9,aa:1,bloom:1,mirror:.5,grass:.9},
 {name:'极致',maxPixels:4400000,shadow:4096,shadowFar:3072,far:705,lod:1.43,ao:1.05,aa:1,bloom:1,mirror:.74,grass:1.35}
];

const u=value=>({value});
const vec=()=>new T.Vector3();
function releaseBuffer(){this.array=null}
function releasePixels(texture){texture.image.data=null}
const shadowTarget=(size)=>{
  const target=new T.WebGLRenderTarget(size,size,{depthBuffer:true,stencilBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const depth=target.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType);
  depth.magFilter=T.LinearFilter;depth.minFilter=T.LinearFilter;depth.compareFunction=T.LessEqualCompare;
  return target;
};
function lightmap(s,low){
 const map=canvas(size),ctx=map.getContext('2d',{willReadFrequently:true});
 ctx.setTransform(size/bounds[2],0,0,size/bounds[3],-bounds[0]*size/bounds[2],-bounds[1]*size/bounds[3]);
 ctx.fillStyle='#ff00ff';ctx.fillRect(bounds[0],bounds[1],bounds[2],bounds[3]);
 function spot(x,z,w,d,col,alpha){
  ctx.save();ctx.translate(x,z);ctx.scale(w,d);ctx.globalAlpha=alpha;
  const grad=ctx.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,col);grad.addColorStop(.45,col+'84');grad.addColorStop(1,col+'00');
  ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 for(const stamp of s.stamps) {
  const {x,z,w,d,amount,yaw,blur,round}=stamp;
  if(round){spot(x,z,w/2,d/2,'#000000',amount);continue}
  ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);
  ctx.fillStyle='#000000';
  for(let i=1;i<=6;i++){
   const a=i*blur/6;
   ctx.globalAlpha=amount*(1.45-i*.126)/6;
   ctx.fillRect(-w*.5-a,-d*.5-a,w+2*a,d+2*a);
  }
  ctx.restore();
 }
 ctx.globalCompositeOperation='lighter';
 for(const l of s.lights)spot(l.x,l.z,l.r*.93,l.r*.93,'#00ff00',min(1,l.strength*.73));
 const bytes=ctx.getImageData(0,0,size,size).data;
 map.width=map.height=1;
 // The previously opaque alpha channel stores the depth below the street
 // for ground splashes. Keep open water at zero, it has its own rain shader.
 const sx=bounds[2]/size,sz=bounds[3]/size;
 for(const {left,top,right,bottom,levels} of low){
  let n=0;
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const level=levels[n++];
   if(level>=0)continue;
   const f=s.floorAt(bounds[0]+(i+.5)*sx,bounds[1]+(j+.5)*sz,0,level);
   bytes[(j*size+i)*4+3]=f.water?0:255*(1+min(0,f.y)/4);
  }
 }
 const t=new T.DataTexture(new Uint8Array(bytes.buffer),size,size,T.RGBAFormat);
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}

class SunMap {
 constructor(view,span,depth,slot) {
   this.view=view;this.span=span;this.depth=depth;this.slot=slot;
   const cam=this.cam=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.25,depth);
   // Layer 1 is cached scenery. Layer 2 follows the current actor poses.
   cam.layers.set(slot===3?2:1);this.last=vec().setScalar(1e5);this.key=vec();
   this.pv=view.shared['lightPV'+slot].value;
   this._center=vec();this._dv=vec();this._origin=vec();
 }
 resize(size) {
   if(this.target?.width===size)return;
   this.target?.dispose();
   this.target=shadowTarget(size);
   this.view.shared[['shNear','shFar','shActors'][this.slot-1]].value=this.target.depthTexture;
   this.last.setScalar(1e5);
 }
 draw(force) {
   const {scene,camera,climate,renderer,depthMat,frame}=this.view;
   const cam=this.cam,near=this.slot!==2,dir=climate.uniforms.keyDir.value;
   const center=this._center.copy(camera.position);
   const dv=camera.getWorldDirection(this._dv);
   center.x+=dv.x*(near?8:36);center.z+=dv.z*(near?8:36);center.y=clamp(center.y,3,80);
   const d=this.last.distanceToSquared(center);
   if(!force&&d<(near?6:144)&&this.key.distanceToSquared(dir)<.0000025&&(frame%(near?24:90)!==0||climate.cloud>.85))return;
   this.last.copy(center);this.key.copy(dir);
   cam.position.copy(dir).multiplyScalar(this.depth*.56).add(center);cam.lookAt(center);cam.updateMatrixWorld();
   // Stabilize the shadow on a texel grid to avoid crawling on very slow walks.
   cam.projectionMatrix.elements[12]=0;
   cam.projectionMatrix.elements[13]=0;
   const k=this.target.width*.5;
   const origin=this._origin.set(0,0,0).project(cam);
   cam.projectionMatrix.elements[12]=(Math.round(origin.x*k)-origin.x*k)/k;
   cam.projectionMatrix.elements[13]=(Math.round(origin.y*k)-origin.y*k)/k;
   this.pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   scene.overrideMaterial=depthMat;
   renderer.setRenderTarget(this.target);renderer.clear();renderer.render(scene,cam);
   scene.overrideMaterial=null;
 }
}
export class View {
 constructor(dom,assets,quality=2) {
  const r=this.renderer=new T.WebGLRenderer({canvas:dom,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false,stencil:false});
  r.info.autoReset=false;r.autoClear=false;r.setClearColor(0x779ebf,1);
  this.camera=new T.PerspectiveCamera(65,1,.12,1600);
  this.scene=new T.Scene();
  this.climate=new Climate(assets);
  this.assets=assets;
  this.frustum=new T.Frustum();
  this._pv=new T.Matrix4();this._col=new T.Color();this._near=[];
  this.shared={
   ...this.climate.uniforms,leaves:u(assets.leaves),labels:u(assets.atlas.tex),colorTiles:u(assets.albedo),normalTiles:u(assets.normals),
   shNear:u(null),shFar:u(null),shActors:u(null),actorTexel:u(0),
   lightPV1:u(new T.Matrix4()),lightPV2:u(new T.Matrix4()),lightPV3:u(new T.Matrix4()),
   texel:u(new T.Vector2()),shadowMode:u(2),groundInfo:u(null),roofHeight:u(null),
   shuttleCover:u(Array.from({length:fleetSize},()=>new T.Vector4(-50,0,-50,0))),
   shuttleDir:u(Array.from({length:fleetSize},()=>new T.Vector4(1,0,0,1))),
   groundRect:u(new T.Vector4(bounds[0],bounds[1],1/bounds[2],1/bounds[3])),
   inMirror:u(0),mirrorLevel:u(0),detailLevel:u(quality),torch:u(0),lookDir:u(vec()),activeLamp:u(vec()),lantern:u(0),
   lampTints:u(Array.from({length:6},vec)),lampSpots:u(Array.from({length:6},()=>new T.Vector4())),lampCount:u(0)
  };
  const mat=(vertexShader,fragmentShader,params={})=>new T.ShaderMaterial({uniforms:this.shared,vertexShader,fragmentShader,glslVersion:T.GLSL3,side:T.DoubleSide,...params});
  this.mat=mat(sceneVS,sceneFS);
  this.instances=mat(sceneVS,sceneFS,{defines:{CAMPUS_INSTANCES:1}});
  this.depthMat=mat(sceneVS,depthFS,{colorWrite:false,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:2.});
  this.sky=new T.Mesh(new T.SphereGeometry(12,36,16),mat(skyVert,skyFrag,{side:T.BackSide,depthWrite:false}));
  this.sky.frustumCulled=false;this.sky.renderOrder=4;this.scene.add(this.sky);
  this.store=new MeshStore(this.scene,this.mat);
  this.geo=new Builder(this.store);
  this.post=new Post(r);
  this.sun1=new SunMap(this,69,255,1);this.sun2=new SunMap(this,333,645,2);
  this.actorSun=new SunMap(this,78,190,3);
  this.water=new Water(this.scene,this.shared,r);
  this.frame=0;this.dirty=true;this.scale=1;this.setQuality(quality);
 }
 precompile(){
  // Queue shader links before building the campus. Compile against the same
  // linear target as the scene. The two mesh types need different vertex shaders.
  const {renderer:r,camera,scene,sky,post}=this;
  const previews=new T.Group();
  for(const material of [this.mat,this.depthMat]){
    const batch=new T.InstancedMesh(sky.geometry,material===this.mat?this.instances:material,1);
    batch.setColorAt(0,new T.Color(0xffffff));
    previews.add(new T.Mesh(sky.geometry,material),batch);
  }
  r.setRenderTarget(post.main);
  r.compile(previews,camera,scene);
  r.compile(scene,camera);
  if(this.opts.bloom)r.compile(new T.Mesh(post.plane.geometry,post.blur),post.cam,post.scene);
  r.setRenderTarget(null);
  r.compile(post.scene,post.cam);
  r.getContext().flush();
 }
 build(s,terrain){
  this.space=s;this.store.finish(terrain);
  s.shelter=new Shelter(this.store.nodes);this.shared.roofHeight.value=s.shelter.texture;
  this.shared.groundInfo.value=lightmap(s,terrain.low);
  terrain.low.length=0;
  // Shelter has finished reading the static triangles. Each chunk can now
  // release its CPU copy after its first draw. Keep dynamic meshes and the
  // CPU roof grid for weather and movement. A restored context reloads main.
  for(const {geometry:g,layers,userData} of this.store.nodes){
    if(userData.level!==3)layers.enable(1);
    for(const attr of Object.values(g.attributes))attr.onUpload(releaseBuffer);
    g.index.onUpload(releaseBuffer);
  }
  for(const t of [this.shared.groundInfo.value,this.assets.albedo,this.assets.normals])t.onUpdate=releasePixels;
 }
 setQuality(q) {
   if(!this.space)return this.applyQuality(q);
   if(q===this.requestedQuality)return;
   this.requestedQuality=q;
   loadTextures(this.assets,q).then(()=>{
     if(q===this.requestedQuality&&this.quality!==q)this.applyQuality(q);
   }).catch(e=>{this.requestedQuality=null;console.warn('纹理调整失败',e)});
 }
 applyQuality(q){
   this.quality=q;
   const opts=this.opts=PRESETS[q];
   this.scale=1;
   this.shared.detailLevel.value=q;
   this.shared.shadowMode.value=q>0?2:1;
   this.sun1.resize(opts.shadow);this.sun2.resize(opts.shadowFar);
   const actorSize=[768,1024,1536,2048][q];
   this.actorSun.resize(actorSize);this.shared.actorTexel.value=1/actorSize;
   this.shared.texel.value.set(1/opts.shadow,1/opts.shadowFar);
   this.resize();
 }
 resize(w=innerWidth,h=innerHeight,dpr=devicePixelRatio,custom=false){
   const cap=Math.sqrt(this.opts.maxPixels/max(1,w*h));
   const scale=custom?1:min(dpr*(this.quality===3?1.15:1),cap)*this.scale;
   const W=max(64,Math.round(w*scale)),H=max(48,Math.round(h*scale));
   if(!this.frame)this.renderer.setSize(W,H,false);
   this.post.size(W,H,this.opts);
   this.camera.aspect=W/H;this.camera.updateProjectionMatrix();
   this.dirty=true;
 }
 setCamera(x,y,z,yaw,pitch,roll=0,fov=65){
   const c=this.camera;
   if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}
   c.position.set(x,y,z);c.rotation.set(pitch,yaw,roll,'YXZ');
   c.updateMatrixWorld(true);
   c.getWorldDirection(this.shared.lookDir.value);
   this.frustum.setFromProjectionMatrix(this._pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
 }
 localLights(){
   const u=this.shared;
   if(this.climate.isNight<.002){u.lampCount.value=0;return}
   const p=this.camera.position,lights=this.space.lights,maxD2=42*42;
   const idx=this._near;idx.length=0;
   for(let i=0;i<lights.length;i++) {
     const l=lights[i];
     if(sq(l.x-p.x)+sq(l.z-p.z)+sq(l.y-p.y)<maxD2)idx.push(i);
   }
   idx.sort((a,b)=>{
     const la=lights[a],lb=lights[b];
     return (sq(la.x-p.x)+sq(la.z-p.z)+sq(la.y-p.y))-(sq(lb.x-p.x)+sq(lb.z-p.z)+sq(lb.y-p.y));
   });
   const count=min(6,idx.length),col=this._col;
   u.lampCount.value=count;
   for(let i=0;i<count;i++){
     const l=lights[idx[i]];col.setHex(l.color);
     u.lampSpots.value[i].set(l.x,l.y,l.z,l.r*1.2);
     u.lampTints.value[i].set(col.r,col.g,col.b).multiplyScalar(l.strength*1.25);
   }
 }
 draw(dt){
   const r=this.renderer,c=this.camera,p=c.position;
   // Assigning canvas.width clears the last presented frame immediately.
   // Do it only once, on the same tick that produces its replacement.
   const {width,height}=this.post.main;
   if(r.domElement.width!==width||r.domElement.height!==height)r.setSize(width,height,false);
   this.frame++;r.info.reset();
   this.localLights();
   this.store.update(p.x,p.z,this.opts.far,this.opts.lod,this.dirty);
   this.water.update(dt,this.climate.t,c,this.frustum);
   if(this.climate.cloud<.91){
    this.sun1.draw(this.dirty);this.sun2.draw(this.dirty);
    this.actorSun.draw(true);
   }
   this.water.render(c,this.post.mirror,this.quality,this.frame,this.dirty);
   r.setRenderTarget(this.post.main);r.clear();r.render(this.scene,c);
   this.post.present(c,this.climate);this.dirty=false;
 }
}

