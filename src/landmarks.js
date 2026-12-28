import {M,UP} from './geo.js';
import {biologyLane} from './plan.js';
import {PI,TAU,sin,cos,abs,min,max,hypot,lerp,tint,rng} from './math.js';
import {anchor,deck,plot,solid} from './space.js';
import {plaza,hip,label,stair,lamp,brass,iron,stone,planter} from './craft.js';
import {emblem,schoolMark} from './ornament.js';
import {scooter} from './gates.js';

const ink=0x30414b,redBrick=0x944636,roofBlue=0x465e68;
const metal=0x909995,cream=0xd6cfb5;
function tallWindow(b,x,y,z,w,h,trim=0x512e29){
 b.face(x,y,z,w+.264,h+.251,trim,M.WALL);
 b.face(x,y,z+.018,w,h,0x517387,M.WINDOW,2,1);
 b.detail(()=>{
  b.box(x,y-h*.5-.077,z+.077,w+.2,.139,.158,0x563b36,M.GRANITE);
  b.box(x,y+h*.178,z+.046,w,.064,.051,metal,M.METAL);
  b.box(x,y,z+.048,.045,h,.059,metal,M.METAL);
 });
}
function redBlock(b,s,w,d,n,rows,main=false){
 const f=3.601,h=f*rows+1.566;
 solid(b,s,0,h*.5,0,w,h,d,redBrick,M.BRICK,'building',.689);
 plot(b,s,0,0,w+1,d+1,'building');
 b.box(0,.395,0,w+.097,.815,d+.142,0x655350,M.GRANITE);
 for(const dir of [0,1,2,3]){
   const short=dir%2,width=short?d:w,z=(short?w:d)/2;
   const bays=short?5:n,dx=(width-1)/bays;
   b.at(0,0,0,dir*PI/2,()=>{
    if(short&&!main)return;
    if(!main&&dir===0){
      for(let i=0;i<=bays;i++){
       const x=(i-bays/2)*dx;
       b.box(x,h*.49,z+.097,.438,h*.974,.324,0x9b4935,M.BRICK,.724);
      }
    }
    for(let j=0;j<bays;j++){
      const x=(j-(bays-1)*.5)*dx;
      for(let i=0;i<rows;i++){
       if(main&&dir===0&&i<4&&abs(x)<6.55)continue;
       const y=2.303+i*f;
       tallWindow(b,x,y,z+.042,dx*(main?.546:.662),2.154);
      }
      b.face(x,f*rows+.979,z+.039,dx*.663,.723,0x638096,M.WINDOW,1,1);
    }
    b.box(0,h-.047,z+.115,width+.28,.235,.362,0x654233,M.GRANITE);
    b.box(0,h+.13,z+.177,width+.847,.223,.626,0x8497a0,M.METAL);
   });
 }
 hip(b,0,h+.424,0,w+1.32,d+1.35,main?1.977:2.62,roofBlue,0x5e7075);
 if(main)b.detail(()=>{
    for(let q of [-1,1]){
     for(let k=0;k<=23;k++)b.box((k/23-.5)*w,h+.687,q*(d*.5-.027),.034,.99,.034,metal,M.METAL);
     for(let k=0;k<3;k++)b.box(0,h+.661+k*.251,q*(d*.5-.027),w,.026,.031,metal,M.METAL);
    }
 });
 return h;
}
function flag(b,s,x,z,h,c){
 b.post(x,0,z,.156,.6,0x948d76,M.GRANITE,10);
 b.post(x,.49,z,.073,h-.49,0xd9d8d4,M.METAL,10,.036);
 b.ball(x,h,z,.076,.087,.076,0xd8bd7a,M.METAL,7,5);
 s.circle(...b.world(x,z),.122,h);
 if(!c)return;
 for(let i=0;i<12;i++){
  const point=(k,y)=>[x+2.789*k,h-.287-1.621*y-.226*k,z+.16*sin(k*7)];
  const t=i/12,q=(i+1)/12;
  b.quad(point(t,1),point(q,1),point(q,0),point(t,0),c,M.FLAG,[t,1,q,1,q,0,t,0]);
 }
}
function globeLamp(b,s,x,z){
 const post=0x365248;
 b.post(x,.089,z,.274,.723,post,M.METAL,8,.149);
 b.post(x,.811,z,.117,4.856,post,M.METAL,8,.062);
 for(let i=0;i<9;i++){
  const a=i*TAU/8,r=i===8?0:i%2?.584:.945,h=i===8?6.431:i%2?5.947:5.463;
  const px=x+sin(a)*r,pz=z+cos(a)*r;
  b.rod([x,4.196,z],[px,h-.511,pz],.036,.037,post,M.METAL,5);
  b.post(px,h-.532,pz,.063,.386,post,M.METAL,6,.107);
  b.ball(px,h,pz,.197,.237,.197,0xfff3d3,M.LAMP,8,5);
 }
 s.circle(...b.world(x,z),.186,5.37);
 s.light(...b.local(x,5.58,z),1.39,0xffe2be,11.84);
}
export function lide(b,s,a){
 b.at(809,0,910,0,()=>{
   const height=redBlock(b,s,42.26,15.96,18,7,true);
   s.features.push({name:'立德楼',x:809,z:910,w:42.26,d:15.96,h:height,type:'building'});
   for(const q of [-1,1]){
     b.at(q*26.32,0,916.51-910,-q*.642,()=>{
       const h=redBlock(b,s,22.6,12.5,8,6);
       // The gables facing Moon Lake Bridge have recessed balconies, gold
       // vertical lettering and narrow cream floor strips like the north-west photo.
       b.at(q*11.302,0,0,q*PI/2,()=>{
        for(let j=0;j<6;j++){
          const y=.561+3.601*j;
          b.face(q*.993,y+1.287,.031,7.34,2.54,0x324754,M.WINDOW,5,1);
          b.box(q*.99,y+.16,.733,7.706,.38,1.463,0xc9845b,M.WALL);
          b.box(0,y,.041,12.52,.18,.154,0xd4a270,M.WALL);
          b.box(q*.99,y+.948,1.417,7.681,.066,.084,0x35484b,M.METAL);
          b.detail(()=>{
           for(let k=0;k<29;k++)b.box(q*.993+(k-14)*.263,y+.599,1.425,.039,.752,.056,0x3f4d4d,M.METAL);
          });
        }
        for(const k of [-1,1])solid(b,s,q*.991+k*3.77,h*.5,.716,.243,h,1.366,redBrick,M.BRICK);
        b.box(q*.98,h-.257,.693,8.062,.397,1.606,0x994c36,M.BRICK);
        for(let i=0;i<3;i++)label(b,a,'立德楼'[i],-q*4.532,h-3.524-i*1.697,.148,.952,.996,{color:0xfbe09a,bright:true});
       });
     });
     b.at(q*18.648,0,1.395,0,()=>{
       solid(b,s,0,10.37,2.86,6.77,20.75,9.486,0x764030,M.BRICK);
       for(let j=0;j<6;j++)b.box(0,.429+j*3.54,7.669,6.86,.337,.635,0xad674c,M.WALL);
     });
   }
   solid(b,s,0,6.806,8.198,13.89,13.723,.545,0x843d2e,M.BRICK);
   b.face(0,5.192,8.481,11.236,8.184,0x476073,M.WINDOW,9,4);
   for(let i=-5;i<=5;i++){
     b.box(i*1.083,6.166,8.521,.077,5.882,.148,0x657074,M.METAL);
     for(let j=1;j<5;j++)b.face(i*1.083,4.372+j,8.581,1.126,.063,0x657279,M.METAL);
   }
   b.box(0,4.591,9.337,12.139,.337,2.747,0x404e57,M.METAL);
   b.box(0,9.36,8.906,12.271,.462,1.34,0x485f67,M.METAL);
   b.face(0,3.02,8.574,8.721,2.933,0x304459,M.WINDOW,6,1);
   b.box(0,12.202,8.529,3.052,2.846,.311,0x833f31,M.BRICK);
   b.sign(0,12.268,8.734,2.366,2.366,emblem(a),0xffffff,M.SCREEN);
   for(const k of [-1,1]){
     for(let i=0;i<4;i++)tallWindow(b,k*5.838,10.282+i*.983,8.516,.637,.684);
     for(let i=0;i<2;i++)tallWindow(b,k*(2.11+i*1.654),11.974,8.52,.893,2.76);
     b.box(k*5.618,2.733,9.716,.343,3.794,.353,0x60311f,M.GRANITE);
     s.circle(...b.world(k*5.618,9.716),.236,4.8);
     planter(b,s,k*10.946,.074,13.2,4.93,4.278,1.058,0x567931);
     globeLamp(b,s,k*10.87,18.461);
   }
   b.box(0,.786,10.071,14.311,1.716,4.35,0xa79c91,M.GRANITE);
   deck(b,s,0,10.071,14.34,4.369,1.653);
   plaza(b,s,0,18.888,30.7,18.81,0xbfb4a6,M.GRANITE,.079);
   stair(b,s,0,12.232,14.311,5.571,1.64,12,0xbaa89a,true);
   b.box(0,.187,22.773,5.057,.316,1.429,0x91807a,M.GRANITE);
   deck(b,s,0,22.773,5.057,1.429,.349);
   flag(b,s,-1.721,22.773,15.47,0xf3fbfc);
   flag(b,s,0,22.773,16.29,null);
   flag(b,s,1.721,22.773,15.47,0x62addc);
   s.interact('story',810,924,2.12,'读立德楼寄语',{range:4.1,omni:true,title:'隔岸的灯火',text:'沿着月湖走一圈，能看见同一座楼的许多面。日落前，红砖最先染上金色。天黑了，水里又多出一座灯火通明的楼。'});
   s.light(...b.local(0,4.144,9.75),1.63,0xffdab9,9.373);
   plot(b,s,0,33.33,47,14.6,'lawn');
 });
}


