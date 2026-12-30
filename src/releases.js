// Shared by the first-run notice and every entry in the update history.
export const author={
 credit:'Made By ChenJH',email:'csspingpong@hotmail.com',
 repository:'https://github.com/csspingpong-code/Yun-HNUST'
};

// Newest first. Only publish wording provided by the author. Rebuilding
// the game does not add an entry or reset the version acknowledgement.
export const releases=[
 {
  version:'1.2.1',date:'2026-12-29',
  message:'新增了小蓝模型；优化了五教建模；优化了东门外场景；新增了锦熙楼模型；修复了一些问题。'
 },
 {
  version:'1.2',date:'2026-12-29',
  message:'新增了小蓝模型；优化了五教建模；优化了东门外场景；新增了锦熙楼模型。'
 },
 {
  version:'1.1',date:'2026-12-28',
  message:'修复了一些问题，优化了性能表现。'
 },
 {
  version:'1.0',date:'2026-12-27',
  message:`欢迎大家体验云科大！也欢迎大家多多分享！
目前仅有北校区还原较好，后续会发布新版本持续优化的QAQ。
也欢迎大家找bug提出意见，此为第一个版本请多多见谅`
 }
];

// Separate from the save format and the album. Opening an old copy must
// not reset the acknowledgement for a newer version.
const key=version=>'moonlake.updates.'+version;
const memory=new Set();
export function hasSeenRelease(version=releases[0].version){
 if(memory.has(version))return true;
 for(const store of ['localStorage','sessionStorage']){
  try{if(globalThis[store].getItem(key(version))==='1')return true}catch{}
 }
 return false;
}
export function markReleaseSeen(version=releases[0].version){
 memory.add(version);
 for(const store of ['localStorage','sessionStorage']){
  try{globalThis[store].setItem(key(version),'1');return}catch{}
 }
}
