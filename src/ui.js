import * as panels from './panels.js';
import {AtlasMap} from './cartography.js';
import {Hud} from './hud.js';
import {Album} from './album.js';
import {hasSeenRelease,markReleaseSeen} from './releases.js';
import {icon,btn,keyCap,weatherIcon,$,safe} from './icons.js';
import {destinations,byID,nearSpot,titleShots} from './places.js';
import {TIMES} from './sky.js';
import {clamp,hypot,min,max,abs} from './math.js';

const shortcuts={KeyM:'map',KeyJ:'journal',Tab:'settings',F1:'help'};
const movement=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','ControlLeft','ControlRight','KeyQ'];
const plays=['KeyE','KeyC','KeyT','KeyR','KeyB','KeyV','KeyX','KeyL','KeyH','KeyP','KeyG','KeyF','Enter','NumpadEnter','BracketLeft','BracketRight',...movement];
const cv=()=>document.getElementById('game');
const roll=(i,l)=>(i%l+l)%l;
function activate(group,key) {
 for(const b of group.querySelectorAll('button'))b.classList.toggle('active',b.dataset.act===key);
}
function refreshRange(input) {
 input.style.setProperty('--level',panels.rangeLevel(input.value,input.min,input.max));
 $('value-'+input.dataset.key).textContent=panels.rangeText(input.dataset.key,+input.value);
}
export class Interface{
 constructor(game){
   this.g=game;this.atlas=new AtlasMap(game.s,game);
   this.hud=new Hud(game,this.atlas);this.album=new Album();
   this.shot=0;this.shotTime=0;this.tab=0;this.stack=[];
   this.renderOnce=true;this.mode='boot';this.modal='';this.filter='全部';
   this.drag=null;this.photoIndex=0;this.relockAfter=0;this.sinceEsc=-2000;
   this.bind();
 }
 get playing(){return this.mode==='play'&&!this.modal}
 fade(color='#172f47',duration=380){
   const c=$('curtain');
   c.getAnimations().forEach(a=>a.cancel());
   c.style.background=color;
   c.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-out'});
 }
 home(){
   const g=this.g;
   if(g.started){
     g.save();g.resumePoint=g.saveData.pos||null;
     if(g.p.photo)g.togglePhoto();
     g.p.bus=g.p.seat=g.lap=g.target=null;g.p.biking=g.p.drone=false;
     g.p.speed=g.p.vx=g.p.vz=g.p.vy=g.p.roll=0;g.p.grounded=true;
     g.flashlight=g.hidden=g.started=false;g.v.shared.torch.value=0;g.motion.eye(null);
   }
   this.clearOverlay();this.mode='home';
   if(document.pointerLockElement)document.exitPointerLock();
   $('home').innerHTML=panels.home(g,this.shot);
   $('home').hidden=false;$('hud').hidden=true;
   this.setShot(0,true);this.renderOnce=true;
   g.sound.set(false);
 }
 showReleaseIfNew(){
   if(this.mode!=='home'||this.modal||hasSeenRelease())return;
   this.open('updates',true);
   markReleaseSeen();
 }
 setShot(change,initial=false){
   this.shot=roll(this.shot+change,titleShots.length);
   const q=titleShots[this.shot],g=this.g;
   $('shotName').textContent=q.name;$('shotNo').textContent=panels.two(this.shot+1);
   this.shotTime=0;g.climate.autoTime=false;g.climate.autoWeather=false;
   g.climate.setWeather(q.weather,true);g.climate.setTime(q.time);g.climate.flash=0;
   g.v.dirty=true;this.renderOnce=true;
   if(!initial)this.fade();
 }
 start(loc){
   const g=this.g;
   this.tab=0;g.hidden=false;this.hud.countdown=this.hud.stampTime=0;
   this.clearOverlay();this.mode='play';$('home').hidden=true;
   g.start(!loc,loc);
   this.resume();this.fade('#192f47',560);
   if(!loc&&!g.resumePoint)g.notice('欢迎来到科大','WASD 移动 · 鼠标环顾 · 靠近物件按 E',5.34);
 }
 clearOverlay(){
   this.modal='';this.stack=[];this.drag=null;this.g.clearKeys();
   $('overlays').innerHTML='';$('overlays').hidden=true;
   $('home').inert=false;
 }
 unlock(){
   if(document.pointerLockElement)document.exitPointerLock();
 }
 lock(){
   if(!this.playing||document.pointerLockElement||this.touch)return;
   const fallback=()=>{if(this.playing&&!document.pointerLockElement)this.hud.tipTime=4.1};
   if(!cv().requestPointerLock||performance.now()<this.relockAfter){fallback();return}
   try{cv().requestPointerLock()?.catch(fallback)}catch{fallback()}
 }
 resume(){
   if(this.mode==='home'){this.start();return}
   this.clearOverlay();this.renderOnce=true;
   this.g.sound.start();this.g.sound.set(this.g.settings.sound,this.g.settings.volume);
   cv().focus({preventScroll:true});
   this.lock();this.g.v.dirty=true;this.hud.update(0,true);
 }
 back(){
   if(this.stack.length){
     const prev=this.stack.pop();this.open(prev,null,true);return;
   }
   if(this.mode==='play')this.resume();
   else{this.clearOverlay();this.renderOnce=true;this.refreshHome()}
 }
 refreshHome(){
  const g=this.g;
  if(this.mode==='home'){
    const el=$('home').querySelector('.homeTools');
    if(el)el.innerHTML=panels.homeTools(g);
  }
 }
 open(name,arg=null,replace=false){
   if(!name||this.mode==='boot')return;
   const g=this.g,el=$('overlays');
   if(!this.modal){if(g.started)g.save();g.sound.set(false);this.stack=[]}
   if(this.modal&&name!==this.modal&&!replace)this.stack.push(this.modal);
   this.modal=name;this.unlock();this.drag=null;g.clearKeys();
   $('home').inert=true;$('hud').hidden=true;
   this.deleting=false;
   let html='';
   switch(name){
    case 'updates':html=panels.updates(arg===true);break;
    case 'pause':html=panels.pause(g);break;
    case 'settings':html=panels.settings(g);break;
    case 'help':html=panels.help();break;
    case 'story':html=panels.story(g,this.story=arg||this.story);break;
    case 'map':{
      const {x,z}=g.p;
      this.filter='全部';
      this.atlas.selection=arg||g.target||nearSpot(x,z,destinations)||(this.atlas.selection?.teleport?this.atlas.selection:destinations[0]);
      html=panels.mapPanel(g,this.filter);break;
    }
    case 'journal':
      if(arg!==null)this.tab=arg;
      html=panels.journal(g,this.tab,this.album);break;
    case 'lightbox':{
      const list=this.album.photos;
      if(!list.length){this.back();return}
      this.photoIndex=roll(arg??this.photoIndex,list.length);
      const item=this.photo=list[this.photoIndex];
      html=panels.lightbox(item,this.photoIndex,list.length);
      if(this.tab===1){
        this.album.read(item.id).then(data=>{
         if($('bigPic')&&item===this.photo)$('bigPic').src=data;
        }).catch(()=>{if($('photoOp')&&item===this.photo)$('photoOp').textContent='照片读取失败'});
      }
      break;
    }
   }
   el.hidden=false;el.dataset.mode=name;el.innerHTML=html;el.tabIndex=-1;el.focus({preventScroll:true});
   if(name==='map'){
    this.atlas.dragging=null;this.atlas.hover=null;
    this.atlas.attach($('atlas'),q=>this.select(q,true));this.select(this.atlas.selection,true);
   }else if(name==='journal'){
     if(this.tab===1&&!this.album.photos.length){
       this.album.ready.then(()=>{if(this.modal==='journal'&&this.tab===1&&this.album.photos.length)this.open('journal')});
     }
     if(replace&&arg===null&&this.scrollJournal)$('journal').scrollTop=this.scrollJournal;
   }
 }
 select(loc,scroll=false,focus=false){
  this.atlas.selection=loc;
  if(focus&&this.atlas.zoom>1.17)this.atlas.focus(loc.x,loc.z);
  else this.atlas.draw();
  for(const b of $('placeList').children){
    b.classList.toggle('active',b.dataset.id===loc.id);
    if(b.dataset.id===loc.id&&scroll)b.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  $('pointDetails').innerHTML=panels.pointDetails(this.g,loc);
 }
 event(type,value){
  if(type==='toast')this.hud.notice(value);
  else if(type==='stamp')this.hud.stamp(value);
  else if(type==='fade')this.fade();
  else if(type==='story'||type==='map')this.open(type,value);
  else if(type==='photo'||type==='hidden')this.hud.update(0,true);
  else if(type==='capture')this.capture();
  else if(type==='play')this.renderOnce=true;
 }
 async capture(){
   if(this.busy||!this.playing)return;
   this.busy=true;
   const g=this.g;
   try{
     g.sound.effect('shutter');this.fade('#fffce7',229);
     const saved=await this.album.capture(g);
     this.tab=1;g.notice(saved?'已存入我的相册':'照片仅在本次漫游中可用','按 J 查看与另存',2.21);
   }catch(err){
     if(__DEV__)console.warn(err);
     g.notice('拍摄失败','尝试在设置里降低画质');
   }finally{this.busy=false}
 }
 async fullscreen(){
   try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
   }catch{
    const b=document.querySelector('[data-act=full]');
    if(b){b.setAttribute('title','当前浏览器不支持全屏，可按 F11');b.innerHTML='F11'}
   }
 }
 setClimate(key,n){
   const g=this.g,isTime=key!=='weather';
   if(g.started){
     if(isTime)g.setTime(n,true);else g.changeWeather(n,true,true);
   }else{
     g.saveData[isTime?'hour':'weather']=n;
   }
   if(isTime){
     const slider=document.querySelector('[data-key="hour"]');
     slider.value=n;
     refreshRange(slider);
   }
   g.save();this.renderOnce=true;
 }
 async action(code){
  const [act,k]=code.split(':'),g=this.g,atlas=this.atlas,p=g.p;
  switch(act){
   case 'start':this.start();break;
   case 'resume':this.resume();break;
   case 'back':this.back();break;
   case 'home':this.home();this.fade();break;
   case 'updates':case 'help':case 'map':case 'journal':case 'settings':case 'pause':this.open(act);break;
   case 'photos':this.open('journal',1);break;
   case 'show':this.open('map',byID(k));break;
   case 'sound':
    g.setOption('sound',!g.settings.sound);
    if(g.settings.sound){g.sound.start();g.sound.effect('chime')}
    this.refreshHome();break;
   case 'full':await this.fullscreen();break;
   case 'prevShot':case 'nextShot':this.setShot(act==='nextShot'?1:-1);break;
   case 'plus':case 'minus':atlas.magnify(act==='plus'?1.38:1/1.38);break;
   case 'center':atlas.focus(p.x,p.z);break;
   case 'overview':atlas.attach($('atlas'),q=>this.select(q,true));break;
   case 'pin':{
     const loc=byID(k);
     if(loc?.teleport)this.select(loc,false,true);
     break;
   }
   case 'filter':{
     this.filter=k;activate(document.querySelector('.mapTabs'),code);
     $('placeList').innerHTML=panels.listFor(g,k);$('placeList').scrollTop=0;
     const matches=q=>k==='全部'||q.area===k;
     const loc=atlas.selection.teleport&&matches(atlas.selection)?atlas.selection:destinations.find(matches);
     this.select(loc,false,true);break;
   }
   case 'travel':
     if(!atlas.selection.teleport)break;
     if(!g.started)this.start(atlas.selection);
     else{
       g.hidden=false;g.travel(atlas.selection);
       g.camera(.01);this.resume();g.notice(atlas.selection.name,atlas.selection.hint,4.38);
     }break;
   case 'route':{
     const playing=g.started;
     if(!playing)this.start();
     g.hidden=false;g.target=g.target===atlas.selection?null:atlas.selection;g.route.update(p,g.target,.1);
     g.notice(g.target?'前往 · '+g.target.name:'已取消引导',g.target?'跟随小地图中的橙色路线':'');
     if(playing)this.resume();
     break;
   }
   case 'toggle':{
     const v=!g.settings[k];g.setOption(k,v);
     document.querySelector('[data-act="'+code+'"]').setAttribute('aria-checked',String(v));
     if(!g.started){g.climate.autoTime=false;g.climate.autoWeather=false}
     if(k==='sound'&&v){g.sound.start();g.sound.effect('tap')}
     this.renderOnce=true;break;
   }
   case 'quality':case 'weather':case 'time':
     if(act==='quality')g.setOption('quality',+k);
     else this.setClimate(act,act==='time'?TIMES[+k]:+k);
     activate(document.querySelector('.segments.'+act),code);this.renderOnce=true;break;
   case 'tab':this.open('journal',+k);break;
   case 'view':this.scrollJournal=$('journal').scrollTop;this.open('lightbox',+k);break;
   case 'prevPhoto':case 'nextPhoto':this.open('lightbox',this.photoIndex+(act==='prevPhoto'?-1:1));break;
   case 'download':{
     const photo=this.photo;
     try{
       const link=document.createElement('a');
       link.href=await this.album.read(photo.id);
       link.download='云游湖科大-'+photo.title+'-'+photo.id+'.jpg';link.click();
     }catch{if($('photoOp'))$('photoOp').textContent='照片读取失败'}
     break;
   }
   case 'delete':
     if(!this.deleting){
       this.deleting=true;const b=$('photoOp').querySelector('[data-act=delete]');
       b.textContent='确认删除这张照片';b.classList.add('confirm');return;
     }
     try{
       const id=this.photo.id;
       await this.album.remove(id);
       if(this.modal==='lightbox'&&id===this.photo.id)this.back();
     }catch{if($('photoOp'))$('photoOp').textContent='未能删除照片'}
     break;
  }
 }

