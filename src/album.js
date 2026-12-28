import {dayTime,WEATHERS} from './sky.js';
import {max,min} from './math.js';

// Originals and thumbnails use separate stores. Opening a large album only
// decodes the thumbnails. Unavailable storage never prevents a capture.
export class Album {
 constructor() {
   this.photos=[];this.volatile=new Map();this.db=null;
   this.ready=this.open().catch(()=>null);
 }
 async open() {
   const db=await new Promise((resolve,reject)=>{
    const q=indexedDB.open('moonlake.album.1',1);
    q.onupgradeneeded=()=>{
      for(const name of ['index','full'])q.result.createObjectStore(name,{keyPath:'id'});
    };
    q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject('blocked');
   });
   const list=await new Promise((resolve,reject)=>{
     const q=db.transaction('index').objectStore('index').getAll();
     q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);
   });
   this.db=db;db.onversionchange=()=>{db.close();this.db=null};
   this.photos.push(...list.filter(item=>typeof item.src==='string'&&item.src.startsWith('data:image/jpeg;')&&Number.isSafeInteger(item.id)));
   this.photos.sort((a,b)=>b.id-a.id);
 }
 change(perform){
   return new Promise((resolve,reject)=>{
    if(!this.db){reject();return}
    const t=this.db.transaction(['index','full'],'readwrite');
    t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);
    perform(t.objectStore('index'),t.objectStore('full'));
   });
 }
 async capture(g){
   const v=g.v,cv=v.renderer.domElement;
   const aspect=innerWidth/innerHeight;
   const w=min(v.quality===0?1920:2560,Math.round(1944*aspect)),h=Math.round(w/aspect);
   let src,data;
   try{
     v.resize(w,h,1,true);v.draw(0);
     const mini=document.createElement('canvas');
     mini.width=432;mini.height=Math.round(432/aspect);
     const c=mini.getContext('2d');
     c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
     c.drawImage(cv,0,0,mini.width,mini.height);
     data=cv.toDataURL('image/jpeg',.962);
     src=mini.toDataURL('image/jpeg',.891);
     if(!data.startsWith('data:image/jpeg;'))throw new Error('当前设备的画面尺寸过大');
   }finally{v.resize();v.draw(0)}
   const id=max(Date.now(),(this.photos[0]?.id||0)+1);
   const title=g.location, note=dayTime(g.climate)+' · '+WEATHERS[g.climate.weather]+'  /  '+w+' × '+h;
   const item={id,title,src,note};
   this.photos.unshift(item);
   this.volatile.set(id,data);
   await this.ready;
   try{
    await this.change((index,full)=>{index.put(item);full.put({id,data})});
    this.volatile.delete(id);return true;
   }catch{return false}
 }
 async read(id){
  if(this.volatile.has(id))return this.volatile.get(id);
  return new Promise((resolve,reject)=>{
    const q=this.db.transaction('full').objectStore('full').get(id);
    q.onsuccess=()=>typeof q.result?.data==='string'&&q.result.data.startsWith('data:image/jpeg;')?resolve(q.result.data):reject();
    q.onerror=()=>reject(q.error);
  });
 }
 async remove(id){
   if(!this.volatile.has(id))await this.change((index,full)=>{index.delete(id);full.delete(id)});
   this.volatile.delete(id);this.photos=this.photos.filter(p=>p.id!==id);
 }
}

