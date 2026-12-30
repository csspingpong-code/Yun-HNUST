import test from 'node:test';
import assert from 'node:assert/strict';
import {Space} from '../src/space.js';
import {Builder,MeshStore,M,makeGeometry} from '../src/geo.js';
import {xiaolan,axle,rideBars,speedReadout} from '../src/xiaolan.js';
import {cycles} from '../src/cycles.js';
import {Shelter,shuttleHalfWidth,shuttleHalfLength} from '../src/shelter.js';
import {sports} from '../src/sports.js';
import {plumGarden} from '../src/plum.js';
import {academic} from '../src/buildings.js';
import {eastGate} from '../src/east.js';
import {waterside,mingWest} from '../src/waterside.js';
import {Motion,resetBall,ballPhysics} from '../src/motion.js';
import {pool,firstTrack,pitch,rimPoint,terrace,stadiumSections,foreignHall,gym,gymBoard,internationalHall} from '../src/levels.js';
import {rectPoly} from '../src/math.js';
import {Walkers} from '../src/life.js';
import {biologyLane,byRoad,ground,lakeAt,lakes,mingLake,mingWalk,libraryPond,pondWalk,northDrive,square,westSteps,waterY} from '../src/plan.js';
import {places,stamps,titleShots,destinations,nearSpot,byID,locate} from '../src/places.js';
import {Climate,clockText,dayTime} from '../src/sky.js';
import {Game,initialQuality} from '../src/game.js';
import {releases} from '../src/releases.js';
import {home,updates,listFor,pointDetails} from '../src/panels.js';
import {Router} from '../src/nav.js';
import {buildTerrain} from '../src/terrain.js';
import {busLine,stations,street} from '../src/street.js';


const atlas=new Proxy({},{get:()=>()=>[0,0,1,1]});
const s=new Space(),store=new MeshStore({add(){}},null),b=new Builder(store);
eastGate(b,s,atlas);
waterside(b,s,atlas);
sports(b,s,atlas);
academic(b,s,atlas);
plumGarden(b,s,atlas);
store.finish();
const roofs=new Shelter(store.nodes);

test('首景为东门，月湖冠亭仍可切换',()=>{
 assert.ok(titleShots[0].east);
 assert.match(titleShots[0].name,/^东门/);
 assert.equal(new Set(titleShots.map(o=>o.name)).size,titleShots.length);
 assert.ok(titleShots.some(o=>o.name.includes('冠亭')));
});

test('从五教飞至北田时更新航拍地点，地面位置和集章不变',()=>{
 const g={p:{x:960.23,z:1001.29,drone:true,dx:391,dz:484},location:'第五教学楼',profile:{stamps:{}}};
 Game.prototype.discover.call(g);
 assert.equal(g.location,'北田西南角');
 g.p.dx=422.4;g.p.dz=447.3;
 Game.prototype.discover.call(g);
 assert.equal(g.location,'第一田径场');
 assert.deepEqual(g.profile.stamps,{});
 g.p.drone=false;
 Game.prototype.discover.call(g);
 assert.equal(g.location,'第五教学楼');
});

test('星期随午夜和向前切换到破晓推进，手动调时及暂停不改变星期',()=>{
 const c=new Climate({panoramas:[]});
 c.weekday=6;
 c.setTime(23.99999);
 assert.equal(clockText(c.hour),'23:59');
 c.autoTime=false;c.update(1);
 assert.equal(dayTime(c),'星期六 23:59');
 c.autoTime=true;c.update(.05);
 assert.equal(dayTime(c),'星期日 00:00');
 c.setTime(20.7);
 assert.equal(dayTime(c),'星期日 20:42');
 Game.prototype.timeNext.call({climate:c,setTime:h=>c.setTime(h)});
 assert.equal(dayTime(c),'星期一 05:52');
 assert.equal(dayTime({hour:20.7}),'20:42');
});

test('按设备能力选择初始画质，已有的画质设置优先',()=>{
 const low={deviceMemory:2,hardwareConcurrency:8};
 assert.equal(initialQuality(undefined,low),0);
 assert.equal(initialQuality(undefined,{hardwareConcurrency:2}),0);
 assert.equal(initialQuality(undefined,{deviceMemory:4}),1);
 assert.equal(initialQuality(undefined,{hardwareConcurrency:4}),1);
 assert.equal(initialQuality(),2);
 for(const q of [0,1,2,3])assert.equal(initialQuality(q,low),q);
});

test('每个发布版本拥有独立的首次提示，刷新后保留状态，旧存档不变',async()=>{
 const values=new Map([['moonlake.explore.1','saved'],['moonlake.updates.1.0','1']]);
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
  const first=await import('../src/releases.js?test=first');
  assert.equal(first.hasSeenRelease('1.0'),true);
  assert.equal(first.hasSeenRelease(),false);
  first.markReleaseSeen();
  const next=await import('../src/releases.js?test=reload');
  assert.equal(next.hasSeenRelease(),true);
  assert.equal(next.hasSeenRelease('next'),false);
  next.markReleaseSeen('next');
  assert.equal(next.hasSeenRelease('next'),true);
  assert.equal(next.hasSeenRelease(),true);
  assert.equal(values.get('moonlake.updates.1.0'),'1');
  assert.equal(values.get('moonlake.explore.1'),'saved');
 }finally{
  if(original)Object.defineProperty(globalThis,'localStorage',original);
  else delete globalThis.localStorage;
 }
});

test('标题页的学习交流声明在新游戏和继续漫游时都保留，弹窗底部只留操作',()=>{
 const {window,document}=globalThis;
 try{
   globalThis.window={GAME_ASSETS:{hnust:''}};globalThis.document={fullscreenElement:null};
   for(const resumePoint of [null,{x:447,z:702.6}]){
     const page=home({settings:{},resumePoint},0);
     assert.ok(page.includes(resumePoint?'继续漫游':'进入校园'));
     const info=page.match(/<div class="homeInfo">([\s\S]*?)<\/div>/)[1];
     assert.match(info,/开源软件，禁止倒卖/);
     assert.match(info,/此作品仅供学习交流使用/);
   }
   for(const first of [false,true]){
     assert.match(updates(first),/<footer>\s*<button[\s\S]*?<\/button>\s*<\/footer>/);
   }
 }finally{
   if(window===undefined)delete globalThis.window;else globalThis.window=window;
   if(document===undefined)delete globalThis.document;else globalThis.document=document;
 }
});

