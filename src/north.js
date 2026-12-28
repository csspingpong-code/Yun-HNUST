import {M} from './geo.js';
import {mingSteps,northernGardens} from './gardens.js';
import {biologyLane,northDrive,avenueX,avenueHeight,ground,square as terrace} from './plan.js';
import {PI,sin,cos,abs,rng,lerp} from './math.js';
import {solid,plot,deck,anchor} from './space.js';
import {stair,label,plaza,planter,wallRail} from './craft.js';
import {sedan} from './parking.js';
import {addTree} from './flora.js';
import {scooter} from './gates.js';

const white=0xe7e5da,tan=0xb3a489,grey=0x737476,blue=0x38708a,steel=0xbabebd;
function pane(b,x,y,z,w,h,n=4,col=0x364855){
 b.face(x,y,z,w,h,col,M.WINDOW,n,1);
 b.box(x,y-h/2,z+.046,w+.1,.121,.183,grey,M.METAL);
 b.detail(()=>b.box(x,y+h*.175,z+.035,w,.055,.076,steel,M.METAL));
}
function block(b,s,name,w,d,h,c){
 solid(b,s,0,h/2,0,w,h,d,c,M.CERAMIC);
 plot(b,s,0,0,w+.3,d+.26,'building');
 const [x,z]=b.world(0,0);
 if(name)s.features.push({type:'building',name,x,z,w,d,h,yaw:b.frame.yaw});
 b.box(0,h+.04,0,w+.42,.19,d+.42,white,M.WALL);
}
function lettering(b,a,name,x,y,z,size){
 label(b,a,name,x+.023,y-.035,z,size*name.length,size,{color:0x603a1e});
 label(b,a,name,x,y,z+.052,size*name.length,size,{color:0xffcc73,bright:true});
}
function portal(b,s,z,w){
 solid(b,s,0,2.3,z+.291,w,4.61,.615,grey,M.GRANITE,'doorway');
 pane(b,0,2.4,z+.623,w-.38,3.71,9,0x344851);
 for(let j=-3;j<=3;j++)b.box(j*w/8,2.071,z+.68,.05,2.96,.06,steel,M.METAL);
 b.box(0,4.387,z+1.87,w+.94,.399,3.574,white,M.WALL);
 for(let k of [-1,1])solid(b,s,k*(w/2-.18),2.17,z+3.07,.48,4.34,.494,white,M.GRANITE,'column');
 b.box(0,.29,z+1.986,w+.93,.631,4.016,grey,M.GRANITE);
 deck(b,s,0,z+2,w+.94,4.08,.61);
 stair(b,s,0,z+4,w+.94,1.714,.61,4);
}
function teaching(b,s,a,eight){
 const w=eight?49:53,n=eight?7:8,h=n*3.48+1.107,z=8.77;
 const name=eight?'第八教学楼':'第九教学楼';
 block(b,s,name,w,2*z,h,eight?tan:0xc4b9a2);
 for(let q of [-1,1]){
   b.at(0,0,q*z,q===1?0:PI,()=>{
    const front=q===1;
    const span=(w-12)/10;
    for(let k=0;k<n;k++){
     const y=2.214+k*3.48;
     for(let i=-5;i<=5;i++){
       if(eight&&front&&(abs(i)<2||i===5)||!eight&&front&&k===0&&abs(i)<2)continue;
       const x=i*span;
       pane(b,x,y,.033,span-.245,2.404,4);
       if((i*7+k)%3===0){
         b.box(x+.86,y-.744,.387,.845,.593,.47,0xd6d2c8,M.WALL);
         b.rod([x+.934,y-.74,.621],[x+.934,y-.74,.641],.218,.218,grey,M.METAL,12);
       }
     }
     const len=eight&&front?w-8:w-1.02;
     b.box(eight&&front?-3.56:0,y-1.543,.652,len,.201,1.441,white,M.WALL);
     if(!eight)b.box(0,y-1.035,.614,len,.75,1.05,k>4?tan:white,M.WALL);
    }
    for(let j=-6;j<=6;j++){
     if(eight&&front&&(j===5||j===6||abs(j)<2))continue;
     const x=(j+.5)*span;if(abs(x)>w/2-.22)continue;
     solid(b,s,x,h/2,.888,.348,h,1.741,white,M.WALL,'pillar');
    }
    b.box(0,h+.92,1.697,w-.149,.346,.326,grey,M.METAL);
    for(let j=-13;j<=13;j++)b.box(j*(w-1)/26,h+.914,-.651,.214,.306,4.891,grey,M.METAL);
    for(let j=-2;j<=2;j++)b.box(j*(w-1)/4,h+.473,.17,.291,1.003,3.38,white,M.WALL);
    if(!front){
      if(eight){
        solid(b,s,0,2.65,.95,11.52,5.3,1.94,tan,M.CERAMIC);
        portal(b,s,1.96,9.3);
        b.box(0,4.94,5.47,5.96,1.04,.28,0x304759,M.METAL);
        lettering(b,a,name,0,4.94,5.67,.81);
        // This entrance is oblique. Let both corners reach the pavement,
        // without allowing the forward corner to enter the opposite lane.
        const start=7.44,width=10.2,walk=biologyLane.p[0][1]+biologyLane.half;
        const end=(b.frame.z-walk+abs(b.frame.s)*width/2)/-b.frame.c;
        plaza(b,s,0,(start+end)/2,width,end-start,0xbab2a6,M.TILE,.085,false);
      }else{
        // North entrance overlooking Ming Lake.
        b.box(0,1.05,3.2,22,2.1,6.4,grey,M.GRANITE);
        deck(b,s,0,3.2,22,6.4,2.1);
        stair(b,s,0,6.4,22,6.3,2.1,14,0x827971);
        plot(b,s,0,6.4,23,13);
        pane(b,0,4.22,1.87,13,4.24,12);
        for(const x of [-10,-6,6,10])solid(b,s,x,4.37,5,.48,4.6,.48,white,M.WALL,'pillar');
        b.box(0,6.83,3.34,23,.55,6.84,white,M.WALL);
        lettering(b,a,name,0,7.55,6.78,.96);
      }
      return;
    }
    if(eight){
     solid(b,s,0,h*.5+.619,1.206,11.32,h+1.246,2.477,0xbcb19e,M.CERAMIC);
     b.face(0,h*.5+2.943,2.478,8.04,h-5.224,blue,M.WINDOW,8,13);
     for(let k=0;k<9;k++)b.box((k-4)*1.008,h*.5+2.943,2.518,.055,h-5.224,.076,grey,M.METAL);
     for(let i=0;i<5;i++)lettering(b,a,name[i],20.22,h-4.774-1.35*i,.089,.916);
     b.box(0,5.56,2.563,11.68,2.06,.341,white,M.WALL);
     for(let i=-5;i<=5;i++)b.face(i*.857,5.61,2.761,.601,1.51,0x9f7657,M.GRANITE);
     portal(b,s,2.453,10.698);
    }else{
     b.box(0,h-6.872,1.674,w-7,.822,.611,white,M.WALL);
     for(const q of [-1,1])solid(b,s,q*16.577,(h-7)*.5,1.5,.911,h-7,1.59,white,M.WALL,'pillar');
     b.box(0,h+1.432,-4,4.611,2.84,4.91,tan,M.WALL);
     solid(b,s,0,2.547,.757,10.264,5.092,1.597,tan,M.CERAMIC);
     portal(b,s,1.542,10.234);
     lettering(b,a,name,0,5.341,2.162,.745);
    }
   });
   b.at(q*w/2,0,0,q*PI/2,()=>{
    for(let k=0;k<n;k++)for(let i=-1;i<2;i++)pane(b,i*5.2,2.2+k*3.48,.026,2.832,2.13);
   });
 }
 if(eight){
  addTree(s,548,760,4,.726);
  plot(b,s,8,21,31,17,'courtyard');
  plaza(b,s,0,19,13.8,13,0x918d86);
  for(let q of [-1,1]){
    planter(b,s,q*12.54,0,18.32,8.67,2.04,1.09,0x526a35);
    for(let i=0;i<4;i++){
      scooter(b,s,q*(8.19+i*.92),15.74,2.91+i*.162,[white,0xa55454,0x354550,0xe3c4ad][i],false,.04);
    }
  }
 }else{
  plot(b,s,0,37,17,18,'courtyard');
  plaza(b,s,0,22.46,38,19.717,0x635f60,M.ROAD,.099,false);
  for(const k of [-1,1])for(let i=0;i<6;i++){
    b.floor(k*9.04,.113,16.33+2.61*i,5.42,.1,white,M.LINE);
    if(i<5&&(i+k)%3!==0)sedan(b,s,k*9.012,17.632+2.61*i,-k*PI/2,i%2?0x697276:white,i%2===1);
  }
 }
}
function streetlight(b,s,a,x,z){
 const green=0x19604a;
 b.post(x,.018,z,.086,5.607,green,M.METAL,9,.061);
 for(let i=0;i<8;i++){
   const p=j=>[x-1.341*(1-cos(j*PI/16)),5.62+1.408*sin(j*PI/16),z];
   b.rod(p(i),p(i+1),.061,.062,green,M.METAL,7);
 }
 b.ball(x-1.507,7.02,z,.437,.113,.168,grey,M.METAL);
 b.ball(x-1.507,6.98,z,.387,.085,.146,0xfff1bb,M.LAMP);
 b.box(x-.48,4.124,z,.765,1.824,.046,0xadd1e5,M.WALL);
 b.box(x-.48,3.452,z,.773,.409,.056,0x286296,M.WALL);
 for(let i=0;i<3;i++)b.sign(x-.224-i*.238,4.36,z+.031,.185,1.153,a.vertical(['建设美丽校园','共创文明城市','守护绿色家园'][i]),0x245079);
 for(const y of [3.19,5.061])b.box(x-.41,y,z,1.011,.039,.055,steel,M.METAL);
 s.circle(x,z,.112,6.12);s.light(x-1.4,6.79,z,1.18,0xffedce,10);
}


