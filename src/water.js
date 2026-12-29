import * as T from 'three';
import {lakes} from './plan.js';
import {atmosphere} from './sky.js';
import {shadows} from './surface.js';
import {clamp,lineDistance,PI,sin,cos} from './math.js';

const waterVert=`
out vec3 vP;
out vec4 proj;
uniform mat4 reflectionPV;
void main(){
 vP=position;
 proj=reflectionPV*vec4(position,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}
`;
const waterFrag=atmosphere+shadows+`
in vec3 vP;
in vec4 proj;
uniform sampler2D reflection;
uniform sampler2D groundInfo;
uniform vec4 groundRect;
uniform vec4 rings[8];
uniform int useReflection;
uniform float mirrorLevel;
uniform int detailLevel;
uniform highp sampler2DArray normalTiles;
out vec4 frag;
vec2 wake(vec2 p,vec4 r) {
 vec2 v=p-r.xy;float d=length(v);float t=clock-r.z;
 float a=exp(-abs(d-1.52*t)*2.7)*sin(d*18.-t*17.)*(1.-smoothstep(1.,4.8,t));
 return r.w*a*v/max(.12,d);
}
vec2 rainCircles(vec2 p,float t) {
 vec2 id=floor(p),local=fract(p);
 float seed=rnd(id);
 vec2 center=vec2(.24+.52*seed,.24+.52*rnd(id+.47));
 float q=fract(t+seed*3.1);
 vec2 v=local-center;
 float d=length(v);
 return normalize(v+.00001)*sin((d-q*.26)*95.)*exp(-32.*abs(d-q*.26))*(1.-q);
}
void main(){
 vec3 delta=vP-cameraPosition;
 float d=max(.01,length(delta));
 vec3 D=delta/d;
 vec2 p=vP.xz;
 float t=clock;
 float ripple=.11+.15*weather.z;
 vec2 u=p*.096+vec2(.021,-.016)*t;
 vec2 st=p*.233-vec2(.014,.031)*t;
 vec2 grad=(texture(normalTiles,vec3(u,10.)).rg-.5)+.54*(texture(normalTiles,vec3(st,10.)).rg-.5);
 grad+=.41*(texture(normalTiles,vec3(p*.047+t*.012,10.)).rg-.5);
 grad*=ripple;
 grad+=vec2(sin(dot(p,vec2(.56,1.7))+t),sin(dot(p,vec2(1.2,1.9))+t*1.32))*.007;
 if(d<36.){
   for(int i=0;i<8;i++)grad+=wake(p,rings[i]);
   if(weather.z>.05)grad+=weather.z*.075*(rainCircles(p*1.33,t*.92)+rainCircles(p*2.7,t*1.2));
 }
 grad*=1.-.61*smoothstep(28.,148.,d);
 vec3 N=normalize(vec3(grad.x,1.,grad.y));
 vec3 R=reflect(D,N);
 vec2 ref=proj.xy/proj.w*.5+.5;
 vec2 distorted=ref+grad*.48*vec2(.72,1.32);
 vec3 reflected=environment(R);
 if(useReflection==1&&abs(vP.y-mirrorLevel)<.01){
   float mask=smoothstep(.0,.09,min(min(ref.x,ref.y),1.-max(ref.x,ref.y)));
   vec3 mirrored=texture(reflection,clamp(distorted,.002,.998)).rgb;
   reflected=mix(reflected,mirrored,mask);
 }
 float ndv=sat(dot(-D,N));
 float F=.13+.83*pow(1.-ndv,3.4);
 vec4 shore=texture(groundInfo,(p-groundRect.xy)*groundRect.zw);
 float shadow=shadowAt(vP,vec3(0,1,0),.86);
 float muck=vP.y<-1.?smoothstep(.02,.16,shore.a):1.-smoothstep(.08,.91,shore.a);
 float shine=pow(sat(dot(R,keyDir)),385.);
 vec3 deep=mix(vec3(.023,.163,.159),vec3(.102,.254,.198),muck);
 deep*=ambient*.96+shadow*(.36*sunColor)+vec3(.014,.034,.045);
 deep+=vec3(.025,.058,.03)*vnoise(p*.135)*skyMix.x;
 vec3 col=mix(deep,reflected*vec3(.88,.975,1.),F);
 col+=sunColor*shadow*(shine*2.64+pow(sat(dot(R,keyDir)),68.)*.12);
 col+=vec3(1.,.68,.28)*night*shore.g*.12;
 col=mix(col,fogTint(D),fogAmount(d,.2)*.41);
 if(weather.z>.21)col+=max(0.,length(grad)-.049)*weather.z*.18;
 frag=vec4(col,1.);
}
`;

