import {M} from './geo.js';
import {PI,abs,cos,sin,lerp,rng} from './math.js';
import {ground,lideDrive,lakeAt,byRoad} from './plan.js';
import {solid,deck,plot,anchor} from './space.js';
import {stair,label} from './craft.js';
import {addTree} from './flora.js';
import {sedan} from './parking.js';

const red=0x904c40,limestone=0xd6b690,metal=0x736661,trim=0xb4a9a1,ink=0x454546;
function opening(b,x,y,z,w,h,n=2){
 b.face(x,y,z,w+.15,h+.166,0x433431,M.METAL);
 b.face(x,y,z+.017,w,h,0x344956,M.WINDOW,n,1);
 b.box(x,y-h*.5-.073,z+.051,w+.166,.122,.189,0x73534d,M.GRANITE);
 b.detail(()=>{
   for(let i=1;i<n;i++)b.box(x+w*(i/n-.5),y,z+.064,.051,h,.069,metal,M.METAL);
   b.box(x,y+h*.252,z+.053,w,.057,.079,metal,M.METAL);
 });
}
function unit(b,x,y,z){
 b.box(x,y,z,.88,.621,.388,0xd6cec1,M.METAL);
 b.rod([x+.113,y,z+.201],[x+.113,y,z+.232],.237,.237,0x4c5051,M.METAL,13);
 b.box(x,y-.348,z,.998,.077,.522,0x726860,M.METAL);
 for(let i=-2;i<=2;i++)b.face(x+.119,y+i*.079,z+.242,.402,.019,trim);
}
// Six storeys, two banded brick ends, recessed joints, and a flat parapet.
// The name is on the east bay of the south elevation, above the pavement.
export function ligong(b,s,a){
 const storey=3.55,H=6*storey+.83;
 b.at(738,0,877,0,()=>{
   s.features.push({type:'building',name:'立功楼',x:738,z:877,w:48.2,d:21,h:H+.71,yaw:0});
   plot(b,s,0,0,48.71,21.33,'building');
   solid(b,s,0,(H-1.5)/2,-5.92,48.2,H-1.5,7.93,red,M.BRICK);
   b.box(0,H-1.49,-5.92,48.55,.174,8.21,trim,M.GRANITE);
   b.at(0,0,-9.942,PI,()=>{
     for(let j=0;j<6;j++)for(let i=-6;i<=6;i++)opening(b,i*3.52,2.14+j*3.47,.014,2.38,1.89);
   });
   // Narrow glazed connecting bays are set back from the three projecting volumes.
   for(const k of [-1,1]){
     solid(b,s,k*8.07,(H-2.21)/2,2.17,4.12,H-2.21,8.62,0x6e443d,M.BRICK);
     for(let i=0;i<6;i++){
       opening(b,k*8.07,1.867+i*3.31,6.506,3.8,2.37,4);
       b.box(k*8.07,3.296+i*3.31,6.59,4.18,.197,.47,trim,M.GRANITE);
     }
     const w=14.32,d=k>0?19.58:21.04,top=k>0?H:H-1.64;
     b.at(k*16.94,0,d/2-9.85,0,()=>{
       solid(b,s,0,top*.5,0,w,top,d,red,M.BRICK);
       b.box(0,top+.043,0,w+.237,.139,d+.291,0x8d8075,M.GRANITE);
       b.box(-k*2.364,top+.437,-2.683,6.51,.853,9.502,0x844937,M.BRICK);
       b.at(0,0,d/2,0,()=>{
         // Corner strips, a stepped patch of aged render, and square ventilation holes.
         for(const side of [-1,1])b.box(side*(w*.5-.28),top*.5,.057,.58,top+.063,.232,trim,M.CERAMIC);
         b.box(-k*4.02,top-1.407,.048,5.361,2.824,.121,0xbdb8a9,M.WALL);
         for(let i=0;i<5;i++)b.box(-k*(5.747+i*.15),top-2.97-i*.461,.046,1.715-.308*i,.547,.128,0xb8b3a7,M.WALL);
         for(let j=0;j<6;j++){
           const u=top-1.698-j*(k>0?storey:3.339);
           b.box(0,u,.051,13.31,.534,.096,limestone,M.CERAMIC);
           opening(b,-k*.331,u-.671,.146,2.111,1.782,2);
           b.box(-k*.331,u-.692,.087,2.463,2.388,.109,0x774438,M.BRICK);
         }
         b.detail(()=>{
           for(let j=0;j<4;j++)for(let m=0;m<4;m++)for(let n=0;n<4;n++){
             const x=k*(3.16+m*.698),y=top-5.24-j*3.57-n*.704;
             b.face(x,y,.165,.392,.449,0x55332d,M.BRICK);
             b.face(x,y+.048,.181,.356,.34,0x271e1c,M.FLAT);
             b.face(x,y-.197,.186,.371,.047,0xc8825e,M.WALL);
           }
         },1);
         if(k>0)for(let i=0;i<3;i++){
           const y=top-6.129-i*1.747;
           label(b,a,'立功楼'[i],-3.661,y-.037,.194,1.021,1.109,{color:0x543323,pixels:102});
           label(b,a,'立功楼'[i],-3.698,y,.238,1.021,1.109,{color:0xffd784,pixels:102,bright:true});
         }
       });
       for(const q of [-1,1])b.at(q*w/2,0,0,q*PI/2,()=>{
         for(let i=0;i<6;i++){
           const y=top-2.276-i*(k>0?storey:3.339);
           b.box(0,y+.591,.057,d,.443,.149,limestone,M.CERAMIC);
           for(let j=0;j<6;j++){
             const x=(j-2.5)*(d-1.167)/6;
             opening(b,x,y,.173,1.821,1.91);
             b.box(x+1.23,y-.18,.114,.304,3.34,.312,0x844637,M.BRICK);
             if((i*2+j)%4===1&&i<5)b.detail(()=>unit(b,x+.58,y-1.32,.39));
           }
         }
       });
     });
   }
   // Central stair tower with exposed pilasters and recessed dark-metal windows.
   solid(b,s,0,H/2,4.156,12.32,H,12.647,0x834338,M.BRICK);
   b.box(0,H+.086,4.156,12.4,.202,12.743,0x998780,M.GRANITE);
   for(let i=-2;i<=2;i++){
     for(let j=0;j<6;j++){
       if(j===0&&abs(i)<2)continue;
       opening(b,i*2.297,2.222+j*storey,10.492,1.438,2.172);
     }
     b.box(i*2.297+.893,H*.5,10.639,.265,H+.04,.41,0x804234,M.BRICK);
   }
   for(let k of [-1,1]){
     b.at(k*6.16,0,8.393,k*PI/2,()=>{
       for(let j=0;j<6;j++){
         opening(b,0,2.19+storey*j,.054,2.111,1.88);
         if(j>0)unit(b,-.556,1.001+storey*j,.336);
       }
     });
     solid(b,s,k*3.491,2.761,12.426,.432,4.39,.455,0xa39686,M.GRANITE,'pillar');
   }
   b.box(0,2.692,10.748,6.786,4.207,.614,0x684138,M.BRICK);
   b.face(0,2.882,11.072,5.694,3.449,0x293d49,M.WINDOW,6,2);
   for(const side of [-1,1]){
     b.box(side*.162,2.243,11.178,.052,.833,.093,0xc7b385,M.METAL);
     b.box(side*1.898,2.885,11.138,.054,3.47,.062,trim,M.METAL);
   }
   b.box(0,4.737,11.669,8.286,.414,3.738,trim,M.WALL);
   b.box(0,4.93,11.673,8.322,.094,3.762,0x6b5349,M.METAL);
   b.box(0,.501,12.174,8.63,1.15,3.575,0xb3a48e,M.GRANITE);
   deck(b,s,0,12.17,8.677,3.582,1.08);
   stair(b,s,0,13.94,8.56,1.24,.39,3,0xb7ae9e,false,.69);
   plot(b,s,0,13.35,12,6.247,'entry');
 });
 s.light(738,4.311,889.766,1,0xffdfb3,8.33);
}


