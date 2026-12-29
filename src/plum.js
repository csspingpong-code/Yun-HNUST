import * as T from 'three';
import {M,UP,makeGeometry,norm} from './geo.js';
import {PI,TAU,sin,cos,lerp,rng,abs,min,max,sq,hypot,tint,measure,blend,round,clamp,offsetLine} from './math.js';
import {byRoad,lakeAt,ground} from './plan.js';
import {anchor,solid,plot,deck} from './space.js';
import {label,lamp,iron,stair} from './craft.js';

// The white reflector makes a useful bearing at the narrower end of the garden.
// Its stepped plinth, service ladders and lattices are modeled from below too.
function receiver(b,s,a,x,z){
 const white=0xf0eee6,alloy=0xb9beb9,concrete=0xc9c8c3,steel=0x969c9c;
 const base=ground(x,z);
 b.at(x,base,z,.722,()=>{
   const post=(y,r,h,c=white,top=r,m=M.WALL)=>b.post(0,y,0,r,h,c,m,36,top);
   const ring=(y,r,t=.055,c=white,k=32)=>b.ring(0,y,0,r,t,c,M.METAL,k,5);
   const tube=(u,v,r=.031,c=white,n=6)=>b.rod(u,v,r,r,c,M.METAL,n,false);
   const pt=(a,r,h)=>[r*sin(a),h,r*cos(a)];
   const fence=(y,r,n,h,c=alloy)=>{
     for(let i=0;i<n;i++){
       const a=TAU*i/n;
       tube(pt(a,r,y),pt(a,r,y+h),.026,c);
     }
     for(const k of [.481,1])ring(y+h*k,r,k===1?.038:.021,c,n);
   };
   post(-.72,3.523,.937,0xb5afa7,3.464,M.GRANITE);
   deck(b,s,0,0,5.101,5.101,.219);
   post(.197,2.424,.241,concrete);
   post(.434,2.221,1.349,concrete,2.018);
   post(1.772,2.456,.236,0xbab9b1);
   ring(1.959,2.43,.079,0x2b9668);
   post(1.988,1.539,3.356);
   post(5.331,1.624,.206,alloy);
   post(5.531,1.311,3.867,white,1.164);
   ring(6.113,1.318,.073,alloy);
   ring(8.576,1.201,.054);
   for(let i=0;i<6;i++){
     const ang=TAU*i/6;
     b.at(sin(ang)*1.513,2.603,cos(ang)*1.513,ang,()=>{
       b.box(0,.027,0,.418,.323,.104,0x777370,M.METAL);
       b.box(0,.021,.049,.342,.255,.035,white,M.WALL);
       b.box(0,1.642,.044,.092,1.67,.095,alloy,M.METAL);
     });
   }
   post(8.991,2.239,.156,alloy,2.243,M.METAL);
   post(9.139,1.633,1.409,white,1.708);
   post(10.51,1.077,1.016,alloy,1.078,M.METAL);
   post(11.412,1.424,.863,white,1.814);
   fence(9.127,2.214,24,1.143);fence(1.992,2.434,24,1.11);
   b.at(0,0,0,1.331,()=>{
     for(const side of [-1,1]){
       b.post(side*.279,1.954,1.773,.038,7.88,alloy,M.METAL,6);
       for(let i=0;i<4;i++)b.rod([side*.277,2.345+i*1.914,1.779],[side*.277,2.345+i*1.914,1.114],.025,.025,alloy,M.METAL,6);
     }
     for(let i=0;i<26;i++)b.box(0,2.297+i*.291,1.781,.614,.038,.051,alloy,M.METAL);
     for(let i=0;i<=8;i++)b.ring(0,4.451+i*.552,1.841,.399,.013,alloy,M.METAL,14,4);
   });
   // A shallow paraboloid with radial gores, two circumferential trusses
   // and alternating diagonal braces. Width is 13 game metres.
   const count=36,f=r=>13.125+2.057*sq(r/6.5);
   const underside=r=>11.737+1.35*sq(r/6.5);
   const radii=[0,1.67,3.725,4.994,5.887,6.5];
   for(let i=0;i<count;i++){
     const t=i*TAU/count,u=(i+1)*TAU/count;
     const hue=tint(white,.972+.012*(i%3));
     for(let k=1;k<radii.length;k++){
       const r=radii[k],q=radii[k-1];
       const v=pt(t,r,f(r)),w=pt(t,q,f(q)),s0=pt(u,r,f(r)),s1=pt(u,q,f(q));
       if(k===1)b.tri(w,v,s0,hue,M.WALL);else b.quad(w,v,s0,s1,hue,M.WALL);
       tube([w[0],w[1]-.04,w[2]],[v[0],v[1]-.04,v[2]],.029,white,5);
     }
     const v=pt(t,6.47,f(6.5)-.105),outer=pt(t,5.49,underside(5.49));
     const inner=pt(t,3.066,underside(3.066)),base=pt(t,1.621,11.646);
     const pivot=pt(t,4.396,f(4.396)-.073),peak=pt(t,2.574,f(2.574)-.035);
     tube(outer,v,.042);tube(inner,outer,.042);tube(outer,pivot);tube(inner,pivot,.029);
     tube(inner,peak);tube(inner,base,.044);tube(inner,pt(t,1.356,10.619),.034);
     tube(outer,pt(u,6.47,v[1]),.024,white,5);
     tube(inner,pt(u,4.399,pivot[1]),.026,white,5);
     tube(base,pt(u,2.574,peak[1]),.029,white,5);
   }
   ring(f(6.5),6.488,.118,white,count);
   for(const r of [3.066,5.49])ring(underside(r),r,.078,white,count);
   ring(10.709,1.307,.063,white);
   ring(f(4.396)-.083,4.388,.048,white,count);
   for(let k=0;k<4;k++)tube(pt(k*PI/2,4.074,f(4.074)),[0,16.011,0],.038,white);
   post(15.85,.456,.596,white,.292);post(16.391,.073,.553,alloy);
   b.ball(0,16.967,0,.093,.133,.093,0xff3929,M.LAMP,9,5);
   b.post(0,15.084,6.423,.022,.837,alloy,M.METAL,6);
   b.post(0,15.157,6.423,.071,.228,0xad2737,M.METAL,6);
   s.circle(x,z,2.529,base+3.54,0,'dish');s.circle(x,z,1.844,base+13.741,base+1.79,'dish');
   s.shadow(x,z,8.72,8.72,.63,0,2,true);
   plot(b,s,0,0,7.113,7.113);
   for(let i=0;i<4;i++)b.at(0,0,0,i*PI/2,()=>{
      b.box(0,1.129,2.244,1.382,.525,.148,0x1f6d62,M.METAL);
      label(b,a,'卫星接收天线',0,1.163,2.328,1.22,.247,{face:'Microsoft YaHei,sans-serif',pixels:42});
   });
   s.interact('story',x,z,base+1.61,'看白色天线下的铭牌',{range:5.254,omni:true,title:'花与星空',text:'抬头看，一圈圈白色桁架托着朝向天空的碟面。沿绿道往东走出十几米，回身把花枝和天线放进同一个取景框。试着先对焦花朵，再对焦远处的天线。'});
 });
}


