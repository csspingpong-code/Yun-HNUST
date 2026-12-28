import {PI,TAU,cos,sin,rng,abs} from './math.js';
import {M} from './geo.js';

// Small architectural motifs reconstructed from the campus photos. Keeping
// the painted panels in a shared atlas lets the 3D trim stay sharp up close.
export function schoolMark(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r);
 const disc=(radius,col)=>{c.beginPath();c.arc(0,0,radius,0,TAU);c.fillStyle=col;c.fill()};
 const blue='#0b80bd',ivory='#f8f8ee';
 disc(1,blue);disc(.963,ivory);disc(.711,blue);
 c.fillStyle=ivory;
 c.beginPath();c.moveTo(-.624,.286);c.lineTo(-.047,-.424);c.lineTo(.063,-.302);c.lineTo(-.46,.229);c.lineTo(.169,-.418);c.lineTo(.655,.238);c.lineTo(.136,-.054);c.lineTo(-.392,.32);c.closePath();c.fill();
 // Render type in a larger coordinate system for engines with a minimum font size.
 c.scale(.01,.01);
 const arc=(label,span,size,dir)=>{
   c.font='bold '+size+'px '+(dir===1?'Arial':'KaiTi,serif');
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=blue;
   [...label].forEach((ch,i)=>{
    const a=(i/(label.length-1)-.5)*span*dir;
    c.save();c.rotate(a);c.fillText(ch,0,-dir*83.9);c.restore();
   });
 };
 arc('Hunan University of Science and Technology',3.47,12.1,1);
 arc('湖南科技大学',1.67,16.82,-1);
 c.restore();
}
export const emblem=atlas=>atlas.add('school-symbol',288,288,(c,w)=>schoolMark(c,w/2,w/2,w*.491));
export function pavilionPanel(atlas,name){
 return atlas.add('painted-'+name,896,167,(c,w,h)=>{
  const shade=c.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#112944');shade.addColorStop(.71,'#2c668a');shade.addColorStop(1,'#204f67');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  const R=rng(9112);
  for(let k=0;k<85;k++){
    c.fillStyle='rgba(247,228,174,'+R(0,.083)+')';
    c.fillRect(R(0,w),R(0,h),R(12,139),R(.6,2.2));
  }
  for(const side of [-1,1]){
    c.save();c.translate(side===1?0:w,0);c.scale(side,1);
    c.fillStyle='#17635c';c.fillRect(0,0,93,h);
    c.fillStyle='#c0daa6';c.fillRect(10,0,5,h);c.fillRect(24,0,49,h);
    c.strokeStyle='#1b4861';c.lineWidth=7;c.beginPath();
    for(let i=-1;i<3;i++){
     c.moveTo(29,i*72+9);c.lineTo(62,i*72+9);c.lineTo(62,i*72+55);
     c.lineTo(40,i*72+55);c.lineTo(40,i*72+25);c.lineTo(51,i*72+25);
    }
    c.stroke();
    c.fillStyle='#ac3c2d';c.fillRect(87,0,17,h);
    for(let y=13;y<h;y+=24){c.fillStyle=y%3?'#ede8bf':'#91cec5';c.beginPath();c.arc(95.5,y,5.32,0,TAU);c.fill()}
    c.fillStyle='#f3eccc';c.fillRect(105,0,8,h);c.fillRect(87,5,w/3,3);c.fillRect(87,h-7,w/3,3);
    for(let j=0;j<3;j++){
      c.fillStyle=['#e6dcbf','#287675','#a2ad6b'][j];c.strokeStyle='#fff1d4';c.lineWidth=3.6;
      c.beginPath();c.moveTo(116,0);c.lineTo(248-28*j,0);
      c.bezierCurveTo(208-24*j,48,142-16*j,35,191-25*j,81);
      c.bezierCurveTo(140-15*j,122,211-16*j,127,248-28*j,h);
      c.lineTo(116,h);c.closePath();c.fill();c.stroke();
    }
    c.restore();
  }
  c.fillStyle='#ffdc75';c.textAlign='center';c.textBaseline='middle';
  c.font='normal 133px STXingkai,KaiTi,serif';
  c.shadowOffsetY=3;c.shadowOffsetX=2;c.shadowBlur=3;c.shadowColor='#22180b';
  [...name].forEach((ch,j)=>c.fillText(ch,w*.5+(j-(name.length-1)/2)*165,h*.552));
 });
}
// The continuous fret is built with bars rather than an opaque decal, so the
// sky can be seen through each opening from both sides of the pavilion.
export function fret(b,span,y,z,n=9,color=0x813424){
 const w=(span*2-.19)/n;
 for(let i=0;i<n;i++){
   const x=-span+.095+i*w;
   const line=(a,d,c,e,r=.039)=>{
    b.box(x+w*(a+c)*.5,y+(d+e)*.5,z,w*abs(a-c)+r,abs(d-e)+r,.068,color,M.WOOD);
   };
   line(0,.11,.51,.11);line(.51,.11,.51,-.146);
   line(.51,-.146,1,-.146);line(1,-.146,1,.11);
   line(.23,.11,.23,-.023);line(.23,-.023,.76,-.023);
   line(.76,-.023,.76,.245);
 }
}