function arts(b,s,a){
 b.at(336,0,519.5,PI+.52,()=>{
   const c=0xc6ae94,rock=0x605952;
   block(b,s,'美术楼',40,14,15.51,c);
   pane(b,0,8.69,7.053,13.42,12.66,10);
   for(let i=0;i<6;i++)b.box(0,2.654+2.081*i,7.142,13.514,.114,.083,steel,M.METAL);
   for(let q of [-1,1]){
     b.at(q*13.55,0,2.2,0,()=>{
       block(b,s,'',12.9,16,14.024,c);
       for(const x of [-5.9,5.9])b.box(x,14.8,7.23,.45,1.55,.48,c,M.CERAMIC);
       b.box(0,15.72,7.23,12.25,.47,.48,c,M.CERAMIC);
       for(let i=-1;i<=1;i++){
         pane(b,i*3.848,4.69,8.039,2.873,6.542,3);
         pane(b,i*3.848,10.9,8.039,2.837,i<0?2.006:1.18,3);
         b.box(i*3.848,5.29,8.147,2.94,.099,.177,white,M.METAL);
       }
     });
     solid(b,s,q*6.1,5.57,9.72,1.61,11.16,5.44,rock,M.GRANITE);
     for(let i=0;i<2;i++){
       const x=q*(7.511+i*2.32);
       b.box(x,3.65,10.389,2.245,5.492,.404,rock,M.GRANITE);
       b.face(x,3.7,10.614,1.864,4.791,white,M.WALL);
       label(b,a,i?'设计':'绘画',x,4.959,10.657,1.505,.565,{color:0x964236});
       b.sign(x,3.301,10.653,.832,1.65,a.vertical('美术作品展'),0x387083);
     }
   }
   // Recessed glazed link, swept canopy and freestanding stone lintel.
   const curve=(x,t)=>[x,6.67+6.08*t*t,12.77-5.05*t];
   for(let i=-3;i<=3;i++){
     const x=i*1.43;
     for(let j=0;j<12;j++){
       b.beam(curve(x,j/12),curve(x,(j+1)/12),1.405,.22,0xbab2a8,M.GRANITE);
       b.beam(curve(x-.715,j/12),curve(x-.715,(j+1)/12),.081,.34,white,M.CERAMIC);
     }
   }
   for(let i=-1;i<=1;i++)b.at(i*3.55,0,12.36-.17*i*i,-i*.094,()=>{
     b.box(0,9.85,0,3.59,1.63,.73,0xd3c1a7,M.CERAMIC);
     lettering(b,a,'美术楼'[i+1],0,9.853,.387,1.36);
   });
   b.box(6.1,3.26,12.49,.768,4.36,.116,0x935833,M.METAL);
   b.sign(6.1,3.26,12.56,.65,4.14,a.vertical('齐白石艺术学院'),0xffd693);
   solid(b,s,0,3.12,8.546,10.661,6.27,3.221,rock,M.GRANITE);
   pane(b,0,3.016,10.191,9.656,5.511,8);
   b.detail(()=>{
     for(let i=-4;i<=4;i++)b.box(i*1.2,3.02,10.24,.067,5.52,.081,steel,M.METAL);
     for(const y of [.28,2.94,4.46,5.78])b.box(0,y,10.25,9.68,.085,.09,steel,M.METAL);
     for(const q of [-1,1]){
       for(const k of [-1,1])b.box(q*2.4+k*.12,1.57,10.37,.052,.674,.062,white,M.METAL);
       for(let j=1;j<19;j++)b.box(q*6.1,j*.58,12.45,1.61,.032,.025,0x3f3934,M.GRANITE);
       b.box(q*6.1,9.79,12.62,.44,.79,.34,white,M.LAMP);
     }
   });
   b.box(0,6.44,10.993,11.037,.441,4.447,0xd9d3c1,M.METAL);
   for(let j=-5;j<=5;j++)b.box(j,6.829,11.091,.123,.489,4.418,steel,M.METAL);
   plot(b,s,0,24,31,14,'lawn');
   plaza(b,s,0,20.72,7,5.78,0xbdb4a7,M.TILE,.086,false);
   plaza(b,s,0,14.12,26,7.44,0x766f69,M.ROAD,.093,false);
   for(const q of [-1,1]){
     planter(b,s,q*8.7,0,17.23,5.4,1.23,.951,0x687939);
     for(let i=0;i<2;i++)sedan(b,s,q*(7.9+3*i),13.123,.104,i?white:q>0?0x365488:0x99352a);
   }
   anchor(b,s,'story',0,1.715,10.553,'看展览海报',{title:'雨天的速写',text:'把弧形招牌、斜立的石片和细长的窗格画在一张纸上。等雨停了，树影和倒影又会给这座楼换一副模样。'});
 });
 b.at(280,0,473,PI/2,()=>{
   block(b,s,'国际教育楼',30,15,11.413,0xc59579);
   for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)pane(b,i*4.037,2.1+3.567*j,7.561,3.116,2.069,4);
   for(const q of [-1,1])b.at(q*15.031,0,0,q*PI/2,()=>{
     for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)pane(b,4.539*i,2.1+3.567*j,.017,3.183,2.069);
   });
   const coral=0xcc9176;
   for(const q of [-1,1]){
     solid(b,s,q*6.13,5.85,8.34,1.28,11.7,1.76,coral,M.CERAMIC);
     b.box(q*6.13,11.78,8.34,1.5,.18,2,white,M.WALL);
   }
   // Taller stair tower at the left end.
   b.at(-12.55,0,5,0,()=>{
     block(b,s,'',5,7,17.5,coral);
     for(let j=0;j<5;j++){
       pane(b,0,1.9+3.38*j,3.56,3.6,2.66,4);
       b.box(0,3.31+3.38*j,3.91,5,.18,1.1,white,M.WALL);
     }
   });
   pane(b,0,5.01,8.28,11,9.82,10,0x385364);
   for(let i=-5;i<=5;i++)b.box(i*1.084,5,8.41,.081,9.8,.09,0x874844,M.METAL);
   for(let j=1;j<6;j++)b.box(0,j*1.65,8.41,11,.076,.09,0x874844,M.METAL);
   portal(b,s,8.01,6.22);
   b.box(0,10.62,8.34,11.16,1.51,1.71,coral,M.CERAMIC);
   for(const y of [10,11.25])b.box(0,y,9.24,11.12,.104,.17,white,M.WALL);
   lettering(b,a,'国际教育楼',0,10.64,9.29,.93);
   plaza(b,s,0,14.1,30,8.4,0x85817c,M.ROAD,.098,false);
   for(const q of [-1,1])for(let i=0;i<2;i++)sedan(b,s,q*(9+i*3.5),14.85,.06,i%2?0x32363b:white);
 });
 s.reserve(297,473,7,9,0,'lawn');
 for(let i=-4;i<=4;i++)b.floor(305+i*.8,.09,473,.46,3.96,white,M.LINE);
 plaza(b,s,373.65,485.09,6.97,5.082,0x85817c,M.ROAD,.105,false);
 for(let i=0;i<9;i++)b.floor(361.1+(i-4)*.774,.096,493.861,.432,3.863,white,M.LINE);
 for(let i=0;i<4;i++){
   streetlight(b,s,a,379.161-i*.347,481-i*23);
   if(i)planter(b,s,381.69-i*.347,0,474-i*23,1.201,9.61,.881);
 }
 streetlight(b,s,a,317.32,508.43);
}
function bare(s,b,x,z,seed){
 const R=rng(seed);
 b.post(x,.002,z,.236,1.204,white,M.WALL,9,.191);
 b.post(x,1.183,z,.193,5.893,0x544338,M.BARK,8,.072);
 for(let i=0;i<12;i++){
   const d=i*2.4,h=2.776+i*.348,r=R(.927,2.275);
   const u=[x+sin(d)*r,h+R(1.398,2.608),z+cos(d)*r];
   b.rod([x,h,z],u,.073,.021,0x534538,M.BARK,6);
   for(let j=0;j<5;j++){
     const p=[x,h,z].map((v,k)=>lerp(v,u[k],.41+j*.144));
     b.rod(p,[p[0]+R(-.67,.67),p[1]+R(.417,1.672),p[2]+R(-.72,.72)],.023,.006,0x574237,M.BARK,4);
   }
 }
 s.circle(x,z,.239,6);s.shadow(x,z,3,3,.388,0,.8,true);
}
function northeast(b,s,a){
 plaza(b,s,385,580,34,37,0xaca596,M.TILE,.139,false);
 for(let k=0;k<6;k++)b.floor(385,.15,565+k*6.1,33.8,.217,grey,M.GRANITE);
 for(let k=0;k<4;k++){
   const x=k%2?393:377,z=k<2?572:588;
   b.floor(x,.159,z,3.881,4.181,0xbb9e63,M.EARTH);
   bare(s,b,x,z,k+218);
   b.post(x+1.886,.144,z+.55,.085,3.672,grey,M.METAL,7);
   s.circle(x+1.886,z+.55,.106,4);
   b.box(x+1.886,2.162,z+.55,.358,2.397,.142,white,M.WALL);
   b.sign(x+1.886,2.158,z+.641,.241,2.26,a.vertical('全国大学生书画作品展'),0x964562);
 }
 b.at(379,0,555,0,()=>{
   block(b,s,'',20,12,9.6,0xe5e2d5);
   for(let q of [-1,1])b.at(q*8.041,0,6.231,q*.445,()=>{
     block(b,s,'',6.567,5.21,9.625,0xdedccf);
     for(let j=0;j<=1;j++)for(let i=-1;i<=1;i++)pane(b,i*1.943,2.254+4.586*j,2.644,1.266,2.564,2);
   });
   portal(b,s,6.02,9.44);
   lettering(b,a,'书画展厅',0,4.424,9.727,.412);
 });
 planter(b,s,374,.068,597.764,10.541,2.302,.817,0x61404a);
 for(let i=0;i<3;i++){
   b.ball(380+i*2.6,.438,596.62,.332,.332,.332,grey,M.GRANITE);
   s.circle(380+i*2.6,596.62,.332,.761);
 }
}


