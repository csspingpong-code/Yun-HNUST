import {M,UP} from './geo.js';
import {PI,TAU,sin,cos,abs,tint} from './math.js';
import {solid,plot,deck,anchor} from './space.js';
import {emblem} from './ornament.js';
import {stair,plaza,label,iron,planter,brass,mottoLamp} from './craft.js';
import {scooter} from './gates.js';
import {addTree} from './flora.js';
import {sedan} from './parking.js';

const silver=0xcfcec6,trim=0xe6e5dd,glass=0x5892a2,rail=0xbabeb9;
export function condenser(b,a,x,y,z,type){
 const w=type?.748:1.024,h=type?1.16:.655;
 b.box(x,y+h*.5,z+.348,w,h,.467,0xdbd7c7,M.WALL);
 const uv=a.add('fan',96,96,(g,w,h)=>{
   g.translate(w/2,h/2);
   const disk=(r,c)=>{g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=c;g.fill()};
   disk(47,'#757779');disk(40,'#313639');disk(7,'#a9a797');
   for(let i=0;i<6;i++){
    g.rotate(TAU/6);g.beginPath();g.ellipse(21,3,14,7,.19,0,TAU);
    g.fillStyle='#62676a';g.fill();
   }
   g.strokeStyle='#abaea9';g.lineWidth=1.35;
   for(let i=8;i<44;i+=6){g.beginPath();g.arc(0,0,i,0,TAU);g.stroke()}
   for(let i=0;i<3;i++){
    g.rotate(PI/3);g.beginPath();g.moveTo(-41,0);g.lineTo(41,0);g.stroke();
   }
 });
 const r=type?.51:.572,cx=x-(type?.046:.113);
 for(let j=0;j<=(type?1:0);j++)b.sign(cx,y+.327+j*.523,z+.603,r,r,uv);
 b.detail(()=>{
   for(let k of [-1,1])b.box(x+k*.262,y-.018,z+.346,.068,.052,.654,iron,M.METAL);
   b.rod([x+w*.45,y+.165,z+.373],[x+w*.68,y+.11,z+.046],.035,.035,silver,M.WALL,6);
 });
}
function bay(b,x,y,z,w,h,splits=2){
 b.face(x,y,z,w+.139,h+.133,0xa1aaa7,M.METAL);
 b.face(x,y,z+.015,w,h,glass,M.WINDOW,splits,1);
 b.detail(()=>{
  for(let k=0;k<=splits;k++){
   b.box(x+(k/splits-.5)*w,y,z+.033,.047,h+.048,.074,rail,M.METAL);
  }
  b.box(x,y+h*.229,z+.053,w,.056,.068,rail,M.METAL);
  b.box(x,y-h*.5,z+.041,w+.139,.068,.118,rail,M.METAL);
 });
}
function shortFace(b,s,a,bank){
 for(let j=bank?1:0;j<7;j++){
   const y=j===0?.417:4.689+(j-1)*3.252;
   b.box(0,y,.315,19.33,.199,.762,trim,M.WALL,.68);
   b.box(0,y-.085,.668,19.437,.118,.073,0x9e9e95,M.METAL);
   for(let i=0;i<5;i++){
     const x=(i-2)*3.847;
     bay(b,x,y+1.235,.037,2.26,1.794);
   }
   b.detail(()=>{
     for(const i of [-2,2]){
      const x=i*3.835+(i===-2?(j%2?.215:1.44):.632);
      if(j===3&&i===-2)continue;
      condenser(b,a,x,y+.146,0,(j+1)%3!==0);
     }
   });
 }
 for(const q of [-1,1]){
  b.post(q*1.853,.582,.129,.072,23.51,trim,M.WALL,7);
  b.post(q*9.724,.041,.113,.096,24.12,trim,M.WALL,7);
 }
}
function bankFacade(b,s,a){
 const ruby=0x9b1529,black=0x192731;
 // A sign with separate metal letters, glazed doors, the 24-hour vestibule,
 // and a sheltered two-step granite landing, all facing west.
 b.face(0,2.18,.029,18.38,3.89,0x2c383f,M.WINDOW,13,2);
 for(const x of [-9.233,-4.605,1.231,4.227,9.454]){
   solid(b,s,x,2.194,.417,.633,4.466,.865,silver,M.CERAMIC,'pillar');
   b.box(x,.398,.437,.691,.691,.871,0x8c8985,M.GRANITE);
 }
 for(let j=0;j<6;j++){
   const x=-8.266+j*1.501;
   if(j>=3)continue;
   b.face(x,1.58,.071,1.485,1.933,0xc1d0ca,M.WALL);
   b.box(x,1.951,.087,.81,1.163,.031,0x284544,M.METAL);
   b.face(x,1.96,.124,.703,1.078,0xd9ece7,M.WALL);
   b.face(x,2.234,.144,.582,.251,0x629e8d,M.WALL);
 }
 for(const x of [-1.665,6.625]){
   const scale=x<0?1.344:.928;
   for(let k=-2;k<=2;k++){
    solid(b,s,x+k*.946*scale,1.847,.192,.063,3.323,.321,x<0?iron:trim,M.METAL,'doorway');
    if(abs(k)<2)b.box(x+k*.946*scale+(k===-1?.12:-.12),1.457,.344,.024,.582,.057,rail,M.METAL);
   }
   b.box(x,2.939,.235,3.799*scale,.123,.285,x<0?iron:trim,M.METAL);
   b.box(x,3.2,.226,3.906*scale,.424,.36,x<0?0x271f24:ruby,M.METAL);
   label(b,a,x<0?'欢迎光临    请注意脚下台阶':'24h   自助银行',x,3.195,.414,3.126*scale,.235,{color:x<0?0xff4c2c:0xfff8df,face:'Microsoft YaHei,sans-serif',bright:true,pixels:44});
 }
 b.face(2.676,1.611,.08,2.342,2.383,0xd8e7da,M.WALL);
 b.box(2.66,1.981,.102,.83,1.08,.042,0x515657,M.METAL);
 b.face(2.66,1.977,.148,.726,.989,0xe8e7de,M.WALL);
 b.box(0,4.093,.65,20.55,1.456,1.548,0xe4e5e3,M.WALL);
 for(const q of [-1,1])b.box(0,4.093+.711*q,1.387,20.618,.084,.116,0x5a5d5e,M.METAL);
 b.box(0,3.598,1.447,20.564,.086,.037,ruby,M.METAL);
 const mark=a.add('bank-sign',140,140,(c,w,h)=>{
   c.save();c.translate(w/2,h/2);c.strokeStyle='#b50d22';c.lineWidth=14;
   c.beginPath();c.arc(0,0,60,0,TAU);c.stroke();
   c.lineWidth=12;
   for(const y of [-23,23]){c.beginPath();c.moveTo(-31,y);c.lineTo(31,y);c.stroke()}
   c.beginPath();c.moveTo(0,-21);c.lineTo(0,21);c.stroke();
   c.fillStyle='#b50d22';for(const q of [-1,1])c.fillRect(q*37-12,-7,22,14);
   c.restore();
 });
 b.sign(-5.16,4.132,1.454,.883,.883,mark,0xffffff,M.SCREEN);
 for(const [name,x,w,h,face,color] of [
  ['ICBC',-6.939,2.245,.653,'Arial',black],['中国工商银行',-1.964,5.277,.747,'STXingkai,KaiTi,serif',black],
  ['24h',4.26,1.442,.555,'Arial',ruby],['自助银行服务区',7.36,4.249,.512,'Microsoft YaHei,sans-serif',black]
 ]){
  label(b,a,name,x+.017,4.105,1.438,w,h,{color:0x858786,face,pixels:64});
  label(b,a,name,x,4.146,1.498,w,h,{color,face,pixels:64});
 }
 b.box(0,.237,.7,19.872,.333,1.52,0xb3b0a7,M.GRANITE);
 deck(b,s,0,.756,19.878,1.542,.405);
 stair(b,s,0,1.44,19.874,.741,.404,3,0xb5b1a5);
 for(const side of [-1,1]){
   b.box(side*5.422,3.329,.82,3.945,.069,.195,0xffeacb,M.LAMP);
   s.light(...b.local(side*4.993,3.312,1.185),1.02,0xffe5cd,6.4);
 }
}


