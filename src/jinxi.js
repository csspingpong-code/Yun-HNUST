import {PI,TAU,sin,cos,ceil,hypot,lerp,tint,rng} from './math.js';
import {M} from './geo.js';
import {solid,plot,deck,anchor} from './space.js';
import {stair,plaza,label,planter,iron} from './craft.js';
import {glass,markBuilding,parkRow} from './architecture.js';
import {condenser} from './yifu.js';
import {addTree} from './flora.js';
import {jinxi,jinxiGrade,landY} from './levels.js';
import {avenueX} from './plan.js';

const {west,east,north,front,base,stairX,run,rampEnd,roadZ,bankStart}=jinxi;
const street=.135,lower=base+.074;
const white=0xe8e7e1,charcoal=0x333942,blueGlass=0x304853,aluminium=0xb5bdba;
const bronze=0x9e5b2d,gold=0xedbf64,metal=0xd3d5cf,road=0x737477;
const hei='Microsoft YaHei,sans-serif';
function letters(b,a,text,x,y,z,w,h,color=white,pixels=52,face=hei){
 b.detail(()=>label(b,a,text,x+.022,y-.028,z-.017,w,h,{color:0x352b28,face,pixels}));
 label(b,a,text,x,y,z,w,h,{color,face,pixels,bright:true});
}

