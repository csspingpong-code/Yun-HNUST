import * as T from 'three';
import {PI,TAU,DEG,sin,cos,max,min,sq,abs,clamp,lerp,ease,smooth,angle,heading,hypot,atan2,rng,dist} from './math.js';
import {stamps,byID,locate,nearSpot,district,setView} from './places.js';
import {insideCampus,lakeAt,ground} from './plan.js';
import {busLine,stations} from './street.js';
import {passengerViews,busEntry} from './shuttle.js';
import {WEATHERS,CLOCK_LABELS,TIMES,clockText,phaseText,validDay} from './sky.js';

const SAVE_KEY='moonlake.explore.1';
const defaultSettings={sensitivity:1,quality:2,fov:64,sound:true,volume:.57,music:false,autoTime:true,autoWeather:false,motion:.7,mini:true,showKeys:true,adaptive:true};
export function loadSave(){
 try{
  const a=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
  if(a&&a.version===1)return a;
 }catch{}
 return {};
}
export function initialQuality(setting,{deviceMemory:ram=8,hardwareConcurrency:cores=8}={}){
 if(Number.isInteger(setting))return clamp(setting,0,3);
 return ram<=2||cores<=2?0:ram<=4||cores<=4?1:2;
}
const number=(n,v,a,b)=>Number.isFinite(n)?clamp(n,a,b):v;
const playerRadius=biking=>biking?.448:.328;
export const timeLabel=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');

