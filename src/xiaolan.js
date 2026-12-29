import {M,norm} from './geo.js';
import {PI,TAU,sin,cos,min,max,clamp,lerp} from './math.js';
import {schoolMark} from './ornament.js';

// 小蓝1/2: the two sides of the same campus e-bike. Local +X is forward,
// +Z is the rider's right. Both tyres touch y=0, including at the low LOD.
export const axle=.543;
const blue=0x0a8ed0,cyan=0x25baff,ice=0xf1f2ec,seat=0x222327;
const tyre=0x191b20,rubber=0x292b31,steel=0x999c9d,ink=0x171a1e,amber=0xffae1c;
const pipe=(b,p,q,r=.012,c=ink,n=7)=>b.rod(p,q,r,r,c,M.METAL,n,false);
function bend(b,points,r,c,n=7){
 for(let i=1;i<points.length;i++)pipe(b,points[i-1],points[i],r,c,n);
}

// Loft rounded sections [height, back, front, half-width]. The straight
// side panels keep their flat normals and take the school and rental marks.
function body(b,rows,c,m=M.METAL,detail=true,round=.42){
 const steps=detail?3:1;
 const ring=([y,l,r,w])=>{
   const radius=min(w,(r-l)*.5)*round,p=[];
   for(let corner=0;corner<4;corner++){
     const x=corner<2?r-radius:l+radius;
     const z=corner===0||corner===3?w-radius:radius-w;
     for(let i=0;i<=steps;i++){
       const a=(corner+i/steps)*PI*.5;
       p.push([[x+sin(a)*radius,y,z+cos(a)*radius],sin(a),cos(a)]);
     }
   }
   return p;
 };
 const sections=rows.map(ring);
 for(let k=1;k<sections.length;k++){
   const low=sections[k-1],high=sections[k];
   const N=low.map(([p,nx,nz],i)=>{
     const q=high[i][0],dy=q[1]-p[1];
     return norm(nx*dy,(p[0]-q[0])*nx+(p[2]-q[2])*nz,nz*dy);
   });
   for(let i=0;i<low.length;i++){
     const j=(i+1)%low.length;
     b.quad(low[i][0],low[j][0],high[j][0],high[i][0],c,m,undefined,[N[i],N[j],N[j],N[i]]);
   }
 }
 for(const index of [0,rows.length-1]){
   const p=sections[index],top=index>0;
   for(let i=1;i<p.length-1;i++)b.tri(p[0][0],p[top?i:i+1][0],p[top?i+1:i][0],c,m);
 }
}

function decals(a,school){
 return a.add('xiaolan-'+(school?'hnust':'roam'),256,222,(g,w)=>{
   g.textAlign='center';
   if(school){
     schoolMark(g,128,78,74);
     g.fillStyle='#213464';g.font='bold 37px STXingkai,KaiTi,serif';
     g.fillText('湖南科技大学',128,190,w-4);
     g.font='13px Georgia';g.fillText('Hunan University of Science and Technology',128,211,w-6);
   }else{
     g.fillStyle='#56952e';g.beginPath();g.moveTo(70,78);g.quadraticCurveTo(62,18,159,16);
     g.lineTo(197,14);g.quadraticCurveTo(186,105,96,103);g.fill();
     g.fillStyle='#2466a1';g.beginPath();g.ellipse(122,82,69,40,-.36,.15,4.4);g.fill();
     g.strokeStyle='#faf6ec';g.lineWidth=9;g.beginPath();g.moveTo(145,34);g.lineTo(105,84);g.lineTo(153,84);g.stroke();
     g.fillStyle='#1d2631';g.font='italic 900 62px Microsoft YaHei,sans-serif';g.fillText('荣易行',126,181,229);
     g.font='italic bold 22px Arial';g.fillText('RONG YI TRAVEL',128,208,w-16);
   }
 });
}

