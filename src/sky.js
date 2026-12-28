import * as T from 'three';
import {PI,TAU,cos,sin,max,min,abs,clamp,lerp,ease,smooth} from './math.js';

export const WEATHERS=['晴','薄雾','雨','雪'];
export const TIMES=[8.2,12.3,16.55,18.18,20.7,5.88];
export const CLOCK_LABELS=['清晨','正午','午后','黄昏','夜晚','破晓'];
export const validDay=day=>Number.isInteger(day)&&day>=0&&day<7;
export const weekdayText=day=>validDay(day)?'星期'+'日一二三四五六'[day]:'';
// Existing journal entries only recorded the hour and weather.
export const dayTime=({weekday,hour})=>[weekdayText(weekday),clockText(hour)].filter(Boolean).join(' ');
export function clockText(hour){
 const total=Math.min(1439,Math.floor(((hour%24)+24)%24*60+.0001));
 return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0');
}
export function phaseText(h){return h<5?'深夜':h<7?'拂晓':h<10?'清晨':h<12?'上午':h<14?'正午':h<17?'午后':h<19?'黄昏':h<22?'夜晚':'深夜'}
const u=value=>({value});
export class Climate{
 constructor(assets) {
  this.weekday=new Date().getDay();
  this.hour=8.2;this.weather=0;this.autoTime=true;this.autoWeather=false;this.weatherClock=0;this.t=0;
  this.cloud=this.haze=this.rain=this.snow=this.wet=this.frost=this.flash=0;
  this.uniforms={
   sky0:u(assets.panoramas[0]),sky1:u(assets.panoramas[1]),sky2:u(assets.panoramas[2]),sky3:u(assets.panoramas[3]),sky4:u(assets.panoramas[4]),
   sunDir:u(new T.Vector3()),keyDir:u(new T.Vector3()),sunColor:u(new T.Vector3()),ambient:u(new T.Vector3()),groundBounce:u(new T.Vector3()),fogColor:u(new T.Vector3()),
   fogFalloff:u(0),weather:u(new T.Vector4()),surfaceWeather:u(new T.Vector2()),skyMix:u(new T.Vector4()),
   night:u(0),clock:u(0),sunYaw:u(0),flash:u(0)
  };
  this.update(0,true);
 }
 setWeather(n,immediate=false){
  this.weather=(n+4)%4;this.weatherClock=0;if(immediate)this.update(0,true);
 }
 setTime(h){
  this.hour=(h+24)%24;this.update(0);
 }
 update(dt,instant=false) {
  this.t+=dt;
  if(this.autoTime){
   const hour=this.hour+dt/96;
   this.weekday=(this.weekday+Math.floor(hour/24))%7;
   this.hour=hour%24;
  }
  if(this.autoWeather&&(this.weatherClock+=dt)>160)this.setWeather((this.weather+1)%4);
  const w=this.weather,h=this.hour;
  const move=(v,end,k=.77)=>instant?end:ease(v,end,k,dt);
  this.cloud=move(this.cloud,[0,.35,.95,.84][w]);
  this.haze=move(this.haze,[0,1,.24,.42][w]);
  this.rain=move(this.rain,w===2?1:0,1.3);
  this.snow=move(this.snow,w===3?1:0,1.2);
  this.wet=move(this.wet,w===2?1:w===3?.1:0,w===2?.6:.19);
  this.frost=move(this.frost,w===3?1:0,w===3?.43:.18);
  const u=this.uniforms,a=(h-6)*PI/12,alt=sin(a)*.94;
  const sun=u.sunDir.value.set(cos(a),alt,.31+.22*sin(a)).normalize();
  const daylight=smooth(-.15,.145,alt),midday=smooth(.045,.47,alt),night=1-smooth(-.235,-.015,alt),
     gold=1-midday,cloud=this.cloud,haze=this.haze,amb=lerp(1,.88,cloud);
  const artificial=1-smooth(-.065,.105,alt);
  u.night.value=artificial;
  u.sunYaw.value=Math.atan2(sun.z,sun.x);
  const key=u.keyDir.value;
  if(alt>.008)key.copy(sun);else key.set(-.52,.54,-.67);
  key.y=max(.115,key.y);key.normalize();
  const sunlight=(1-cloud*.97)*(1-haze*.39)*smooth(.007,.15,alt)*(1.12+.25*gold);
  u.sunColor.value.set(1.28+gold*.42,1.125-gold*.18,.875-gold*.52).multiplyScalar(sunlight);
  if(alt<.008)u.sunColor.value.set(.061,.103,.198).multiplyScalar(night*(1-cloud*.83));
  const skyPower=lerp(.08,.75+.16*midday,daylight)*amb;
  u.ambient.value.set(.49+.22*cloud+.13*gold,.64+.12*cloud-.01*gold,.91-.04*cloud).multiplyScalar(skyPower);
  if(!daylight)u.ambient.value.set(.056,.087,.182);
  u.groundBounce.value.set(.38,.36,.292).multiplyScalar(skyPower);
  if(alt<0)u.groundBounce.value.lerp(new T.Vector3(.036,.04,.072),artificial);
  let fc=u.fogColor.value;
  fc.set(.65,.795,.98).lerp(new T.Vector3(1.17,.666,.346),gold*.8);
  fc.lerp(new T.Vector3(.35,.37,.56),1-daylight).lerp(new T.Vector3(.042,.077,.163),night);
  fc.lerp(new T.Vector3(.56,.625,.70).multiplyScalar(.09+.91*daylight),cloud);
  fc.lerp(new T.Vector3(.84,.883,.895).multiplyScalar(.1+.90*daylight),haze*.73);
  u.fogFalloff.value=.00275+.0015*night+.0026*cloud+.0129*haze+.0018*this.snow;
  u.weather.value.set(cloud,haze,this.rain,this.snow);
  u.surfaceWeather.value.set(this.wet,this.frost);
  u.skyMix.value.set(daylight,midday,night,gold);
  u.clock.value=this.t;u.flash.value=this.flash;
  this.flash*=Math.exp(-dt*7);
  this.isNight=artificial;this.daylight=daylight;this.altitude=alt;
 }
}

