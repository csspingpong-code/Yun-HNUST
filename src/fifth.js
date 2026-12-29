import {M} from './geo.js';
import {PI,ceil,lerp} from './math.js';
import {deck,plot,solid} from './space.js';
import {stair,planter} from './craft.js';
import {glass,shell,markBuilding,silver,ink,white} from './architecture.js';
import {condenser} from './yifu.js';
import {addTree} from './flora.js';

// Fifth Hall uses the original south portal as its survey datum. On its east
// side the street is below the courtyard. North is local -Z, east is +X.
const gray=0xaab1b9,tile=0xc3c9cd,band=0xe4e1d8,rail=0x929392,door=0x1b5775;
const west=-19.27,east=16.97,width=east-west,mid=(east+west)/2;
const court=1.46,rise=3.15,north=-15.9,inner=-8.8;
const fenceX=18.36;

// The two end walls and stair enclosure have small square tiles. Preserve
// the grid across the pale horizontal courses, including at the corners.
function facing(b,w,h,strips,c=gray){
 const row=(y,height,z,col)=>b.face(0,y,z,w,height,col,M.CERAMIC,w*.73,height*1.785,0,(y-height*.5)*1.785);
 row(h/2,h,.014,c);
 for(const y of strips)row(y,.296,.029,band);
 b.box(0,h+.08,0,w+.04,.177,.095,gray,M.CERAMIC);
}
function doors(b,x,y,z){
 b.box(x,y+1.144,z,.987,2.27,.116,ink,M.METAL);
 b.box(x,y+1.129,z+.057,.913,2.205,.053,door,M.METAL);
 b.face(x,y+1.683,z+.086,.531,.61,0x21313a,M.GLASS);
 b.box(x+.338,y+1.074,z+.12,.145,.033,.055,silver,M.METAL);
}

// Rail with round stainless cap and closely spaced balusters. The collision
// strip is continuous even at low graphics detail, where the pickets cull.
function guard(b,s,x,z,u,v,y,h=1.05){
 const len=Math.hypot(x-u,z-v),n=ceil(len/1.55);
 for(const height of [.115,h-.12,h]){
   const r=height===h?.029:.018;
   b.rod([x,y+height,z],[u,y+height,v],r,r,rail,M.METAL,7,false);
 }
 for(let i=0;i<=n;i++){
   const t=i/n;
   b.post(lerp(x,u,t),y-.02,lerp(z,v,t),.029,h+.015,rail,M.METAL,7);
 }
 b.detail(()=>{
   for(let i=1;i<n*9;i++)if(i%9)b.box(lerp(x,u,i/(n*9)),y+h/2,lerp(z,v,i/(n*9)),.019,h-.22,.019,rail,M.METAL);
 });
 s.wall(b.world(x,z),b.world(u,v),.093,y+h+.035,y-.175,'rail');
}
function slab(b,s,x,y,z,w,d,walk=true){
 b.box(x,y-.16,z,w,.289,d,0xbcc0c0,M.WALL,.74);
 b.box(x,y-.021,z,w+.01,.042,d+.01,0xd8d3cb,M.TILE);
 if(walk)deck(b,s,x,z,w,d,y).upper=true;
}
function parapet(b,s,p,q,y){
 b.beam([p[0],y+.24,p[1]],[q[0],y+.24,q[1]],.145,.85,gray,M.CERAMIC);
 guard(b,s,p[0],p[1],q[0],q[1],y+.66,.342);
}

