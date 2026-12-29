import {PI,TAU,sin,cos,rng} from './math.js';
import {M} from './geo.js';
import {eastDrive} from './plan.js';
import {solid,deck} from './space.js';
import {plaza} from './craft.js';
import {emblem,schoolMark} from './ornament.js';
import {sedan} from './parking.js';
import {scooter} from './gates.js';
import {addTree} from './flora.js';

const white=0xe9e9de,steel=0x9fa5a3,black=0x252b2b,gold=0xe9b137,blue=0x125692;
const asphalt=.159,paving=.176;
const sign=(a,text,h=38)=>a.text(text,{font:'Microsoft YaHei,sans-serif',h});

function avenuePoster(a,red){
 return a.add('east-post-'+red,90,174,(c,w,h)=>{
   const ink=red?'#b62a32':'#1671a1';
   c.fillStyle='#faf9f4';c.fillRect(0,0,w,h);
   c.fillStyle=ink;c.fillRect(0,143,w,31);
   c.beginPath();c.moveTo(0,122);c.lineTo(90,142);c.lineTo(0,155);c.fill();
   schoolMark(c,13,12,10);
   c.font='bold 11px KaiTi,serif';c.fillText('湖南科技大学',24,16,63);
   c.textAlign='center';c.font='bold 20px KaiTi,serif';
   const cols=red?['勤学笃行','求实创新']:['唯实惟新','至诚致志'];
   cols.forEach((str,i)=>[...str].forEach((ch,j)=>c.fillText(ch,i*30+30,48+22*j)));
   c.fillStyle='white';c.font='bold 13px Georgia';c.fillText('H N U S T',45,163);
 });
}
function solarLamp(b,s,a,x,z,heading,y,red=false){
 b.at(x,y,z,heading,()=>{
   b.box(0,.064,0,.367,.192,.367,steel,M.GRANITE);
   b.post(0,.097,0,.114,1.409,blue,M.METAL,9,.093);
   b.post(0,1.493,0,.096,6.753,white,M.METAL,9,.041);
   const arm=[[0,6.28,0],[0,6.63,.08],[0,6.86,.27],[0,7.016,.56],[0,7.344,1.68]];
   for(let i=1;i<arm.length;i++)b.rod(arm[i-1],arm[i],.042,.038,white,M.METAL,6,false);
   b.beam([0,7.29,1.47],[0,7.43,2.119],.319,.079,steel,M.METAL);
   b.box(0,7.286,1.833,.25,.062,.433,0xffefd5,M.LAMP);
   b.beam([0,7.467,0],[0,8.037,-.55],.052,.06,white,M.METAL);
   b.beam([0,8.036,-.754],[0,8.561,.36],1.072,.085,steel,M.METAL);
   b.beam([0,8.088,-.744],[0,8.595,.337],1.007,.038,0x254260,M.GLASS);
   for(const z of [-.428,.428]){
    b.box(0,3.418,z,.056,1.364,.715,white,M.METAL);
    for(const q of [-1,1])b.at(0,3.418,z,q*PI/2,()=>b.sign(0,0,.034,.708,1.34,avenuePoster(a,red)));
   }
   b.detail(()=>{
    for(const k of [-1,1]){
     b.beam([k*.168,8.107,-.74],[k*.168,8.617,.336],.015,.015,0x82919b,M.METAL);
     b.box(0,3.418+k*.704,0,.073,.048,1.62,white,M.METAL);
    }
    for(let i=1;i<5;i++)b.box(0,8.118+.102*i,-.748+.215*i,1.008,.011,.019,steel,M.METAL);
   });
   s.light(...b.local(0,7.236,1.83),1,0xffedc7,11.65);
 });
 s.circle(x,z,.176,8.29,y-.1,'post');s.shadow(x,z,1.02,1.12,.44,0,.63,true);
}
function approach(b,s,a){
 // The panels face the direction of traffic. Keep the crossing and the
 // centre of the lawn clear of poles when viewed from the title camera.
 for(const side of [-1,1])for(const t of [36.5,63,89.5,116,142.5]){
   const p=eastDrive.c.at(t+(side===1?3:0),side*5.09);
   solarLamp(b,s,a,p.x,p.z,p.yaw+side*PI/2,.118,t===36.5||t===116);
 }
 for(const [x,z,dir,y] of [[1146.34,813.86,PI,paving],[1154.1,824.09,1.59,paving],[1161.38,795.03,.2,asphalt],[1176.3,795.24,.04,asphalt],[1151.1,842.83,PI,.12]]){
   solarLamp(b,s,a,x,z,dir,y,true);
 }
 // Outside street, forecourt and service lane meet at the same asphalt level.
 b.floor(1191,asphalt,823.5,15.2,531,0x656263,M.ROAD);
 for(let i=-30;i<=30;i++)for(const x of [1187.3,1194.7])b.floor(x,asphalt+.012,823.5+8.6*i,.147,4.44,white,M.LINE);
 for(const x of [1190.806,1191.194])b.floor(x,asphalt+.015,823.5,.131,531,0xdcb769,M.LINE);
 for(const x of [1181.55,1200.45]){
   for(const z of [675.5,968.5]){
     b.box(x,.108,z,3.7,.227,235,x===1181.55?0xbabab1:0xb6afa6,M.TILE);
   }
 }
 b.box(1200.45,.108,822,3.7,.227,58,0xb6afa6,M.TILE);
 plaza(b,s,1171.44,822,23.92,58,0x817e76,M.ROAD,asphalt,false);
 plaza(b,s,1148.24,822.57,22.48,22.48,0xbebbae,M.TILE,paving,false);
 plaza(b,s,1151.75,799.355,15.46,4.65,0xbdbdb5,M.TILE,paving,false);
 for(const [z,len] of [[822.57,22.48],[799.355,4.65]]){
   b.box(1159.39,.113,z,.18,.152,len,0xd1cdbd,M.GRANITE);
 }
 plaza(b,s,1151.39,842.91,16.16,1.74,0xc0b8a5,M.TILE,.146,false);
 b.box(1151.39,.058,843.73,16.16,.162,.138,0xb6b4a8,M.GRANITE);
 // Fill the slight curve between the pavement and the forecourt.
 b.poly([[1137,811.56],[1159.48,812.066],[1159.48,811.16],[1137,810.44]],.141,0xbebbae,M.TILE);
 b.box(1137.089,.062,822.61,.182,.231,22.38,0xc0baac,M.GRANITE);
 // Yellow keep-clear box outside the guard room. Clip both sets of
 // diagonals inside the edge lines and avoid coplanar overlap at crossings.
 const x=1160.28,z=824.8,l=11.16,d=16.74,step=2.79;
 b.strip([[x,z],[x+l,z],[x+l,z+d],[x,z+d]],.106,asphalt+.016,gold,M.LINE,true);
 for(const k of [-1,1])for(let j=1;j<=9;j++){
   const t=j*step,u=Math.max(0,t-d),v=Math.min(t,l),start=k===1?z:z+d;
   b.strip([[x+u,start+k*(t-u)],[x+v,start+k*(t-v)]],.088,asphalt+.009+k*.002,gold,M.LINE);
 }
 for(let i=0;i<6;i++){
   const x=1162.65+i*3.16;
   if(!i)b.floor(x-1.58,asphalt+.011,798.34,.081,5.43,white,M.LINE);
   b.floor(x+1.58,asphalt+.011,798.34,.081,5.43,white,M.LINE);
   b.floor(x,asphalt+.011,795.66,3.08,.077,white,M.LINE);
   if(i!==3)sedan(b,s,x,798.53,PI+.084*(i%3-1),[0x28363d,0x31373d,0xb8b8af,0xacadaa,0x1e282e,0x4b535b][i],i%2===0,asphalt);
 }
}