function parking(b,s,a){
 const y=.106;
 plaza(b,s,0,5.19,22.27,7.419,0x666466,M.ROAD,y,false);
 for(let i=0;i<8;i++){
   const x=(i-3.5)*2.694;
   if(i===3)continue;
   b.floor(x,y+.011,5.871,.084,4.944,0xe7e6d8,M.LINE);
   b.floor(x+.284,y+.013,3.429,.645,.089,0xe7e6d8,M.LINE);
 }
 for(const q of [-1,1]){
   b.floor(-1.337+q*1.409,.123,5.773,.115,5.294,0xe8a61a,M.LINE);
   b.floor(-1.337,.125,5.773+q*2.606,2.908,.117,0xf3aa19,M.LINE);
 }
 const uv=a.vertical('押运专用');
 b.quad([-2.017,.128,8.025],[-.657,.128,8.025],[-.657,.128,3.467],[-2.017,.128,3.467],0xf8ac20,M.PRINT,[uv[0],uv[1],uv[0]+uv[2],uv[1],uv[0]+uv[2],uv[1]+uv[3],uv[0],uv[1]+uv[3]],UP);
 for(const x of [-4.236,1.861,3.106]){
   for(const q of [-1,1])b.post(x+q*.229,.108,2.594,.033,.744,rail,M.METAL,8);
   b.box(x,.852,2.594,.486,.067,.067,rail,M.METAL);
   s.wall(b.world(x-.23,2.594),b.world(x+.23,2.594),.071,.901,.086,'rail');
 }
 sedan(b,s,-8.063,5.917,PI-.041,0xe8e9e4,true,y+.013);
 sedan(b,s,-5.397,5.792,PI+.037,0xa4a29a,false,y+.013);
}
function westJunction(b,s,a){
 const slate=0x918e87;
 plaza(b,s,887.204,1010.904,8.388,14.62,slate,M.TILE,.144,false);
 plaza(b,s,889.4,1015.536,5.6,4.702,0x999793,M.TILE,.151,false);
 for(let i=-3;i<=3;i++)b.floor(880+i*.773,.092,1014.133,.446,3.637,0xf6f4d9,M.LINE);
 for(const q of [-1,1]){
   b.floor(880+q*1.276,.095,1014.133+q*2.833,2.541,.186,0xecead8,M.LINE);
   b.floor(880+q*3.36,.169,1014.131,1.016,3.611,0xd7ae59,M.TILE,.42);
 }
 for(const [x,z,scale,kind] of [[884.49,1011.612,.991,0],[884.216,1006.871,1.072,1],[884.389,1001.691,.988,0],[875.623,1006.37,1.046,1],[875.144,1011.51,1.016,0],[875.23,1017.251,1.18,0],[876.016,1024.575,1.097,0]]){
   addTree(s,x,z,kind,scale,.719,0xf1fff4,0);
   b.floor(x,.187,z,1.604,1.604,0x5c4938,M.EARTH);
   for(let k of [-1,1]){
     b.box(x+k*.83,.163,z,.123,.101,1.785,slate,M.GRANITE);
     b.box(x,.165,z+k*.83,1.597,.113,.123,slate,M.GRANITE);
   }
 }
 mottoLamp(b,s,a,884.491,1015.76);
 b.at(876.675,0,1015.976,0,()=>{
   b.post(0,.128,0,.318,.76,0xffc322,M.WALL,12,.239);
   for(const i of [0,1,2]){
    for(let j=0;j<6;j++){
     const f=(k,y)=>[cos(k*TAU/12)*(.321-(y-.128)*.104),y,sin(k*TAU/12)*(.321-(y-.128)*.104)];
     const l=.271+i*.136,k=j*2+i%2;
     b.quad(f(k,l),f(k+1,l),f(k+1,l+.138),f(k,l+.138),0xc42024,M.WALL);
    }
   }
   s.circle(876.675,1015.976,.314,.871,0,'post');
 });
 for(let q=0;q<3;q++)scooter(b,s,823.634,1037.15+q*.978,1.123+q*.218,[0xe8dfcb,0x484c48,0x7c9fa0][q],q!==2,.115);
}