function mingSculpture(b){
 const silver=0xf6f7f6,finish=M.CHROME;
 // The folded steel chevrons sit on a pale inset in the black stone plinth.
 b.box(0,1.372,-.09,5.51,.025,3.87,0xc5b9a0,M.GRANITE);
 for(let i=-3;i<=3;i++){
   const x=i*.69,peak=3.42-.225*abs(i);
   for(const sign of [-1,1]){
     b.beam([x,1.385,sign*1.77],[x,peak,0],.312,.136,silver,finish);
     b.beam([x-.139,1.398,sign*1.77],[x-.139,peak+.017,0],.032,.137,steel,finish);
   }
 }
 for(let i=0;i<3;i++)b.at(0,0,0,i*PI*2/3,()=>{
   const r=1.79;
   b.post(0,1.38,r,.132,10.64,silver,finish,16,.071);
   b.ball(0,12.069,r,.146,.146,.146,silver,finish,14,9);
   // Curved upper and lower edges meet the outer shaft tangentially.
   const rib=t=>{
     const z=r*sin(t*PI/2),low=5.28+2.94*cos(t*PI/2);
     const high=9.09-.57*sin(t*PI*1.6)+2.07*t**3;
     const w=.127-.075*t;
     return [[-w,low,z],[w,low,z],[w,high,z],[-w,high,z]];
   };
   let prev=rib(0);
   for(let k=1;k<=28;k++){
     const next=rib(k/28);
     for(let j=0;j<4;j++){
       const q=(j+1)%4;
       b.quad(prev[j],prev[q],next[q],next[j],silver,finish);
     }
     prev=next;
   }
 });
 b.post(0,8.14,0,.224,1.39,silver,finish,18,.104);
 b.post(0,9.16,0,.455,.104,silver,finish,28,.35);
 b.ball(0,10.04,0,.814,.814,.814,silver,finish,44,28);
}

