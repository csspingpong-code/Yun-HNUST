import {M,makeGeometry,UP} from './geo.js';
import {PI,TAU,cos,sin,abs,max,min,atan2,tint,rng,lerp} from './math.js';
import {solid,plot,deck,anchor} from './space.js';
import {plaza,stair,lamp,label,hip,planter,iron,stone,edge,brass} from './craft.js';
import {block,facade,windows,looks} from './buildings.js';
import {addTree} from './flora.js';

export const library={x:903,z:1420,y:1.308,width:46.3,depth:25.68};
const cream=0xebe4d4,ivory=0xf5f2ea,cool=0xb0b6ad,slate=0x455f70;
function libraryShell(b,s,atlas) {
 const {width:w,depth:d,y}=library,hw=w/2,hd=d/2;
 const h=33.42,cornice=6.37;
 // Raised podium, walkable ground floor and inset passenger entrance.
 b.box(0,y*.5-.07,0,w+.42,y+.1,d+.56,0xaaa495,M.GRANITE);
 b.floor(0,y,0,w-.06,d-.1,0xd4c5a9,M.GRANITE);
 deck(b,s,0,0,w+.49,d+.64,y);
 plot(b,s,0,0,w+.9,d+.86,'interior');
 solid(b,s,0,(h+cornice)*.5,0,w,h-cornice,d,cream,M.WALL);
 b.box(0,cornice-.136,0,w+.19,.348,d+.36,0xe7e0cf,M.WALL);
 for(let k=0;k<4;k++){
  const width=k%2?d:w,depth=k%2?w:d;
  b.at(0,0,0,k*PI*.5,()=>b.at(0,0,depth*.5,0,()=>{
    b.at(0,cornice,0,0,()=>facade(b,width,h-cornice,8,looks.library,{modern:false,side:k%2>0,seed:4201+k*174}));
    const n=k===0?2:1;
    for(let j=0;j<n;j++){
     const ww=k===0?width/2-2.65:width;
     const x=k===0?(j*2-1)*(2.65+ww*.5):0;
     solid(b,s,x,y+.563,0,ww,1.18,.54,0xc6bba5,M.GRANITE,'building');
     solid(b,s,x,3.98,0,ww,3.12,.159,0x3d5f6f,M.WINDOW,'window');
     b.face(x,4.03,.093,ww,3.079,0x3c657a,M.WINDOW,Math.ceil(ww/1.13),2);
     b.at(x,4.03,-.132,PI,()=>b.face(0,0,0,ww,3.072,0x56778c,M.WINDOW,Math.ceil(ww/1.13),2));
     solid(b,s,x,5.958,0,ww,.86,.454,ivory,M.WALL,'lintel');
     const npost=Math.ceil(ww/4.27);
     for(let p=0;p<=npost;p++){
      const u=x+(p/npost-.5)*ww;
      b.box(u,3.89,0,.346,4.95,.723,cream,M.GRANITE);
      b.box(u,3.965,.347,.292,2.84,.11,0xdddaca,M.WALL);
     }
    }
    b.box(0,6.267,.15,width+.51,.392,.682,cool,M.GRANITE);
    b.box(0,6.56,.19,width+.72,.258,.795,ivory,M.GRANITE);
    b.box(0,26.74,.144,width+.57,.426,.612,cream,M.WALL);
    b.box(0,33.42,.135,width+.71,.456,.66,ivory,M.WALL);
    if(k===0||k===2)for(const j of [-1,1]){
     b.box(j*20.83,19.793,.494,4.386,28.26,1.51,cream,M.WALL);
     for(let q=0;q<8;q++)windows(b,1,j*20.83,8.3+3.39*q,1.305,2.746,1.956,3,0x416273,cool);
    }
  }));
 }
 b.box(0,33.709,0,w+1.24,.346,d+1.04,slate,M.METAL);
 b.box(0,34.112,0,w+.66,.455,d+.86,cream,M.GRANITE);
 // Blue accent ribs and a stepped tower as seen from the south gate.
 for(const k of [-1,1]){
  b.box(k*8.351,20.26,hd+.6,2.8,30.6,2.1,ivory,M.WALL);
  b.box(k*8.341,20.382,hd+1.72,1.48,30.36,.21,0x6e907f,M.GLASS);
  b.box(k*8.344,35.58,hd+.62,3.2,.38,2.48,cool,M.WALL);
  b.box(k*20.88,34.976,hd-2.56,5.29,2.13,7.7,ivory,M.WALL);
  hip(b,k*20.88,36.098,hd-2.56,6.493,8.85,2.06,0x476578);
  for(let j=0;j<3;j++){
    const x=k*(11.14+3.01*j);
    b.box(x,16.682,hd+.411,1.97,18.65,.54,0x536f7c,M.WINDOW);
    for(let m=0;m<6;m++)b.box(x,m*3.027+7.6,hd+.7,2.11,.205,.152,ivory,M.WALL);
    b.box(x-1.042,16.812,hd+.533,.186,18.651,.37,cream,M.WALL);
   }
 }
 b.box(0,22.5,hd+.784,13.907,32.68,1.98,0x779094,M.METAL);
 b.face(0,22.22,hd+1.801,12.92,32.27,0x37779a,M.WINDOW,9,19);
 for(let i=0;i<8;i++)b.box((i-3.5)*1.448,21.81,hd+1.92,.113,32.11,.298,cool,M.METAL);
 for(let i=0;i<=9;i++)b.box(0,6.865+3.46*i,hd+2.008,13.448,.124,.19,0xa9b5b7,M.METAL);
 b.box(0,36.771,5.81,13.773,5.83,15.98,cream,M.WALL);
 b.box(0,39.711,5.81,14.611,.56,16.94,slate,M.METAL);
 b.box(0,40.922,6.11,8.012,2.123,7.6,cream,M.WALL);
 b.face(0,40.931,9.933,6.123,1.329,0x364d54,M.WINDOW,5,1);
 hip(b,0,42.162,6.11,9.273,9.273,3.29,slate);
 b.post(0,45.31,6.11,.049,2.25,0xaeb2ad,M.METAL);
 b.box(0,26.96,hd+2.103,14.33,3.326,.36,ivory,M.GRANITE);
 label(b,atlas,'图 书 馆',0,26.98,hd+2.314,10.07,2.549,{color:0x332821,face:'STXingkai,KaiTi,serif',pixels:176});
 // Front terrace, staircase, automatic door panels and canopy.
 b.box(0,.581,hd+3.439,27.5,1.45,7.097,0xb8ac99,M.GRANITE);
 deck(b,s,0,hd+3.439,27.51,7.124,y);
 stair(b,s,0,hd+6.982,26.13,5.01,y,8,0xc7bfae,true);
 b.box(0,6.026,hd+3.449,28.193,.7,7.33,0x99836c,M.GRANITE);
 b.box(0,6.471,hd+3.44,28.59,.226,7.328,ivory,M.WALL);
 b.box(0,5.664,hd+3.393,27.16,.12,7.33,0xcfbb95,M.WALL);
 for(const i of [-3,-2,-1,1,2,3]){
   let x=i*4.147;
   solid(b,s,x,3.357,hd+6.36,.61,4.754,.61,ivory,M.GRANITE,'column');
   b.box(x,1.803,hd+6.36,.814,.94,.815,0xa98368,M.GRANITE);
   b.box(x,5.307,hd+6.36,.745,.217,.742,0xc2b096,M.GRANITE);
   b.box(x,5.538,hd+5.4,.59,.099,1.15,0xffefce,M.LAMP);
 }
 b.box(0,5.912,hd+7.218,8.064,1.029,.278,0x74573f,M.WOOD);
 label(b,atlas,'至 诚 书 吧',0,5.935,hd+7.387,5.55,.88,{bright:true,color:0xffda99,pixels:98});
 for(const k of [-1,1]){
  b.box(k*2.58,3.471,hd+.268,.226,4.357,.341,brass,M.METAL);
  const p=b.local(k*5.38,5.27,hd+5.2);
  s.light(...p,.89,0xffda99,10.4);
 }
 b.box(0,5.11,hd+.139,5.61,.957,.5,0x413a2f,M.WOOD);
 label(b,atlas,'阅 读 空 间',0,5.102,hd+.412,3.187,.45,{bright:true});
 s.door={x:library.x,z:library.z+hd,y:y,open:0,requested:false,panels:[]};
 for(const sign of [-1,1]){
  const blocker=s.obstacle(library.x+sign*1.23,library.z+hd+.316,2.52,.184,0,4.966,y,'door');
  s.door.panels.push({sign,blocker});
 }
 const p=b.local(0,y+1.18,hd);
 s.interact('door',p[0],p[2],p[1],'推开书吧门',{range:4.67,omni:true});
}
export function doorPanel(b) {
 b.box(0,1.7,0,2.486,3.409,.078,0x3e5d63,M.GLASS);
 for(const j of [-1,1]){
   b.box(j*1.189,1.7,0,.112,3.4,.132,0x645445,M.METAL);
   b.box(0,1.699+j*1.637,0,2.461,.129,.144,0x7d684e,M.METAL);
   b.box(.87,1.5,j*.1,.055,.883,.078,brass,M.METAL);
 }
 b.box(0,1.26,0,2.407,.191,.112,0xc49a60,M.METAL);
}