// Yellow rolling barriers are placed in two separate runs, leaving the
// centre of the pavilion and its listening spot reachable from the plaza.
function barrier(b,s,x,z,n){
 const w=n*.935;
 b.at(x,asphalt,z,PI/2,()=>{
   for(const y of [.166,1.046])b.rod([-w/2,y,0],[w/2,y,0],.045,.045,gold,M.METAL,7);
   for(let i=0;i<n;i++){
     const u=(i+.5)*.935-w/2;
     for(const k of [-1,1]){
       b.rod([u+k*.313,.166,0],[u+k*.04,1.046,0],.05,.05,gold,M.METAL,7);
       b.rod([u+k*.218,.473,0],[u+k*.143,.716,0],.052,.052,black,M.METAL,7);
     }
     b.rod([u+.237,1.046,0],[u+.431,1.046,0],.048,.048,black,M.METAL,7);
   }
   for(const k of [-1,1]){
     const u=k*(w/2-.214);
     b.box(u,.129,0,.109,.081,.705,gold,M.METAL);
     for(const q of [-1,1])b.rod([u-.033,.072,q*.29],[u+.033,.072,q*.29],.072,.072,black,M.TARTAN,8);
   }
 });
 s.obstacle(x,z,.23,w,0,1.26,0,'rail');
 s.shadow(x,z,.68,w,.56,0,.55);
}