// Diamond quilting is drawn once into the existing atlas. Every muff uses
// the same patch, including the pair on the first-person handlebars.
function quilt(a){
 return a.add('xiaolan-quilt',384,512,(g,w,h)=>{
   g.fillStyle='#18b9fa';g.fillRect(0,0,w,h);
   g.save();g.scale(w/6,h/8);
   for(let i=-2;i<=8;i++)for(let j=-2;j<=18;j++){
     const x=i+(j%2)*.5,y=j*.5;
     const puff=g.createRadialGradient(x,y-.12,.01,x,y,.56);
     puff.addColorStop(0,'#38c8ff');puff.addColorStop(.75,'#1fb8f6');puff.addColorStop(1,'#129ad7');
     g.beginPath();g.moveTo(x,y-.5);g.lineTo(x+.5,y);g.lineTo(x,y+.5);g.lineTo(x-.5,y);g.closePath();
     g.fillStyle=puff;g.fill();g.strokeStyle='#129cdb';g.lineWidth=.028;g.stroke();
     g.strokeStyle='#0b75aa';g.lineWidth=.012;g.setLineDash([.037,.031]);g.stroke();g.setLineDash([]);
   }
   g.restore();
 });
}
function mitt(b,a,k){
 const uv=quilt(a),segments=16;
 // The cuff is wider than the nose. Its opening tips up towards the rider.
 const rows=[[.214,1.091,.095,.094,.318],[.243,1.083,.093,.093,.316],[.305,1.067,.082,.084,.309],
             [.377,1.067,.081,.086,.294],[.438,1.067,.077,.073,.287],[.486,1.065,.041,.051,.28],[.498,1.066,.004,.017,.278]];
 const p=(idx,j,dr=0)=>{
   const [x,y,h,w,z]=rows[idx],t=TAU*j/segments,dy=cos(t)*(h+dr);
   return [x+dy*max(0,.49-idx*.16),y+dy,k*(z+sin(t)*(w+dr))];
 };
 const normal=(i,j)=>norm(i>3?(i-3)*.55:i===0?-.28:0,cos(TAU*j/segments),k*sin(TAU*j/segments));
 for(let j=0;j<segments;j++){
   for(let i=1;i<rows.length;i++){
     const [u,v,w,h]=uv,s=u+w*(i-1)/6,t=u+w*i/6,lo=v+h*j/segments,hi=v+h*(j+1)/segments;
     const xyz=[p(i-1,j),p(i-1,j+1),p(i,j+1),p(i,j)];
     const n=[normal(i-1,j),normal(i-1,j+1),normal(i,j+1),normal(i,j)];
     const tex=[s,lo,s,hi,t,hi,t,lo];
     if(k<0){xyz.reverse();n.reverse();tex.splice(0,8,t,lo,t,hi,s,hi,s,lo)}
     b.quad(...xyz,0xffffff,M.PRINT,tex,n);
   }
   const inside=[p(0,j),p(2,j,-.009),p(2,j+1,-.009),p(0,j+1)];
   const [u,v,w,h]=uv,lo=v+h*j/segments,hi=v+h*(j+1)/segments;
   b.quad(...inside,0x97a9b5,M.PRINT,[u,lo,u+w*.34,lo,u+w*.34,hi,u,hi],[-1,0,0]);
   b.tri(p(2,j,-.009),[.38,1.076,k*.31],p(2,j+1,-.009),0x29363f,M.FLAT,undefined,[-1,0,0]);
   b.tri(p(6,j),p(6,j+1),[.499,1.066,k*.278],cyan,M.FLAT,undefined,[1,0,0]);
   pipe(b,p(0,j),p(0,j+1),.0055,ink,5);
 }
 b.rod([.307,1.054,k*.189],[.285,1.068,k*.385],.023,.023,ink,M.METAL,10);
 for(let l=0;l<8;l++)pipe(b,[.297,1.061,k*(.263+l*.013)],[.296,1.061,k*(.267+l*.013)],.0245,0x282d31,9);
}
function topFace(b,x,y,z,w,d,uv,m=M.PRINT){
 const [u,v,s,t]=uv;
 b.quad([x-d/2,y,z-w/2],[x-d/2,y,z+w/2],[x+d/2,y,z+w/2],[x+d/2,y,z-w/2],0xffffff,m,[u,v,u+s,v,u+s,v+t,u,v+t]);
}

function tag(a){
 return a.add('xiaolan-sticker',100,108,(g,w,h)=>{
   g.fillStyle='#ffd453';g.fillRect(0,0,w,h);
   g.fillStyle='#1f2731';g.font='bold 15px Microsoft YaHei';g.textAlign='center';g.fillText('校园小蓝',50,18);
   g.fillStyle='#ffffff';g.fillRect(9,23,82,80);
   g.fillStyle='#142430';
   // Printed texture only, no external content.
   for(let i=0;i<19;i++)for(let j=0;j<18;j++)if(sin(i*51+j*26+i*j)>.09)g.fillRect(12+i*4,26+j*4,4,4);
   for(const [x,y] of [[11,25],[66,25],[11,77]]){
     g.fillRect(x,y,22,22);
     g.fillStyle='white';g.fillRect(x+4,y+4,14,14);g.fillStyle='#142430';g.fillRect(x+7,y+7,8,8);
   }
 });
}

