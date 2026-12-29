import * as T from 'three';
import {PI,DEG,sin,cos,heading,angle,hypot,clamp,abs,max,min} from './math.js';
import {clockText,weekdayText,dayTime,WEATHERS} from './sky.js';
import {timeLabel} from './game.js';
import {stamps} from './places.js';
import {icon,keyCap,weatherIcon,$,safe} from './icons.js';

const promptKeys=[
 ['M','地图'],['B','小蓝'],['J','手记'],['P','拍照'],['Esc','菜单']
];
const camKeys=[
 ['滚轮','变焦'],['[ ]','曝光'],['F','对焦'],['Enter','快门'],['P','退出']
];
const words=['北','东北','东','东南','南','西南','西','西北'];
const dirLabel=(yaw)=>words[((Math.round(-yaw/(PI*.25))%8)+8)%8];
const text=(id,str)=>{const el=$(id);if(el.textContent!==str)el.textContent=str};
function compass(theta){
 const c=$('compass').getContext('2d');
 const span=420,step=7.86;
 c.clearRect(0,0,840,84);c.fillStyle='#fffdf0';c.textAlign='center';c.textBaseline='middle';
 for(let i=-10;i<=10;i++){
   const deg=i*5+Math.round(theta/5)*5,x=span+(deg-theta)*step;
   c.globalAlpha=clamp((span-abs(span-x))/122);
   if(deg%45===0){
    c.font='bold 25px "Microsoft YaHei"';
    c.fillText(words[(deg/45+8)%8],x,21);
   }
   const high=deg%15===0;
   c.fillRect(Math.round(x)-1,high?40:43,high?3:2,high?14:8);
 }
 c.globalAlpha=1;c.fillStyle='#fff2c1';c.beginPath();c.moveTo(span,56);c.lineTo(span-7,67);c.lineTo(span+7,67);c.fill();
}
const proj=new T.Vector3();
function waypoint(g){
 const goal=g.goal(),el=$('waypoint');
 if(!goal){el.hidden=true;return}
 const cam=g.v.camera,pos=cam.position,dx=goal.x-pos.x,dz=goal.z-pos.z;
 const top=g.s.floorAt(goal.x,goal.z).y+(g.lap?1.4:3.1);
 const a=angle(heading(dx,dz)-g.p.yaw);
 proj.set(goal.x,top,goal.z).project(cam);
 let x=(proj.x+1)*50,y=(1-proj.y)*50;
 const behind=abs(a)>PI/2;
 if(behind){x=a>0?0:100;y=52}
 const distance=g.lap?hypot(dx,dz):g.route.remain||hypot(dx,dz);
 const label=(x<6?'◀　':'')+(g.lap?'第 '+(g.lap.i+1)+' 点':goal.name)+'　'+Math.round(distance)+' m'+(x>94?'　▶':'');
 text('pointLabel',label);
 el.style.left=clamp(x,10,90)+'%';el.style.top=clamp(y,30,80)+'%';el.hidden=false;
}

