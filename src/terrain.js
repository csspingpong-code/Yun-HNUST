import * as T from 'three';
import {lerp,min,max,floor,ceil,dist,offsetLine,noise,blend,segmentD2} from './math.js';
import {avenueHeight,northDrive,lideDrive,eastDrive,orchardHeight,lakes,mingLake,mingWalk,libraryPond,pondWalk,roads,roadIndex,ground,groundFull,lakeAt,byRoad,baseLevel} from './plan.js';
import {M,UP,Builder,BatchPool} from './geo.js';
import {basins,jinxiCut,landY} from './levels.js';

const grass=0x83a24a;
// Terrain strips share corners, including their normals and world-space UVs.
// Reuse an index only in its own batch: adjacent tiles may be culled or
// flushed independently. The references expire with the two adjoining rows.
function sample(x,y,z,n){
 return {p:[x,y,z],n,chunk:null,index:-1};
}
function putCorner(chunk,frame,point,color,material){
 if(point.chunk!==chunk){
   const p=point.p,n=point.n;
   point.chunk=chunk;point.index=chunk.count;
   chunk.vertex(frame,p[0],p[1],p[2],n[0],n[1],n[2],p[0],-p[2],material,color);
 }
 return point.index;
}
function gridQuad(b,a,d,e,f,color=grass,material=M.LAWN){
 const chunk=b.batch((a.p[0]+e.p[0])*.5,(a.p[2]+e.p[2])*.5);
 const i=putCorner(chunk,b.frame,a,color,material),j=putCorner(chunk,b.frame,d,color,material);
 const k=putCorner(chunk,b.frame,e,color,material),l=putCorner(chunk,b.frame,f,color,material);
 chunk.i.push(i,j,k,i,k,l);
}
function landBase(b){
 const corners=[[-510,-240],[1760,-240],[1760,2100],[-510,2100]].map(v=>new T.Vector2(...v));
 // Cut the full basin out of the base plane so it cannot cap a negative slope.
 // The full 31 m construction skirt of Minghu used to reach into the
 // basement at Jinxi. Shorten only the flat ends of those radial strips.
 const clearance=jinxiCut.bounds[3]+1;
 const rim=offsetLine(mingLake.edge,-31,true).map(([x,z],i)=>{
   if(z>=clearance)return [x,z];
   const [u,v]=mingLake.edge[i];
   return [lerp(u,x,(v-clearance)/(v-z)),clearance];
 });
 const pondRim=offsetLine(libraryPond.edge,-10,true);
 const holes=lakes.map(l=>(l===mingLake?rim:l===libraryPond?pondRim:l.edge).map(v=>new T.Vector2(...v)));
 for(const {edge} of basins)holes.push(edge.map(v=>new T.Vector2(...v)));
 const faces=T.ShapeUtils.triangulateShape(corners,holes),p=[...corners,...holes.flat()];
 const pts=p.map(v=>[v.x,landY,v.y]);
 // A triangle spanning the campus must not expand a block of nearby
 // buildings to kilometre-scale bounds. The level plane casts no shadow.
 b.detail(()=>{
   for(const [a,c,d] of faces){
    b.tri(pts[a],pts[d],pts[c],grass,M.LAWN,[p[a].x,-p[a].y,p[d].x,-p[d].y,p[c].x,-p[c].y],UP);
   }
 },3);
 for(const lake of lakes){
   for(const isle of lake.isles)b.poly(isle,lake.bank+.006,grass,M.LAWN);
 }
 basinMesh(b,mingLake.edge,rim,31);
 basinMesh(b,libraryPond.edge,pondRim,10);
}
// Follow the shore with shared radial sections. The apron under the steps
// needs extra samples past the usual rim. Flat ground needs just one span.
function basinMesh(b,edge,rim,reach){
 const height=(x,z)=>min(0,ground(x,z))-.015;
 const vertex=(a,d,t)=>{
   const x=lerp(a[0],d[0],t),z=lerp(a[1],d[1],t),h=height(x,z);
   const n=new T.Vector3(height(x-.38,z)-height(x+.38,z),.76,height(x,z-.38)-height(x,z+.38)).normalize();
   return sample(x,h,z,n.toArray());
 };
 const deep=edge===mingLake.edge;
 const rings=deep?[0,5.55]:[0,2.95];
 for(let r=deep?6:3.2;r<=(deep?14:9);r+=deep?.5:.4)rings.push(r);
 for(let i=0;i<edge.length;i++){
   const j=(i+1)%edge.length,a=edge[i],d=edge[j],c=rim[i],f=rim[j];
   const count=ceil(dist(c,f)/(deep?.83:.48));
   const rows=[...rings];
   if(deep&&min(c[0],f[0])<491&&max(c[1],f[1])>593){
     for(let r=14.5;r<reach;r+=.5)rows.push(r);
   }
   rows.push(reach);
   let prev;
   for(let k=0;k<=count;k++){
     const t=k/count,start=[lerp(a[0],d[0],t),lerp(a[1],d[1],t)],end=[lerp(c[0],f[0],t),lerp(c[1],f[1],t)];
     const row=rows.map(r=>vertex(start,end,r/reach));
     if(prev)for(let m=1;m<row.length;m++)gridQuad(b,prev[m-1],row[m-1],row[m],prev[m]);
     prev=row;
   }
 }
}
function terrain(b) {
 landBase(b);
 // Only non-planar terrain needs a grid. Analytic sampled land is also used by the controller.
 const areas=[[700,884,849,1005,.64],[536,327,618,411],[573,537,732,634,.96],
  [698,663,807,778,.96],[824,841,931,905],[324,706,398,780,.64],[403,545,453,637,.54],[547,655,599,710,.62],[677,1084,799,1265],[959,1250,1024,1324],[802,1481,835,1575],[258,500,322,566]];
 // Reuse adjacent heights for the terrain normals. In particular, a single
 // Xuefu Road sample used to search the nearby road segments five times.
 for(const [x0,z0,x1,z1,step=1.45] of areas) {
  const end=Math.ceil((z1-z0)/step);
  const column=x=>{
    const list=[];
    for(let i=0;i<=end;i++){
      const z=z0+i*step;
      list.push(sample(x,ground(x,z)-.007,z,null));
    }
    return list;
  };
  const setNormal=(prev,col,next,i)=>{
    if(col[i].n)return;
    const dx=prev[i].p[1]-next[i].p[1],dy=step*2;
    const lo=max(0,i-1),hi=min(end,i+1);
    const dz=(col[lo].p[1]-col[hi].p[1])*2/(hi-lo);
    const scale=1/Math.sqrt(dx*dx+dy*dy+dz*dz);
    col[i].n=[dx*scale,dy*scale,dz*scale];
  };
  let prev=column(x0-step),left=column(x0),right=column(x0+step);
  for(let x=x0;x<x1;x+=step){
   const next=column(x+2*step);
   for(let i=1;i<left.length;i++){
    const a=left[i-1],d=left[i],e=right[i],f=right[i-1];
    if(max(a.p[1],d.p[1],e.p[1],f.p[1])<0)continue;
    const z=a.p[2],t=d.p[2],u=x+step;
    if(lakeAt(x,z)||lakeAt(x,t)||lakeAt(u,t)||lakeAt(u,z))continue;
    setNormal(prev,left,right,i-1);setNormal(prev,left,right,i);
    setNormal(left,right,next,i);setNormal(left,right,next,i-1);
    gridQuad(b,a,d,e,f);
   }
   prev=left;left=right;right=next;
  }
 }
 // Surrounding wooded ridges beyond the playable area.
 b.detail(()=>{
  for(let x=-1000;x<2160;x+=36)for(let z=-790;z<2700;z+=36) {
    if(x>-20&&x<1190&&z>252&&z<1650)continue;
    const p=[[x,z],[x,z+36],[x+36,z+36],[x+36,z]];
    const v=p.map(([u,w])=>[u,groundFull(u,w)-.21,w]);
    b.quad(...v,p.map(([u,w])=>blend(0x34533e,0x779264,noise(u*.022,w*.022))),M.EARTH,p.flatMap(([u,w])=>[u*.33,-w*.33]));
  }
 },3);
}
function banks(b) {
 for(const lake of lakes) {
  const y=lake.bank;
  for(const edge of [lake.edge,...lake.isles]){
   let offset=0;
   const urban=lake===libraryPond||['月湖','明湖','鉴湖'].includes(lake.name);
   for(let i=0;i<edge.length;i++){
     const a=edge[i],d=edge[(i+1)%edge.length],q=dist(a,d),h=urban?.088:.026;
     b.quad([a[0],y-1.74,a[1]],[d[0],y-1.74,d[1]],[d[0],y+h,d[1]],[a[0],y+h,a[1]],urban?0x887f72:0x71684f,M.STONE,[offset,0,offset+q,0,offset+q,1.83,offset,1.83],null,[.46,.46,1,1]);
     if(urban){
       b.beam([a[0],y+.052,a[1]],[d[0],y+.052,d[1]],.46,.158,0xbcb7a7,M.GRANITE);
     }
     offset+=q;
   }
   if(urban){
    b.strip(edge,.82,y+.027,0xb2a997,M.GRANITE,true);
   }
  }
 }
}
// Subdivide between the original cross-sections. Recomputing the normal
// at every new point folds the inside of a tight bend over itself.
function sections(r,spacing){
 const {p,c,closed}=r,edge=offsetLine(p,1,closed);
 const controls=p.map(([x,z],i)=>({x,z,nx:edge[i][0]-x,nz:edge[i][1]-z}));
 if(closed)controls.push(controls[0]);
 const rows=[controls[0]];
 for(let i=1;i<controls.length;i++){
   const a=controls[i-1],d=controls[i];
   const count=ceil((c.marks[i]-c.marks[i-1])/spacing(a,d));
   const cuts=[];
   for(let j=1;j<count;j++)cuts.push(j/count);
   // Insert both ends of a driveway as exact cut lines. No need to
   // tessellate the full length of the road just for one short entrance.
   if(r.access){
     const {axis,lo,hi}=r.access;
     for(const value of [lo,hi]){
       const t=(value-a[axis])/(d[axis]-a[axis]);
       if(t>0&&t<1&&!cuts.includes(t))cuts.push(t);
     }
     cuts.sort((u,v)=>u-v);
   }
   for(const t of cuts)rows.push({x:lerp(a.x,d.x,t),z:lerp(a.z,d.z,t),nx:lerp(a.nx,d.nx,t),nz:lerp(a.nz,d.nz,t)});
   rows.push(d);
 }
 return rows;
}
function sideways(p,amount){
 return [p.x+amount*p.nx,p.z+amount*p.nz];
}
// A continuous grid with matching vertices and world UVs, including at
// junctions. Only slopes need the additional samples across the width.
function pave(b,rows,width,parts,height,color,material){
 let prev;
 for(const row of rows){
   const next=[];
   for(let i=0;i<=parts;i++){
     const [x,z]=sideways(row,width*(i/parts-.5));
     next.push(sample(x,height(x,z),z,UP));
     if(prev&&i)gridQuad(b,prev[i-1],prev[i],next[i],next[i-1],color,material);
   }
   prev=next;
 }
}
function pathsMesh(b,r){
 const {width:w,p,closed,id}=r,green=r.finish==='green';
 const hillside=p.some(([x,z])=>x>525&&x<816&&z>325&&z<781);
 const relief=r!==pondWalk&&(hillside||p.some(([x,z])=>x>302&&x<525&&z>535&&z<794||x>699&&x<854&&z>878&&z<1006));
 const surface=(r===mingWalk||r===pondWalk)?.078:green?.033:relief?.05:.025+(id%23)*.0006;
 const y=(x,z)=>ground(x,z)+surface;
 if(!relief){
   b.strip(p,w+.29,(x,z)=>y(x,z)-.008,0x9c8b72,M.GRANITE,closed);
   b.strip(p,w,y,0xc7b798,M.GARDEN,closed);
   return;
 }
 // The long loop around the lakes only climbs in the west.
 const rows=sections(r,(a,d)=>min(a.x,d.x)>856?2.4:hillside?.81:.52);
 pave(b,rows,w,ceil(w/.65),y,green?0x427561:0xc7b798,green?M.TARTAN:M.GARDEN);
 for(const side of [-1,1]){
   let edge=[];
   const flush=()=>{
     if(edge.length>1)b.strip(edge,.133,(u,v)=>y(u,v)+.007,green?0xd5c4a8:0xa18c70,M.GRANITE);
     edge=[];
   };
   const border=rows.map(q=>sideways(q,side*(w*.5+.058)));
   for(let i=1;i<border.length;i++){
     const a=border[i-1],d=border[i];
     if(byRoad((a[0]+d[0])/2,(a[1]+d[1])/2,.12,r)){flush();continue}
     if(!edge.length)edge.push(a);
     edge.push(d);
   }
   flush();
 }
}
// Clip the last paving slab to the crossing carriageway. Dropping the
// whole slab leaves grass-filled notches, especially on oblique junctions.
function corner(b,r,points){
 const gap=([x,,z])=>{
   let distance=10;
   for(const {r:other,a,b} of roadIndex.get(x,z)){
     if(other===r||other.style!=='road')continue;
     distance=min(distance,Math.sqrt(segmentD2(x,z,a,b))-other.width/2);
   }
   return distance;
 };
 const d=points.map(gap),poly=[];
 for(let i=0;i<4;i++){
   const j=(i+1)%4;
   if(d[i]>=0)poly.push(points[i]);
   if((d[i]<0)!==(d[j]<0)){
     const t=d[i]/(d[i]-d[j]);
     poly.push(points[i].map((v,k)=>lerp(v,points[j][k],t)));
   }
 }
 for(let i=2;i<poly.length;i++){
   const face=[poly[0],poly[i-1],poly[i]];
   b.tri(...face,0xc1baad,M.TILE,face.flatMap(p=>[p[0],-p[2]]),UP);
 }
}
function roadsMesh(b){
 for(const r of roads) {
  const {width:w,walk,p,c,style,id,access}=r,half=w/2;
  if(style==='trail'){pathsMesh(b,r);continue}
  const z=.055+(id+1)*.00042;
  const raised=r===northDrive||r===lideDrive;
  const lift=(x,z)=>r===northDrive?avenueHeight(x,z):r===lideDrive?orchardHeight(x,z):0;
  const spacing=p.some(([x,z])=>x<560&&z>=640&&z<=822)?1.24:3;
  const rows=sections(r,(a,d)=>{
    if(r===northDrive&&a.z>650&&d.z<715||r===lideDrive&&a.x<780&&d.x>693)return .68;
    return spacing;
  });
  pave(b,rows,w+.24,raised?10:1,(x,t)=>z+lift(x,t),0x706f70,M.ROAD);
  for(const side of [-1,1]){
   const entrance=i=>{
     if(access?.side!==side)return false;
     const t=(rows[i][access.axis]+rows[i+1][access.axis])/2;
     return t>access.lo&&t<access.hi;
   };
   // Interrupt the paint across intersections, including the Biology Hall turn.
   const edge=rows.map(q=>sideways(q,(half-.36)*side));
   let run=[];
   const flush=()=>{
    const gold=r===eastDrive&&run[0]?.[0]>1020;
    if(run.length>1)b.strip(run,gold?.155:.10,(x,t)=>z+.012+lift(x,t),gold?0xead077:0xe5e0c9,M.LINE);
    run=[];
   };
   for(let i=0;i<edge.length-1;i++){
     if(entrance(i)){flush();continue}
     const a=edge[i],d=edge[i+1],n=ceil(dist(a,d)*2);
     for(let j=0;j<n;j++){
       const x=lerp(a[0],d[0],j/n),u=lerp(a[1],d[1],j/n);
       if(r===eastDrive&&x<1020&&run[0]?.[0]>1020){run.push([x,u]);flush()}
       if(byRoad(x,u,-1.1,r,true))flush();
       else run.push([x,u]);
     }
   }
   run.push(edge[edge.length-1]);flush();
   // Use the same lateral coordinates for the kerb, paving and tactile strip.
   for(let i=1;i<rows.length;i++){
    const a=rows[i-1],d=rows[i];
    const at=(p,u,h)=>{
      const [x,t]=sideways(p,side*(half+u));
      return [x,h+lift(x,t),t];
    };
    const pa=at(a,walk*.45,0),pd=at(d,walk*.45,0);
    const x=(pa[0]+pd[0])*.5,t=(pa[2]+pd[2])*.5;
    if(entrance(i-1)||lakeAt(x,t))continue;
    const height=.118+id*.00042;
    if(byRoad(x,t,.48,r,true)){
      corner(b,r,[at(a,0,height),at(a,walk+.1,height),at(d,walk+.1,height),at(d,0,height)]);
      continue;
    }
    const slab=(l,r,h,color)=>{
      const corners=[at(a,l,h),at(a,r,h),at(d,r,h),at(d,l,h)];
      b.quad(...corners,color,M.TILE,corners.flatMap(p=>[p[0],-p[2]]),UP);
    };
    slab(0,walk+.1,height,0xc1baad);
    b.beam(at(a,.06,.078),at(d,.06,.078),.23,.113,i%4===1?0xa69f92:0xd2cdbd,M.GRANITE);
    b.detail(()=>{
     b.beam(at(a,walk+.055,.047),at(d,walk+.055,.047),.15,.14,0xaaa597,M.GRANITE);
     if(w>=7.5)slab(walk*.68-.135,walk*.68+.135,height+.013,0xd6b061);
    });
   }
  }
  if(w>=7.4) {
    for(let i=7;i<c.length-2;i+=6.7) {
     const a=c.at(i);
     if(r===northDrive&&a.z>538.5&&a.z<544.1)continue;
     if(lift(a.x,a.z)>0||byRoad(a.x,a.z,4.3,r,true))continue;
     if(r===eastDrive&&a.x>1020&&(i<27||Math.abs(i-43)<5||Math.abs(i-146)<5))continue;
     b.at(a.x,z+.009,a.z,a.yaw,()=>b.floor(0,0,0,.115,3.4,r===eastDrive&&a.x>1020?0xf1eddb:0xe9c563,M.LINE));
    }
  }
  b.detail(()=>{
   for(let i=12;i<c.length;i+=31.5) {
    const a=c.at(i,w*.28);
    if(lift(a.x,a.z)>0||byRoad(a.x,a.z,.4,r,true))continue;
    b.post(a.x,z,a.z,.324,.009,0x454745,M.METAL,18);
    b.ring(a.x,z+.011,a.z,.249,.011,0x656661,M.METAL,16,4);
   }
  },2);
 }
 // The two roads share their end section. Give the north arm two rounded
 // returns, leaving the whole school-bus turning envelope paved.
 for(const side of [-1,1]){
   const lip=[[3.75,-8.7],[3.87,-7.45],[4.33,-6.24],[5.07,-5.3],[6.2,-4.56],[7.42,-4.21],[9,-4.2]];
   const pts=lip.map(([x,z])=>[310+x*side,805+z]);
   b.poly([[310+side*3.4,801.23],...pts],.095,0x706f70,M.ROAD);
   b.strip(pts,2.21,.154,0xbfb8a9,M.TILE,false,-side*1.04);
   b.strip(pts,.19,.166,0xe0dbc7,M.GRANITE);
 }
 // The through footway and the opposite kerb continue past the whole T.
 b.floor(310,.161,810.326,14.6,2.238,0xc1baad,M.TILE);
 b.box(310,.096,809.287,14.6,.156,.231,0xd2cdbd,M.GRANITE);
 b.floor(310,.166,810.733,14.6,.27,0xd6b061,M.TILE);
 b.floor(310,.103,808.84,14.6,.1,0xe5e0c9,M.LINE);
 // Zebra crossings, a yellow speed hump and tactile paving at selected entrances.
 for(const [id,start] of [[0,43],[0,146],[1,227],[3,119],[3,229],[3,340],[3,526],[4,22.72],[4,91],[4,193],[4,340],[4,438],[4,526],[7,98],[23,53],[23,177],[23,327],[23,455],[24,20],[24,147],[25,91],[26,47],[27,78],[28,101]]) {
  const r=roads[id],l=r?.c;
  if(!l||start>=l.length)continue;
  const q=l.at(start);
  if(lakeAt(q.x,q.z))continue;
  b.at(q.x,max(.104,.055+(id+1)*.00042+.014),q.z,q.yaw,()=>{
    let n=floor((r.width-.5)/.81);
    for(let j=0;j<n;j++)b.floor((j-(n-1)*.5)*.81,0,0,.465,3.9,0xf4f0dc,M.LINE);
    for(let j of [-1,1])b.floor(-j*r.width*.24,.002,j*3.04,r.width*.43,.23,0xe5e2d5,M.LINE);
    if(start%3===2){
     for(let i=0;i<n;i++)b.box((i-(n-1)*.5)*.8,.021,8,.79,.055,.33,i%2===0?0xe5b735:0x484749,M.TARTAN);
    }
  });
 }
}
export function buildTerrain(b){
 terrain(b);banks(b);roadsMesh(b);
}

