import {M} from './geo.js';
import {PI,abs,cos,sin,tint} from './math.js';
import {solid,plot,deck,anchor} from './space.js';
import {stair,plaza,label,planter,iron} from './craft.js';
import {shell,glass,markBuilding,doubleDoors,platform,spaceFrame,parkRow,cycad,white,silver,ink} from './architecture.js';
import {condenser} from './yifu.js';
import {addTree} from './flora.js';
import {bench} from './street.js';

const tile=0xcbd2d3,alloy=0xaeb2ac;
function inscription(b,a,name,x,y,z,w,h,col){
 const size={pixels:86};
 label(b,a,name,x+.031,y-.043,z,w,h,{...size,color:0x493b33});
 label(b,a,name,x,y,z+.038,w,h,{...size,color:col});
}

// The three-storey teaching wing is seen from the courts to the south.
// A taller rear range and two connectors leave the central court open.
export function fifthHall(b,s,a){
 b.at(969.9,0,976.45,0,()=>{
  const w=38.54,front=9.22;
  markBuilding(b,s,'第五教学楼',0,0,w,18.45,16.85);
  shell(b,s,0,-6.56,w,6.87,16.83,tile,M.CERAMIC);
  shell(b,s,0,6.08,w,6.28,10.88,tile,M.CERAMIC);
  for(const q of [-1,1]){
    shell(b,s,q*16.71,-.09,5.12,6.13,13.32,white,M.CERAMIC);
    b.at(0,0,0,q===1?PI:0,()=>{
      const top=q===1?5:2;
      for(let i=0;i<top;i++){
        const y=15.21-i*3.27,z=q===1?10.02:-3.088;
        glass(b,0,y,z,w-1.37,1.964,34,0x394d55);
        for(let j=-4;j<=4;j++)b.box(j*4.01,y,z+.087,.526,2.52,.143,tile,M.CERAMIC);
        b.box(0,y-1.397,z+.098,w,.221,.224,white,M.WALL);
      }
    });
    b.at(q*w/2,0,0,q*PI/2,()=>{
      for(let k=-1;k<=1;k++){
        const z=-.22+6.37*k*q;
        for(let j=0;j<4-k;j++)glass(b,z,1.98+3.27*j,.061,4.56,1.952,4);
      }
    });
  }
  // Peach stone portal on the west side, paired fan units to its right.
  b.at(-9.67,0,front,0,()=>{
   const pink=0xe7b499,plinth=0x423b39;
   solid(b,s,0,5.45,.56,18.82,10.9,1.154,pink,M.GRANITE);
   b.box(0,.572,1.189,18.85,.489,.082,plinth,M.GRANITE);
   b.box(0,10.872,.62,18.89,.185,1.32,pink,M.GRANITE);
   for(let i=0;i<4;i++){
     const x=(i-1.5)*3.43;
     glass(b,x,6.63,1.174,3.01,3.512,1,0x283c41,ink,1,[.322,4.116]);
     if(i===0||i===3)glass(b,x,2.632,1.182,3.037,3.608,2,0x2e424c,ink,1,[.067,3.824]);
     else {
       glass(b,x,3.937,1.195,2.992,.813,1,0x33474c,silver,1,[2.77,3.824]);
       doubleDoors(b,s,x,.761,1.24,2.911,2.737,true,ink,3.824);
       b.box(x,3.478,1.38,3.061,.273,.162,silver,M.METAL);
     }
   }
   for(const j of [-1,1])b.box(j*3.403,2.714,1.258,.288,3.961,.152,plinth,M.GRANITE);
   b.box(0,4.577,1.278,7.078,.41,.19,plinth,M.GRANITE);
   inscription(b,a,'第五教学楼',0,9.209,1.166,6.12,1.097,0x8b5744);
   platform(b,s,0,1.938,18.94,1.66,.767,0xc09781);
   stair(b,s,0,2.763,18.94,1.744,.67,4,0xb58c77,false,.097);
   b.at(0,0,.06,0,()=>spaceFrame(b,s,19.67,6.32,11.31,12,4,.993));
   b.detail(()=>{
     for(let j=0;j<10;j++)b.face(-8.34,1.39+j*.05,1.159,.443,.024,ink,M.METAL);
     b.sign(-3.414,2.222,1.342,.262,.402,a.text('推',{h:42,bg:'#1362a1'}));
   });
   for(const q of [-1,1])s.light(...b.local(3.27*q,3.996,2.61),.79,0xffd69c,7.64);
  });
  b.at(9.447,0,front,0,()=>{
    for(let i=0;i<3;i++){
      const y=2.036+i*3.38;
      b.face(0,y+1.243,.038,19.51,.289,0xf3f2e8,M.CERAMIC);
      for(let j=0;j<6;j++)glass(b,(j-2.5)*3.128,y,.057,2.785,1.982,4,0x41505a,alloy);
      for(let j=-1;j<=1;j+=2){
        for(let q of [-1,1])b.detail(()=>condenser(b,a,j*6.254+q*.477,y+.53,.084,true));
      }
    }
    b.box(0,.264,.072,19.39,.535,.22,0x918882,M.GRANITE);
    for(const k of [-1,1])b.post(k*4.756,.11,.214,.054,10.69,alloy,M.METAL,7);
  });
  // Park in rows on either side of the sightline to the doors.
  plaza(b,s,0,17.73,38.89,16.99,0x87817b,M.ROAD,.097,false);
  for(const x of [-17.25,-2.28,3.41,9.31,15.19]){
    const n=x<-10?3:5;
    parkRow(b,s,x,.104,16.2,n,PI+.12,.922);
    if(x>0)parkRow(b,s,x,.104,23.64,n,-.17,.942);
    for(const z of x<0?[16.2]:[16.2,23.64]){
     for(let j=0;j<=n;j++)b.floor(x+(j-n/2)*.964,.111,z,.055,2.54,0xeae7df,M.LINE);
     b.floor(x,.112,z+1.27,.964*n,.064,0xeae7df,M.LINE);
    }
  }
  for(const x of [-16.07,-3.73,6.58,14.39]){
    planter(b,s,x,.093,19.94,x<0?4.19:5.8,1.73,.35,0x829251);
    cycad(b,s,x,.52,19.94,.952);
    const u=x+(x<0?-1.88:2.171);
    b.post(u,.107,19.96,.071,3.99,iron,M.METAL,8,.051);
    s.circle(...b.world(u,19.96),.084,4.129);
    for(let q of [-1,1]){
     b.rod([u,3.99,19.96],[u+.41*q,3.81,19.96],.044,.037,iron,M.METAL,6);
     b.post(u+.41*q,3.578,19.96,.199,.263,iron,M.METAL,12,.051);
     b.post(u+.41*q,3.419,19.96,.077,.164,0xffefd9,M.LAMP,10,.17);
    }
    s.light(...b.local(u,3.487,19.96),.96,0xffe1af,8.712);
  }
  b.at(6.49,0,14.248,-.22,()=>{
    b.post(0,.067,0,.043,2.344,silver,M.METAL,7);
    b.box(0,2.22,0,.566,.77,.061,white,M.METAL);
    b.sign(0,2.304,.035,.518,.551,a.text('P',{bg:'#165bab',h:49,font:'Arial'}),0xffffff,M.SCREEN);
    label(b,a,'非机动车',0,1.934,.035,.482,.109,{pixels:36,color:ink});
    s.circle(...b.world(0,0),.083,2.64);
  });
 });
 // Benches face the basketball courts. Leave the central passage open.
 for(const z of [1008.33,1022.93,1038.16,1051.63]){
  addTree(s,983.06,z,0,1.018,z*.17,0xe0eabb,1);
  bench(s,982.407,z+2.28,-PI/2,.092);
  b.post(984.28,.081,z+.624,.049,2.953,iron,M.METAL,7);
  b.ball(984.28,3.069,z+.624,.191,.206,.191,0xffefdb,M.LAMP);
  s.circle(984.28,z+.624,.083,3.178);
  s.light(984.28,3.069,z+.624,.62,0xffddaf,6.22);
 }
 plaza(b,s,985.73,1033.28,8.914,61.773,0xb6ae9c,M.TILE,.084,false);
 for(const x of [982.875,988.36])b.floor(x,.097,1033.28,.375,61.6,0xb47c69,M.GRANITE);
 for(const z of [1016,1031,1046]){
   parkRow(b,s,998.073,.102,z,6,-PI/2,1.02);
   plaza(b,s,998,z,2.53,7.24,0x9d9284,M.TILE,.095,false);
 }
}

