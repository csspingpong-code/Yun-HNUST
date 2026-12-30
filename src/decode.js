import {runJob} from './job.js';

// Self-contained so the offline build can run the same job in a Blob
// worker or on the page in browsers that disallow local workers.
async function decode(job,background){
 const canvas=(w,h)=>{
   if(background)return new OffscreenCanvas(w,h);
   const c=document.createElement('canvas');c.width=w;c.height=h;return c;
 };
 const read=async(src,width=0)=>{
   if(background){
     const raw=src.slice(src.indexOf(',')+1);
     let bytes;
     if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(raw);
     else{
       const str=atob(raw);
       bytes=new Uint8Array(str.length);
       for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);
     }
     const blob=new Blob([bytes],{type:'image/webp'});
     if(!width)return createImageBitmap(blob);
     return createImageBitmap(blob,{imageOrientation:'flipY',resizeWidth:width,resizeHeight:width/2,resizeQuality:'high'});
   }
   const image=new Image();image.src=src;await image.decode();
   if(width&&image.width!==width){
     const resized=canvas(width,width/2);
     resized.getContext('2d').drawImage(image,0,0,width,width/2);
     return resized;
   }
   return image;
 };
 const layers=async({size,sources})=>{
   const depth=sources.length,stride=4*size*size;
   const data=new Uint8Array(stride*depth);
   const c=canvas(size,size),ctx=c.getContext('2d',{willReadFrequently:true});
   ctx.translate(0,size);ctx.scale(1,-1);
   let next=0;
   async function copy(){
     while(next<depth){
       const i=next++,img=await read(sources[i]);
       ctx.drawImage(img,0,0,size,size);
       img.close?.();
       data.set(ctx.getImageData(0,0,size,size).data,i*stride);
     }
   }
   await Promise.all(Array.from({length:4},copy));
   c.width=c.height=1;
   return {width:size,height:size,depth,data};
 };
 const tiles={},sky=[];
 await Promise.all([
   ...job.tiles.map(async tile=>{tiles[tile.name]=await layers(tile)}),
   ...job.sky.map(async({index,src,width})=>{sky.push({index,image:await read(src,width)})})
 ]);
 return {tiles,sky,flip:!background};
}

function handle(run){
 return async e=>{
   try{
     const result=await run(e.data,true);
     const transfers=Object.values(result.tiles).map(o=>o.data.buffer);
     for(const item of result.sky)transfers.push(item.image);
     self.postMessage(result,transfers);
   }catch{self.postMessage(null)}
 };
}

export async function decodeMaps(job){
 if(typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'){
   const source='self.onmessage=('+handle.toString()+')('+decode.toString()+')';
   const images=await runJob(source,job);
   if(images)return images;
 }
 return decode(job,false);
}