function fence(b,s,x,z,len,yaw,h=1.75,base=paving,dark=true){
 const col=dark?0x4c514e:white,spans=Math.ceil(len/2.2);
 b.at(x,base,z,yaw,()=>{
   for(const y of [.172,h-.16,h])b.box(0,y,0,len,.046,.045,col,M.METAL);
   for(let i=0;i<=spans;i++){
     const t=-len/2+i*len/spans;
     b.box(t,h*.51,0,.071,h*1.028,.071,col,M.METAL);
     b.box(t,.059,0,.179,.118,.238,steel,M.METAL);
   }
   b.detail(()=>{
    for(let i=0;i<spans*11;i++)b.box(((i+.5)/(spans*11)-.5)*len,h*.5+.085,0,.022,h-.17,.028,col,M.METAL);
   });
 });
 s.obstacle(x,z,len,.094,yaw,h+base,0,'rail');
}

// Small stainless steel booth, glazed on all sides, between the in-bound
// lanes and the pavilion. The central recess is the gate clerk's window.
function kiosk(b,s,a){
 b.at(1153,paving,812.57,PI/2,()=>{
   solid(b,s,0,.493,0,2.08,.986,2.685,0xa3aaa7,M.METAL,'kiosk');
   b.box(0,1.644,0,2.034,1.317,2.637,0x254049,M.GLASS);
   b.box(0,2.388,0,2.141,.211,2.74,0xb4bdb8,M.METAL);
   b.box(0,2.544,0,2.321,.112,2.886,0xd6d6cc,M.METAL);
   b.box(0,2.237,1.466,1.792,.05,.096,0xfff1d3,M.LAMP);
   for(let i=0;i<4;i++)b.at(0,0,0,i*PI/2,()=>{
     const w=i%2?2.685:2.08,d=i%2?1.04:1.343;
     for(const y of [.13,.949,2.31])b.box(0,y,d,w,.076,.065,steel,M.METAL);
     b.box(0,1.615,d,.044,1.304,.056,0x6e7876,M.METAL);
     b.box(-w*.5+.059,1.22,d-.047,.114,2.439,.15,0xc5c3b8,M.METAL);
   });
   b.box(0,1.772,1.38,1.462,.523,.043,0x136044,M.METAL);
   b.sign(0,1.79,1.408,1.236,.338,sign(a,'校园安保'));
   b.box(0,.554,1.38,1.356,.618,.044,blue,M.METAL);
   b.sign(0,.66,1.415,1.169,.17,sign(a,'车辆入校请减速',32));
   b.sign(0,.413,1.415,.805,.169,sign(a,'限速 5 km/h',32));
   b.post(-.734,2.589,1.078,.092,.139,0xc32828,M.METAL,9);
   b.post(.734,2.589,1.078,.092,.139,blue,M.METAL,9);
 });
 s.light(1155,2.397,812.62,.68,0xffedcc,5.5);
}