function sciencesPlaque(a){
 return a.add('biology-entrance',896,426,(c,w,h)=>{
  const paper=c.createLinearGradient(0,0,w,h);
  paper.addColorStop(0,'#c3b496');paper.addColorStop(.24,'#ece3cb');paper.addColorStop(.49,'#ddcfac');
  paper.addColorStop(.92,'#e6dbbe');paper.addColorStop(1,'#b6a787');
  c.fillStyle=paper;c.fillRect(0,0,w,h);
  c.lineWidth=5;c.strokeStyle='#897d63';c.strokeRect(1,1,w-2,h-2);
  schoolMark(c,91,79,39);
  c.fillStyle='#152348';c.font='bold 37px STXingkai,KaiTi,serif';c.fillText('湖南科技大学',143,84);
  c.font='14px Georgia';c.fillText('Hunan University of Science and Technology',143,108,257);
  c.textAlign='center';c.fillStyle='#251d1b';
  c.font='bold 96px STXingkai,KaiTi,serif';c.fillText('生命科学与健康学院',w/2,235,w*.87);
  c.font='64px Times New Roman,serif';c.fillText('School of Life and Health Sciences',w/2,318,w*.872);
  for(const x of [23,w-23])for(const y of [23,h-23]){
    c.fillStyle='#948975';c.beginPath();c.arc(x,y,3.5,0,TAU);c.fill();
  }
 });
}
function biologyHall(b,s,a){
 const copper=0xc57946,dark=0x3b2a27,tiles=0xddd8c9,base=.384;
 b.box(0,.198,-1.562,9.532,.365,8.788,0xc2b6a7,M.GRANITE);
 deck(b,s,0,-1.562,9.534,8.796,base);
 stair(b,s,0,2.811,9.535,1.087,base,3,0xcbbdb1);
 // End the stone apron at the back of the pavement. Its inlay used to
 // run into the asphalt, with only 0.02 mm between the two surfaces.
 const start=1.316,walk=biologyLane.p[0][1]-biologyLane.half-b.frame.z;
 plaza(b,s,0,(start+walk)/2,13.96,walk-start,0xb4aa9b);
 b.box(0,4.597,.724,11.729,.363,5.324,tiles,M.WALL);
 b.box(0,4.792,.713,11.813,.109,5.401,0x787476,M.METAL);
 const warm=0xa94e34;
 for(const q of [-1,1]){
   solid(b,s,q*4.547,2.217,1.286,.481,4.494,2.644,warm,M.BRICK,'pillar');
   b.box(q*4.56,.461,1.304,.516,.522,2.69,0x74695e,M.GRANITE);
   b.box(q*4.275,2.31,-2.771,.091,4.221,5.613,tiles,M.WALL);
   b.box(q*4.47,2.351,2.629,.684,3.839,.079,0xae4e36,M.BRICK);
   b.box(q*4.255,2.316,.141,.147,4.036,.497,tiles,M.WALL);
   // Two fixed side lights leave a genuine opening in the middle.
   solid(b,s,q*3.308,1.686,1.014,1.766,2.744,.142,0x729391,M.WINDOW,'door');
   for(const x of [2.396,3.411,4.206]){
     solid(b,s,q*x,1.822,1.078,.103,2.978,.174,copper,M.METAL,'door');
   }
   for(const x of [1.55,3.342])b.box(q*x,3.457,1.064,.112,.784,.152,copper,M.METAL);
   for(const y of [.623,2.783])b.box(q*3.286,y,1.094,1.874,.115,.192,copper,M.METAL);
   // Stacked door leaves kept open, with full-height brass pulls.
   solid(b,s,q*2.426,1.68,.412,.118,2.746,1.314,0x607a80,M.GLASS,'door');
   for(const z of [-.234,.876])b.box(q*2.427,1.68,z,.161,2.821,.101,0x986846,M.METAL);
   for(const k of [-1,1])b.post(q*2.294,1.154,.049+k*.183,.025,1.002,0xbeb3a2,M.METAL,8);
   b.box(q*3.089,4.406,2.216,.843,.027,.309,0xfff3dc,M.LAMP);
   b.box(q*2.198,4.155,-2.584,.581,.04,1.133,0xfff8ec,M.LAMP);
   b.box(q*2.366,4.137,-2.374,3.642,.241,5.72,tiles,M.WALL);
 }
 b.box(0,4.199,1.011,8.632,.579,.539,warm,M.BRICK);
 b.box(0,3.751,1.015,8.625,.191,.238,copper,M.METAL);
 b.face(0,3.474,.972,8.544,.532,0x95b4b0,M.WINDOW,3,.87);
 b.box(0,3.054,1.051,8.502,.319,.217,copper,M.METAL);
 b.box(0,3.054,1.181,.239,.077,.069,0x212226,M.METAL);
 b.box(0,3.818,1.246,2.486,1.176,.094,0x8f7760,M.METAL);
 b.sign(0,3.818,1.308,2.466,1.163,sciencesPlaque(a));
 // A recessed lobby, reception display and the first flight of stairs.
 b.face(0,2.425,-5.919,8.561,4.208,tiles,M.WALL);
 for(const z of [-.236,-3.283,-5.516])b.box(0,3.866,z,8.512,.293,.319,0xcdc7b9,M.WALL);
 for(const x of [-3.316,3.214]){
   b.face(x,1.758,-5.884,1.762,2.704,dark,M.WOOD);
   b.face(x,2.122,-5.856,1.245,1.498,ink,M.GLASS);
 }
 solid(b,s,-.995,1.957,-5.659,3.177,3.156,.406,0x232327,M.WALL,'screen');
 const uv=a.add('biology-notice',456,323,(c,w,h)=>{
   c.fillStyle='#211e1e';c.fillRect(0,0,w,h);
   c.fillStyle='#ff6141';c.font='bold 22px Microsoft YaHei,sans-serif';c.textAlign='center';
   c.fillText('湖 南 科 技 大 学     ·     生 物 楼',w/2,45);
   c.font='bold 43px KaiTi,serif';c.fillText('生命科学与健康学院',w/2,142,w*.92);
   c.font='bold 33px KaiTi,serif';c.fillText('欢迎你',w/2,229);
   c.fillStyle='#af4532';for(let i=0;i<w;i+=5)for(let j=0;j<h;j+=5)c.fillRect(i,j,1,1);
 });
 b.sign(-.995,2.279,-5.436,3.037,2.228,uv,0xffffff,M.SCREEN);
 stair(b,s,1.611,-5.896,1.834,3.094,1.241,9,0x968978,false,base);
 for(const k of [-1,1]){
  const x=1.611+k*.94;
  s.wall(b.world(x,-5.8),b.world(x,-2.873),.102,2.441);
  for(let i=0;i<=8;i++){
    b.post(x,base+1.23*(1-i/8),-5.865+3.035*i/8,.021,.939,0x7a6752,M.METAL,6);
  }
  b.rod([x,2.542,-5.923],[x,1.295,-2.802],.054,.054,dark,M.WOOD,9);
 }
 s.light(...b.local(0,3.615,.315),1.22,0xffedce,7.2);
 s.light(...b.local(-.96,2.625,-5.021),.912,0xff9673,5.4);
 anchor(b,s,'story',-.95,1.776,-5.298,'读学院展板',{range:3.74,title:'花期备忘',text:'早春沿着月湖南岸走，在梅花园停一下。看树梢上那些深红色的小圆点，过几天再来，它们就会变成五瓣小花。把镜头凑近，试试只让一簇花清晰地留在画面里。'});
}
export function lifeScience(b,s,a){
 s.reserve(533,708,19,12,0,'lawn');
 b.at(533,0,704.425,0,()=>{
   const h=18.966,red=0xa35238;
   solid(b,s,0,h*.5,-10.411,28.4,h,8.88,red,M.BRICK);
   for(const q of [-1,1])solid(b,s,q*9.257,h*.5,-2.991,9.886,h,6.006,red,M.BRICK);
   solid(b,s,0,(h+4.237)*.5,-2.991,8.708,h-4.237,6.016,red,M.BRICK,'upper');
   for(const q of [-1,1]){
    b.at(0,0,q===1?.0114:-14.858,q===1?0:PI,()=>{
      for(let j=0;j<5;j++){
       const y=2.327+j*3.527;
       b.box(0,y+1.798,.093,28.567,.224,.263,0xd2c6ae,M.WALL);
       for(let k=0;k<10;k++){
        const x=(k-4.5)*2.767;
        if(q===1&&j===0&&abs(x)<5.223)continue;
        tallWindow(b,x,y,.046,2.027,2.094,0xddd9ca);
       }
      }
    });
    b.at(q*14.208,0,-7.42,q*PI/2,()=>{
     for(let i=0;i<5;i++)for(let k=-1;k<=1;k++)tallWindow(b,k*3.93,2.33+i*3.527,.027,2.198,2.082,0xddd9ca);
    });
    planter(b,s,q*8.148,.025,1.438,5.617,1.795,.779,0x649735);
   }
   hip(b,0,h+.072,-7.411,29.852,16.164,2.881,0x52595b,0xd4d1bd);
   plot(b,s,0,-7.431,30.272,16.313,'building');
   biologyHall(b,s,a);
   s.features.push({name:'生命科学与健康学院',x:533,z:697,yaw:0,w:28.4,d:14.85,h,type:'building'});
 });
}