function consoleShell(b,a,detail,display){
 if(!detail){
   b.ball(.355,1.052,0,.107,.074,.255,ice,M.METAL,8,4);
   b.box(.356,1.099,0,.134,.052,.393,ink,M.FLAT);
   pipe(b,[.336,1.042,-.318],[.336,1.042,.318],.024,rubber,6);
   for(const k of [-1,1])b.ball(.352,1.071,k*.303,.145,.092,.09,cyan,M.FLAT,8,4);
   return;
 }
 body(b,[[.971,.32,.421,.135],[1.002,.282,.449,.208],[1.074,.263,.451,.223],[1.096,.277,.441,.205]],ice,M.METAL,true,.77);
 body(b,[[1.065,.26,.354,.22],[1.099,.254,.43,.212],[1.115,.26,.422,.194],[1.122,.27,.412,.181]],rubber,M.FLAT,true,.92);
 body(b,[[1.122,.287,.381,.109],[1.128,.292,.376,.103]],0x101e26,M.METAL,true,.79);
 body(b,[[1.019,.437,.46,.091],[1.067,.436,.463,.114],[1.075,.432,.458,.095]],ink,M.METAL,true,.95);
 b.at(.464,1.049,0,PI/2,()=>{
   b.face(0,0,0,.136,.028,0xe4fbff,display?M.LAMP:M.FLAT);
   for(const k of [-1,1])b.face(.086*k,0,0,.018,.024,0xffb542,M.METAL);
 });
 topFace(b,.381,1.123,.145,.053,.055,tag(a));
 topFace(b,.386,1.123,-.151,.056,.018,a.text('注意安全',{fg:'#202e38',bg:'#f4d66b',font:'Microsoft YaHei',h:25}));
 for(const k of [-1,1]){
   pipe(b,[.361,1.053,k*.174],[.335,1.056,k*.283],.032,tyre,10);
   mitt(b,a,k);
 }
 if(display)meter(b,a,display);
}

// The digits share the cockpit draw call. Only the fourteen coloured quads
// change, and only when the speed rounded in the HUD has changed.
function meter(b,a,display){
 const coords=[[-1,1,1,1],[1,1,1,0],[1,0,1,-1],[1,-1,-1,-1],[-1,-1,-1,0],[-1,0,-1,1],[-1,0,1,0]];
 display.offset=b.mesh.count;
 for(const z of [-.028,.006])for(const [x1,y1,x2,y2] of coords){
   b.floor(.334+(y1+y2)*.014,1.13,z+(x1+x2)*.006,y1===y2?.006:.026,x1===x2?.005:.023,0x81edff,M.LAMP);
 }
 topFace(b,.323,1.13,.054,.05,.024,a.text('km/h',{h:42,font:'Arial',fg:'#a6d7ea'}),M.SCREEN);
 for(let i=0;i<4;i++)b.floor(.32+i*.011,1.13,-.072,.007,.015,0x44bd98,M.LAMP);
 b.floor(.362,1.13,-.072,.003,.008,0x44bd98,M.LAMP);
}
const digitMask=[63,6,91,79,102,109,125,7,127,111];
export function speedReadout(geometry,display,speed){
 const value=clamp(Math.round(speed*3.6),0,99);
 if(display.speed===value)return;
 display.speed=value;
 const attr=geometry.attributes.dye;
 for(let i=0;i<2;i++){
   const bits=digitMask[i?value%10:Math.floor(value/10)];
   for(let j=0;j<7;j++){
     const k=display.offset+4*(i*7+j),lit=bits&(1<<j);
     for(let v=0;v<4;v++)attr.setXYZ(k+v,lit?.42:.032,lit?.82:.058,lit?.91:.073);
   }
 }
 attr.clearUpdateRanges();attr.addUpdateRange(display.offset*4,14*4*4);attr.needsUpdate=true;
}

