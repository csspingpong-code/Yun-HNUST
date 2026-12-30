import {pool,stadiumGround,jinxi,jinxiGround} from './levels.js';
import {roundPath,offsetLine,ellipse,measure,bounds,inside,smooth,noise,cos,sin,atan2,PI,max,min,sq,sqrt,Grid,segmentD2,dist,clamp,lerp,abs} from './math.js';

// The pixel landmarks are traced in the user-provided north-up 2017 index. The
// newer university bird's-eye plan supplies the new east lawn and building wings.
export const outline=[
 [43,631],[141,600],[199,579],[289,537],[266,518],[179,329],[292,308],[425,331],[558,329],[594,348],[646,445],
 [752,447],[842,615],[891,711],[933,773],[1007,789],[1166,796],[1181,796],[1181,849],[1166,849],[1099,974],[1067,1102],
 [1029,1190],[1025,1245],[1066,1259],[1070,1330],[1015,1357],[1002,1415],[1050,1430],[1078,1517],
 [1022,1567],[959,1599],[780,1617],[783,1560],[646,1564],[714,1431],[736,1372],[740,1311],[678,1297],
 [721,1232],[704,1188],[648,1161],[606,1069],[598,1020],[674,972],[661,921],[574,883],[466,947],
 [400,936],[363,904],[293,900],[254,939],[190,934],[159,838],[102,713]
];
export const waterY=-.74;
export const square={x:447,z:690,yaw:-.46,h:3.24,top:1,run:4.25,landing:3.8};
// Reuse the same ray test as inside(), but visit only the shoreline
// segments that can cross this four-metre strip. The outline never moves.
function shoreline(edge){
 const rows=new Map();
 for(let i=0,j=edge.length-1;i<edge.length;j=i++){
   const a=edge[i],b=edge[j];
   for(let k=Math.floor(min(a[1],b[1])/4);k<=Math.floor(max(a[1],b[1])/4);k++){
     if(!rows.has(k))rows.set(k,[]);
     rows.get(k).push(a,b);
   }
 }
 return (x,z)=>{
   const row=rows.get(Math.floor(z/4));
   if(!row)return false;
   let odd=false;
   for(let i=0;i<row.length;i+=2){
     const a=row[i],b=row[i+1];
     if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])odd=!odd;
   }
   return odd;
 };
}
const lake=(name,pts,it=3,isles=[],bank=0)=>{
 const edge=roundPath(pts,it,true);
 return {name,edge,isles,bank,level:bank+waterY,curve:measure(edge,true),contains:shoreline(edge),...bounds(edge)};
};
export const mingLake=lake('明湖',[[447,642],[471,626],[503,621],[533,593],[545,587],[562,607],[557,639],[538,664],[512,682],[467,671],[441,657]],3,
 [roundPath([[474,646],[485,637],[507,633],[516,640],[524,652],[506,657],[483,657],[471,653]],3,true)],-square.h);
export const libraryPond=lake('桃园水榭',[[332,674],[348,656],[386,655],[397,673],[373,686],[352,684]],3,[],-2.16);
export const lakes=[
 lake('月湖',[[744,951],[746,938],[760,941],[788,952],[828,959],[866,940],[914,912],[940,897],[951,876],[932,854],[893,832],[865,837],[849,857],[832,851],[830,835],[845,816],[868,800],[895,801],[926,820],[960,826],[985,841],[1002,866],[1000,890],[980,917],[947,938],[913,954],[878,975],[844,989],[802,993],[767,989],[737,977],[743,965]],3),
 mingLake,
 lake('荷花池',[[463,513],[470,505],[487,504.5],[499,510.5],[509,520],[504,530],[491,532],[474,531],[464,526]],3),
 lake('燕子塘',[[1051,923],[1073,903],[1105,928],[1097,971],[1070,1007],[1046,1003],[1023,988]],3),
 lake('砚池',[[649,1061],[679,1051],[723,1075],[744,1106],[710,1139],[673,1125],[654,1094]],3),
 lake('鉴湖',[[829,1496],[849,1476],[863,1507],[857,1527],[867,1555],[840,1566],[819,1549],[839,1525]],3),
 libraryPond
];
export function lakeAt(x,z) {
 for(const p of lakes){
  if(x<p.x0||x>p.x1||z<p.z0||z>p.z1)continue;
  if(p.contains(x,z)&&!p.isles.some(e=>inside(x,z,e)))return p;
 }
 return null;
}
export const insideCampus=(x,z)=>inside(x,z,outline);