// Thin balusters on the sloping landings. Every span has a solid rail,
// including the corner where the high road turns along the retaining wall.
function balustrade(b,s,p,q,black=false){
 const [x,y,z]=p,[u,v,w]=q,len=hypot(u-x,w-z);
 const count=ceil(len/(black?2.35:1.56)),color=black?0x394444:metal,mat=black?M.METAL:M.CHROME;
 const at=(t,h)=>[lerp(x,u,t),lerp(y,v,t)+h,lerp(z,w,t)];
 for(const h of [.17,.88,1.06])b.beam(at(0,h),at(1,h),.065,h>1?.083:.042,color,mat);
 for(let i=0;i<=count;i++){
   const t=i/count;
   b.box(...at(t,.511),.091,1.11,.091,color,mat);
   if(i===count)continue;
   const d=(i+1)/count;
   const point=f=>b.world(lerp(x,u,f),lerp(z,w,f));
   s.wall(point(t),point(d),.097,b.frame.y+lerp(y,v,(t+d)/2)+1.08,b.frame.y+Math.min(y,v)-.26);
   b.detail(()=>{
     const bars=ceil(len/count/.184);
     for(let j=1;j<bars;j++)b.box(...at(t+j/bars/count,.53),.025,.733,.032,color,mat);
   });
 }
}
function sunkenLane(b,s){
 // The footprint is removed from the land plane in levels.js. Draw only
 // the exposed road and banks here, with matching stations on both edges.
 const surface=(x,x1,z,z1,y0,y1,c,m)=>{
  // The bank lip must land on the terrain cut, not the raised asphalt.
  const line=(u,v,y)=>[u,lerp(landY,jinxiGrade(u)+.074,y),v];
  const quad=[line(x,z1,y1),line(x1,z1,y1),line(x1,z,y0),line(x,z,y0)];
  b.quad(...quad,c,m,quad.flatMap(([a,,d])=>[a,-d]));
 };
 const curve=[east];
 for(let x=east+1.4;x<rampEnd-.5;x+=1.4)curve.push(x);
 curve.push(rampEnd);
 for(let i=1;i<curve.length;i++){
  const x=curve[i-1],u=curve[i],h=t=>jinxiGrade(t)+.084;
  surface(x,u,562.1,568,1,1,road,M.ROAD);
  surface(x,u,557,562.1,1,1,0x879443,M.LAWN);
  surface(x,u,551,557,0,1,0x8ba150,M.LAWN);
  surface(x,u,568,573,1,0,0xa2ae61,M.LAWN);
  for(const z of [562.1,567.88])b.beam([x,h(x),z],[u,h(u),z],.185,.084,white,M.GRANITE);
 }
 surface(bankStart,east,568,573,1,0,0xa2ae61,M.LAWN);
 // Close the short vertical threshold at the end of the ramp.
 for(const [z,z1,h,h1,m,c] of [[551,557,landY,.074,M.LAWN,0x8ba150],[557,562.1,.074,.074,M.LAWN,0x879443],
    [562.1,568,.074,.074,M.ROAD,road],[568,573,.074,landY,M.LAWN,0xa2ae61]]){
   b.quad([rampEnd,landY-.016,z1],[rampEnd,landY-.016,z],[rampEnd,h,z],[rampEnd,h1,z1],c,m,[z1,0,z,0,z,h-landY,z1,h1-landY]);
 }
 // Drop from the west entrance to the tea shop. The splayed corner
 // follows the curved pavement, leaving the bus route at its original grade.
 b.poly([[stairX,front],[east,front],[east,568],[west,568],[stairX,565.76]],lower,road,M.ROAD);
 const flat=s.deck((east+stairX)/2,562.5,east-stairX,11,0,lower);
 flat.edge=[[stairX,front],[east,front],[east,568],[west,568],[stairX,565.76]];
 s.deck((east+rampEnd)/2,562.5,rampEnd-east,11,0,(_,x)=>jinxiGrade(x+(east+rampEnd)/2)+.074);
 s.reserve(588.75,562,82.5,22,0,'lawn');
 s.reserve((stairX+rampEnd)/2,562.5,rampEnd-stairX,11,0,'paving').edge=
   [[stairX,front],[east,front],[east,562.15],[rampEnd,562.15],[rampEnd,568],[west,568],[stairX,565.76]];
 const sw=[stairX,565.76],se=[west,568];
 for(const [p,q] of [[[stairX,front],sw],[sw,se],[se,[bankStart,568]]]){
   const [x,z]=p,[u,v]=q,span=hypot(x-u,z-v);
   b.beam([x,base*.5,z],[u,base*.5,v],.192,-base+.3,0x958f80,M.CONCRETE);
   b.beam([x,.114,z],[u,.114,v],.253,.134,0xd7d0c4,M.GRANITE);
   s.wall(p,q,.21,.14,base-.3,'retaining');
   balustrade(b,s,[x,.178,z],[u,.178,v],x>=west);
   if(x===west){
     for(let d=2;d<span;d+=4.15)b.box(x+d,base*.49,v-.159,.24,3.24,.22,0x827f75,M.CONCRETE);
   }
 }
 // Exposed ends of the sloping embankments where they meet the shop
 // and the long retaining wall.
 b.tri([bankStart,.08,568],[bankStart,.08,573],[bankStart,lower,568],0x908d82,M.CONCRETE,[0,3.2,5,3.2,0,0]);
 s.wall([bankStart,568],[bankStart,573],.12,.183,base-.18,'retaining');
 balustrade(b,s,[bankStart,.135,568],[bankStart,.135,573],true);
 balustrade(b,s,[bankStart,lower,567.87],[east,lower,567.87],true);
 b.box((bankStart+east)/2,lower+.079,567.91,east-bankStart,.194,.218,0x97917f,M.GRANITE);
 const x=(stairX+west)/2;
 stair(b,s,x,front,west-stairX,run,street-lower,21,0xaba79c,false,lower);
 balustrade(b,s,[west-.106,street,front],[west-.106,lower,front+run]);
 balustrade(b,s,[stairX+.14,street,front],[stairX+.14,lower,front+run]);
 // Keep the approach to the stairs clear of parked scooters.
 const upper=[[535.03,542.2],[551.1,542.2],[551.1,557],[547.5,557],[547.5,565.76],[545.24,564.38],[537.81,558.42],[535.36,551.4]];
 b.poly(upper,street,road,M.ROAD);
 s.deck(543.4,554,15.64,24,0,street).edge=upper;
 s.reserve(543.4,553.9,15.7,24.2,0,'paving').edge=upper;
 plaza(b,s,550.17,550.1,1.7,13.78,0xc8bdad,M.TILE,.18,false);
 for(const z of [557.9,567.64])b.floor(570.2,lower+.012,z,38.25,.092,0xc7a75d,M.LINE);
 plaza(b,s,570.2,557.76,38.36,1.49,0xb2a99c,M.TILE,lower+.107,false);
 b.box(570.2,lower+.052,558.5,38.41,.119,.136,0xc4bfb8,M.GRANITE);
 // The lower drive has its own edge drain and parking dashes.
 for(let x=563.7;x<589;x+=2.6){
   b.box(x,lower+.009,558.72,.72,.012,.211,0x474e4d,M.METAL);
   b.detail(()=>{for(let j=-4;j<=4;j++)b.floor(x+j*.072,lower+.018,558.72,.019,.158,aluminium,M.METAL)},2);
 }
 for(const dx of [560.1,572.6,585.55]){
   for(const i of [-1,1])b.floor(dx+i*1.89,lower+.017,560.05,.074,2.45,0xd3b260,M.LINE);
   b.floor(dx,lower+.017,561.27,3.84,.077,0xd3b260,M.LINE);
 }
 for(const [x,z,count,angle] of [[560.2,560,2,2.8],[572.67,559.91,3,3.44],[585.21,560.18,2,3.51],[581.98,566.67,3,.2]])
  parkRow(b,s,x,lower,z,count,angle,1.07,x===572.67||x>580);
}

