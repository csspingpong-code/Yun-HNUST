import {canvas} from './texture.js';
import {roads,lakes,outline} from './plan.js';
import {moonEnds,guanWalk,lakeWalk,mingWest,lotusWalk} from './waterside.js';
import {rectPoly,oriented,TAU,PI,sin,cos,clamp,floor,min,max,sq,hypot,abs,rng,lerp} from './math.js';
import {destinations} from './places.js';
import {stations,busLine} from './street.js';
import {tracks,oval} from './sports.js';
import {pool,pitch,gym,jinxi} from './levels.js';

const left=-50,top=233,w=1300,h=1460,middleX=597,middleZ=961;
const line=(c,p)=>{c.beginPath();for(const [x,z] of p)c.lineTo(x,z)};
const fill=(c,p,col)=>{line(c,p);c.closePath();c.fillStyle=col;c.fill()};
const road=(c,p,col,d,closed=false)=>{line(c,p);if(closed)c.closePath();c.lineWidth=d;c.strokeStyle=col;c.stroke()};
function circle(c,x,z,r,col){
 c.beginPath();c.arc(x,z,r,0,TAU);c.fillStyle=col;c.fill();
}
const northLabel=[['北校区',443,458],['月 湖',841,970],['南校区',875,1381],['明湖',514,609]];
const minorLabels=[
 ['一区',1024,1512],['二区',743,1448],['三区',1027,1301],['四区',1029,931],['五区',288,851],
 ['六区',219,589],['七区',281,389],['八区',789,568],
 ['第一体育馆',gym.x,gym.z],['生物园',560,398],['荷花池',485,516],['桂花园',444,589],
 ['锦熙楼',(jinxi.west+jinxi.east)/2,550],['化学楼',492,557],['八珍楼',668,477.4],
 ['立德路',770,895],['燕子塘',1068,955],['月湖路',659,918],['明湖',523,637],['樱花路',315,768]
];
function renderBase(s) {
 const image=canvas(w*2,h*2),c=image.getContext('2d');
 c.scale(2,2);c.translate(-left,-top);
 c.lineCap='round';c.lineJoin='round';
 c.fillStyle='#e5edf4';c.fillRect(left,top,w,h);
 for(let i=0;i<15;i++){
  road(c,[[i*100,top],[i*100,top+h]],'#cddae6',.66);
  road(c,[[left,i*100+300],[left+w,i*100+300]],'#cddae6',.66);
 }
 for(const p of [[[53,309],[696,240],[1125,215]],[[688,236],[741,433],[945,794],[1176,823]],[[82,1702],[627,1645],[1166,1566]],[[548,902],[587,1362],[597,1637]],[[1176,270],[1191,680],[1191,990],[1150,1630]]])road(c,p,'#f6faff',18.1);
 fill(c,outline,'#c4d9cf');road(c,outline,'#97b5ad',2.5,true);
 c.save();line(c,outline);c.clip();
 const R=rng(637);
 for(let i=0;i<682;i++)circle(c,R(40,1171),R(324,1605),R(5,32),'rgba(83,143,126,.047)');
 for(const o of s.occupied){
   if(o.kind==='paving'||o.kind==='entry'||o.kind==='lawn'||o.kind==='sports')fill(c,o.edge||rectPoly(o),o.kind==='sports'?'#77a5b4':o.kind==='lawn'?'#b8d4bd':'#ecf1ed');
 }
 road(c,[[725,978],[725,948]],'#edf2ed',4.3);
 circle(c,725,948,4.5,'#8aa2ad');
 for(const t of tracks) {
  const poly=r=>oval(r,t.straight).map(([x,z])=>[t.x+x,t.z+z]);
  fill(c,poly(t.r+8.4),'#c68d7e');road(c,poly(t.r+4.1),'#edc2b6',1,true);
  fill(c,poly(t.r),'#86b4a4');
  const {width,half}=pitch(t);
  c.lineWidth=.91;c.strokeStyle='#f2faf7';c.strokeRect(t.x-width/2,t.z-half,width,half*2);
 }
 const px=pool.waterX-pool.width/2,pz=pool.waterZ-pool.length/2;
 c.fillStyle='#56b5ce';c.fillRect(px,pz,pool.width,pool.length);
 for(let i=1;i<8;i++)road(c,[[px+2*i,pz],[px+2*i,pz+pool.length]],'#c5eff7',.42);
 for(const r of roads)road(c,r.p,r.style==='road'?'#afbec6':'#f2f5f1',r.width+r.walk*2+1,r.closed);
 for(const r of roads)if(r.style==='road')road(c,r.p,'#fcfefe',r.width+r.walk*1.19,r.closed);
 for(const l of lakes){
   fill(c,l.edge,'#82b5d9');road(c,l.edge,'#629cc0',1.65,true);
   for(const p of l.isles)fill(c,p,'#a8c9b6');
 }
 for(const p of [guanWalk,lakeWalk,moonEnds,mingWest,lotusWalk,[[795,999],[793,981]]]){
   road(c,p,'#889d9f',p===moonEnds?13.8:5.1);road(c,p,'#fbfcf6',p===moonEnds?11.4:3.5);
 }
 for(const o of s.trees){
   if(o.type>=6)continue;
   circle(c,o.x+.5,o.z+.8,o.s*4,'rgba(75,119,105,.22)');
   circle(c,o.x,o.z,o.s*3.68,o.type===2?'#e6b6b9':o.type===4?'#8cb3a3':'#9fbfa9');
 }
 for(const o of s.buildings) {
  if(o.hw<1||o.hd<1)continue;
  const p=rectPoly(o);
  const red=o.x>576&&o.x<864&&o.z>660&&o.z<930;
  fill(c,p.map(([x,z])=>[x+1.57,z+2.1]),'#8c9ca6');
  fill(c,p,red?'#c48876':'#e6d3b6');
  road(c,p,red?'#9b6650':'#baa48b',1.07,true);
  road(c,[p[0],p[1]],'#faf6e3',.75);
 }
 for(const [x,z] of [[969,875],[361,743],[489,646],[485,518],[565,526]]){
  circle(c,x,z,5.87,'#cb8844');circle(c,x,z,2.1,'#efbf85');
 }
 fill(c,rectPoly(oriented(903,1420,46,26)),'#b39673');
 c.fillStyle='#996648';c.fillRect(885,1574,35,2.71);c.fillRect(1064,822,3,28);
 c.restore();return image;
}
function player(c,x,z,yaw,scale=1) {
 c.save();c.translate(x,z);c.rotate(-yaw);
 c.scale(scale,scale);
 let grad=c.createRadialGradient(0,0,5,0,0,49);
 grad.addColorStop(0,'rgba(35,91,153,.40)');grad.addColorStop(1,'rgba(35,91,153,0)');
 c.fillStyle=grad;c.beginPath();c.moveTo(0,0);c.arc(0,0,49,-PI*.68,-PI*.32);c.fill();
 c.lineJoin='round';c.shadowColor='#14365b5e';c.shadowBlur=6;c.shadowOffsetY=1;
 const p=[[0,-11],[7,8],[0,5.6],[-7,8]];
 fill(c,p,'#235184');road(c,p,'#fff',2.11,true);
 c.restore();
}
export class AtlasMap {
 constructor(s,game){
   this.image=renderBase(s);
   this.g=game;this.cx=middleX;this.cz=middleZ;this.zoom=1;
   this.filters='all';this.hover=null;this.selection=destinations[0];this.hovered=false;
   this.pins=[];this.last=0;this.dragging=null;
 }
 attach(el,onSelect) {
  this.el=el;this.onSelect=onSelect;this.cx=middleX;this.cz=middleZ;this.zoom=1;
  this.draw();
  el.onpointerdown=e=>{
   el.setPointerCapture(e.pointerId);this.dragging={x:e.clientX,y:e.clientY,cx:this.cx,cz:this.cz,travel:0};
  };
  el.onpointermove=e=>{
   if(this.dragging){
    const d=this.dragging,scale=this.pix;
    const x=e.clientX-d.x,z=e.clientY-d.y;
    d.travel=max(d.travel,hypot(x,z));this.cx=d.cx-x/scale;this.cz=d.cz-z/scale;this.bound();this.draw();
   }else{
    const q=this.hit(e);if(q!==this.hover){this.hover=q;el.style.cursor=q?'pointer':'grab';this.draw()}
   }
  };
  el.onpointerleave=()=>{this.hover=null;this.draw()};
  el.onpointerup=e=>{
   const d=this.dragging;this.dragging=null;if(!d||d.travel>6)return;
   const p=this.hit(e);
   if(p)this.onSelect(p);
   else{
    let r=el.getBoundingClientRect(),x=this.cx+(e.clientX-r.left-r.width/2)/this.pix,z=this.cz+(e.clientY-r.top-r.height/2)/this.pix;
    const near=destinations.map(q=>[q,sq(q.x-x)+sq(q.z-z)]).sort((a,b)=>a[1]-b[1])[0];
    if(near[1]<sq(min(65,20/this.pix)))this.onSelect(near[0]);
   }
  };
  el.onpointercancel=()=>this.dragging=null;
  el.onwheel=e=>{
    e.preventDefault();const r=el.getBoundingClientRect();
    this.magnify(Math.exp(-e.deltaY*.00184),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
  };
 }
 hit(e){
  const r=this.el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  return this.pins.find(q=>x>=q.x0&&x<=q.x1&&y>=q.y0&&y<=q.y1)?.loc;
 }
 magnify(k,x=0,y=0){
   const before=this.zoom;
   this.zoom=clamp(before*k,.86,6);
   this.cx+=x*(1-before/this.zoom)/this.pix;this.cz+=y*(1-before/this.zoom)/this.pix;
   this.bound();this.draw();
 }
 bound(){this.cx=clamp(this.cx,23,1170);this.cz=clamp(this.cz,263,1645)}
 focus(x,z){
   this.cx=x;this.cz=z;this.zoom=max(2.54,this.zoom);this.bound();this.draw();
 }
 path(c,coord,mini=false) {
   const list=this.g.route?.points;
   if(!this.g.target||list?.length<2)return;
   const p=list.map(([x,z])=>coord(x,z));
   road(c,p,'#fff9df',mini?4.86:6);
   road(c,p,'#ce7b3e',mini?2.15:3);
 }
 draw(){
   if(!this.el||!this.el.isConnected)return;
   const cv=this.el,width=cv.clientWidth,height=cv.clientHeight,dpr=min(window.devicePixelRatio,2.5);
   if(!width||!height)return;
   cv.width=Math.round(width*dpr);cv.height=Math.round(height*dpr);
   const c=cv.getContext('2d');
   c.scale(dpr,dpr);c.lineCap='round';c.lineJoin='round';c.fillStyle='#e5edf4';c.fillRect(0,0,width,height);
   const scale=this.pix=min((width-59)/1160,(height-43)/1355)*this.zoom;
   const screen=(x,z)=>[(x-this.cx)*scale+width/2,(z-this.cz)*scale+height/2];
   c.drawImage(this.image,...screen(left,top),w*scale,h*scale);
   this.path(c,screen);
   const p=this.g.p;
   if(this.g.started)player(c,...screen(p.x,p.z),p.yaw,1.11);
   this.pins=[];
   const selected=this.selection;
   c.textAlign='left';c.textBaseline='middle';
   const occupied=[],prio=selected.teleport?[selected,...destinations.filter(t=>t!==selected)]:destinations;
   const points=prio.map(t=>screen(t.x,t.z));
   const drawMarker=[];
   for(const loc of prio){
    if(!loc)continue;
    let [x,z]=screen(loc.x,loc.z);
    if(x<-10||z<-10||x>width+10||z>height+10)continue;
    const hit=this.g.profile.stamps[loc.id],accent=selected===loc,hot=this.hover===loc;
    let size=accent||hot?9.45:loc.stamp?6.7:4.2;
    const col=accent?'#c56238':hit?'#396f9e':'#516981';
    const txt=loc.name;
    const fs=accent?14:this.zoom<1.26?11:12.5;
    const font=(accent||loc.stamp?'600 ':'400 ')+fs+'px "Microsoft YaHei UI",sans-serif';
    c.font=font;
    const tw=c.measureText(txt).width+14,th=accent?25:19;
    let rect=null;
    if(loc.stamp||accent||hot||this.zoom>1.19){
     const dir=loc.x>720?1:-1;
     const options=[[dir*(tw/2+size+4),0],[-dir*(tw/2+size+4),0],[0,-th/2-size-3],[0,th/2+size+3]];
     for(const [dx,dz] of options){
       const l=x+dx-tw/2,t=z+dz-th/2;
       if(l<2||l+tw>width-3||t<1||t+th>height-3)continue;
       if(points.some(([u,v])=>u>l-7&&u<l+tw+7&&v>t-7&&v<t+th+7))continue;
       if(!hot&&!accent&&occupied.some(r=>r.x0<l+tw+2&&r.x1>l-2&&r.y0<t+th+2&&r.y1>t-2))continue;
       rect={x0:l,x1:l+tw,y0:t,y1:t+th,loc};occupied.push(rect);this.pins.push(rect);break;
     }
    }
    this.pins.push({x0:x-size-6,x1:x+size+6,y0:z-size-6,y1:z+size+6,loc});
    drawMarker.unshift(()=>{
     if(accent)circle(c,x,z,16,'#ba522733');
     circle(c,x,z,size+2,'#fcfeff');circle(c,x,z,size,col);
     if(hit||accent)circle(c,x,z,2.19,'#fcfeff');
     if(!rect)return;
     c.font=font;const tx=rect.x0+tw/2,ty=rect.y0+th/2;
     c.beginPath();c.roundRect(rect.x0,rect.y0,tw,th,accent?5:3.8);
     c.fillStyle=accent?'#315980':hot?'#c3e0f8':'#fbfdffea';c.fill();
     c.fillStyle=accent?'#ffffff':'#29465e';c.textAlign='center';c.fillText(txt,tx,ty+.75);
    });
   }
   if(this.zoom>1.68) {
    c.font='11px "Microsoft YaHei UI"';c.textAlign='center';c.fillStyle='#3f566d';
    for(const [name,x,z] of minorLabels){
     let [u,v]=screen(x,z);
     if(occupied.some(r=>u>r.x0-32&&u<r.x1+32&&v>r.y0-10&&v<r.y1+10))continue;
     c.lineWidth=3;c.strokeStyle='#f8fcffdd';c.strokeText(name,u,v);c.fillText(name,u,v);
    }
    for(const q of stations){
     if(!q.available)continue;
     const [x,z]=screen(q.x,q.z);circle(c,x,z,6.23,'#3e7c91');
     c.fillStyle='white';c.fillText('B',x,z+.52);
    }
   }
   for(const draw of drawMarker)draw();
   // A journal-only destination is a route endpoint, never a clickable pin.
   if(!selected.teleport){
    c.save();c.translate(...screen(selected.x,selected.z));c.rotate(Math.PI/4);
    c.fillStyle='#fff';c.fillRect(-6,-6,12,12);c.fillStyle='#c56238';c.fillRect(-4,-4,8,8);c.restore();
   }
   if(this.g.started)player(c,...screen(p.x,p.z),p.yaw,1.01);
   c.save();c.translate(35,36);c.fillStyle='#284d74';c.textAlign='center';c.font='bold 13px Georgia';c.fillText('N',0,-12);
   fill(c,[[0,-2],[-6,20],[0,15]],'#284d74');fill(c,[[0,-2],[6,20],[0,15]],'#7797ac');c.restore();
   c.strokeStyle='#324f6b';c.lineWidth=1.4;c.beginPath();c.moveTo(26,height-26);c.lineTo(26,height-21);
   const l=this.zoom>3?20:this.zoom>1.68?50:100;
   c.lineTo(26+l*scale,height-21);c.lineTo(26+l*scale,height-26);c.stroke();
   c.fillStyle='#304f69';c.textAlign='left';c.font='12px Georgia';c.fillText(l+' m',29,height-35);
 }
 mini(el) {
   const g=this.g,p=g.p;
   const c=el.getContext('2d'),dim=el.width;
   const x=p.drone?p.dx:p.x,z=p.drone?p.dz:p.z;
   const scale=(p.drone?.251:p.bus?.481:p.biking?.645:.854)*dim/144;
   const screen=(u,v)=>[(u-x)*scale+dim/2,(v-z)*scale+dim/2];
   c.fillStyle='#e5edf4';c.fillRect(0,0,dim,dim);
   const startX=(x-left-dim*.5/scale)*2,startY=(z-top-dim*.5/scale)*2;
   c.drawImage(this.image,startX,startY,dim*2/scale,dim*2/scale,0,0,dim,dim);
   c.save();c.scale(dim/144,dim/144);c.lineJoin='round';c.lineCap='round';
   const small=(u,v)=>[(u-x)*scale*144/dim+72,(v-z)*scale*144/dim+72];
   this.path(c,small,true);
   for(const q of destinations){
     const [u,v]=small(q.x,q.z);
     if(sq(u-72)+sq(v-72)>4720)continue;
     circle(c,u,v,4.68,'#fffff3');circle(c,u,v,3.33,q===g.target?'#cd5e37':g.profile.stamps[q.id]?'#386f9a':'#537088');
   }
   const goal=g.goal();
   if(goal){
     let [u,v]=small(goal.x,goal.z);
     const k=min(1,60/hypot(u-72,v-72));u=(u-72)*k+72;v=(v-72)*k+72;
     circle(c,u,v,6.331,'#fffce6');circle(c,u,v,4.355,'#d56132');
   }
   player(c,72,72,p.yaw);c.restore();
 }
}