// A pair of half-flights to each storey. Keep the vertical faces of each
// tread and the soffit separate. Walking uses the smooth incline between
// landings and never jumps to the next bridge when passing underneath.
function flights(b,s){
 const za=-6.88,zb=-3.38,run=zb-za,half=rise*.5;
 const x0=9.98,x1=12.04,x2=14.1;
 const from=[x0,x1,x2];
 for(let level=0;level<3;level++){
   const y=court+level*rise;
   if(level){
     slab(b,s,9.05,y,-7.84,10.1,1.92);
     parapet(b,s,[4,-8.775],[4,za],y);
     parapet(b,s,[4,za],[x0,za],y);
     if(level===2)parapet(b,s,[x1,za],[x2,za],y);
     parapet(b,s,[x2,-8.775],[x2,za],y);
   }
   b.at(11.03,y,inner,0,()=>doors(b,0,0,.05));
   if(level===2)break;
   slab(b,s,x1,y+half,-2.505,4.12,1.75);
   for(const x of [x0,x2])parapet(b,s,[x,zb],[x,-1.63],y+half);
   for(let k=0;k<2;k++){
     const x=from[k]+1.03,top=y+half*(2-k),lo=top-half;
     const start=k?za:zb,end=k?zb:za;
     const n=10;
     for(let i=0;i<n;i++){
       const z=lerp(start,end,(i+.5)/n),h=lo+half*(i+1)/n;
       b.box(x,h-.115,z,2.05,.23,run/n+.002,0xbebab3,M.GRANITE);
       b.detail(()=>b.box(x,h+.003,lerp(start,end,i/n),2.026,.011,.035,0x6b6c69,M.LINE));
     }
     b.beam([x,lo-.177,start],[x,top-.177,end],2.059,.231,0xe8e6de,M.WALL);
     const ramp=deck(b,s,x,(za+zb)/2,2.06,run+.015,t=>lo+half*(.5+(k?1:-1)*t/run)+.065);
     ramp.upper=true;
     const side=k?x2:x0;
     // Solid spandrel under the first step and half-landing.
     if(!level&&k)b.tri([side,court,za],[side,top,zb],[side,court,zb],gray,M.CERAMIC,[0,0,run,half,run,0],[1,0,0]);
     b.beam([side,lo+.217,start],[side,top+.217,end],.155,.813,gray,M.CERAMIC);
     for(const edge of [side,x1]){
       for(const h of [.809,.992])b.rod([edge,lo+h,start],[edge,top+h,end],.023,.023,rail,M.METAL,8,false);
       for(const t of [0,.33,.67,1]){
         const h=edge===x1?1.02:.343;
         b.post(edge,lo+t*half+1-h,lerp(start,end,t),.022,h,rail,M.METAL,6);
       }
     }
   }
 }
 for(const x of from)s.wall(b.world(x,za),b.world(x,zb),.136,8.8,court-.17);
 // Top landing closes the stepped void from above. Open air remains between
 // the tall rear classroom block and the three smaller decks.
 const y=court+3*rise;
 slab(b,s,x1,y,-5.215,4.17,7.17,false);
 for(const x of [x0,x2]){
   parapet(b,s,[x,-8.772],[x,-1.633],y);
   for(const z of [za,-3.345])solid(b,s,x,(court+y)/2,z,.233,y-court,.236,tile,M.CERAMIC,'column');
 }
 for(let k=0;k<2;k++)for(const x of [6.23,11.02,13.23]){
   const h=court+(k+1)*rise-.327;
   b.post(x,h-.033,-7.83,.138,.053,0xfff1cb,M.LAMP,10);
 }
 // Steel folding gate, recessed from the public stair entrance.
 b.at(x1,0,-1.638,PI,()=>{
   solid(b,s,0,court+1.422,.056,3.935,2.841,.12,0x303237,M.GLASS,'gate');
   for(let j=-11;j<=11;j++)b.box(j*.167,court+1.316,.149,.023,2.58,.043,silver,M.METAL);
   for(const dy of [.186,2.32,2.613])b.box(0,court+dy,.162,3.994,.058,.072,rail,M.METAL);
   for(let i=-3;i<=3;i++)for(const k of [-1,1])b.beam([i*.54-k*.25,court+.16,.178],[i*.54+k*.25,court+2.341,.178],.033,.034,0x696e70,M.METAL);
 });
 b.box(x1,court+.69,-2.516,4.1,1.38,1.717,tile,M.CERAMIC);
}