export class Game {
 constructor(world,save,emit) {
  Object.assign(this,world);
  this.emit=emit;this.R=rng(24176);this.settings={...defaultSettings,...save.settings};
  const settings=this.settings;
  settings.quality=number(settings.quality,2,0,3)|0;settings.volume=number(settings.volume,.57,0,1);
  settings.fov=number(settings.fov,64,52,88);settings.sensitivity=number(settings.sensitivity,1,.28,2.8);
  this.sound.on=settings.sound;this.sound.level=settings.volume;this.sound.music=settings.music;
  this.p={x:1089.6,y:0,z:836,yaw:0,pitch:.03,roll:0,vx:0,vy:0,vz:0,speed:0,camFOV:64,photo:false,
    stride:0,bob:0,cameraY:1.73,grounded:true,biking:false,drone:false,bus:null,seat:null,indoors:false,shelter:false};
  this.keys=new Set();this.moveStick={x:0,z:0};
  this.profile={stamps:{...(save.stamps||{})},goals:save.goals||0,bests:save.bests||{},walked:save.walked||0,read:save.read||{}};
  this.saveData=save;this.resumePoint=save.pos||null;
  this.lap=null;this.prompt=null;this.target=null;this.hidden=false;this.saveClock=0;
  this.flashlight=false;this.started=false;this.cloudTimer=0;this.lastBlock=0;
  this.location='东门草坪';this.lastVisit='';this.tag='';this.gameTime=0;this.photoZoom=1;
  this.motion.events=(name,o)=>this.onMotion(name,o);
  this.hooks=world.hooks||{};
 }
 get stampCount(){return stamps.filter(k=>this.profile.stamps[k.id]).length}
 get climate(){return this.v.climate}
 notice(text,sub='',time=2.65){this.emit('toast',{text,sub,time})}
 start(resume=true,where=null){
   const p=this.p,c=this.climate,data=this.saveData;
   this.started=true;
   c.autoTime=this.settings.autoTime;c.autoWeather=this.settings.autoWeather;
   c.weekday=validDay(data.weekday)?data.weekday:new Date().getDay();
   c.setTime(number(data.hour,9.13,0,24));c.setWeather(number(data.weather,0,0,3)|0,true);
   const last=resume&&!where?this.resumePoint:null;
   const savedY=number(last?.y,0,-5,60);
   // A rebuilt bank or railing may occupy an old save point. Search from
   // the saved coordinates before falling back to the default entrance.
   const found=last&&Number.isFinite(last.x)&&Number.isFinite(last.z)&&
     !this.s.nearbyBoundary(last.x,last.z)&&locate(this.s,last.x,last.z,playerRadius(last.biking),savedY);
   if(found) {
    [p.x,p.z]=found;p.y=this.s.floorAt(p.x,p.z,savedY).y;
    p.cameraY=p.y+1.68;p.yaw=number(last.yaw,0,-PI,PI);p.pitch=number(last.pitch,0,-1.42,1.42);
    p.oldYaw=p.yaw;p.indoors=this.libraryAt(p.x,p.z);
    p.biking=!!last.biking&&!p.indoors;
    this.v.dirty=true;
   }else this.travel(where||byID('east'),true);
   p.camFOV=this.settings.fov;this.camera(.016);this.prompt=null;
   this.emit('play');
 }
 save() {
  const p=this.p;
  try{
   let d=this.saveData;
   if(this.started){
    const exit=p.bus?this.disembarkPoint(p.bus):null;
    d={...this.profile,
     pos:p.seat?p.seat.returnTo:{x:exit?.[0]??p.x,z:exit?.[1]??p.z,y:p.y,yaw:angle(p.yaw),pitch:p.pitch,biking:p.biking},
     weather:this.climate.weather,hour:this.climate.hour,weekday:this.climate.weekday};
   }
   this.saveData={...d,settings:this.settings,version:1};
   localStorage.setItem(SAVE_KEY,JSON.stringify(this.saveData));
   return true;
  }catch{if(!this.warned){this.warned=true;this.notice('当前浏览器无法保留进度','本次漫游仍可正常进行')}return false}
 }
 setOption(name,value) {
  this.settings[name]=value;
  if(name==='sound'||name==='volume')this.sound.set(this.settings.sound,this.settings.volume);
  if(name==='music')this.sound.music=value;
  if(name==='quality')this.v.setQuality(value);
  if(name==='autoTime')this.climate.autoTime=value;
  if(name==='autoWeather')this.climate.autoWeather=value;
  if(name==='adaptive'&&!value){this.v.scale=1;this.v.resize()}
  this.save();
 }
 setTime(h,quiet=false) {
  this.climate.setTime(h);this.v.dirty=true;
  if(!quiet)this.notice(phaseText(this.climate.hour)+'  '+clockText(this.climate.hour),'按 T 切换时段');
 }
 timeNext() {
   const h=this.climate.hour;
   let nearest=0,d=Infinity;
   TIMES.forEach((t,i)=>{const dd=min(abs(h-t),24-abs(h-t));if(dd<d){d=dd;nearest=i}});
   const next=TIMES[(nearest+1)%TIMES.length];
   if(next<h)this.climate.weekday=(this.climate.weekday+1)%7;
   this.setTime(next);
 }
 changeWeather(i,quiet=false,instant=false) {
   this.climate.setWeather(i,instant);
   this.v.dirty=true;
   if(!quiet)this.notice(['云开日暖','薄雾渐起','雨落校园','初雪落下'][this.climate.weather],'按 R 切换天气');
 }
 travel(loc,silent=false) {
   if(typeof loc==='string')loc=byID(loc);
   if(!loc?.teleport)return;
   const p=this.p;
   this.lap=null;this.target=null;this.prompt=null;
   if(p.photo)this.togglePhoto();
   p.bus=null;p.seat=null;p.drone=false;p.biking=false;p.photo=false;p.grounded=true;
   setView(p,loc.x,loc.z,loc.tx,loc.tz,loc.h,this.s);
   p.camFOV=this.settings.fov;this.location=loc.name;p.indoors=this.libraryAt(p.x,p.z);p.oldYaw=p.yaw;
   this.v.dirty=true;this.clearKeys();
   if(!silent){this.emit('fade',loc);this.save()}
 }
 clearKeys(){
  this.keys.clear();this.moveStick.x=this.moveStick.z=0;
 }
 look(dx,dy){
   const p=this.p,c=.00209*this.settings.sensitivity*(p.photo?1/this.photoZoom:1);
   if(p.bus){
    p.busLook=angle(p.busLook-dx*c);
   }else p.yaw=angle(p.yaw-dx*c);
   p.pitch=clamp(p.pitch-dy*c,-1.54,1.49);
 }
 toggleBike() {
  const p=this.p;
  if(p.seat||p.bus||p.drone||this.lap||p.indoors){
    this.notice(p.indoors?'请到室外骑车':'先结束当前活动再骑车');return;
  }
  p.biking=!p.biking;
  if(p.biking)this.sound.effect('bike');
  this.notice(p.biking?'骑上小蓝':'下车步行',p.biking?'W 前进 · A / D 转向 · 空格刹车 · V 响铃':'B 随时骑上小蓝');
 }
 toggleDrone() {
   const p=this.p;
   if(p.seat||p.bus||this.lap||p.indoors){this.notice('在室外步行时才可放飞航拍机');return}
   if(p.drone){
    p.drone=false;p.pitch=p.homePitch;p.yaw=p.homeYaw;this.notice('回到地面');
   }else{
    p.biking=false;p.drone=true;p.homeYaw=p.yaw;p.homePitch=p.pitch;
    p.dx=p.x;p.dz=p.z;p.dy=max(28,p.y+24);p.pitch=-.42;p.vx=p.vz=p.vy=p.speed=0;
    this.notice('航拍模式','WASD 飞行 · 空格上升 · Ctrl 下降 · G 返回',3.25);
   }
   this.v.dirty=true;
 }
 togglePhoto(){
   this.p.photo=!this.p.photo;this.photoZoom=1;
   if(!this.p.photo){this.v.post.exposure=1;this.v.post.u.blurStrength.value=0}
   this.emit('photo',this.p.photo);
 }
 zoom(delta) {
   if(!this.p.photo)return;
   this.photoZoom=clamp(this.photoZoom*Math.exp(-delta*.0012),.79,4.5);
 }
 flash() {
   this.flashlight=!this.flashlight;
   this.v.shared.torch.value=this.flashlight?1:0;
   this.notice(this.flashlight?'手电筒已打开':'手电筒已关闭');
 }
 trigger(code){
   const p=this.p;
   if(code==='KeyP'){this.togglePhoto();return}
   if(code==='KeyT'){this.timeNext();return}
   if(code==='KeyR'){this.changeWeather(this.climate.weather+1);return}
   if(code==='KeyL'){this.flash();return}
   if(code==='KeyH'){this.hidden=!this.hidden;this.emit('hidden',this.hidden);return}
   if(code==='KeyG'){this.toggleDrone();return}
   if(code==='KeyX'&&this.lap){this.lap=null;this.notice('本圈计时已结束');return}
   if(code==='KeyC'&&p.bus){this.busSeat((p.busSeat+1)%passengerViews.length);return}
   if(code==='KeyV'&&p.biking){this.sound.effect('bell');return}
   if(p.photo){
    if(code==='Enter'||code==='NumpadEnter')this.emit('capture');
    else if(code==='BracketLeft'||code==='BracketRight'){
     this.v.post.exposure=clamp(this.v.post.exposure*(code==='BracketLeft'?.891:1.122),.4,2.51);
    }else if(code==='KeyF'){
     const u=this.v.post.u,enable=u.blurStrength.value===0;
     u.focus.value=this.focusDistance();u.blurStrength.value=enable?1.6:0;
     this.notice(enable?'已对焦  '+Math.round(u.focus.value)+' 米':'已关闭景深');
    }
    return;
   }
   if(code==='KeyB')this.toggleBike();
   if(code==='Space'&&p.grounded&&!p.seat&&!p.bus&&!p.biking&&!p.drone){
     p.vy=4.56;p.grounded=false;
   }
   if(code==='KeyE'||code==='Enter')this.use();
 }
 focusDistance(){
   const measured=this.v.post.measure();
   if(measured)return measured;
   const c=this.v.camera.position,d=this.v.shared.lookDir.value;
   for(let t=.84;t<150;t+=.247){
    let x=c.x+d.x*t,y=c.y+d.y*t,z=c.z+d.z*t;
    if(y<=(lakeAt(x,z)?.level??ground(x,z))||this.s.resolve(x,z,y,.122,.13,true))return t;
   }
   return 60;
 }
 isSheltered(){
  const p=this.p;
  const roof=this.s.shelter?.at(p.x,p.z);
  return !!(p.bus||p.indoors||roof&&roof>p.cameraY+.13);
 }
 libraryAt(x,z){return abs(x-903)<23.15&&abs(z-1420)<12.98}
 updatePrompt(){
   const p=this.p;
   if(p.photo||p.drone||this.lap){this.prompt=null;return}
   if(p.seat){this.prompt={type:'stand',label:'起身'};return}
   if(p.bus){this.prompt={type:'off',label:'下车'};return}
   const o=this.s.closest(p.x,p.z,p.y+1.55,this.v.shared.lookDir.value,o=>!p.biking||['water','story','station','bike','talk','map','lap','shuttle','ball','petals','lantern','door','sit'].includes(o.type));
   if(o){
    if(o.type==='door')o.label=this.s.door.requested?'关上书吧门':'推开书吧门';
    if(o.type==='lantern')o.label=this.v.shared.lantern.value>0?'熄灭许愿灯':'点亮许愿灯';
    if(o.type==='bike')o.label=p.biking?'停放小蓝':'骑上小蓝';
    if(o.type==='station')o.label='在'+o.name+'站上车';
   }
   this.prompt=o;
 }
 use(){
  const o=this.prompt,p=this.p,s=this.s,c=this.climate;
  if(p.photo||p.drone)return;
  if(p.bus){this.leaveBus();return}
  if(p.seat){this.stand();return}
  if(!o){
    if(p.biking)this.sound.effect('bell');
    else this.notice('靠近物件再互动','试试长椅、车站、亭子或球场');
    return;
  }
  switch(o.type) {
   case 'door':
     if(s.door.requested&&abs(p.z-s.door.z)<1.29){this.notice('请先离开门口');break}
     s.door.requested=!s.door.requested;this.sound.effect('door');break;
   case 'water':
     this.motion.stone(p,o);break;
   case 'story':case 'book':case 'talk':
     if(o.type==='book'){this.sound.effect('paper');this.profile.read[o.title]=true}
     this.emit('story',o);break;
   case 'sit':{
     p.biking=false;
     const returnTo={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,biking:false};
     p.seat={...o,returnTo};p.x=o.x;p.z=o.z;p.y=o.seatY;p.yaw=o.yaw;p.pitch=o.indoors?-.33:-.032;
     p.vx=p.vz=p.vy=p.speed=0;p.grounded=true;p.bob=p.roll=0;this.sound.effect('paper');break;
   }
   case 'bike':this.toggleBike();break;
   case 'lantern':{
     const u=this.v.shared;
     u.activeLamp.value.set(969,2.08,875);
     u.lantern.value=u.lantern.value>.01?0:1;
     if(u.lantern.value>0)this.sound.effect('chime');
     this.notice(u.lantern.value?'许愿灯亮了':'许愿灯熄灭了',u.lantern.value?'让风带走一个心愿。':'');break;
   }
   case 'petals':this.fx.burst=1;this.sound.effect('chime');break;
   case 'station':this.boardAt(stations.find(q=>q.name===o.name));break;
   case 'shuttle':this.board(o.shuttle);break;
   case 'map':this.emit('map');break;
   case 'lap':this.startLap(o.lap);break;
   case 'ball':this.kick(o.ball);break;
  }
  this.updatePrompt();
 }
 stand(){
  const p=this.p;if(!p.seat)return;
  const {x,z}=p.seat.returnTo;
  p.x=x;p.z=z;p.seat=null;p.y=this.s.floorAt(x,z).y;p.vx=p.vy=p.vz=0;
  p.cameraY=p.y+1.68;p.pitch=0;this.prompt=null;
 }
 boardAt(o){
   if(!o)return;
   // Prefer a bus already on this part of the route, even by a hairpin.
   const delta=b=>min(abs(o.at-b.at),busLine.length-abs(o.at-b.at));
   const bus=this.motion.buses.reduce((a,b)=>delta(a)<delta(b)?a:b);
   bus.jumpTo(o.at);this.board(bus);
 }
 ridePose(){
   const p=this.p,b=p.bus,seat=passengerViews[p.busSeat];
   const dz=seat.z*cos(b.slope)+seat.y*sin(b.slope);
   p.x=b.x+seat.x*cos(b.yaw)+dz*sin(b.yaw);
   p.z=b.z-seat.x*sin(b.yaw)+dz*cos(b.yaw);
   p.y=b.y;
   p.cameraY=b.y+seat.y*cos(b.slope)-seat.z*sin(b.slope)+sin(this.gameTime*14)*.00116*b.speed;
   p.yaw=angle(b.yaw+PI+p.busLook);p.speed=b.speed;
 }
 busSeat(index,quiet=false){
   const p=this.p,seat=passengerViews[index];
   p.busSeat=index;p.busLook=seat.look;p.pitch=seat.pitch;
   this.ridePose();
   if(!quiet)this.notice(seat.name,'C 换座 · E 随时下车');
 }
 board(bus){
   const p=this.p;
   p.biking=false;p.bus=bus;p.vx=p.vz=p.vy=0;p.speed=0;
   p.roll=p.bob=0;p.grounded=true;this.busSeat(0,true);
   this.sound.effect('arrive');
   this.notice('已乘上环校巴士','移动鼠标环视 · C 换座 · E 下车');
 }
 disembarkPoint(bus){
   // Never return an interior pose, a lake surface or a ledge above the road.
   for(const d of [2.24,2.74,3.47,4.17,5.04])for(const side of [1,-1]){
     for(const dz of [busEntry,0,-1.355,2.28,-2.223]){
       const x=bus.x+dz*sin(bus.yaw)-side*d*cos(bus.yaw);
       const z=bus.z+dz*cos(bus.yaw)+side*d*sin(bus.yaw);
       if(this.s.safe(x,z,0,.451)&&abs(this.s.floorAt(x,z).y-bus.y)<.941)return [x,z];
     }
   }
   return null;
 }
 leaveBus(){
   const p=this.p,bus=p.bus;
   if(!bus)return;
   const position=this.disembarkPoint(bus);
   if(!position){this.notice('这里没有合适的落脚点','请稍后再下车');return}
   p.x=position[0];p.z=position[1];p.y=this.s.floorAt(p.x,p.z).y;
   p.bus=null;p.vx=p.vz=p.vy=0;p.speed=0;p.pitch=0;p.grounded=true;p.oldYaw=p.yaw;
   p.cameraY=p.y+1.68;this.sound.effect('tap');this.prompt=null;
   bus.wait=max(.85,bus.wait);bus.speed=0;
 }
 kick(ball){
   const p=this.p;
   if(ball.moving)return;
   p.biking=false;
   const vel=15.87;
   ball.vx=-sin(p.yaw)*vel;ball.vz=-cos(p.yaw)*vel;
   ball.vy=clamp(5.28+p.pitch*2.16,3.59,7.78);
   ball.moving=true;ball.prompt.disabled=true;ball.cool=0;ball.shotTime=0;this.sound.effect('kick');
 }
 onMotion(name){
   if(name==='miss'){this.notice('差一点','球会回到原位，面向球门再试试');return}
   if(name==='goal'){this.profile.goals++;this.notice('进球了！','累计进球 '+this.profile.goals+' 个');this.save()}
   this.sound.effect(name);
 }
 startLap(data){
   const p=this.p;
   p.biking=false;
   const curve=data.path, n=10;
   let t=0,d=Infinity;
   for(let i=0;i<curve.length;i+=.3){
    const q=curve.at(i),score=sq(q.x-data.x)+sq(q.z-data.z);
    if(score<d){t=i;d=score}
   }
   const checkpoints=Array.from({length:n},(_,i)=>curve.at(t+(i+1)*curve.length/n));
   setView(p,data.x,data.z,checkpoints[0].x,checkpoints[0].z,(data.track.base||0)+1.68,this.s);
   this.lap={name:data.name,id:data.id,t:-3,n,i:0,checkpoints,last:3};this.target=null;
   this.notice('绕场一圈','穿过 10 个标记 · 按住 Shift 跑 · X 退出',3);this.sound.effect('tap');
 }
 runLap(dt) {
   const p=this.p,l=this.lap;
   if(!l)return;
   l.t+=dt;
   if(l.t<0&&Math.ceil(-l.t)<l.last){l.last=Math.ceil(-l.t);this.sound.effect('tap')}
   if(l.t>=0&&l.last>0){l.last=0;this.sound.effect('arrive')}
   const cp=l.checkpoints[l.i];
   if(l.t<=0||sq(cp.x-p.x)+sq(cp.z-p.z)>6.28**2)return;
   this.sound.ping(530+l.i*44,.071,0,.64);
   if(++l.i===l.n){
     const best=this.profile.bests[l.id]||Infinity;
     this.profile.bests[l.id]=min(best,l.t);this.save();
     this.sound.effect('goal');this.notice('完赛  '+timeLabel(l.t),(best>l.t?'新的个人纪录！':'最佳用时 '+timeLabel(best)),4.36);
     this.lap=null;
   }
 }