// Folded LED heads, blue-painted feet and two individually tilted solar panels.
function solarLamp(b,s,x,z,yaw){
 const y=ground(x,z)+.078,alloy=0xd4d6d2;
 b.at(x,y,z,yaw,()=>{
   b.box(0,.034,0,.514,.228,.512,0x928574,M.GRANITE);
   b.post(0,.098,0,.121,7.16,alloy,M.METAL,11,.078);
   b.post(0,.088,0,.131,1.515,0x27609e,M.METAL,12,.121);
   for(const k of [-1,1]){
     b.rod([0,5.3,0],[k*.424,5.923,0],.041,.046,alloy,M.METAL,6);
     b.rod([k*.424,5.923,0],[k*1.638,6.428,0],.042,.047,alloy,M.METAL,6);
     b.box(k*1.64,6.413,0,.766,.124,.306,metal,M.METAL);
     b.box(k*1.646,6.356,0,.608,.052,.277,0xffefd4,M.LAMP);
     b.rod([0,6.486,0],[k*.556,7.162,0],.04,.046,alloy,M.METAL,6);
     const pt=(u,v,h=0)=>[k*(.034+u),7.213+.277*v+h,v];
     b.quad(pt(0,-.53),pt(.948,-.53),pt(.948,.53),pt(0,.53),0x2e465f,M.METAL);
     for(let j=0;j<=5;j++){
       const w=j===0||j===5?.026:.006;
       b.beam(pt(j*.19,-.54,.012),pt(j*.19,.54,.012),w,w,alloy,M.METAL);
       b.beam(pt(0,j*.212-.53,.012),pt(.95,j*.212-.53,.012),w,w,alloy,M.METAL);
     }
   }
   s.circle(x,z,.156,7.48+y,y-.17);
   s.light(x,y+6.229,z,1.11,0xffe5b6,11.2);
 });
}
function median(b,s,c){
 const white=0xebeae1;
 for(let i=0;i<11;i++){
   const u=c.at(91+i*1.83),v=c.at(91+(i+1)*1.83);
   const a=ground(u.x,u.z)+.087,d=ground(v.x,v.z)+.087;
   s.wall([u.x,u.z],[v.x,v.z],.136,Math.max(a,d)+.78,Math.min(a,d)-.13);
   for(const t of [.17,.619,.715])b.beam([u.x,a+t,u.z],[v.x,d+t,v.z],.081,.069,white,M.METAL);
   for(let j=0;j<9;j++){
     const t=j/9;
     b.post(lerp(u.x,v.x,t),lerp(a,d,t)+(j?.175:.021),lerp(u.z,v.z,t),j?.016:.041,j?.451:.764,white,M.METAL,6);
   }
   b.box(u.x,a+.037,u.z,.256,.088,.266,metal,M.METAL);
 }
 for(const t of [90.87,111.26]){
   const p=c.at(t);
   b.at(p.x,ground(p.x,p.z)+.047,p.z,p.yaw,()=>{
     b.post(0,0,0,.297,.787,0xe49218,M.WALL,12,.266);
     for(let j=0;j<3;j++)for(let i=0;i<12;i++){
       const f=(a,h)=>[(.305-.039*h)*sin(a*PI/6),h,(.305-.039*h)*cos(a*PI/6)];
       const y=.154+j*.169;
       b.quad(f(i,y),f(i+1,y),f(i+1,y+.17),f(i,y+.17),(j+i)%2?0xd62e1e:white,M.WALL);
     }
     s.circle(p.x,p.z,.337,b.frame.y+.826,b.frame.y-.048,'bollard');
   });
 }
 const p=c.at(87.24);
 b.at(p.x,ground(p.x,p.z)+.106,p.z,p.yaw,()=>{
   for(let i=-5;i<=5;i++)b.floor(i*.739,0,0,.409,3.755,0xf8f0df,M.LINE);
   for(let k of [-1,1])b.floor(k*2.063,.01,k*2.509,3.75,.168,0xeee8d6,M.LINE);
 });
}
function gardenBoulder(b,s,a,x,z){
 const y=ground(x,z),rot=2.07;
 b.at(x,y,z,rot,()=>{
   const contour=[[-1.836,-.267],[-1.79,1.108],[-1.4,1.416],[-.504,1.86],[.021,1.933],[1.272,1.664],[1.74,1.226],[1.87,.117],[1.84,-.267]];
   const front=contour.map(([u,h])=>[u*.92,h*.999,.46-h*.058]);
   const side=contour.map(([u,h])=>[u*1.07,h*1.072,.073-h*.044]);
   const back=contour.map(([u,h])=>[u*.973,h*.89,-.632]);
   for(let i=0;i<contour.length;i++){
     const j=(i+1)%contour.length;
     b.tri(front[j],front[i],[.16,.831,.412],0xbcb094,M.WALL,[...contour[j],...contour[i],.16,.831]);
     b.tri(back[i],back[j],[.11,.78,-.732],0x9d947e,M.GRANITE,[...contour[i],...contour[j],.11,.78]);
     b.quad(front[i],front[j],side[j],side[i],0xaea387,M.STONE);
     b.quad(side[i],side[j],back[j],back[i],0x978b74,M.STONE);
   }
   for(let i=-1;i<=1;i++){
     const name='梅花园'[i+1];
     label(b,a,name,.885*i-.012,.834,.443,.733,.726,{color:0x683321,pixels:96});
     label(b,a,name,.885*i,.862,.463,.733,.726,{color:0xb2251e,pixels:96});
   }
   s.obstacle(x,z,3.861,1.316,rot,y+1.993,y-.235,'stone');
   s.shadow(x,z,4.8,2.79,.85,rot,1,true);
   anchor(b,s,'story',0,1.032,.625,'读梅花园题字',{range:3.11,omni:true,title:'梅花园',text:'沿着绿道走向月湖，山坡上的白色天线就在梅树后面。站到坡顶，能看见从立功楼前经过的校车。'});
 });
}


