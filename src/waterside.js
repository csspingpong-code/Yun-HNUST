import {M,UP,norm} from './geo.js';
import {fret,pavilionPanel} from './ornament.js';
import {PI,TAU,sin,cos,atan2,abs,clamp,lerp,min,max,floor,ceil,sq,hypot,dist,tint,blend,offsetLine,roundPath,rng,measure,mixPoint} from './math.js';
import {ground,mingLake,westBridgeHead,moonEnds} from './plan.js';
import {solid,deck,plot,anchor} from './space.js';
import {plaza,wallRail,stair,lamp,label,stone,edge,red,brass,beam,iron} from './craft.js';

export {moonEnds};
export const moonDeck=t=>.116+4.25*4*t*(1-t);
export const guanWalk=[[988,917],[976,902],[969,898],[969,880.6],[969,869.4],[968,850],[952,821]];
export const lakeWalk=[[895,920],[906,920],[916,920],[934,920],[948,912],[958,899],[958,890],[967.28,890]];
export const lotusWalk=[[485,533.6],[485,522.13]];
export const mingWest=[westBridgeHead,[482,644]];

function bridge(b,s,atlas){
 const [a,d]=moonEnds,len=dist(a,d),angle=atan2(d[0]-a[0],d[1]-a[1]),n=31,half=6.55;
 const h=z=>moonDeck(clamp(z/len));
 s.bridge(a,d,half*2,(v,u)=>h(v+len*.5)+(abs(u)>4.24?.127:0),'road');
 b.at(a[0],0,a[1],angle,()=>{
   // Keep foliage clear of the railing and leave a turning space behind
   // the stone end posts. Ramp the exposed deck edges down to the street.
   plot(b,s,0,len/2,18.65,len+5.5,'lawn');
   for(const side of [-1,1]){
     const z=side<0?0:len;
     b.at(0,0,z,side<0?PI:0,()=>{
       const lip=(left,right,y,finish,color,mat)=>{
         const w=right-left;
         b.quad([left,finish,.84],[right,finish,.84],[right,y,0],[left,y,0],
           color,mat,[0,0,w,0,w,.84,0,.84]);
         deck(b,s,(left+right)/2,.42,w,.84,t=>lerp(y,finish,clamp(.5+t/.84)));
       };
       lip(-4.23,4.23,h(z),.062,0x66646a,M.ROAD);
       for(const k of [-1,1]){
         lip(k<0?-half:4.23,k<0?-4.23:half,h(z)+.124,.124,0xb9aa95,M.GARDEN);
         b.beam([k*4.29,h(z)+.071,0],[k*4.29,.057,.842],.22,.16,0xbdb6a8,M.GRANITE);
         b.box(k*5.39,.027,.42,2.31,.187,.84,0xaba696,M.GRANITE);
       }
       for(let j=-4;j<=4;j++)b.floor(.865*j,.091,side<0?3.43:2.357,.474,2.396,0xf2eddc,M.LINE);
     });
   }
   const curve=t=>-4.29+6.15*Math.sqrt(max(0,1-sq((t-.5)*2)));
   for(let i=0;i<n;i++){
    const t=i/n,q=(i+1)/n,z=t*len,w=q*len,y=h(z),yy=h(w);
    const depth=max(-1.28,curve(t)),dep2=max(-1.28,curve(q));
    const mid=(n-1)/2;
    const surface=(x1,x2,up,col,m)=>{
     b.quad([x1,yy+up,w],[x2,yy+up,w],[x2,y+up,z],[x1,y+up,z],col,m,[x1,-w,x2,-w,x2,-z,x1,-z],norm(0,1,-(yy-y)/(w-z)));
    };
    surface(-4.25,4.25,0,0x66646a,M.ROAD);
    surface(-.06,.06,.013,0xe9c064,M.LINE);
    for(const k of [-1,1]){
     const x=k*half;
     b.quad([x,depth,z],[x,dep2,w],[x,yy+.045,w],[x,y+.045,z],0xb9ae9d,M.GRANITE,[z,depth,w,dep2,w,yy,z,y],[k,0,0],[.6,.6,1,1]);
     b.beam([x,y-.09,z],[x,yy-.09,w],.35,.231,0xe5ded2,M.GRANITE);
     b.beam([x,depth,z],[x,dep2,w],.32,.36,0xc9bfac,M.GRANITE);
     surface(min(4.23*k,half*k),max(4.23*k,half*k),.124,0xb9aa95,M.GARDEN);
     surface(min(3.84*k,3.96*k),max(3.84*k,3.96*k),.009,0xf0e5c9,M.LINE);
     b.beam([k*4.29,y+.078,z],[k*4.29,yy+.078,w],.22,.16,0xbdb6a8,M.GRANITE);
     const rx=x-.21*k;
     // The three characters face pedestrians at the crown of the bridge.
     const grey=0xbdbab1,slate=0x9a9890;
     b.beam([rx,y+.194,z],[rx,yy+.194,w],.404,.149,slate,M.GRANITE);
     b.beam([rx,y+1.346,z],[rx,yy+1.346,w],.162,.132,grey,M.GRANITE);
     b.beam([rx,y+.736,z],[rx,yy+.736,w],.113,.783,0xaaa79e,M.GRANITE);
     for(const t of [.225,.5,.775]){
       const v=lerp(z,w,t),hh=h(v);
       b.box(rx,hh+.305,v,.092,.234,.119,slate,M.GRANITE);
       b.box(rx,hh+1.195,v,.131,.174,.152,grey,M.GRANITE);
       b.ball(rx,hh+1.161,v,.084,.068,.16,grey,M.GRANITE,8,4);
     }
     b.box(rx,y+.943,z,.229,1.45,.247,grey,M.GRANITE);
     b.box(rx,y+1.466,z,.257,.098,.27,grey,M.GRANITE);
     // Stone post caps and a shallow interwoven diamond relief.
     b.box(rx,y+1.708,z,.216,.411,.222,0xb2afa7,M.GRANITE);
     b.detail(()=>{
      for(let j=0;j<3;j++){
       const cy=y+1.571+j*.126;
       b.ring(rx,cy,z,.107,.017,grey,M.GRANITE,8,4);
       for(const q of [-1,1])b.beam([rx-k*.117,cy-.067,z],[rx-k*.117,cy+.023,z+q*.094],.024,.017,0xa19f97,M.GRANITE);
      }
     });
     const baseH=h((z+w)/2)+.74;
     b.at(rx,baseH,(z+w)/2,-k*PI/2,()=>{
       if(abs(i-mid)<=1){
        const letter='月湖桥'[1+k*(i-mid)];
        const uv=atlas.text(letter,{h:142,w:141,font:'KaiTi,SimSun,serif',bold:700,pad:.021});
        b.sign(.009,-.017,.066,.698,.684,uv,0x835518);
        b.sign(0,0,.081,.698,.684,uv,0xf8c04a,M.SCREEN);
       }else b.detail(()=>{
        for(let j of [-1,1]){
          const u=.387*j;
          b.box(u,0,.058,.668,.438,.016,0x96958f,M.GRANITE);
          b.box(u,0,.071,.605,.379,.019,0xbcb9af,M.GRANITE);
          for(let i=-1;i<=1;i++){
            const p=[u+i*.086,-.122,.09],v=[u+.242*i,.11-abs(i)*.063,.09];
            b.beam(p,v,.02,.023,0x9a9890,M.GRANITE);
            b.ball(...v,.053,.061,.019,0xa4a29b,M.GRANITE,6,3);
          }
        }
       });
     });
    }
    b.quad([-half,depth,z],[half,depth,z],[half,dep2,w],[-half,dep2,w],0x787069,M.WALL,[-half,z,half,z,half,w,-half,w],[0,-1,0]);
   }
   for(let k of [-1,1]){
    const x=k*(half-.21);s.wall(b.world(x,0),b.world(x,len),.404,7.49,-1,'rail');
    for(const t of [.073,.256,.744,.927])lamp(b,s,k*5.98,h(t*len)+.135,t*len,0);
    for(const z of [0,len]){
      s.obstacle(...b.world(x,z),.66,.66,angle,h(z)+1.62,-.11,'rail');
      b.box(x,h(z)+.79,z,.58,1.58,.58,stone,M.GRANITE);
      b.box(x,h(z)+1.53,z,.66,.17,.66,edge,M.GRANITE);
    }
    b.at(k*(half+.19),2.09,len/2,k*PI/2,()=>{
     b.box(0,0,0,3.34,.69,.157,0x756756,M.GRANITE);
     label(b,atlas,'月 湖 桥',0,.01,.092,2.56,.604,{color:0xfad486});
    });
   }
   anchor(b,s,'water',5.85,h(len*.5)+.97,len*.5,'往湖里投一颗石子',{range:3.9,target:b.world(12,len*.52),omni:true});
   anchor(b,s,'water',-5.91,h(len*.5)+1,len*.5,'往湖里投一颗石子',{range:3.9,target:b.world(-12,len*.45),omni:true});
 });
}

