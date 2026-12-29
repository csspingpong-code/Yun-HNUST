import * as T from 'three';
import {PI,TAU,cos,sin,sqrt,rng,tint,hex,pack,lerp,floor,max,min,clamp} from './math.js';

export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function makeTexture(c,repeat=false){
 const t=new T.CanvasTexture(c);
 t.anisotropy=4;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
 return t;
}
export async function imageAsset(name){
 const im=new Image(); im.src=window.GAME_ASSETS[name];
 await im.decode();return im;
}
async function tileArray(array,prefix,N,size){
 // Pixel buffers are released after upload. The dimensions still identify
 // the live GPU allocation when switching between presets.
 if(array.image.width===size&&array.image.depth===N)return;
 const layer=size*size*4, bytes=new Uint8Array(layer*N);
 const c=canvas(size), ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.translate(0,size);ctx.scale(1,-1);
 // Keep a small decode queue in flight. Each completion copies its own
 // numbered layer synchronously before the next one reuses the canvas.
 let next=0;
 async function worker(){
   while(next<N){
    const i=next++,img=await imageAsset(prefix+(i+1));
    ctx.drawImage(img,0,0,size,size);
    bytes.set(ctx.getImageData(0,0,size,size).data,i*layer);
   }
 }
 await Promise.all(Array.from({length:5},worker));
 c.width=c.height=1;
 if(array.version)array.dispose();
 array.image={data:bytes,width:size,height:size,depth:N};
 array.minFilter=T.LinearMipmapLinearFilter;array.magFilter=T.LinearFilter;
 array.generateMipmaps=true;array.wrapS=array.wrapT=T.RepeatWrapping;
 array.anisotropy=4;array.needsUpdate=true;
 return array;
}
export function textureSet(){
 return {atlas:new Atlas(),leaves:foliage(),normals:new T.DataArrayTexture(),
   albedo:new T.DataArrayTexture(),panoramas:Array.from({length:5},()=>new T.Texture())};
}
async function panorama(t,i,limit){
 const width=min(limit,i<2?4096:3072);
 if(t.image?.width===width)return;
 const name='sky'+i;
 let image,flip=true;
 if(typeof createImageBitmap==='function'){
   try{
     const src=window.GAME_ASSETS[name],raw=src.slice(src.indexOf(',')+1);
     const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
     image=await createImageBitmap(new Blob([bytes],{type:'image/webp'}),{
       imageOrientation:'flipY',resizeWidth:width,resizeHeight:width/2,resizeQuality:'high'
     });
     flip=false;
   }catch{} // Older browsers may not support resizing a WebP bitmap.
 }
 if(!image){
   image=await imageAsset(name);
   if(image.width>width){
    const smaller=canvas(width,width/2);
    smaller.getContext('2d').drawImage(image,0,0,width,width/2);
    image=smaller;
   }
 }
 if(t.image){t.dispose();t.image.close?.()}
 t.image=image;t.flipY=flip;
 // Sky and steel reflections always sample LOD 0.
 t.generateMipmaps=false;t.minFilter=T.LinearFilter;
 t.wrapS=T.RepeatWrapping;t.needsUpdate=true;
}
// Retain the uniform objects during quality changes. Only one set of
// decodes can run at a time, even if the player clicks several presets.
export function loadTextures(assets,quality){
 assets.requested=Math.min(2,quality);
 if(!assets.loading)assets.loading=(async()=>{
   while(assets.loaded!==assets.requested){
    const q=assets.requested;
    await Promise.all([
      ...assets.panoramas.map((t,i)=>panorama(t,i,[1536,2048,4096][q])),
      tileArray(assets.normals,'n',15,q===0?256:512),
      tileArray(assets.albedo,'a',15,q===0?512:1024)
    ]);
    assets.loaded=q;
   }
 })().finally(()=>assets.loading=null);
 return assets.loading;
}

