import {gym,gymBoard} from './levels.js';
import {PI,lerp} from './math.js';
import {M} from './geo.js';
import {solid,deck,plot} from './space.js';
import {stair,plaza,label} from './craft.js';
import {glass,markBuilding,parkRow} from './architecture.js';
import {sedan} from './parking.js';

// First gymnasium. The entrance is one full storey up from the car park.
// All distances in this module are measured from the existing map pin.
const sand=0xd2b08b,rust=0x9b604a,white=0xe5e5dd;
const teal=0x438283,dark=0x303e48,silver=0xc4c4bb;
const w=34,d=20,top=4.876,apron=.104,start=11.63,run=4.54,rest=1.273;
const mid=(top+apron)/2;

function flights(b,s){
 const tile=0xb8afa0;
 b.box(0,top/2,10.815,18.437,top,1.67,sand,M.CERAMIC);
 deck(b,s,0,10.815,18.437,1.67,top);
 stair(b,s,0,start,18.226,run,top-mid,15,tile,false,mid);
 b.box(0,mid/2,start+run+rest/2,18.89,mid,rest+.018,tile,M.GRANITE);
 deck(b,s,0,start+run+rest/2,18.89,rest+.018,mid);
 stair(b,s,0,start+run+rest,18.926,run,mid-apron,15,tile,false,apron);
 // Paired smooth runners on each flight, separated at the half landing.
 for(const k of [-1,1]){
   for(const [height,low,z,x] of [[top,mid,start,9.135],[mid,apron,start+run+rest,9.498]]){
     const a=k*x;
     // A continuous side panel closes the thin triangles between the
     // horizontal treads and the sloped parapet.
     const face=a+k*.125;
     b.quad([face,.02,z],[face,.02,z+run],[face,low+.11,z+run],[face,height+.11,z],rust,M.CERAMIC,
       [0,0,run,0,run,low+.09,0,height+.09],[k,0,0]);
     b.box(a,low/2,z+run-.025,.257,low+.047,.069,rust,M.CERAMIC);
     for(const t of [-.405,.405])b.beam([k*3.996+t,height+.135,z],[k*3.996+t,low+.128,z+run],.161,.201,0xe2cbad,M.GRANITE);
     b.beam([a,height+.154,z],[a,low+.132,z+run],.276,.688,rust,M.CERAMIC);
     b.beam([a,height+.498,z],[a,low+.461,z+run],.302,.091,sand,M.CERAMIC);
     b.rod([a,height+.855,z],[a,low+.849,z+run],.042,.042,silver,M.CHROME,8);
     for(let j=0;j<=5;j++){
       const f=j/5,p=z+f*run,h=lerp(height,low,f);
       b.post(a,h+.41,p,.03,.45,silver,M.CHROME,7);
       if(j<5){
         s.wall(b.world(a,p),b.world(a,p+run/5),.262,h+.882,-.104);
       }
     }
   }
   const level=(x,z,u,v,y)=>{
     b.beam([x,y+.18,z],[u,y+.18,v],.261,.57,rust,M.CERAMIC);
     b.beam([x,y+.469,z],[u,y+.469,v],.291,.074,sand,M.CERAMIC);
     b.rod([x,y+.855,z],[u,y+.855,v],.042,.042,silver,M.CHROME,8);
     s.wall(b.world(x,z),b.world(u,v),.247,y+.89,-.067);
   };
   level(k*9.135,9.922,k*9.135,start,top);
   level(k*9.135,start+run,k*9.498,start+run+rest,mid);
   b.beam([k*9.135,mid*.5,start+run],[k*9.498,mid*.5,start+run+rest],.256,mid+.106,rust,M.CERAMIC);
 }
}
function towers(b,s){
 for(const k of [-1,1]){
   const x=k*8.25;
   const pier=(u,lo,hi,width,color,m=M.GRANITE)=>{
     b.box(x+u,(lo+hi)/2,11.029,width,hi-lo,3.821,color,m);
   };
   for(const side of [-1,1])pier(side*1.086,top,16.926,.992,0xb49277);
   pier(0,12.757,13.953,3.182,0x875d4c);
   pier(0,15.51,16.978,3.182,0xb9967c);
   pier(0,17.034,18.696,3.182,0x805040);
   pier(0,16.978,17.131,3.202,0x58423f,M.METAL);
   b.box(x,13.292,12.962,2.46,1.219,.412,0x986b5c,M.GRANITE);
   b.face(x,14.737,12.482,1.223,1.566,0x191c1b,M.WALL);
   b.face(x,8.799,10.055,1.242,7.924,0x946e56,M.CERAMIC);
   for(let i=0;i<3;i++)b.box(x,18.73+i*.134,11.029,3.319+i*.164,.14,3.963+i*.169,0x463f3b,M.METAL);
   s.obstacle(...b.world(x,11.47),3.172,2.95,0,19.04,top,'pillar');
 }
}
// Dark green glazed wedges match the profile of the stairs. The panes
// are clipped to the two sloped edges instead of extending past the walls.
function flank(b,k){
 const y=5.004,h=5.182,z=10.078;
 const corner=(x,t)=>[k*x,y+h*t,z];
 const p=[corner(10.192,0),corner(15.87,0),corner(15.87,1),corner(13.912,1)];
 if(k<0)p.reverse();
 b.quad(...p,teal,M.GLASS,p.flatMap(([u,v])=>[u,v]),[0,0,1]);
 const line=(x,t,u,v)=>b.beam([k*x,y+t*h,z+.019],[k*u,y+v*h,z+.019],.039,.038,0x6b938e,M.METAL);
 for(let i=0;i<=4;i++)line(10.192+3.72*i/4,i/4,15.87,i/4);
 for(let j=0;j<=6;j++){
   const x=15.87-.923*j;
   line(x,0,x,Math.min(1,(x-10.192)/3.72));
 }
 b.box(k*14.494,7.098,z+.093,.798,.82,.079,0x628f88,M.METAL);
}
function entrance(b,s,a){
 b.face(0,10.921,10.023,13.829,3.967,teal,M.GLASS,8,3);
 for(let i=0;i<11;i++)b.box((i-5)*1.231,10.94,10.059,.029,3.914,.045,0x719c91,M.METAL);
 for(let j=0;j<=3;j++)b.box(0,9.053+j*1.284,10.057,13.81,.023,.043,0x729c99,M.METAL);
 for(const x of [-4.913,-1.223,3.673]){
   b.box(x,10.933,10.113,1.109,1.214,.141,dark,M.METAL);
   b.face(x,10.967,10.19,1.09,1.17,0x659e95,M.GLASS);
 }
 label(b,a,'体  育  馆',.028,11.127,10.206,5.08,1.115,{color:0x835527,pixels:86});
 label(b,a,'体  育  馆',0,11.153,10.221,5.08,1.115,{color:0xf6c26c,pixels:86,bright:true});
 // The door canopy has a rounded metal fascia and a shadowed soffit.
 b.box(0,9.057,10.683,11.782,1.417,1.585,0xb9aa8a,M.METAL);
 b.rod([-5.87,9.062,11.485],[5.87,9.062,11.485],.709,.709,0xc8b99f,M.METAL,24);
 for(let i=-6;i<=6;i++)b.box(i*.849,8.371,10.959,.029,.063,1.37,0x988c72,M.METAL);
 for(const k of [-1,1]){
   const x=k*2.499;
   glass(b,x,6.171,10.11,4.581,2.567,6,0x2f4651,dark,1,[0,3.316]);
   b.box(x,6.056,10.187,4.584,.114,.019,0x247bae,M.METAL);
   for(const v of [-1,1]){
     b.box(x+v*.095,5.921,10.228,.047,.667,.039,silver,M.CHROME);
     b.face(x+v*1.179,7.849,10.078,2.212,.6,dark,M.GLASS);
   }
   b.box(x,8.291,11.169,2.626,.045,.237,0xfff4d7,M.LAMP);
   s.light(...b.local(x,8.11,11.15),1.116,0xffedc4,7.96);
   flank(b,k);
   for(const v of [11.062,13.609,16.02]){
     glass(b,k*v,3.135,10.032,1.853,1.476,3,dark,dark);
     glass(b,k*v,12.437,10.043,2.018,1.223,2,0x354d64,dark);
     b.detail(()=>{
       for(let i=-5;i<=5;i++)b.box(k*v+i*.163,3.159,10.142,.023,1.529,.023,dark,M.METAL);
     });
   }
   b.box(13.228*k,1.105,10.043,7.837,2.284,.109,0x847467,M.GRANITE);
   b.box(13.228*k,11.374,10.097,7.773,.137,.108,rust,M.CERAMIC);
   b.box(16.348*k,6.879,10.113,.111,13.757,.123,white,M.METAL);
   b.face(13.6*k,1.088,10.126,1.83,2.109,0x424b4e,M.GLASS);
   b.box(13.6*k,1.087,10.154,.044,2.137,.039,silver,M.METAL);
 }
}