// A moving solar bloom is composited over five licensed sky panoramas. The same
// orientation and exposure are used for air scattering, window glass and water.
export const atmosphere=`
uniform vec3 sunDir,keyDir,sunColor,ambient,groundBounce,fogColor;
uniform float clock,night,sunYaw,fogFalloff,flash;
uniform vec4 weather,skyMix;
uniform vec2 surfaceWeather;
const float PI=3.141592654;
const float TAU=6.283185307;
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float rnd(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vnoise(vec2 p){
 vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1)),f.x),f.y);
}
vec3 fogTint(vec3 D){
 float toward=max(0.,dot(sunDir,D));
 return fogColor+vec3(1,.70,.42)*pow(toward,8.)*(.22+.3*skyMix.w)*skyMix.x*(1.-weather.x)+flash*.23;
}
float fogAmount(float d,float y){
 float q=d*fogFalloff*clamp(1.08-.0065*y,.48,1.16);
 return 1.-exp(-q*(.52+q*.33));
}
vec3 aerial(vec3 col,vec3 pos,float d,vec3 dir){
 return mix(col,fogTint(dir),fogAmount(d,pos.y));
}
vec3 environment(vec3 D){
 vec3 zenith=mix(vec3(.052,.097,.245),vec3(.106,.342,.739),skyMix.x);
 return mix(fogTint(D),mix(zenith,fogColor*.88,weather.x),smoothstep(-.1,.78,D.y));
}
`;
export const skyVert=`
out vec3 ray;
void main() {
 ray=position;
 gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
}
`;
export const skyFrag=atmosphere+`
in vec3 ray;
uniform sampler2D sky0,sky1,sky2,sky3,sky4;
out vec4 frag;
vec2 uvSky(vec3 D){
 return vec2((sunYaw-atan(D.z,D.x))/TAU+.604,asin(clamp(D.y,-1.,1.))/PI+.5);
}
void main(){
 vec3 D=normalize(ray);
 float day=skyMix.x,noon=skyMix.y,dark=skyMix.z;
 vec2 st=uvSky(D);
 float roll=clock*.00035;
 vec3 a=textureLod(sky0,vec2(st.x+roll,st.y),0.).rgb;
 vec3 b=textureLod(sky1,vec2(st.x,st.y),0.).rgb;
 vec3 c=textureLod(sky2,st,0.).rgb;
 vec3 r=textureLod(sky3,vec2(st.x+roll*1.7,st.y),0.).rgb;
 vec3 n=textureLod(sky4,vec2(st.x+roll*.12,st.y),0.).rgb;
 vec3 daylight=mix(b*b*vec3(1.7,1.25,1.14),a*a*vec3(1.16,1.34,1.54),noon);
 daylight=mix(daylight,mix(b*b*1.41,c*c*vec3(1.84,1.04,1.2),.58),(.92-noon*.92));
 vec3 evening=c*c*vec3(1.13,.76,1.08)*.89;
 vec3 stars=n*n*vec3(.39,.57,1.18)*.82;
 stars+=vec3(.064,.089,.162)*exp(-max(D.y,0.)*5.);
 vec3 col=mix(mix(evening,daylight,day),stars,dark);
 col=mix(col,r*r*vec3(1.09,1.19,1.3)*mix(.122,1.,day),weather.x);
 col*=.94;
 float mu=sat(dot(D,sunDir));
 vec3 gleam=mix(vec3(1.,.508,.211),vec3(1.,.927,.767),noon);
 col+=gleam*(1.-weather.x)*(day*.63+.37)*(pow(mu,12.)*.18+pow(mu,220.)*1.1+pow(mu,2100.)*2.25+smoothstep(.99988,.99994,mu)*7.);
 float moon=sat(dot(D,normalize(vec3(-.52,.54,-.67))));
 col+=vec3(.48,.705,1.)*(1.-weather.x)*dark*(pow(moon,75.)*.19+pow(moon,730.)*.36+smoothstep(.99976,.99984,moon)*4.);
 float horizon=1.-smoothstep(-.052,.185+weather.y*.5,D.y);
 col=mix(col,fogTint(D),clamp(horizon*(.74+weather.x*.2)+weather.y*.22,0.,1.));
 col+=flash*.5;
 frag=vec4(col,1.);
}
`;