function solarLamp(b,s,a,x,z){
 plot(b,s,x,z,6.5,3.22,'lawn');
 b.at(x,.117,z,PI*.5,()=>{
   b.post(0,0,0,.078,4.59,silver,M.METAL,9,.053);
   b.beam([0,4.52,0],[.39,4.928,0],.105,.102,silver,M.METAL);
   b.post(.387,4.882,0,.051,.796,silver,M.METAL);
   b.box(.377,5.69,0,1.304,.084,.795,ink,M.METAL);
   b.box(.377,5.737,0,1.273,.024,.77,0x305075,M.GLASS);
   b.box(.695,5.06,0,.66,.045,.069,ink,M.METAL);
   b.post(1.012,4.946,0,.146,.142,0xbf9142,M.METAL,10,.192);
   b.ball(1.012,4.904,0,.102,.089,.102,0xffebc9,M.LAMP);
   s.circle(x,z,.133,5.91);s.light(...b.local(1,4.88,.013),.76,0xffe8c3,8.23);
   for(const q of [-1,1]){
     b.box(q*.424,3.188,0,.674,1.761,.042,0xae2932,M.WALL);
     for(const y of [2.296,4.08])b.box(q*.4,y,0,.821,.042,.055,silver,M.METAL);
     for(const turn of [0,PI])b.at(0,0,0,turn,()=>{
       const lines=q>0?['上好新生第一课','厚植红色家国情怀']:['溯源红色记忆','坚定青年志向'];
       for(let j=0;j<2;j++)b.sign(q*.424+(j?-.141:.141),3.19,.028,.224,1.431,a.vertical(lines[j]),0xffeed0);
     });
   }
 });
}