function classrooms(b,s,a){
 // Full-height north classroom block, with a blank tiled gable on the east.
 const h=18.19;
 shell(b,s,mid,(north+inner)/2,width,inner-north,h,tile,M.CERAMIC);
 const stripes=Array.from({length:5},(_,i)=>court+1.56+i*rise);
 b.at(east,0,(north+inner)*.5,PI/2,()=>facing(b,inner-north,h,stripes));
 for(const k of [-1,1])b.at(mid,0,k<0?north:inner,k<0?PI:0,()=>{
   for(let i=0;i<5;i++){
     const y=court+i*rise+1.625;
     b.face(0,y+1.305,.021,width,.286,band,M.CERAMIC,width*.73,.51);
     b.box(0,y+1.492,.063,width,.104,.141,white,M.CERAMIC);
     for(let j=-5;j<=5;j++){
       const x=j*3.235;
       if(k===1&&i<3&&j===4)continue;
       glass(b,x,y,.062,2.612,2.042,3,0x38454c,0x9e9e97);
       b.box(x+1.526,y,.071,.256,2.876,.162,0xc1c6c9,M.CERAMIC);
       if(k===1&&i>0&&j%3===2)b.detail(()=>condenser(b,a,x+.926,y-.97,.128,false));
     }
   }
   for(let u of [-8.1,8.03,14.51]){
     b.post(u,.343,.234,.061,h-.323,white,M.WALL,8);
     for(let i=0;i<5;i++)b.post(u,court+i*rise+.76,.234,.077,.063,rail,M.METAL,7);
   }
 });
 // The side facing the inner court is recessed for an open gallery.
 shell(b,s,mid,7.065,width,4.31,10.88,tile,M.CERAMIC);
 b.at(east,0,7.065,PI/2,()=>facing(b,4.31,10.88,[3.047,6.197,9.347],0xb0b7be));
 shell(b,s,-16.71,-1.945,5.12,13.71,13.32,white,M.CERAMIC);
 b.at(-14.15,0,-3.34,PI/2,()=>{
   for(let i=0;i<3;i++){
     const y=court+rise*i;
     b.face(0,y+2.854,.031,10.8,.265,band,M.CERAMIC);
     for(const x of [-3.44,0,3.44]){
       if(!i&&!x)doors(b,0,y,.04);
       else glass(b,x,y+1.614,.056,2.395,1.822,3,0x3f545e,rail);
     }
   }
 });
 b.at(west,0,0,-PI/2,()=>{
   // All west windows stay inside the corresponding backing volume.
   for(const [z,n,w] of [[-12.35,5,4.63],[-5.17,4,4.26],[1.47,4,4.26],[7.065,3,3.15]]){
     for(let i=0;i<n;i++)glass(b,z,1.945+i*3.27,.061,w,1.942,3);
   }
 });
}

function gallery(b,s){
 // Steel grille at street level, open rail and blue classroom doors above.
 const left=-14.16,w=east-left,x=(left+east)/2;
 for(let level=0;level<3;level++){
   const y=court+rise*level;
   b.at(x,y,4.91,PI,()=>{
     for(let j=-3;j<=3;j++){
       doors(b,j*4.25-1.28,0,.061);
       glass(b,j*4.25+.623,1.551,.079,2.109,1.038,4,0x223440,ink);
     }
     b.box(0,rise-.469,.21,w,.091,.083,ink,M.METAL);
     for(let i=-5;i<=5;i++)b.post(i*2.812,rise-.385,1.041,.101,.052,0xffebbf,M.LAMP,9);
   });
   const y1=y+rise;
   slab(b,s,x,y1,3.488,w,2.843,false);
   for(const [xx,l] of [[(left+10.41)/2,10.41-left],[(14.78+east)/2,east-14.78]]){
     b.box(xx,y1-.236,2.135,l,.663,.163,gray,M.CERAMIC);
     if(level<2){
       b.box(xx,y1+.328,2.135,l,.595,.162,gray,M.CERAMIC);
       guard(b,s,xx-l*.5,2.136,xx+l*.5,2.136,y1+.624,.326);
     }
   }
   b.box(east-.024,y1-.245,3.48,.165,.651,2.847,gray,M.CERAMIC);
   if(level<2){
     b.box(east-.024,y1+.354,3.48,.165,.638,2.847,gray,M.CERAMIC);
     guard(b,s,east-.038,2.09,east-.038,4.932,y1+.665,.319);
   }
 }
 for(const [l,r,z] of [[left,10.402,2.125],[14.771,east,2.125]]){
   for(let j=0;j<=ceil((r-l)*7);j++){
     const xx=lerp(l,r,j/ceil((r-l)*7));
     b.detail(()=>b.box(xx,court+1.49,z,.028,2.969,.031,rail,M.METAL));
   }
   for(const h of [.825,1.939,2.73])b.box((l+r)*.5,court+h,z,r-l,.055,.052,silver,M.METAL);
   s.wall(b.world(l,z),b.world(r,z),.081,court+2.98,court-.03);
 }
 for(let j=0;j<=21;j++)b.box(east-.05,court+1.551,2.12+j*.133,.033,3.09,.026,rail,M.METAL);
 for(const h of [.825,1.939,2.73])b.box(east-.05,court+h,3.52,.04,.051,2.792,silver,M.METAL);
 s.wall(b.world(east-.05,2.12),b.world(east-.05,4.91),.08,court+3.15,court-.024);
}