test('1.2.1 沿用 1.2 的四条说明并追加修复条款，旧版本只在更新记录内显示',()=>{
 const first=updates(true),history=updates();
 assert.deepEqual(releases.map(v=>v.version),['1.2.1','1.2','1.1','1.0']);
 assert.equal(releases[0].message,releases[1].message.slice(0,-1)+'；修复了一些问题。');
 assert.match(first,/>1\.2\.1版本更新<\/h2>/);
 for(const panel of [first,history]){
   assert.equal(panel.match(/<li>/g)?.length,panel===first?5:9);
   assert.match(panel.replace(/<[^>]+>/g,''),/新增了小蓝模型；优化了五教建模；优化了东门外场景；新增了锦熙楼模型；修复了一些问题。Made By ChenJH/);
 }
 assert.doesNotMatch(first,/欢迎大家|优化了性能表现|<details/);
 assert.match(history.replace(/<[^>]+>/g,''),/1\.2 更新内容[\s\S]*新增了小蓝模型；优化了五教建模；优化了东门外场景；新增了锦熙楼模型。Made By ChenJH/);
 assert.match(history,/1\.1 更新内容[\s\S]*<p>修复了一些问题，优化了性能表现。<\/p>/);
 assert.match(history,/<details [^>]+>.*1\.0 更新内容[\s\S]*欢迎大家[\s\S]*ChenJH[\s\S]*GitHub仓库/);
});

test('1.0 在署名与邮箱下一行显示可打开的项目地址',()=>{
 const repo='https://github.com/csspingpong-code/Yun-HNUST';
 const welcome='欢迎大家体验云科大！也欢迎大家多多分享！目前仅有北校区还原较好，后续会发布新版本持续优化的QAQ。也欢迎大家找bug提出意见，此为第一个版本请多多见谅Made By ChenJH（Email：csspingpong@hotmail.com）';
 for(const auto of [false,true]){
   const html=updates(auto,[releases.at(-1)]);
   const note=html.match(/<article class="releaseNote">([\s\S]*?)<\/article>/)[1];
   assert.equal(note.replace(/<[^>]+>/g,''),welcome+'GitHub仓库：'+repo);
   assert.ok(note.includes(`</a>）</span><span class="repository">GitHub仓库：<a href="${repo}" target="_blank" rel="noopener noreferrer">${repo}</a></span>`));
   assert.match(html,/mailto:csspingpong@hotmail\.com/);
   assert.match(html,/开源软件，严禁售卖/);
   assert.doesNotMatch(html,/更新后会自动提醒|可在「更新记录」中回看|湖蓝色界面/);
 }
});

test('首次提示只包含本期内容，更新记录从 1.0 起按版本回看',()=>{
 assert.equal(releases.at(-1).version,'1.0');
 assert.equal(new Set(releases.map(r=>r.version)).size,releases.length);
 for(const release of releases){
  assert.match(release.date,/^\d{4}-\d{2}-\d{2}$/);
  assert.ok(release.message.trim());
 }
 const next={version:'next',date:releases[0].date,message:'<仅用于测试> & 说明'};
 const history=[next,...releases];
 const first=updates(true,history),all=updates(false,history);
 assert.match(first,/next版本更新/);
 assert.doesNotMatch(first,/<details /);
 assert.match(first,/&lt;仅用于测试&gt; &amp; 说明/);
 assert.doesNotMatch(first,/欢迎大家/);
 for(const panel of [first,all]){
   const notes=panel.match(/<article class="releaseNote">[\s\S]*?<\/article>/g);
   assert.equal(notes.length,panel===first?1:history.length);
   for(const note of notes){
     assert.equal((note.match(/href="mailto:csspingpong@hotmail\.com"/g)||[]).length,1);
     assert.equal((note.match(/href="https:\/\/github\.com\/csspingpong-code\/Yun-HNUST"/g)||[]).length,1);
     assert.ok(note.indexOf('mailto:')<note.indexOf('GitHub仓库'));
   }
 }
 assert.match(all,/更新记录/);
 assert.ok(all.includes(releases[0].version+' 更新内容'));
 assert.equal((all.match(/<details /g)||[]).length,releases.length);
});

test('五教东侧露出内院，三扇楼梯窗和西侧各排窗四角都有墙体承托',()=>{
 const {x,z,w,d}=s.features.find(f=>f.name==='第五教学楼');
 const counts=[0,0,0,0,0];
 for(const {geometry:g} of store.nodes){
   const {position:p,normal,uvm}=g.attributes;
   for(let i=0;i<p.count;i++){
     if(uvm.getZ(i)!==M.WINDOW||Math.abs(normal.getX(i))<.99)continue;
     const u=p.getX(i),v=p.getZ(i),h=p.getY(i);
     if(Math.abs(v-z)>d/2||Math.abs(u-x)>w/2+.1)continue;
     const west=Math.abs(u-x+w/2+.078)<.002;
     assert.ok(Math.abs(u-x-w/2)>.15,'东侧山墙不应再悬挂玻璃');
     const wall=s.resolve(u-Math.sign(normal.getX(i))*.124,v,h,.006,.01,true);
     assert.ok(wall&&wall.type==='building','窗角悬空 '+[u,h,v]);
     if(west)counts[v<967.65?0:v<974.5?1:v<981.36?2:3]++;
     if(Math.abs(u-985.464)<.002)counts[4]++;
   }
 }
 assert.deepEqual(counts,[5*4,4*4,4*4,3*4,3*4]);
});