// North porch, facing Moon Lake. The ground floor is split around the
// entrance so the recessed passage and the back doors have real depth.
function northPorch(b,s,a){
 const stone=0xb4afa7,dark=0x514e4c,steel=0xbcbcb1;
 const y=.662;
 plaza(b,s,0,7.51,24.18,6.48,0xbdbab6,M.TILE,.092,false);
 for(let i=-5;i<=5;i++)b.floor(i*2,.096,7.51,.087,6.45,0xa19e98,M.GRANITE);
 b.box(0,.289,.02,16.18,.724,7.93,0xb9ab95,M.GRANITE);
 deck(b,s,0,.02,16.18,7.94,y);
 b.floor(0,y,0,16.243,8.016,0xc9beb0,M.TILE);
 stair(b,s,0,3.994,16.22,1.54,y-.093,4,0xc1b9ab,false,.093);
 plot(b,s,0,3.49,18.74,11.01,'entry');
 // Granite portal and the dotted glazing at either end of the lobby.
 for(const k of [-1,1]){
   solid(b,s,k*2.244,2.33,-1.52,.527,3.55,4.81,0x68625e,M.GRANITE,'pillar');
   solid(b,s,k*2.92,2.29,.402,1.658,3.97,.828,stone,M.GRANITE,'doorway');
   b.box(k*2.032,2.256,.69,.218,3.23,.424,0x665f57,M.GRANITE);
   b.box(k*1.513,2.153,.615,.886,2.954,.074,0x385351,M.GLASS);
   b.box(k*1.513,2.143,.664,.894,.136,.03,0xdbd6bb,M.METAL);
   b.box(k*1.092,2.157,.627,.045,2.983,.129,steel,M.METAL);
   s.obstacle(...b.world(k*1.534,.62),.951,.124,b.frame.yaw,3.78,.43,'doorway');
   const X=k*4.73;
   // Broad square piers with horizontal cladding joints.
   solid(b,s,X,2.254,1.54,1.186,3.858,3.17,stone,M.GRANITE,'pillar');
   for(let i=1;i<6;i++){
     const h=y+.577*i;
     b.box(X,h,1.544,1.193,.017,3.184,0x76716d,M.WALL);
     b.box(k*2.962,h,.824,1.664,.013,.024,0x787367,M.WALL);
   }
   bay(b,k*6.91,2.433,.116,3.06,2.63,2);
   b.box(k*6.91,.886,.118,3.25,.54,.42,0xa59e91,M.GRANITE);
   const inscriptions=k<0?['信息化工作办公室','网络信息中心']:['计算机科学与工程学院','湖南省重点实验室'];
   for(const [i,name] of inscriptions.entries()){
     const x=X+(i-.5)*.509;
     b.box(x,2.567,3.174,.49,2.78,.087,0x45443c,M.METAL);
     b.box(x,2.563,3.224,.466,2.75,.03,steel,M.METAL);
     b.sign(x,3.732,3.247,.296,.296,emblem(a));
     if(k>0&&i===1){
       for(const [j,t] of ['服务计算与','软件服务新技术'].entries()){
         b.sign(x+(j===0?.098:-.098),3.065,3.252,.165,.912,a.vertical(t),0x222426);
       }
       b.sign(x,1.991,3.252,.327,1.112,a.vertical(name),0x1f2224);
     }else{
       label(b,a,'湖南科技大学',x,3.49,3.25,.41,.075,{color:0x28303c,pixels:36});
       b.sign(x,2.401,3.255,.345,1.94,a.vertical(name),0x202325);
     }
   }
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
     const u=k*(2.621+i*.647),v=3.167-j*.458;
     b.box(u,v,.846,.61,.405,.037,j===2?0xa99e83:0xabaeac,M.METAL);
     b.sign(u-.226,v+.123,.875,.079,.079,emblem(a));
     for(let l=0;l<3;l++)b.face(u,v+.018-l*.057,.872,.417-(l===2?.077:0),.017,j===0?0x804039:0x444841);
   }
 }
 b.box(0,3.861,.385,4.28,.465,1.05,0x81796b,M.GRANITE);
 b.box(0,4.258,-1.876,4.42,.511,4.251,0xc9bfb3,M.WALL);
 b.box(0,2.234,-3.71,4.139,3.714,.182,0x584c42,M.WALL);
 b.face(0,2.124,-3.613,3.484,2.883,0x2c4448,M.WINDOW,4,1.16);
 for(let q of [-1,1])b.box(q*.109,1.879,-3.56,.049,.648,.087,brass,M.METAL);
 solid(b,s,0,4.741,1.69,15.94,1.108,3.919,0xa57869,M.GRANITE,'canopy');
 b.box(0,4.18,1.71,15.811,.124,3.784,dark,M.METAL);
 for(let i=-9;i<=9;i++){
   b.face(i*.82,4.743,3.656,.02,1.106,0x825c51,M.GRANITE);
   b.box(i*.82,4.116,1.719,.014,.012,3.767,0x302d2c,M.METAL);
 }
 for(const z of [.905,2.619])for(let k=-2;k<=2;k++){
   const x=k*2.74;
   b.box(x,4.103,z,.575,.042,.492,0x1e2021,M.METAL);
   b.box(x,4.076,z,.395,.022,.331,0xffe9c5,M.LAMP);
 }
 for(let k=-1;k<=1;k++)s.light(...b.local(k*4.5,3.776,2.289),.873,0xffe7cd,6.15);
 b.box(0,3.96,-1.82,1.157,.085,.411,0xffe8b8,M.LAMP);
 s.light(...b.local(0,3.77,-1.54),.91,0xfff0d6,5.123);
 // Ochre utility cabinet and a low stone bench.
 solid(b,s,-3.576,1.209,1.271,.671,.811,.471,0xbd6a2a,M.METAL,'utility');
 b.box(-3.576,1.623,1.274,.731,.074,.533,0x95532d,M.METAL);
 for(let q of [-1,1])b.post(-3.576+q*.253,y,1.271,.061,.24,iron,M.METAL,7);
 solid(b,s,-6.94,.884,1.988,2.11,.431,.51,0xaaa599,M.GRANITE,'bench');
 anchor(b,s,'sit',-6.94,1.401,2.19,'坐在门廊下',{seatY:1.111,yaw:0,range:2.08,bench:true});
 anchor(b,s,'story',4.71,2.192,3.36,'读逸夫楼铭牌',{title:'逸夫教学楼',text:'计算机科学与工程学院\n服务计算与软件服务新技术湖南省重点实验室\n\n门廊另一侧的两块铭牌上写着「信息化工作办公室」和「网络信息中心」。',range:2.74});
}