function tower(b,s){
 // A service bay steps back from the taller three-window stair shaft.
 shell(b,s,12.74,.08,5.498,3.436,13.797,gray,M.CERAMIC);
 shell(b,s,12.378,2.402,4.809,1.228,10.868,gray,M.CERAMIC);
 const courses=[3.02,6.17,9.32,12.47];
 b.at(15.489,0,.08,PI/2,()=>{
   facing(b,3.436,13.797,courses);
   for(const y of [4.875,8.025,11.175])glass(b,0,y,.058,1.756,1.811,2,0x2e3a42,0x717679);
   b.box(0,court+.94,.072,.238,.365,.082,0xe1ddd4,M.METAL);
 });
 b.at(12.74,0,-1.638,PI,()=>facing(b,5.498,13.797,courses));
 b.at(14.784,0,2.402,PI/2,()=>{
   facing(b,1.228,10.868,courses.slice(0,3));
   for(const y of [3.909,7.059,9.463])glass(b,0,y,.047,.935,1.495,2,0x31424c,rail);
 });
 b.post(14.858,court,2.996,.046,9.358,silver,M.METAL,8);
}

function retainingWall(b,s){
 // Provide a physical entrance from the north lawn, clear of the road and
 // the classroom windows. The rail turns south around the terrace corner.
 const edge=18.501,back=-17.58;
 // Keep the street furniture generator clear of the wall and the two
 // dedicated lamps. They serve the same narrow strip of pavement below.
 plot(b,s,19.076,-3.85,1.279,27.53,'paving');
 const pad=(l,r,z,t)=>{
   b.box((l+r)/2,court/2-.034,(z+t)/2,r-l,court+.065,t-z,0xdadbd8,M.WALL);
   b.floor((l+r)/2,court,(z+t)/2,r-l,t-z,0xb5aea2,M.TILE);
   deck(b,s,(l+r)/2,(z+t)/2,r-l,t-z,court);
   plot(b,s,(l+r)/2,(z+t)/2,r-l,t-z);
 };
 pad(west,edge,back,4.88);
 pad(east,edge,4.88,9.22);
 const ext=9.22-back;
 b.at(edge,0,(back+9.22)/2,PI/2,()=>{
   b.face(0,court/2,.025,ext,court,0xd4d6d5,M.WALL);
   b.box(0,court-.056,.029,ext,.109,.151,0xe3ded3,M.GRANITE);
   for(let i=-3;i<=3;i++)b.face(i*3.58,court/2,.033,.022,court-.062,0x8b8982,M.WALL);
 });
 guard(b,s,fenceX,back,fenceX,9.183,court);
 guard(b,s,east,9.183,fenceX,9.183,court);
 guard(b,s,west,back,14.77,back,court);
 guard(b,s,west,back,west,north,court);
 b.at(16.563,0,back,PI,()=>stair(b,s,0,0,3.6,2.844,court,9,0xbeb8ad,true));
 // Rail ends abut the solid gable; hide the slab behind the street cornice.
 for(const x of [west,edge])s.wall(b.world(x,back),b.world(x,x===west?4.88:9.2),.066,court,-.12,'plinth');
 s.wall(b.world(west,back),b.world(14.77,back),.112,court,-.11,'plinth');
 s.wall(b.world(east,9.163),b.world(edge,9.163),.085,court,-.1,'plinth');
 for(const z of [-13.61,1.153]){
   const x=18.217;
   b.post(x,court,z,.073,6.316,0xccccbf,M.METAL,9,.045);
   b.rod([x,6.889,z],[x+.061,7.284,z-1.691],.039,.039,rail,M.METAL,7);
   b.beam([x+.051,7.26,z-1.36],[x+.092,7.395,z-2.069],.192,.063,ink,M.METAL);
   b.box(x+.077,7.261,z-1.773,.164,.051,.419,0xffebd3,M.LAMP);
   s.light(...b.local(x+.079,7.154,z-1.649),.96,0xffe7c4,9.76);
   s.circle(...b.world(x,z),.084,7.825,court-.13);
 }
}

export function fifthCourt(b,s,a){
 markBuilding(b,s,'第五教学楼',mid,(north+9.22)/2,width,9.22-north,18.19);
 retainingWall(b,s);classrooms(b,s,a);gallery(b,s);tower(b,s);flights(b,s);
 const tree=(x,z,scale)=>{
   planter(b,s,x,court,z,1.55,1.3,.31,0x5d7438);
   addTree(s,...b.world(x,z),0,scale,1.441,0xb0ca9c,1).y=court+.39;
 };
 tree(16.128,1.244,.368);
 tree(-4.84,-2.823,.78);
 for(const x of [-10.47,2.482])planter(b,s,x,court,-3.18,4.54,1.49,.529,0x678146);
}

