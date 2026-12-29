import * as T from 'three';
import {M,Builder,makeGeometry,norm,UP} from './geo.js';
import {leafUV} from './texture.js';
import {PI,TAU,abs,min,max,clamp,floor,ceil,hypot,atan2,lerp,sq,sin,cos,sqrt,smooth,tint,blend,rng,noise,Grid,inRect,dist,hex,inside} from './math.js';
import {lakes,mingLake,mingWalk,roads,byRoad,outline,insideCampus,ground,lakeAt} from './plan.js';

// Each species has several procedural branching patterns. All tiers keep the
// same crown centre. Bent leaf cards have normals pointing out of the canopy.
const names=['樟','法桐','樱','柳','杉','枫','灌木','花'];
const treePalette=[0xcee2cf,0xf0edc7,0xfdf5fa,0xe9f5c9,0xa7cdb6,0xffb663,0xcfedb9,0xf4e3e5];
const extent=[4.1,4.55,3.56,4.15,1.83,3.6,1.12,1.03];
export function addTree(s,x,z,type=0,scale=1,yaw=0,color=0xffffff,variant=0,scenery=false){
 const spec=names[type],radius=extent[type]*scale,y=ground(x,z);
 const tree={x,y,z,type,s:scale,yaw,color,variant};
 s.trees.push(tree);
 if(!scenery){
  s.circle(x,z,(type===4?.18:type===2?.255:.31)*scale,y+5.2,y-.6,'tree');
  s.shadow(x,z,radius*2.45,radius*2.38,.45,yaw,2,true);
  s.shadow(x,z,1.95*scale,2.1*scale,.81,yaw,1,true);
 }
 return tree;
}
function leafClump(b,x,y,z,w,h,angle,tilt,num,c,R,ambient=.74,normalHint=UP,bend=.0,mat=M.LEAF){
 const dx=cos(angle)*w*.5,dz=-sin(angle)*w*.5;
 const vx=sin(angle)*sin(tilt)*h*.5,vy=cos(tilt)*h*.5,vz=cos(angle)*sin(tilt)*h*.5;
 const f=R(-.24,.24)*h;
 const a=[x-dx-vx,y-vy-f,z-dz-vz],q=[x+dx-vx,y-vy+f,z+dz-vz];
 const d=[x-dx+vx,y+vy-f,z-dz+vz],e=[x+dx+vx,y+vy+f,z+dz+vz];
 const top=tint(c,R(.99,1.14)),uv=leafUV(num,R.chance(.5));
 const ns=(s,t)=>norm(normalHint[0]+s*cos(angle)*.45+sin(angle)*tilt*.31,normalHint[1]+t*.25+.14,normalHint[2]-s*sin(angle)*.45+cos(angle)*tilt*.31);
 const na=ns(-1,-1),nb=ns(1,-1),nc=ns(1,1),nd=ns(-1,1);
 if(bend){
  const down=[x-vx+sin(angle)*bend,y-vy,z-vz+cos(angle)*bend],up=[x+vx+sin(angle)*bend,y+vy,z+vz+cos(angle)*bend];
  const mid=(uv[0]+uv[2])*.5,ao=clamp(ambient+.16);
  b.quad(a,down,up,d,[c,c,top,top],mat,[uv[0],uv[1],mid,uv[3],mid,uv[5],uv[6],uv[7]],[na,ns(0,-1),ns(0,1),nd],[ambient,ambient,ao,ao]);
  b.quad(down,q,e,up,[c,c,top,top],mat,[mid,uv[1],uv[2],uv[3],uv[4],uv[5],mid,uv[7]],[ns(0,-1),nb,nc,ns(0,1)],[ambient,ambient,ao,ao]);
 }else b.quad(a,q,e,d,[c,c,top,top],mat,uv,[na,nb,nc,nd],[ambient,ambient,min(1,ambient+.21),min(1,ambient+.18)]);
}
function crown(type,level,variant) {
 const R=rng(9501+type*379+variant*107);
 const cedar=type===4,cherry=type===2,willow=type===3,bush=type>=6;
 const bark=type===1?0x9e9075:cherry?0x695342:willow?0x6f624f:0x675943;
 const trunkMat=type===1?M.PLANE:M.BARK;
 const base=treePalette[type];
 let h=([7.36,9.5,4.85,6.57,9.91,6.71,.72,.68][type])*R(.968,1.063);
 let r=extent[type],root=cherry?1.04:type===1?3.26:2.38;
 const rx=R(-.53,.45),rz=R(-.35,.46);
 const leafNo=()=>cherry?R.pick([2,6,6]):willow?R.pick([0,4,1]):bush?R.pick([8,9,10,11]):R.pick([0,1,4,5]);
 return makeGeometry(b=>{
   const far=level===2,close=level===0;
   const twig=(a,c,d,e,color=bark,n=close?7:4)=>b.rod(a,c,d,e,color,trunkMat,n,false,.77);
   const center=[rx,root,rz];
   if(bush){
    const n=level===2?5:level===1?11:24;
    for(let j=0;j<n;j++){
     const a=j*2.3991,rad=.72*sqrt(j/n),x=sin(a)*rad,z=cos(a)*rad,y=.73-rad*.37;
     const c=tint(base,R(.7,1.14));
     leafClump(b,x,y,z,(level===2?2.25:1.25)*R(.87,1.13),y*2.05,a,R(.21,.87),type===7&&R.chance(.57)?2:leafNo(),c,R,.55,norm(x,.24,z),close?.12:0,M.BUSH);
    }
    return;
   }
   if(cedar){
    twig([0,-.2,0],[.05,h+.52,.02],.217,.037,bark,far?4:8);
    for(let i=0;i<(far?5:close?14:9);i++){
     const t=i/(far?5:close?14:9),y=1.67+h*t*.89,rad=r*(1.-t*.71);
     const count=far?3:close?8:5;
     for(let j=0;j<count;j++){
      const a=j*TAU/count+i*1.62;
      leafClump(b,sin(a)*rad*.51,y,cos(a)*rad*.51,rad*(far?2.45:1.54),far?4.46:2.97,a,-.56,leafNo(),tint(base,R(.84,1.13)),R,.7,norm(sin(a),.63,cos(a)));
     }
    }
    return;
   }
   const trunkRadius=cherry?.265:willow?.345:.34;
   if(!far){
     const mid=[rx*.46+.085,root*.54,rz*.6];
     // Shared rings keep the taper watertight at the two changes of slope.
     const levels=[[0,-.22,0,1.35],[...mid,.948],[...center,.791],[rx*.6,h*.926,rz,.155]];
     const n=close?12:7;
     function ringPoint(j,k){
       const [x,y,z,s]=levels[j],a=k*TAU/n;
       return [x+sin(a)*s*trunkRadius,y,z+cos(a)*s*trunkRadius];
     }
     for(let i=0;i<n;i++)for(let j=0;j<3;j++){
       const u=i/n*TAU*trunkRadius,v=u+TAU*trunkRadius/n,low=levels[j][1],high=levels[j+1][1];
       const normal=k=>norm(sin(k*TAU/n),.08,cos(k*TAU/n)),a=normal(i),d=normal(i+1);
       const occlusion=j===0?.63:.96;
       b.quad(ringPoint(j,i),ringPoint(j,i+1),ringPoint(j+1,i+1),ringPoint(j+1,i),bark,trunkMat,[u,low,v,low,v,high,u,high],[a,d,d,a],[occlusion,occlusion,1,1]);
     }
     if(close)for(let j=0;j<7;j++){
      const a=j*.898+variant;
      const flare=type===0?.667:1;
      twig([sin(a)*R(.46,.89)*flare,-.067,cos(a)*R(.48,.91)*flare],[sin(a)*.17+rx*.18,R(.54,1.02)*flare,cos(a)*.17+rz*.19],R(.136,.231)*flare,.12,bark,5);
     }
   }else twig([0,-.2,0],[rx,h,rz],trunkRadius*1.12,.105,bark,4);
   const vertical=cherry?2.11:type===1?3.7:3.06;
   if(far) {
     for(let i=0;i<12;i++){
      const a=i*2.39996,rad=r*(i<4?.22:.49),size=r*(i<4?1.99:1.49);
      const y=h+(i<4?vertical*.22:-vertical*.25);
      leafClump(b,rx+sin(a)*rad,y,rz+cos(a)*rad,size,vertical*(i<4?2.18:2.12),a,R(.048,1.29),leafNo(),tint(base,R(.82,1.14)),R,.73,norm(sin(a),.45,cos(a)));
     }
     if(willow)for(let j=0;j<7;j++){
      const a=j*TAU/7;
      leafClump(b,sin(a)*r*.79,h*.63,cos(a)*r*.79,3.9,-6.17,a,.04,3,base,R,.72,norm(sin(a),.32,cos(a)));
     }
     return;
   }
   const count=cherry?8:type===1?9:8;
   const branches=[];
   for(let i=0;i<count;i++){
    const a=i*2.399+variant+R(-.31,.29);
    const rad=r*R(.65,.88),rise=(i/count)*vertical*1.28;
    let y=h-vertical*.60+rise-R(.32,1),u=sin(a),v=cos(a);
    const start=[rx,root+(h-root)*i/count*.43,rz];
    const elbow=[rx+u*rad*.44,start[1]+(y-start[1])*.54,rz+v*rad*.42];
    const tip=[u*rad+rx*.7,y,v*rad+rz*.7];
    const radius=R(.105,.17)*(cherry?.77:1);
    twig(start,elbow,radius,radius*.78);
    twig(elbow,tip,radius*.81,.045);
    const fork=[elbow[0]+sin(a+.76)*rad*.46,y+R(.61,1.4),elbow[2]+cos(a+.76)*rad*.46];
    twig(elbow,fork,radius*.72,.041);
    branches.push(tip,fork);
    if(close)for(const pt of [tip,fork]){
     for(let j=-1;j<=1;j++){
       const spread=a+R(-.4,.4)+j*1.15;
       const end=[pt[0]+sin(spread)*R(.62,1.08),pt[1]+R(.42,1.23),pt[2]+cos(spread)*R(.62,1.08)];
       twig(pt,end,.044,.012,bark,4);
     }
    }
   }
   for(let i=0;i<5;i++)branches.push([rx+sin(i*2.42)*r*.25,h+vertical*R(.48,.82),rz+cos(i*2.42)*r*.28]);
   for(const [x,y,z] of branches){
     const k=close?9:4;
     for(let j=0;j<k;j++){
       const a=j*2.398+R(0,.81),rd=R(.07,close?1.28:1.12);
       let q=x+sin(a)*rd,t=y+R(-.25,1.45),w=z+cos(a)*rd;
       const hn=clamp(.51+(t-h)/(2*vertical));
       const size=R(.84,1.25)*(close?2.19:3.54)*(cherry?.81:1);
       const c=tint(base,R(.81,1.13)*(.76+.25*hn));
       const dir=norm((q-rx)/r,(t-h)/vertical+.4,(w-rz)/r);
       leafClump(b,q,t,w,size*R(.99,1.22),size*R(.91,1.16),a,R(-1.46,1.41),leafNo(),c,R,.48+.41*hn,dir,close?R(-.33,.3):0);
     }
     if(willow&&hypot(x,z)>r*.41){
      for(let j=0;j<(close?7:3);j++) {
        const a=atan2(x,z)+R(-.35,.35),len=R(2.5,5.4);
        const u=x+R(-.58,.58),v=z+R(-.58,.58);
        leafClump(b,u,y+.4-len*.47,v,close?1.49:2.21,-len,a,R(-.28,-.01),R.pick([3,7]),tint(base,R(.87,1.19)),R,.84,norm(x,.24,z));
      }
     }
   }
 });
}