function front(b,a,detail,display=null){
 // Curved step-through apron with a dark liner.
 body(b,[[.135,.232,.324,.16],[.235,.249,.378,.189],[.583,.358,.511,.175],[.82,.33,.492,.172],[.938,.307,.424,.134]],blue,M.METAL,detail,.56);
 body(b,[[.156,.22,.334,.186],[.261,.225,.301,.194],[.585,.333,.426,.181],[.828,.302,.408,.173],[.955,.298,.398,.138]],rubber,M.FLAT,detail,.57);
 pipe(b,[.386,.884,0],[.363,1.03,0],.066,tyre,9);
 if(detail){
   b.rod([.314,.803,0],[.291,.843,0],.043,.04,ink,M.METAL,10);
   b.at(.3,.868,0,-PI/2,()=>b.sign(0,0,0,.045,.052,tag(a)));
   for(const k of [-1,1]){
     pipe(b,[.387,.946,k*.082],[.427,.827,k*.138],.007,ink,6);
     b.ball(.316,.81,k*.096,.011,.011,.011,0x14181e,M.METAL,6,4);
   }
 }
 // Lockable oval basket, lid, raised lip and moulded vents.
 body(b,[[.607,.492,.707,.142],[.648,.483,.762,.18],[.796,.452,.795,.207]],0x1d2128,M.FLAT,detail,.76);
 body(b,[[.79,.448,.799,.21],[.831,.447,.802,.212],[.853,.476,.775,.195]],0x32363e,M.FLAT,detail,.72);
 if(detail){
   body(b,[[.802,.445,.805,.213],[.818,.445,.805,.213]],ink,M.METAL,true,.71);
   for(const k of [-1,1]){
     for(let i=0;i<4;i++)b.box(.538+i*.054,.722,k*.194,.018,.096,.011,ink,M.METAL);
     b.rod([.532,.605,k*.109],[.472,.682,k*.107],.018,.019,ink,M.METAL,7);
   }
   b.at(.795,.734,0,PI/2,()=>{
    for(let j=-3;j<=3;j++)b.box(j*.033,0,-.007,.022,.091,.01,ink,M.FLAT);
    b.box(0,.071,.011,.13,.035,.012,0x333439,M.METAL);
   });
   topFace(b,.631,.854,0,.111,.052,a.text('骑行请戴头盔',{h:38,font:'Microsoft YaHei',bg:'#eaece6',fg:'#273336'}));
 }
 consoleShell(b,a,detail,display);
}
function guard(b,x,front,detail){
 const n=detail?14:6;
 // Wrap a slightly crowned cross-section around the tyre.
 const at=(i,j)=>{
   const a=lerp(front?.15:-.42,front?2.51:2.13,i/n);
   const r=.262+.019*(1-j*j);
   return [x+(front?1:-1)*r*cos(a),.222+r*sin(a),.086*j];
 };
 for(let i=0;i<n;i++){
   for(let j=-1;j<1;j+=detail?.5:1){
     const k=j+(detail?.5:1);
     const p=[at(i,j),at(i+1,j),at(i+1,k),at(i,k)];
     const N=(i,j)=>{
       const a=lerp(front?.15:-.42,front?2.51:2.13,i/n);
       return norm(front?cos(a):-cos(a),sin(a),j*.54);
     };
     const normals=[N(i,j),N(i+1,j),N(i+1,k),N(i,k)];
     b.quad(...(front?p:p.reverse()),blue,M.METAL,undefined,front?normals:normals.reverse());
   }
   for(const k of [-1,1]){
     const p=at(i,k),q=at(i+1,k);
     b.quad(p,q,[q[0],q[1]-.055,q[2]],[p[0],p[1]-.055,p[2]],blue,M.METAL,undefined,[0,0,k]);
   }
 }
 if(!front){
  b.box(-.82,.245,0,.049,.13,.168,blue,M.METAL);
  b.box(-.847,.287,0,.021,.061,.116,0xa81922,M.METAL);
  b.beam([-.813,.201,0],[-.861,.103,0],.178,.029,blue,M.METAL);
 }
}
function wheels(b,detail){
 for(const dir of [-1,1]){
   const x=dir*axle,n=detail?24:12;
   b.ring(x,.22,0,.169,.051,tyre,M.TARTAN,n,detail?8:5,true);
   if(detail){
     b.ring(x,.22,0,.139,.022,0x353a3d,M.METAL,20,5,true);
     for(let j=0;j<6;j++){
       const angle=j*PI/3;
       b.beam([x,.22,0],[x+.142*cos(angle),.22+.142*sin(angle),.004],.024,.026,0x41484b,M.METAL);
     }
   }
   const r=dir>0?.072:.102;
   b.rod([x,.22,-.061],[x,.22,.061],r,r,0x404448,M.METAL,n);
   b.rod([x,.22,-.108],[x,.22,.108],.024,.024,steel,M.METAL,7);
   guard(b,x,dir>0,detail);
 }
 for(const k of [-1,1]){
   pipe(b,[axle,.22,.094*k],[.482,.508,k*.089],.028,rubber);
   pipe(b,[.48,.504,k*.089],[.45,.637,k*.083],.018,steel);
   const z=k*.113;
   b.beam([-.59,.231,z],[-.139,.231,z],.048,.114,blue,M.METAL);
   b.beam([-.649,.342,z],[-.553,.219,z],.057,.05,blue,M.METAL);
   b.beam([-.565,.235,z],[-.577,.404,z],.043,.108,0x30333a,M.FLAT);
   pipe(b,[-.396,.235,z],[-.427,.536,z],.029,tyre);
   if(!detail)continue;
   for(let j=0;j<8;j++)b.post(-.398-.003*j,.264+.027*j,z,.036,.013,0x393c43,M.METAL,8);
   for(const x of [-.53,-.368,-.208])b.rod([x,.225,k*.132],[x,.225,k*.14],.012,.012,ink,M.METAL,6);
   const t=k*.206;
   pipe(b,[-.139,.261,0],[-.139,.261,t],.015,tyre);
   pipe(b,[-.139,.261,t],[-.139+.116*k,.216,t],.012,ink);
   b.box(-.139+.116*k,.217,t*1.18,.056,.027,.107,tyre,M.FLAT);
   b.box(-.139+.116*k,.217,t*1.18,.058,.014,.071,amber,M.METAL);
 }
 // Side stand, behind the left pedal.
 pipe(b,[-.193,.205,-.119],[-.314,.012,-.236],.014,tyre);
 b.box(-.314,.011,-.236,.058,.021,.032,tyre,M.METAL);
}