// Water has no walkable ground. Bridges can still supply a deck above it.
export const lakeBed=-10;
export const baseLevel=(x,z)=>lakeAt(x,z)?lakeBed:ground(x,z);

// Paved splines are shared by the scene, walkers, lights, the bicycle routes
// and the in-game map. Width excludes the tiled footways.
export const roads=[], roadIndex=new Grid(18);
const hillBlend=22;
function route(name,width,walk,points,it=0,style='road',closed=false) {
 const p=roundPath(points,it,closed), c=measure(p,closed);
 const r={name,width,walk,p,closed,style,c,half:width/2+walk,id:roads.length};
 roads.push(r);
 for(let i=1;i<c.points.length;i++){
  const a=c.points[i-1],b=c.points[i];
  const nearHills=style==='road'&&max(a[0],b[0])>500&&min(a[0],b[0])<845&&max(a[1],b[1])>290&&min(a[1],b[1])<812;
  const d=r.half+(nearHills?hillBlend:8);
  roadIndex.put({r,a,b},min(a[0],b[0])-d,min(a[1],b[1])-d,max(a[0],b[0])+d,max(a[1],b[1])+d);
 }
 return r;
}
export function byRoad(x,z,pad=0,except=null,main=false){
 for(const {r,a,b} of roadIndex.get(x,z)){
   if(r===except||(main&&r.style!=='road'))continue;
   if(segmentD2(x,z,a,b)<sq(r.half+pad))return r;
 }
 return null;
}
const main=(name,p,w=8,it=2)=>route(name,w,2.15,p,it);
const lane=(p,w=5,it=0)=>route('',w,1.15,p,it);
const foot=(p,w=2.6,it=2,closed=false)=>route('',w,0,p,it,'trail',closed);