function square(b,s,a){
 mingSteps(b,s);
 const {x,z,yaw}=terrace;
 b.at(x,.008,z,yaw,()=>b.at(13.56,0,.24,0,()=>{
   solid(b,s,0,.772,-.176,7.918,1.128,5.143,0x292323,M.GRANITE,'monument');
   b.box(0,1.326,-.16,7.991,.086,5.24,0x383437,M.METAL);
   lettering(b,a,'明湖广场',0,.821,2.433,.898);
   mingSculpture(b);
   anchor(b,s,'story',0,1.032,2.512,'看明湖广场题字',{title:'明湖广场',text:'背向湖水，透过雕塑一侧的树梢可以望见九教楼顶的横梁。雨天来时，木台上还能看到天光。'});
 }));
}
function dividedAvenue(b,s,a){
 const c=northDrive.c;
 for(const [start,end] of [[122,143],[155,173],[182,195],[205,216]]){
   const line=[];
   for(let i=start;i<=end;i++){
     const p=c.at(i);line.push([p.x,p.z]);
   }
   b.strip(line,1.22,(x,z)=>.23+ground(x,z),0x837b72,M.GRANITE);
   b.strip(line,.95,(x,z)=>.24+ground(x,z),0x594334,M.EARTH);
   for(let j=1;j<line.length;j++)for(const q of [-1,1]){
     const p=c.at(start+j-1,q*.556),d=c.at(start+j,q*.556);
     b.beam([p.x,.15+ground(p.x,p.z),p.z],[d.x,.15+ground(d.x,d.z),d.z],.12,.22,0xb0a79b,M.GRANITE);
   }
   for(let i=start+2;i<end;i+=7){
     const p=c.at(i);
     addTree(s,p.x,p.z,0,.735);

   }
   const p=c.at(end-1);
   b.at(p.x,ground(p.x,p.z),p.z,p.yaw,()=>{
     b.post(0,.2,0,.084,6.25,white,M.METAL,10,.057);
     b.post(0,.2,0,.088,1.51,0x29587e,M.METAL);
     for(const q of [-1,1]){
       b.rod([0,5.43,0],[q*1.76,6.16,0],.06,.04,steel,M.METAL);
       b.box(q*1.76,6.13,0,.64,.12,.29,white,M.LAMP);
       b.box(q*.68,6.54,0,1.29,.08,1.02,0x293952,M.METAL);
       for(let j=-2;j<=2;j++)b.box(q*.68+j*.24,6.59,0,.014,.02,1,steel,M.METAL);
     }
     s.circle(p.x,p.z,.1,6.6+ground(p.x,p.z));
   });
 }
 for(let j=-5;j<=5;j++){
   const p=c.at(200,j*.67);
   b.at(p.x,.098+ground(p.x,p.z),p.z,p.yaw,()=>b.floor(0,0,0,.38,3.7,white,M.LINE));
 }
 s.reserve(591,694,7,12,0,'paving');
 biologyWalk(b,s);
 // Brick west entrance and the covered passage between the teaching wings.
 b.at(597,0,694,-PI/2,()=>{
   const red=0x934939;
   for(const q of [-1,1]){
     solid(b,s,q*6,5.3,-3,4.7,10.6,6,red,M.BRICK);
     for(let j=-1;j<=1;j++){
       const x=q*6+j*1.23;
       pane(b,x,3.57,.06,.76,5.9,1);
       b.box(x+.52,3.6,.16,.25,7.2,.38,red,M.BRICK);
     }
   }
   solid(b,s,0,8.38,-3,7.4,4.45,6,red,M.BRICK,'upper');
   for(let i=-3;i<=3;i++)pane(b,i*2.25,8.95,.065,1.71,1.45,2);
   b.box(0,10.6,-3,17,.19,6.33,0xd5b59a,M.WALL);
   solid(b,s,0,2.97,-1.27,7.31,5.94,.25,0x373738,M.METAL,'doorway');
   pane(b,0,2.92,-1.11,7.14,5.61,8);
   for(let j=-3;j<=3;j++)b.box(j*.89,2.89,-1.03,.068,5.65,.09,steel,M.METAL);
   b.box(0,3.13,-.99,7.22,.077,.12,steel,M.METAL);
   for(const q of [-1,1])b.box(q*.152,1.56,-.92,.055,.92,.09,0xdcb778,M.METAL);
   lettering(b,a,'知行楼',0,6.98,.136,.85);
   plaza(b,s,0,-1.3,17,14.2,0x99958d,M.TILE,.087,false);
 });
 for(const q of [-1,1])for(let i=0;i<5;i++){
   const z=694+q*(4.1+i*.92),x=594.59;
   scooter(b,s,x,z,1.37+i*.09,[white,grey,0x69848b,0x9a423c,0xc7bca5][i],i%2===0,.09);
 }
}
export function photoNorth(b,s,a){
 b.at(441,0,740,0,()=>teaching(b,s,a,false));
 b.at(529,0,742,.08,()=>teaching(b,s,a,true));
 westCourt(b,s,a);tenPassage(b,s,a);gardenEntry(b,s,a); dividedAvenue(b,s,a);arts(b,s,a);northeast(b,s,a);square(b,s,a);northernGardens(b,s,a);
 bare(s,b,325.61,487.044,57);
 addTree(s,370.764,487.321,0,.988);
}