// Vertical timber sun battens frame the white shop lettering. A single
// continuous board carries the silhouette at longer viewing distances.
function shopBoard(b,x,y,z,w,h,timber=bronze){
 b.box(x,y,z,w,h,.27,tint(timber,.66),M.WOOD);
 for(const k of [-1,1])b.box(x,y+k*h*.487,z,w+.01,.058,.377,charcoal,M.METAL);
 b.detail(()=>{
   const count=ceil(w/.104);
   for(let i=0;i<count;i++)b.box(x+w*((i+.5)/count-.5),y,z+.15,w*.748/count,h-.071,.063,tint(timber,1-(i%4)*.035),M.WOOD);
 });
}
function awning(b,x,z,w,color){
 const l=x-w/2,r=x+w/2,d=z+1.78;
 b.quad([l,.28,d],[r,.28,d],[r,.682,z],[l,.682,z],color,M.AWNING,[0,0,w,0,w,1.8,0,1.8]);
 b.box(x,.237,d,w,.124,.044,color,M.WALL);
 for(const u of [l+.038,r-.038]){
   b.beam([u,.17,d],[u,.627,z],.053,.059,aluminium,M.METAL);
   b.beam([u,.187,d-.11],[u,-.828,z],.039,.038,iron,M.METAL);
 }
 b.detail(()=>{
   const n=ceil(w/.229);
   for(let i=0;i<n;i++){
     const u=l+w*i/n,v=l+w*(i+1)/n;
     b.quad([u,.179,d],[u+(v-u)*.29,.11,d],[u+(v-u)*.71,.11,d],[v,.179,d],color,M.WALL);
   }
   b.box(x,.514,z+.254,w*.78,.032,.082,0xffefc1,M.LAMP);
 });
}
function drinksPoster(a){
 return a.add('jinxi:oolong',100,160,(g,w,h)=>{
   g.fillStyle='#07533f';g.fillRect(0,0,w,h);
   g.strokeStyle='#f7cb81';g.lineWidth=2;g.strokeRect(4,4,w-8,h-8);
   g.translate(50,65);g.rotate(.24);
   g.fillStyle='#e2a452';g.beginPath();g.moveTo(-21,-29);g.lineTo(-14,31);g.lineTo(14,31);g.lineTo(21,-29);g.fill();
   g.fillStyle='#faefcf';g.fillRect(-23,-33,46,6);g.fillRect(3,-50,4,20);
   g.fillStyle='#54382d';for(let i=0;i<11;i++){g.beginPath();g.arc(-10+i%5*5,26-Math.floor(i/5)*5,2.3,0,TAU);g.fill()}
   g.rotate(-.24);g.fillStyle='#fff3d8';g.textAlign='center';g.font='bold 16px '+hei;g.fillText('一 杯 好 茶',0,59,86);
   g.font='11px Georgia';g.fillText('A LITTLE TEA',0,74,84);
 });
}
const shops=[
 ['1 點點',6],['霸碗',4.5],['图文快印',3],['山东杂粮煎饼',4.2],['金陵灌汤小笼包',4.5],
 ['律食魔方',4.2],['精益眼镜批发城',6.2],['古茗 GOODME',5.8]
];
function stallMenu(a){
 return a.add('jinxi-menu',112,163,(g,w,h)=>{
   g.fillStyle='#fff4db';g.fillRect(0,0,w,h);
   g.fillStyle='#9e2b1c';g.fillRect(0,0,w,33);
   g.font='bold 21px '+hei;g.textAlign='center';g.fillStyle='#fff9e8';g.fillText('今日推荐',56,24);
   for(let j=0;j<3;j++){
     const y=58+j*39;
     g.fillStyle='#ebcc93';g.beginPath();g.ellipse(25,y,17,13,0,0,TAU);g.fill();
     for(let i=0;i<6;i++){
       const t=i*TAU/6;
       g.fillStyle=i%3?'#a04820':'#75984a';
       g.beginPath();g.arc(25+8*cos(t),y+6*sin(t),4,0,TAU);g.fill();
     }
     g.font='bold 13px '+hei;g.fillStyle='#5e3622';
     g.fillText(['杂粮煎饼','灌汤小笼','手工豆浆'][j],75,y+2,58);
     g.fillStyle='#c67131';g.fillRect(50,y+7,48,2);
   }
 });
}
function stores(b,s,a){
 let left=west;
 for(let i=0;i<shops.length;i++){
   const [name,w]=shops[i],x=left+w/2;left+=w;
   const tea=i===0,red=i===1,snack=i===3||i===4;
   const wall=tea?0x117655:red?0xb73139:snack?0x9a4329:0x5c4538;
   b.at(x,0,front,0,()=>{
     b.box(0,-1.19,.067,w-.01,3.72,.167,wall,M.WALL);
     if(red||tea)b.box(0,1.22,.297,w-.01,1.275,.5,wall,M.METAL);
     else shopBoard(b,0,1.22,.336,w-.016,1.274,0xa67342);
     if(tea){
       letters(b,a,name,0,1.205,.572,2.411,.885,white,72);
       b.box(-.31,-1.303,.292,w-.8,3.422,.29,0xf6f5dd,M.CERAMIC);
       glass(b,-1.15,-1.608,.455,2.748,1.77,2,0x344443,charcoal,1,[.53,3.41]);
       b.box(-1.28,-2.477,.619,2.989,.103,.474,0xe1cc9b,M.GRANITE);
       b.sign(1.3,-1.224,.458,1.965,3.25,drinksPoster(a));
       b.box(2.622,-1.308,.244,.275,3.37,.293,0xe8e7dc,M.CERAMIC);
       b.box(2.701,.159,.77,.093,.158,1.323,iron,M.METAL);
       b.rod([2.622,-.137,1.126],[2.759,-.137,1.126],.317,.317,0x0f7552,M.METAL,16);
       for(const k of [-1,1])b.at(2.693+k*.08,-.137,1.126,k*PI/2,()=>letters(b,a,name,0,0,0,.49,.235));
     }else{
       if(red){
         for(const k of [-1,1])for(let j=0;j<13;j++)b.face(k*1.763,.808+.08*j,.552,.927,.08,j%2?0x234b8d:white,M.METAL);
         b.box(0,.693,.57,w,.199,.045,0x234e9d,M.METAL);
         letters(b,a,'鲜炒现做    禁止预制',0,.689,.61,1.896,.158,white,28);
       }
       let width=red?1.398:i===6?4.642:w-.45;
       letters(b,a,name,i===6?.435:0,1.216,.592,width,red?.857:.628,0xfff5e5,54);
       if(i===6)b.detail(()=>{
         for(const k of [-1,1])b.ring(-2.31+k*.175,1.215,.574,.168,.032,white,M.METAL,16,4,true);
       });
       glass(b,0,-1.195,.211,w-.36,3.431,Math.round(w*.93),i===6?0x68918f:0x47565c,charcoal,1,[.08,3.51]);
       b.box(-w*.5+.123,-1.237,.213,.199,3.293,.18,0x3c4140,M.METAL);
       if(snack){
         const d=i===3?0xad2e28:0xd99639;
         solid(b,s,.15,-2.45,.48,w-.88,.988,.76,d,M.METAL,'counter');
         b.box(.15,-1.932,.497,w-.792,.119,.897,0xd5cfb5,M.GRANITE);
         letters(b,a,name,.15,-2.39,.894,w-1.26,.41,0xffedcb,40);
         b.sign(-w*.32,-.834,.379,.645,1.033,stallMenu(a));
         b.box(.249,.057,.338,1.679,.296,.061,0xa43825,M.METAL);
         letters(b,a,i===3?'现 做 煎 饼':'手 工 现 包',.249,.054,.396,1.307,.225,0xffefd4,34);
         b.detail(()=>{
           for(let j=-1;j<=1;j++){
             b.post(.74*j,-1.872,.696,.298,.178,0xdab374,M.WOOD,13);
             b.post(.74*j,-1.7,.696,.311,.031,0xe9cf8e,M.WOOD,13);
           }
         });
       }else{
         for(const j of [-1,1])b.box(j*.142,-1.89,.365,.044,.78,.064,metal,M.CHROME);
         b.face(0,-1.928,.346,w-.252,.06,wall,M.WALL);
         if(i===7||red)b.sign(w*.272,-1.554,.364,.823,1.25,i===7?drinksPoster(a):stallMenu(a));
         if(i===6)b.detail(()=>{
           for(const k of [-1,1])for(let j=0;j<4;j++){
             b.box(k*1.921,-2.247+j*.299,.342,1.921,.042,.235,white,M.METAL);
             b.box(k*1.921,-2.29+j*.299,.452,1.78,.011,.041,0xffefc6,M.LAMP);
           }
         });
       }
       if(i!==2&&i!==7){
         if(i===6)for(const k of [-1,1])awning(b,k*w*.25,.522,w*.489,0xe2e0d1);
         else awning(b,0,.534,w-.097,i===4?0xfcf4d1:0xf1e7cf);
       }
     }
     if(i%2===0)s.light(x,.184,front+1.23,1.26,0xffdeb3,7.4);
   });
 }
 // Wayfinding and menu boards beside the shop doors, off the travel lane.
 for(const [x,yaw,uv] of [[561.783,-.264,stallMenu(a)],[565.626,.156,stallMenu(a)],[583.027,.216,drinksPoster(a)]]){
   b.at(x,lower+.107,558.113,yaw,()=>{
     const [x,z]=b.world(0,0);
     s.obstacle(x,z,.704,.383,yaw,lower+1.285,lower,'sign');
     for(const k of [-1,1])for(const j of [-1,1])b.beam([k*.311,0,j*.216],[k*.311,1.144,0],.046,.04,iron,M.METAL);
     b.box(0,.663,.144,.647,.943,.071,charcoal,M.METAL);
     b.sign(0,.669,.182,.592,.872,uv);
   });
 }
}
function picnic(b,s,x,z,yaw,parasol=true){
 b.at(x,lower,z,yaw,()=>{
   const top=0xc2c4c1,leg=0x6a706d;
   s.obstacle(x,z,1.73,.776,yaw,lower+.828,lower,'table');
   for(const k of [-1,1])b.box(k*.695,.411,0,.056,.776,.619,leg,M.METAL);
   b.box(0,.189,0,1.36,.077,.064,leg,M.METAL);
   // Thin brushed top with two end supports and a connecting bar.
   b.box(0,.792,0,1.805,.072,.816,top,M.CHROME);
   for(const k of [-1,1]){
     b.box(0,.454,k*.694,1.726,.067,.305,top,M.METAL);
     for(const d of [-1,1]){
       b.box(.649*d,.224,k*.694,.071,.437,.075,leg,M.METAL);
       b.box(.65*d,.051,k*.535,.078,.08,.425,leg,M.METAL);
     }
     const [u,v]=b.world(0,k*.697);
     s.obstacle(u,v,1.71,.296,yaw,lower+.476,lower,'bench');
     anchor(b,s,'sit',k*.41,.568,k*.712,'在锦熙楼前坐一会儿',{seatY:lower+.487,yaw:yaw+(k>0?0:PI),range:1.65,terrace:true});
   }
   if(parasol){
     b.post(0,.767,0,.029,1.88,charcoal,M.METAL,8);
     const n=16;
     for(let i=0;i<n;i++){
       const pt=(j,h,r)=>[sin(j*TAU/n)*r,h,cos(j*TAU/n)*r];
       const r=j=>j%2?.197:.293;
       const c=i%2?0x8c7457:0xbba98b;
       b.quad(pt(i,1.372,r(i)),pt(i+1,1.372,r(i+1)),pt(i+1,2.487,.052),pt(i,2.487,.052),c,M.WALL);
     }
     b.post(0,2.492,0,.046,.089,metal,M.CHROME,8);
   }
 });
}
// A warm, recessed passage behind the west doors. The aisle between the
// shop display and the folding leaves remains open all the way to the till.
function westEntry(b,s,a){
 const mid=(front+north)/2;
 b.at(west,0,mid,-PI/2,()=>{
   const pane=0x40535c,green=0x116946;
   plaza(b,s,1.487,-2.88,7.42,5.83,0xcebda2,M.TILE,.191,false);
   b.box(0,3.617,-2.792,13.61,.565,6.42,0xebede4,M.WALL);
   for(const u of [-1.97,5.61])solid(b,s,u,1.684,-2.91,.244,3.43,5.84,white,M.WALL,'partition');
   b.box(1.85,1.702,-5.847,7.551,3.424,.15,0xc9b597,M.WOOD);
   solid(b,s,1.46,.68,-4.451,5.064,.974,.721,bronze,M.WOOD,'counter');
   b.box(1.46,1.195,-4.45,5.256,.071,.87,0xe9ded2,M.GRANITE);
   for(let i=0;i<3;i++){
     const x=.069+1.446*i;
     b.box(x,2.422,-5.72,1.336,.662,.12,charcoal,M.METAL);
     b.sign(x,2.42,-5.649,1.19,.364,a.text(['热 卤','麻 辣 烫','饮 品'][i],{h:42,font:hei}),0xffeac1,M.SCREEN);
     b.box(x,1.247,-4.435,.27,.063,.2,iron,M.METAL);
     b.box(x,1.388,-4.438,.071,.264,.088,iron,M.METAL);
     b.box(x,1.542,-4.436,.411,.283,.077,charcoal,M.METAL);
     b.face(x,1.542,-4.395,.355,.241,0x3d918c,M.LAMP);
   }
   b.detail(()=>{
     for(const x of [-1.628,5.224]){
       for(let i=0;i<5;i++){
         const y=.496+i*.431;
         b.box(x,y,-2.781,.496,.045,3.45,aluminium,M.METAL);
         for(let j=0;j<9;j++){
           const c=[0xe2e7d3,0xcb5837,0x6a9861,0xe8a642,0x3f909e][(i+j)%5];
           b.box(x,y+.176,-4.269+j*.372,.34,.311,.286,c,M.WALL);
         }
       }
       const [u,v]=b.world(x,-2.781);s.obstacle(u,v,.52,3.54,b.frame.yaw,2.46,.19,'display');
     }
   });
   for(let j=0;j<3;j++){
     b.box(1.66,3.291,-.905-j*1.778,5.467,.057,.118,0xffebcc,M.LAMP);
     b.box(1.66,3.312,-.776-j*1.778,7.265,.076,.059,iron,M.METAL);
   }
   for(const k of [-1,1]){
     const x=2.15+k*2.27;
     solid(b,s,x,1.778,.041,2.045,3.243,.134,pane,M.WINDOW,'pane');
     for(let j=-1;j<=1;j++)b.box(x+j*1.002,1.785,.143,.062,3.133,.06,iron,M.METAL);
     b.box(x,1.374,.149,2.035,.102,.022,0xb23125,M.WALL);
     solid(b,s,2.15+k*1.257,1.476,-.55,.094,2.56,1.134,blueGlass,M.GLASS,'pane');
     for(const z of [-1.108,.032])b.box(2.15+k*1.257,1.476,z,.099,2.667,.077,iron,M.METAL);
     b.post(2.15+k*1.181,.909,-.841,.022,.78,gold,M.CHROME,8);
   }
   b.box(2.15,3.041,.065,2.48,.496,.103,pane,M.WINDOW);
   b.box(2.15,2.773,.125,6.529,.117,.183,iron,M.METAL);
   glass(b,-4.417,1.771,.055,4.56,3.06,4,0x536766,aluminium,1,[.07,3.34]);
   b.box(-4.48,1.402,.147,4.416,.084,.032,green,M.METAL);
   for(let i=0;i<3;i++)b.box(-4.417,2.673+i*.072,.128,4.625,.074,.034,[green,0xc63e1d,0xe89b38][i],M.METAL);
   b.detail(()=>{
     for(let j=0;j<3;j++){
       const y=.46+j*.294;
       b.box(-4.465,y,.208,4.121,.042,.282,white,M.METAL);
       for(let i=0;i<22;i++){
         const x=-6.389+i*.183,c=[0xc44c2b,0xc3ba5d,0x419984,0xbfe1e3,0xf4c560][Math.floor(i/5+j)%5];
         b.post(x,y+.024,.213,.066,.209,c,M.METAL,6);
         b.post(x,y+.23,.213,.042,.024,white,M.METAL,6);
       }
     }
   },2);
   for(const [x,w] of [[-1.647,.782],[5.906,1.754]])b.box(x,1.712,.041,w,3.538,.192,white,M.WALL);
   shopBoard(b,-1.018,3.874,2.255,11.54,1.253);
   letters(b,a,'刘文祥',-.783,3.911,2.486,1.879,.581,white,66);
   letters(b,a,'锦 熙 楼',2.491,3.921,2.495,3.362,.789,0xfff4dd,96,'KaiTi,STKaiti,serif');
   // A small enamel convenience-store sign, drawn from type and colour bands.
   b.box(-4.334,3.872,2.446,1.014,1.027,.16,green,M.METAL);
   b.sign(-4.334,3.872,2.535,.928,.94,a.add('jinxi:seven',100,100,g=>{
     g.fillStyle='#fffbee';g.fillRect(0,0,100,100);
     g.fillStyle='#d73824';g.font='bold 106px Arial';g.fillText('7',21,87);
     g.fillStyle='#f18f24';g.fillRect(16,12,45,13);
     g.fillStyle='#fffbee';g.fillRect(8,42,84,19);
     g.fillStyle='#147552';g.font='900 18px Arial';g.fillText('ELEVEN',11,59,78);
   }),white,M.SCREEN);
   b.box(-1.018,3.304,1.169,11.58,.125,2.343,iron,M.METAL);
   b.box(-3.76,3.93,1.079,6.048,.981,2.136,iron,M.METAL);
   for(const x of [-4.472,2.07])b.box(x,3.211,.889,3.18,.043,.156,0xffecd2,M.LAMP);
   for(const u of [-6.666,4.571])solid(b,s,u,1.704,2.353,.119,3.24,.112,iron,M.METAL,'post');
   const tape=0xe6b342;
   b.floor(-3.404,street+.013,4.199,6.27,.088,tape,M.LINE);
   for(const k of [-1,1])b.floor(-3.404+k*3.134,street+.013,2.963,.088,2.56,tape,M.LINE);
   parkRow(b,s,-3.35,street,2.92,6,PI,1.043,true);
 });
 s.light(549.75,3.116,552.37,1.39,0xffe1b1,8.64);
 s.light(554.018,2.786,552.199,1.58,0xffe0b6,6.52);
}