// Main north–south spine and east gate arrival.
export const eastDrive=main('桃园路',[[1176,807],[1116,805],[1012,800],[966,790],[896,787],[813,782],[776,777],[778,825],[783,885],[782,890.43]],9,2);
// End the arch before the lakeside junction. Both the sidewalk of
// Yuehu Road and the lake trail cross the approach on level ground.
export const moonEnds=[[864,929],[896.71,967.74]];
export const middleDrive=main('月湖路',[[310,805],[425,805],[512,830],[605,869],[659,911],[680,936],[708,993],[786,1010],[851,1000],[894.42,978.97],[911.22,964.77],[962,940],[1004,914],[1014,869],[1008,800]],8.4,3);
export const lideDrive=main('立德路',[[661,918],[684,921],[752,918],[773,888],[833,890],[856,920],moonEnds[0]],8.4,2);
export const lakeDrive=main('湖东路',[moonEnds[1],[902,974],[908,981],[941,981],[942,999],[942,1071],[942,1207],[936,1260],[936,1355],[936,1477],[936,1595]],8.4,2);
main('湖西路',[[803,1004],[811,1113],[814,1243],[822,1312],[871,1334],[870,1452],[870,1541],[870,1599]],8.3,2);
main('南门大道',[[770,1584],[852,1583],[898,1583],[951,1580],[1026,1560]],8,1);
main('图书馆北路',[[725,1308],[813,1310],[870,1329],[939,1329],[1030,1325]],6.6,1);
main('科教路',[[705,1228],[812,1222],[896,1219],[945,1218],[994.07,1215.119]],7,1);
main('创新路',[[739,1119],[814,1116],[936,1116],[1037,1116]],6.2,1);
lane([[907,980],[894,986],[880,992],[880,1006],[880,1115]],5.7,2);
lane([[995,932],[991,1022],[993,1142],[996,1347]],6,1);
lane([[805,1046],[738,1046],[703,1046],[683,1026],[683,925]],5.2,1);
lane([[760,1044],[746,1090],[750,1219]],4.5,1);
lane([[735,1406],[797,1406],[819,1397],[870,1397]],5.5,1);
lane([[823,1314],[815,1518],[813,1579]],5,2);
lane([[789,1313],[789,1546]],4.6);
lane([[935,1398],[996,1398],[997,1506],[1035,1525]],5.4,1);
lane([[941,1527],[998,1526]],4.8);
// Entrances break the kerb and white line only on the side with the drive.
lane([[703,918],[703,857],[712,806],[730,781],[784,781]],5.5,1).access={axis:'z',side:1,lo:901,hi:907.2};
lane([[777,841],[829,840]],5.2);
lane([[1027,888],[1113,887]],4.7);
lane([[1002,907],[1125,838],[1160,838]],6,2);
lane([[1020,808],[1024,889]],5.3);
export const northDrive=main('北校大道',[[568,888],[558,839],[557,781],[574,746],[589,707],[574,664],[576,646],[579,595],[554,578],[530,562],[529,533],[511,508],[484,495],[490.25,470],[490.26,424],[490.15,377],[484,332]],7.5,2);
main('樱花路',[[310,805],[310,777],[309,708],[307,651],[308,562],[302,425],[300,323]],7.5,2);
main('明湖北路',[[298,492],[472,498],[556,497],[644,493],[742,491]],6.5,1).access={axis:'x',side:1,lo:369.48,hi:376.52};
main('知行路',[[572,644],[633,645],[729,646],[791,673],[841,730],[861,783]],6.6,2);
export const xuefuRoad=main('学府路',[[645,440],[643,497],[688,525],[727,594],[757,654],[789,704],[823,750],[869,787]],6.8,2);
main('敏行路',[[402,713],[475,713],[486,713],[486,727],[486,753],[486,766],[512,781],[553,787],[556,834]],7.4,2);
lane([[113,646],[205,644],[306,645]],6);
lane([[205,643],[208,804]],5.5);
lane([[212,540],[308,540],[425,540],[518,536]],5.5).access={axis:'x',side:-1,lo:369.48,hi:376.52};
// The library lane stops at the cross street instead of doubling back over it.
lane([[401,540],[401,563],[401,604],[399,645]],5.3,2);
lane([[310,697],[360,696],[402,695]],4.5,1);
lane([[402,641],[402,758],[402,778],[425,805],[425,925]],5,1);
lane([[310,840],[425,837],[550,840]],4.7);
lane([[312,894],[513,898]],4.7);
lane([[368,804],[368,897]],4.4);
lane([[484,829],[485,902]],4.4);
lane([[168,865],[289,868]],4.5);
lane([[213,802],[214,918]],4.8);
lane([[250,800],[251,913]],4.6);
lane([[441,772],[441,782],[488,799],[557,821]],4.3,1);
lane([[679,759],[679.91,765],[686.5,808.5],[687.5,828],[675,904]],5.2);
lane([[679,759],[687,663],[712,624]],4.8,2);
lane([[557,769],[518,770],[502,777]],4.3,1);
lane([[373,331],[377,498]],4.8);
lane([[218,345],[372,345]],4.8);
lane([[313,401],[373,403]],4.3);
lane([[303,449],[375,449]],4.2);
lane([[230,346],[232,437]],4.3);
lane([[706,458],[778,633],[810,680]],4.6,1);
lane([[656,512],[730,510]],4.8);
lane([[718.36,579],[799,578]],4.4);
lane([[740,622],[813,622]],4.4);
lane([[773,684],[849,687]],4.6);

// Lake promenades and garden trails. Bridges are separate walkable structures.
export const moonWalk=foot([[720,928],[746,930],[783,944],[832,953],
 [856.96,939.26],[855.58,931.35],[868.29,920.64],[877.05,927.4],[920,907],
 [949,883],[922,850],[888,836],[862,850],[843,867],[823,851],[826,824],[859,794],[888,795],[930,813],[968,820],[998,839],[1010,880],[996,914],
 [932,952],[907.54,961.96],[890.55,975.95],[856,995],[792,1001],[746,987],[701,965],[704,936]],3.05,3,true);
