import * as T from 'three';
import {M,makeGeometry,UP,norm} from './geo.js';
import {PI,TAU,abs,min,max,sin,cos,hypot,atan2,lerp,clamp,tint,blend,rng,sq,ease,angle,measure,offsetLine} from './math.js';
import {ground,roads,lakeAt,byRoad,insideCampus,lideDrive,lakeDrive} from './plan.js';
import {busLine,stations} from './street.js';
import {doorPanel} from './south.js';
import {label,brass,iron} from './craft.js';

export const poseVS=`
// Local-space joint rotations. The instance colour stores gait phase, pace and
// stride amplitude for walkers. Geometry is drawn in just one batch per outfit.
void joint(inout vec4 v,inout vec3 n,vec2 pivot,float a) {
 mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
 v.yz=r*(v.yz-pivot)+pivot;
 n.yz=r*n.yz;
}
void animate(inout vec4 v,inout vec3 n,int m,vec3 data) {
 float rate=data.y;
 float run=smoothstep(7.5,9.,rate);
 float t=data.x, strength=data.z;
 float f=cos(t)*strength;
 if(m>=41&&m<=44){
   bool left=(m==41||m==42);
   float q=left?t:t+3.14159265;
   float phase=cos(q)*strength;
   float swing=-(.423+run*.263)*phase;
   float bend=.079+max(0.,sin(q+.37))*(.59+run*.79)*strength;
   if(m==42||m==44)joint(v,n,vec2(.502,.025),bend);
   joint(v,n,vec2(.913,0.),swing);
 } else if(m>=45&&m<=48) {
   bool left=m==45||m==46;
   float side=left?1.:-1.;
   float bend=-.26-.94*run;
   float swing=(.401+.14*run)*f*side+.085+run*.47;
   if(!left&&weather.z>.22&&run<.5){swing=-.18;bend=-1.18;}
   if(m==46||m==48)joint(v,n,vec2(1.149,0.),bend);
   joint(v,n,vec2(1.409,0.),swing);
 } else if(m==49){
   if(weather.z<.22||run>.5){v.xyz=vec3(0.);return;}
 }
 v.z+=max(0.,v.y-.88)*run*.17;
 v.x+=sin(t)*.022*strength;
}
`;