// Continuous deck segments can be swept independently of overlapping pier platforms.
function boardwalk(b,s,points,w,y,style,omit=[],lights=true){
 const timber=style==='red',stonework=style==='stone';
 const a=offsetLine(points,-w*.5),d=offsetLine(points,w*.5);
 const pos=(p,h)=>[p[0],h,p[1]];
 for(let i=0;i<points.length-1;i++) {
  const x=points[i],end=points[i+1],l=dist(x,end),n=ceil(l/4.4);
  s.bridge(x,end,w+.15,y,timber?'wood':'stone');
  const mat=timber?M.WOOD:M.GRANITE;
  b.quad(pos(a[i],y),pos(d[i],y),pos(d[i+1],y),pos(a[i+1],y),timber?0x986040:0xdbceae,mat,[0,0,0,w,l,w,l,0],UP);
  for(let j=0;j<2;j++){
   const line=j?a:d;
   const u=line[i],v=line[i+1];
   b.beam(pos(u,y-.139),pos(v,y-.139),.334,.34,timber?0xc3b69b:0xac9f87,M.GRANITE);
   if(points===guanWalk&&i===2&&u[0]<969){
     wallRail(b,s,u,[u[0],891.98],y,style,1.98);
     wallRail(b,s,[v[0],888.02],v,y,style,1.98);
   }else if(!omit.includes(i))wallRail(b,s,u,v,y,style,1.98);
   for(let k=0;k<n;k++){
    const t=k/n,q=mixPoint(u,v,t),z=mixPoint(q,mixPoint(x,end,t),.13);
    b.post(z[0],y-1.87,z[1],.144,1.87,0x817463,M.GRANITE,9);
    b.box(z[0],y-.34,z[1],.41,.195,.42,0xb1a288,M.GRANITE);
   }
   if(lights&&!omit.includes(i)&&!(points===guanWalk&&i===2&&u[0]<969)){
    const q=mixPoint(u,v,.5);
    b.post(q[0],y+1.04,q[1],.123,.11,0xac8553,M.METAL,8);
    b.ball(q[0],y+1.29,q[1],.149,.21,.149,0xffc470,M.LAMP,8,5);
    b.post(q[0],y+1.446,q[1],.215,.13,0x905222,M.WOOD,6,.06);
    s.light(q[0],y+1.27,q[1],.55,0xffbc66,6.6);
   }
  }
  if(timber)b.detail(()=>{
   for(let k=1;k<l/.269;k++){
    const t=k*.269/l,u=mixPoint(a[i],a[i+1],t),v=mixPoint(d[i],d[i+1],t);
    b.beam(pos(u,y-.003),pos(v,y-.003),.019,.019,0x543924,M.WOOD);
   }
  });
  if(i){
    s.deck(x[0],x[1],w,w,atan2(end[0]-x[0],end[1]-x[1]),y,timber?'wood':'stone',true);
    b.post(x[0],y-.09,x[1],w*.523,.089,timber?0x925c40:0xd2c4ad,mat,15);
  }
 }
}