// West approach to No. 10. Keep an open pedestrian gap beside the gate.
function westCourt(b,s,a){
 // Ten's service lane joins both streets. The stone walks continue
 // beside the stairs and around the two groups of trees, not in the lane.
 const z=517.53,len=39.58;
 plaza(b,s,373,z,7.04,len,0x706e69,M.ROAD,.078,false);
 plaza(b,s,364.49,517.5,9.98,35,0xb5a999,M.TILE,.129,false);
 plaza(b,s,387.5,517.5,22,35,0xb3aaa1,M.TILE,.129,false);
 for(const side of [-1,1]){
   const x=373+side*3.52;
   b.floor(x-side*.278,.096,z,.104,len,0xede5d3,M.LINE);
   for(let j=0;j<28;j++)b.box(x,.084,500.63+j*1.25,.152,.143,1.24,j%5===1?0x9c948c:0xb3afa2,M.GRANITE);
   for(const v of [503.5,518.41,533.58]){
     b.box(x-side*.135,.081,v,.158,.024,.64,0x494b49,M.METAL);
     for(let j=-3;j<=3;j++)b.box(x-side*.135,.095,v+j*.081,.146,.011,.022,0x82817b,M.METAL);
   }
 }
 b.at(390,0,517,-PI/2,()=>{
   for(const q of [-1,1]){
     b.at(q*10.4,0,0,0,()=>{
       block(b,s,'',9.6,15,12.8,0xd3cdbb);
       for(let i=0;i<3;i++){
         pane(b,0,2.5+i*4,7.54,6.2,2.46,7);
         b.at(-q*4.84,0,0,-q*PI/2,()=>pane(b,0,2.5+i*4,0,11.3,2.46,12));
       }
     });
     planter(b,s,q*10.3,0,8.41,8.84,1.4,.46,0x808042);
     solid(b,s,q*5.37,2.08,3,.38,4.16,.47,steel,M.METAL,'post');
   }
   for(const z of [-5,5]){
     b.box(0,8,z,11.23,2.58,2.4,0xd6cfbd,M.CERAMIC);
     b.box(0,6.69,z,11.26,.14,2.48,0x67473c,M.METAL);
   }
   for(let i=0;i<=38;i++)b.box(-5.18+i*.222,1.56,3,.042,2.84,.05,0x314347,M.METAL);
   for(const y of [.29,1.31,2.94])b.box(-.96,y,3,8.53,.081,.09,grey,M.METAL);
   s.obstacle(...b.world(-.96,3),8.53,.11,-PI/2,2.94,0,'gate');
   b.sign(6.47,2.36,7.57,.45,2.62,a.vertical('第十教学楼'),0x403b37);
 });
 for(let i=0;i<5;i++)scooter(b,s,384.2,513+i*1.3,1.41+i*.073,[white,grey,0xa14640,white,blue][i],true,.133);
 // Blue-footed street light and two short granite bollards by the stair landing.
 s.instance('lamp',368.81,.132,505.9,PI/2);
 b.post(368.81,.278,505.9,.133,1.24,0x295989,M.METAL,10);
 s.circle(368.81,505.9,.185,7.2);
 s.light(370.52,6.985,505.9,.96,0xffe4b2,10.2);
 for(const x of [361.12,364.05]){
   b.post(x,.123,514.24,.18,.67,0xb4ae9d,M.GRANITE,10,.142);
   b.ball(x,.799,514.24,.146,.125,.146,0xc3bfb4,M.GRANITE,10,5);
   s.circle(x,514.24,.182,.923,.08,'bollard');
 }
 b.at(356,0,528,PI/2,()=>{
   b.at(0,0,-6.5,0,()=>block(b,s,'',11,5,6.8,white));
   pane(b,0,4.29,-3.94,8.85,3.92,9);
   b.box(0,6.54,-1.91,11.35,.31,4.74,white,M.WALL);
   b.box(0,1.15,-2,10,2.3,4,grey,M.GRANITE);
   for(const q of [-1,1])solid(b,s,q*4.83,2.93,-.61,.29,5.86,.29,white,M.WALL,'column');
   deck(b,s,0,-2,10,4,2.3);
   stair(b,s,0,0,9,5,2.3,13,0x80796f,true);
   for(const q of [-1,1])b.beam([q*4.43,3.36,0],[q*4.43,1.06,5],.09,.09,steel,M.METAL);
 });
}
function gardenEntry(b,s,a){
 // The north entrance of No. 9 and the planted footways between the two halls.
 plaza(b,s,441,722.11,52.9,10.89,0xaaa599,M.TILE,.087,false);
 for(const x of [425,457]){
   b.post(x,.087,722.18,2.36,.153,0xb4aa91,M.GRANITE,32);
   b.post(x,.247,722.18,2.21,.04,0x806744,M.EARTH,32);
   addTree(s,x,722.18,0,1.08);

 }
 for(let i=0;i<3;i++)sedan(b,s,459.77+i*3.03,722,.047,[white,grey,white][i],false,.088);
 for(const side of [-1,1]){
   const center=486+side*6.87;
   plaza(b,s,center,740.7,5.83,37.8,0xb9b2a3,M.TILE,.157,false);
   for(const q of [-1,1]){
     const x=center+q*2.22;
     b.box(x+q*.657,.112,740.7,.132,.198,37.84,0xafa999,M.GRANITE);
     for(let i=0;i<5;i++){
       const z=725.6+i*7.5+(q===1?.16:0);
       b.floor(x,.169,z,1.15,1.46,0x72634a,M.EARTH);
       for(let k of [-1,1])b.box(x+k*.61,.197,z,.079,.082,1.56,0x9e9c8b,M.GRANITE);
       addTree(s,x,z,0,.91+(i%3)*.069,side*i*.87,0xf8fced,i%2);

     }
   }
   for(let i=-1;i<=1;i++){
     const x=center+i*1.31,z=722.38;
     b.post(x,.147,z,.079,.54,0x754533,M.METAL,9);
     b.post(x,.42,z,.082,.29,0x458a8f,M.METAL,9);
     s.circle(x,z,.102,.742,.01,'bollard');
   }
   for(const [i,z] of [729,743.9,751.81].entries()){
     scooter(b,s,center+side*2.18,z,side*1.56+i*.09,[white,0x44626c,0x776359][i],false,.163);
   }
 }
}