 move(dt){
  const p=this.p,keys=this.keys;
  const held=(...xs)=>xs.some(x=>keys.has(x));
  const shift=held('ShiftLeft','ShiftRight');
  let ax=(held('KeyD')?1:0)-(held('KeyA')?1:0)+this.moveStick.x;
  let az=(held('KeyW')?1:0)-(held('KeyS')?1:0)+this.moveStick.z;
  if(held('ArrowLeft','ArrowRight','ArrowUp','ArrowDown')){
   this.look(((held('ArrowRight')|0)-(held('ArrowLeft')|0))*677*dt,((held('ArrowDown')|0)-(held('ArrowUp')|0))*572*dt);
  }
  if(p.seat){
    if(ax||az)this.stand();
    else{p.cameraY=ease(p.cameraY,p.y+.825,7,dt);return}
  }
  if(p.bus){
    const bus=p.bus;
    this.ridePose();
    return;
  }
  const walking=!p.drone&&!p.biking;
  if(p.drone){
    const vel=dt*(shift?31:12.4);
    p.dx=clamp(p.dx+vel*(ax*cos(p.yaw)-az*sin(p.yaw)),0,1210);
    p.dz=clamp(p.dz+vel*(-ax*sin(p.yaw)-az*cos(p.yaw)),285,1640);
    p.dy+=vel*((held('Space')?1:0)-(held('ControlLeft','ControlRight','KeyQ')?1:0));
    let top=8;
    for(const o of this.s.solids.get(p.dx,p.dz)){
      if(o.h>top&&abs(o.x-p.dx)<(o.ex||o.r||.3)+.6&&abs(o.z-p.dz)<(o.ez||o.r||.3)+.6)top=o.h+.8;
    }
    top=max(top,(this.s.shelter?.at(p.dx,p.dz)||0)+1.16);
    p.dy=clamp(p.dy,top,234);return;
  }
  if(this.lap&&this.lap.t<0){p.vx=0;p.vz=0;p.speed=0;return}
  const zoom=p.photo?.42:1;
  const brake=p.biking&&held('Space');
  if(p.biking){
    p.yaw=angle(p.yaw-ax*dt*(1.26+.48*(1-clamp(p.speed/12))));
    ax=0;
    if(az<0)az*=.41;
    if(brake)az=0;
  }
  let speed=(p.biking?(shift?15.61:10.97):shift?7.84:3.98)*zoom;
  const strength=max(1,hypot(ax,az));ax/=strength;az/=strength;
  if(p.indoors)speed=min(speed,4.3);
  const sx=(ax*cos(p.yaw)-az*sin(p.yaw))*speed,sz=(-az*cos(p.yaw)-ax*sin(p.yaw))*speed;
  const response=p.biking?(brake?10:az===0?2.29:4.34):p.grounded?14:5.3;
  p.vx=ease(p.vx,sx,response,dt);p.vz=ease(p.vz,sz,response,dt);
  const prevX=p.x,prevZ=p.z;
  let blocked='';
  if(abs(p.vx)+abs(p.vz)>.003)blocked=this.s.move(p,p.vx*dt,p.vz*dt,playerRadius(p.biking),1.675);
  const step=hypot(p.x-prevX,p.z-prevZ);
  p.speed=ease(p.speed,step/max(.001,dt),12,dt);
  p.floor=this.s.floorAt(p.x,p.z,p.y);
  const floor=p.floor.y;
  if(blocked&&this.gameTime-this.lastBlock>5.22){
   this.lastBlock=this.gameTime;
   this.notice(blocked==='edge'?'已到校园边界':'前面是水面',blocked==='edge'?'按 M 查看地图，选择新的目的地':'沿岸走走，找一座桥');
  }
  if(p.grounded&&p.y-floor<.52){p.y=floor;p.vy=0}
  else{
   p.vy-=12.94*dt;p.y+=p.vy*dt;
   if(p.y<=floor){
    if(p.vy<-3.8&&!p.biking)this.sound.step(p.floor.kind,this.climate.weather,true);
    p.vy=0;p.y=floor;p.grounded=true;
   }else p.grounded=false;
  }
  p.indoors=this.libraryAt(p.x,p.z);
  p.shelter=this.isSheltered();
  if(p.indoors&&p.biking){p.biking=false;this.notice('进入书吧，已下车')}
  this.profile.walked+=step;
  const last=p.stride;
  p.stride+=step*(p.biking?1.49:shift?2.31:3.11);
  if(p.grounded&&walking&&Math.floor(last/PI)!==Math.floor(p.stride/PI)){
    this.sound.step(p.indoors?'wood':p.floor.kind,p.shelter?0:this.climate.weather,shift);
    this.hooks.foot?.(p);
  }
  p.bob=ease(p.bob,p.grounded?clamp(p.speed/4):0,9,dt);
  p.roll=ease(p.roll,p.biking?clamp(angle(p.yaw-(p.oldYaw??p.yaw))/max(dt,.00001),-2,2)*.029*p.bob:ax*-.009,7,dt);
  p.oldYaw=p.yaw;
  const height=p.biking?1.54:1.68;
  p.cameraY=ease(p.cameraY,p.y+height,p.grounded?18:34,dt);
  if(step>.32&&p.grounded)p.y=max(p.y,floor);
 }
 camera(dt){
   const p=this.p,s=this.settings,c=this.v;
   const motion=p.photo||p.bus||p.seat||p.drone?0:s.motion;
   const breath=sin(this.gameTime*1.91)*.008;
   const sway=sin(p.stride)*.016*p.bob*motion;
   const bob=motion*(breath+p.bob*sin(p.stride*2)*(p.biking?.006:.029));
   const base=s.fov;
   const fov=p.photo?clamp(base/this.photoZoom,12,91):p.drone?63:base+motion*(p.biking?min(p.speed*.686,7):max(p.speed-4,0)*1.17);
   p.camFOV=ease(p.camFOV,fov,10,dt);
   if(p.drone)c.setCamera(p.dx,p.dy,p.dz,p.yaw,p.pitch,0,p.camFOV);
   else c.setCamera(p.x+cos(p.yaw)*sway,p.cameraY+bob,p.z-sin(p.yaw)*sway,p.yaw,p.pitch-(p.bus?p.bus.slope*cos(p.busLook):0),p.roll*motion,p.camFOV);
 }
 discover() {
  const p=this.p;
  if(p.drone){
    this.location=district(p.dx,p.dz,nearSpot(p.dx,p.dz));
    return;
  }
  const spot=nearSpot(p.x,p.z);
  this.location=district(p.x,p.z,spot);
  if(this.target&&hypot(this.target.x-p.x,this.target.z-p.z)<6.8){
   this.notice('已到达 · '+this.target.name);this.target=null;
  }
  if(!spot||!spot.stamp||this.profile.stamps[spot.id]||p.bus)return;
  this.profile.stamps[spot.id]={hour:this.climate.hour,weekday:this.climate.weekday,weather:this.climate.weather};
  this.emit('stamp',spot);this.sound.effect('stamp');this.save();
 }
 goal() {
   if(this.lap)return this.lap.checkpoints[this.lap.i];
   return this.target;
 }
 step(dt) {
   this.gameTime+=dt;
   const c=this.climate;
   c.update(dt);
   if(c.rain>.74&&this.R.chance(dt*.022)){
     c.flash=.429;this.thunder=1.14+this.R(.02,1.96);
   }
   if(this.thunder>0&&(this.thunder-=dt)<=0)this.sound.effect('thunder');
   this.motion.update(dt,this.p);
   this.move(dt);this.runLap(dt);this.camera(dt);this.p.shelter=this.isSheltered();
   this.walkers.update(dt);this.motion.eye(this.p);
   this.fx.update(dt);this.flora.update();this.streetUpdate(this.v.camera.position.x,this.v.camera.position.z);
   this.discover();this.updatePrompt();this.sound.update(dt,this.p,this.v,this.s);
   if((this.saveClock+=dt)>8.3){this.saveClock=0;this.save()}
 }
}