export function plumCrossing(b,s,a){
 const c=lideDrive.c,R=rng(76043);
 plot(b,s,742,917,66,51,'orchard');
 plot(b,s,765,901,22,22,'orchard');
 // Keep the view across the orchard to the white reflector open.
 for(let i=0;i<11;i++)plot(b,s,710+3.71*i,940,7,10,'orchard');
 median(b,s,c);
 gardenBoulder(b,s,a,750,926.63);
 for(const [t,d] of [[50,6.76],[68,-6.81],[80,6.78],[97.7,-6.94],[103,6.77],[124,-7.08]]){
    const p=c.at(t,d);solarLamp(b,s,p.x,p.z,p.yaw);
 }
 for(const [x,z] of [[716,896.98],[722,898.6],[729,896.7],[747.56,895.62],[758.72,892.95],[764,888.16],[765.94,881.92]]){
   addTree(s,x,z,0,.68+R(.04,.17),x*.728,0xdfe3d5,1);
   for(let j=-2;j<=2;j++){
     const u=x+j*.734;
     s.bushes.push({x:u,z:z+.89,y:ground(u,z+.89)-.139,r:.731,h:.955,c:0x809759});
   }
 }
 // A service strip behind the curb, with cars parallel to the facade.
 for(let i=0;i<46;i++){
   const x=705+i;
   for(let k=0;k<4;k++){
     const z=901+k*1.55;
     const p=[[x,z],[x,z+1.55],[x+1,z+1.55],[x+1,z]];
     b.quad(...p.map(([u,v])=>[u,ground(u,v)+.074,v]),0x716d6d,M.ROAD,p.flatMap(([u,v])=>[u,-v]),[0,1,0]);
   }
 }
 // Park against the building, leaving a clear through lane on the south
 // and a marked pedestrian crossing aligned with the lobby steps.
 const level=ground(738,904);
 for(const [l,r] of [[730.66,736.24],[739.76,745.08],[745.08,750.4]]){
   const x=(l+r)/2;
   b.floor(x,level+.091,903.94,r-l,.083,0xede9d8,M.LINE);
   b.floor(l,level+.091,902.68,.075,2.52,0xede9d8,M.LINE);
 }
 b.floor(750.4,level+.091,902.68,.075,2.52,0xede9d8,M.LINE);
 for(let i=0;i<9;i++)b.floor(738,level+.092,901.38+i*.679,2.35,.284,0xeee9d7,M.LINE);
 for(const [x,c] of [[733.45,0xebe8e1],[742.42,0x383f48],[747.74,0xc7c9cb]]){
   sedan(b,s,x,902.68,PI/2,c,false,level+.076);
 }
 for(let i=0;i<20;i++){
   const x=709.6+i*1.933,z=925.64+1.569*sin(i*.296);
   if(byRoad(x,z,.12)||abs(x-742)<1.33)continue;
   for(let k=0;k<3;k++){
     const u=x+k*.613;
     s.bushes.push({x:u,z,y:ground(u,z)-.127,r:.725,h:.671,c:i>8&&i<14?0x835049:0xbcb95b});
   }
 }
 for(const [x,z] of [[711,935.4],[720.3,934.88],[734,934.73],[738.4,938.92],[745.32,929.84],[754.61,928.6],[763.9,923.8]]){
   if(byRoad(x,z,1.44)||lakeAt(x,z))continue;
   const h=ground(x,z);
   b.ball(x,h+.207,z,1.329,.762,.943,0x9c9175,M.STONE,10,6,.183);
   s.circle(x,z,1.028,h+.825,h-.219,'stone');
 }
}