// West of No. 10. The walkway is reached on foot from the northern flight,
// while the full width of the lane underneath stays open at street level.
function tenPassage(b,s,a){
 const h=4.72,stone=0xb2aaa0,dark=0x454847;
 b.box(371.73,h-.369,527.92,21.76,.732,3.7,0xafa89c,M.CERAMIC);
 const over=deck(b,s,371.73,527.92,21.76,3.7,h);
 over.upper=true;
 b.floor(371.73,h,527.92,21.76,3.7,stone,M.TILE);
 for(const [x,z,w,d] of [[371.73,529.686,21.7,.21],[373.35,526.153,18.4,.21],[360.986,527.93,.21,3.7]]){
   solid(b,s,x,h+.46,z,w,.986,d,0xbfb8ac,M.CERAMIC,'rail');
   b.box(x,h+.951,z,w+.1,.112,d+.1,0x706f68,M.GRANITE);
 }
 for(const x of [365.23,380.31]){
   for(const z of [526.61,529.21]){
     solid(b,s,x,2.01,z,.39,4.02,.33,stone,M.GRANITE,'column');
     b.box(x,3.714,z,.56,.48,.52,0x7d7d76,M.GRANITE);
   }
   b.box(x,3.821,527.92,.53,.345,3.77,0x8c8780,M.WALL);
 }
 for(const x of [367,374.6,379.1]){
   b.box(x,3.971,527.91,.63,.061,.346,0xffedcf,M.LAMP);
   s.light(x,3.788,527.911,.85,0xffe7c0,7.27);
 }
 b.at(362.58,0,526.102,PI,()=>{
   stair(b,s,0,0,3.01,10.73,h-.094,28,0x776e68,false,.094);
   for(const q of [-1,1]){
     const x=q*1.489;
     b.beam([x,h+.065,0],[x,.16,10.73],.209,.23,stone,M.GRANITE);
     b.rod([x,h+1.034,0],[x,1.12,10.73],.052,.052,steel,M.METAL,8);
     for(let i=0;i<=14;i++){
       const y=lerp(h,.094,i/14),z=10.73*i/14;
       b.post(x,y+.075,z,.042,.95,steel,M.METAL,7);
       if(i<14)s.wall(b.world(x,z),b.world(x,z+.772),.14,y+1.09,0,'rail');
     }
   }
 });
 b.at(382.45,h,527.92,-PI/2,()=>{
   solid(b,s,0,1.513,.012,3.3,3.063,.13,0x484f4e,M.METAL,'doorway');
   pane(b,0,1.475,.104,2.436,2.774,4,0x29535b);
   for(const k of [-1,1])b.box(k*.163,1.15,.152,.039,.622,.089,steel,M.METAL);
   b.box(0,3.324,.326,3.235,.18,1.427,white,M.WALL);
 });
 // Noticeboard at the top and a flush transition to the road under the bridge.
 b.at(374,0,529.54,PI,()=>{
   b.box(0,h+.49,.024,3.06,.616,.091,0x284e5a,M.METAL);
   label(b,a,'第十教学楼',0,h+.49,.08,2.41,.382,{bright:true});
 });
 plot(b,s,371.7,527.91,22,4.2,'walk');
 for(const x of [366,380.5]){
   for(const z of (x===366?[503.62,509.57,515.52,521.47,533.41]:[505.22,511.8,521.47,533.41])){
     addTree(s,x,z,0,.905,z*.313,0xe0ebd0,1);
     b.floor(x,.147,z,1.4,1.45,0x836040,M.EARTH);
     for(const q of [-1,1]){
       b.box(x+.748*q,.149,z,.098,.135,1.63,0x9b968a,M.GRANITE);
       b.box(x,.149,z+.766*q,1.399,.135,.092,0xada494,M.GRANITE);
     }
   }
 }
 // A tall avenue leading to the west fence of the first athletics field.
 const line=z=>373+(z-331)*4/167;
 for(const side of [-1,1]){
   for(let i=0;i<12;i++){
     const z=396.2+i*7.26+side*.83,x=line(z)+side*3.78;
     if(z<405||abs(z-449)<2.53||side>0&&[412,435,458,481].some(v=>abs(z-v)<1.76)||side<0&&z>481)continue;
     if(s.resolve(x,z,0,.396,2,true))continue;
     addTree(s,x,z,0,.89+i%4*.049,i*1.247,0xdde9d1,i%2);
     b.floor(x,.134,z,1.126,1.431,0x826148,M.EARTH);
   }
 }
 for(let i=0;i<6;i++)scooter(b,s,371.895,462.55+1.22*i,1.154+(i%3)*.251,[0xc3c7bf,0x708e85,white,blue,grey,0x816944][i],i===0,.053);
 // Air conditioners and security grilles along the shaded west lane.
 b.at(370.78,0,470,PI/2,()=>{
   for(const q of [-1,1])for(let i=0;i<4;i++){
     const x=q*4.42,y=1.79+i*3.43;
     b.box(x,y-.842,.357,.891,.56,.477,0xc0c1b7,M.WALL);
     b.rod([x+.176,y-.824,.59],[x+.176,y-.824,.628],.226,.226,0x525957,M.METAL,12);
     b.box(x,y-1.169,.329,.993,.094,.679,grey,M.METAL);
     if(i>0)continue;
     for(let j=0;j<12;j++)b.box(x-1.07+j*.186,y+.19,.17,.023,1.815,.021,0x484e4b,M.METAL);
     for(let k of [-1,1])b.box(x,y+.19+k*.725,.183,2.293,.032,.036,0x545350,M.METAL);
   }
 });
 pondCorner(b,s);
}