export class Water {
 constructor(scene,shared,renderer){
  this.scene=scene;
  this.camera=new T.PerspectiveCamera();this.mirror=renderer;
  this.rings=Array.from({length:8},()=>new T.Vector4(0,0,-50,0));
  this.index=0;this.near=1000;this.elapsed=0;this.visible=false;this._dir=new T.Vector3();
  this.uniforms={...shared,rings:{value:this.rings},reflectionPV:{value:new T.Matrix4()},reflection:{value:null},useReflection:{value:0}};
  this.mat=new T.ShaderMaterial({uniforms:this.uniforms,glslVersion:T.GLSL3,vertexShader:waterVert,fragmentShader:waterFrag,side:T.DoubleSide});
  this.meshes=[];
  for(const lake of lakes){
    const loop=lake.edge.map(([x,z])=>new T.Vector2(x,z));
    const holes=lake.isles.map(e=>e.map(([x,z])=>new T.Vector2(x,z)));
    const idx=T.ShapeUtils.triangulateShape(loop,holes).flat();
    const verts=[...loop,...holes.flat()].flatMap(v=>[v.x,lake.level,v.y]);
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeBoundingSphere();
    const m=new T.Mesh(geo,this.mat);m.userData.lake=lake;m.renderOrder=2;
    this.meshes.push(m);scene.add(m);
  }
 }
 splash(x,z,when,strength=.094){
  this.rings[this.index++%this.rings.length].set(x,z,when,strength);
 }
 distance(x,z) {
  let d=1e5;
  for(const m of this.meshes){
    const l=m.userData.lake;
    if(x<l.x0-d||z<l.z0-d||x>l.x1+d||z>l.z1+d)continue;
    d=Math.min(d,lineDistance(x,z,l.edge,true));
  }
  return d;
 }
 update(dt,t,cam,frustum) {
   const {x,z}=cam.position;
   this.near=this.distance(x,z);
   // Share a single planar reflection pass. A distant lake on a different
   // plane uses the sky reflection until it becomes the closest visible lake.
   let closest=Infinity;
   for(const m of this.meshes){
     if(!frustum.intersectsObject(m))continue;
     const lake=m.userData.lake;
     const d=lineDistance(x,z,lake.edge,true);
     if(d<closest){closest=d;this.level=lake.level}
   }
   // A nearby lake behind the camera must not trigger a mirror pass for
   // an unrelated, far-away patch of water that happens to be in view.
   this.visible=closest<=156;
   this.reflectionDistance=closest;
   this.elapsed+=dt;
   if(this.near<34&&this.elapsed>2.4){
     this.splash(x+sin(t*4.1)*14,z+cos(t*2.4)*11,t,.028);this.elapsed=0;
   }
 }
 render(camera,target,quality,frame,force=false){
   const u=this.uniforms;
   if(!quality||!this.visible){u.useReflection.value=0;return}
   const close=this.reflectionDistance<48;
   if(!force&&u.useReflection.value&&this.level===u.mirrorLevel.value&&frame%(close&&quality>2?1:close&&quality===2?2:3)!==0)return;
   u.mirrorLevel.value=this.level;
   const cam=this.camera;
   const dir=camera.getWorldDirection(this._dir);dir.y*=-1;
   cam.position.copy(camera.position);cam.position.y=this.level*2-camera.position.y;
   cam.fov=camera.fov+6;cam.aspect=camera.aspect;cam.near=.1;cam.far=camera.far;
   cam.up.set(0,1,0);
   cam.lookAt(dir.add(cam.position));cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   u.reflectionPV.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   u.reflection.value=target.texture;u.useReflection.value=1;
   u.inMirror.value=1;
   this.meshes.forEach(m=>m.visible=false);
   this.mirror.setRenderTarget(target);this.mirror.clear();this.mirror.render(this.scene,cam);
   this.meshes.forEach(m=>m.visible=true);
   u.inMirror.value=0;
 }
}