foot([[837,894],[882,891],[920,869],[937,874]],3.4);
foot([[873,926],[884,900],[864,861]],2.9);
foot([[880,894],[844,884],[807,884],[789,878]],2.4);
foot([[790,881],[793,847],[814,827]],2.6);
foot([[658,905],[663,933],[696,963]],2.7);
// A level promenade follows the water, clear of the wall even at the north bend.
export const mingWalk=foot(offsetLine(mingLake.edge,-4.05,true),2.9,0,true);
foot([[441.23,658.52],[430.54,669.4],[414,688],[410,718],[410,765],[436,781]],2.5);
foot([[310,742],[322,741],[325,719],[340,707],[370,702],[395,713],[398,746],[382,774],[350,782],[318,763],[322,741]],2.95);
foot([[361,696],[361,715],[361,770],[361,805]],2.91,0);
foot([[310,743],[402,743]],3.12,0);
foot([[395,708],[381,713],[370,714.5],[361,714.5],[354,714.5],[344,723],[333,743],[329,772],[325,786]],2.28);
foot([[518,536],[548,539],[565,538],[580,538],[600,546],[641,546],[656,552],[691,579],[709,619],[682,642]],3.1);
foot([[572,615],[603,595],[641,628],[702,597],[718.42,589.6]],2.2);
foot([[624,653],[631,614],[621,569],[644,549]],2.3);
foot([[545,499],[538,467],[538,415],[563,391],[583,344]],2.5);
foot([[698,738],[734,717],[779,757],[815,768]],2.6);
foot([[706,678],[738,701],[720,755]],2.35);
foot([[791,1052],[774,1090],[790,1132],[778,1195]],2.7);
foot([[822,1464],[846,1460],[852,1480],[865,1503],[867,1579]],2.5);
foot([[751,1220],[755,1261],[797,1277],[806,1312]],2.8);
foot([[989,1129],[990,1168],[961,1179],[976,1204]],2.5);
foot([[1054,878],[1079,854],[1113,850],[1140,828]],2.7);
foot([[1061,812],[1061,871]],3.3);
export const biologyLane=lane([[481,713],[516,713],[551,713],[586,711]],5.6,1);
lane([[880,1048],[942,1048]],5.8);
// Join the west arm to the same centreline as Yuehu Road at the basketball courts.
main('樱花路',[[173,803],[250,805],[310,805]],8.4,1);
main('明湖西路',[[307,642],[355,642],[402,641],[431,640]],6.4,1);
foot([[565,497],[565,526],[565,539],[542,539],[537,548]],2.72,1);
foot([[543,518],[565,516],[590,518],[638,501]],2.45);
foot([[485,538],[485,532]],3.08,0);
foot([[532,472],[556,451],[590,448],[612,415]],2.75);
foot([[496,424],[530,424],[571,413],[593,440],[614,467],[611,495]],2.85);

// Curved, green-surfaced paths under the osmanthus canopy.
function gardenPath(p,w=2.36,n=3){
 const r=foot(p,w,n);r.finish='green';return r;
}
gardenPath([[425,577],[431,577],[441,581],[451,595],[446,607],[433,609],[431,615],[431,622]]);
gardenPath([[419,610],[429,607],[438,591],[439,582],[450,573],[464,572],[477,572]]);
gardenPath([[440,590],[450,595],[462,597],[466,607],[458,618.45],[458,618.45],[461.84,627.6]],2.2,2);
gardenPath([[441,581],[437,574],[437,561],[439,544]],2.17);
foot([[422,577],[425,577],[425,555],[459,555],[459,572]],2.14,0);
foot([[440,577],[441,557],[462,542]],2.04);
foot([[401,555],[410,558],[411,577],[411,606],[418,628],[431,627],[431,641]],3.38,1);
// West bridge approach starts on the high side of the osmanthus garden.
function descent(a,b,h,landing=0){
 const length=dist(a,b),yaw=atan2(b[0]-a[0],b[1]-a[1]);
 return {a,b,yaw,c:cos(yaw),s:sin(yaw),length,h,landing,run:(length-landing)*.5};
}
// Keep the stair cheeks uphill and the bridge rails on the lake side of
// the promenade. The ends are collinear across the crossing.
export const westSteps=descent([440.75,625.69],[451.9,630.64],1.60+square.h,1.86);
export const westBridgeHead=[458.08,633.38];
foot([[431,627],[438,626.24],westSteps.a,westSteps.b,westBridgeHead],2.56,0);
const approaches=[westSteps,descent([430.54,669.4],[439.91,659.83],square.h),
 descent([458,618.45],[461.13,625.94],square.h)];