function pondCorner(b,s){
 // The little inlet lies *south-west* of the track. One edge is a metal
 // guardrail, the other is a narrow red timber walk supported on piers.
 const edge=0x8c9b9b;
 plaza(b,s,381.06,478.54,2.4,23.23,0x616367,M.ROAD,.164,false);
 b.box(381.97,-.24,478.54,.47,.781,23.16,0x8c8471,M.STONE);
 for(let i=0;i<=11;i++){
   const z=467.9+1.919*i;
   b.post(382.04,.157,z,.046,1.072,edge,M.METAL,8);
 }
 for(let j=0;j<=4;j++)b.rod([382.04,.362+j*.217,467.88],[382.04,.362+j*.217,489.07],j===4?.051:.021,j===4?.051:.021,edge,M.METAL,8);
 s.wall([382.04,467.91],[382.04,489.04],.109,1.272);
 const z=487.46;
 for(let i=0;i<122;i++)b.floor(388.17+i*.212,.239,z,.205,2.38,0x98593f,M.WOOD);
 b.box(401.06,.064,z,25.99,.316,2.39,0x643826,M.WOOD);
 s.deck(401.06,z,25.98,2.41,0,.246,'wood',true);
 plaza(b,s,385.79,490.27,6.32,1.66,0xb4a28b,M.TILE,.14,false);
 // The short return also spans the bank.
 b.box(389.27,.082,489.2,2.415,.288,3.562,0x8d5039,M.WOOD);
 s.deck(389.27,489.2,2.411,3.567,0,.232,'wood',true);
 wallRail(b,s,[388.1,z-1.123],[413.97,z-1.123],.236,'red',1.881);
 wallRail(b,s,[388.1,z-1.12],[388.1,489.756],.236,'red');
 for(let i=0;i<8;i++)b.post(388.45+i*3.5,-1.49,z-.857,.117,1.61,0x979790,M.GRANITE,8);
 for(const [x,y] of [[384.38,490.09],[395.32,489.72],[404.92,489.97]]){
   addTree(s,x,y,0,.868,x*.212,0xe4ebd2);
   b.floor(x,.174,y,1.212,1.22,0x6f6246,M.EARTH);
 }
 s.interact('water',395.37,486.76,1.18,'投石戏水',{range:2.67,target:[393,482.59],omni:true});
}


