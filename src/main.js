import {eastGate} from './east.js';
import {plumGarden,registerBlossoms} from './plum.js';
import {Flora} from './flora.js';
import {waterside} from './waterside.js';
import {academic} from './buildings.js';
import {south} from './south.js';
import {sports} from './sports.js';
import {districts} from './districts.js';
import {street,registerStreetMeshes} from './street.js';
import {Walkers} from './life.js';
import {Motion} from './motion.js';
import {WeatherFX} from './weather.js';
import {Game,loadSave,initialQuality} from './game.js';
import {Router} from './nav.js';
import {Interface} from './ui.js';
import {$} from './icons.js';
import {Sound} from './sound.js';
import {places,locate,titleShots} from './places.js';
import {View} from './view.js';
import {textureSet} from './texture.js';
import {Space} from './space.js';
import {terrainBatches} from './terrain.js';
import {runJob} from './job.js';
import {heading,PI,atan2,hypot,sin,cos,clamp,min,max} from './math.js';


function progress(p,info){
 $('status').textContent=info+' · '+Math.round(p*100)+'%';
 $('fill').style.transform='scaleX('+p+')';
}
const paint=()=>new Promise(resolve=>{
 if(document.hidden)setTimeout(resolve,0);
 else requestAnimationFrame(()=>setTimeout(resolve,0));
});
function failed(e){
 console.error(e.stack||e);
 $('loader').hidden=false;$('loader').style.opacity=1;$('loader').style.pointerEvents='auto';
 $('status').className='failure';
 $('status').textContent=e.message||e;
}
async function main() {
 const save=loadSave();
 const quality=initialQuality(save.settings?.quality,navigator);
 save.settings={...save.settings,quality};
 const gui=$('game');
 const terrain=runJob(globalThis.TERRAIN_JOB);
 progress(.12,'准备光影与材质');await paint();
 if(!gui.getContext('webgl2',{powerPreference:'high-performance',alpha:false,antialias:false,stencil:false})){
  throw new Error('需要 WebGL 2 才能打开三维校园。请在新版 Edge 或 Chrome 中启用图形加速后重试。');
 }
 gui.addEventListener('webglcontextlost',e=>{
   e.preventDefault();
   failed(new Error('显卡连接中断。等待图形设备恢复中…'));
 });
 gui.addEventListener('webglcontextrestored',()=>location.reload());
 const assets=textureSet(quality);
 const v=new View(gui,assets,quality),b=v.geo,s=new Space();
 v.precompile();
 function build(label,fn){const t=performance.now();fn();if(__DEV__)console.log(label,(performance.now()-t).toFixed(0))}
 let flora,walkers,motion,fx,streetUpdate;
 async function layout(){
   progress(.23,'绘制道路与湖泊');await paint();
   build('east',()=>eastGate(b,s,assets.atlas));
   progress(.39,'铺开东门草坪');await paint();
   build('lake',()=>waterside(b,s,assets.atlas));
   progress(.48,'搭建楼群与图书馆');await paint();
   build('academic',()=>academic(b,s,assets.atlas));
   build('south',()=>south(b,s,assets.atlas));
   progress(.61,'铺设田径场跑道');await paint();
   build('sports',()=>sports(b,s,assets.atlas));
   build('districts',()=>districts(b,s,assets.atlas));
   progress(.68,'铺设环校巴士线路');await paint();
   build('plum',()=>plumGarden(b,s,assets.atlas));
   build('street',()=>street(b,s,assets.atlas));
   const streetMeshes=registerStreetMeshes(v,s),blossoms=registerBlossoms(v,s);
   streetUpdate=(x,z)=>{streetMeshes(x,z);blossoms(x,z)};
   walkers=new Walkers(v,s);
   motion=new Motion(v,s);
   fx=new WeatherFX(v,s);
   progress(.75,'种下香樟与樱花');await paint();
   build('flora',()=>flora=new Flora(v,s));
   const batches=await terrain||terrainBatches();
   build('gpu',()=>v.build(s,batches));
 }
 await Promise.all([assets.ready,layout()]);

 progress(.86,'整理漫游手记');await paint();
 const sound=new Sound(),world={v,s,flora,streetUpdate,walkers,motion,fx,sound};
 const game=new Game(world,save,(type,msg)=>ui?.event(type,msg));game.route=new Router(s);
 const ui=new Interface(game);ui.home();
 function lookAt(x,y,z,u,h,w,fov) {
   v.setCamera(x,y,z,heading(u-x,w-z),atan2(h-y,hypot(u-x,w-z)),0,fov);
 }
 function panorama(dt) {
   const scene=titleShots[ui.shot],t=ui.shotTime+=dt,span=sin(t*.139);
   let [x,y,z,u,h,w]=scene.p,fov=scene.fov;
   if(scene.east){
    // Keep all five letters in view. Portrait puts them above the menu.
    const aspect=v.camera.aspect;
    if(innerWidth/innerHeight<=1.12){
     const half=Math.min(1.32,.407/aspect);
     x=1105;z=w=836;h=3.4-16*half;
     fov=Math.atan(half)*360/PI;
    }else fov=Math.atan(Math.tan(fov*PI/360)*16/9/aspect)*360/PI;
   }
   const drift=.33*span;
   lookAt(x+drift,y+sin(t*.271)*.062,z+drift*.54,u+span*.295,h+sin(t*.317)*.089,w+span*.41,fov+cos(.17*t)*.34);
   v.climate.update(dt);
   motion.update(dt,null);motion.eye(null);walkers.update(dt,scene.east);fx.update(dt);
   streetUpdate(x,z);flora.update(v.dirty);
 }
 const debug=__DEV__?{...world,b,game,places,locate,ui,freeze:false,
   draw(x,y,z,u,h,w,hh=8.55,weather=0,fov=65){
    this.freeze=true;$('home').hidden=$('hud').hidden=$('overlays').hidden=$('loader').hidden=true;
    v.climate.setTime(hh);v.climate.setWeather(weather,true);
    lookAt(x,y,z,u,h,w,fov);
    v.dirty=true;fx.update(.02);motion.update(0);walkers.update(.12);streetUpdate(x,z);flora.update(true);v.draw(.01);
    return {calls:v.renderer.info.render.calls,tris:v.renderer.info.render.triangles,built:v.store.tris};
   },
 }:{freeze:false};
 if(__DEV__)window.test=debug;
 progress(.92,'点亮校园路灯');await paint();
 panorama(.016);v.draw(.016);progress(1,'东门见');
 await paint();
 let prev=performance.now(),total=0,samples=0,warmup=2.5;
 function adapt(frameTime){
   if(!ui.playing||!game.settings.adaptive||game.p.photo||ui.busy||ui.renderOnce){
     total=samples=0;warmup=.94;return;
   }
   if((warmup-=frameTime)>0||frameTime>.65)return;
   total+=min(frameTime,.217);samples++;
   if(total<1.9)return;
   const ms=total*1000/samples;
   total=samples=0;
   const scale=clamp(v.scale+(ms>38?-.14:ms>27.75?-.086:ms<18.95?.062:0),.555,1);
   if(Math.abs(v.scale-scale)>.02){v.scale=scale;v.resize();warmup=1.21}
 }
 function frame(now){
  try{
   // A completed texture change needs a frame even in a paused menu.
   const redraw=ui.renderOnce||v.dirty;
   if(debug.freeze||document.hidden||ui.modal&&!redraw){
     prev=now;requestAnimationFrame(frame);return;
   }
   const elapsed=(now-prev)/1000;
   if(elapsed<(ui.mode==='home'?.031:1/158)&&!redraw){requestAnimationFrame(frame);return}
   const dt=clamp(elapsed,.001,.095);prev=now;
   adapt(elapsed);
   if(ui.mode==='home')panorama(ui.modal?0:dt);
   else if(!ui.modal){
     game.step(dt);game.route.update(game.p,game.target,dt);ui.hud.update(dt,ui.renderOnce);
   }else{
     game.camera(0);flora.update(true);fx.update(0);
   }
   ui.renderOnce=false;
   v.draw(dt);
   requestAnimationFrame(frame);
  }catch(e){failed(e)}
 }
 requestAnimationFrame(frame);
 ui.showReleaseIfNew();
 $('loader').style.pointerEvents='none';$('loader').style.opacity='0';
 setTimeout(()=>$('loader').hidden=$('loader').style.opacity==='0',755);
 window.ok=true;
}
main().catch(failed);