test('五教从东北角上内院、折返上三楼再原路下楼，栏杆有效，连廊下能避雪',()=>{
 const path=[[986.45,955.11,0],[986.45,959.63,1.46],[987.52,959.63,1.46],[987.52,968.61,1.46],
   [983,968.61,1.46],[983,973.95,3.035],[980.95,973.95,3.035],[980.95,968.61,4.61],
   [983,968.61,4.61],[983,973.95,6.185],[980.95,973.95,6.185],[980.95,968.61,7.76],[974.6,968.61,7.76]];
 assert.ok(roofs.at(982.93,971.7)>10);
 assert.ok(roofs.at(986.42,972.5)<4);
 const p={x:path[0][0],z:path[0][1],y:0};
 for(const [x,z,h] of [...path.slice(1),...path.slice().reverse()]){
   const n=Math.max(1,Math.ceil(Math.hypot(p.x-x,p.z-z)/.115));
   const dx=(x-p.x)/n,dz=(z-p.z)/n;
   for(let i=0;i<n;i++){
     s.move(p,dx,dz);
     const f=s.floorAt(p.x,p.z,p.y);
     assert.ok(Math.abs(f.y-p.y)<.34);
     p.y=f.y;
   }
   assert.ok(Math.hypot(p.x-x,p.z-z,p.y-h)<.02,'路线受阻 '+JSON.stringify(p));
   if(h===7.76&&x===974.6){
     const edge={...p};s.move(edge,0,2.6);
     assert.ok(edge.z<969.35);
     assert.deepEqual(locate(s,p.x,p.z,.33,p.y),[p.x,p.z]);
   }
 }
});
test('第一田径场看台遮雪，第三田径场为露天看台，两处座椅和楼梯可用',()=>{
 for(const [r,rows,cx,cz,w] of [[21.7,14,447,425,63.241],[19.6,10,1041,1057,48.1]]){
   const ox=cx-r-8.168-3.81;
   for(let x=ox-rows*.817-1.38;x<ox+.7;x+=.224)for(let z=cz-w/2+.47;z<cz+w/2-.2;z+=.339){
     if(cx===447)assert.ok(roofs.at(x,z)>s.floorAt(x,z).y+2.55,'漏雪 '+x+','+z);
     else assert.ok(roofs.at(x,z)<5.5,'露天看台上方残留屋面 '+x+','+z);
   }
   assert.equal(s.objects.filter(o=>o.stadium&&o.type==='sit'&&Math.abs(o.z-cz)<w/2).length,36);
   assert.equal(roofs.at(cx-r-3,cz),0);
   for(let j=-2.5;j<3;j+=.5){
     const base=s.laps.find(l=>l.track.x===cx).track.base||0;
     const p={x:ox+2.4,z:cz+j*w/6,y:base+.08};
     for(let k=0;k<109;k++){s.move(p,-.191,0);p.y=s.floorAt(p.x,p.z).y}
     if(Number.isInteger(j))assert.ok(p.y>base+3.5);
     else assert.ok(p.x>ox+.25);
   }
 }
});
test('北校区新场景可达且校车路线畅通',()=>{
 const router=new Router(s);
 for(const loc of places.filter(q=>['arts','international','biology','dorm68','nine','eight','mingSquare','sevenRoad','northSquare','stand','lotus','osmanthus','infirmary','bazhen','zhixing','sakura'].includes(q.id))){
   assert.ok(s.safe(loc.x,loc.z,0,.44),loc.name);
   assert.ok(router.path(430,536,loc.x,loc.z).length,loc.name);
 }
 for(let t=0;t<busLine.length;t+=.28){
   const p=busLine.at(t);assert.ok(!s.resolve(p.x,p.z,.09,1.13,2.77,true),'校车 '+t);
 }
 assert.equal(stations.length,13);
});
test('明湖两岸和明湖北路路口的楼址、朝向与碰撞一致',()=>{
 const find=name=>s.features.find(f=>f.name===name);
 assert.ok(!find('教育楼')&&!find('物理楼'));
 const dorm=find('六区八栋'),bio=find('生命科学与健康学院');
 assert.deepEqual([dorm.x,dorm.z],[493,590]);
 assert.ok(bio.z>682&&Math.cos(bio.yaw)>.99);
 const intl=find('国际教育楼'),art=find('美术楼');
 assert.ok(intl.x<305&&Math.sin(intl.yaw)>.9);
 assert.ok(art.x>305&&art.z>492&&Math.sin(art.yaw)<-.3&&Math.cos(art.yaw)<-.3);
 for(const f of [dorm,bio,intl,art])assert.ok(s.resolve(f.x,f.z,.1,.32,1.67,true),f.name);
 for(const [x,z] of [[446,609.2],[430,588],[329,473]])assert.ok(!s.resolve(x,z,.1,.32,1.67,true));
});
test('手记保留足迹与个人相册',async()=>{
 assert.equal(stamps.length,12);
 const album=await import('../src/album.js');
 assert.equal(typeof album.Album,'function');
 assert.ok(!('references' in album));
});

test('月湖桥南侧与八教北门',()=>{
 const find=name=>s.features.find(f=>f.name===name);
 const civil=find('土木楼'),yifu=find('逸夫教学楼'),eight=find('第八教学楼');
 assert.ok(yifu.x<880&&civil.x>880&&civil.z<1020);
 const dx=902-civil.x,dz=974-civil.z;
 assert.ok((dx*Math.sin(civil.yaw)+dz*Math.cos(civil.yaw))/Math.hypot(dx,dz)>.99);
 assert.ok(eight.z>740);
 assert.ok(s.floorAt(eight.x-1,eight.z-13).y>.4);
 assert.ok(places.some(p=>p.id==='southSquare'));
 assert.ok(!places.some(p=>p.id==='fountain'));
});

test('梅花园上山步行与逸夫楼停靠位置',()=>{
 const p={x:725,z:979,y:.08};
 for(let i=0;i<153;i++){
   s.move(p,0,-.18);
   const y=s.floorAt(p.x,p.z).y;
   assert.ok(Math.abs(y-p.y)<.27);
   p.y=y;
 }
 assert.ok(p.z<952&&p.y>8.3);
 assert.ok(stamps.some(o=>o.id==='plum')&&!places.some(o=>o.id==='stone'));
 const stop=stations.find(o=>o.name==='逸夫楼').point;
 const loc=places.find(o=>o.id==='yifuStop');
 assert.ok(Math.hypot(stop.x-loc.x,stop.z-loc.z)<14);
});

function walk(p,x,z,r=.328){
 const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.16);
 const dx=(x-p.x)/n,dz=(z-p.z)/n;
 for(let i=0;i<n;i++){
   s.move(p,dx,dz,r);
   const f=s.floorAt(p.x,p.z,p.y);
   assert.ok(!f.water&&Math.abs(f.y-p.y)<.35,'地面不连续 '+p.x+','+p.z);
   p.y=f.y;
 }
 assert.ok(Math.hypot(p.x-x,p.z-z)<.05,'通道受阻 '+p.x+','+p.z);
}

function roundTrip(line,r=.328){
 const [[x,z]]=line,p={x,z,y:s.floorAt(x,z).y};
 const heights=[p.y];
 for(const [u,v] of [...line.slice(1),...line.slice(0,-1).reverse()]){
   walk(p,u,v,r);heights.push(p.y);
 }
 assert.equal(Math.round(p.y*1000),Math.round(heights[0]*1000));
 return heights;
}

