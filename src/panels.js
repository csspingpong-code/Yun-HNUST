import {icon,btn,safe,weatherIcon,$} from './icons.js';
import {destinations,stamps,titleShots} from './places.js';
import {clockText,weekdayText,dayTime,WEATHERS,CLOCK_LABELS} from './sky.js';
import {releases,author} from './releases.js';
import {PRESETS} from './view.js';
import {timeLabel} from './game.js';
import {hypot} from './math.js';

export const two=n=>String(n).padStart(2,'0');
const action=(act,k,label,cls='solid')=>`<button type="button" class="${cls}" data-act="${act}">${k?icon(k,19):''}${label}</button>`;
export function homeTools(g){
 return action('updates','history','更新记录','historyBtn')+
  btn('sound',g.settings.sound?'sound':'mute',g.settings.sound?'关闭声音':'开启声音')+
  btn('full',document.fullscreenElement?'window':'full',document.fullscreenElement?'退出全屏':'全屏显示');
}
export function home(g,i){
 const saved=g.resumePoint;
 return `<div class="homeTop">
  <img class="brand" src="${window.GAME_ASSETS.hnust}" alt="湖南科技大学" draggable="false">
  <div class="homeTools">${homeTools(g)}</div>
 </div>
 <main class="hero">
   <h1>云游湖科大</h1>
   <div class="heroSub">三维校园漫游</div>
   <nav class="heroActions">
    <button class="start" type="button" data-act="start"><span>${icon('compass',25)}${saved?'继续漫游':'进入校园'}</span>${icon('arrow',23)}</button>
    <div class="altActions">${action('map','map','校园地图','')}<i></i>${action('settings','settings','游戏设置','')}<i></i>${action('photos','camera','我的相册','')}</div>
   </nav>
 </main>
 <div class="homeInfo">
   ${action('help','help','操作指南','')}
   <span>开源软件，禁止倒卖</span>
   <span>此作品仅供学习交流使用</span>
 </div>
 <div class="shotPicker">
  <div class="shotName">${icon('pin',17)}<span id="shotName">${titleShots[i].name}</span></div>
  ${btn('prevShot','left','上一景','circle',16)}
  <div class="shotNumber"><span id="shotNo">${two(i+1)}</span><small>/ ${two(titleShots.length)}</small></div>
  ${btn('nextShot','right','下一景','circle',16)}
 </div>`;
}
function releaseNote({message}){
 const {credit,email,repository}=author;
 const lines=message.trim().split(/\r?\n/);
 const contact=`<span>（Email：<a href="mailto:${safe(email)}">${safe(email)}</a>）</span>`;
 const repo=`<span class="repository">GitHub仓库：<a href="${safe(repository)}" target="_blank" rel="noopener noreferrer">${safe(repository)}</a></span>`;
 const content=lines.length===1&&message.includes('；')
  ?`<ol class="changes">${message.split(/(?<=；)/).map(item=>`<li>${safe(item)}</li>`).join('')}</ol>`
  :lines.map(line=>`<p>${safe(line)}</p>`).join('');
 return `<article class="releaseNote">${content}<div class="signature"><b>${safe(credit)}</b>${contact}${repo}</div></article>`;
}
export function updates(first=false,history=releases){
 const [current,...previous]=history;
 const label=first?current.version+'版本更新':'更新记录';
 return `<section class="panel updatesPanel" role="dialog" aria-modal="true" aria-labelledby="updatesTitle">
  <div class="updateBanner">
   <div class="releaseArt" role="img" aria-label="东门字母草坪"></div>
   <span class="releaseNotice">开源软件，严禁售卖</span>
   <div class="updateIntro">
    <span class="updateBrand">云游湖科大</span>
    <h2 id="updatesTitle">${safe(label)}</h2>
    <div class="updateDate">${first?'':'版本 '+safe(current.version)+'<i></i>'}<time datetime="${current.date}">${current.date.replaceAll('-','.')}</time></div>
   </div>
   ${btn('back','close','关闭','closeBtn',20)}
  </div>
  <div class="updateBody scroll">
   ${releaseNote(current)}
   ${first?'':previous.map(v=>`<details class="olderRelease"><summary>${icon('right',17)}${safe(v.version)} 更新内容<time datetime="${v.date}">${v.date.replaceAll('-','.')}</time></summary>${releaseNote(v)}</details>`).join('')}
  </div>
  <footer>
   ${action('back',first?'check':'arrow',first?'知道了':'返回首页')}
  </footer>
 </section>`;
}
function panel(cls,title,key,body,extra=''){
 return `<section class="panel ${cls}" role="dialog" aria-modal="true" aria-label="${title}">
 <header><h2>${icon(key,27)}${title}</h2>${extra}${btn('back','close','关闭','closeBtn',22)}</header>${body}</section>`;
}
export function pause(g){
 return `<section class="pausePanel" role="dialog" aria-modal="true" aria-label="暂停">
 <div class="pauseBrand"><img src="${$('emblem').href}" alt="湖南科技大学校徽">云游湖科大</div>
 <p><span>${safe(g.location)}</span><span class="pauseTime">${weekdayText(g.climate.weekday)} <time class="clock">${clockText(g.climate.hour)}</time> ${WEATHERS[g.climate.weather]}</span></p>
 <nav>${[
  ['resume','play','继续漫游','Esc'],['map','map','校园地图','M'],['journal','journal','漫游手记','J'],
  ['settings','settings','游戏设置','Tab'],['help','help','操作指南','F1'],['home','home','返回标题','']
 ].map(([act,key,name,k])=>`<button type="button" data-act="${act}">${icon(key,21)}${name}${k?'<kbd>'+k+'</kbd>':''}</button>`).join('')}</nav>
 <small>${g.warned?'当前进度仅在本次运行有效':'进度已在本机保存'}</small></section>`;
}
export function mapPanel(g,filter){
 const tabs=['全部','月湖','北校','南校'];
 return panel('mapPanel','校园地图','map',
 `<div class="mapLayout">
 <div class="mapBox">
  <canvas id="atlas" aria-label="校园地标和道路"></canvas>
  <nav class="mapTools">
   ${btn('plus','plus','放大','tool')+btn('minus','minus','缩小','tool')}
   ${g.started?btn('center','locate','定位自己','tool'):''}
   ${btn('overview','map','全图','tool')}
  </nav>
  <span class="zoomCaption">拖动平移　·　滚轮缩放</span>
 </div>
 <aside class="mapSide">
 <div class="mapTabs">${tabs.map(k=>action('filter:'+k,'',k,k===filter?'active':'')).join('')}</div>
 <div class="placeList scroll" id="placeList">${listFor(g,filter)}</div>
 <div id="pointDetails"></div>
 </aside>
 </div>`,
 `<div class="mapStat">${icon('medal',19)}足迹 ${g.stampCount} / ${stamps.length}</div>`);
}
export function listFor(g,filter){
 return destinations.filter(o=>filter==='全部'||o.area===filter).map(loc=>{
   const visited=g.profile.stamps[loc.id],isGoal=g.target===loc;
   const isStamp=!!loc.stamp;
   return `<button class="placeItem${visited?' visited':''}" data-act="pin:${loc.id}" data-id="${loc.id}">
    ${icon(isGoal?'compass':visited?'check':isStamp?'medal':'pin',17)}
    <span>${loc.name}</span><small>${g.started?Math.round(hypot(loc.x-g.p.x,loc.z-g.p.z))+' m':loc.area}</small>
   </button>`;
 }).join('');
}
export function pointDetails(g,q){
 const isGoal=q===g.target;
 const canGuide=!g.lap&&(g.started||!q.teleport);
 const guideLabel=!g.started?'进入校园并引导':isGoal?'取消引导':q.teleport?'引导':'步行引导';
 return `<div class="pointDesc"><h3>${q.name}</h3>${q.stamp?'<span>'+(g.profile.stamps[q.id]?'已收录':'可收录')+'</span>':''}</div>
 <p>${q.hint}</p><div class="pointActions">
 ${canGuide?action('route','compass',guideLabel,q.teleport?'ghost':''):''}
 ${q.teleport?action('travel','pin',g.started?'直接到达':'从这里出发'):''}</div>`;
}
export function story(g,o){
 const label=o.type==='book'?'至诚书吧':o.type==='talk'?'校园对话':g.location;
 return panel('storyPanel',label,o.type==='talk'?'school':'journal',
 `<article class="story"><h3>${safe(o.title||g.location)}</h3>
 <p>${safe(o.text||'')}</p><footer>${action('resume','arrow','继续漫游')}</footer></article>`);
}
const settingsGroup=(label,body,key)=>`<section class="settingsGroup"><h3>${icon(key,19)}${label}</h3>${body}</section>`;
export const rangeLevel=(value,lo,hi)=>100*(value-lo)/(hi-lo)+'%';
export function rangeText(key,value){
 if(key==='hour')return clockText(value);
 if(key==='sensitivity')return value.toFixed(2)+' ×';
 if(key==='fov')return value+'°';
 return Math.round(value*100)+'%';
}
export function settings(g){
 const o=g.settings,c=g.climate;
 const row=(name,content)=>`<div class="setting"><span>${name}</span>${content}</div>`;
 const toggle=(key,name)=>row(name,`<button class="toggle" type="button" role="switch" aria-checked="${!!o[key]}" aria-label="${name}" data-act="toggle:${key}"><i></i></button>`);
 const range=(key,name,lo,hi,step,val=o[key])=>row(name,`<div class="range"><input title="${name}" type="range" data-key="${key}" min="${lo}" max="${hi}" step="${step}" value="${val}" style="--level:${rangeLevel(val,lo,hi)}"><output id="value-${key}">${rangeText(key,val)}</output></div>`);
 const options=(key,items,active)=>`<div class="segments ${key}">${items.map((name,i)=>action(key+':'+i,key==='weather'?weatherIcon(i,12):'',name,i===active?'active':'')).join('')}</div>`;
 let time=(g.started?c.hour:g.saveData.hour??9.13),weather=g.started?c.weather:g.saveData.weather??0;
 return panel('settingsPanel','游戏设置','settings',
  `<div class="settingsGrid scroll"><div>
   ${settingsGroup('时间与天气',
    range('hour','时刻',0,23.99,.01,time)+options('time',CLOCK_LABELS,-1)+toggle('autoTime','昼夜循环')+
    options('weather',WEATHERS,weather)+toggle('autoWeather','自动变天'), 'sun')}
   ${settingsGroup('声音',toggle('sound','开启声音')+range('volume','音量',0,1,.01)+toggle('music','背景音乐'),'sound')}
   </div><div>
   ${settingsGroup('画面',options('quality',PRESETS.map(p=>p.name),o.quality)+toggle('adaptive','自动调整分辨率')+range('fov','视野',52,88,1),'eye')}
   ${settingsGroup('操控与界面',range('sensitivity','视角灵敏度',.28,2.80,.01)+range('motion','行走晃动',0,1,.01)+toggle('mini','小地图')+toggle('showKeys','按键提示'),'compass')}
  </div></div>
  <footer><small>${g.started?'设置会自动保存在本机。':'所选时刻与天气将在进入校园时生效。'}</small>${action('back','check','完成')}</footer>`,
  action('full',document.fullscreenElement?'window':'full',document.fullscreenElement?'退出全屏':'全屏显示','textAction'));
}
const bindings=[
 ['漫游','compass',[
  ['W A S D','移动'],['鼠标 / 方向键','转动视角'],['Shift','加速'],['空格','跳跃'],['E','交谈、乘车或操作物件'],
  ['B','骑上小蓝或下车'],['V / 空格','车铃或刹车'],['C','校车内换座'],['X','退出跑道计时']
 ]],
 ['环境与导航','sun',[
  ['M','地图、引导与传送'],['J','手记与相册'],['T','切换时段'],['R','切换天气'],['L','手电筒'],['H','隐藏或恢复界面'],
  ['Tab','游戏设置'],['Esc','菜单或返回']
 ]],
 ['摄影与航拍','camera',[
  ['G','放飞或收回航拍机'],['空格 / Q','飞高或降低'],['P','进入或退出相机'],['滚轮','调节焦距'],['[ / ]','降低或提高曝光'],
  ['F','对准画面中心切换景深'],['单击 / Enter','拍下照片'],['J','查看与导出照片']
 ]]
];
export function help(){
 return panel('helpPanel','操作指南','help',
 `<div class="scroll helpBody">
 <p>走近长椅、站牌、书架或同学，看到提示后按 E。去地图上的 12 处景点收集足迹，或在三个田径场挑战一圈的最佳时间。</p>
 <div class="bindings">${bindings.map(([title,k,rows])=>`<section><h3>${icon(k,19)}${title}</h3>${rows.map(([key,a])=>`<div><kbd>${key}</kbd>${a}</div>`).join('')}</section>`).join('')}</div>
 <p>浏览器未锁定鼠标时，可以按住左键拖动视角。游戏进度和照片保存在当前浏览器。需要保留的照片请在手记里另存。</p>
 <small>本作是以校园实景和 2017 年校园平面索引简图为参考的自由创作。距离、朝向与局部建筑经过游戏化调整，地图仅供游玩。</small>
 </div>`);
}