export function foreignLanguages(b,s,a){
 const w=41.06;
 b.at(350.13,0,469.21,0,()=>{
   markBuilding(b,s,'外语楼',0,0,w,14.1,21.3);
   const sea=0xabb7b2,trim=0xe6e1d6,sand=0xf1cb80,gold=0x93723b;
   shell(b,s,0,-.823,w,12.648,21.3,sea);
   shell(b,s,0,-.47,11.53,7.622,1.718,trim,M.WALL,21.39);
   glass(b,0,22.253,3.361,10.74,1.04,9);
   for(const q of [-1,1]){
     shell(b,s,q*16.71,5.94,8.06,2.22,21.82,trim);
     b.at(0,0,0,q<0?PI:0,()=>{
      for(let i=0;i<6;i++){
        const y=1.891+3.445*i;
        if(q<0)glass(b,0,y,7.18,w-1.56,2.084,38);
        else{
          if(i>=2)glass(b,0,y,5.543,11.9,2.025,12,0x495760);
          for(let k of [-1,1]){
            for(const x of [7.463,10.864])glass(b,x*k,y,5.574,1.816,2.72,2);
            for(const x of [14.89,18.47])glass(b,x*k,y,7.097,3.077,2.618,3);
            for(const x of [8.958,12.64,16.69,20.379])b.box(k*x,y,x>12.5?7.12:5.594,.313,3.466,.208,trim,M.WALL);
            for(const x of [8.879,19.581])if(i>0&&(i+k!==3||x>10))
              b.detail(()=>condenser(b,a,x*k,y-.618,x>10?7.128:5.81,i%2===0));
          }
        }
      }
      if(q<0)for(let j=-5;j<=5;j++)b.box(j*3.65,10.549,7.25,.394,21.12,.239,trim,M.WALL);
     });
     b.at(q*w/2,0,0,q*PI/2,()=>{
       for(let i=0;i<6;i++)for(const k of [-1,1])glass(b,k*3.578,1.978+3.448*i,.069,4.6,2.09,4);
     });
     for(const x of [2.103,5.898])b.box(q*x,12.5,5.641,.378,15.2,.342,trim,M.WALL);
     for(let j=0;j<4;j++)b.detail(()=>condenser(b,a,q*(j%2?4.624:3.04),9.69+j*3.388,5.71,false));
   }
   b.box(0,20.769,5.933,12.33,.77,.914,trim,M.GRANITE);
   b.at(0,0,5.52,0,()=>{
     glass(b,0,3.42,.11,10.386,5.355,9,0x344449,alloy,2,[.04,5.601]);
     for(let i=-1;i<=1;i++)doubleDoors(b,s,i*2.258,.702,.263,2.178,2.64,false,ink,5.601);
     platform(b,s,0,2.09,11.48,4.17,.718,0xb2a284);
     stair(b,s,0,4.153,10.97,1.824,.62,4,0xb49d80,false,.098);
     // Paired round columns with moulded capitals, shallow returning wings and pediment.
     for(const q of [-1,1]){
       b.at(q*9.82,0,3.359,q*.125,()=>b.box(0,6.921,0,8.79,1.343,.857,sand,M.WALL));
       for(const [x,z] of [[5.35,3.63],[4.628,3.63],[5.35,2.782],[13.19,2.943],[13.91,2.896]]){
         const base=x>10?.45:.718;
         b.post(x*q,base,z,.335,6.327-base,sand,M.WALL,16,.267,.756);
         for(const [y,r,h] of [[base,.433,.18],[base+.18,.379,.093],[6.027,.345,.09],[6.117,.406,.134],[6.237,.459,.12]])
           b.post(x*q,y,z,r,h,sand,M.GRANITE,16);
         s.circle(...b.world(q*x,z),.363,6.351,.06,'column');
       }
       platform(b,s,q*13.59,2.93,1.91,1.193,.454,0xbfb9a3);
       b.box(q*9.683,7.628,3.303,8.466,.149,.917,0xc2a979,M.GRANITE);
     }
     b.box(0,6.914,2.117,12.046,1.382,4.617,sand,M.WALL);
     b.box(0,6.236,2.139,12.172,.139,4.65,0xe0c28d,M.GRANITE);
     for(let j=-1;j<=1;j++){
       b.box(j*3.428,6.156,2.634,.941,.061,.622,0xffeccd,M.LAMP);
       s.light(...b.local(j*3.428,6.097,2.634),.963,0xffebc2,8.15);
     }
     for(const z of [.183,4.381])b.tri([-5.961,7.512,z],[5.961,7.512,z],[0,9.87,z],sand,M.WALL,[0,0,11.922,0,5.961,2.358]);
     for(const q of [-1,1]){
       for(let i=0;i<3;i++)b.beam([q*(6.078-.39*i),7.618,4.43-i*.016],[0,9.976-.161*i,4.43-i*.016],.154,.101,i===0?0xb8a070:sand,M.GRANITE);
       b.quad([0,9.974,.045],[0,9.974,4.436],[q*6.096,7.646,4.436],[q*6.096,7.646,.045],0x49586a,M.ROOF,[0,0,4.39,0,4.39,6.53,0,6.53]);
     }
     b.box(0,7.611,4.435,12.241,.149,.19,0xc4a46c,M.GRANITE);
     inscription(b,a,'外 国 语 学 院',0,6.939,4.447,9.58,1.003,gold);
   });
   plaza(b,s,0,11.489,w+.19,12.049,0xa49a8d,M.CONCRETE,.098,false);
   for(const q of [-1,1]){
     planter(b,s,q*10.349,.101,9.91,7.708,1.855,.82,0x6e493e);
     planter(b,s,q*17.768,.107,11.5,4.891,1.76,.733,0x758335);
     cycad(b,s,q*8.416,.501,9.76,1.041);
     cycad(b,s,q*15.86,.512,11.589,.887);
     for(const x of [7.161,13.268]){
       const xx=q*x;
       parkRow(b,s,xx,.102,14.263,5,q*.094,.97);
       for(const k of [-1,1]){
         b.floor(xx+k*2.627,.115,14.263,.101,3.591,0xeaba56,M.LINE);
         b.floor(xx,.115,14.263+k*1.799,5.312,.097,0xeaba56,M.LINE);
       }
     }
     addTree(s,...b.world(q*18.73,9.26),4,.702,q,0xa0c5b1);
   }
   b.at(0,0,17.302,0,()=>plaza(b,s,0,2.122,8.644,4.252,0xb7aa98,M.CONCRETE,.118,false));
 });
 solarLamp(b,s,a,364.918,488.183);
 solarLamp(b,s,a,335.86,487.768);
}