test('第一田径场四个开口都能上下，其他栏杆挡住骑车者',()=>{
 const {x,z,base}=firstTrack;
 assert.equal(ground(x,z),base);
 const openings=stadiumSections.filter(v=>v.end);
 assert.equal(openings.length,4);
 for(const {a} of openings){
   const path=[terrace.outer+.896,terrace.inner-1.303].map(r=>{
     const [u,v]=rimPoint(a,r);return [x+u,z+v];
   });
   const heights=roundTrip(path,.443);
   assert.ok(heights[0]>=0&&heights[1]<-2);
 }
 for(const {a,b} of stadiumSections.filter(o=>!o.stair)){
   const mid=r=>[x+(a[0]+b[0])*r/2,z+(a[2]+b[2]+(a[1]+b[1])*r)/2];
   for(const [r,y] of [[terrace.outer,0],[terrace.inner,base+.1]]){
     const [u,v]=mid(r);assert.ok(s.resolve(u,v,y,.443,1.68,true),'栏杆缺口 '+u+','+v);
   }
 }
 const first=s.laps[0];
 for(let i=0;i<first.path.length;i+=.27){
   const p=first.path.at(i);
   assert.ok(s.safe(p.x,p.z,0,.443));
   assert.ok(Math.abs(s.floorAt(p.x,p.z).y-base-.093)<.001);
 }
 const seat=s.objects.find(o=>o.stadium&&o.x>411&&o.x<414&&Math.abs(o.z-z)<29);
 assert.ok(seat.seatY<0&&seat.seatY>base);
});
test('三块足球场的四角都在跑道内，射门判定和重置跟随地面',()=>{
 for(const ball of s.balls){
   const t=ball.track,{half,width}=pitch(t),base=t.base||0;
   assert.ok(Math.hypot(width/2,half-t.straight/2)<t.r-.5);
   for(const [vy,expected] of [[5.05,'goal'],[7.78,'miss']]){
     resetBall(ball);assert.ok(Math.abs(ball.prompt.y-base-.345)<.001);
     Object.assign(ball,{vy,vz:-15.87,moving:true,spin:0,cool:0});
     const events=[];
     for(let j=0;j<400&&ball.moving;j++)ballPhysics(ball,.017,name=>events.push(name));
     assert.ok(events.includes(expected),t.name+' '+events);
     assert.ok(!ball.moving&&ball.y===base+.345&&!ball.prompt.disabled);
   }
 }
});
test('湖东路两侧的地空学院、泳池、土木楼与实验中心均可步行往返',()=>{
 const geo=roundTrip([[936.26,1138.1],[931,1138.1],[926,1138.1],[924,1138.1]]);
 assert.ok(geo[1]>1&&geo[3]>1.5);
 const east=roundTrip([[941,1008.86],[927,1008.86],[921.1,1008.86]]);
 assert.ok(east[1]>2.3&&east[2]>4);
 assert.ok(roundTrip([[905.81,991.3],[905.81,997.92]])[1]>2.3);
 assert.ok(roundTrip([[924.93,1045],[924.93,1032.156]])[1]>2.3);
 const steps=roundTrip([[951.01,1158.42],[951.01,1149],[951.01,1126]],.443);
 assert.ok(steps[0]>=0&&steps[1]<-2.4);
 roundTrip([[951.01,1150.974],[951.01,1126],[970.6,1126],[970.6,1154.99],[952.535,1154.99],[952.535,1150.974],[951.01,1150.974]],.448);
 assert.ok(s.resolve(951.931,1154.821,pool.base+.093,.328,1.68,true),'台阶侧栏应阻拦横穿');
 assert.ok(!s.safe(pool.waterX,pool.waterZ));
 assert.ok(s.resolve(pool.x-pool.halfW,pool.z,.1,.34,1.7,true));
 assert.ok(roofs.at(pool.x+2,pool.z-pool.halfD+1.624)>0);
 assert.equal(roofs.at(pool.waterX,pool.waterZ),0);
});
test('三白馆两段外楼梯能绕行一圈，二至坊台阶和教学楼网架位置正确',()=>{
 const local=(u,v)=>[1011.36-v,1176.84+u];
 const stairs=[[-14.01,9.311],[-14.01,.976],[-2.484,.976],[-2.484,5.858],[-7.872,5.858]].map(p=>local(...p));
 const h=roundTrip(stairs);
 assert.ok(h[1]>4&&h[2]>4&&h[3]>2&&h[4]<.1);
 assert.ok(s.floorAt(...local(-8,.998)).y<.5,'咖啡店前留出廊下通道');
 assert.ok(roundTrip([[1005,1210.013],[1013,1210.013]])[1]>2.6);
 assert.ok(roundTrip([[960.23,993],[960.23,987.941]])[1]>.75);
 assert.ok(roundTrip([[foreignHall.x,foreignHall.z+14.41],[foreignHall.x,foreignHall.z+7.52]])[1]>.69);
 for(const [x,z,lower] of [[1008,1210,7],[960.23,991.23,11],[923.97,1138.1,5]]){
   assert.ok(roofs.at(x,z)>lower,'屋面漏雪 '+x+','+z);
 }
 assert.equal(roofs.at(1003,1210),0);
});
test('新增地标可步行到达，原十二枚印章保持独立',()=>{
 const router=new Router(s);
 for(const id of ['foreign','five','civil','civilEast','civilLab','safetyLab','geo','pool','sanbai','erzhi','gymBoard','terrace','goal']){
   const o=places.find(p=>p.id===id);
   assert.ok(s.safe(o.x,o.z,0,.443),o.name+' 地标');
   assert.equal(o.stamp,0);
   const origin=o.z<550?[430,536]:[941,1008.86];
   assert.ok(router.path(...origin,o.x,o.z).length,o.name+' 引导');
 }
});

test('敏行路平接明湖广场，除明湖和桃园水榭外其他湖泊保持原高度',()=>{
 for(let x=421;x<=471;x+=.5)for(let z=704.8;z<=706.9;z+=.4){
   assert.equal(ground(x,z),0);
   assert.equal(s.floorAt(x,z).y,.12);
 }
 assert.ok(!s.floorAt(420,684).deck,'广场斜边外应为草地');
 for(const o of s.buildings.filter(o=>o.x===493&&o.z===590||o.x===533&&o.z<700&&o.z>680)){
   for(const [x,z] of rectPoly(o))assert.equal(ground(x,z),0,'楼角露底 '+x+','+z);
 }
 assert.equal(mingLake.bank,-square.h);
 assert.equal(mingLake.level,waterY-square.h);
 assert.equal(lakeAt(495,665),mingLake);
 assert.equal(lakeAt(489,646),null);
 for(const lake of lakes)if(lake!==mingLake&&lake!==libraryPond)assert.equal(lake.level,waterY);
});