function plants(s) {
 const R=rng(1042969),grid=new Grid(9);
 for(const tr of s.trees)grid.put(tr,tr.x-10,tr.z-10,tr.x+10,tr.z+10);
 function place(x,z,kind,scale=1,avoid=1.3,spacing=4.9,scenery=false){
   if(!scenery&&!insideCampus(x,z))return;
   if(x>328&&x<399&&z>646&&z<693&&ground(x,z)<-.1)return;
   // The small island is planted by hand, clear of both roof overhangs.
   if(x>425&&x<576&&z>574&&z<703){
     if(inside(x,z,mingLake.isles[0]))return;
     // Leave a strip along the coping and avoid exposed roots on steep banks.
     const y=ground(x,z);
     if(y<-.01&&(y>mingLake.bank+.12||lakeAt(x+.93,z)||lakeAt(x-.93,z)||lakeAt(x,z+.93)||lakeAt(x,z-.93)))return;
   }
   if(!s.clear(x,z,avoid))return;
   for(const p of grid.get(x,z))if(sq(x-p.x)+sq(z-p.z)<spacing*spacing)return;
   const tr=addTree(s,x,z,kind,scale,R(0,TAU),R.pick([0xffffff,0xfffaf1,0xe6f0ef,0xffefcd,0xe3eae5]),floor(R(0,2)),scenery);
   grid.put(tr,x-10,z-10,x+10,z+10);
 }
 // The HNUST lawn, the library axes and the sports fields must read as open space.
 s.reserve(1080,836,112,56,0,'lawn');
 s.reserve(897,1504,57,137,0,'lawn');
 s.reserve(814,933,67,23,0,'lawn');
 for(const [x,z,k,scale] of [
  [1056,813,1,1.1],[1055,860,0,1.1],[1032,844,1,1.21],[1035,826,0,1.], [1040,862,1,1.19],
  [1028,854,4,.88],[1052,844,0,.89],[1047,822,0,.93],[1035,838,0,.78],[1035,832,0,1.13],
  [1003,925,0,1.09],[989,933,3,1.02],[991,909,3,.9],[910,850,0,1.14],[898,846,3,.87],
  [913,885,3,.95],[937,897,3,1.11],[940,883,3,.89],[849,869,1,1.21],
  [869,938,3,.78],[860,937,0,1.05],[853,941,3,.93],[784,948,3,.96],
  [479,650,3,.69],[515.8,648.6,2,.76],[496,638,0,.73]
 ]){
   if(lakeAt(x,z)||byRoad(x,z,.42)||s.resolve(x,z,ground(x,z),.64,2,true))continue;
   const tr=addTree(s,x,z,k,scale,R(0,PI),0xfffbf5,floor(R(0,2)));
   grid.put(tr,x-8,z-8,x+8,z+8);
 }
 // Long avenue trees, repeating broadleaf canopies with distinct species on side streets.
 for(const r of roads) {
  const trail=r.style==='trail',plant=trail?R.pick([0,0,1,2]):r.width>=7?R.pick([0,0,1,1,1]):R.pick([0,1,4]);
  const stride=trail?14:r.width>=7?9.4:11.45;
  for(const side of [-1,1]) {
   for(let j=R(4,9);j<r.c.length-2;j+=stride){
    const dist=r.half+R(.78,1.62);
    const {x,z}=r.c.at(j+R(-.67,.67),dist*side);
    if(trail&&R.chance(.52))continue;
    const k=r===mingWalk?[0,3,0,1,3,2][floor(j/14)%6]:sq(x-361)+sq(z-743)<sq(39)?2:plant;
    place(x,z,k,R(.84,1.17),.58,trail?5.2:6.32);
   }
  }
 }
 for(const l of lakes){
   for(let i=3;i<l.curve.length;i+=R(5.2,12.7)){
     const a=l.curve.at(i);
     const d=R(1.51,4.28);
     for(const t of [-1,1]){
       const {x,z}=l.curve.at(i,d*t);
       if(x>955&&x<1011&&z>832&&z<901&&R.chance(.65))continue;
       place(x,z,R.chance(.69)?3:R.pick([0,0,1,2]),R(.77,1.12),.74,6.2);
     }
   }
   for(let i=0;i<l.curve.length;i+=R(.7,2.45)){
    for(const t of [-1,1]){
      const {x,z}=l.curve.at(i,R(.52,2.71)*t);
      if(!s.clear(x,z,.22)||R.chance(.35))continue;
      s.bushes.push({x,z,y:ground(x,z),r:R(.58,1.32),h:R(.45,1.21),c:R.pick([0xceefbb,0xc2d79d,0xe5deab,0xefefeb])});
    }
   }
 }
 // The spring grove is intentionally quite dense and lower than the avenues.
 for(let j=0;j<560;j++){
  const x=R(324,398),z=R(705,781);
  if(sq(x-361)+sq(z-743)>sq(37))continue;
  place(x,z,2,R(.73,1.04),1.18,6.7);
 }
 for(let j=0;j<4300;j++){
   const x=R(179,1072),z=R(324,1582);
   if(!insideCampus(x,z))continue;
   let kind=R.pick([0,0,1,1,4,5]);
   if(x>548&&x<740&&z>506&&z<645)kind=R.pick([0,2,2,5]);
   if(x>686&&x<823&&z>666&&z<758)kind=R.pick([0,0,4,1]);
   if(noise(x*.018,z*.018)<.34&&R.chance(.5))continue;
   place(x,z,kind,R(.71,1.24),1.8,6.35);
 }
 // Tree belts soften the play boundary against distant apartment silhouettes.
 for(let i=0;i<outline.length;i++){
   const a=outline[i],d=outline[(i+1)%outline.length],l=dist(a,d);
   for(let j=0;j<l;j+=4.71){
     const x=lerp(a[0],d[0],j/l),z=lerp(a[1],d[1],j/l);
     if((z>1570&&x>846&&x<973)||(x>1116&&z>770&&z<873)||(x>535&&x<597&&z>852&&z<926))continue;
     for(let k=0;k<2;k++){
      const m=R(1.8,24);
      place(x+(d[1]-a[1])*m/l,z-(d[0]-a[0])*m/l,R.pick([0,1,4,0]),R(.84,1.68),1.4,5.9,true);
     }
   }
 }
 for(let i=0;i<1930;i++){
  const x=R(150,1060),z=R(357,1566);
  if(!insideCampus(x,z)||!s.clear(x,z,1.04)||noise(x*.019,z*.022)<.48)continue;
  for(let j=0;j<4;j++){
   const u=x+R(-2.47,2.47),v=z+R(-2.1,2.1);
   if(!s.clear(u,v,.59))continue;
   s.bushes.push({x:u,z:v,y:ground(u,v),h:R(.44,1.14),r:R(.56,1.46),c:0xffffff});
  }
 }
 for(const q of s.bushes){
  let col=q.c;
  // Hand-placed hedges supply a target leaf colour rather than a lighting multiplier.
  if(((q.c>>16)&255)<154)col=blend(q.c,0xffffff,.57);
  s.trees.push({...q,type:q.flowers?7:6,s:q.r,sy:q.h/1.17,yaw:R(0,TAU),variant:0,color:col});
  s.shadow(q.x,q.z,q.r*2.8,q.r*2.9,.46,0,.71,true);
 }
}
class Groups {
 constructor(view){
   this.view=view;this.groups=new Map();this.matrix=new T.Matrix4();this.c=new T.Color();
   this.origin=new T.Vector3();this.turn=new T.Quaternion();this.sphere=new T.Sphere();
   this.changed=true;
 }
 populate(key,geo,objects,capacity,casts=true){
   let m=this.groups.get(key);
   if(!m||m.instanceMatrix.count<objects.length){
    if(m){m.removeFromParent();m.dispose()}
    const n=max(capacity,ceil(objects.length*1.51));
    m=new T.InstancedMesh(geo,this.view.instances,n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
    // Main view takes only the visible prefix. Keep the rest in the same
    // buffer so off-screen trees still cast shadows and appear in the lake.
    m.onBeforeRender=(r,scene,camera)=>{
      m.count=camera===this.view.camera?m.userData.inView:m.userData.plants.length;
    };
    m.name=key;
    if(casts)m.layers.enable(1);
    this.view.scene.add(m);this.groups.set(key,m);
   }
   m.userData.plants=objects;m.visible=objects.length>0;
   this.changed=true;
 }
 cull(){
   const {camera,frustum}=this.view;
   if(!this.changed&&camera.position.distanceToSquared(this.origin)<1.44&&
      Math.abs(camera.quaternion.dot(this.turn))>.99984&&Math.abs(camera.fov-this.fov)<.8)return;
   this.origin.copy(camera.position);this.turn.copy(camera.quaternion);this.fov=camera.fov;
   this.changed=false;
   for(const m of this.groups.values()){
    if(!m.visible)continue;
    const objects=m.userData.plants;
    const {center,radius}=m.geometry.boundingSphere;
    const sphere=this.sphere;
    // Cover the turn and short walk allowed between tests as well as the
    // full wind displacement. Enclose the crown for every instance yaw.
    const extent=radius+hypot(center.x,center.z);
    let start=0,end=objects.length;
    while(start<end){
      const o=objects[start],h=o.sy||o.s;
      sphere.center.set(o.x,o.y+h*center.y,o.z);
      sphere.radius=extent*max(o.s,h)+1.91+.059*sphere.center.distanceTo(this.origin);
      if(frustum.intersectsSphere(sphere)){start++;continue}
      objects[start]=objects[--end];objects[end]=o;
    }
    m.userData.inView=start;
    this.upload(m,objects);
   }
 }
 upload(m,objects){
   m.count=objects.length;
   const matrix=this.matrix,co=this.c;
   let i=0;
   for(const o of objects){
    const c=cos(o.yaw)*o.s,s=sin(o.yaw)*o.s;
    matrix.set(c,0,s,o.x,0,o.sy||o.s,0,o.y,-s,0,c,o.z,0,0,0,1);
    m.setMatrixAt(i,matrix);
    const col=o.color;co.setRGB((col>>16&255)/255,(col>>8&255)/255,(col&255)/255);
    m.setColorAt(i,co);i++;
   }
   m.instanceMatrix.needsUpdate=true;
   m.instanceColor.needsUpdate=true;
 }
}
function tuftGeo(flowers){
 const R=rng(flowers?708:4767);
 return makeGeometry(b=>{
  for(let k=0;k<(flowers?19:25);k++){
   const a=R(0,TAU),r=Math.sqrt(R())*.473;
   const h=R(.099,.306)*(flowers?1.21:1);
   const x=sin(a)*r,z=cos(a)*r,tilt=R(0,TAU),width=R(.009,.026);
   const w=cos(tilt)*width,d=sin(tilt)*width;
   const tx=x+sin(a)*h*.76,tz=z+cos(a)*h*.76;
   const col=R.pick([0x819d40,0x688132,0x799242,0x8b9e47,0xb3ac5f]);
   const top=tint(col,1.25);
   b.tri([x-w,-.025,z-d],[x+w,-.025,z+d],[tx,h,tz],[tint(col,.64),col,top],M.GRASS,[0,0,1,0,.5,1],norm(sin(tilt)*.44,.91,cos(tilt)*.44),[.62,.62,1]);
   if(flowers&&k%8===1){
    const c=R.pick([0xffef9a,0xfff4ea,0xfff3cf,0xffd174]);
    for(let j=0;j<5;j++){
      let q=j*TAU/5;
      b.tri([tx,h,tz],[tx+cos(q-.51)*.047,h+.021,tz+sin(q-.51)*.047],[tx+cos(q+.51)*.047,h+.028,tz+sin(q+.51)*.047],c,0,undefined,UP);
    }
   }
  }
 });
}
export class Flora {
 constructor(v,s){
   plants(s);
   this.view=v;this.space=s;this.groups=new Groups(v);
   this.geometries=new Map();this.lastX=-1000;this.lastZ=-1000;this.gx=-1e5;this.gz=-1e5;
   this.grass=[tuftGeo(false),tuftGeo(true)];
   for(let k=0;k<8;k++)for(let l=0;l<3;l++){
    for(let n=0;n<(k<6&&l===0?2:1);n++)this.geometries.set(k*10+l*2+n,crown(k,l,n));
   }
 }
 update(force=false){
  const v=this.view,{x,z}=v.camera.position,far=v.opts.far,scale=v.opts.lod;
  const changed=force||v.dirty||this.quality!==v.quality;
  if(changed||sq(x-this.lastX)+sq(z-this.lastZ)>22.5){
    this.lastX=x;this.lastZ=z;this.quality=v.quality;
    const batches=Array.from({length:80},()=>[]);
    for(const o of this.space.trees){
     const d=sq(x-o.x)+sq(z-o.z);
     const small=o.type>=6;
     if(d>sq(small?156*scale:far+7))continue;
     const l=d<sq((small?22:36)*scale)?0:d<sq((small?53:89)*scale)?1:2;
     const key=o.type*10+l*2+(l===0?o.variant:0);
     batches[key].push(o);
    }
    for(const [key,geo] of this.geometries){
      if(!batches[key].length&&!this.groups.groups.has(key))continue;
      this.groups.populate(key,geo,batches[key],key%10===4?240:42,key<60||key%10<4);
    }
  }
  const grid=9, gx=floor(x/grid),gz=floor(z/grid);
  if(changed||gx!==this.gx||gz!==this.gz){
   this.gx=gx;this.gz=gz;
   this.updateGrass();
  }
  this.groups.cull();
 }
 updateGrass(){
   const opts=this.view.opts,s=this.space;
   const grass=[[],[]],radius=opts.grass<.55?2:3;
   const {gx,gz}=this;
   for(let a=gx-radius;a<=gx+radius;a++)for(let b=gz-radius;b<=gz+radius;b++){
     const R=rng(318871*a+149*b+471);
     for(let i=0;i<102*opts.grass;i++){
       const x=R(a,a+1)*9,z=R(b,b+1)*9;
       if(!s.clear(x,z,.12,'lawn'))continue;
       const y=ground(x,z)-.012;
       const lawn=(x>1022&&z<880&&z>788)||(x>850&&z>1464);
       const flower=!lawn&&noise(x*.24,z*.24)>.66&&R.chance(.66);
       const h=R(.35,1.01)*(lawn?.46:1);
       grass[flower?1:0].push({x,z,y,s:R(.73,1.23),sy:h,yaw:R(0,TAU),color:R.pick([0xf3f2dc,0xe8f3df,0xe1ebb9,0xffffe7])});
     }
   }
   for(let i=0;i<2;i++)this.groups.populate(100+i,this.grass[i],grass[i],i===0?4300:500,false);
 }
}