// Chinese bracket sets and a radial tiled roof. Each ridge curves up towards
// the projecting corners, with a separate underside, tile caps and finial.
export function roof(b,x,y,z,r,H,n=6,gold=true,yaw=0,rim=false) {
 const tile=rim?0x273f43:gold?0xce7a29:0x3f656f,edgeCol=rim?0x385359:gold?0xf6b947:0x6691a2;
 const timber=rim?0x342c2b:beam;
 const a=PI/n,w=sin(a)*r,d=cos(a)*r;
 b.at(x,y,z,yaw,()=>{
  for(let i=0;i<n;i++){
   b.at(0,0,0,TAU*i/n,()=>{
    const evalP=(u,v,delta=0)=>{
     const up=H*((1-v)**2.12)+r*((rim?.165:.151)*abs(u)**3.35+.053)*v**4;
     return [u*w*v,up+delta,d*v];
    };
    const nu=12,nv=10;
     // Close the small gap around the finial with tiles. The narrow metal
     // finial alone does not cover a cell of the precipitation height map.
     b.tri(evalP(-1,.022),evalP(1,.022),[0,H,0],tile,M.ROOF);
    for(let k=0;k<nu;k++){
     const x0=k*2/nu-1,x1=(k+1)*2/nu-1;
     for(let j=0;j<nv;j++){
      const v0=.022+.978*(j/nv),v1=.022+.978*((j+1)/nv);
      const a=evalP(x0,v1),q=evalP(x1,v1),t=evalP(x1,v0),u=evalP(x0,v0);
      b.quad(a,q,t,u,tint(tile,k%2?1:.95),M.ROOF,[x0*w,-v1*r,x1*w,-v1*r,x1*w,-v0*r,x0*w,-v0*r]);
      if(k===nu-1){
       const v=evalP(1,v1,.075),z=evalP(1,v0,.075);
       b.rod(z,v,.11,.11,edgeCol,M.METAL,8,false);
       b.rod(evalP(1,v0,-.072),evalP(1,v1,-.072),.113,.116,timber,M.WOOD,7,false);
      }
      // Match the underside tessellation exactly to avoid the red lining
      // intersecting the high curvature near the four/six roof corners.
      b.quad(evalP(x0,v0,-.135),evalP(x1,v0,-.135),evalP(x1,v1,-.135),evalP(x0,v1,-.135),
        rim?0x473329:0x843823,M.WOOD,[x0*w,-v0*r,x1*w,-v0*r,x1*w,-v1*r,x0*w,-v1*r]);
     }
     b.beam(evalP(x0,1,-.06),evalP(x1,1,-.06),.135,.16,rim?0xbb7639:edgeCol,M.WOOD);
     b.beam(evalP(x0,.987,-.23),evalP(x1,.987,-.23),.147,.212,rim?0x46251c:red,M.WOOD);
    }
    const horn=evalP(1,1,.081);
    b.rod(horn,[horn[0]*1.054,horn[1]+.378,horn[2]*1.054],.129,.028,edgeCol,M.METAL,9);
    b.detail(()=>{
      const tiles=ceil(2*w/.21);
      for(let k=1;k<tiles;k++){
       const u=k*2/tiles-1;
       for(let j=0;j<7;j++){
        const v=.094+j*.906/7,v2=v+.906/7;
        b.rod(evalP(u,v,.042),evalP(u,v2,.042),.024+v*.026,.024+v2*.028,edgeCol,M.ROOF,5,false);
       }
       const c=evalP(u,1,.025);
       if(rim){
         b.rod(c,[c[0],c[1],c[2]+.082],.072,.071,0xe9a84f,M.METAL,9);
         b.rod([c[0],c[1],c[2]+.083],[c[0],c[1],c[2]+.097],.043,.039,0xc5863e,M.METAL,7);
       }else b.ball(...c,.057,.056,.062,edgeCol,M.METAL,6,3);
       if(rim||r>6.2){const p=evalP(u,.99,-.193);b.box(...p,.099,.107,.188,0x492a21,M.WOOD);b.box(p[0],p[1],p[2]+.102,.068,.069,.018,0xf3b948,M.METAL)}
      }
     // Straight rafters cut through the middle of the concave tile surface.
     for(let k=0;k<8;k++){
       const u=k/4-.94;
       for(let j=0;j<4;j++){
         b.beam(evalP(u,.43+j*.138,-.266),evalP(u,.568+j*.138,-.266),.107,.137,timber,M.WOOD);
       }
     }
    });
   });
  }
  if(rim){
   // Low masonry ridge covers the meeting of the four tiled hips.
   for(const k of [-1,1]){
    for(const side of [-1,1]){
     const x=side*.126;
     b.quad([x,H-.98,0],[x,H-.98,k*.96],[x,H-.53,k*.96],[x,H+.05,0],0x72726d,M.STONE);
    }
    b.quad([-.126,H-.98,k*.96],[.126,H-.98,k*.96],[.126,H-.53,k*.96],[-.126,H-.53,k*.96],0x72726d,M.STONE);
    b.beam([0,H+.05,0],[0,H-.53,k*.96],.29,.215,0x74736e,M.STONE);
    b.beam([0,H+.13,0],[0,H-.45,k*.97],.36,.066,0x949690,M.GRANITE);
   }
   return;
  }
  b.post(0,H-.31,0,.38,.33,edgeCol,M.METAL,12,.19);
  b.ball(0,H+.04,0,.212,.24,.212,brass,M.METAL,12,7);
  b.post(0,H+.19,0,.143,.43,edgeCol,M.METAL,12,.027);
  b.ball(0,H+.529,0,.075,.095,.075,edgeCol,M.METAL,9,5);
 });
}
export function lantern(b,s,x,y,z,scale=1) {
 b.post(x,y+.24*scale,z,.017,.47*scale,0x8d5f24,M.METAL,6);
 b.ball(x,y,z,.263*scale,.314*scale,.263*scale,0xff4821,M.LAMP,12,8);
 for(const k of [-1,1])b.post(x,y+k*.263*scale-.044*scale,z,.155*scale,.078*scale,brass,M.METAL,10);
 b.post(x,y-.57*scale,z,.044*scale,.29*scale,red,M.WOOD,6,.022*scale);
 const p=b.local(x,y,z);s.light(...p,.37,0xff641a,5);
}
export function pavilion(b,s,atlas,x,z,y,name,options={}) {
 const {r=4,n=6,gold=true,turn=0,water=true,style='red',sides=[0,3],noRails=false}=options;
 const isGuan=name==='冠亭',color=isGuan?0x853022:gold?red:0xd6cbaf;
 const top=4.05,span=sin(PI/n)*r,face=cos(PI/n)*r;
 b.at(x,y,z,turn,()=>{
  b.post(0,-.41,0,r+.52,.423,stone,M.GRANITE,n*3);
  b.post(0,-.066,0,r+.34,.12,0xd4b895,M.TILE,n*3);
  b.post(0,.057,0,r*.72,.015,0xb59d7a,M.GRANITE,18);
  b.post(0,.074,0,r*.68,.011,0xdbc59e,M.TILE,18);
  if(water)s.deck(x,z,2*r+.39,2*r+.39,turn,y+.08,'stone',true);
  else deck(b,s,0,0,2*r+.1,2*r+.1,.08);
  plot(b,s,0,0,2*r+1.2,2*r+1.2,'pavilion');
  for(let i=0;i<n;i++){
   b.at(0,0,0,TAU*i/n,()=>{
    const p=b.world(span,face);
    s.circle(p[0],p[1],.286,y+top,y-.34,'column');
    if(water)b.post(span,-1.88,face,.243,1.72,0x7c705b,M.GRANITE,10);
    b.post(span,0,face,.333,.16,0x8c7d68,M.GRANITE,10);
    b.post(span,.16,face,.271,.28,stone,M.GRANITE,12,.211);
    b.post(span,.413,face,.177,top-.33,color,M.WOOD,15,.165);
    b.post(span,top-.694,face,.19,.096,brass,M.METAL,12);
    b.box(0,top-.41,face,2*span+.3,.332,.292,gold?0x942c1a:0x5e4530,M.WOOD);
    b.box(0,top-.39,face+.154,2*span-.29,.136,.021,gold?0x30615a:0x2e4348,M.WOOD);
    if(!isGuan)b.box(0,top-.26,face+.152,2*span-.22,.037,.059,brass,M.METAL);
    if(!isGuan)b.box(0,top-.96,face,2*span,.11,.121,beam,M.WOOD);
    for(let j of [-1,1]){
      b.beam([j*(span-.06),top-1.145,face],[j*(span-.816),top-.55,face],.093,.126,beam,M.WOOD);
      b.box(j*span,top-.151,face,.82,.174,.594,beam,M.WOOD);
      b.box(j*span,top+.03,face,.548,.18,.883,red,M.WOOD);
    }
    b.detail(()=>{
     if(isGuan){fret(b,span,top-.926,face,10,0x9f3b28);return}
     const count=max(7,ceil(span*4.61));
     for(let j=0;j<count;j++){
      const a=(j+.5)*span*2/count-span;
      b.box(a,top-.75,face,.04,.338,.066,beam,M.WOOD);
      if(j%2)b.box(a,top-.77,face,span*4/count,.036,.071,brass,M.WOOD);
     }
    });
    if(!noRails&&!sides.includes(i)){
      wallRail(b,s,[-span,face],[span,face],.074,style,1.94);
      b.box(0,.493,face-.207,span*2-.32,.106,.452,0x773b23,M.WOOD);
      b.box(0,.261,face-.165,span*2-.47,.417,.202,0x693521,M.WOOD);
      s.wall(b.world(-span+.16,face-.357),b.world(span-.16,face-.357),.131,y+.62,y-.3,'bench');
      anchor(b,s,'sit',0,.75,face-.235,'坐在亭里休息',{yaw:b.frame.yaw,seatY:y+.548,range:1.82});
    }
    if(isGuan){
      const width=span*2-.273;
      b.box(0,top-.366,face,width,.723,.338,0x632919,M.WOOD);
      if(i===0||i===3){
       b.sign(0,top-.374,face+.181,width-.019,.708,pavilionPanel(atlas,name),0xffffff,M.SCREEN);
      }else {
       b.box(0,top-.362,face+.172,width-.052,.585,.036,0x205665,M.WOOD);
       b.box(0,top-.369,face+.193,width-.241,.197,.015,0x337462,M.WOOD);
      }
      for(const side of [-1,1]){
        b.box(side*(span-.165),top-.36,face,.148,.742,.381,0x237368,M.WOOD);
        b.box(side*(span-.314),top-.1,face+.048,.612,.127,.35,0x286353,M.WOOD);
        b.box(side*(span-.29),top-.76,face,.538,.064,.228,0x24776b,M.WOOD);
      }
      b.box(0,top-1.079,face,2*span,.06,.117,0x9c3b29,M.WOOD);
      b.box(0,top-.354,face-.188,width-.055,.479,.041,0x21676a,M.WOOD);
      b.box(0,top-.362,face-.217,width-.314,.244,.026,0x173f67,M.WOOD);
      b.box(0,top-.081,face-.217,width,.032,.071,0xdea95b,M.METAL);
      b.tri([-span,top+.039,face],[span,top+.039,face],[0,top+.039,0],0x713221,M.WOOD,[0,0,2*span,0,span,face],[0,-1,0]);
      b.beam([span,top-.026,face],[0,top-.012,0],.178,.171,0x512b22,M.WOOD);
    }else if(i===0&&name){
      b.box(0,top-.693,face+.181,1.96,.691,.118,brass,M.METAL);
      b.box(0,top-.691,face+.249,1.85,.602,.088,0x183932,M.WOOD);
      label(b,atlas,name,0,top-.68,face+.312,1.52,.562,{color:0xffdf89,bright:true});
    }
    if(gold&&i%2===0)lantern(b,s,span*.91,top-1.296,face+.23,.78);
   });
  }
  roof(b,0,top,0,r+1.57,2.95,n,gold);
  b.ball(0,top-.121,0,.312,.19,.312,0xffda84,M.LAMP,10,5);
  s.light(x,y+top-.31,z,1.03,0xffcf8e,8.8);
  s.shadow(x,z,r*2.66,r*2.66,.52,0,.82,true);
 });
}


