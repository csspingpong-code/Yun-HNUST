import * as T from 'three';
const fullscreen=`
out vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const blur=`
in vec2 uv0;
uniform vec2 px;
uniform sampler2D source;
uniform int firstPass;
out vec4 pixel;
vec3 fetch(vec2 off) {
 vec3 c=texture(source,uv0+off*px).rgb;
 if(firstPass==0)return c;
 float l=max(c.g,max(c.r,c.b));
 return min(c,vec3(6.))*smoothstep(.76,2.4,l);
}
void main() {
 vec3 s=fetch(vec2(0.))*4.;
 s+=fetch(vec2(1.,1.))+fetch(vec2(1.,-1.))+fetch(vec2(-1.,1.))+fetch(vec2(-1.,-1.));
 pixel=vec4(s*.125,1.);
}
`;
const screen=`
in vec2 uv0;
uniform sampler2D image,depthMap,bloomTex,glowTex;
uniform vec2 px;
uniform vec2 clipRange;
uniform vec2 tanHalf;
uniform vec3 sunClip;
uniform vec3 tint;
uniform float ambientOcclusion;
uniform float exposure;
uniform float glow;
uniform float night;
uniform float rain;
uniform float clock;
uniform float vignette;
uniform float film;
uniform float focus;
uniform float blurStrength;
uniform int aa;
uniform int useBloom;
out vec4 pixel;
float hash(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
float linearZ(vec2 uv){
 float z=textureLod(depthMap,uv,0.).r;
 return clipRange.x*clipRange.y/(clipRange.y-z*(clipRange.y-clipRange.x));
}
vec3 point(vec2 uv){
 float d=linearZ(uv);
 return vec3((uv*2.-1.)*tanHalf,-1.)*d;
}
float aoFactor(vec2 uv,vec3 p){
 float z=-p.z;
 if(z>135.||ambientOcclusion<.001)return 1.;
 vec3 dx=dFdx(p),dy=dFdy(p);
 vec3 n=normalize(cross(dx,dy));
 if(n.z<0.)n=-n;
 float radius=mix(.42,2.6,smoothstep(.2,28.,z));
 vec2 r=clamp(radius/(2.*z*tanHalf),2.*px,vec2(.066));
 float s=hash(gl_FragCoord.xy)*6.283;
 vec2 v=vec2(cos(s),sin(s));
 float occ=0.;
 for(int i=0;i<9;i++){
   float u=(float(i)+.8)/9.;
   vec3 q=point(uv+r*v*(.052+u*u));
   vec3 d=q-p;float l=dot(d,d)+.00004;
   occ+=max(0.,dot(d,n)*inversesqrt(l)-.125)*(1.-smoothstep(radius*radius*.25,radius*radius*2.68,l));
   v=mat2(-.73737,.67549,-.67549,-.73737)*v;
 }
 return 1.-min(.51,occ*.121*ambientOcclusion)*(1.-smoothstep(46.,135.,z));
}
float brightness(vec3 col) {return dot(col,vec3(.299,.587,.114));}
vec3 colorAA(vec2 uv){
 vec3 c=texture(image,uv).rgb;
 if(aa==0)return c;
 vec3 N=texture(image,uv+vec2(0,px.y)).rgb,S=texture(image,uv-vec2(0,px.y)).rgb;
 vec3 E=texture(image,uv+vec2(px.x,0)).rgb,W=texture(image,uv-vec2(px.x,0)).rgb;
 float ln=brightness(N),ls=brightness(S),le=brightness(E),lw=brightness(W),l=brightness(c);
 float hi=max(l,max(max(ln,ls),max(le,lw))),lo=min(l,min(min(ln,ls),min(le,lw)));
 if(hi-lo<max(.026,.185*hi))return c;
 vec2 grad=vec2(ls-ln,le-lw);
 float den=max(abs(grad.x),abs(grad.y));
 vec2 stepUV=grad*px/(den+.001)*.74;
 vec3 avg=(texture(image,uv+stepUV).rgb+texture(image,uv-stepUV).rgb)*.5;
 return mix(mix(c,avg,.36),.25*(N+S+E+W),.17);
}
vec3 tone(vec3 c){
 c=max(c,vec3(0.));
 vec3 x=c*(1.92*c+.14);
 vec3 y=c*(1.87*c+.82)+.16;
 return clamp(x/y,0.,1.);
}
void main(){
 vec2 uv=uv0;
 vec3 p=point(uv);
 float ao=aoFactor(uv,p);
 vec3 col=colorAA(uv);
 if(blurStrength>.001){
   float z=-p.z;
   float error=abs(z-focus)/max(z,.1);
   float coc=min(1.,max(0.,error-.112)*.82)*blurStrength*(.001/px.y);
   vec2 d=vec2(.31,.93)*px;
   for(int i=1;i<=20;i++){
    d=mat2(-.73737,.67549,-.67549,-.73737)*d;
    col+=textureLod(image,uv+d*sqrt(float(i))*coc*1.22,0.).rgb;
   }
   col/=21.;
 }
 col*=ao;
 if(useBloom>0){
   vec3 bloom=texture(bloomTex,uv).rgb;
   vec3 halation=texture(glowTex,uv).rgb;
   col+=(bloom*.195+halation*.32)*glow;
 }
 if(sunClip.z>.001){
   vec2 r=uv-sunClip.xy;r.x*=px.y/px.x;
   float r2=dot(r,r);
   if(r2<2.2){
    vec2 stepUv=(sunClip.xy-uv)*.027;
    vec2 q=uv+stepUv*hash(gl_FragCoord.xy);
    float light=0.;
    for(int i=0;i<14;i++){
     q+=stepUv;
     light+=step(.99996,textureLod(depthMap,q,0.).r);
    }
    col+=vec3(1.,.72,.435)*light*sunClip.z*.012*exp(-3.1*sqrt(r2));
   }
 }
 float l=brightness(col);
 col=mix(vec3(l),col,1.065);
 col=col*tint*exposure;
 vec2 d=(uv-.5)*vec2(1.13,.93);
 col*=1.-vignette*smoothstep(.13,.84,length(d));
 col=tone(col);
 col=pow(col,vec3(.454545));
 col=col*vec3(1.02,1.014,1.005)+vec3(.008,.013,.02)*(1.-col.g);
 col+=film*(hash(gl_FragCoord.xy+fract(clock)*67.)-.5);
 pixel=vec4(col,1.);
}
`;
// Read only when the user focuses. The actual center pixels include thin
// roof trim, vegetation and glass, which have no physics collider.
const distancePass=`
in vec2 uv0;
uniform sampler2D depthMap;
uniform vec2 clipRange;
uniform vec2 px;
out vec4 pixel;
void main() {
 vec2 st=vec2(.5)+(uv0-.5)*px*17.;
 float d=textureLod(depthMap,st,0.).r;
 float z=clipRange.x*clipRange.y/(clipRange.y-d*(clipRange.y-clipRange.x));
 float steps=floor(clamp(z*64.,0.,65535.));
 pixel=vec4(floor(steps/256.),mod(steps,256.),0.,255.)/255.;
}
`;
function target(w,h,type,depth=false){
 const rt=new T.WebGLRenderTarget(w,h,{type,depthBuffer:depth,stencilBuffer:false,magFilter:T.LinearFilter,minFilter:T.LinearFilter});
 if(depth)rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 return rt;
}
const v=value=>({value});
export class Post {
 constructor(renderer){
   this.r=renderer;
   this.type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType;
   this.main=target(8,8,this.type,true);
   this.r0=target(4,4,this.type);
   this.r1=target(2,2,this.type);
   this.r2=target(1,1,this.type);
   this.mirror=target(320,180,this.type,true);
   this.cam=new T.Camera();
   this.scene=new T.Scene();
   this.u={
    image:v(this.main.texture),depthMap:v(this.main.depthTexture),bloomTex:v(this.r1.texture),glowTex:v(this.r2.texture),
    px:v(new T.Vector2()),tanHalf:v(new T.Vector2()),clipRange:v(new T.Vector2()),sunClip:v(new T.Vector3()),
    tint:v(new T.Vector3(1,1,1)),ambientOcclusion:v(.9),exposure:v(.935),glow:v(.62),night:v(0),rain:v(0),clock:v(0),
    vignette:v(.21),film:v(.006),focus:v(10),blurStrength:v(0),aa:v(1),useBloom:v(1)
   };
   this.b={source:v(null),firstPass:v(0),px:v(new T.Vector2())};
   const mat=(shader,uniforms)=>new T.ShaderMaterial({uniforms,glslVersion:T.GLSL3,vertexShader:fullscreen,fragmentShader:shader,depthTest:false,depthWrite:false});
   this.probe=mat(distancePass,this.u);this.probeTexture=target(7,7,T.UnsignedByteType);
   this.blur=mat(blur,this.b);this.finish=mat(screen,this.u);
   this.plane=new T.Mesh(new T.PlaneGeometry(2,2),this.finish);this.plane.frustumCulled=false;
   this.scene.add(this.plane);this.exposure=1;
 }
 size(w,h,preset){
   this.main.setSize(w,h);
   const mul=preset.mirror;
   this.mirror.setSize(Math.max(160,Math.round(w*mul)),Math.max(90,Math.round(h*mul)));
   this.r0.setSize(w>>1,h>>1);this.r1.setSize(w>>2,h>>2);this.r2.setSize(w>>4,h>>4);
   this.u.px.value.set(1/w,1/h);
   this.u.ambientOcclusion.value=preset.ao;
   this.u.aa.value=preset.aa;
   this.u.useBloom.value=preset.bloom;
 }
 down(from,to,first){
   this.b.source.value=from.texture;
   this.b.px.value.set((first?1.:1.8)/from.width,(first?1.:1.8)/from.height);
   this.b.firstPass.value=first?1:0;
   this.r.setRenderTarget(to);this.r.render(this.scene,this.cam);
 }
 measure(){
   const r=this.r,rt=this.probeTexture,old=r.getRenderTarget(),material=this.plane.material;
   const pixels=new Uint8Array(49*4);
   try{
     this.plane.material=this.probe;r.setRenderTarget(rt);r.render(this.scene,this.cam);
     r.readRenderTargetPixels(rt,0,0,7,7,pixels);
     const sorted=[];
     for(let i=0;i<49;i++){
       const z=(pixels[i*4]*256+pixels[i*4+1])/64;
       if(z>.075)sorted.push(z);
     }
     sorted.sort((a,b)=>a-b);
     return sorted.length?Math.min(sorted[Math.floor(sorted.length*.39)],450):null;
   }finally{r.setRenderTarget(old);this.plane.material=material}
 }
 present(camera,climate) {
   const u=this.u,c=climate.uniforms;
   if(u.useBloom.value){
    this.plane.material=this.blur;
    this.down(this.main,this.r0,true);this.down(this.r0,this.r1,false);this.down(this.r1,this.r2,false);
   }
   const h=Math.tan(camera.fov*Math.PI/360);
   u.tanHalf.value.set(h*camera.aspect,h);u.clipRange.value.set(camera.near,camera.far);
   const pos=u.sunClip.value;
   pos.copy(c.sunDir.value).multiplyScalar(100).add(camera.position).project(camera);
   const visible=pos.z<1&&Math.abs(pos.x)<1.24&&Math.abs(pos.y)<1.24&&climate.altitude>0;
   pos.set(.5+.5*pos.x,.5+.5*pos.y,visible?((1-climate.cloud)*(.6+.55*c.skyMix.value.w)):0);
   u.clock.value=climate.t;
   u.night.value=climate.isNight;
   u.exposure.value=this.exposure*(.84+.325*climate.isNight+.075*climate.rain-.12*climate.frost);
   u.glow.value=.47+.34*climate.isNight;
   this.plane.material=this.finish;this.r.setRenderTarget(null);this.r.render(this.scene,this.cam);
 }
}