export class Hud {
 constructor(g,atlas){
  this.g=g;this.atlas=atlas;this.countdown=0;this.stampTime=0;this.tipTime=0;this.t=0;
  $('hud').innerHTML=`
  <div id="travelHUD"><div class="hudShade"></div>
   <div class="hudLeft"><div class="locationIcon">${icon('pin',20)}</div><div><div id="location"></div><div id="zone"></div></div></div>
   <canvas id="compass" width="840" height="84"></canvas>
   <div class="hudRight"><div class="hudTime" id="weatherStat"></div><div id="stampStat"></div></div>
   <div id="miniWrap"><canvas width="320" height="320" id="miniMap"></canvas><div id="miniNorth">N</div></div>
   <div id="reticle"></div>
   <div id="waypoint" hidden><span id="pointLabel"></span><i></i></div>
   <div id="activity" hidden></div>
   <div id="keys">${promptKeys.map(a=>keyCap(...a)).join('')}</div>
   <div id="interact" hidden><kbd>E</kbd><span id="actionText"></span></div>
   <div id="stamp" hidden></div>
   <div id="dragTip" hidden>按住鼠标拖动视角　·　单击窗口锁定鼠标</div>
  </div>
  <div id="photoHUD" hidden><div id="photoFrame"><div class="photoGrid"></div>
   <div id="photoMeta"><span id="photoPlace"></span><time id="photoTime" class="clock"></time><span id="photoSettings"></span></div><div id="photoZoom"></div></div>
   <div id="photoHelp">${camKeys.map(a=>keyCap(...a)).join('')}</div>
  </div>
  <div id="toast" role="status" hidden><b id="toastTitle"></b><p id="toastSub"></p></div>`;
 }
 notice({text:str,sub,time}){
  this.countdown=time;text('toastTitle',str);text('toastSub',sub);$('toastSub').hidden=!sub;$('toast').hidden=false;
  $('toast').animate([{opacity:0},{opacity:1}],{duration:218});
 }
 stamp(spot){
  const g=this.g,a=$('stamp'),done=g.stampCount===stamps.length;
  this.stampTime=done?6:4.3;
  a.innerHTML=icon('medal',32)+`<div><b>${done?'十二景已集齐':spot.title}</b><small>${done?'按 J 查看纪念手记':'收录足迹 · '+spot.name+'　'+g.stampCount+'/'+stamps.length}</small></div>`;
  a.hidden=false;
  a.animate([{opacity:0},{opacity:1}],{duration:247});
 }
 hideTip(){this.tipTime=0;$('dragTip').hidden=true}
 update(dt,force=false){
  const g=this.g,p=g.p,c=g.climate;
  this.countdown-=dt;this.stampTime-=dt;this.tipTime-=dt;
  if(this.countdown<=0)$('toast').hidden=true;
  if(this.stampTime<=0)$('stamp').hidden=true;
  $('hud').hidden=g.hidden;
  if(g.hidden)return;
  $('travelHUD').hidden=p.photo;$('photoHUD').hidden=!p.photo;
  if(!p.photo){
   $('reticle').classList.toggle('active',!!g.prompt);
   $('interact').hidden=!g.prompt;
   if(g.prompt)text('actionText',g.prompt.label);
   $('dragTip').hidden=this.tipTime<=0||!!document.pointerLockElement||!!g.prompt;
   waypoint(g);
  }
  this.t-=dt;if(!force&&this.t>0)return;this.t=1/28;
  const clock=clockText(c.hour),climate=weatherIcon(c.weather,c.hour);
  if(p.photo){
   const expo=Math.log2(g.v.post.exposure).toFixed(1);
   text('photoPlace',g.location);text('photoTime',dayTime(c));
   text('photoSettings',(p.drone?'航拍　':'')+(g.v.post.u.blurStrength.value?'定焦　':'')+(expo>0?'+':'')+expo+' EV');
   text('photoZoom',g.photoZoom.toFixed(1)+' ×');return;
  }
  const stat=climate+clock+c.weekday;
  if(this.stat!==stat){
    $('weatherStat').innerHTML=`<span class="weekday">${weekdayText(c.weekday)}</span><time class="clock">${clock}</time><span class="weather">${icon(climate,21)}${WEATHERS[c.weather]}</span>`;this.stat=stat;
  }
  if(this.count!==g.stampCount){
    this.count=g.stampCount;$('stampStat').innerHTML=icon('medal',22)+`${this.count}<small>/ ${stamps.length}</small>`;
  }
  $('miniWrap').hidden=!g.settings.mini;$('keys').hidden=!g.settings.showKeys;
  if(g.settings.mini)this.atlas.mini($('miniMap'));
  text('location',g.location);
  const x=p.drone?p.dx:p.x,z=p.drone?p.dz:p.z;
  const area=z>975?'南校区':x>666&&z>787?'月湖片区':'北校区';
  text('zone',area+'  ·  '+dirLabel(p.yaw));
  if(abs((this.compass??99)-p.yaw)>.00045){this.compass=p.yaw;compass(-p.yaw/DEG)}
  let activity='';
  if(g.lap) {
    const l=g.lap;activity=l.t<0?'准备　<b>'+Math.ceil(-l.t)+'</b>':`<b>${timeLabel(l.t)}</b>　${l.i} / ${l.n}　·　X 退出`;
  }else if(p.bus){
    const stop=p.bus.station||p.bus.next;
    activity='环校巴士　·　'+(p.bus.station?'已到站 ':'下一站 ')+(stop?stop.name:'沿途观光')+'　·　C 换座';
  }else if(p.drone)activity='航拍　'+Math.round(p.dy)+' m　·　空格 上升　Q 下降　G 返回';
  else if(p.biking)activity='小蓝　'+(p.speed*3.6).toFixed(0)+' km/h　·　空格 刹车　V 响铃';
  if(this.activity!==activity){
    this.activity=activity;$('activity').innerHTML=activity;$('activity').hidden=!activity;
    $('keys').firstElementChild.nextElementSibling.querySelector('kbd').nextSibling.nodeValue=p.biking?'下车':'小蓝';
  }
 }
}