function plumRosette(a){
 return a.add('plum-rosette',154,154,(c,w,h)=>{
   c.translate(w/2,h/2);
   const g=c.createRadialGradient(0,0,5,0,0,73);
   g.addColorStop(0,'#8c2539');g.addColorStop(.49,'#f892ab');g.addColorStop(1,'#fff4f4');
   c.fillStyle=g;
   for(let j=0;j<5;j++){
     c.rotate(TAU/5);
     c.beginPath();c.ellipse(37,0,36,28,.16,0,TAU);c.fill();
   }
   c.fillStyle='#ffdd8c';
   for(let i=0;i<9;i++){
    c.rotate(TAU/9);
    c.beginPath();c.arc(19,0,3,0,TAU);c.fill();
   }
 });
}
// Every close flower is a small, cupped, five-petal mesh. It shares its
// centre with the distant rosette so a photo lens can focus on either.
function blossomShape(b){
 const q=(d,r,z)=>[r*sin(d),r*cos(d),z];
 const warm=0xffe0eb;
 for(let k=0;k<5;k++){
   const d=k*TAU/5,dr=.031*cos(d*2),l=q(d,.17,-.05);
   const mid=q(d,.52,.112),r=q(d,.946,.33+dr),pink=0xfd99b2;
   const ring=[l,q(d-.497,.467,.187),q(d-.484,.752,.213),q(d-.302,.938,.298),r,q(d+.223,.989,.327),q(d+.441,.844,.322),q(d+.557,.612,.28),q(d+.5,.462,.186),l];
   for(let i=1;i<ring.length;i++){
     b.tri(mid,ring[i-1],ring[i],[pink,i<3||i>8?0xe77996:warm,i<2||i>7?pink:0xffedf3],M.BLOOM);
   }
   b.tri([0,0,-.082],ring[1],ring[8],0xa12b4c,M.BLOOM);
   for(let p=0;p<2;p++){
    const a=d+p*.49,end=q(a,p===1?.291:.192,p===1?.427:.53);
    b.tri(q(a-.2,.125,.013),q(a+.2,.125,.01),end,0xfff5dd,M.BLOOM);
    const u=q(a-.17,.294,end[2]),v=q(a+.19,.297,end[2]);
    b.tri(u,v,q(a,.209,end[2]+.068),0xfec15d,M.BLOOM);
   }
 }
 b.ball(0,0,-.115,.328,.328,.132,0x902936,M.BLOOM,6,3);
}
function floweringTree(b,s,a,R,x,z,height,yaw){
 const bark=R.pick([0x463431,0x4a3935,0x352927,0x524237]);
 const H=height/3.1,Q=R(.23,.47),rootX=R(-.183,.183),rootZ=R(-.122,.122);
 const blossomUV=plumRosette(a),baseColor=R.pick([0xfff3f7,0xffe9eb,0xffdfe9,0xfff8ff,0xfff8e4]);
 const twig=(v,w,r,t,c=bark,n=5)=>b.rod(v,w,r*H,t*H,c,M.BARK,n,false,.84);
 function flower(p,yaw,tilt,rad){
   const point=b.local(...p),spin=R(0,6.28);
   const size=rad*H,rot=yaw+b.frame.yaw;
   const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,rot,spin,'YXZ'));
   const color=tint(baseColor,R(.88,1.036));
   m.scale(new T.Vector3(size,size,size));m.setPosition(...point);
   s.blossoms.push({m,x:point[0],y:point[1],z:point[2],color});
   const [u,v,w,h]=blossomUV,r=size*1.259;
   const off=(dx,dy)=>[p[0]+dx*cos(yaw)+dy*sin(yaw)*sin(tilt),p[1]+dy*cos(tilt),p[2]-dx*sin(yaw)+dy*cos(yaw)*sin(tilt)];
   b.quad(off(-r,-r),off(r,-r),off(r,r),off(-r,r),color,M.ROSETTE,[u,v,u+w,v,u+w,v+h,u,v+h],norm(.63*sin(yaw),.52,.63*cos(yaw)));
 }
 b.at(x,ground(x,z),z,yaw,()=>{
   const p=[rootX,height*Q,rootZ];
   const root=[rootX*.49+.066,height*Q*.6,rootZ*.6+.039];
   twig([0,0,0],root,.133,.084,bark,9);
   twig([root[0],root[1]-.056,root[2]],p,.086,.073,bark,8);
   b.ball(...p,.083*H,.076*H,.079*H,bark,M.BARK,6,4);
   for(let i=0;i<6;i++){
     const d=i*2.39996+R(-.29,.29),dx=sin(d),dz=cos(d);
     const r=H*R(.791,1.679),h=height*R(.73,1.097);
     const v=[p[0]+dx*r*.376,lerp(p[1],h,R(.24,.43)),p[2]+dz*r*.38];
     const t=[dx*r*.836,h*.831,dz*r*.848];
     const u=[dx*r,h,dz*r];
     twig(p,v,.067,.044,bark,7);
     twig(v,t,.046,.023,bark,6);twig(t,u,.022,.006);
     b.detail(()=>{
       for(let j=0;j<4;j++){
        const q=j===3?t:[lerp(v[0],t[0],j*.28),lerp(v[1],t[1],j*.28),lerp(v[2],t[2],j*.28)];
        const dir=d+R(.683,1.63)*(j%2===0?1:-1),reach=R(.31,.82)*H;
        const top=j===3?u:[q[0]+sin(dir)*reach,q[1]+R(.345,1.009)*H,q[2]+cos(dir)*reach];
        if(j!==3)twig(q,top,.015,.0054,bark,4);
        for(let m=0;m<6;m++){
         const f=R(m/6,(m+1)/6),point=q.map((v,i)=>lerp(v,top[i],f));
         const ang=R(0,TAU),rad=R(.03,.064);
         const middle=[point[0]+sin(ang)*rad*H,point[1]+H*.023,point[2]+cos(ang)*rad*H];
         twig(point,middle,.008,.005,bark,3);
         if(R.chance(.2)){
          b.ball(...middle,.021,.027,.023,0x9a2a43,M.BLOOM,4,3);
         }else{
           flower(middle,ang,R(-1.1,.792),R(.044,.081));
           if(R.chance(.53))flower([point[0]-.018,point[1]+H*.073,point[2]-.028],ang+R(1.441,3.782),R(-.65,.63),R(.042,.068));
         }
        }
       }
     });
   }
 });
 s.circle(x,z,.123*H,ground(x,z)+height*.652,0,'plum');
 s.shadow(x,z,2.61*H,2.62*H,.32,yaw,1.34,true);
 s.shadow(x,z,.56*H,.51*H,.77,yaw,.319,true);
}
export function registerBlossoms(v,s){
 const entries=s.blossoms;
 const mesh=new T.InstancedMesh(makeGeometry(blossomShape),v.instances,entries.length);
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.visible=false;
 mesh.name='近景梅花';mesh.count=0;v.scene.add(mesh);
 let lastX=-200,lastZ=0;
 const color=new T.Color();
 return (x,z)=>{
  if(sq(x-lastX)+sq(z-lastZ)<.094)return;
  lastX=x;lastZ=z;mesh.count=0;
  if(x>=710&&x<=807&&z>959&&z<1017)for(const o of entries){
    if(sq(o.x-x)+sq(o.z-z)>sq(6.42))continue;
    const c=o.color;
    mesh.setMatrixAt(mesh.count,o.m);
    mesh.setColorAt(mesh.count,color.setRGB((c>>16&255)/255,(c>>8&255)/255,(c&255)/255));
    mesh.count++;
  }
  mesh.visible=mesh.count>0;
  if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 };
}