test('地图只开放标注的二十三个传送点，其他地点保留步行集章和引导',()=>{
 const expected=['东门草坪','立功楼','冠亭','立德楼','月湖桥','逸夫教学楼','第五教学楼','第三田径场','地空学院',
   '第二图书馆','明湖广场','知行楼','第二田径场','樱花园','校医院','北门','第一田径场','外语楼','第十教学楼','八珍楼西亭',
   '二至坊','第一图书馆','南门'];
 assert.deepEqual(destinations.map(p=>p.name).sort(),expected.sort());
 assert.equal(stamps.length,12);
 const g={started:true,p:{x:0,z:0},profile:{stamps:{}}};
 const list=listFor(g,'全部');
 assert.equal(list.match(/data-act="pin:/g).length,expected.length);
 for(const p of places){
   assert.equal(list.includes('data-act="pin:'+p.id+'"'),p.teleport,p.name);
   assert.equal(pointDetails(g,p).includes('data-act="travel"'),p.teleport,p.name);
   assert.ok(s.safe(p.x,p.z,0,.443),p.name);
   if(!p.teleport){
     Game.prototype.travel.call(g,p.id);
     assert.deepEqual(g.p,{x:0,z:0});
     if(p.stamp){
       assert.equal(nearSpot(p.x,p.z),p);
       assert.ok(pointDetails(g,p).includes('data-act="route"'));
     }
   }
 }
});

test('东门广场经车道、人行棚、亭下和南侧辅路均可通行，保留亭下互动',()=>{
 const {x,z}=byID('gatehouse');
 assert.ok(s.safe(x,z,0,.443));
 roundTrip([[x,z],[1161.65,817.51],[1155.46,817.51],[1141,817.51]],.443);
 roundTrip([[1179,804.25],[1153,804.23],[1127,803.14]],.443);
 roundTrip([[1178,808.65],[1153,808.26],[1127,807.4]],.443);
 roundTrip([[1160.76,800.14],[1147,800.14],[1138,800.14]],.443);
 roundTrip([[1160.41,798.36],[1145,798.36]]);
 roundTrip([[1179,838],[1150,838],[1137,838]],.443);
 assert.ok(s.objects.some(o=>o.type==='story'&&o.label==='听檐下的雨声'&&o.x===1155.46));
 for(const [x,z] of [[1159.935,821],[1153.5,806.25],[1153,812.57],[1155.584,799.21],[1162.65,798.53]]){
   assert.ok(s.resolve(x,z,.16,.33,1.67,true),'碰撞缺失 '+x+','+z);
 }
});

test('东门重檐亭和人行通道下挡雨雪，广场及车道露天',()=>{
 for(const [x,z,r] of [[1155.46,817.51,3.37],[1154.29,799.35,1.81]]){
   for(let i=-r;i<=r;i+=.24)for(let j=-r;j<=r;j+=.24)assert.ok(roofs.at(x+i,z+j)>2.51,'漏雨雪 '+(x+i)+','+(z+j));
 }
 for(const [x,z] of [[1165.23,824.6],[1153.24,804.23],[1153.24,808.25],[1166,833]])assert.equal(roofs.at(x,z),0);
});

test('锦熙楼西门至收银台、楼外折梯和下沉商街均可往返，楼梯上下互不吸附',()=>{
 const entry=byID('jinxi');
 assert.equal(entry.name,'锦熙楼');
 assert.equal(entry.teleport,false);
 assert.equal(s.features.filter(f=>f.name===entry.name).length,1);
 assert.ok(new Router(s).path(565,540,entry.x,entry.z).length);
 assert.ok(roundTrip([[entry.x,entry.z],[553.61,552]])[1]>.18);
 const upper=roundTrip([[541,556.14],[547.32,556.14],[549.957,556.14],[549.957,551.46]]);
 assert.ok(upper[1]>2.4&&upper[3]>4.4);
 const lower=roundTrip([[549.22,552],[549.22,556.14],[549.22,563.83],[561.34,563.83]]);
 assert.ok(lower[1]<.2&&lower[2]<-3&&lower[3]<-3);
 assert.ok(s.resolve(547.5,561,-1.89,.34,1.67,true));
 assert.ok(s.resolve(535.994,541.02,.13,.34,1.67,true));
 assert.ok(s.resolve(550.69,555.156,.13,.34,1.67,true));
 assert.ok(s.objects.filter(o=>o.terrace&&o.type==='sit'&&o.seatY<-2).length>=4);
 assert.ok(s.objects.some(o=>o.type==='bike'&&o.x>557&&o.x<590&&o.y<-2));
 for(const [x,z] of [[550,552],[559,558.4],[570,558.5],[581,558.33]])assert.ok(roofs.at(x,z)>0,'入口或檐下漏雪 '+x);
 assert.equal(roofs.at(570,564),0);
});

test('锦熙楼南侧上下两条路不串层，明湖的草岸不盖住台阶和店面',()=>{
 const road=roundTrip([[557.1,563.93],[582,563.93],[630,563.93],[635,564.68]],.443);
 assert.ok(road[0]<-3&&road[2]>0);
 roundTrip([[560.2,574.18],[636,574.18]],.443);
 const store=new MeshStore({add(){}},null);
 buildTerrain(new Builder(store),new Space());
 store.finish();
 for(const {geometry:g} of store.nodes){
   const {position:p,uvm}=g.attributes;
   for(let i=0;i<p.count;i++)if(uvm.getZ(i)===M.LAWN&&p.getX(i)>547.6&&p.getX(i)<589&&p.getZ(i)>557.1&&p.getZ(i)<565.66)
     assert.fail('下沉街面有草地穿模 '+p.getX(i)+','+p.getZ(i));
 }
});

test('体育馆南面从停车场穿过两段大台阶到入口，路牌可以照常使用',()=>{
 const steps=roundTrip([35,22.3,16.92,11.08].map(d=>[gym.x,gym.z+d]),.443);
 assert.ok(steps[2]>2.3&&steps[2]<2.7&&steps[3]>4.8);
 assert.ok(roofs.at(gym.x,gym.z+11.08)>8);
 assert.equal(roofs.at(gym.x,gym.z+21),0);
 assert.ok(s.safe(gymBoard.x,gymBoard.z+2.205));
});

test('体育馆、国际教育楼南移，入口、路牌和原址的碰撞一致',()=>{
 for(const [name,origin,oldZ] of [['第一体育馆',gym,400],['外语楼',foreignHall,469.21],['国际教育楼',internationalHall,473]]){
   const f=s.features.filter(o=>o.name===name);
   assert.equal(f.length,1);
   assert.equal(f[0].x,origin.x);assert.equal(f[0].z,origin.z);
   assert.ok(name==='外语楼'?origin.z<oldZ-40:origin.z>oldZ+20);
   assert.ok(s.safe(origin.x,oldZ),name+' 原址');
   assert.ok(!s.safe(origin.x,origin.z),name+' 新址');
 }
 assert.equal(byID('gymBoard').tx,gymBoard.x);
 assert.equal(byID('gymBoard').tz,gymBoard.z);
 assert.ok(roundTrip([[gym.x,gym.z+24],[gym.x,gym.z+16.7]])[1]>.56);
 assert.equal(byID('international').tz,internationalHall.z);
 assert.ok(roundTrip([[foreignHall.x,445.56],[foreignHall.x,431.73]])[1]>.69);
});

test('北图台阶通往下沉湖岸，绕湖后能从北坡登上赏樱亭',()=>{
 assert.equal(lakeAt(361,661),libraryPond);
 assert.equal(libraryPond.level,libraryPond.bank+waterY);
 assert.ok(libraryPond.bank<-2);
 for(let i=0;i<pondWalk.c.length;i+=.35)for(const offset of [-.97,0,.97]){
   const {x,z}=pondWalk.c.at(i,offset);
   assert.ok(Math.abs(ground(x,z)-libraryPond.bank)<.01);
   assert.ok(s.safe(x,z,0,.445),'环湖步道受阻 '+x+','+z);
 }
 const north=roundTrip([[361,632],[361,646.9],[361,654.1]]);
 const south=roundTrip([[361,686.8],[361,692.8],[361,718],[361,727],[361,736],[361,743]]);
 assert.ok(north[2]<-2&&south[0]<-2);
 assert.ok(south[1]>=0&&south[2]<.2&&south[3]>3.2&&south[5]>6.5);
 assert.equal(ground(361,642),0);assert.equal(ground(361,696),0);
});

test('八区学府路口坡地没有垂直断层，路边平台和山径相接',()=>{
 for(const [x,z] of [[714.08,587.64],[714.18,585.09],[700.75,561.18]])assert.equal(ground(x,z),0);
 for(let z=551;z<603;z+=.5)for(let x=688;x<724;x+=.15){
   assert.ok(Math.abs(ground(x,z)-ground(x+.15,z))<.16,'边坡断层 '+x+','+z);
 }
 assert.equal(byRoad(715,591.15)?.style,'trail');
 assert.equal(byRoad(719,589.6)?.style,'road');
});

test('明湖广场和桂花园的两段台阶、西桥、两条坡道都能双向通行',()=>{
 const router=new Router(s);
 for(const line of [
   [[447,711],[447,690],[457.1,669.6]],
   [[431,627],[438,626.24],westSteps.a,westSteps.b,...mingWest,[489,646],[500,643.6],[507,642]],
   [[430.54,669.4],[441.23,658.52]],[[458,618.45],[461.84,627.6]]
 ]){
   const [[x,z]]=line,p={x,z,y:s.floorAt(x,z).y};
   for(const [u,v] of [...line.slice(1),...line.slice(0,-1).reverse()]){
     assert.ok(router.clear(p.x,p.z,u,v),'引导断开 '+u+','+v);
     walk(p,u,v,.443);
   }
 }
 const a=places.find(o=>o.id==='mingSquare'),b=places.find(o=>o.id==='ming');
 assert.ok(s.floorAt(b.x,b.z).bridge);
 assert.ok(router.path(a.x,a.z,b.x,b.z).length);
 assert.ok(router.path(b.x,b.z,496,655).length);
});

test('明湖环道连续，两侧留出通行宽度，临水栏杆拦住骑行者',()=>{
 for(const side of [-1,0,1])for(let t=0;t<mingWalk.c.length;t+=.18){
   const {x,z}=mingWalk.c.at(t,side);
   assert.ok(Math.abs(ground(x,z)-mingLake.bank)<.02);
   assert.ok(s.safe(x,z,0,.36),'步道被占用 '+x+','+z);
 }
 const sx=Math.sin(square.yaw),cz=Math.cos(square.yaw);
 const x=square.x-23*sx,z=square.z-23*cz,p={x,z,y:s.floorAt(x,z).y};
 s.move(p,-6*sx,-6*cz,.443);
 assert.ok(Math.hypot(p.x-x,p.z-z)<2.5&&Math.hypot(p.x-x,p.z-z)>1.8);
 assert.ok(!s.floorAt(p.x,p.z).water);
});

function resumeGame(pos,where){
 const world={s,sound:{},motion:{},v:{climate:new Climate({panoramas:[]}),setCamera(){}}};
 const game=new Game(world,{version:1,pos,weekday:3,weather:2,hour:15,walked:328,stamps:{ming:{hour:12}}},()=>{});
 game.start(true,where);
 return game;
}
test('旧西桥存档避开新台阶侧墙，步行和骑车都在原地附近恢复且再次读档不漂移',()=>{
 for(const biking of [false,true]){
   const pos={x:447.5,z:630.53,y:.244,biking,yaw:-1.989,pitch:-.089};
   const r=biking?.448:.328;
   assert.equal(s.safe(pos.x,pos.z,0,r),false);
   const game=resumeGame(pos),p=game.p;
   assert.ok(Math.hypot(pos.x-p.x,pos.z-p.z)<1);
   assert.ok(p.y<0&&s.safe(p.x,p.z,p.y,r));
   assert.equal(p.y,s.floorAt(p.x,p.z).y);
   for(const key of ['biking','yaw','pitch'])assert.equal(p[key],pos[key]);
   assert.equal(game.profile.walked,328);
   assert.equal(game.profile.stamps.ming.hour,12);
   assert.equal(game.climate.weekday,3);
   const again=resumeGame(p).p;
   assert.deepEqual([again.x,again.y,again.z],[p.x,p.y,p.z]);
 }
});

test('安全的老存档只校正地面高度，十教连廊保留原楼层，指定传送优先于存档',()=>{
 for(const [x,z,y] of [[453,631.82,.244],[451,697,3.36],[489,646,.288],[521,596,0],[362.58,527.9,.13],[362.58,527.9,4.72]]){
   const {p}=resumeGame({x,z,y});
   assert.deepEqual([p.x,p.z],[x,z]);
   assert.equal(p.y,s.floorAt(x,z,y).y);
   assert.ok(s.safe(p.x,p.z,p.y));
 }
 const to=places.find(o=>o.id==='mingSquare');
 const {p}=resumeGame({x:489,z:646,y:-2.952},to);
 assert.deepEqual([p.x,p.z],[to.x,to.z]);
 for(const pos of [null,{x:Infinity,z:639},{x:-900,z:400}]){
   const {p}=resumeGame(pos);
   assert.deepEqual([p.x,p.z],[1089.6,836]);
 }
});

test('负海拔处亭廊挡雨雪，露天步道和桥面不遮挡，投石落入明湖水面',()=>{
 const sheltered=(x,z)=>Game.prototype.isSheltered.call({s:{shelter:roofs},p:{x,z,cameraY:s.floorAt(x,z).y+1.68}});
 for(const [cx,cz,yaw,w,d] of [[489,646,Math.PI/2-.27,3.73,3.73],[507,642,.2,6.83,1.84]]){
   assert.ok(sheltered(cx,cz));
   for(let u=-w;u<w;u+=.159)for(let v=-d;v<d;v+=.171){
     const x=cx+u*Math.cos(yaw)+v*Math.sin(yaw),z=cz-u*Math.sin(yaw)+v*Math.cos(yaw);
     assert.ok(sheltered(x,z),'漏雨雪 '+x+','+z);
   }
 }
 for(const p of [[473,640],[496,655],[458,670]])assert.equal(sheltered(...p),false);
 const target=s.objects.find(o=>o.type==='water'&&o.x===496);
 const motion={v:{scene:{add(){}},climate:{t:1},water:{splash(){}}},s:{balls:[]},buses:[],rocks:[],keeper(){},events(){}};
 Motion.prototype.stone.call(motion,{x:496,z:655,y:s.floorAt(496,655).y},target);
 const stone=motion.rocks[0];
 Motion.prototype.update.call(motion,1);
 assert.equal(stone.obj.position.y,mingLake.level);
 assert.equal(motion.rocks.length,0);
});

test('生科楼和八教门前铺地、装饰带都不进入车道',()=>{
 const center=biologyLane.p[0][1],half=biologyLane.width*.5;
 // Inspect the rendered apron edges as well as the collision decks. The
 // granite inlay used to be almost coplanar with the asphalt at z=711.28.
 let north=false,south=false;
 for(const {geometry} of store.nodes){
   const {position:p,uvm,normal}=geometry.attributes;
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),z=p.getZ(i);
     if(x<518||x>550||Math.abs(z-center)>6||p.getY(i)>.17||normal.getY(i)<.9)continue;
     if(uvm.getZ(i)!==M.TILE&&uvm.getZ(i)!==M.GRANITE)continue;
     assert.ok(Math.abs(z-center)>half+.12,'铺面伸入沥青 '+x+','+z);
     if(z<center)north=true;else south=true;
   }
 }
 assert.ok(north&&south);
 for(const side of [-1,1]){
   const z=center+side*(half-.55);
   const p={x:510,z,y:s.floorAt(510,z).y};
   walk(p,560,z,.448);
   walk(p,510,z);
   assert.ok(!s.floorAt(533,z).deck);
 }
 const p={x:533,z:center,y:s.floorAt(533,center).y};
 walk(p,533,701);assert.ok(p.y>.35&&roofs.at(p.x,p.z)>4);
 const crossing=northDrive.c.at(200,-5);
 assert.ok(s.safe(crossing.x,crossing.z,0,.55),'知行楼西侧斑马线');
});