function studyGallery(b,s,atlas) {
 b.at(507,mingLake.bank,642,.2,()=>{
  const width=13.8;
  b.box(0,.146,0,width+.24,.356,4.58,0xb6a991,M.GRANITE);
  deck(b,s,0,0,width+.2,4.59,.318,'stone',true);
  plot(b,s,0,0,width+1.24,6.5);
  for(const side of [-1,1]){
   for(let i=0;i<=4;i++){
    const x=-width*.5+i*width/4;
    solid(b,s,x,1.913,side*1.716,.25,3.42,.25,0xede6ce,M.WALL,'post');
    b.box(x,.423,side*1.716,.37,.46,.371,0x909386,M.GRANITE);
    if(i!==4&&i!==1)b.box(x+width/8,.694,side*1.716,width/4,.133,.43,0x8c5541,M.WOOD);
   }
   b.box(0,3.53,1.716*side,width+.28,.27,.29,0xe4d6b4,M.WALL);
   b.beam([-width/2-1.07,3.86,side*2.46],[width/2+1.07,3.86,side*2.46],.2,.158,0x3f5664,M.ROOF);
   // Wind both pitches upwards so snow collects on the outside only.
   b.quad([-side*7.89,3.88,side*2.52],[side*7.89,3.88,side*2.52],[side*7.24,5,0],[-side*7.24,5,0],0x385562,M.ROOF,[0,0,15.78,0,15,2.8,.7,2.8],[0,.914,side*.406]);
   for(let i=-22;i<23;i++)b.beam([i*.35,3.905,side*2.56],[i*.329,5.035,0],.065,.066,0x56767d,M.ROOF);
  }
  b.box(0,5.01,0,14.9,.24,.28,0x577787,M.ROOF);
  for(const k of [-1,1])b.beam([k*7.32,5.01,0],[k*8.03,5.39,0],.23,.22,0x577787,M.ROOF);
  label(b,atlas,'明 湖',0,3.33,1.928,1.38,.467,{board:0x46241c});
  s.light(507,mingLake.bank+3.39,644,.89,0xffecd0,8.7);
 });
}