export function yifu(b,s,a){
 const cx=847,cz=1031,w=40,d=20.05,h=24.221;
 b.at(cx,0,cz,0,()=>{
  const recess=3.86,lintel=4.14;
  solid(b,s,0,(h+lintel)/2,0,w,h-lintel,d,silver,M.CERAMIC,'upper');
  solid(b,s,0,lintel/2,recess/2,w,lintel,d-recess,silver,M.CERAMIC);
  for(const q of [-1,1])solid(b,s,q*11.05,lintel/2,-(d-recess)/2,17.9,lintel,recess,silver,M.CERAMIC);
  plot(b,s,0,0,w+.94,d+.87,'building');
  b.box(0,h+.021,0,w+1.669,.294,d+1.768,trim,M.WALL);
  b.box(0,h+.225,0,w+1.713,.141,d+1.798,0x889494,M.METAL);
  b.box(4,h+.873,1.386,8.519,1.62,5.496,silver,M.CERAMIC);
  b.box(4,h+1.747,1.386,9.146,.184,6.072,trim,M.WALL);
  for(const side of [-1,1]){
    b.at(w*.5*side,0,0,side*PI/2,()=>{
     shortFace(b,s,a,side<0);
     if(side<0){bankFacade(b,s,a);parking(b,s,a)}
    });
    b.at(0,0,d*.5*side,side<0?PI:0,()=>{
     const north=side<0,X=north?-3.491:0;
     for(let j=0;j<7;j++){
      const y=j===0?.457:4.689+(j-1)*3.252;
      if(north&&j===0){
        for(const q of [-1,1])b.box(q*14.27,y,.111,11.48,.212,.342,trim,M.WALL);
      }else{
        b.box(0,y,.039,w+.09,.11,.126,trim,M.WALL);
        b.box(X,y+.046,.294,north?32.637:38.54,.282,.729,trim,M.WALL,.692);
      }
      for(let i=0;i<(north?8:10);i++){
       const x=(i-(north?3.5:4.5))*3.936+X;
       if(north&&j===0&&abs(x)<9.56)continue;
       bay(b,x,y+1.284,.032,3.654,1.872,3);
       if((i*5+j*2)%7===0)b.detail(()=>condenser(b,a,x+.964,y+.204,0,false));
      }
     }
     if(north){
       b.post(12.752,.17,.167,.084,h-.34,trim,M.WALL);
       b.post(19.618,.17,.167,.084,h-.34,trim,M.WALL);
       [...'逸夫教学楼'].forEach((f,i)=>{
          const y=h-3.179-i*1.863;
          label(b,a,f,17.526,y-.061,.202,1.448,1.551,{color:0x66512c,pixels:94});
          label(b,a,f,17.452,y,.241,1.448,1.551,{color:0xffdd8d,pixels:94,bright:true});
       });
       northPorch(b,s,a);
     }
    });
  }
 });
 s.features.push({name:'逸夫教学楼',x:cx,z:cz,w,d,h,yaw:PI,type:'building'});
 westJunction(b,s,a);
 plaza(b,s,815.3,cz,5.8,21,0xbab5a9,M.TILE,.09,false);
 s.reserve(814,cz,9,17,0,'lawn');
 for(const q of [-1,1]){
   planter(b,s,cx+q*13.77,.031,cz-11.834,9.91,2.117,.779,0x5a7137);
   for(let i=0;i<2;i++)addTree(s,cx+q*(11.77+i*4.338),cz-11.809,4,.739+i*.159,q*.473);
 }
 s.reserve(cx,1009,19.9,12.48,0,'lawn');
}