export const groundBounds=[-34,256,1260,1400],groundSize=3072;
// Rain only needs additional depth samples below street level. Compute
// the land in parallel; stairs and bridge decks are added on the page.
function lowGround(){
 const [x,z,w,h]=groundBounds,sx=w/groundSize,sz=h/groundSize;
 const regions=[[mingLake.x0-17,mingLake.z0-15,mingLake.x1+16,mingLake.z1+28],
   [libraryPond.x0-8,libraryPond.z0-9,libraryPond.x1+8,libraryPond.z1+8],...basins.map(b=>b.bounds)];
 return regions.map(([x0,z0,x1,z1])=>{
   const left=floor((x0-x)/sx),top=floor((z0-z)/sz);
   const right=floor((x1-x)/sx),bottom=floor((z1-z)/sz);
   const levels=new Float64Array((right-left+1)*(bottom-top+1));
   let n=0;
   for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++)
     levels[n++]=baseLevel(x+(i+.5)*sx,z+(j+.5)*sz);
   return {left,top,right,bottom,levels};
 });
}

// The terrain does not need the sign atlas or the scene's collision data.
// The inline and worker paths produce the same set of typed arrays.
export function terrainBatches(){
 const pool=new BatchPool(),closed=[];
 pool.flush=b=>closed.push(b);
 buildTerrain(new Builder(pool));
 for(const b of [...closed,...pool.pending.values()]){
   const Index=b.count<=65535?Uint16Array:Uint32Array;
   b.i=new Index(b.i);
 }
 return {pending:pool.pending,closed,low:lowGround()};
}