// Faceted pendant lights on white twin arms on either side of the stairs.
function forecourtLamp(b,s,x,z){
 b.at(x,apron,z,0,()=>{
   b.post(0,0,0,.127,.61,silver,M.METAL,8);
   b.post(0,.525,0,.068,6.979,white,M.METAL,8,.044);
   for(const k of [-1,1]){
     b.rod([0,6.637,0],[k*.444,7.117,0],.035,.038,white,M.METAL,7);
     b.post(k*.461,6.92,0,.287,.303,white,M.METAL,6,.046);
     b.post(k*.461,6.888,0,.261,.049,0xffebc8,M.LAMP,8);
   }
   s.circle(...b.world(0,0),.129,7.581,0,'post');
   s.light(...b.local(0,6.803,0),1.072,0xffebc7,10.214);
 });
}
function apronParking(b,s){
 const pavement=0x727174;
 plaza(b,s,0,18.8,36.648,17.853,pavement,M.ROAD,apron,false);
 // The board by the walk keeps its original view and interaction radius.
 plaza(b,s,gymBoard.x-gym.x,gymBoard.z-gym.z+.48,2.293,2.103,0xbeb6a9,M.TILE,.13,false);
 plaza(b,s,0,31.76,36.648,8.095,pavement,M.ROAD,apron,false);
 b.box(0,.065,35.794,36.668,.138,.172,0xb8b6ac,M.GRANITE);
 const row=(x,z,n)=>{
   for(let i=0;i<=n;i++)b.floor(x+i*2.762,.12,z,.112,5.095,white,M.LINE);
   for(const k of [-1,1])b.floor(x+1.381*n,.12,z+k*2.494,2.762*n,.107,white,M.LINE);
 };
 for(const k of [-1,1]){
   row(k<0?-17.563:3.751,32.741,5);
   row(k<0?-17.563:12.039,18.77,2);
   forecourtLamp(b,s,k*10.34,16.827);
 }
 for(const [x,z,yaw,col,hatch] of [[-8.002,32.741,.036,0x5e5654,false],[5.132,32.714,PI,0xe7e5dc,true],
     [-16.121,18.697,PI,0x93989e,true],[13.419,18.745,-.016,0x435366,false]])
    sedan(b,s,x,z,yaw,col,hatch,apron);
 parkRow(b,s,15.61,apron,12.104,3,PI-.23,1.024);
 b.box(0,.119,27.715,36.629,.046,.56,0x9d9991,M.GRANITE);
 b.box(0,.115,24.129,36.608,.032,1.411,0xafada4,M.TILE);
}
export function firstGym(b,s,a){
 b.at(gym.x,0,gym.z,0,()=>{
   markBuilding(b,s,'第一体育馆',0,0,w,d,19.01);
   solid(b,s,0,6.895,0,w,13.81,d,sand,M.CERAMIC);
   plot(b,s,0,0,w+.496,d+.516,'building');
   for(const k of [-1,1]){
     b.at(k*w/2,0,0,k*PI/2,()=>{
       for(const y of [2.554,10.73,11.143,11.566])b.box(0,y,.066,d,.164,.17,rust,M.CERAMIC);
       for(let i=-3;i<=3;i++){
         glass(b,2.732*i,12.582,.068,2.537,1.281,2,0x3b596b,dark);
         glass(b,2.732*i,3.728,.054,1.965,1.486,4,0x385264,dark);
         b.box(2.732*i,7.813,.043,.15,6.474,.129,0xe1bd9e,M.CERAMIC);
       }
     });
   }
   b.at(0,0,-d/2,PI,()=>{
     for(const y of [2.993,12.4])for(let i=-5;i<=5;i++)glass(b,i*2.979,y,.057,2.429,1.467,3,dark,silver);
     for(const k of [-1,1]){
       b.box(k*9,6.968,.147,.778,13.975,.342,0x967562,M.GRANITE);
       b.face(k*3.12,1.257,.076,2.586,2.536,0x34434c,M.GLASS);
     }
   });
   b.box(0,14.397,0,w+4.728,1.423,d+4.88,white,M.METAL);
   b.box(0,15.121,0,w+4.788,.152,d+4.952,0x9caeae,M.METAL);
   b.floor(0,15.219,0,w+3.94,d+4.146,0xb0b9ba,M.METAL);
   for(let i=-9;i<=9;i++)b.box(i*1.942,15.227,0,.066,.089,d+4,0xd7dada,M.METAL);
   b.detail(()=>{
     for(let i=-22;i<=22;i++)b.box(i*.843,14.391,12.459,.022,1.348,.049,0xc3c2bd,M.METAL);
   });
   towers(b,s);entrance(b,s,a);flights(b,s);apronParking(b,s);
 });
}