test('十教连廊楼上能往返，桥下不吸附到楼板',()=>{
 const p={x:362.58,z:514,y:.094};
 walk(p,362.58,527.9);walk(p,381.3,527.9);
 assert.equal(p.y,4.72);
 assert.ok(s.resolve(382.43,527.9,p.y,.33,1.68,true),'门扇碰撞');
 walk(p,362.58,527.9);walk(p,362.58,514);
 assert.ok(p.y<.2);
 const rider={x:373,z:514,y:.078};
 walk(rider,373,527.9,.448);
 assert.ok(rider.y<.2&&roofs.at(rider.x,rider.z)>4);
 assert.equal(s.floorAt(rider.x,rider.z,4.72).y,4.72);
 walk(rider,373,539,.448);
 assert.ok(rider.y<.2);
});

test('北田西南恢复为可通行的草地，十教东侧荷花池与西亭保留',()=>{
 assert.equal(lakeAt(485,518)?.name,'荷花池');
 assert.equal(lakeAt(493,520)?.name,'荷花池');
 for(const [x,z] of [[565,526],[595,532],[552,439]])assert.equal(lakeAt(x,z),null);
 for(const [x,z] of [[383,477],[391,484],[397,485],[403,487.46]]){
   assert.equal(lakeAt(x,z),null);
   const f=s.floorAt(x,z);
   assert.ok(!f.water&&!f.bridge&&f.y>=0);
 }
 assert.ok(!s.objects.some(o=>o.type==='water'&&o.x<414&&o.z<495));
 for(const [x,z] of [[389.27,489.2],[396,487.46],[408,487.46],[395,478.4],[404,481.52]]){
   const f=s.floorAt(x,z);
   assert.equal(f.kind,'grass');
   assert.ok(s.safe(x,z,.03,.32),'北田草坪残留阻挡 '+x+','+z);
 }
 const visitor={x:381.1,z:484,y:.164};
 walk(visitor,391,484,.448);
 walk(visitor,391,490,.448);
 walk(visitor,391,484,.448);
 const p={x:485,z:535,y:.07};
 walk(p,485,518.8);
 assert.ok(s.floorAt(p.x,p.z).bridge);
 assert.equal(s.closest(p.x,p.z,p.y+1.55,{x:1,y:0,z:0})?.type,'water');
});