function walkerGeo(id) {
 const R=rng(713*id+466),tall=id%2===0;
 const skin=R.pick([0xd7a379,0xdda87e,0xe8bc91,0xdeaf82]),hair=R.pick([0x262320,0x211f1e,0x342721,0x41342d]);
 const shirt=[0xeae5d7,0x90baba,0x2e454f,0xb76753,0x4f78a7,0xecce85,0x63776b,0xe7e3de,0xc35041,0x456ac1][id];
 const pants=R.pick([0x38424d,0x394f65,0x343841,0x63717c,0x635d58]);
 const shoes=R.pick([0xeee8d8,0x373738,0xf5efe3,0xb3885d]);
 const bag=R.pick([0x363930,0x4e5968,0x9a6441,0x687572,0x282e33]);
 const runner=id>=8;
 return makeGeometry(b=>{
  const sphere=(x,y,z,w,h,d,c,m,n=8)=>b.ball(x,y,z,w,h,d,c,m,n,5);
  const tube=(a,z,r,t,c,m)=>b.rod(a,z,r,t,c,m,8,false,.8);
  const torso=40;
  b.post(0,.886,0,.156,.296,shirt,torso,10,.153);
  sphere(0,1.252,0,.196,.273,.141,shirt,torso,11);
  sphere(0,1.396,0,.216,.095,.129,shirt,torso,10);
  sphere(0,.931,-.014,.164,.128,.135,pants,torso,10);
  b.post(0,1.41,0,.063,.179,skin,torso,9);
  sphere(0,1.604,.016,.107,.139,.11,skin,torso,12);
  sphere(0,1.661,-.009,.116,.117,.122,hair,torso,12);
  sphere(0,1.604,-.046,.116,.117,.099,hair,torso,11);
  sphere(0,1.597,.119,.017,.024,.026,skin,torso,6);
  if(!tall){
   sphere(0,1.659,-.136,.067,.063,.065,hair,torso);
   tube([0,1.63,-.136],[.024,1.392,-.191],.054,.033,hair,torso);
   sphere(0,1.422,-.179,.052,.105,.043,hair,torso);
  }else if(id===2||runner){
   sphere(0,1.712,0,.129,.076,.139,shirt,torso);
   sphere(0,1.699,.126,.119,.014,.091,shirt,torso);
  }
  for(const sign of [-1,1]){
    sphere(sign*.047,1.619,.11,.012,.007,.009,0x30291f,torso,5);
    sphere(sign*.099,1.603,.014,.019,.033,.025,skin,torso,6);
    const arm=sign<0?45:47,leg=sign<0?41:43;
    const p=sign*.093;
    const sock=runner?skin:pants;
    sphere(sign*.19,1.38,0,.069,.093,.08,shirt,arm,7);
    tube([sign*.198,1.389,0],[sign*.219,1.139,0],.063,.044,runner?skin:shirt,arm);
    tube([sign*.205,1.38,0],[sign*.211,1.253,.001],.074,.068,shirt,arm);
    sphere(sign*.219,1.15,0,.045,.047,.049,runner?skin:shirt,arm);
    tube([sign*.219,1.15,0],[sign*.217,.912,.027],.044,.029,skin,arm+1);
    sphere(sign*.215,.885,.036,.032,.058,.041,skin,arm+1);
    tube([p,.92,0],[p,.491,.025],.089,.059,sock,leg);
    if(runner)tube([p,.916,0],[p,.649,.012],.093,.088,pants,leg);
    sphere(p,.499,.025,.061,.068,.067,sock,leg);
    tube([p,.504,.026],[p,.123,.001],.063,.044,sock,leg+1);
    if(runner)tube([p,.201,.003],[p,.099,0],.048,.051,0xeae5cc,leg+1);
    sphere(p,.094,.057,.071,.068,.124,shoes,leg+1,9);
    sphere(p,.052,.061,.071,.023,.132,0xe8e2d1,leg+1,9);
    if(!runner) {
     tube([sign*.122,1.421,-.113],[sign*.156,1.405,.111],.033,.028,bag,torso);
     tube([sign*.156,1.405,.111],[sign*.153,1.118,.044],.028,.021,bag,torso);
    }
  }
  if(!runner) {
   sphere(0,1.225,-.159,.167,.243,.102,bag,torso,10);
   b.box(0,1.223,-.17,.292,.319,.159,bag,torso);
   b.box(0,1.156,-.252,.238,.132,.044,tint(bag,1.22),torso);
   b.box(0,1.316,-.259,.068,.033,.008,0xd1bb91,torso);
   const umbrella=R.pick([0x2a567c,0xb75950,0x395348,0xb8a9a0,0x8c7eaf]);
   tube([.229,1.08,.233],[0,2.135,0],.012,.012,iron,49);
   for(let i=0;i<10;i++){
     let a=i*TAU/10,d=a+TAU/10;
     const p=(v,r,h)=>[sin(v)*r,h,cos(v)*r];
     b.tri([0,2.13,0],p(a,.28,2.075),p(d,.28,2.075),umbrella,49);
     b.quad(p(a,.28,2.075),p(a,.569,1.89),p(d,.569,1.89),p(d,.28,2.075),tint(umbrella,i%2?1:.93),49);
   }
  }
 });
}

const chat=[
 ['抱着书的同学','我习惯坐在书吧靠窗的位置。南图正面的台阶上去，穿过那扇门就能找到。'],
 ['带相机的同学','想拍到桥上的夕阳？试试傍晚站在月湖东岸，等金色的光从树缝里透出来。'],
 ['在校园慢跑的同学','从跑道西侧的计时牌出发，沿着一圈标记跑回来就有成绩。'],
 ['路过的同学','沿着这条路一直走，看到蓝绿色校车牌就能上车。坐一站也行，兜一整圈也行。'],
 ['背着画夹的同学','明湖里藏着一座小岛。风小时，西桥的石栏能在湖面上再画一遍。'],
 ['去上课的同学','我最喜欢下雪之后的东门，只剩草坡上那个 U 还是红的。']
];
// Rotate the sole around the same knee and hip pivots as the shader.
// Plant the lower shoe on the pavement, with a short flight during a run.
export function stepHeight(t,run,strength){
 const sole=q=>{
   const hip=-(run?.686:.423)*cos(q)*strength;
   const shin=hip+.079+max(0,sin(q+.37))*(run?1.38:.59)*strength;
   const a=cos(shin),b=sin(shin);
   return .913-.411*cos(hip)-.025*sin(hip)-.45*a-.036*b-hypot(.023*a,.132*b);
 };
 const flight=run?.071*sq(max(0,abs(cos(t))-.52)/.48)*strength:0;
 return flight-min(sole(t),sole(t+PI));
}

