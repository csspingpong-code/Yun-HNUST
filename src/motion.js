import * as T from 'three';
import {M,makeGeometry,UP} from './geo.js';
import {PI,TAU,abs,max,min,clamp,cos,sin,hypot,atan2,rng,tint,sq,lerp,ease,angle} from './math.js';
import {roads,ground,lakeAt,waterY} from './plan.js';
import {doorPanel} from './south.js';
import {rideBars,speedReadout} from './xiaolan.js';
import {Shuttle,coachAssets} from './shuttle.js';
import {label,iron,brass} from './craft.js';

function model(v,fn,casts=true){
 const m=new T.Mesh(makeGeometry(fn),v.mat);
 v.scene.add(m);if(casts)m.layers.enable(1);
 return m;
}
function ballShape(b) {
 b.ball(0,0,0,.218,.218,.218,0xf3eddd,M.TARTAN,20,12,.65);
 const poly=(x,y,z,normal)=>{
   const a=new T.Vector3(...normal).normalize(),u=new T.Vector3(0,1,0);
   if(abs(a.y)>.9)u.set(0,0,1);
   u.cross(a).normalize();const v=a.clone().cross(u);
   const c=a.clone().multiplyScalar(.221).toArray();
   const pt=j=>a.clone().multiplyScalar(.211).addScaledVector(u,cos(j*TAU/5)*.073).addScaledVector(v,sin(j*TAU/5)*.073).toArray();
   for(let i=0;i<5;i++)b.tri(c,pt(i),pt(i+1),0x283338,M.TARTAN,undefined,a.toArray());
 };
 for(let i=0;i<12;i++){
   const y=1-i*2/11,h=Math.sqrt(max(0,1-y*y)),a=i*2.399967;
   poly(0,0,0,[h*sin(a),y,h*cos(a)]);
 }
}
export function resetBall(o) {
 o.x=o.homeX;o.z=o.homeZ;o.y=(o.track.base||0)+.345;o.vx=o.vy=o.vz=o.speed=0;o.moving=false;o.shotTime=0;
 Object.assign(o.prompt,{x:o.x,z:o.z,y:o.y,disabled:false});
}
export function ballPhysics(o,dt,events){
 if(!o.moving)return;
 if(o.cool>0){o.cool-=dt;if(o.cool<=0)resetBall(o);return}
 const steps=Math.ceil(dt/.01),base=o.track.base||0;
 for(let i=0;i<steps;i++){
  const t=dt/steps;
  const before=o.z;
  o.vy-=9.81*t;
  o.x+=o.vx*t;o.y+=o.vy*t;o.z+=o.vz*t;
  const speed=hypot(o.vx,o.vz);
  o.spin+=speed*t/.218;
  let friction=.19;
  if(o.y<base+.345) {
   o.y=base+.345;
   if(abs(o.vy)>1.14){o.vy=abs(o.vy)*.48;events('bounce',o)}else o.vy=0;
   friction=2.31;
  }
  const k=Math.exp(-friction*t);
  o.vx*=k;o.vz*=k;
  o.shotTime+=t;
  if(before>=o.goal&&o.z<o.goal){
   const hit=abs(o.x-o.homeX)<3.535&&o.y<base+2.447;
   if(hit){o.vx*=.02;o.vy=.33;o.vz=-1.3;o.cool=1.85;events('goal',o);break}
  }
  if(o.shotTime>4.52||speed<.55||o.z<o.goal-5||abs(o.x-o.homeX)>o.track.r||o.z>o.track.z+o.half){
   o.cool=1.1;events('miss',o);break;
  }
 }
}
export class Motion {
 constructor(v,s) {
   this.v=v;this.s=s;
   const shape=coachAssets(v);
   this.buses=[360,1160,2223].map((x,i)=>new Shuttle(v,s,shape,x,i));
   this.display={};
   this.bar=model(v,b=>rideBars(b,v.assets.atlas,this.display),false);
   this.bar.visible=false;this.bar.frustumCulled=false;
   this.panel=s.door.panels.map(()=>model(v,doorPanel));
   this.ballMeshes=s.balls.map(ball=>{
    resetBall(ball);ball.spin=0;ball.cool=0;
    return model(v,ballShape);
   });
   this.events=()=>{};
   this.rocks=[];this.cradle=null;
   
 }
 eye(p) {
   const {bar}=this,c=this.v.camera;
   bar.visible=!!p?.biking&&!p.photo&&!p.drone;
   if(!bar.visible)return;
   speedReadout(bar.geometry,this.display,p.speed);
   bar.position.copy(c.position);bar.rotation.set(clamp(p.pitch*.11,-.11,.06),p.yaw,clamp(p.roll*2.1,-.27,.27),'YXZ');
   bar.position.y+=sin(p.stride*.36)*.004;
 }
 stone(p,o){
   const [x,z]=o.target;
   const obj=model(this.v,b=>b.ball(0,0,0,.101,.073,.079,0x918573,M.STONE,7,5));
   this.rocks.push({x,z,level:lakeAt(x,z)?.level??waterY,from:[p.x,p.y+1.373,p.z],t:0,obj});
 }
 keeper(p,dt){
   const door=this.s.door;
   if(!door)return;
   // Keep a moving door from closing on the player.
   const inWay=p&&abs(p.z-door.z)<1.27&&abs(p.x-door.x)<2.72;
   if(inWay&&door.open>.61)door.requested=true;
   door.open=ease(door.open,door.requested?1:0,5,dt);
   door.panels.forEach(({sign,blocker},i)=>{
    const x=door.x+sign*(1.234+2.54*door.open);
    const mesh=this.panel[i];mesh.position.set(x,door.y,door.z+.318);
    mesh.rotation.y=sign>0?PI:0;
    blocker.x=x;
    blocker.off=door.open>.95;
    mesh.visible=sq(door.x-this.v.camera.position.x)+sq(door.z-this.v.camera.position.z)<sq(160);
   });
 }
 update(dt,p){
   const v=this.v,t=v.climate.t;
   this.keeper(p,dt);
   this.buses.forEach(b=>b.update(dt,p,this.buses));
   this.s.balls.forEach((ball,i)=>{
    ballPhysics(ball,dt,this.events);
    let m=this.ballMeshes[i];m.position.set(ball.x,ball.y,ball.z);m.rotation.x=-ball.spin;
    m.visible=sq(ball.x-v.camera.position.x)+sq(ball.z-v.camera.position.z)<sq(132);
    ball.prompt.disabled=ball.moving;
   });
   for(let i=this.rocks.length-1;i>=0;i--){
    const o=this.rocks[i],a=o.from;
    o.t+=dt*1.13;const q=clamp(o.t);
    o.obj.position.set(lerp(a[0],o.x,q),lerp(a[1],o.level,q)+q*(1-q)*5.36,lerp(a[2],o.z,q));
    o.obj.rotation.set(q*13,6*q,3*q);
    if(q>=1){
     v.water.splash(o.x,o.z,t,.22);
     v.water.splash(o.x-.18,o.z+.08,t+.1,.097);
     this.events('splash',o);o.obj.removeFromParent();o.obj.geometry.dispose();this.rocks.splice(i,1);
    }
   }

 }
}