function crashBarrel(b,s,x,z){
 const y=asphalt;
 b.post(x,y,z,.39,.126,gold,M.METAL,12);
 b.post(x,y+.12,z,.318,.805,gold,M.METAL,12);
 b.post(x,y+.914,z,.345,.12,gold,M.METAL,12);
 for(let j=0;j<3;j++)for(let i=0;i<12;i++){
   const a=i*TAU/12,u=(i+1)*TAU/12,t=y+.225+j*.197;
   const p=(r,h)=>[x+.322*sin(r),t+h,z+.322*cos(r)];
   b.quad(p(a,0),p(u,0),p(u,.197),p(a,.197),(i+j)%2?0xde3430:white,M.METAL);
 }
 s.circle(x,z,.36,y+1.032,0,'barrel');
 s.shadow(x,z,.96,.96,.53,0,.53,true);
}
function entryBoard(a){
 return a.add('east-entry',183,321,(c,w,h)=>{
   c.fillStyle='#10518e';c.fillRect(0,0,w,h);
   c.strokeStyle=c.fillStyle='#f6f9f3';c.lineWidth=4;c.strokeRect(3,3,w-6,h-6);
   c.fillRect(2,65,w-4,4);c.fillRect(89,67,4,251);
   c.textAlign='center';c.font='bold 48px "Microsoft YaHei",sans-serif';
   c.fillText('入 口',92,51);
   for(const [x,txt] of [[46,'临时车'],[137,'校内车']]){
     [...txt].forEach((ch,i)=>c.fillText(ch,x,123+i*56));
     c.lineWidth=7;c.beginPath();c.moveTo(x,253);c.lineTo(x,299);
     c.moveTo(x-15,284);c.lineTo(x,299);c.lineTo(x+15,284);c.stroke();
   }
 });
}
function vehicleGates(b,s,a){
 // Follow the actual roadway heading, including the slight bend of Taoyuan Road.
 const p=eastDrive.c.at(22.51);
 b.at(p.x,.061,p.z,p.yaw+PI,()=>{
   for(const k of [-1,0,1]){
     const x=k*4.029;
     solid(b,s,x,.094,.408,.69,.209,5.81,0x97a8aa,M.GRANITE,'median');
     for(let j=0;j<16;j++)b.box(x,.116,-2.28+j*.36,.703,.181,.353,j%2?0x417484:0xe2dfd6,M.METAL);
     for(const q of [-1,1]){
       b.box(x,.815,1.305*q,.512,1.324,.531,0x705848,M.METAL);
       b.box(x,1.545,1.305*q,.464,.241,.466,0x272e32,M.METAL);
       b.box(x,1.583,1.305*q+.236,.318,.101,.024,0x5fc997,M.LAMP);
       b.box(x,1.134,1.305*q+.284,.23,.234,.075,black,M.METAL);
       b.box(x,1.167,1.305*q+.33,.14,.066,.022,0x78a1ac,M.GLASS);
       b.post(x,1.66,1.305*q,.036,.308,steel,M.METAL);
       b.box(x,1.969,1.305*q,.237,.171,.26,black,M.METAL);
       b.rod([x,1.96,1.305*q+.132],[x,1.96,1.305*q+.167],.058,.058,0x3d6479,M.GLASS,8);
     }
     if(k!==0){
       // Open folding barrier, hinged behind the card readers.
       const h=4.725,u=x-k*.187;
       b.box(x,.915,-.167,.55,1.521,.75,0x564c44,M.METAL);
       for(const j of [-1,1]){
         b.beam([u+j*.132,1.191,-.174],[u+j*.132-k*.236,h,-.174],.074,.085,0x284751,M.METAL);
       }
       for(let j=0;j<14;j++){
         b.box(u-k*.017*j,1.537+j*.231,-.174,.243,.209,.043,j%3===1?0x406674:0x314c59,M.METAL);
       }
       b.box(x,.932,.227,.38,.371,.033,0xcf3325,M.METAL);
       b.sign(x,.937,.251,.291,.285,sign(a,'慢',32));
     }else{
       b.post(0,.23,1.98,.066,3.665,steel,M.METAL,8);
     for(const [y,w,h] of [[2.29,.958,1.652],[3.489,1.47,.621],[4.036,1.54,.355]]){
         b.box(0,y,1.994,w+.074,h+.063,.112,white,M.METAL);
         b.box(0,y,2.056,w,h,.029,blue,M.METAL);
       }
       b.sign(0,2.29,2.076,.951,1.649,entryBoard(a));
       b.sign(0,3.625,2.079,1.313,.201,sign(a,'校内限速 5 公里',32));
       b.sign(0,3.362,2.079,1.279,.204,sign(a,'请按车道通行',32));
       b.sign(0,4.036,2.081,1.382,.249,sign(a,'湖南科技大学'));
     }
     s.obstacle(...b.world(x,0),.597,3.317,b.frame.yaw,2.143,0,'gate');
     if(!k)s.circle(...b.world(0,1.98),.149,4.092,0,'post');
   }
 });
 for(const z of [802.236,810.568]){
   fence(b,s,1158.119,z,2.81,-.0333,.872,.067,false);
   crashBarrel(b,s,1160.26,z+.072);
 }
}