function mingIsland(b,s,atlas){
 const y=mingLake.bank;
 // Widen the landing across the promenade and pave the island end all
 // the way to the pavilion. Leave no grass or open riser at either end.
 const [start,end]=mingWest,angle=atan2(end[0]-start[0],end[1]-start[1]);
 b.at(start[0],y,start[1],angle,()=>{
   b.box(0,.067,-3.035,3.81,.122,6.27,0xb5ae9d,M.GRANITE);
   plaza(b,s,0,-3.035,3.81,6.27,0xc7b798,M.GARDEN,.131,false);
   b.box(0,.116,0,3.74,.24,.082,0xc7baa5,M.GRANITE);
 });
 b.at(end[0],y,end[1],angle,()=>{
   b.box(0,.076,1.66,3.91,.165,3.66,0xb5ae9d,M.GRANITE);
   plaza(b,s,0,1.66,3.91,3.66,0xc9bb98,M.GARDEN,.161,false);
   b.box(0,.118,0,3.74,.242,.082,0xc7baa5,M.GRANITE);
 });
 boardwalk(b,s,mingWest,3.72,y+.244,'stone',[],false);
 pavilion(b,s,atlas,489,646,y+.208,'涵虚阁',{n:4,r:5.33,gold:false,turn:PI/2-.27,style:'stone',sides:[0,2]});
 studyGallery(b,s,atlas);
 b.at(496.65,y,644.95,.30,()=>{
   plaza(b,s,0,0,12.33,3.19,0xc9bb98,M.GARDEN,.143,false);
 });
 // A low hedge frames the lawn on the island. Leave an opening at the
 // waterside interaction and keep the entire roofline free of branches.
 b.at(496,y,650.72,0,()=>{
   plaza(b,s,0,0,2.18,8.62,0xc1b197,M.GARDEN,.083,false);
   plaza(b,s,0,4.78,4.72,1.82,0xc3bfb4,M.GRANITE,.096,false);
 });
 const R=rng(278);
 for(let x=479;x<516;x+=.87){
   if(abs(x-496)<3)continue;
   const z=654.48-.0067*sq(x-492);
   s.bushes.push({x,z,y:y-.086,r:R(.68,1),h:R(.62,1.02),c:R.pick([0xd6e7ab,0xb5cd7a,0xb5cc96])});
 }
 s.interact('water',496,656,y+1.03,'投石戏水',{range:3.5,target:[495,665],omni:true});
 s.interact('story',489,647,y+1,'听一段明湖的故事',{range:3.9,omni:true,title:'湖心小岛',text:'风吹动岛上的树叶，影子落在石栏上。有人把英语课本摊在膝头，有人坐到湖边，等晚自习的第一盏灯。'});
}
export function waterside(b,s,atlas){
 bridge(b,s,atlas);
 boardwalk(b,s,guanWalk,3.82,.298,'red',[3]);
 boardwalk(b,s,lakeWalk,3.65,.298,'red',[1]);
 viewingDeck(b,s);
 pavilion(b,s,atlas,969,875,.305,'冠亭',{r:4.77});
 s.interact('lantern',970.97,878.98,2.02,'点亮冠亭灯笼',{range:3.95,title:'冠亭',omni:true});
 s.interact('water',965.66,875,.98,'投石戏水',{range:2.91,target:[960,875],omni:true});
 s.interact('water',972.34,875,.98,'投石戏水',{range:2.91,target:[979,875],omni:true});
 mingIsland(b,s,atlas);
 // Lotus pond, blossom garden and a small lakeside landing.
 // A dry garden west of Bazhen Hall and a separate pavilion east of No. 10.
 plaza(b,s,565,526,11.8,11.8,0xc4b59b,M.TILE,.098);
 pavilion(b,s,atlas,565,526,.23,'听荷轩',{r:3.45,n:6,water:false,gold:false,style:'red'});
 boardwalk(b,s,lotusWalk,2.84,.244,'red');
 pavilion(b,s,atlas,485,518,.25,'湖心亭',{r:4.05,n:8,gold:true,sides:[0]});
 s.interact('water',487.58,519,1.15,'投石戏水',{range:3.5,target:[493,520],omni:true});
 const hill=ground(361,743);
 pavilion(b,s,atlas,361,743,hill+.193,'赏樱亭',{water:false,n:8,r:4.42,gold:false,style:'red',sides:[0,2,4,6]});
 s.interact('petals',361,743,hill+2.36,'摇响风铃',{range:5.32,omni:true,title:'赏樱亭'});
 b.at(361,hill,743,0,()=>{
  for(const k of [-1,1])b.post(k*.255,3.01,0,.036,.56,brass,M.METAL,7);
  b.ring(0,3.65,0,.33,.029,brass,M.METAL);
 });
 // A half-moon landing facing the brick lecture buildings.
 boardwalk(b,s,[[795,999],[793,987],[793,982]],3.75,.203,'red',[1],false);
 s.deck(793,981,12.6,6.8,0,.255,'wood',true);
 b.box(793,.09,981,12.7,.318,6.81,0xa57350,M.WOOD);
 for(const k of [-1,1])wallRail(b,s,[793+k*6.3,984.4],[793+k*6.3,977.62],.249);
 wallRail(b,s,[786.7,977.62],[799.3,977.62],.249);
 s.interact('water',793,978.25,1.11,'投石戏水',{range:3.96,target:[794,970],omni:true});
}


// Broad landing and angled lakeside boardwalk visible from the east parapet.
function viewingDeck(b,s){
 const y=.298;
 b.box(911,y-.245,920,10,.456,11.21,0x947051,M.WOOD);
 s.deck(911,920,10,11.2,0,y,'wood',true);s.reserve(911,920,10.3,11.5,0,'bridge');
 for(const edge of [-1,1]){
  const z=920+edge*5.6;
  wallRail(b,s,[906,z],[916,z],y,'red',1.66);
  for(const x of [906,916]){
    wallRail(b,s,[x,z],[x,920+edge*1.84],y,'red');
    b.post(x,-1.94,z,.231,2.17,0x8a786a,M.GRANITE,10);
  }
  const p=[911,920+edge*5.31];
  s.interact('water',...p,.995,'向月湖投一颗石子',{range:3.64,target:[911,920+edge*10.2],omni:true});
 }
 for(let i=0;i<48;i++){
   const u=905.99+(i+.5)*10/48;
   b.box(u,y-.038,920,10/48-.008,.063,11.16,tint(0xa05f43,1+.049*sin(i*2.582)),M.WOOD);
 }
}