export function plumGarden(b,s,a){
 const R=rng(388677);
 s.blossoms=[];
 // Reuse the exact centreline of the path along Moon Lake. This prevents
 // floating edging stones near the boardwalk and leaves the existing loop intact.
 const points=byRoad(753,989).p.filter(([x,z])=>x>709&&x<798&&z>962).reverse();
 const line=measure(points),h=.082;
 const path=Array.from({length:181},(_,i)=>{
   const p=line.at(line.length*i/180);return [p.x,p.z];
 });
 const shore=[points.at(-1)];
 for(let x=798;x<=846;x++)shore.push([x,997.8-.065*(x-800)-.0027*sq(x-800)]);
 for(let i=0;i<shore.length;i+=2)s.reserve(...shore[i],3.8,3.8,0,'paving');
 for(let i=8;i<shore.length-2;i+=9){
   const [x,z]=shore[i],y=ground(x,z+2.15);
   b.post(x,y,z+2.15,.105,3.87,0x594337,M.BARK,8,.045);
   for(const q of [-1,1]){
     b.rod([x+q*.76,ground(x+q*.76,z+2.15),z+2.15],[x,y+1.67,z+2.15],.042,.045,0x26614e,M.METAL);
     b.rod([x,y+2.8,z+2.15],[x+q*.57,y+4.04,z+2.24],.044,.016,0x594337,M.BARK);
   }
 }
 for(let i=0;i<line.length;i+=1.64){
   const v=line.at(i,1.05);
   s.reserve(v.x,v.z,10.787,2.21,v.yaw,'plum');
   // Keep tall road trees outside the three photo sightlines to the dish.
   const extra=line.at(i,6.01);
   if(i<71)s.reserve(extra.x,extra.z,7.748,2.739,v.yaw,'plum');
 }
 // The faded lawn is blended into the ground material in surface.js.
 for(const route of [path,shore]){
 for(const q of [-1,1])b.strip(route,.11,(x,z)=>ground(x,z)+h-.008,0xaaa899,M.GRANITE,false,q*1.54);
 for(let k=-3;k<3;k++){
   const left=offsetLine(route,k*.4965),right=offsetLine(route,(k+1)*.4965);
   const vertex=([x,z])=>[x,ground(x,z)+h,z];
   for(let i=1;i<left.length;i++){
     const quad=[left[i-1],right[i-1],right[i],left[i]].map(vertex);
     b.quad(...quad,0x55866e,M.TARTAN,quad.flatMap(([x,y,z])=>[x,-z]),UP);
   }
 }
 for(const k of [-1,1])b.strip(route,.057,(x,z)=>ground(x,z)+h+.013,0xe8e3c5,M.LINE,false,k*1.377);
 }
 // Two flights with a rest landing rise from the greenway to the antenna.
 s.reserve(725,950,18,20,0,'lawn');
 s.reserve(725,968,9,24,0,'lawn');
 receiver(b,s,a,725,948);
 const stone=0xaaa195;
 for(const [z,low] of [[954,4.2],[964,0]]){
   stair(b,s,725,z,4.2,8,4.2,24,stone,true,low);
   for(const side of [-1,1]){
     const x=725+side*1.92;
     s.wall([x,z],[x,z+8],.24,low+5.3,0);
     for(let j=0;j<16;j++){
       const h=low+4.2-j*.2625;
       b.box(x,h/2,z+j*.5+.25,.31,h,.508,0x8a8178,M.GRANITE);
     }
   }
 }
 for(const [z,y,w,d] of [[952.67,8.42,4.5,2.7],[963,4.21,4.2,2.04],[974.14,.079,4.2,4.3]]){
   b.box(725,y-.132,z,w,.264,d,stone,M.GRANITE);
   deck(b,s,725,z,w,d,y);
   plot(b,s,725,z,w,d);
 }
 for(const x of [723.08,726.92]){
   b.rod([x,5.18,962],[x,5.18,964],.05,.05,iron,M.METAL);
   s.wall([x,962],[x,964],.17,5.2,0);
 }
 for(const x of [721.8,728.2]){
   lamp(b,s,x,ground(x,972),972);
   lamp(b,s,x,ground(x,951),951);
 }
 const trees=[];
 function tree(t,d,ht=R(2.212,3.46)){
   const {x,z}=line.at(t,d);
   if(lakeAt(x,z)||byRoad(x,z,.16)||(abs(x-725)<4.5&&z<985)||hypot(x-794,z-996)<4.2)return;
   if(trees.some(o=>hypot(o[0]-x,o[1]-z)<2.589))return;
   trees.push([x,z]);floweringTree(b,s,a,R,x,z,ht,R(0,TAU));
 }
 for(let i=4.8;i<line.length-4;i+=R(3.92,5.75)){
   tree(i+R(-.56,.579),-R(2.116,2.669));
   if(abs(i-22.07)>2.34&&abs(i-53.5)>3.122)tree(i+.784,R(2.267,3.104));
 }
 for(let t=12;t<54;t+=R(3.3,4.68))tree(t,R(5.667,6.676),R(2.149,3.03));
 for(const t of [22.07,53.5,71.68]){
   const u=line.at(t,2.354);
   s.benches.push({x:u.x,z:u.z,y:ground(u.x,u.z)+.067,yaw:u.yaw+PI/2});
 }
 for(const t of [17,48,68]){
   const v=line.at(t,-1.907);lamp(b,s,v.x,ground(v.x,v.z)+.017,v.z,v.yaw);
 }
 const st=line.at(39.04,1.953);
 b.at(st.x,ground(st.x,st.z)+.036,st.z,st.yaw+PI/2,()=>{
   for(const k of [-1,1])b.post(k*.679,0,0,.047,1.298,0x554035,M.WOOD,6);
   solid(b,s,0,.987,0,1.736,.679,.087,0x344841,M.METAL,'sign');
   label(b,a,'梅花园',0,1.06,.053,1.103,.346,{bright:true});
   label(b,a,'PLUM GARDEN',0,.788,.053,1.234,.118,{pixels:32,face:'Georgia'});
   for(let j=0;j<3;j++){
     const u=-.234+.23*j,h=.429-j*.065;
     b.post(u,h,0,.009,.391,0x714832,M.WOOD,4);
     b.post(u,h-.14,0,.054,.159,0xf2be76,M.METAL,8,.034);
   }
   anchor(b,s,'petals',0,1.264,.081,'轻拨风铃，吹落一阵梅花',{range:4.041,omni:true});
 });
 // The north entrance in the street photographs is a more open orchard.
 // Keep the centre of the crest clear so the reflector can be seen from the road.
 const buds=rng(7117119);
 for(const [x,z] of [[715,932],[718,939],[712,943],[723,933.4],[728,935.9],[732,933.1],[735,938.9],[738.8,934.3],[742.3,937.9],[745.6,935.5],[740.6,926.45],[733.1,925.7],[756,927.5],[760.6,921.02],[765.1,925.34]]){
   if(lakeAt(x,z)||byRoad(x,z,.72)||s.resolve(x,z,ground(x,z),.61,2,true))continue;
   floweringTree(b,s,a,buds,x,z,buds(2.25,3.23),buds(0,TAU));
 }
 s.features.push({type:'garden',x:st.x,z:st.z,name:'梅花园'});
}