function pedestrianGate(b,s,a){
 const x=1154.29,z=799.35;
 b.at(x,paving,z,PI*.5,()=>{
   for(const k of [-1,1]){
     for(const j of [-1,1]){
       solid(b,s,k*1.898,1.323,j*2.41,.099,2.647,.12,steel,M.METAL,'column');
       b.beam([k*1.898,2.171,j*2.41],[k*1.898,2.674,j*1.968],.081,.068,steel,M.METAL);
     }
     b.box(k*1.898,2.627,0,.125,.118,5.223,white,M.METAL);
     b.beam([k*2.243,2.75,0],[0,3.205,0],5.67,.122,0x146192,M.METAL);
     for(const j of [-1,1]){
       b.tri([0,3.253,j*2.826],[2.159*k,2.768,j*2.826],[0,2.767,j*2.826],0x186293,M.METAL);
     }
   }
   for(const j of [-1,1])b.at(0,0,0,j<0?PI:0,()=>{
     b.box(0,2.716,2.817,4.528,.346,.093,0x11619c,M.METAL);
     b.sign(0,3.035,2.842,1.57,.216,sign(a,'湖南科技大学',30));
     b.sign(-1,2.716,2.871,1.44,.242,sign(a,'非机动车通道',35));
     b.sign(1,2.716,2.871,1.242,.242,sign(a,'人行通道',35));
     b.box(0,2.985,1.3,1.18,.073,.196,0xfff3da,M.LAMP);
   });
   for(const u of [-1.866,.142,1.866]){
     solid(b,s,u,.501,1.294,.238,1.02,1.072,0x8b9496,M.METAL,'turnstile');
     b.box(u,1.01,1.294,.245,.079,1.081,0x36424a,M.METAL);
     b.box(u,1.058,1.598,.131,.021,.212,0x67d1ab,M.LAMP);
   }
 });
 s.light(x,2.72,z,.76,0xfff6df,5.15);
}