 bind(){
  const g=this.g,canvas=cv();
  // Reading the modifier on movement events also recovers Shift when an
  // IME handled its original key event. Keep both physical keys independent.
  const syncShift=e=>{
    if(!e.shiftKey){
      g.keys.delete('ShiftLeft');g.keys.delete('ShiftRight');
    }else if(!g.keys.has('ShiftLeft')&&!g.keys.has('ShiftRight')){
      g.keys.add(e.code==='ShiftRight'?'ShiftRight':'ShiftLeft');
    }
  };
  const keydown=e=>{
   if(this.mode==='boot'||e.altKey||e.metaKey)return;
   const key=e.code;
   if(e.ctrlKey&&!['ControlLeft','ControlRight',...movement].includes(key))return;
   const cancel=()=>e.preventDefault();
   if(this.modal){
     if(key==='Escape'||key==='Backspace'){
       cancel();if(!e.repeat&&performance.now()-this.sinceEsc>158)this.back();return;
     }
     if(e.target.matches('button,input,summary,a')&&(key==='Enter'||key==='Space'||key.startsWith('Arrow')))return;
     if(e.repeat)return;
     if(key==='Tab'&&(this.modal!=='settings'||e.shiftKey||e.target.matches('button,input'))){
       const focusables=[...$('overlays').querySelectorAll('button:not(:disabled),input,summary,a[href]')].filter(el=>el.getClientRects().length);
       const next=roll(focusables.indexOf(document.activeElement)+(e.shiftKey?-1:1),focusables.length);
       focusables[next]?.focus();cancel();return;
     }
     if(this.modal==='lightbox'&&(key==='ArrowLeft'||key==='ArrowRight')){
       cancel();this.action(key==='ArrowLeft'?'prevPhoto':'nextPhoto');return;
     }
     if((key==='Enter'||key==='NumpadEnter')&&this.modal==='updates'){cancel();this.back();return}
     if((key==='KeyE'||key==='Enter')&&this.modal==='story'){cancel();this.resume();return}
     if(key==='Enter'&&this.modal==='pause'){cancel();this.resume();return}
     if(shortcuts[key]){
       cancel();if(this.modal===shortcuts[key])this.back();
       else if(this.modal==='pause')this.open(shortcuts[key]);
     }
     return;
   }
   if(this.mode==='home'){
     if(key==='ArrowRight'||key==='ArrowLeft'){cancel();if(!e.repeat)this.setShot(key==='ArrowRight'?1:-1);return}
     if(key==='Enter'&&!e.target.closest('button')){cancel();if(!e.repeat)this.start();return}
     if(shortcuts[key]&&key!=='Tab'){cancel();if(!e.repeat)this.open(shortcuts[key])}
     return;
   }
   if(key==='Escape'){
     cancel();if(e.repeat)return;
     this.sinceEsc=performance.now();this.relockAfter=this.sinceEsc+1210;
     if(g.p.photo){g.togglePhoto();this.ignoreUnlockUntil=this.sinceEsc+195}
     else this.open('pause');return;
   }
   if(shortcuts[key]){cancel();if(!e.repeat)this.open(shortcuts[key]);return}
   if(plays.includes(key)){
    cancel();
    const pressed=!e.repeat&&!g.keys.has(key);
    // A menu or lost focus clears held keys. A repeat restores movement
    // without repeating discrete actions like jumping or mounting a bike.
    if(pressed||movement.includes(key))g.keys.add(key);
    if(key!=='ShiftLeft'&&key!=='ShiftRight')syncShift(e);
    if(pressed)g.trigger(key);
   }
  };
  document.addEventListener('keydown',keydown);
  document.addEventListener('keyup',e=>{
    g.keys.delete(e.code);
    if(this.playing)syncShift(e);
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-act]');
    if(b&&!b.disabled){this.action(b.dataset.act);return}
    if(e.target===$('overlays')&&this.modal)this.back();
  });
  document.addEventListener('input',e=>{
    const k=e.target.dataset.key;if(!k)return;
    const n=Number(e.target.value);
    if(k==='hour'){
     this.setClimate(k,n);activate(document.querySelector('.segments.time'),'');
    }else{g.setOption(k,n);refreshRange(e.target)}
    this.renderOnce=true;
  });
  document.addEventListener('fullscreenchange',()=>{
    this.refreshHome();
    if(this.modal==='settings')this.open('settings');
    this.renderOnce=true;
  });
  document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement){
      if(!this.playing){this.unlock();return}
      this.drag=null;this.hud.hideTip();
    }else if(this.playing){
      this.relockAfter=performance.now()+1200;this.sinceEsc=performance.now();
      if(performance.now()<(this.ignoreUnlockUntil||0))return;
      if(g.p.photo){g.togglePhoto();this.hud.tipTime=3.4}
      else this.open('pause');
    }
  });
  document.addEventListener('pointerlockerror',()=>{if(this.playing)this.hud.tipTime=3.74});
  document.addEventListener('mousemove',e=>{
   if(!this.playing||document.pointerLockElement!==canvas)return;
   if(abs(e.movementX)<1024&&abs(e.movementY)<1024)g.look(e.movementX,e.movementY);
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!this.playing||e.button!==0)return;
    if(document.pointerLockElement){if(g.p.photo)this.capture();return}
    this.drag={x:e.clientX,y:e.clientY,moved:0,id:e.pointerId,touch:e.pointerType==='touch'};
    canvas.setPointerCapture(e.pointerId);
    if(e.pointerType==='touch')this.enableTouch();
  });
  canvas.addEventListener('pointermove',e=>{
   const d=this.drag;if(!this.playing||!d||d.id!==e.pointerId||document.pointerLockElement)return;
   let dx=e.clientX-d.x,dy=e.clientY-d.y;
   d.x=e.clientX;d.y=e.clientY;d.moved+=hypot(dx,dy);
   const k=d.touch?2.25:1.28;
   g.look(dx*k,dy*k);this.hud.hideTip();
  });
  canvas.addEventListener('pointerup',e=>{
    const d=this.drag;if(!d||d.id!==e.pointerId)return;
    this.drag=null;
    if(d.moved<4&&this.playing){
      if(g.p.photo)this.capture();
      else if(!d.touch)this.lock();
    }
  });
  canvas.addEventListener('pointercancel',()=>{this.drag=null});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{if(this.playing){e.preventDefault();g.zoom(e.deltaY*(e.deltaMode?30:1))}},{passive:false});
  const suspend=()=>{
    g.clearKeys();this.drag=null;
    if(this.playing)this.open('pause');
    g.sound.set(false);
    if(document.hidden)g.sound.ctx?.suspend().catch(()=>{});
  };
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else this.renderOnce=true});
  window.addEventListener('pagehide',()=>g.save());
  window.addEventListener('resize',()=>{
    g.v.resize();this.renderOnce=true;this.atlas.draw();
  });
  if(matchMedia('(pointer:coarse)').matches)this.enableTouch();
 }
 enableTouch(){
   if(this.touch)return;
   this.touch=true;document.body.classList.add('touch');
   const pad=document.createElement('div');
   pad.id='touch';
   pad.innerHTML=`<div id="stick"><i></i></div><div class="touchTools">
   ${btn('map','map','地图')+btn('journal','journal','手记')+btn('settings','settings','设置')+btn('pause','pause','暂停')}</div>
   <div class="touchMove"><button class="circle" data-tap="KeyB">${icon('bike')}</button><button class="circle" data-tap="KeyG">${icon('drone')}</button><button class="circle" data-tap="KeyP">${icon('camera')}</button>
   <button class="circle" data-tap="KeyQ">↓</button><button class="circle" data-tap="Space">↑</button>
   <button class="circle" data-tap="Enter">互动</button></div>`;
   $('hud').appendChild(pad);
   const stick=$('stick'),g=this.g;
   let pointer=null;
   const update=e=>{
     if(pointer!==e.pointerId)return;
     const b=stick.getBoundingClientRect();
     const x=e.clientX-b.left-b.width/2,z=b.top+b.height/2-e.clientY;
     const d=max(b.width*.396,hypot(x,z));
     g.moveStick.x=x/d;g.moveStick.z=z/d;
     stick.firstElementChild.style.transform=`translate(${x/d*89}%,${-z/d*89}%)`;
   };
   stick.onpointerdown=e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);update(e)};
   stick.onpointermove=update;
   stick.onlostpointercapture=()=>{pointer=null;g.moveStick.x=0;g.moveStick.z=0;stick.firstElementChild.style.transform=''};
   for(const b of pad.querySelectorAll('button[data-tap]')){
    const code=b.dataset.tap;
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);g.keys.add(code);g.trigger(code)};
    b.onlostpointercapture=()=>g.keys.delete(code);
   }
 }
}