function readingHall(b,s,atlas) {
 const rowNames=['文学与艺术','自然科学','历史与地理','诗词与散文'];
 const libraryStories=[
  ['风从纸页间经过','有一年春天，我把一枚樱花瓣夹进书里。\n\n多年后重翻，它已褪了颜色，我却忽然记起了那天回宿舍的路。'],
  ['一圈一圈','水面上的波纹传得比小石子远。\n\n去月湖桥上试一试，看两片波纹相遇，是互相穿过，还是就此停下。'],
  ['沿着校园的南北','从南门往北，穿过图书馆广场、逸夫楼和月湖桥，过了红砖的四立楼，再循树影去找明湖。'],
  ['湖畔小记','雨把木桥洗得发亮，灯笼倒悬在水里。\n\n风拂过湖心，整座亭子都晃了晃。']
 ];
 const R=rng(5974),palette=[0x426473,0x779486,0xa04a37,0x68483b,0xdbc492,0xd09c4a,0x645d66,0xe7d4b0];
 const oak=0x875b38,lightWood=0xc89262;
 b.at(0,library.y,0,0,()=>{
  b.floor(0,.01,0,45.684,25.01,0xd7b686,M.WOOD);
  b.floor(0,.021,.5,5.631,24,0x536660,M.TARTAN);
  for(const side of [-1,1])b.floor(side*2.49,.024,.45,.172,23.81,0xeac286,M.TARTAN);
  b.box(0,4.767,-.3,45.56,.149,24.6,0xdfd5bc,M.WALL);
  for(let j=-3;j<=3;j++){
   const x=j*6.66;
   b.box(x,4.569,0,.219,.239,24.67,0x7e6956,M.WOOD);
   for(let k of [-1,0,1]){
    b.box(x,4.342,k*8,3.151,.159,.319,0x4c4c47,M.METAL);
    b.box(x,4.251,k*8,3.06,.063,.297,0xffecbf,M.LAMP);
    const pos=b.local(x,4.13,k*8);s.light(...pos,.65,0xffe0aa,7.8);
   }
  }
  for(let i=0;i<4;i++){
   const z=-9.4+i*4.73;
   for(const side of [-1,1])b.at(side*8.372,0,z,0,()=>{
     const w=7.74;
     solid(b,s,0,1.176,0,w,2.354,.635,oak,M.WOOD,'shelf');
     for(let k of [-1,0,1])b.box(k*(w/2-.063),1.187,0,.123,2.355,.926,lightWood,M.WOOD);
     for(let j=0;j<5;j++){
      b.box(0,j*.435+.124,0,w,.078,.899,lightWood,M.WOOD);
      b.detail(()=>{
       let a=-w*.5+.17;
       while(a<w*.5-.258){
        const t=R(.069,.222),h=R(.228,.376),c=R.pick(palette);
        const x=a+t/2;
        b.box(x,j*.435+.164+h/2,0,t-.011,h,.823+R(-.08,.046),c,M.WALL);
        if(R.chance(.31))b.box(x,j*.435+.216,0,t,.02,.87,brass,M.METAL);
        a+=t+R(.002,.044);
       }
      },2);
     }
     b.box(0,2.33,0,w+.09,.116,.98,lightWood,M.WOOD);
     b.at(-side*(w/2+.02),1.66,0,-side*PI*.5,()=>{
      b.sign(0,0,.055,.402,1.37,atlas.vertical(rowNames[i],'#f6dda9','#37534a'));
     });
     const [title,text]=libraryStories[i];
     anchor(b,s,'book',-side*(w/2+.3),1.34,0,'翻阅《'+title+'》',{title,text,range:3.08});
   });
  }
  for(let side of [-1,1]){
   for(const z of [-8,0,8]){
    const x=side*17.64;
    solid(b,s,x,.388,z,4.76,.777,1.67,0x915736,M.WOOD,'desk');
    b.box(x,.8,z,4.928,.126,1.862,0xd19765,M.WOOD);
    for(const q of [-1,1]){
     const xx=x+q*1.284;
     b.post(xx,.853,z,.131,.055,iron,M.METAL,10);
     b.post(xx,.896,z,.027,.54,brass,M.METAL,8);
     b.box(xx,1.42,z,.464,.106,.184,0x395346,M.METAL);
     b.box(xx,1.353,z,.433,.028,.156,0xffdd8b,M.LAMP);
     b.box(xx+.29,.884,z+.423,.49,.037,.322,0xfff4db,M.WALL);
     for(let k of [-1,1]){
      b.box(xx,.464,z+k*1.412,.602,.101,.482,0x693921,M.WOOD);
      b.box(xx,.723,z+k*1.613,.56,.59,.058,0x74472c,M.WOOD);
      for(let j of [-1,1])for(let l of [-1,1])b.box(xx+j*.244,.23,z+k*1.41+l*.178,.054,.46,.05,iron,M.METAL);
      anchor(b,s,'sit',xx,.56,z+k*1.462,'坐下自习',{seatY:library.y+.518,yaw:k>0?0:PI,range:1.94,indoors:true});
     }
    }
    s.shadow(x+library.x,z+library.z,6.214,2.973,.64,0,.68,true);
   }
  }
  // Reading counter. Accessible from the main door along the central aisle.
  solid(b,s,0,.564,-10.412,6.673,1.136,1.155,0x95653f,M.WOOD,'desk');
  b.box(0,1.171,-10.41,6.916,.138,1.357,0xdfb573,M.WOOD);
  b.box(0,2.433,-12.1,8.711,4.802,.396,0x27413e,M.WALL);
  label(b,atlas,'至诚书吧',0,3.016,-11.875,4.83,1.021,{color:0xfee6aa,bright:true,pixels:115});
  label(b,atlas,'Z H I C H E N G   L I B R A R Y',0,2.132,-11.862,3.621,.244,{face:'Georgia',color:0xddbd88,pixels:45});
  b.box(0,1.284,-10.43,.718,.095,.506,0x962d23,M.WOOD);
  b.box(0,1.34,-10.4,.658,.024,.464,0xfff9d8,M.WALL);
  anchor(b,s,'book',0,1.493,-9.466,'读书吧留言簿',{title:'给下一位来客',text:'如果你是第一次来科大，试着从一张照片开始走。\n\n到北图前拍一张黄昏，再去樱花园，摇响亭下的风铃。',range:3.36});
 });
}
function southSquare(b,s,atlas) {
 plaza(b,s,903,1454.4,52.63,24.15,0xc88e75,M.GRANITE,.073);
 plaza(b,s,903,1489,12.71,65.121,0xb5a994,M.TILE,.074);
 plaza(b,s,903,1511,51.77,16.68,0xc2ab92,M.TILE,.076);
 plaza(b,s,903,1552.39,11.661,64.13,0xbcad99,M.TILE,.076);

 for(let j of [-1,1]){
   const x=903+j*21.58;
   plaza(b,s,x,1522.24,4.38,118.4,0xcab99a,M.GARDEN,.081,false);
   for(let i=0;i<7;i++){
     const z=1470+i*16;
     if(abs(z-1511)<9)continue;
     lamp(b,s,x-j*2.941,.047,z-.62);
     s.benches.push({x:x+j*2.48,z,y:.074,yaw:-j*PI*.5});
   }
   for(let i=0;i<11;i++) {
     const z=1469+i*10.432;
     if(abs(z-1511)<9)continue;
     addTree(s,x+j*4.951,z,i%3===1?4:1,.88+i%4*.085,i*.883);
     if(i%2===0)addTree(s,903+j*13.71,z,0,1.12,i*.777);
     if(i%2===1)planter(b,s,903+j*14,.007,z,8.148,3.465,.671,0x758c42);
   }
   for(let i=0;i<4;i++){
     const z=1474.23+i*29;
     if(abs(z-1511)<13)continue;
     b.floor(903+j*13,.024,z,13.54,2.46,0xc2b89e,M.GARDEN);
     plot(b,s,903+j*13,z,13.54,2.46);
   }
 }
 b.at(903,0,1575,0,()=>{
  plaza(b,s,0,0,50.2,9.143,0xcab798,M.GRANITE,.076);
  solid(b,s,0,.87,0,35.42,1.618,1.15,0x642f28,M.GRANITE,'gate');
  b.box(0,.185,0,36.84,.331,1.861,0x3e3e39,M.GRANITE);
  b.box(0,1.796,0,35.77,.17,1.23,0x613634,M.GRANITE);
  b.box(0,1.334,0,35.71,1.36,1.179,0x6d3531,M.GRANITE);
  const uv=atlas.text('湖 南 科 技 大 学',{font:'STXingkai,KaiTi,serif',h:214,w:1704,pad:.024});
  b.sign(-5.47,1.2,.61,20.814,1.435,uv,0xf3c561,M.SCREEN);
  const latin=['HUNAN UNIVERSITY OF','SCIENCE AND TECHNOLOGY'];
  latin.forEach((t,i)=>label(b,atlas,t,10.31,1.431-i*.475,.612,10.61,.418,{color:0xfad789,bright:true,face:'Georgia',pixels:50}));
  b.at(0,1.15,-.612,PI,()=>label(b,atlas,'唯实惟新　至诚致志',0,0,0,21.31,1.222,{color:0xf8d38d,pixels:133}));
  for(const side of [-1,1]) {
    solid(b,s,side*18.791,1.54,0,1.446,3.021,1.511,0x454342,M.GRANITE,'gate');
    b.box(side*18.791,3.1,0,1.668,.221,1.696,edge,M.GRANITE);
    b.ball(side*18.791,3.542,0,.313,.357,.313,0xffebb2,M.LAMP,12,8);
    s.light(903+side*18.79,3.58,1575,1.32,0xffdfa6,9.72);
    b.box(side*18.794,1.65,.77,.819,.89,.036,0xb99a64,M.METAL);
    for(let i=0;i<3;i++) {
      const x=side*(20.55+i*1.55);
      b.post(x,.09,.065,.079,.982,0x6b6c63,M.METAL,8);
      b.post(x,.83,.065,.086,.079,0xf3c447,M.LAMP,8);
    }
    b.box(side*25.2,1.36,0,2.091,2.713,2.057,0x393e3e,M.GRANITE);
    b.box(side*25.2,1.91,0,2.146,1.381,2.121,0x41687d,M.WINDOW);
    b.box(side*25.2,2.797,0,3.34,.236,3.21,0x697270,M.METAL);
    s.obstacle(903+side*25.2,1575,2.19,2.16,0,2.88,0,'gate');
    for(let i=0;i<4;i++){
      b.box(side*(2.26+i*4.36),.226,.98,.471,.212,.286,iron,M.METAL);
      b.box(side*(2.26+i*4.36),.329,.979,.369,.036,.161,0xffefa4,M.LAMP);
      s.light(903+side*(2.26+i*4.36),.61,1576.129,.77,0xffd695,5.8);
    }
  }
  anchor(b,s,'story',0,1.11,1,'读南门校训',{range:4.56,omni:true,title:'唯实惟新，至诚致志',text:'面向南门，图书馆的蓝色塔顶在树梢后面。沿着中轴走，穿过南广场就能到书吧。'});
 });
 for(let i=-4;i<=4;i++){
  b.floor(903+i*.926,.109,1584,.491,8.25,0xf3efe1,M.LINE);
 }
 // A wider hardscape at the approach gives room to take in the gate inscription.
 b.floor(903,.049,1595,68.55,19.3,0x968e84,M.GRANITE);
 plot(b,s,903,1595,68.55,19.3,'gate');
}
export function south(b,s,atlas){
 b.at(library.x,0,library.z,0,()=>{
   libraryShell(b,s,atlas);readingHall(b,s,atlas);
 });
 s.features.push({name:'第一图书馆',x:library.x,z:library.z,type:'building',w:library.width,d:library.depth,h:45});
 s.soundZones.push({name:'至诚书吧',x:903,z:1420,w:46,d:25});
 southSquare(b,s,atlas);
}