test('北图朝向九教，桂花园高低两侧和樱花山石阶可走',()=>{
 const find=name=>s.features.find(o=>o.name===name);
 const lib=find('第二图书馆'),nine=find('第九教学楼'),eight=find('第八教学楼');
 assert.ok(Math.abs(lib.yaw-Math.atan2(nine.x-lib.x,nine.z-lib.z))<.02);
 assert.ok(eight.x-nine.x>80);
 assert.equal(s.features.filter(o=>o.name==='校医院').length,1);
 assert.equal(byRoad(622,718,0,null,true),null);
 const p={x:410.65,z:577,y:2.96};
 walk(p,425,577);assert.ok(p.y<.2);
 walk(p,410.65,577);assert.ok(p.y>2.8);
 const lower={x:431,z:617,y:.07};
 walk(lower,431,626.65);assert.ok(lower.y>1.6);
 const hill={x:361,z:772,y:.07};
 walk(hill,361,743);assert.ok(hill.y>6.4);
 assert.equal(s.closest(hill.x,hill.z,hill.y+1.55,{x:0,y:0,z:-1})?.type,'petals');
 walk(hill,390,743);assert.ok(hill.y<.2);
});

test('下雨、下雪和天气过渡时暂停田径场跑者及其对话',()=>{
 const position={},climate={};
 const crowd=new Walkers({scene:{add(){}},camera:{position},climate,opts:{lod:1},mat:null},s);
 for(const lap of s.laps){
   const {x,z}=lap.path.at(0);Object.assign(position,{x,z});
   for(const [weather,rain,snow,open] of [[0,0,0,true],[2,0,0,false],[3,0,1,false],[0,0,.2,false],[0,.1,0,false],[0,0,0,true]]){
     Object.assign(climate,{weather,rain,snow});
     crowd.update(.033);
     const runners=crowd.meshes[8].count+crowd.meshes[9].count;
     assert.equal(runners>0,open);
     assert.equal(crowd.people.filter(o=>o.run&&!o.prompt.disabled).length,runners);
     assert.ok(crowd.meshes.slice(0,8).some(m=>m.visible));
   }
 }
});

