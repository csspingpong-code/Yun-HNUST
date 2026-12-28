import {M} from './geo.js';
import {PI,TAU,tint,sin,cos} from './math.js';

const rubber=0x242b2e,chrome=0xb3babe;
export function sedan(b,s,x,z,yaw,col=0xdee0dd,hatch=false,base=.094){
 b.at(x,base,z,yaw,()=>{
  // Chassis and body sections run from the number plate at the back toward +Z.
  const sections=[[-2.236,.375,.748,.834],[-2.124,.214,.874,.971],[-1.611,.197,.9,1.015],[-.245,.195,.912,.972],[1.334,.202,.909,.94],[2.112,.209,.837,.763],[2.217,.358,.735,.672]];
  const profile=([z,y,w,h])=>[[-w*.918,y,z],[-w,y+.191,z],[-w,h-.163,z],[-w*.935,h-.047,z],[-w*.754,h,z],[w*.754,h,z],[w*.935,h-.047,z],[w,h-.163,z],[w,y+.191,z],[w*.918,y,z]];
  const cap=([z,w,y,h,r])=>[[-w,y,z],[-r-.054,h-.057,z],[-r,h,z],[0,h+.041,z],[r,h,z],[r+.054,h-.057,z],[w,y,z]];
  function loft(rows,colors,mat=M.METAL){
   for(let j=1;j<rows.length;j++)for(let i=1;i<rows[j].length;i++){
    const c=colors(i,j);
    b.quad(rows[j-1][i-1],rows[j-1][i],rows[j][i],rows[j][i-1],c,c===rubber?M.GLASS:mat);
   }
  }
  loft(sections.map(profile),(i,j)=>i===5?tint(col,1.055):i===1||i===9?tint(col,.757):col);
  for(const k of [0,sections.length-1]){
   const points=profile(sections[k]);for(let i=1;i<=4;i++){
    const row=[points[i-1],points[i],points[9-i],points[10-i]];
    if(k)row.reverse();
    b.quad(...row,col,M.METAL);
   }
  }
  const rear=hatch?-1.707:-1.015,top=hatch?1.548:1.381;
  const rows=[[-1.936,.751,.887,1.011,.648],[rear,.797,.963,top,.63],[.276,.819,.926,top,.64],[1.211,.793,.91,.98,.696]];
  const shell=rows.map(cap);
  loft(shell,(i,j)=>(j===2?(i===1||i===6):true)?rubber:col);
  for(const k of [-1,1]){
   const side=k===1?6:0;
   const rail=shell.map(row=>row[side]);
   const upright=(h,d,w,c=col)=>b.beam(h,d,w,.052,c,M.METAL);
   upright(rail[0],shell[1][k===1?5:1],.105);
   upright(rail[3],shell[2][k===1?5:1],.076);
   upright([k*.816,.929,-.338],[k*.696,top-.027,-.338],.109,0x1f272a);
   for(let i=1;i<4;i++)upright(rail[i-1],rail[i],.049,chrome);
   b.ball(k*.934,.988,.583,.153,.069,.102,col,M.METAL,9,5);
   for(let q of [-1,1]){
    const p=q>0;
    b.box(k*.636,.667,q*2.129,.421,.149,.109,p?0xf5f4dc:0xb0221b,M.METAL);
    b.box(k*.649,.674,q*2.188,.269,.05,.009,p?0xd6e9f0:0xd83827,M.METAL);
    b.box(k*.912,.813,q*.595-.532,.022,.047,.174,chrome,M.METAL);
   }
   b.box(0,.437,k*2.229,.487,.127,.019,0x135284,M.WALL);
   b.box(0,.249,k*2.134,1.201,.118,.038,0x2b3031,M.METAL);
   b.box(0,.625,k*2.224,.793,.038,.026,chrome,M.METAL);
   b.at(k*.847,0,0,k*PI/2,()=>{
    for(let q of [-1,1])b.at(-q*k*1.392,.329,0,0,()=>{
     b.rod([0,0,-.133],[0,0,.102],.332,.332,rubber,M.TARTAN,20);
     b.rod([0,0,.102],[0,0,.106],.224,.224,0x595f64,M.METAL,16);
     b.ring(0,0,.112,.219,.017,chrome,M.METAL,18,4,true);
     b.detail(()=>{
      for(let j=0;j<6;j++){
       const a=j*TAU/6;
       b.rod([0,0,.121],[sin(a)*.203,cos(a)*.203,.115],.037,.021,chrome,M.METAL,5,false);
      }
     },2);
    });
   });
  }
  const [u,y,v]=b.local(0,0,0),turn=b.frame.yaw;
  s.obstacle(u,v,1.913,4.427,turn,y+top+.041,y-.1,'car');
  s.reserve(u,v,2.065,4.583,turn,'car');s.shadow(u,v,2.1,4.923,.83,turn,.767);
 });
}

