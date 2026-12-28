import * as T from 'three';
import {PI,TAU,cos,sin,sq,lerp,max,min,clamp,atan2,rng,smooth,abs} from './math.js';
import {shelterGLSL} from './shelter.js';

// Camera-relative world cells wrap over a fixed range. Motion is continuous when
// the player changes heading or walks forward, and shelter volumes exclude rain.
const weatherVS=shelterGLSL+`
uniform float clock;
uniform vec4 weather;
uniform float night;
uniform float blossom;
uniform float surprise;
uniform vec2 screenSize;
uniform int particleType;
in vec4 seed;
out vec2 coord;
out vec4 color;
out vec3 vP;
void main(){
 vec2 p=position.xy;
 vec3 anchor=cameraPosition;
 bool rain=particleType==0;
 bool snow=particleType==1;
 bool petal=particleType==2;
 float t=clock;
 vec3 boxSize=rain?vec3(38.,20.,38.):vec3(42.,18.,42.);
 vec3 v=(seed.xyz-.5)*boxSize;
 float wind=sin(t*1.08+14.*seed.x)+.42*cos(t*.84+seed.z*12.);
 float fall=rain?15.821+seed.w*4.55:snow?1.62+seed.w*1.37:petal?.78+seed.w*.56:.029;
 float wx=rain?1.96:snow?1.48:.812;
 v.x+=t*wx+wind*(rain?.14:.93);
 v.z+=t*.34+.52*sin(t*1.286+seed.y*11.);
 v.y-=t*fall;
 v=mod(v-anchor+boxSize*.5,boxSize)+anchor-boxSize*.5;
 if(petal||particleType==3){
   v.y=mod(v.y,petal?7.9:3.09)+.1;
   v.x+=surprise*sin(t*4.86+seed.y*6.28);
   v.y+=surprise*(1.1+seed.z);
 }
 vP=v;
 if(v.y<coverAt(v)+(rain?.22:.055)){gl_Position=vec4(2.,2.,2.,1.);color=vec4(0.);coord=p;return;}
 vec4 view=modelViewMatrix*vec4(v,1.);
 vec2 extent=vec2(.011,.011);
 float alpha=1.;
 float d=length(v-cameraPosition);
 float glow=1.-night*.48;
 if(rain){
  extent=vec2(max(.0041,.00066*d),.136+.149*seed.x);
  color=vec4(vec3(.74,.876,1.04)*glow,weather.z*.32);
  vec3 vel=mat3(viewMatrix)*vec3(wx,-fall,.34);
  vec2 dr=normalize(vel.xy);
  vec2 st=vec2(-dr.y,dr.x)*p.x*extent.x+dr*p.y*extent.y;
  view.xy+=st;
 }else if(snow){
  extent=vec2(.01+seed.w*.026);
  color=vec4(vec3(1.1,1.17,1.3)*glow,weather.w*.925);
  view.xy+=p*extent;
 }else if(petal){
  extent=vec2(.022+seed.w*.017,.046+seed.w*.009);
  float angle=t*1.82+seed.w*21.;
  extent.x*=.783+.576*sin(t*2.91+seed.x*6.28);
  color=vec4(mix(vec3(.83,.21,.35),vec3(1.54,1.11,1.24),seed.z)*glow,blossom);
  view.xy+=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(p*extent);
 }else{
  extent=vec2(.046+seed.w*.028);
  color=vec4(1.24,1.47,.264,max(0.,sin(clock*1.671+seed.w*23.))*night*(1.-weather.x));
  view.xy+=p*extent;
 }
 alpha*=smoothstep(.22,.79,d)*(1.-smoothstep(12.,19.,d));
 color.a*=alpha;
 gl_Position=projectionMatrix*view;
 coord=p;
}
`;
const weatherFS=`
in vec2 coord;
in vec4 color;
in vec3 vP;
uniform int particleType;
out vec4 result;
void main(){
 if(color.a<.012)discard;
 float r=dot(coord,coord);
 if(r>1.)discard;
 float opacity=particleType==3?exp(-r*4.9):1.-smoothstep(.02,1.,r);
 if(particleType==0)opacity*=.69+.31*coord.y;
 result=vec4(color.rgb,color.a*opacity);
}
`;
const haloVS=`
in vec4 loc;
in vec3 shade;
uniform float night;
uniform vec4 weather;
out vec4 tint;
out vec2 coord;
void main(){
 vec4 pt=viewMatrix*vec4(loc.xyz,1.);
 float d=length(pt.xyz);
 float r=loc.w*(.97+weather.x*.37)*clamp(d*.068,.39,1.641);
 pt.z+=min(.31,d*.025);
 pt.xy+=position.xy*r;
 gl_Position=projectionMatrix*pt;
 coord=position.xy;
 tint=vec4(shade,night*(1.-smoothstep(44.,144.,d)));
}
`;
const haloFS=`
in vec4 tint;
in vec2 coord;
out vec4 result;
void main(){
 float r=length(coord);
 if(r>1.)discard;
 float v=exp(-r*4.86)*.72+exp(-r*17.)*.86;
 result=vec4(tint.rgb,v*tint.a);
}
`;
function instanced(count){
 const g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 g.setIndex([0,1,2,0,2,3]);g.instanceCount=count;
 return g;
}
function sprite(v,g,vs,fs,uniforms,blend=T.NormalBlending) {
 const material=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms,blending:blend,transparent:true,depthTest:true,depthWrite:false});
 const mesh=new T.Mesh(g,material);
 mesh.frustumCulled=false;mesh.renderOrder=8;mesh.name='weather';v.scene.add(mesh);
 return mesh;
}
const dropVS=shelterGLSL+`
in vec4 seed;
uniform float clock;
uniform sampler2D groundInfo;
uniform vec4 groundRect;
out vec2 v;
out float phase;
void main(){
 vec2 p=floor(cameraPosition.xz)+floor(seed.xy*23.)-11.;
 float t=clock*1.83+seed.w*4.;
 phase=fract(t);
 p+=fract(seed.zw*9.1+floor(t)*.314);
 float s=.018+phase*.103;
 float level=4.*(textureLod(groundInfo,(p-groundRect.xy)*groundRect.zw,0.).a-1.);
 vec3 loc=vec3(p.x+position.x*s,level+.147,p.y+position.y*s);
 v=position.xy;
 gl_Position=level<-3.8||coverAt(loc)>loc.y+.4?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(loc,1.);
}
`;
const dropFS=`
in vec2 v;
in float phase;
out vec4 result;
void main(){
 float s=(1.-smoothstep(.04,.135,abs(length(v)-.846)))*(1.-phase);
 result=vec4(.723,.84,.894,s*.28);
}
`;
export class WeatherFX {
 constructor(v,s) {
  this.v=v;this.s=s;this.burst=0;this.volume=0;
  const R=rng(1676);
  this.sheets=[13200,6795,697,235].map((count,id)=>{
   const g=instanced(count);
   g.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},()=>R()),4));
   const u={...v.shared,particleType:{value:id},blossom:{value:0},surprise:{value:0}};
   return sprite(v,g,weatherVS,weatherFS,u,id===3?T.AdditiveBlending:T.NormalBlending);
  });
  const light=instanced(s.lights.length);
  const pos=[],col=[];
  for(const q of s.lights){
    pos.push(q.x,q.y,q.z,min(2.44,max(.55,q.r*.206)));
    const c=new T.Color(q.color);col.push(c.r,c.g,c.b);
  }
  light.setAttribute('loc',new T.InstancedBufferAttribute(new Float32Array(pos),4));
  light.setAttribute('shade',new T.InstancedBufferAttribute(new Float32Array(col),3));
  this.glows=sprite(v,light,haloVS,haloFS,v.shared,T.AdditiveBlending);
  const drop=instanced(533);drop.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:533*4},()=>R()),4));
  this.drops=sprite(v,drop,dropVS,dropFS,v.shared);
  this.drops.material.side=T.DoubleSide;
 }
 update(dt) {
  const {x,y,z}=this.v.camera.position,c=this.v.climate;
  this.burst=max(0,this.burst-dt*.49);
  const plum=1.-smooth(8,20,Math.hypot(max(0,abs(x-751)-33),z-(987+clamp(x-749,-31,39)*.334)));
  const cherry=max(plum,1.-smooth(29,47,Math.hypot(x-361,z-743)))*(1.-c.snow)*(1-c.rain*.73);
  const values=[c.rain,c.snow,cherry,c.isNight*(1.-c.cloud)];
  for(let i=0;i<4;i++){
    const mesh=this.sheets[i];
    mesh.visible=values[i]>.006;
    if(i===2){mesh.material.uniforms.blossom.value=cherry;mesh.material.uniforms.surprise.value=this.burst}
    if(i>1&&y>24)mesh.visible=false;
    const attr=mesh.geometry.attributes.seed;
    mesh.geometry.instanceCount=Math.floor(attr.count*(this.v.quality===0?.52:1)*(i===2?.49+.51*this.burst:1));
  }
  this.drops.visible=c.rain>.392&&y<5.2;
  this.glows.visible=c.isNight>.021;
 }
}

