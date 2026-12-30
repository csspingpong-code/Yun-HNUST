import {poseVS} from './life.js';
import {atmosphere} from './sky.js';
import {shelterGLSL} from './shelter.js';

export const sceneVS=`
in vec3 uvm;
in vec4 dye;
uniform float clock;
uniform vec4 weather;
out vec3 vP;
out float trunkY;
out vec3 vN;
out vec4 vDye;
out vec2 vUV;
flat out int vM;
`+poseVS+`
void main() {
 int m=int(uvm.z+.5);
 vec4 v=vec4(position,1.);
 vec3 n=normal;
 vDye=dye;trunkY=20.;
 #ifdef USE_INSTANCING
  #ifdef USE_INSTANCING_COLOR
  if(m>=40&&m<=49)animate(v,n,m,instanceColor);
  #endif
  v=instanceMatrix*v;
  if(m==6||m==15)trunkY=v.y-instanceMatrix[3].y;
  n=mat3(instanceMatrix)*n;
  #ifdef USE_INSTANCING_COLOR
   if(m<40)vDye.rgb*=instanceColor;
  #endif
 #endif
 vec3 p=(modelMatrix*v).xyz;
 vN=normalize(mat3(modelMatrix)*n);
 if(m>=20&&m<=22){
  float k=m==20?.048:min(.10,.06*max(0.,position.y));
  float w=sin(dot(p.xz,vec2(.35,.24))+clock*1.75)+.58*sin(p.y*1.76+clock*3.17+p.x*.72);
  float h=k*(1.+1.8*weather.z)*w;
  p+=vec3(h,.29*h,h*.4);
 }
 if(m==24){
   p.z+=uvm.x*(sin(uvm.x*8.+uvm.y*2.1-clock*4.1)*.136+sin(clock*1.5)*.24);
   p.y+=uvm.x*sin(clock*2.45-uvm.x*4.8)*.064;
 }
 vP=p;vUV=uvm.xy;vM=m;
 // Project in view space to keep millimetre offsets stable a kilometre
 // from the campus origin. This is also used by the shadow passes.
 vec4 eyeSpace=viewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*eyeSpace;
}
`;
const inputs=`
in vec3 vP;
in float trunkY;
in vec3 vN;
in vec4 vDye;
in vec2 vUV;
flat in int vM;
uniform sampler2D leaves;
uniform sampler2D labels;
out vec4 pixel;
`;
export const depthFS=inputs+`
void main(){
 if(vM==19||vM==25||vM==26||vM==27||vM==29||vM==30||vM==37)discard;
 if((vM==20||vM==22)&&texture(leaves,vUV).a<.41)discard;
 pixel=vec4(1.);
}
`;
export const shadows=`
uniform highp sampler2DShadow shNear,shFar,shActors;
uniform mat4 lightPV1,lightPV2,lightPV3;
uniform float actorTexel;
uniform vec2 texel;
uniform int shadowMode;
float samplePCF(highp sampler2DShadow sm,vec3 p,float r){
 float centerTap=textureLod(sm,p,0.);
 if(shadowMode==1)return centerTap;
 vec2 v=vec2(r*.81,r*.43);
 float pcf=textureLod(sm,p+vec3(v,0.),0.)+textureLod(sm,p-vec3(v,0.),0.)+textureLod(sm,p+vec3(-v.y,v.x,0.),0.)+textureLod(sm,p+vec3(v.y,-v.x,0.),0.);
 return (pcf+centerTap)*.2;
}
float shadowAt(vec3 pos,vec3 normal,float bias){
 if(shadowMode==0||weather.x>=.91)return 1.;
 float slope=1.-sat(dot(normal,keyDir));
 float b1=bias*(1.+1.35*slope);
 float s1=max(1.,texel.x*2048.);
 vec3 p=(lightPV1*vec4(pos+normal*.045*b1*s1,1.)).xyz*.5+.5;
 float a=max(abs(p.x-.5),abs(p.y-.5));
 p.z-=(.00018+.00032*slope)*bias*s1;
 float v=a<.5?samplePCF(shNear,p,texel.x*1.17):1.;
 if(a>=.44){
   float s2=max(1.,texel.y*1536.);
   vec3 q=(lightPV2*vec4(pos+normal*.155*b1*s2,1.)).xyz*.5+.5;
   float b=max(abs(q.x-.5),abs(q.y-.5));
   q.z-=(.00032+.0005*slope)*bias*s2;
   float f=b<.5?samplePCF(shFar,q,texel.y*.95):1.;
   v=mix(v,mix(f,1.,smoothstep(.421,.5,b)),smoothstep(.44,.496,a));
 }
 if(v>0.&&distance(pos,cameraPosition)<71.){
   vec3 actor=(lightPV3*vec4(pos+normal*.015*b1,1.)).xyz*.5+.5;
   float edge=max(abs(actor.x-.5),abs(actor.y-.5));
   if(edge<.5){
     actor.z-=(.00009+.00017*slope)*bias;
     float shade=samplePCF(shActors,actor,actorTexel);
     v=min(v,mix(shade,1.,smoothstep(.415,.5,edge)));
   }
 }
 return v;
}
`;
const groundGL=`
uniform sampler2D groundInfo;
uniform vec4 groundRect;
vec2 groundUV(vec2 xz){return (xz-groundRect.xy)*groundRect.zw;}
`;
export const sceneFS=atmosphere+inputs+shadows+groundGL+shelterGLSL+`
uniform highp sampler2DArray colorTiles;
uniform highp sampler2DArray normalTiles;
uniform sampler2D sky0;
uniform int inMirror;
uniform float mirrorLevel;
uniform int detailLevel;
uniform float torch;
uniform vec3 lookDir;
uniform vec3 activeLamp;
uniform float lantern;
uniform vec3 lampTints[6];
uniform vec4 lampSpots[6];
uniform int lampCount;
const vec4 tiles[15]=vec4[15](
 vec4(151,131,89,3.7),vec4(91,90,85,5.8),vec4(134,123,111,3.4),
 vec4(68,53,47,2.54),vec4(141,129,108,4.5),vec4(132,118,104,2.32),
 vec4(162,118,84,3.0),vec4(97,92,75,2.64),vec4(68,57,45,2.95),
 vec4(150,128,105,3.35),vec4(157,155,149,3.),vec4(110,97,62,12.),
 vec4(99,90,81,2.1),vec4(68,70,70,2.5),vec4(163,135,111,2.65)
);
vec3 perturb(vec3 N,vec3 V,vec3 tex,vec2 uv,float amount){
 vec3 q1=dFdx(V),q2=dFdy(V);
 vec2 st1=dFdx(uv),st2=dFdy(uv);
 vec3 T=cross(q2,N)*st1.x+cross(N,q1)*st2.x;
 vec3 B=cross(q2,N)*st1.y+cross(N,q1)*st2.y;
 float k=inversesqrt(max(1.e-14,max(dot(T,T),dot(B,B))));
 return normalize(N+(T*(tex.x*2.-1.)+B*(tex.y*2.-1.))*k*amount);
}
// Polished steel on the plaza sculpture. Sample the moving sky, with a
// soft tree line and ground bounce below it, without an extra scene pass.
vec3 polishedSteel(vec3 R,vec3 p,float shadow) {
 vec2 uv=vec2((sunYaw-atan(R.z,R.x))/TAU+.604+clock*.00035,asin(clamp(R.y,0.,1.))/PI+.5);
 vec3 clouds=textureLod(sky0,uv,0.).rgb;
 vec3 sky=mix(environment(R),clouds*clouds*1.4,skyMix.x*skyMix.y*(1.-weather.x)*.64);
 float leaves=vnoise(R.xz*13.+p.xz*.068)*.23+vnoise(R.xz*56.)*.075;
 float horizon=.23+leaves-.033*p.y;
 vec3 trees=groundBounce*vec3(.23,.31,.21)*(.52+leaves*3.);
 vec3 paving=mix(groundBounce,ambient,.16)*(.74+.36*surfaceWeather.y);
 vec3 ground=mix(paving,trees,smoothstep(-.17,-.08,R.y+p.y*.019));
 vec3 color=mix(ground,sky,smoothstep(horizon-.04,horizon+.04,R.y));
 color=mix(color,vec3(dot(color,vec3(.22,.69,.09))),.32);
 return color+sunColor*shadow*pow(sat(dot(keyDir,R)),164.)*1.9;
}
vec3 windowMaterial(vec3 base,vec2 q,vec3 n,vec3 view,vec3 reflected,float d,bool bands,out vec3 emit) {
 vec2 pane=fract(q);
 vec2 idx=floor(q);
 float level=floor((vP.y-.06)/3.38);
 float seed=rnd(idx+floor(vP.xz*.031)+level*vec2(7.13,3.1));
 float lamp=smoothstep(.53,.615,seed);
 float t=abs(dot(n,view));
 vec2 edge=min(pane,1.-pane);
 float frame=smoothstep(.014,.014+clamp(d*.00055,.003,.15),min(edge.x,edge.y));
 if(!bands)frame=1.;
 vec3 glass=mix(base*.43,environment(reflected)*vec3(.47,.68,.8),.33+.52*pow(1.-t,2.));
 float trees=smoothstep(-.14,.2,reflected.y-.086*vnoise(reflected.xz*15.+vP.xz*.034));
 glass*=mix(vec3(.61,.72,.64),vec3(1.14),trees)*(.53+seed*.44);
 glass+=vec3(.063,.081,.109)*skyMix.x*pow(sat(dot(view,vec3(0.,0.,1.))),2.)*vnoise(q*.17+reflected.xy*8.);
 float curtain=smoothstep(.42,.49,seed)*smoothstep(.12,.17,pane.x)*smoothstep(.16,.19,pane.y);
 float side=abs(n.z)>.6?view.x:view.z;
 vec2 inside=pane+vec2(side,view.y)*.36/(.27+t);
 float tube=(1.-smoothstep(.001,.017,abs(inside.y-.77)))*(1.-smoothstep(.21,.31,abs(inside.x-.5)));
 float bars=1.-.37*step(.89,fract(inside.x*3.));
 glass+=curtain*base*.07*bars;
 vec3 warm=mix(vec3(1.,.62,.245),vec3(.74,.9,1.),step(.625,seed));
 emit=warm*(.35+.64*seed+1.6*tube)*bars*lamp*night*frame;
 return mix(vec3(.116,.136,.149)*(.15+.85*skyMix.x),glass,frame);
}
// Project a single vestibule behind the whole bank of doors. World-space
// lateral coordinates keep the depth and light grid aligned across mullions.
vec3 lobbyGlass(vec3 p,vec3 D,vec3 n,vec3 R,vec3 dye,float shadow,float d){
 vec3 right=vec3(n.z,0.,-n.x);
 float facing=max(.04,-dot(n,D)),ceiling=vUV.x;
 float elevation=clamp(vUV.y,.01,ceiling-.01);
 float tPlane=(D.y>0.?ceiling-elevation:elevation)/max(.0001,abs(D.y));
 float back=6.85/facing;
 float ray=min(back,tPlane);
 float x=dot(right,p+D*ray),h=elevation+D.y*ray;
 float fade=1.-smoothstep(27.,72.,d);
 vec3 warm=vec3(.93,.825,.692);
 vec3 room;
 if(tPlane<back){
   vec2 grid=vec2(x,ray*facing)/.77;
   vec2 cell=abs(fract(grid)-.5);
   float grout=smoothstep(.464,.496,max(cell.x,cell.y));
   vec2 uv=abs(fract(grid/3.)-.5);
   float panel=1.-smoothstep(.12,.188,max(uv.x,uv.y));
   if(D.y>0.){
     room=warm*(.128-.061*grout*fade)+vec3(.8,.87,.86)*panel*fade*(.96+1.13*night);
   }else{
     room=warm*(.168-.053*grout*fade+.065*panel*fade)*(.73+.37*skyMix.x);
   }
 }else{
   float across=abs(fract(x/4.34)-.5);
   float pier=smoothstep(.38,.399,across);
   float door=(1.-smoothstep(.31,.322,across))*(1.-smoothstep(2.72,2.79,h));
   float kick=1.-smoothstep(.18,.25,h);
   vec3 wall=mix(warm*.091,vec3(.047,.061,.064),pier);
   room=mix(wall,vec3(.019,.031,.042)+.23*smoothstep(2.397,2.458,h),door);
   room*=1.-kick*.59;
   room+=.22*step(.979,fract(x*1.152))*door*fade;
 }
 float canopy=vnoise(R.xz*11.+p.xz*.121)*.114+vnoise(R.xz*73.+p.xz*.226)*.081;
 float tree=smoothstep(-.024,.019,.028+canopy-.048*p.y-R.y)*smoothstep(-.373,-.16,R.y);
 vec3 sky=environment(R)*vec3(.59,.74,.73);
 vec3 reflected=mix(sky,groundBounce*vec3(.27,.46,.23)*(1.61-canopy*4.),tree);
 float fresnel=.254+.575*pow(1.-facing,3.);
 vec3 pane=mix(room*(.48+.43*night+.18*shadow)+dye*.17,reflected,fresnel);
 return pane+sunColor*shadow*pow(sat(dot(R,keyDir)),141.)*.83;
}
void main() {
 if(inMirror==1&&vP.y<mirrorLevel-.002)discard;
 int m=vM;
 vec3 p=vP,delta=p-cameraPosition;
 float d=max(.001,length(delta));
 vec3 D=delta/d,V=-D;
 vec3 geoN=normalize(vN),N=geoN;
 vec3 base=vDye.rgb;
 float ao=vDye.a;
 bool foliage=m==20||m==21||m==22;
 bool horizontal=N.y>.62;
 // Repeated meshes are plants, people and street furniture. Compile out
 // the terrain and building-only paths in their fragment program.
 #ifdef CAMPUS_INSTANCES
 const bool fixedSurface=false;
 #else
 const bool fixedSurface=true;
 #endif
 bool interior=abs(p.x-903.)<23.3&&abs(p.z-1420.)<13.17&&p.y<6.26;
 float weatherMask=interior?0.:1.;
 if(surfaceWeather.x+surfaceWeather.y>.001){
   weatherMask*=1.-smoothstep(.39,.68,coverAt(p)-p.y);
   if(!gl_FrontFacing&&geoN.y>.3&&(m==5||m==8))weatherMask=0.;
 }
 float wet=weatherMask*surfaceWeather.x,snow=weatherMask*surfaceWeather.y;
 vec4 info=texture(groundInfo,groundUV(p.xz));
 if(foliage&&m!=21) {
  vec4 f=texture(leaves,vUV);
  if(f.a<mix(.495,.38,smoothstep(20.,95.,d)))discard;
  base*=mix(f.rgb/max(f.a,.52),f.rgb,.72);
  if(base.g>base.b*1.17)base*=vec3(.9,1.,1.12);
  base=clamp(base*1.025,0.,1.);
 }else if(m==32||m==33){
   // Flat blossoms and cupped flowers share the same centre and appearance.
   if(m==32){
    if(d<5.88)discard;
    vec4 label=texture(labels,vUV);
    if(label.a<.318)discard;
    base*=label.rgb;
   }else if(d>=5.88&&vDye.r>.77)discard;
   if(dot(N,V)<0.)N=-N;
   N=normalize(N+vec3(0.,.58,0.));
 }else if(m==19||(fixedSurface&&(m==25||m==29||m==30))){
  vec4 label=texture(labels,vUV);
  if(label.a<.46)discard;
  base*=label.rgb;
 }else if(fixedSurface&&m==31){
   // Glazed strips with a narrow grey joint, as used on the west bank wall.
   vec2 cell=vUV*vec2(13.8,5.7),aa=max(fwidth(cell),vec2(.001));
   vec2 mortar=1.-smoothstep(vec2(.027,.013)-aa*.5,vec2(.027,.013)+aa*.5,abs(fract(cell)-.5));
   float grout=max(mortar.x,mortar.y)*(1.-smoothstep(.34,1.1,max(aa.x,aa.y)));
   float tone=texture(colorTiles,vec3(vUV*.151,4.)).r;
   base*=.861+.197*tone-.19*grout;
 }else if((m>0&&m<=15)||m==35){
  int k=m==35?1:m-1;
  int texLayer=k==1?13:k;
  vec4 param=tiles[k];
  vec2 pos=vUV/param.w;
  vec3 sampled=texture(colorTiles,vec3(pos,float(texLayer))).rgb;
  vec3 value=sampled*255./param.xyz;
  if(fixedSurface&&m==35){
   // A broad poured surface with hairline control joints. Filter the joint
   // analytically so that distant seams do not blink at grazing angles.
   vec2 slab=p.xz-vec2(446.,707.02);
   vec2 span=vec2(5.4,4.5);
   vec2 gap=abs(fract(slab/span+.5)-.5)*span;
   vec2 pixel=max(fwidth(slab),vec2(.002));
   vec2 joint=(1.-smoothstep(vec2(.004),.006+pixel*.72,gap))*min(vec2(1.),.016/pixel);
   float variation=vnoise(p.xz*.64)*.07+vnoise(p.xz*.20)*.118;
   value=mix(vec3(.93),value,.69)*(.94+variation-.24*max(joint.x,joint.y));
  }
  if(fixedSurface&&m==1){
   vec2 st=p.xz;
   vec3 ext=texture(colorTiles,vec3(st*.046,11.)).rgb*vec3(2.31,2.59,4.0);
   float greenVariation=vnoise(st*.082)*.65+.35*vnoise(st*.48);
   value=mix(value,ext,.34)*mix(vec3(.79,.84,.85),vec3(1.22,1.065,1.04),greenVariation);
   if(d<72.&&detailLevel>0){
    vec3 micro=texture(colorTiles,vec3(st*.11+vec2(.7,.3),0)).rgb;
    value*=mix(vec3(.81)+.37*micro,vec3(1.),smoothstep(35.,72.,d));
   }
   value*=mix(vec3(.82,.77,.64),vec3(1.),info.b);
   // Leaf litter beneath the osmanthus trees, fading into the surrounding lawn.
   if(st.x>405.&&st.x<478.&&st.y>550.&&st.y<628.){
     float canopy=smoothstep(405.,419.,st.x)*(1.-smoothstep(463.,478.,st.x))
        *smoothstep(550.,578.,st.y)*(1.-smoothstep(613.,628.,st.y));
     float umber=canopy*smoothstep(.12,.57,greenVariation+.18*vnoise(st*.28));
     base=mix(base,vec3(.586,.398,.292),umber);
     value=mix(value,texture(colorTiles,vec3(st*.264,11.)).rgb*vec3(2.43,2.39,3.56),umber*.87);
   }
   // Winter grass of the plum grove, feathered into the verge and lake edge.
   if(st.x>704.&&st.x<799.&&st.y>960.&&st.y<1008.){
     float edge=st.y-985.7-.345*(st.x-740.)+1.46*(greenVariation-.5);
     float limit=mix(10.8,3.4,smoothstep(728.,786.,st.x));
     float dry=smoothstep(-8.,-4.2,edge)*(1.-smoothstep(limit-1.8,limit+2.1,edge));
     dry*=smoothstep(962.,972.,st.y)*smoothstep(709.,728.,st.x)*(1.-smoothstep(785.,798.,st.x));
     base=mix(base,vec3(.801,.756,.488),dry*.78);
     value=mix(value,texture(colorTiles,vec3(st*.264,11.)).rgb*vec3(2.38,2.59,3.183),dry*.54);
   }
  }
  // Pressed paving on the two camphor avenues. Smooth the incised
  // quarter-circles to a plain tile before their spacing falls below a pixel.
  if(fixedSurface&&m==3&&horizontal&&d<28.&&((p.x>473.&&p.x<499.&&p.z>721.&&p.z<760.)||(p.x>560.&&p.x<585.&&p.z>655.&&p.z<706.)||(p.x>520.&&p.x<645.&&p.z>523.&&p.z<587.))){
     vec2 q=p.xz*2.5;
     vec2 cell=fract(q);
     vec2 center=mod(floor(q),2.);
     float r=length(cell-center);
     float a=max(.006,fwidth(r));
     float arc=abs(fract(r*5.+.5)-.5)/5.;
     float joint=min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y));
     float dark=1.-smoothstep(.007-a*.5,.007+a*.5,min(arc,joint));
     value*=1.-.34*dark*(1.-smoothstep(.023,.144,a))*(1.-smoothstep(14.,28.,d));
  }
  float amount=1.;
  if(m==4)amount=.66;
  if(m==5)amount=.35;
  if(m==9)amount=.58;
  if((m==6||m==15)&&trunkY<1.24){
    bool painted=(p.x>804.&&p.x<887.&&p.z>998.&&p.z<1028.)
             ||(p.x>889.&&p.x<1009.&&p.z>990.&&p.z<1221.)
             ||(p.x>405.&&p.x<473.&&p.z>546.&&p.z<627.)
             ||(p.x>412.&&p.x<503.&&p.z>717.&&p.z<764.)
             ||(p.x>360.&&p.x<401.&&p.z>395.&&p.z<538.)
             ||(p.x>516.&&p.x<660.&&p.z>521.&&p.z<588.)
             ||(p.x>1018.&&p.x<1154.&&p.z>789.&&p.z<819.)
             ||(p.x>555.&&p.x<605.&&p.z>655.&&p.z<778.);
    if(painted){
      base=vec3(.89,.865,.804);
      value=mix(vec3(1.),value,.37);
    }
  }
  base*=clamp(mix(vec3(1.),value,amount),.29,1.76);
  if(d<86.&&detailLevel>0&&inMirror==0) {
    vec3 normalTex=texture(normalTiles,vec3(pos,float(texLayer))).rgb;
    N=perturb(N,p,normalTex,pos,(m==5?.32:m==4?.62:.9)*(1.-smoothstep(45.,86.,d)));
  }
 }
 if(m==1)base*=vec3(.756,.862,.87);
 base=clamp(base,0.,1.25);
 if(m==28)ao*=.9;
 float contact=interior?0.:1.-smoothstep(.23,3.,p.y);
 float groundAO=mix(1.,info.r,contact);
 ao*=groundAO;
 float frost=0.;
 if(snow>.002&&m!=18&&m!=16&&m!=17&&m!=19&&m!=25&&m!=38&&m!=50){
   float exposed=smoothstep(.31,.83,geoN.y);
   if(foliage)exposed=.49+.25*N.y;
   if(m==21)exposed=.89;
   float snowMask=m==2?.44:m==3?.72:m==10?.74:1.;
   vec3 powder=texture(colorTiles,vec3(p.xz*.32,10.)).rgb;
   float track=m==2?.34*vnoise(p.xz*vec2(.14,.35)):.0;
   frost=sat(exposed*snow*(snowMask+track)*1.18-.04);
   base=mix(base,(vec3(.815,.842,.87)+powder*.215),frost);
   N=normalize(mix(N,vec3(0,1,0),frost*.64));
 }
 vec3 albedo=base*base;
 vec3 R=reflect(D,N);
 vec3 emit=vec3(0.);
 float up=sat(.5*N.y+.5);
 float ndl=dot(N,keyDir);
 float shadow=1.;
 vec3 sN=(!foliage&&!gl_FrontFacing)?-geoN:geoN;
 if(d<315.&&weather.x<.91&&inMirror==0)shadow=shadowAt(p,sN,foliage?1.5:1.);
 else if(inMirror==1)shadow=.83;
 float ndv=sat(dot(N,V));
 float lambert=max(0.,ndl);
 if(foliage)lambert=.36+.58*max(0.,ndl);
 vec3 hemi=mix(groundBounce,ambient,up)*(.81+.19*shadow);
 vec3 sunlit=sunColor*lambert*shadow;
 float directAO=mix(ao,1.,.45);
 vec3 col=albedo*(hemi*ao+sunlit*directAO);
 float metal=m==23?.55:.0;
 if(foliage) {
   float wrap=pow(sat(dot(D,keyDir)),3.);
   col+=albedo*sunColor*vec3(1.14,1.24,.71)*shadow*(.13+.65*wrap);
 }else if(m==32||m==33){
   col+=albedo*sunColor*(.062+.22*pow(sat(dot(D,keyDir)),3.))*shadow;
   col+=albedo*ambient*.269;
 }else if(fixedSurface&&m==50){
   col=lobbyGlass(p,D,N,R,albedo,shadow,d)*(.87+.13*ao);
 }else if(fixedSurface&&(m==16||m==17)) {
   col=windowMaterial(albedo,vUV,N,V,R,d,m==16,emit)*(.72+.28*shadow)*ao;
   col+=sunColor*shadow*pow(sat(dot(R,keyDir)),76.)*.66;
 }else if(m==18||m==30){
   emit=albedo*(.34+night*(m==18?5.6:1.82));
 }else if(m==25){
   emit=albedo*(.32+.7*night);
 }else if(m==27){
   emit=albedo*(.1+.62*night);
   col=mix(col,environment(R),.31);
 }else if(fixedSurface&&m==36){
   col=mix(col,albedo*polishedSteel(R,p,shadow)*ao,(1.-frost)*.87);
 }else if(fixedSurface&&m==37){
   // Diffuse glazing between the lattice chords. Only the frame casts
   // a hard shadow. The entire pane intercepts rain and drifting snow.
   vec3 skylight=environment(vec3(D.x,abs(D.y),D.z));
   vec3 pane=mix(skylight,ambient,.31)*vec3(.72,.84,.91);
   col=mix(pane+.13*sunColor,col,frost*.94);
 }else if(fixedSurface&&m==38){
   // The pool has clear, shallow water over lane tiles. Local UVs are
   // metres from the south-west corner, with two metres between lanes.
   vec2 wave=texture(normalTiles,vec3(p.xz*.076+clock*vec2(.009,.017),6.)).xy;
   wave+=texture(normalTiles,vec3(p.zx*.133-clock*vec2(.017,.015),6.)).yx-1.;
   wave*=.46+.22*weather.z;
   vec3 waterN=normalize(vec3(wave.x,1.,wave.y));
   vec3 ray=reflect(D,waterN);
   vec2 at=vUV+wave*.72;
   float mark=abs(mod(at.x,2.)-1.);
   float end=min(at.y,25.-at.y);
   float stripe=min(max(mark-.074,1.55-end),max(mark-.46,abs(end-1.59)-.077));
   vec2 joints=abs(fract(at*4.)-.5);
   float tile=1.-.095*smoothstep(.43,.49,max(joints.x,joints.y))*(1.-smoothstep(8.,27.,d));
   vec3 floorCol=albedo*mix(.29,1.,smoothstep(-.04,.042,stripe))*tile;
   float ripple=.91+.24*pow(.5+.5*sin(wave.x*11.+wave.y*15.),3.);
   col=floorCol*(hemi+sunlit*.84)*ripple;
   col=mix(col,environment(ray),.075+.62*pow(1.-sat(dot(V,waterN)),4.));
   col+=sunColor*shadow*pow(sat(dot(ray,keyDir)),165.);
 }else{
   float spec=metal+.023;
   if(m==7||m==8||m==13)spec+=.035;
   if(metal>0.)col=mix(col,albedo*environment(R)*1.53,.25+.33*pow(1.-ndv,3.));
   if(wet>.005&&horizontal&&m!=1&&m!=6&&m!=9&&m!=12&&m!=15) {
     float pool=smoothstep(.48,.73,vnoise(p.xz*.53)*.54+vnoise(p.xz*.14)*.46)*wet;
     float F=sq(1.-ndv);
     col=mix(col*(1.-.31*wet),environment(R)*.59+sunColor*.24*pow(sat(dot(R,sunDir)),9.),sat(wet*(.038+.16*F)+pool*(.17+F*.4)));
     spec+=wet*.08+pool*.4;
   }
   float power=m==23?68.:32.;
   col+=sunColor*(shadow*spec*pow(sat(dot(N,normalize(V+keyDir))),power))*(ndl>0.?1.:0.);
 }
 if(fixedSurface&&m==34){
   vec2 uv=vUV*vec2(2.16,1.87);
   vec3 wrinkle=texture(normalTiles,vec3(uv,6.)).rgb-.5;
   vec3 coat=normalize(N+wrinkle.xzy*.39);
   vec3 reflected=reflect(D,coat);
   float sheen=.068+.31*pow(1.-sat(dot(V,coat)),3.);
   col+=environment(reflected)*sheen+sunColor*shadow*pow(sat(dot(reflected,keyDir)),93.)*.39;
   col+=vec3(.035,.012,.006)*(.26+.74*skyMix.x);
 }
 if(interior)col+=albedo*vec3(.19,.14,.09)*skyMix.x;
 if(night>.001) {
  float pool=info.g*night*(1.-smoothstep(.5,9.,p.y));
  col+=albedo*vec3(1.65,1.12,.568)*pool*mix(.54,1.,up);
  if(inMirror==0&&d<38.){
   for(int i=0;i<6;i++){
    if(i>=lampCount)break;
    vec3 diff=lampSpots[i].xyz-p;float dd=length(diff);
    float f=sq(max(0.,1.-dd/lampSpots[i].w))*(.16+max(0.,dot(N,diff/max(.01,dd))));
    col+=night*lampTints[i]*albedo*(f*1.48);
    if(wet>0.&&horizontal)col+=lampTints[i]*pow(sat(dot(normalize(diff),R)),32.)*f*wet*1.4;
   }
  }
 }
 if(torch>.01&&d<32.&&inMirror==0){
   float disc=smoothstep(.89,.97,dot(D,lookDir))*(1.-smoothstep(1.,32.,d));
   col+=albedo*vec3(1.38,1.24,1.)*disc*torch*sat(dot(N,V)+.2);
 }
 if(lantern>.002&&d<55.){
   float f=max(0.,1.-length(p-activeLamp)/12.);
   col+=vec3(2.,.89,.27)*albedo*f*f*lantern;
 }
 col+=emit+albedo*flash;
 pixel=vec4(aerial(col,p,d,D),1.);
}
`;