// From the same landing, one stair descends to the tea shop, while
// the dark steel stair turns up over the west passage. The two surfaces
// share an XZ footprint but stay separate when walking or loading a save.
function westStair(b,s,a){
 const y=2.622,top=4.556,blue=0x404753;
 const landing=(x,z,w,d,h)=>{
   b.box(x,h-.087,z,w,.172,d,blue,M.METAL);
   b.floor(x,h+.004,z,w,d,0x7f878c,M.GRANITE);
   s.deck(x,z,w,d,0,h).upper=true;
 };
 function flight(x,z,yaw,lo,hi,length,count,w){
   b.at(x,0,z,yaw,()=>{
     const rise=hi-lo,inner=w-.118;
     for(let j=0;j<count;j++){
       const t=(j+.5)/count;
       b.box(0,lo+rise*(j+1)/count-.091,t*length,inner,.182,length/count+.002,0x848889,M.GRANITE);
     }
     b.beam([0,lo-.11,0],[0,hi-.11,length],inner,.174,blue,M.METAL);
     deck(b,s,0,length/2,w,length,t=>lo+(.5+t/length)*rise+.056).upper=true;
     for(const k of [-1,1]){
       // Plumb ends on both stringers enclose every granite tread.
       const u=k*(w/2-.043),side=(v,h)=>[u+v,lo+h,0],end=(v,h)=>[u+v,hi+h,length];
       const a=side(-.043,-.222),d=side(.043,-.222),e=side(.043,.864),f=side(-.043,.864);
       const g=end(-.043,-.222),i=end(.043,-.222),j=end(.043,.864),l=end(-.043,.864);
       for(const [p,q,r,t] of [[a,f,e,d],[g,i,j,l],[a,g,l,f],[d,e,j,i],[e,f,l,j],[a,d,i,g]])
         b.quad(p,q,r,t,blue,M.METAL);
       b.beam([u,lo+.96,0],[u,hi+.96,length],.074,.066,aluminium,M.METAL);
       for(let j=0;j<=4;j++)b.post(u,lo+rise*j/4+.51,length*j/4,.023,.483,metal,M.METAL,6);
       for(let j=0;j<6;j++)s.wall(b.world(u,j*length/6),b.world(u,(j+1)*length/6),.091,lo+rise*(j+1)/6+1.05,lo+rise*j/6-.105);
     }
   });
 }
 flight(542.43,556.14,PI/2,street,y,4.29,14,1.585);
 // End cheeks keep pedestrians out of the low part of the first flight.
 for(const z of [555.36,556.92]){
   b.tri([542.45,street,z],[546.72,street,z],[546.72,y,z],blue,M.METAL);
   s.wall([542.51,z],[546.72,z],.091,y+.07,-.02,'stair');
 }
 s.wall([546.72,555.36],[546.72,556.92],.092,y-.59,-.02,'stair');
 landing(548.854,556.14,4.268,1.585,y);
 flight(549.955,555.35,PI,y,top,3.234,11,1.678);
 landing(549.958,551.34,1.682,1.57,top);
 for(const [x,z,u,v,h] of [[546.71,556.926,550.98,556.926,y],[546.73,555.37,549.11,555.37,y],
    [549.13,552.14,549.13,550.55,top],[549.13,550.55,550.97,550.55,top]]){
    b.beam([x,h+.426,z],[u,h+.426,v],.092,.946,blue,M.METAL);
    s.wall([x,z],[u,v],.094,h+.992,h-.148);
 }
 for(const x of [546.853,550.864]){
    solid(b,s,x,3.261,556.865,.106,6.326,.106,iron,M.METAL,'post');
    b.box(x,6.245,555.969,.138,.162,2.358,iron,M.METAL);
 }
 b.box(548.779,6.362,556.009,4.576,.105,2.337,0x898e92,M.METAL);
 for(let i=0;i<5;i++)b.box(546.636+i*1.067,6.261,556.003,.081,.108,2.353,blue,M.METAL);
 b.at(west,0,551.339,-PI/2,()=>{
   b.box(0,5.748,.172,1.68,2.51,.164,charcoal,M.METAL);
   b.face(0,5.704,.263,1.4,2.23,blueGlass,M.GLASS);
   b.box(-.483,5.677,.316,.032,.451,.052,metal,M.CHROME);
   b.box(.116,7.219,.19,2.82,.762,.163,0x565558,M.METAL);
   letters(b,a,'健 身 房',.116,7.219,.293,2.15,.591);
 });
 solid(b,s,550.69,3.263,555.156,.323,6.419,.326,0x9b9a91,M.METAL,'post');
 for(let i=0;i<6;i++)b.box(550.69,i+1.06,555.156,.339,.042,.338,metal,M.CHROME);
}