function guardRoom(b,s,a){
 const x=1150.36,z=829.005;
 b.at(x,paving,z,PI/2,()=>{
   solid(b,s,0,2.053,0,7.08,4.158,5.74,0x26393c,M.GLASS);
   b.box(0,.155,0,7.545,.323,6.076,0xaaa69a,M.GRANITE);
   b.box(0,4.361,0,7.594,.849,6.154,0xafa99d,M.GRANITE);
   b.box(0,4.816,0,7.702,.117,6.194,0xc7c5b8,M.GRANITE);
   for(let k=0;k<4;k++)b.at(0,0,0,k*PI/2,()=>{
     const w=k%2?5.74:7.08,d=(k%2?7.08:5.74)*.5;
     b.box(-w/2+.126,2.073,d-.064,.633,4.129,.56,0xbfb9aa,M.GRANITE);
     for(const y of [1.25,2.221,3.196])b.box(0,y,d,w,.034,.073,black,M.METAL);
     for(let j=1;j<6;j++)b.box((j/6-.5)*w,2.066,d,.042,3.908,.072,black,M.METAL);
     for(let j=1;j<7;j++)b.box((j/7-.5)*(w+.45),4.371,d+.212,.022,.826,.031,0x716d66,M.GRANITE);
     if(k===0||k===3)b.sign(0,2.159,d+.054,2.99,2.99,emblem(a),0x799f94);
   });
   b.box(0,3.947,3.046,3.452,.053,.053,0xffefc9,M.LAMP);
 });
 s.light(1153.96,3.89,z,.67,0xfdeecc,5.57);
 // Freestanding exhibition frame with relief lettering and a drawn campus
 // motif. Photographs are used for scale and composition only.
 b.at(1157.13,paving,827.074,PI/2+.096,()=>{
   const red=0xb02c24;
   for(const k of [-1,1]){
     solid(b,s,k*1.592,1.537,0,.195,3.114,.428,white,M.METAL,'sign');
     b.box(k*1.706,1.574,0,.078,3.165,.485,red,M.METAL);
     b.box(k*1.61,.065,0,.644,.134,.986,steel,M.METAL);
   }
   b.box(0,3.013,0,3.371,.181,.427,white,M.METAL);
   b.box(0,3.136,0,3.505,.072,.483,red,M.METAL);
   solid(b,s,.894,1.432,.022,1.199,2.926,.151,red,M.METAL,'sign');
   b.sign(.894,2.495,.117,1.066,.191,sign(a,'时代楷模'),0xffdb82);
   b.sign(.894,1.639,.118,.873,.873,emblem(a));
   const panel=a.add('east-exhibit',140,122,(c,w,h)=>{
     c.fillStyle='#f3f4ea';c.fillRect(0,0,w,h);
     for(const [i,color] of ['#afd5e7','#4793bc','#145882'].entries()){
       c.fillStyle=color;c.beginPath();c.moveTo(0,h);
       for(let j=0;j<=14;j++)c.lineTo(j*10,35+i*28+16*sin(j*.45+i*1.2));
       c.lineTo(w,h);c.fill();
     }
   });
   b.sign(.894,.534,.123,1.177,1.025,panel);
   for(const [i,text] of ['致敬楷模','学习有我'].entries()){
     const y=.748-i*.406;
     b.box(-.609,y,.148,1.877,.406,.168,red,M.METAL);
     b.sign(-.609,y,.24,1.786,.422,sign(a,text,54),0xffcc66);
   }
   b.box(-.028,.057,.194,3.032,.117,.47,0xbd8a49,M.METAL);
   for(const [j,t] of ['勤学','笃行'].entries()){
     b.box(-1.534,2.46-j*.733,.244,.838,.496,.112,red,M.METAL);
     b.sign(-1.534,2.46-j*.733,.305,.502,.228,sign(a,t),white);
   }
   s.wall(b.world(-1.58,.06),b.world(1.58,.06),.45,1.15,0,'sign');
 });
 for(let i=0;i<3;i++)scooter(b,s,1154.346,828.79+i*.913,1.15+i*.124,[0x30373c,0x9dabaf,0x93292f][i],i===1,paving);
}

