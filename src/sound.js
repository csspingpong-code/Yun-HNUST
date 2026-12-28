import {PI,TAU,rng,min,max,abs,clamp,lerp,smooth,hypot} from './math.js';

// All sounds are synthesized locally. No audio requests or permissions.
export class Sound {
 constructor(){
   this.ctx=null;this.R=rng(7736);this.on=true;this.music=false;this.level=.58;
   this.shelterMask=1;this.birdTimer=1;this.dropTimer=1;this.clock=0;this.drone=0;this.stepTimer=0;this.notes=0;this.musicTime=0;
 }
 start(){
  try{
   if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   const c=this.ctx=new Audio(),master=this.master=c.createGain(),limit=c.createDynamicsCompressor();
   master.gain.value=this.on?this.level:0;
   limit.threshold.value=-12;limit.ratio.value=6;master.connect(limit);limit.connect(c.destination);
   this.noiseBuffer=c.createBuffer(2,Math.ceil(c.sampleRate*4.37),c.sampleRate);
   for(let ch=0;ch<2;ch++){
    const samples=this.noiseBuffer.getChannelData(ch);
    for(let i=0;i<samples.length;i++)samples[i]=this.R(-1,1);
   }
   this.ambient=this.layer('lowpass',700);
   this.wind=this.layer('bandpass',450);
   this.rain=this.layer('lowpass',5300);
   this.water=this.layer('bandpass',2450);
   this.pedal=this.layer('bandpass',193);
   this.room=this.layer('lowpass',286);
   this.cricket=this.layer('bandpass',5438,44);
   this.bus=this.loopTone(72,'triangle');this.bus2=this.loopTone(190,'sine');
  }catch(e){this.ctx=null}
 }
 set(on,level=this.level){
  this.on=on;this.level=level;
  if(this.master)this.master.gain.setTargetAtTime(on?level:0,this.ctx.currentTime,.077);
 }
 layer(type,freq,q=.74) {
   const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();
   s.buffer=this.noiseBuffer;s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;
   v.gain.value=0;s.connect(f);f.connect(v);v.connect(this.master);s.start(0,this.R(0,4));return {s,f,v};
 }
 loopTone(freq,type) {
   const c=this.ctx,s=c.createOscillator(),v=c.createGain();
   v.gain.value=0;s.frequency.value=freq;s.type=type;s.connect(v);v.connect(this.master);s.start();return {s,v};
 }
 tone(freq,freq2,len,amp,delay=0,type='sine',attack=.009,pan=0) {
  if(!this.ctx||!this.on)return;
  const c=this.ctx,start=c.currentTime+delay,s=c.createOscillator(),v=c.createGain();
  s.type=type;s.frequency.setValueAtTime(freq,start);s.frequency.exponentialRampToValueAtTime(max(1,freq2),start+len*.8);
  v.gain.setValueAtTime(.00001,start);v.gain.exponentialRampToValueAtTime(amp,start+attack);v.gain.exponentialRampToValueAtTime(.00001,start+len);
  s.connect(v);
  if(pan&&c.createStereoPanner){
   const p=c.createStereoPanner();p.pan.value=pan;v.connect(p);p.connect(this.master);
  }else v.connect(this.master);
  s.start(start);s.stop(start+len+.07);
 }
 noise(frequency,len,amp,delay=0,q=1,type='bandpass'){
  if(!this.ctx||!this.on)return;
  const c=this.ctx,start=c.currentTime+delay,src=c.createBufferSource(),v=c.createGain(),f=c.createBiquadFilter();
  src.buffer=this.noiseBuffer;f.type=type;f.frequency.value=frequency;f.Q.value=q;
  v.gain.setValueAtTime(.00001,start);v.gain.exponentialRampToValueAtTime(amp,start+.009);v.gain.exponentialRampToValueAtTime(.00001,start+len);
  src.connect(f);f.connect(v);v.connect(this.master);src.start(start,this.R(0,2.1));src.stop(start+len+.03);
 }
 ping(freq,amp=.125,time=0,len=1.8){
  this.tone(freq,freq*.999,len,amp,time);
  this.tone(freq*2.013,freq*1.998,len*.68,amp*.33,time+.0011);
  this.tone(freq*3.982,freq*4.001,len*.43,amp*.19,time+.002);
 }
 effect(name){
  if(!this.on||!this.ctx)return;
  if(name==='bell'||name==='bike'){
    this.ping(1375,.116,0,1.28);this.ping(1828,.091,.119,1.53);this.noise(3500,.065,.072);
  }else if(name==='chime'){
    for(let j=0;j<6;j++)this.ping(this.R.pick([659.25,783.99,987.77,1174.66,1318.51,1567.98]),this.R(.06,.112),j*.21+this.R(0,.125),2.33);
  }else if(name==='stamp'||name==='goal'){
    for(let j=0;j<3;j++)this.ping([523.25,659.26,987.77][j],.079,j*.113,1.51);
  }else if(name==='splash'){
    this.noise(1014,.47,.254);this.noise(3235,.37,.162,.042);
    for(let j=0;j<9;j++)this.tone(this.R(405,950),this.R(1085,2208),.143,.046,this.R(.025,.349));
  }else if(name==='shutter'){
    this.noise(659,.094,.394);this.noise(3305,.082,.178,.047);this.noise(1602,.096,.198,.116);
  }else if(name==='door'||name==='paper'){
    this.noise(name==='door'?580:2506,.67,.112,0,.582);
    this.noise(217,.126,.17,.263);
  }else if(name==='kick'||name==='bounce'){
    this.tone(157,57,.186,name==='kick'?.239:.093,0,'triangle');
    this.noise(617,.119,.181);
  }else if(name==='thunder'){
    this.noise(67,2.4,.481,0,1.36,'lowpass');this.noise(128,1.62,.198,.25,.7,'lowpass');
  }else if(name==='arrive'){
    this.ping(740,.083);this.ping(554,.075,.31,1.29);
  }else if(name==='tap')this.tone(540,410,.074,.046);
 }
 step(kind,weather,run=false){
   if(!this.ctx)return;
   let amp=run?.207:.136;
   const f=kind==='wood'?173:kind==='grass'?362:kind==='track'?244:283;
   this.noise(f*this.R(.87,1.18),.193,amp*1.61,0,1.03,'lowpass');
   this.noise(weather===3?3120:weather===2?2377:kind==='grass'?1944:1289,.15,amp*.47,.023);
   if(kind==='wood')this.tone(151,98,.126,amp*.19);
   if(weather===2||weather===3)this.noise(3650,.208,.057,.075);
 }
 update(dt,p,v,s,active=true){
   if(!this.ctx||!this.on)return;
   const c=this.ctx,R=this.R,t=c.currentTime,cl=v.climate;
   const shelterTarget=p.indoors?0:p.shelter?1:0;
   this.shelterMask+=(shelterTarget-this.shelterMask)*min(1,dt*2.6);
   const outside=p.indoors?.146:lerp(.42,1,this.shelterMask),day=1-cl.isNight,wind=cl.rain*.9+cl.snow*.49;
   const close=(x,z,range)=>1-smooth(range*.31,range,hypot(p.x-x,p.z-z));
   const lake=1-smooth(2,34,v.water.near);
   const gain=(target,k,tau=.185)=>target.v.gain.setTargetAtTime(k*(active?1:.42),t,tau);
   this.clock+=dt;
   gain(this.ambient,(.086+.039*wind)*outside,.32);
   gain(this.wind,(.041+.019*sin1(t)+.067*wind+.014*p.speed)*outside,.32);
   gain(this.room,p.indoors?.124:0);
   gain(this.water,.031*lake*outside,.32);
   gain(this.rain,cl.rain*lerp(.146,.036,this.shelterMask)*outside,.46);
   gain(this.cricket,.034*cl.isNight*(1-cl.cloud)*outside*(.38+.62*(.5+.5*Math.sin(t*16))),.32);
   gain(this.pedal,p.biking?p.speed*.009:0);
   const speed=p.bus?p.bus.speed:0;
   gain(this.bus,p.bus?.031:0);gain(this.bus2,p.bus?.009:0);
   this.bus.s.frequency.setTargetAtTime(59+speed*5.44,t,.17);
   this.bus2.s.frequency.setTargetAtTime(186+speed*16.61,t,.17);
   if(!active)return;
   this.birdTimer-=dt;this.dropTimer-=dt;
   if(this.birdTimer<=0){
     this.birdTimer=R(3.5,9.2);
     if(day>.5&&cl.cloud<.54&&outside>.5){
      const f=R(2350,3580),pan=R(-.84,.81);
      for(let j=0;j<3;j++){
       this.tone(f*.91,f*1.34,.18,.019,j*.183,'sine',.019,pan);
       this.tone(f*1.3,f*.952,.095,.014,j*.183+.066,'sine',.012,pan);
      }
     }
   }
   if(this.dropTimer<=0) {
    this.dropTimer=R(.13,.51);
    if(cl.rain>.39)this.noise(R(1290,4634),R(.061,.168),R(.016,.048)*outside*.8,0,2.1);
   }
   if(this.music&&t>=this.musicTime){
     const melody=[0,7,9,12,9,7,4,2, -3,0,4,7,4,2,0,-3, -5,2,4,7,9,7,4,2, -7,0,2,4,2,-3,0,7];
     let step=this.notes++%melody.length;
     const freq=n=>261.626*2**(n/12);
     if(step%8===0){
       const root=melody[step]-12;
       this.tone(freq(root),freq(root),5.61,.043,0,'sine',.096);
       this.tone(freq(root+7),freq(root+7),4.991,.025,.19,'sine',.151);
     }
     if(!R.chance(.127)||step%4===0)this.ping(freq(melody[step]),R(.017,.046),R(0,.071),3.1);
     this.musicTime=t+(step%8===7?1.565:.682);
   }
 }
}
const sin1=x=>Math.sin(x*.831+Math.sin(.23*x)*2.13);