gardenPath([[751,932.45],[759,926],[766,919],[773,903],[788,895]],2.52);
foot([[738,892.02],[738,918]],2.57,0);
export const pondWalk=foot(offsetLine(libraryPond.edge,-1.8,true),2.1,0,true);
// The upper street stays at campus level. The lower shopfront lane
// rejoins it after climbing out of the cutting at the east end.
export const jinxiRoad=main('',[[557.8,jinxi.roadZ],[626,jinxi.roadZ],[653,jinxi.roadZ],[679,564],[700,546]],6.4,2);
export const jinxiTurn=lane([[jinxi.rampEnd,565.2],[638,565.2],[642,570],[642,jinxi.roadZ]],5.6,2);
// Distances run down a flight, with the level landing in the middle.
export function stairProfile(d,run,landing,h){
 return h*.5*(2-clamp(d/run)-clamp((d-run-landing)/run));
}
export const sakura={x:361,z:743,r:36,h:6.48,top:7,run:7.2,landing:3.6};
export const pondSteps=[
 // Leave room for a bicycle at the outside edge of the curved footway.
 {x:sakura.x,z:647.22,yaw:0,run:4.82},
 {x:sakura.x,z:692.5,yaw:PI,run:3.84}
].map(p=>({...p,h:-libraryPond.bank,landing:0,width:4.24}));
export const westBank={x:413,z:577,h:2.88,run:3.58,landing:2.24};
export const southBank={x:431,z:625,h:1.62,run:4.12};
const mc=cos(square.yaw),ms=sin(square.yaw);
function gardenGround(x,z) {
 const a=westBank,d=x-a.x;
 // Long raised walk above the osmanthus trees. Stone revetments flank the steps.
 const wall=a.h*smooth(404,409,x)*(1-clamp(d/3.75));
 const cut=stairProfile(d,a.run,a.landing,a.h)*smooth(404,409,x);
 const west=lerp(cut,wall,smooth(1.84,4.7,abs(z-a.z)))*smooth(546,561,z)*(1-smooth(604,623,z));
 const t=southBank;
 const south=t.h*smooth(405,421,x)*(1-smooth(440,451,x))*clamp(1-(t.z-z)/t.run)*(1-smooth(628,636,z));
 return max(0,west,south);
}
function cherryGround(x,z){
 const {r,h,top,run,landing}=sakura;
 const u=x-sakura.x,v=z-sakura.z;
 let y=h*(1-smooth(top,r,sqrt(u*u+v*v)));
 for(const [d,t] of [[u,v],[v,u],[-v,u]]){
   if(d>0&&abs(t)<5.7)y=lerp(stairProfile(d-top,run,landing,h),y,smooth(1.85,5.7,abs(t)));
 }
 return y;
}
// The height blend is flat beyond the widest part of the bank. Index only
// edges that could affect each sample, including the closing segment.
function shoreIndex({edge},width){
 const index=new Grid(7);
 for(let i=0;i<edge.length;i++){
  const a=edge[i],b=edge[(i+1)%edge.length];
  index.put({a,b},min(a[0],b[0])-width,min(a[1],b[1])-width,
    max(a[0],b[0])+width,max(a[1],b[1])+width);
 }
 return index;
}
const bankWidth=13.6,bankEdges=shoreIndex(mingLake,bankWidth),pondEdges=shoreIndex(libraryPond,7.1);
function pondGround(x,z){
 const {bank}=libraryPond;
 if(libraryPond.contains(x,z))return bank;
 let d2=7.1*7.1;
 for(const {a,b} of pondEdges.get(x,z))d2=min(d2,segmentD2(x,z,a,b));
 // A flat terrace wraps the water. Taper the outer slope at the east road.
 const reach=7.1-2.6*smooth(386,397,x);
 const y=bank*(1-smooth(3.2,reach,sqrt(d2)));
 const stair=pondSteps[z<670?0:1],across=abs(x-stair.x);
 if(across>=4.6)return y;
 const down=stair.yaw?stair.z-z:z-stair.z;
 return lerp(bank*clamp(down/stair.run),y,smooth(stair.width*.5+.4,4.6,across));
}
// The upper plaza is flush with Minxing Road. Only the lake side of its
// headwall is excavated. The rendered bank and walking surface share this cut.
function mingGround(x,z,base){
 const lake=mingLake;
 if(x>=lake.x0&&x<=lake.x1&&z>=lake.z0&&z<=lake.z1&&lake.contains(x,z))return lake.bank; // Includes the island.
 const {h,top,run,landing}=square;
 const dx=x-square.x,dz=z-square.z;
 const u=mc*dx-ms*dz,v=ms*dx+mc*dz;
 // Leave the drives and the north dormitory apron at their original levels.
 let d2=bankWidth*bankWidth;
 for(const {a,b} of bankEdges.get(x,z))d2=min(d2,segmentD2(x,z,a,b));
 const d=sqrt(d2);
 const north=smooth(480,497,x)*(1-smooth(606,629,z));
 const south=smooth(498,516,x)*smooth(664,687,z);
 const west=1-smooth(444,454,x);
 const east=smooth(546,560,x);
 const rim=bankWidth-max((3.94+1.4*smooth(516,535,x))*north,3.9*west,3.45*east,3.1*south);
 let y=lerp(lake.bank,base,smooth(5.8,rim,d));
 if(v<0&&v>=-36&&abs(u)<24){
   const steps=stairProfile(-v-top,run,landing,h)-h;
   const sides=-h*smooth(3.8,top+run*2+landing,-v);
   const cut=lerp(steps,sides,smooth(5.8,8.5,abs(u)));
   y=lerp(cut,y,smooth(12.45,24,abs(u)));
 }
 // Cut the stair bed and the two sloping paths across the embankment.
 if(x<468&&z>614&&z<675)for(const p of approaches){
   const dx=x-p.a[0],dz=z-p.a[1];
   const along=dx*p.s+dz*p.c,across=abs(dx*p.c-dz*p.s);
   if(across>=4.6||along<-1.7||along>p.length+1.7)continue;
   const weight=(1-smooth(1.88,4.6,across))*smooth(-1.7,0,along)*(1-smooth(p.length,p.length+1.7,along));
   const height=stairProfile(along,p.run,p.landing,p.h)-h;
   y=lerp(y,height,weight);
 }
 return y;
}
// Gentle hillocks away from the level building plots.
const hills=[
 [612,589,38,31,6.5],[681,599,34,32,8.8],[711,579,19,40,4.2],[577,369,39,40,5.1],
 [735,705,34,39,8.8],[777,743,27,32,6.3],[863,872,23,19,3.3],[903,866,21,18,2.3],
 [772,1231,18,29,1.15],[990,1284,26,23,2.5],[710,1178,32,53,4.5],
 [664,1142,48,39,5.8],[817,1530,14,38,1.2],[289,535,29,20,1.3]
];
const hillIndex=new Grid(48);
for(const [u,v,a,b,h] of hills)hillIndex.put({u,v,a,b,h},u-a,v-b,u+a,v+b);
// The raised avenue follows the actual curved centreline; the Biology Hall
// court remains at street level. The east ramp meets the Zhixing crossing.
export function avenueX(z){
 const p=northDrive.p;
 for(let i=1;i<p.length;i++)if(p[i][1]<=z){
   const a=p[i-1],d=p[i];return lerp(a[0],d[0],(z-a[1])/(d[1]-a[1]));
 }
 return 0;
}
export function avenueHeight(x,z){
 if(z<=656||z>=708||x<549||x>597)return 0;
 const cx=avenueX(z),top=1.44*smooth(656,677,z)*(1-smooth(696,708,z));
 return top*smooth(-22,-10.9,x-cx)*clamp(1-(x-max(590.71,cx+6.19))/3.73);
}
export function orchardHeight(x,z){
 if(x<=705||x>=774||z<=885||z>=936)return 0;
 const crest=1.46*smooth(705,731,x)*(1-smooth(755,774,x));
 return crest*smooth(885.4,901,z)*(1-smooth(923.3,935,z));
}
export function ground(x,z){
 let y=0;
 if(abs(x-pool.x)<pool.halfW&&abs(z-pool.z)<pool.halfD)return pool.base;
 if(x>399&&x<484&&z>359&&z<491)return stadiumGround(x,z);
 if(x>=jinxi.stairX&&x<=jinxi.rampEnd&&z>=551&&z<=573)return jinxiGround(x,z);
 if(x>328&&x<399&&z>647&&z<692.6)return pondGround(x,z);
 if(x>325&&x<397&&z>707&&z<779)return cherryGround(x,z);
 if(x>404&&x<598&&z>546&&z<708){
   if(x<451&&z<636)y=gardenGround(x,z);
   if(z>656&&x>549)y=avenueHeight(x,z);
   if(x>425&&x<576&&z>574&&z<703)return mingGround(x,z,y);
   if(y>0)return y;
 }
 if(x>705&&x<774&&z>885&&z<936)y=orchardHeight(x,z);
 // A level antenna footing, then a smooth fall across the orchard.
 if(x>704&&x<746&&z>927&&z<973){
   const r=sqrt(sq((x-725)/20)+sq((z-948)/20));
   y+=8.4*(1-smooth(.29,1,r));
   // Cut the slope back under the stair flights.
   if(z>=954&&abs(x-725)<3.2){
     const ramp=max(0,z<962?8.4-(z-954)*.525:z<964?4.2:4.2-(z-964)*.525);
     y=lerp(min(y,ramp),y,smooth(2.15,3.2,abs(x-725)));
   }
 }
 if(x>702&&x<772&&z>963&&z<1005){
   y+=1.08*sq(max(0,1-sq((x-743)/25)-sq((z-990)/10)));
 }
 if(x>793&&x<848&&z>985&&z<1005){
   const bank=997.8-.065*(x-800)-.0027*sq(x-800);
   y=.79*smooth(793,808,x)*(1-smooth(831,848,x))*smooth(-5,-1.4,z-bank)*(1-smooth(1.4,3.3,z-bank));
 }
 for(const {u,v,a,b,h} of hillIndex.get(x,z)) {
  if(abs(x-u)>a||abs(z-v)>b)continue;
  const q=max(0,1-sq((x-u)/a)-sq((z-v)/b));
  y+=q*q*h;
 }
 if(y>0&&x>530&&x<815&&z>320&&z<782){
   // Keep the verge wide enough for both wheels and the feet of a bench.
   // Blend into the hill instead of cutting a cliff at the sidewalk.
   let gap=hillBlend;
   for(const {r,a,b} of roadIndex.get(x,z)){
     if(r.style==='road')gap=min(gap,sqrt(segmentD2(x,z,a,b))-r.half);
   }
   y*=smooth(3.25,hillBlend,gap);
 }else if(y>0&&(z<960||z>1005)&&!(x>705&&x<774&&z>885&&z<936)&&byRoad(x,z,1,null,true))y=0;
 return y;
}
export function groundFull(x,z){
 const lake=lakeAt(x,z);
 if(lake)return lake.bank-2.7;
 const outside=max(0,max(15-x,x-1180,286-z,z-1630));
 return ground(x,z)+smooth(50,620,outside)*(20+noise(x*.004,z*.004)*110+noise(x*.013,z*.013)*33);
}