export class Atlas {
 constructor(){
   this.canvas=canvas(4096);this.ctx=this.canvas.getContext('2d');this.map=new Map();
   this.x=6;this.y=6;this.heights=new Uint16Array(1024).fill(6);this.top=6;this.tex=makeTexture(this.canvas);
 }
 add(key,w,h,fn){
  if(this.map.has(key))return this.map.get(key);
  // Four-pixel skyline avoids reserving a complete row for a tall sign.
  const width=Math.ceil((w+10)/4);
  let begin=0,y=Infinity;
  for(let u=1;u+width<=1024;u++){
   let top=6;
   for(let v=u;v<u+width;v++){
     top=max(top,this.heights[v]);
     if(top>=y){u=v;break}
   }
   if(top<y){begin=u;y=top}
  }
  this.x=begin*4+2;this.y=y;
  if(y+h+6>4096||!begin)throw new Error('告示牌纹理图集空间不足: '+key);
  this.heights.fill(y+h+10,begin,begin+width);this.top=max(this.top,y+h);
  const c=this.ctx;
  c.save();c.translate(this.x,this.y);c.beginPath();c.rect(0,0,w,h);c.clip();
  fn(c,w,h);c.restore();
  const uv=[(this.x+.5)/4096,1-(this.y+h-.5)/4096,(w-1)/4096,(h-1)/4096];
  this.map.set(key,uv);
  this.tex.needsUpdate=true;return uv;
 }
 text(name,opts={}){
   const {fg='#fff',bg='',font='KaiTi,STKaiti,serif',bold=700,h=80,w=min(1024,Math.ceil(name.length*h*1.03)),pad=.06}=opts;
   return this.add([name,fg,bg,font,bold,h,w,pad].join('/'),w,h,(g,w,h)=>{
    if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=bold+' '+(h*(1-2*pad))+'px '+font;
    g.fillText(name,w/2,h*.535,w*(1-pad));
   });
 }
 vertical(name,fg='#fff',bg=''){
  return this.add(name+'|'+fg+bg,72,72*name.length,(c,w,h)=>{
   if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
   c.fillStyle=fg;c.textBaseline='middle';c.textAlign='center';c.font='bold 62px KaiTi,serif';
   [...name].forEach((s,i)=>c.fillText(s,36,i*72+38));
  });
 }
}
// Densely branched alpha-cutout foliage. Each tuft is shared by the high and
// medium LOD crown, so branch tips survive distance changes and cast fine shadows.
function foliage() {
 const dim=2048,s=512, sheet=canvas(dim),ctx=sheet.getContext('2d'),R=rng(77324);
 ctx.lineCap='round';ctx.lineJoin='round';
 function leaf(x,y,len,w,a,color,vein=true){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);
   ctx.fillStyle=hex(color);
   const curv=R(-.24,.24)*len;
   ctx.beginPath();ctx.moveTo(0,0);
   ctx.bezierCurveTo(-w*.5,-len*.12,-w*.9,-len*.63,curv,-len);
   ctx.bezierCurveTo(w*.65,-len*.78,w*.77,-len*.25,0,0);ctx.fill();
   if(vein){
    ctx.fillStyle=hex(tint(color,1.11));
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(w*.13,-len*.55,curv,-len);
    ctx.bezierCurveTo(w*.65,-len*.78,w*.77,-len*.25,0,0);ctx.fill();
    ctx.lineWidth=.9;ctx.strokeStyle='rgba(236,241,191,.34)';
    ctx.beginPath();ctx.moveTo(0,1);ctx.quadraticCurveTo(w*.13,-len*.55,curv*.82,-len*.86);ctx.stroke();
   }
   ctx.restore();
 }
 for(let kind=0;kind<16;kind++){
   ctx.save();ctx.translate((kind%4)*s,floor(kind/4)*s);
   ctx.beginPath();ctx.rect(5,5,s-10,s-10);ctx.clip();
   const cherry=kind===2||kind===6, willow=kind===3||kind===7, grass=kind>=12, shrub=kind>=8&&kind<12;
   function twig(x,y,a,len,width,depth,bright){
    const k=willow?.52:.76;
    const x1=x+sin(a)*len,y1=y-cos(a)*len;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);
    ctx.lineWidth=width;ctx.strokeStyle=depth<=1?'#696239':'#574430';ctx.stroke();
    if(depth>0){
      const n=depth===1?5:3;
      for(let i=0;i<n;i++){
       const t=(i+R(.5,1))/n*.79+.21;
       const turn=(i===n-1?R(-.23,.23):R(.44,1.18)*(i%2?-1:1));
       const phi=willow?clamp(a*.63+turn,-1.18,1.18):a+turn;
       twig(lerp(x,x1,t),lerp(y,y1,t),phi,len*R(k-.16,k+.16),width*.58,depth-1,bright*R(.86,1.16));
      }
    }else{
     const n=willow?8:cherry?9:shrub?7:6;
     for(let i=0;i<n;i++){
       const t=(i+R(.12,1))/n,alpha=a+R(.35,1.35)*(i%2?-1:1);
       const xc=lerp(x,x1,t),yc=lerp(y,y1,t);
       const size=R(.65,1.25)*(willow?53:shrub?44:cherry?24:kind%4===0?34:30);
       const b=R(.73,1.26)*bright;
       const col=tint(R.pick([0x859c45,0x708c39,0x93a949,0xb1b957,0x6c893c]),b);
       if(cherry&&R.chance(.78)){
        const p=R.pick([0xffbfcf,0xffdee7,0xfff3ef,0xffadc3]);
        const l=size*.55;
        for(let j=0;j<5;j++)leaf(xc,yc,l,l*.82,j*TAU/5+alpha,tint(p,b*.45+.62),false);
        ctx.fillStyle='#fabe7b';ctx.beginPath();ctx.arc(xc,yc,size*.13,0,TAU);ctx.fill();
       }else leaf(xc,yc,size,willow?size*.16:kind%4===0?size*.56:size*.44,willow?alpha*.66:alpha,col);
     }
    }
   }
   if(grass){
     for(let j=0;j<(kind===15?140:85);j++){
      let x=R(20,490),y=R(492,508),h=R(100,430),lean=R(-106,106);
      const color=R.pick([0x607c2e,0x90a546,0x748a30,0xa4af4b,0xb3b953]);
      const grad=ctx.createLinearGradient(x,y,x,y-h);
      grad.addColorStop(0,hex(tint(color,.42)));grad.addColorStop(.68,hex(color));grad.addColorStop(1,hex(tint(color,1.2)));
      ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(x-R(2,9),y);ctx.quadraticCurveTo(x-R(0,11),y-h*.74,x+lean,y-h);
      ctx.quadraticCurveTo(x+R(1,8),y-h*.7,x+R(4,10),y);ctx.fill();
      if(kind===14&&j%7===0){
       for(let k=0;k<6;k++)leaf(x+lean,y-h,16,10,k*TAU/6,j%2?0xffe995:0xfff9db,false);
      }
     }
   }else{
    if(willow){
     for(let i=0;i<6;i++)twig(65+i*77,488,R(-.22,.22),190,3,2,R(.75,1.1));
    }else{
     twig(256,500,R(-.10,.10),166,8,3,.96);
     for(let i=0;i<(shrub?7:4);i++)twig(252+R(-50,50),R(316,437),R(.43,1.19)*(i%2?-1:1),R(104,137),5,2,R(.8,1.15));
    }
   }
   ctx.restore();
 }
 const tex=makeTexture(sheet);tex.anisotropy=2;return tex;
}
export function leafUV(n,flip=false) {
 const x=n%4*.25+.002,y=.752-floor(n/4)*.25, a=.246;
 const x0=flip?x+a:x,x1=flip?x:x+a;
 return [x0,y,x1,y,x1,y+a,x0,y+a];
}

