import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {M,makeGeometry} from './geo.js';
import {PI,TAU,abs,max,min,clamp,cos,sin,hypot,atan2,rng,tint,sq,lerp,ease,angle,oriented} from './math.js';
import {busLine,stations} from './street.js';
import {shuttleHalfWidth as halfWidth,shuttleHalfLength as halfLength,shuttleHeight} from './shelter.js';
import {label,iron} from './craft.js';
import {emblem} from './ornament.js';

const porcelain=0xf1f2eb,wall=0xd7d8d4,trim=0x262c32,metal=0xa7aeb0,blue=0x1b6596,teal=0x225758,chrome=0xc3c6c3;
const leather=0x4d342e,stitch=0x9f8879,ply=0x804830;
const roundBox=(b,x,y,z,w,h,d,r,c,m=M.WALL)=>b.fromThree(new RoundedBoxGeometry(w,h,d,2,r),x,y,z,c,m);
const bar=(b,a,t,r=.018,c=chrome,n=8)=>b.rod(a,t,r,r,c,M.METAL,n,false);
function wheelShape(b){
 b.rod([-.113,0,0],[.113,0,0],.342,.342,0x282828,M.TARTAN,24);
 b.rod([.111,0,0],[.122,0,0],.237,.232,metal,M.METAL,24);
 b.rod([.122,0,0],[.137,0,0],.144,.101,iron,M.METAL,18);
 b.rod([.137,0,0],[.149,0,0],.091,.067,metal,M.METAL,12);
 for(let i=0;i<8;i++){
   const a=i*PI/4,y=sin(a)*.173,z=cos(a)*.173;
   b.rod([.121,y,z],[.126,y,z],.028,.028,trim,M.METAL,6);
 }
 b.at(0,0,0,PI/2,()=>b.ring(0,0,.107,.305,.019,0x1c2021,M.TARTAN,24,6,true));
}
// The entry is immediately behind the front wheel. The driver and front
// axle stay clear of the step, even with the sliding leaf fully retracted.
export const busEntry=.693;
const splitSides=[[-1.357,2.964],[2.048,1.578]];
const navy=0x1c2353;
function sideDoor(b){
 b.box(0,.789,0,1.064,.885,.067,porcelain);
 for(const d of [-1,0,1]){
   b.box(d*.519,1.396,0,.047,2.064,.076,wall,M.METAL);
   b.box(d*.505,1.753,.041,.043,1.197,.022,trim,M.METAL);
 }
 for(const y of [.376,1.195,2.33])b.box(0,y,0,1.079,.057,.089,trim,M.METAL);
 b.box(0,1.606,-.081,.987,.029,.045,chrome,M.METAL);
 b.box(.431,1.051,.071,.042,.203,.061,chrome,M.METAL);
 b.box(0,2.404,0,1.053,.136,.09,porcelain);
}
function roofUnits(b){
 for(const z of [-1.518,1.207]){
   roundBox(b,0,2.757,z,1.336,.082,.894,.033,wall,M.METAL);
   roundBox(b,0,2.863,z,1.276,.221,.807,.071,porcelain);
   for(const side of [-1,1]){
     for(let i=-6;i<=6;i++)b.box(.639*side,2.856,z+i*.046,.015,.113-.024*abs(i/6),.015,trim,M.METAL);
   }
   b.post(0,2.955,z,.309,.032,trim,M.METAL,24);
   for(let i=1;i<6;i++)b.ring(0,2.991,z,i*.055,.005,0x7c8184,M.METAL,20,4);
   for(let i=0;i<3;i++)bar(b,[-.287*cos(i*PI/3),2.99,z-.287*sin(i*PI/3)],[.287*cos(i*PI/3),2.99,z+.287*sin(i*PI/3)],.007,metal,5);
 }
 for(let z of [-2.23,.05,2.204])b.box(0,2.756,z,1.932,.016,.061,0xd3d3cc,M.METAL);
}
function livery(b,a,side){
 b.at(side*1.063,0,0,side*PI/2,()=>{
   // Sweep the two blue bands from the rear panel down to the step.
   for(let i=0;i<32;i++){
     const t=i/32,u=(i+1)/32;
     const edge=(v,k,top)=>{
       const y=.353+.63*(1-v*v*(3-2*v)),width=1-v*.72;
       return [-side*lerp(-2.803,.123,v),y+width*(k*.149+(top?.052:-.026)),.003];
     };
     for(let k=0;k<2;k++){
       const p=[edge(t,k,0),edge(u,k,0),edge(u,k,1),edge(t,k,1)];
       b.quad(...(side<0?p:p.reverse()),k?navy:0x303572,M.FLAT);
     }
   }
   // Blue seal and calligraphic name belong below the driver's window.
   const x=-side*2.048;
   b.sign(x-.536,.991,.01,.301,.301,emblem(a),0x9497c2);
   label(b,a,'湖南科技大学',x+.151,1.038,.013,1.006,.204,{color:0x19203a,face:'STXingkai,KaiTi,serif',pixels:60});
   label(b,a,'Hunan University of Science and Technology',x+.151,.904,.013,1.009,.057,{color:0x20233c,face:'Georgia,serif',pixels:24});
   for(const z of [-1.788,1.788]){
     const u=-side*z;
     for(let i=0;i<16;i++){
       const point=(j,r)=>[u+r*cos(j*PI/16),.342+r*sin(j*PI/16),.014];
       b.quad(point(i,.309),point(i,.388),point(i+1,.388),point(i+1,.309),0x25262b,M.FLAT);
     }
     b.box(u-.25,.739,.014,.116,.039,.022,0xf3a233,M.METAL);
   }
   if(side>0)return;
   // Rear double leaf with inset panes, a stainless latch and hinges.
   for(const x of [-2.791,-2.477,-2.163])b.box(x,1.358,.017,.033,1.98,.037,trim,M.METAL);
   for(const y of [.379,1.212,2.321])b.box(-2.477,y,.019,.654,.046,.042,trim,M.METAL);
   for(const k of [-1,1]){
     const x=-2.477+k*.153;
     for(const side of [-1,1])b.box(x+side*.122,1.762,.012,.042,1.092,.032,porcelain);
     for(const h of [1.326,2.209])b.box(x,h,.011,.28,.174,.031,porcelain);
     b.box(x,1.193,.056,.034,.152,.039,chrome,M.METAL);
   }
   for(const y of [.58,1.38,2.27])b.box(-2.477,y,.047,.073,.06,.028,metal,M.METAL);
 });
}
function passengerBench(b,w,n){
 // The aisle-facing seat is at +Z. Leather and piping use separate materials.
 b.box(0,.772,0,w,.457,.458,ply,M.WOOD);
 b.box(0,.566,.005,w+.025,.049,.481,chrome,M.METAL);
 b.box(0,.951,0,w+.018,.035,.476,0x593b30,M.WOOD);
 b.box(0,1.33,-.21,w,.566,.057,iron,M.METAL);
 const l=w/n;
 for(let i=0;i<n;i++){
  const x=(i-(n-1)*.5)*l;
  roundBox(b,x,1.014,.022,l-.009,.133,.507,.042,leather,M.VINYL);
  roundBox(b,x,1.361,-.148,l-.014,.483,.139,.061,leather,M.VINYL);
  for(const q of [-1,1]){
    b.box(x+q*(l*.5-.031),1.08,.04,.004,.003,.382,stitch,M.METAL);
    b.box(x+q*(l*.5-.037),1.366,-.084,.003,.314,.006,stitch,M.METAL);
  }
  b.box(x,1.593,-.126,l-.166,.004,.004,stitch,M.METAL);
 }
 for(const q of [-1,1]){
   const x=q*(w*.5+.021);
   bar(b,[x,.557,.226],[x,1.273,.226],.021);
   bar(b,[x,1.263,.227],[x,1.295,-.179],.021);
   bar(b,[x,1.306,-.198],[x,.542,-.211],.02);
   for(const z of [.224,-.193])b.ball(x,1.279,z,.023,.024,.024,chrome,M.METAL,6,4);
 }
}
function driver(b){
 const shirt=0x4993b1,hair=0x292526,skin=0xc48b69;
 b.at(.496,0,1.977,0,()=>{
   b.post(0,.556,0,.137,.517,trim,M.METAL,10);
   roundBox(b,0,1.069,-.062,.532,.17,.462,.064,trim,M.VINYL);
   roundBox(b,0,1.389,-.239,.531,.633,.16,.062,trim,M.VINYL);
   roundBox(b,0,1.699,-.221,.414,.194,.141,.051,trim,M.VINYL);
   b.post(0,1.121,0,.199,.556,shirt,M.WALL,12,.227);
   b.post(0,1.638,.028,.084,.127,skin,M.WALL,9);
   b.ball(0,1.864,.047,.121,.159,.126,skin,M.WALL,13,10);
   b.ball(0,1.947,.023,.126,.112,.12,hair,M.TARTAN,12,9);
   b.ball(0,1.86,-.031,.122,.141,.071,hair,M.TARTAN,11,8);
   b.ring(0,1.401,.443,.194,.019,trim,M.TARTAN,19,6,true);
   bar(b,[0,1.386,.468],[0,1.187,.736],.057,iron);
   b.box(0,1.38,.438,.303,.057,.041,trim,M.METAL);
   for(let q of [-1,1]){
     b.ball(q*.12,1.839,.033,.027,.046,.032,skin,M.WALL,7,5);
     b.ball(q*.048,1.883,.162,.009,.008,.007,trim,M.WALL,6,5);
     b.rod([q*.164,1.613,0],[q*.244,1.387,.166],.081,.066,shirt,M.WALL,9);
     b.rod([q*.244,1.398,.164],[q*.154,1.474,.433],.064,.038,skin,M.WALL,9);
     b.ball(q*.149,1.479,.427,.051,.065,.046,skin,M.WALL,8,6);
     b.rod([q*.132,1.136,.063],[q*.148,1.091,.454],.114,.094,trim,M.TARTAN,8);
     b.rod([q*.148,1.097,.454],[q*.149,.647,.506],.094,.058,trim,M.TARTAN,8);
   }
 });
}
function cabin(b,a){
 // Wood aisle, curved white linings, roof ribs, luggage rails and ventilation.
 b.box(0,.511,0,1.969,.064,5.648,0x8f563b,M.WOOD);
 for(let j=0;j<14;j++){
   const z=(j-6.5)*.398;
   b.floor(0,.548,z,1.971,.396,j%2?0x8f5e45:0x93634b,M.WOOD,.79);
   b.floor(0,.549,z+.196,1.978,.008,0x523d33,M.WALL);
 }
 for(let k of [-1,1]){
    for(const [z,d] of k<0?splitSides:[[0,5.668]])b.box(k*.962,.929,z,.069,.764,d,wall,M.METAL);
    // The tops of the turning tyres sit above the timber flooring.
    for(const z of [-1.788,1.788])roundBox(b,k*.893,.627,z,.192,.194,.661,.047,wall,M.METAL);
    b.box(k*.967,2.303,0,.078,.263,5.657,0x242931,M.METAL);
    for(const z of k<0?[-2.72,-2.148,.104,1.275,2.706]:[-2.644,-1.198,.155,1.562,2.641]){
      b.box(k*.946,1.711,z,.074,1.771,.081,porcelain,M.METAL);
      b.box(k*.948,2.357,z,.114,.228,.073,wall,M.METAL);
    }
    bar(b,[k*.884,1.726,-2.14],[k*.884,1.726,k<0?.058:.861],.015);
    bar(b,[k*.885,2.017,-2.14],[k*.885,2.017,k<0?.058:.861],.014);
    bar(b,[k*.459,2.34,-2.401],[k*.459,2.34,1.733],.022);
    for(const z of [-2.343,-.621,1.598]){
     b.post(k*.459,2.329,z,.019,.292,chrome,M.METAL,9);
     b.post(k*.459,2.579,z,.045,.032,chrome,M.METAL,8);
    }
    for(let i=0;i<5;i++){
     b.at(k*.901,2.302,-2.152+i*.899,-k*PI/2,()=>{
      const label=a.add('bus-icon',96,58,(c,w,h)=>{
        c.fillStyle='#114888';c.fillRect(0,0,w,h);
        c.fillStyle='white';c.arc(26,15,7,0,TAU);c.fill();
        c.fillRect(18,26,17,16);c.fillRect(11,43,34,4);
        c.fillRect(51,0,45,58);c.fillStyle='#243846';
        for(let k=0;k<6;k++)c.fillRect(58,10+k*6,22+(k%3)*3,3);
      });
      b.sign(0,0,.002,.176,.118,label);
     });
    }
 }
 for(let j=0;j<=4;j++){
   const z=-2.351+j*1.146;
   b.box(0,2.547,z,1.831,.037,.064,metal,M.METAL);
   b.box(0,2.527,z,.561,.027,.111,0xf7f2da,M.LAMP);
 }
 for(const z of [-1.445,1.292]){
   roundBox(b,0,2.536,z,.633,.155,.419,.058,wall,M.METAL);
   for(let j=0;j<6;j++)b.box(0,2.444,z+(j-2.5)*.031,.319,.026,.018,trim,M.METAL);
 }
 b.box(0,2.601,0,1.798,.072,5.705,porcelain,M.METAL);
 for(const end of [-1,1])b.box(0,2.501,end*2.781,1.992,.286,.112,wall,M.METAL);
 for(const side of [-1,1]){
   b.beam([.837*side,2.615,-2.861],[.837*side,2.615,2.861],.251,.089,wall,M.METAL);
   b.box(.971*side,2.49,0,.109,.322,5.685,wall,M.METAL);
   b.box(.904*side,2.531,0,.132,.221,5.681,wall,M.METAL);
   if(side<0)b.at(-.707,0,-1.044,PI/2,()=>passengerBench(b,2.013,2));
   else b.at(.707,0,-.581,-PI/2,()=>passengerBench(b,2.805,3));
 }
 b.at(0,0,-2.517,0,()=>passengerBench(b,1.694,2));
 b.post(.583,.54,1.276,.024,2.064,metal,M.METAL,9);
 b.post(-.77,.54,.066,.024,2.064,metal,M.METAL,9);
 b.post(-.887,.32,1.228,.027,1.295,0xf4b124,M.METAL,9);
 bar(b,[-.887,1.609,1.228],[-.544,1.609,1.228],.027,0xf4b124);
 bar(b,[.584,1.332,1.276],[-.035,1.332,1.276],.022);
 b.box(0,1.025,2.629,1.891,.561,.318,iron,M.METAL);
 b.box(0,1.304,2.605,1.968,.069,.452,0x343739,M.TARTAN);
 b.box(.432,1.341,2.591,.569,.17,.318,0x21262a,M.TARTAN);
 for(let i=0;i<4;i++){
   b.box(-.201+i*.075,1.265,2.368,.048,.034,.042,i===0?0xd84432:teal,M.LAMP);
 }
 driver(b);
}