// The upper storeys read as one white volume from the east. The
// horizontal dark window bands step around the corner to the west entry.
function structure(b,s,a){
 const w=east-west,d=front-north,cx=(west+east)/2,cz=(front+north)/2,top=8.72;
 markBuilding(b,s,'锦熙楼',cx,cz,w,d,top);
 plot(b,s,cx,cz,w+.24,d+.24,'building');
 solid(b,s,cx,(base+.118)*.5,cz,w,.118-base,d,white,M.WALL);
 solid(b,s,cx,(top+3.433)/2,cz,w,top-3.433,d,white,M.WALL);
 solid(b,s,cx+2.914,1.776,cz,w-5.827,3.338,d,white,M.WALL);
 solid(b,s,west+2.913,1.774,cz-4.375,5.846,3.36,4.866,white,M.WALL);
 solid(b,s,west+2.914,1.784,front-.589,5.847,3.37,1.179,white,M.WALL);
 b.box(cx,top+.064,cz,w+.17,.168,d+.178,0xd1d3cf,M.GRANITE);
 b.floor(cx,top+.155,cz,w-.452,d-.475,0x989c98,M.CONCRETE);
 for(const k of [-1,1]){
   b.at(cx,0,cz+k*d/2,k>0?0:PI,()=>{
     for(let i=0;i<8;i++){
       const x=(i-3.5)*4.8;
       for(const y of [2.772,5.982]){
         glass(b,x,y,.071,4.496,y<3?1.631:2.168,4,blueGlass,charcoal);
       }
       b.box(x-2.396,5.051,.106,.21,7.32,.305,white,M.WALL);
       if(k>0){
         b.box(x-.656,3.775,.246,1.986,.134,.596,0xdedbcf,M.WALL);
         if(i>0)condenser(b,a,x+1.014,3.701,.122,i%3!==1);
         b.detail(()=>{
           if(i!==2&&i!==5)return;
           b.rod([x+1.117,4.12,.432],[x+1.798,3.812,.45],.051,.051,metal,M.METAL,7);
           b.rod([x+1.798,3.812,.45],[x+1.918,2.951,.194],.048,.048,metal,M.METAL,7);
         });
       }
     }
     if(k>0){
       letters(b,a,'锦 熙 楼',-13.323,7.891,.208,4.42,1.002,gold,83,'KaiTi,STKaiti,serif');
       for(const x of [-2.476,13.891]){
         b.box(x,5.484,.399,.458,7.843,.472,0xa6aaab,M.METAL);
         b.box(x,9.214,-.043,.477,.448,1.338,0xbbbdbd,M.METAL);
         for(let j=0;j<6;j++)b.box(x,2.101+j*1.256,.41,.486,.062,.484,metal,M.CHROME);
       }
     }
   });
   b.at(cx+k*w/2,0,cz,k<0?-PI/2:PI/2,()=>{
     for(const x of [-4.461,0,4.461]){
       if(k>0)glass(b,x,2.323,.076,4.142,2.098,4,blueGlass,charcoal);
       glass(b,x,5.831,.079,4.157,2.558,4,blueGlass,charcoal);
     }
   });
 }
 b.at(west,0,cz,-PI/2,()=>{
   // Open top-hung lights interrupt the reflected strip.
   for(const x of [-5.86,-1.408]){
     b.at(x,0,.124,.448,()=>glass(b,-.484,5.621,.036,.871,1.917,1,blueGlass,charcoal));
   }
 });
 for(let i=0;i<3;i++){
   const x=566.3+i*7.87;
   b.box(x,9.232,547.305,2.193,.68,1.162,aluminium,M.METAL);
   b.box(x,9.551,547.305,2.251,.117,1.214,metal,M.METAL);
   for(const k of [-1,1])b.post(x+k*.537,9.616,547.305,.408,.068,iron,M.METAL,12);
 }
 stores(b,s,a);westEntry(b,s,a);westStair(b,s,a);
}