// North Avenue viewed south, with a second tree row on the down-slope
// towards the lower brick building. Keep the cycle crossing unobstructed.
function biologyWalk(b,s){
 const lines=[];
 for(let k=0;k<=97;k++){
   const z=655.7+k*.54,x=avenueX(z);
   lines.push([x,z]);
   if(k%3===0)s.reserve(x-7.44,z,9.6,3.54,0,'walk');
 }
 for(const [a,d,c,m] of [[-8.946,-4.02,0xb6a897,M.TILE],[-10.71,-8.946,0x928d81,M.WALL]]){
   const vertex=(p,u)=>[p[0]+u,.176+avenueHeight(p[0]+u,p[1]),p[1]];
   for(let j=1;j<lines.length;j++){
     const p=lines[j-1],q=lines[j];
     const face=[vertex(p,a),vertex(q,a),vertex(q,d),vertex(p,d)];
     b.quad(...face,c,m,[a,p[1],a,q[1],d,q[1],d,p[1]],[0,1,0]);
     if(a<-10){
       const u=face[0],v=face[1];
       b.beam([u[0],u[1]-.106,u[2]],[v[0],v[1]-.106,v[2]],.117,.261,0x736b62,M.GRANITE);
       if(j%3===1)b.beam(u,face[3],.036,.021,0x524f46,M.GRANITE);
     }
   }
 }
 for(let i=0;i<7;i++)for(const offset of [-4.996,-11.83]){
    // Keep the landing opposite Zhixing Hall clear across the full crossing.
    if(i===5&&offset>-10)continue;
    const z=659.162+i*7.099+(offset<-10?-.426:0),x=avenueX(z)+offset;
    if(ground(x,z)<.036&&offset<-10)continue;
    addTree(s,x,z,0,.867+.074*(i%3),i*.688,0xf0efdc,i%2);
    if(offset>-10){
      const y=ground(x,z)+.185;
      b.floor(x,y,z,1.18,1.375,0x725c42,M.EARTH);
      for(const q of [-1,1])b.box(x+q*.628,y+.012,z,.094,.076,1.46,0x9a9181,M.GRANITE);
    }
 }
 for(let i=0;i<5;i++)scooter(b,s,550.34,691.5+i*1.189,-1.77+i*.056,[0x9c312d,grey,0x74865b,white,blue][i],false,.072);
 plaza(b,s,551.25,696.93,6.68,16.17,0xaba395,M.TILE,.068,false);
 // East-side descent onto the west entrance apron of Zhixing Hall.
 b.at(590.71,.117,694,PI/2,()=>{
    stair(b,s,0,0,4.01,3.73,1.44,9,0xbcb7aa);
    for(const q of [-1,1])b.beam([2.021*q,1.58,0],[2.021*q,.107,3.73],.18,.202,0xd2cbbb,M.GRANITE);
 });
}