function coachwork(b,a){
 b.box(0,.347,0,1.826,.278,5.689,0x333739,M.TARTAN);
 roundBox(b,0,2.673,0,2.106,.172,5.867,.082,porcelain,M.METAL);
 roofUnits(b);
 for(const k of [-1,1]){
   b.box(k*1.02,2.289,0,.062,.239,5.648,0x171c23,M.METAL);
   b.box(k*1.008,2.495,0,.117,.198,5.714,porcelain);
   for(const z of k<0?[-2.742,-2.148,.11,1.274,2.719]:[-2.742,-1.262,.37,2.076,2.719]){
      b.box(k*.994,1.724,z,.099,1.08,.086,trim,M.METAL);
   }
   for(const [z,d] of k<0?splitSides:[[0,5.668]]){
     b.box(k*1.005,.783,z,.104,.9,d,porcelain);
     b.box(k*1.026,.344,z,.062,.047,d,metal,M.METAL);
     b.box(k*1.023,1.24,z,.062,.053,d,trim,M.METAL);
   }
   livery(b,a,k);
   b.at(0,0,k*2.794,k>0?0:PI,()=>{
    roundBox(b,0,.735,0,2.069,.977,.258,.102,porcelain,M.FLAT);
    b.box(0,.409,.121,2.032,.089,.081,navy,M.METAL);
    b.box(0,.649,.151,.526,.158,.026,0x176348,M.METAL);
    b.box(0,1.22,.018,2.015,.097,.177,trim,M.METAL);
    b.box(0,2.319,0,2.015,.354,.137,trim,M.METAL);
    b.box(0,2.382,.082,1.076,.229,.014,0x172429,M.METAL);
    label(b,a,'校 园 巴 士',0,2.386,.099,.976,.191,{face:'Microsoft YaHei,sans-serif',bright:true,pixels:52,color:0xffdb91});
    for(const q of [-1,1]){
      b.box(q*.952,1.767,0,.109,1.347,.161,porcelain,M.WALL);
      b.box(q*.885,1.7,.062,.042,1.012,.049,trim,M.METAL);
      b.box(q*.794,.769,.136,.332,.193,.043,iron,M.METAL);
      b.box(q*.799,.782,.162,.241,.108,.031,k===1?0xffe6b5:0xd43921,M.LAMP);
      b.box(q*.911,.681,.163,.067,.052,.031,0xd58b17,M.LED);
      if(k>0){
        b.box(q*.984,1.993,.09,.259,.022,.039,iron,M.METAL);
        roundBox(b,q*1.128,1.878,.129,.148,.278,.077,.037,trim,M.TARTAN);
        b.face(q*1.128,1.882,.084,.137,.247,0xa0bac4,M.GLASS);
        bar(b,[q*.476,1.284,.137],[q*.218,1.374,.143],.014,iron,5);
        bar(b,[q*.092,1.347,.145],[q*.631,1.441,.145],.015,trim,5);
      }
    }
    if(k===1){
      for(let j=0;j<5;j++)b.box(0,.733+j*.042,.14,.994,.021,.034,iron,M.METAL);
      b.sign(0,1.053,.149,.219,.219,emblem(a),0xffffff,M.PRINT);
    }else{
      b.box(0,1.181,.129,1.923,.058,.047,navy,M.METAL);
      label(b,a,'请注意安全距离',0,.942,.144,1.204,.185,{face:'Microsoft YaHei,sans-serif',color:0x315159,pixels:44});
    }
   });
 }
 b.box(-1.021,.284,busEntry,.212,.068,1.15,iron,M.METAL);
 b.box(-1.008,.43,busEntry,.141,.073,1.078,ply,M.WOOD);
 b.box(-1.102,.451,busEntry,.056,.035,1.081,chrome,M.METAL);
 for(const k of [-1,1])b.box(-1.042,1.404,busEntry+k*.594,.081,2.153,.102,porcelain);
}
function glazing(b){
 for(const k of [-1,1]){
   b.at(0,0,2.813*k,k===1?0:PI,()=>b.face(0,1.71,0,1.842,.94,0xffffff));
   for(const [z,d] of k<0?splitSides:[[0,5.562]])b.at(k*1.014,0,z,k*PI/2,()=>b.face(0,1.709,0,d,1.034,0xffffff));
 }
}
// Three buses share these buffers. Only the wheel and door transforms change.
export function coachAssets(v){
 const glass=new T.ShaderMaterial({
   uniforms:v.shared,transparent:true,side:T.DoubleSide,depthWrite:false,
   vertexShader:`varying vec3 wp; varying vec3 wn;
   void main(){
     wp=(modelMatrix*vec4(position,1.)).xyz;wn=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*(viewMatrix*vec4(wp,1.));
   }`,
   fragmentShader:`varying vec3 wp; varying vec3 wn;
   uniform float night;
   void main(){
     vec3 dir=normalize(wp-cameraPosition);
     float fresnel=pow(1.-abs(dot(normalize(wn),dir)),3.);
     float k=gl_FrontFacing?.107:.046;
     gl_FragColor=vec4(mix(vec3(.047,.153,.189),vec3(.41,.66,.86),clamp(dir.y+.56,0.,1.))*(1.-.86*night),k+.364*fresnel);
   }`
 });
 return {
   hull:makeGeometry(b=>coachwork(b,v.assets.atlas)),interior:makeGeometry(b=>cabin(b,v.assets.atlas)),
   tyres:makeGeometry(wheelShape),door:makeGeometry(sideDoor),window:makeGeometry(glazing),glass,
   doorGlass:makeGeometry(b=>b.face(0,1.758,0,1.041,1.128,0xffffff))
 };
}
export const passengerViews=[
 {name:'前方沿途',x:-.566,z:-.526,y:1.799,look:.138,pitch:-.094},
 {name:'车厢后排',x:.254,z:1.098,y:1.784,look:-PI+.087,pitch:-.181},
 {name:'靠窗座位',x:.569,z:-1.27,y:1.803,look:-1.227,pitch:-.083}
];
function place(line,s,at){
 const a=line.at(at-1.798),b=line.at(at+1.798),p=line.at(at);
 const y0=s.floorAt(a.x,a.z).y,y1=s.floorAt(b.x,b.z).y;
 const slope=-atan2(y1-y0,hypot(b.x-a.x,b.z-a.z));
 return {x:p.x,z:p.z,y:max(s.floorAt(p.x,p.z).y-.017,(y1+y0)*.5)+.011,yaw:atan2(b.x-a.x,b.z-a.z),slope};
}
function clearance(pose,p){
 const x=p.x-pose.x,z=p.z-pose.z,c=cos(pose.yaw),s=sin(pose.yaw);
 const along=x*s+z*c;
 return {along,lateral:abs(x*c-z*s)};
}
function intersects(pose,p,extra=0){
 const {along,lateral}=clearance(pose,p);
 return sq(max(0,abs(along)-halfLength-.069))+sq(max(0,lateral-halfWidth))<sq((p.biking?.461:.346)+extra);
}
export class Shuttle {
 constructor(v,s,assets,at,index){
  this.v=v;this.s=s;this.at=at;this.index=index;
  this.speed=0;this.wait=0;this.spin=0;this.doorOpen=0;
  this.stops=stations.filter(x=>x.available).sort((a,b)=>a.at-b.at);
  this.station=null;this.next=null;
  this.mesh=new T.Mesh(assets.hull,v.mat);v.scene.add(this.mesh);this.mesh.layers.enable(1);
  const append=(g,c=v.mat)=>{
    const m=new T.Mesh(g,c);this.mesh.add(m);
    if(c===v.mat)m.layers.enable(1);
    return m;
  };
  this.inside=append(assets.interior);
  this.window=append(assets.window,assets.glass);this.window.renderOrder=3;
  this.door=append(assets.door);this.door.rotation.y=-PI/2;
  const pane=new T.Mesh(assets.doorGlass,assets.glass);
  pane.renderOrder=3;this.door.add(pane);
  this.wheels=[];
  for(const sign of [-1,1])for(const dir of [-1,1]){
    const m=append(assets.tyres);
    m.position.set(.963*sign,.346,1.788*dir);
    m.rotation.order='YXZ';m.rotation.y=sign>0?0:PI;this.wheels.push(m);
  }
  this.prompt=s.interact('shuttle',0,0,1.24,'上环校巴士',{range:4.031,shuttle:this,disabled:true});
  this.blocker=oriented(0,0,2*halfWidth,2*halfLength+.12,0,{type:'shuttle',base:0,h:shuttleHeight});
  s.movers.push(this.blocker);
  this.jumpTo(at);
 }
 jumpTo(t){
   this.at=t;this.speed=0;this.wait=.74;
   this.station=this.stops.find(o=>abs(o.at-t)<.45)||null;
   this.next=this.stops.find(p=>p.at>this.at+2.6)||this.stops[0];
   this.align();
 }
 align(pose=place(busLine,this.s,this.at)){
   Object.assign(this,pose);
   const {x,y,z,yaw,slope}=pose;
   const c=cos(yaw),sn=sin(yaw),sx=sin(slope);
   this.mesh.position.set(x,y,z);
   this.mesh.rotation.set(slope,yaw,0,'YXZ');
   // At a banked bend the two wheels on an axle meet different heights.
   // Follow each tyre contact without rolling the camera or cabin.
   const cp=cos(slope);
   for(const wheel of this.wheels){
     const p=wheel.position,along=p.z*cp;
     const pavement=this.s.floorAt(x+c*p.x+sn*along,z-sn*p.x+c*along).y;
     p.y=.342+clamp((pavement-y+p.z*sx)/cp,-.15,.15);
     wheel.rotation.x=this.spin*(p.x>0?1:-1);
   }
   this.door.position.set(-1.019-.147*min(1,this.doorOpen*7),0,busEntry-this.doorOpen*1.119);
   Object.assign(this.blocker,oriented(x,z,2*halfWidth,2*halfLength+.12,yaw,{h:y+shuttleHeight+abs(sx)*halfLength,base:y-.29-abs(sx)*halfLength}));
   this.v.shared.shuttleCover.value[this.index].set(x,y,z,shuttleHeight);
   this.v.shared.shuttleDir.value[this.index].set(c,-sn,sx,cp);
 }
 update(dt,player,fleet){
   const onboard=player?.bus===this;
   const next=this.next;
   const len=busLine.length,range=next?((next.at-this.at+len)%len):100;
   let distance=99;
   const watch=player&&!player.bus&&hypot(player.x-this.x,player.z-this.z)<15.2;
   if(watch){
     const {along,lateral}=clearance(this,player);
     if(along>.13&&lateral<halfWidth+(player.biking?.972:.748))distance=max(0,along-halfLength-.893);
   }
   for(const other of fleet)if(other!==this)distance=min(distance,max(0,(other.at-this.at+len)%len-8.38));
   const desired=this.wait>0?0:min(8.88,Math.sqrt(6.828*range),Math.sqrt(distance*10.12));
   this.speed+=clamp(desired-this.speed,-dt*7.46,dt*2.82);
   this.wait=max(0,this.wait-dt);
   this.doorOpen=ease(this.doorOpen,this.station&&this.wait>.58?1:0,9,dt);
   let pose;
   if(dt>0&&this.wait<=0){
     const arrive=next&&range<=max(.187,this.speed*dt)&&distance>range;
     const step=arrive?range:min(this.speed*dt,distance);
     const at=arrive?next.at:(this.at+step)%len;
     pose=place(busLine,this.s,at);
     if(watch&&intersects(pose,player,.01)){
       this.speed=0;pose=null;
     }else{
       this.at=at;
       this.spin=(this.spin+step/.342)%TAU;
       if(arrive){
         this.station=next;this.speed=0;this.wait=onboard?2.52:4.6;
         this.next=this.stops[(this.stops.indexOf(next)+1)%this.stops.length];
       }else this.station=null;
     }
   }
   this.align(pose||undefined);
   const p=this.v.camera.position,d=sq(this.x-p.x)+sq(this.z-p.z);
   this.mesh.visible=onboard||d<sq(246);this.inside.visible=onboard||d<sq(54);
   Object.assign(this.prompt,{x:this.x,z:this.z,y:this.y+1.3,disabled:onboard||this.speed>2.76});
 }
}