function canopyTree(b,s,x,z,scale,yaw,index){
 const tree=addTree(s,x,z,0,scale,yaw,index%3?0xf6f6ed:0xe3f0db,index%2);
 // A tree grate sits flush with the pressed paving, leaving the inner
 // half of the footway free, even on the bend by the chemistry block.
 b.at(x,.136,z,yaw,()=>{
   b.floor(0,0,0,1.07,1.07,0x746353,M.GRANITE);
   b.post(0,.009,0,.508,.013,0x645847,M.METAL,16);
   b.detail(()=>{
     for(let i=0;i<14;i++)b.at(0,0,0,i*TAU/14,()=>b.floor(0,.026,.439,.031,.111,0x322e29,M.METAL));
   },2);
 });
 tree.y=.09;
}
function avenues(b,s){
 const R=rng(3209);
 // Mature camphors form a canopy over the avenue, with an open line of
 // sight from the opposite pavement to the sign and the stair opening.
 for(let i=0;i<7;i++)for(const k of [-1,1]){
   const z=527.8+i*6.19+k*.117,x=avenueX(z),dx=(avenueX(z+.52)-avenueX(z-.52))/1.04;
   const w=k*4.489/hypot(dx,1),u=x+w,v=z-dx*w;
   if(i===1||i===6&&k===1)continue;
   canopyTree(b,s,u,v,R(.96,1.148),Math.atan(dx),i);
 }
 for(const k of [-1,1])for(let i=0;i<10;i++){
   const x=574.9+i*6.5+k*.281;
   if(i===9&&k===-1)continue;
   canopyTree(b,s,x,roadZ+k*3.954,R(.91,1.1),0,i);
 }
 // Three yellow speed strips just before the chemistry block.
 const z=541.3;
 b.at(avenueX(z),.092,z,Math.atan(avenueX(z+.5)-avenueX(z-.5)),()=>{
   for(const j of [-1,0,1])b.floor(0,0,j*.525,7.189,.206,0xe7bc59,M.LINE);
 });
 for(let i=0;i<5;i++){
   const z=541.02+i*2.32;
   b.at(535.994,.131,z,.072,()=>{
     for(let k of [-1,1]){
       const p=[0,.23,k*.671];
       b.rod([0,0,k*.727],p,.053,.053,0xeebc47,M.METAL,7);
       b.rod(p,[0,.23,k*.369],.054,.054,iron,M.METAL,7);
     }
     b.rod([0,.23,-.373],[0,.23,.373],.054,.054,0xeebc47,M.METAL,7);
     s.wall(b.world(0,-.721),b.world(0,.721),.105,.41,.019,'rail');
   });
 }
 // Short retaining wall and grass bank on the opposite pavement.
 for(let i=0;i<19;i++){
   const z=540.9+i*1.15,t=z+1.15;
   const edge=(z,k)=>[avenueX(z)-6.56-k,z],p=edge(z,0),q=edge(t,0);
   const h=z=>1.37*Math.min(1,(z-540.3)/3,(563.6-z)/3.2);
   const a=h(z),e=h(t);
   b.quad([p[0],-.04,z],[p[0],a,z],[q[0],e,t],[q[0],-.04,t],0x999280,M.CONCRETE,[0,0,0,a,1.15,e,1.15,0]);
   b.beam([p[0],a,z],[q[0],e,t],.235,.073,0xa8a393,M.GRANITE);
   b.quad([p[0]-6,-.027,z],[p[0]-6,-.027,t],[q[0],e,t],[p[0],a,z],0x8d9f4d,M.LAWN,[0,0,0,1.15,6,1.15,6,0]);
   s.wall(p,q,.19,Math.max(a,e)+.017,-.11,'retaining');
 }
 s.reserve(521.433,551.75,11.514,22.393,0,'lawn');
 s.deck(521.433,551.75,11.514,22.393,0,(dz,dx)=>{
   const z=551.75+dz,d=avenueX(z)-6.56-(521.433+dx);
   return d<0?0:1.37*Math.max(0,1-d/6)*Math.min(1,(z-540.3)/3,(563.6-z)/3.2);
 },'grass');
 for(let j=0;j<11;j++){
   const z=544.7+j*1.53;
   s.bushes.push({x:avenueX(z)-8.33,z,y:.87,r:R(.57,.978),h:R(.573,.911),c:0xb0ce79});
 }
 for(let j=0;j<12;j++){
   const x=592.16+j*3.17,z=559.3+R(-1.3,1.3);
   s.bushes.push({x,z,y:jinxiGrade(x)+.05,r:R(.6,1.72),h:R(.51,1.02),c:j%4?0xd4d598:0xcba561});
 }
 // Second, slightly lower paved band for pedestrians at the top of the cut.
 plaza(b,s,598.3,574.02,78.5,2.122,0xb6b19e,M.TILE,.072,false);
 for(let j=0;j<=12;j++)b.floor(561.11+j*6.148,.086,574.02,.22,2.098,0x9e6b54,M.TILE);
 for(let i=0;i<9;i++)b.floor(576.88+i*6.76,.095,roadZ,3.19,.083,0xd5ae58,M.LINE);
}
export function jinxiHall(b,s,a){
 sunkenLane(b,s);
 structure(b,s,a);
 for(const [x,z,turn,shade] of [[552.73,560.92,-.092,true],[555.728,560.93,.063,true],[553.015,565.68,.107,false],[556.316,565.73,-.058,true]])
   picnic(b,s,x,z,turn,shade);
 for(const x of [554,558]){
   planter(b,s,x,lower,567.384,2.14,.564,.514,0x688c6a);
 }
 avenues(b,s);
}