export function journal(g,tab,album){
 const tabs=['足迹','我的相册'];
 const profile=g.profile;
 let content='';
 if(!tab){
   const laps=g.s.laps.map(l=>profile.bests[l.id]);
   content=`<div class="journalStats">
   <div>${icon('medal',27)}<span>${g.stampCount===stamps.length?'十二景巡游纪念':'沿途足迹'}<b>${g.stampCount} / ${stamps.length}</b></span></div>
   <div><span>漫游里程<b>${(profile.walked/1000).toFixed(2)} km</b></span></div>
   <div><span>射门得分<b>${profile.goals} 球</b></span></div>
   <div><span>读过的故事<b>${Object.keys(profile.read).length} 篇</b></span></div>
   <div><span>跑道纪录<b>${laps.filter(Boolean).length} / ${laps.length}</b></span></div>
   </div>
   <div class="stampList">${stamps.map(loc=>{
     const rec=profile.stamps[loc.id];
     return `<button class="journalSpot${rec?' visited':''}" data-act="show:${loc.id}" title="在地图中查看${loc.name}">
     <div class="stampArt">${rec?icon('medal',32):two(loc.stamp)}</div>
     <div><small>${loc.title}</small><h3>${loc.name}</h3><p>${rec?'<time class="clock">'+dayTime(rec)+'</time>　'+WEATHERS[rec.weather]:'查看地点'}</p></div>
     ${icon('right',16)}</button>`;
    }).join('')}</div>
   <div class="records">${g.s.laps.map((l,i)=>l.name+'　'+(laps[i]?timeLabel(laps[i]):'暂无纪录')).join('　　 ')}</div>`;
 }else{
   const list=album.photos;
   const desc='点击照片可预览和另存。'+(album.volatile.size?' 有照片仅在本次运行中可用，请及时另存。':'');
   content=list.length?`<div class="albumHead">${desc}</div><div class="gridPhotos">${list.map((o,i)=>`<button type="button" class="photoTile" data-act="view:${i}"><img src="${safe(o.src)}" loading="lazy" alt="${safe(o.title)}"><div><b>${safe(o.title)}</b><small>${safe(o.note)}</small></div></button>`).join('')}</div>`:
    `<div class="emptyAlbum">${icon('camera',55)}<h3>把喜欢的风景装进相册</h3><p>漫游时按 P 打开相机，再按 Enter 拍摄。</p>${action('resume','compass','去校园看看')}</div>`;
 }
 return panel('journalPanel','漫游手记','journal',
 `<div class="journalBody scroll" id="journal">${content}</div>`,
 `<div class="tabs">${tabs.map((t,i)=>action('tab:'+i,'',t,i===tab?'active':'')).join('')}</div>`);
}
export function lightbox(photo,n,count){
 const top=`<header><div><h3>${safe(photo.title)}</h3><span>${safe(photo.note)}</span></div>
 ${btn('back','close','返回相册','circle')}</header>`;
 return `<section class="lightbox" aria-label="查看照片" role="dialog" aria-modal="true">${top}
  <div class="photoBig">${btn('prevPhoto','left','上一张')}<img id="bigPic" src="${safe(photo.src)}" alt="${safe(photo.title)}">${btn('nextPhoto','right','下一张')}</div>
  <footer><div>${two(n+1)}　/　${two(count)}</div><div id="photoOp">
  ${action('delete','trash','删除','glass')+action('download','down','另存照片','glass')}</div></footer></section>`;
}