function perimeter(b,s){
 fence(b,s,1155.5,823.23,4.033,PI/2);
 fence(b,s,1155.5,829.511,8.445,PI/2);
 fence(b,s,1155.5,846.33,8.417,PI/2,1.79,.053);
 fence(b,s,1157.56,812.77,4.018,0);
 fence(b,s,1147.523,812.77,7.814,0);
 fence(b,s,1153.124,796.227,15.21,0,1.762,.007);
 barrier(b,s,1159.935,820.901,5);
 barrier(b,s,1159.935,814.437,4);
 for(const z of [835.34,840.71])crashBarrel(b,s,1159.98,z);
 for(const z of [835.313,840.686])fence(b,s,1153.625,z,5.511,0,1.014,.078,false);
 // The two tree belts and apartments sit behind the campus
 // boundary. Keep their silhouettes inexpensive at long distances.
 const R=rng(7335);
 for(const z of [786,856.351,864.011])for(let x=1091;x<=1180;x+=R(5.47,7.01)){
   addTree(s,x,z+R(-1.02,1.02),R.pick([0,1,0,4]),R(.95,1.59),R(0,TAU),0xe4ebdd,R.pick([0,1]),true);
 }
 for(let z=735;z<932;z+=8.23){
   addTree(s,1204,z,0,R(.81,1.14),R(0,TAU),0xf3efe0,R.pick([0,1]),true);
   if(z<789||z>856)addTree(s,1177.3,z,1,R(1,1.29),R(0,TAU),0xeff4ea,1,true);
 }
 for(const [x,z,yaw,count,floors] of [[1140,876.1,PI-.087,4,7],[1124,762.2,0,5,6],[1217,820,-PI/2,6,5]]){
   const h=floors*3.233;
   b.at(x,0,z,yaw,()=>{
    for(let i=0;i<count;i++)b.at((i-(count-1)/2)*21.8,0,(i%2)*1.663,0,()=>{
      const c=R.pick([0xe1dece,0xd7d5c9,0xcac6bc]);
      b.box(0,h/2-.119,0,21.733,h+.248,12.63,c,M.WALL,.73);
      b.box(0,h+.154,0,21.77,.337,12.89,0xafafab,M.GRANITE);
      b.box(-2.13,h+1.366,-.5,4.69,2.777,5.777,c,M.WALL);
      for(const k of [-1,1]){
        b.box(k*4.77,h*.5,6.79,4.76,h,1.932,c,M.WALL,.72);
        b.face(k*4.77,h*.5,7.813,2.996,h-.96,0x4d5b63,M.WINDOW,3,floors);
        b.face(k*8.876,h*.5,6.36,2.657,h-.96,0x46565b,M.WINDOW,3,floors);
      }
      b.face(0,h*.5,6.373,2.66,h-1,0x415062,M.WINDOW,2,floors);
      for(let j=0;j<floors;j++){
        b.face(0,.219+j*3.233,6.429,21.723,1.321,c,M.WALL);
        for(const k of [-1,1])b.face(k*4.77,.219+j*3.233,7.86,4.76,1.32,c,M.WALL);
        if(j%2===1)b.box(0,j*3.233-.342,6.752,21.75,.388,2.313,0x9d9e9b,M.GRANITE);
      }
      b.detail(()=>{
        for(const k of [-1,1]){
          b.post(k*1.091,h+2.722,-.645,.798,1.337,steel,M.METAL,10);
          b.post(k*1.091,h+4.011,-.645,.822,.125,0x838e8e,M.METAL,10);
          b.post(k*6.799,.59,7.824,.057,h-.531,white,M.METAL,5);
          for(let j=2;j<floors;j++)b.box(k*6.414,j*3.233+1.02,7.981,.761,.487,.402,0xb9b8b4,M.METAL);
        }
      });
    });
   });
 }
}

export function arrival(b,s,a){
 approach(b,s,a);
 kiosk(b,s,a);
 vehicleGates(b,s,a);
 pedestrianGate(b,s,a);
 guardRoom(b,s,a);
 perimeter(b,s);
}