export class Walkers {
 constructor(v,s) {
  this.v=v;this.s=s;this.matrix=new T.Matrix4();this.col=new T.Color();this.meshes=[];this.people=[];
  const R=rng(12476);
  for(let i=0;i<10;i++) {
   const m=new T.InstancedMesh(walkerGeo(i),v.instances,96);
   m.frustumCulled=false;m.layers.enable(2);m.count=0;m.name='walkers-'+i;v.scene.add(m);this.meshes.push(m);
  }
  // One continuous walk through the arch on either pavement. The
  // adjacent road sections meet the bridge in the same direction.
  const overBridge=measure([...lideDrive.p,...lakeDrive.p]);
  for(const r of roads) {
   if(r===lakeDrive)continue;
   const c=r===lideDrive?overBridge:r.c;
   const trail=r.style==='trail',side=r.width*.5+r.walk*.43;
   if(c.length<30)continue;
   // Measure each pavement once. Applying a lateral offset to the
   // road tangent every frame made walkers jump sideways at bends.
   const lanes=new Map();
   const add=(t,offset,speed)=>{
     if(!lanes.has(offset)){
       const line=r===lideDrive?overBridge.points:r.p;
       lanes.set(offset,measure(offsetLine(line,offset,r.closed),r.closed));
     }
     const path=lanes.get(offset);
     this.add(path,t*path.length/c.length,0,speed,R,false);
   };
   const step=trail?72:r.width<6?67:43;
   for(let t=R(7,step);t<c.length-4;t+=R(step*.76,step*1.62)){
    const sign=R.pick([1,-1]);
    const offset=trail?sign*.51:side*sign;
    add(t,offset,sign*R(1.03,1.55));
    if(R.chance(.22)) {
      const p=this.people.at(-1);
      add(t+.26,offset-sign*.62,p.speed);
    }
   }
  }
  for(const lap of s.laps)for(let j=0;j<5;j++)this.add(lap.path,R(0,lap.path.length),R(-2.1,2.1),R(2.68,3.79),R,true);
  for(const x of [1043,1092])this.add(measure([[x,810],[x,862]]),R(0,51),.87,R(1.1,1.4),R,false);
 }
 add(c,t,offset,speed,R,run) {
   const id=run?R.pick([8,9]):Math.floor(R(0,8));
   let o={c,t,offset,speed,run,id,scale:R(.91,1.065),gait:R(0,6),yaw:null,hold:0};
   const [title,text]=R.pick(chat);
   o.prompt=this.s.interact('talk',0,0,1.3,'和同学聊聊',{title:run?'跑步的同学':title,text:run?chat[2][1]:text,range:2.75,bias:.78,disabled:true});
   this.people.push(o);
 }
 update(dt,hide=false) {
  const {x,z}=this.v.camera.position,lod=this.v.opts.lod;
  const runD2=sq(160)*lod,walkD2=sq(125)*lod;
  const {weather,rain,snow}=this.v.climate;
  // Stop immediately on a weather change and wait for the last particles to clear.
  const trackClosed=weather>=2||rain>.035||snow>.035;
  for(const m of this.meshes)m.count=0;
  for(const o of this.people) {
    o.prompt.disabled=true;
    if(hide||o.run&&trackClosed)continue;
    const c=o.c;let v=o.speed;
    const near=o.dist<sq(2.43)&&!o.run;
    if(!near)o.t+=dt*v;
    if(o.t<0||o.t>c.length){
      if(o.run)o.t=((o.t%c.length)+c.length)%c.length;
      else {o.t=clamp(o.t,0,c.length);o.speed*=-1}
    }
    const q=c.at(o.t,o.offset);
    const dd=o.dist=sq(q.x-x)+sq(q.z-z);
    if(dd>(o.run?runD2:walkD2))continue;
    const y=this.s.floorAt(q.x,q.z);
    if(y.water||!insideCampus(q.x,q.z))continue;
    const obstacle=this.s.resolve(q.x,q.z,y.y+.05,.196,1.63,true,true);
    if(obstacle&&!['post','tree'].includes(obstacle.type))continue;
    const yaw=near?atan2(x-q.x,z-q.z):q.yaw+(v<0?PI:0);
    if(o.yaw===null)o.yaw=yaw;else o.yaw+=angle(yaw-o.yaw)*min(1,dt*5.2);
    const pace=o.run?10.3:5.68;
    o.gait+=near?0:dt*pace*clamp(abs(v)/(o.run?3.13:1.32),.82,1.19);
    o.hold=ease(o.hold,near?0:1,10,dt);
    const k=o.scale,a=cos(o.yaw)*k,b=sin(o.yaw)*k;
    const m=this.meshes[o.id],i=m.count++;
    this.matrix.set(a,0,b,q.x, 0,k,0,y.y+stepHeight(o.gait,o.run,o.hold)*k, -b,0,a,q.z, 0,0,0,1);
    m.setMatrixAt(i,this.matrix);m.setColorAt(i,this.col.setRGB(o.gait,pace,o.hold));
    o.prompt.disabled=false;o.prompt.x=q.x;o.prompt.z=q.z;o.prompt.y=y.y+1.34;
  }
  for(const m of this.meshes){
    const has=m.count>0;m.visible=has;
    if(has){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
  }
 }
}