test('校车通过荷花池弯道时两轴及车身四角均在岸上',()=>{
 let samples=0;
 for(let t=0;t<busLine.length;t+=.12){
   const p=busLine.at(t);
   if(p.x<470||p.x>530||p.z<490||p.z>531)continue;
   const a=busLine.at(t-1.798),d=busLine.at(t+1.798),len=Math.hypot(d.x-a.x,d.z-a.z);
   const dx=(d.x-a.x)/len,dz=(d.z-a.z)/len;
   for(const side of [-shuttleHalfWidth,shuttleHalfWidth]){
     for(const end of [-shuttleHalfLength,-1.788,1.788,shuttleHalfLength]){
       const x=p.x+side*dz+end*dx,z=p.z-side*dx+end*dz;
       assert.ok(!lakeAt(x,z)&&byRoad(x,z,-.75,null,true),'车身离开道路 '+x+','+z);
     }
   }
   samples++;
 }
 assert.ok(samples>200);
});

test('小蓝远近模型轴距一致，脚架和轮胎不下沉，车速表与骑行速度同步',()=>{
 const counts=[];
 for(const detail of [true,false]){
   const g=makeGeometry(b=>xiaolan(b,atlas,detail)),p=g.attributes.position;
   counts.push(g.index.count);
   g.computeBoundingBox();
   assert.equal(g.boundingBox.min.y,0);
   for(const sign of [-1,1]){
     let touch=false;
     for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-axle*sign)<.001&&p.getY(i)<.001)touch=true;
     assert.ok(touch);
   }
 }
 assert.ok(counts[1]<counts[0]/2);
 const display={},g=makeGeometry(b=>rideBars(b,atlas,display));
 for(const speed of [0,9.42,15.61]){
   speedReadout(g,display,speed);
   assert.equal(display.speed,Math.round(speed*3.6));
   const v=g.attributes.dye.version;
   speedReadout(g,display,speed);
   assert.equal(g.attributes.dye.version,v);
   const i=display.offset;
   assert.equal(g.attributes.uvm.getZ(i),M.LAMP);
   assert.ok(g.attributes.dye.getY(i)>.5);
 }
});

test('自行车和普通电动车的远模保留两轮落地点，近模展示车筐、踏板或后视镜',()=>{
 for(const [name,model] of Object.entries(cycles)){
   const [near,far]=[true,false].map(level=>makeGeometry(b=>model(b,level)));
   assert.ok(far.index.count<near.index.count*.5,name);
   for(const g of [near,far]){
     g.computeBoundingBox();
     const {min,max}=g.boundingBox;
     assert.ok(Math.abs(min.y)<.002&&max.y>1&&max.x-min.x<.89,name);
     const pos=g.attributes.position,axle=name.startsWith('bike')?.536:.604;
     for(const k of [-1,1]){
       let low=Infinity;
       for(let i=0;i<pos.count;i++)if(Math.abs(pos.getZ(i)-k*axle)<.003)low=Math.min(low,pos.getY(i));
       assert.ok(Math.abs(low)<.002,name);
     }
   }
 }
});
test('学府路与东门混合停车，只有小蓝可互动，第一体育馆路牌搬至新楼前',()=>{
 const scene=new Space();
 street(new Builder(),scene,atlas);
 const blue=scene.models.get('bikeBlue'),prompts=scene.objects.filter(o=>o.type==='bike');
 assert.ok(blue.length>=10&&blue.length<=25);
 assert.equal(blue.length,prompts.length);
 const vehicles=[];
 for(const name of ['bikeBlue',...Object.keys(cycles)]){
   const pedal=name==='bikeCity'||name==='bikeTour',rental=name==='bikeBlue';
   for(const m of scene.models.get(name)){
     vehicles.push({...m,name});
     assert.equal(scene.resolve(m.x,m.z,m.y,.2,1.6,true)?.type,rental?'bike':pedal?'bicycle':'scooter');
     const angle=m.yaw+(rental?Math.PI/2:0),offset=rental?axle:pedal?.536:.604;
     for(const k of [-1,1]){
       const f=scene.floorAt(m.x+k*offset*Math.sin(angle),m.z+k*offset*Math.cos(angle));
       assert.ok(f.deck&&Math.abs(f.y-m.y)<.003);
     }
   }
 }
 for(const m of blue){
   const next=o=>Math.hypot(m.x-o.x,m.z-o.z);
   assert.ok(prompts.some(o=>o.label==='骑上小蓝'&&next(o)<.01));
   assert.ok(vehicles.filter(o=>o.name!=='bikeBlue'&&next(o)<1.81).length>=2);
 }
 for(const [x,z] of [[700.75,561.18],[1087,841]]){
   const row=vehicles.filter(o=>Math.hypot(o.x-x,o.z-z)<2);
   assert.equal(row.length,3);
   assert.ok(row.some(o=>o.name==='bikeBlue'&&Math.hypot(o.x-x,o.z-z)<.2));
   assert.ok(row.some(o=>o.name.startsWith('moped')));
   assert.ok(row.some(o=>o.name==='bikeCity'||o.name==='bikeTour'));
 }
 const bench=scene.models.get('bench').find(o=>Math.hypot(o.x-714.9,o.z-588.81)<.5);
 assert.ok(bench);
 for(const side of [-1,1]){
   const f=scene.floorAt(bench.x+side*.774*Math.cos(bench.yaw),bench.z-side*.774*Math.sin(bench.yaw));
   assert.ok(f.deck&&Math.abs(f.y-bench.y-.0215)<.003);
 }
 const sign=scene.features.find(t=>t.type==='guide'&&t.name==='第一体育馆');
 assert.equal(sign.x,gymBoard.x);assert.equal(sign.z,gymBoard.z);
 assert.ok(!scene.floorAt(507.5,490.36).deck);
});