function saddle(b,a,detail){
 // Black chassis, white tapered battery cover and a silver insulated saddle.
 body(b,[[.118,-.246,.268,.167],[.2,-.298,.321,.191],[.25,-.317,.291,.195]],rubber,M.FLAT,detail);
 body(b,[[.154,-.32,-.12,.142],[.283,-.412,-.03,.161],[.56,-.466,-.094,.18]],0x202228,M.FLAT,detail);
 body(b,[[.31,-.388,-.324,.181],[.434,-.551,-.169,.198],[.52,-.557,-.076,.198],[.681,-.545,-.082,.198]],ice,M.METAL,detail,.46);
 body(b,[[.674,-.534,-.093,.195],[.696,-.549,-.087,.199],[.773,-.532,-.105,.188],[.791,-.477,-.151,.156]],seat,M.FLAT,detail,.78);
 body(b,[[.688,-.363,-.175,.202],[.763,-.444,-.147,.194],[.803,-.514,-.124,.18],[.828,-.46,-.179,.114]],0xc7c9c5,M.METAL,detail,.72);
 b.box(-.552,.586,0,.026,.057,.244,0x521c24,M.METAL);
 b.box(-.569,.589,0,.012,.023,.23,0xad1b2e,M.METAL);
 for(const k of [-1,1]){
   const z=k*.205;
   bend(b,[[-.386,.677,z],[-.517,.677,z],[-.566,.705,z],[-.676,1.031,z*.94],[-.686,1.073,z*.87],[-.69,1.09,z*.73]],.015,ink);
   if(!detail)continue;
   b.box(-.451,.59,.195*k,.105,.045,.012,0x351924,M.METAL);
   b.box(-.451,.59,.202*k,.101,.019,.005,0x951723,M.METAL);
   b.at(-.311,.535,.2*k,k>0?0:PI,()=>b.sign(0,0,.002,.217,.188,decals(a,k>0)));
 }
 for(const [x,y,w] of [[-.594,.798,.199],[-.651,.96,.194],[-.69,1.09,.151]])pipe(b,[x,y,-w],[x,y,w],.015,ink,8);
 if(detail){
   for(let i=0;i<7;i++)b.box(-.027+.036*i,.251,0,.007,.006,.258,0x42454a);
   for(const k of [-1,1])b.box(.083,.25,k*.159,.254,.008,.008,0x53555b);
   b.box(-.62,.79,0,.017,.063,.112,0x234b64,M.METAL);
   b.at(-.63,.79,0,-PI/2,()=>b.sign(0,0,0,.1,.042,a.text('小蓝',{h:36})));
 }
}

export function xiaolan(b,a,detail=true){
 wheels(b,detail);saddle(b,a,detail);front(b,a,detail);
}

export function rideBars(b,a,display){
 // The same fairing, basket, grips and quilted covers as the parked model.
 b.at(0,-1.455,-.32,PI/2,()=>{
   front(b,a,true,display);
   saddle(b,a,true);
 });
}
export function parkBlue(s,x,y,z,yaw){
 const item=s.instance('bikeBlue',x,y,z,yaw);
 s.obstacle(x,z,1.69,.569,yaw,y+1.16,y-.055,'bike');
 s.reserve(x,z,1.88,.769,yaw,'bikes');
 s.shadow(x,z,1.891,.78,.59,yaw,.32,true);
 return item;
}

