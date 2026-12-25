// Game rules. A save stores progression only, so a new session starts safely on the farm.
const saveKey='sunbay-save-1.0';
const defaults={cash:0,bag:[0,0,0],seeds:[null,null,null,null],stamps:[0],owned:[0,1],look:0,orders:0,best:0,
 stats:{sown:0,harvested:0,delivered:0,photos:0,races:0,outfits:0,caught:0,hunts:0,games:0},taskAwards:[],
 gear:0,tools:[0,1],accessory:0,extras:[0,1],fish:[0,0,0,0],hunt:null,bestPairs:0,
 settings:{camera:.0068,tilt:.005,steering:1,move:1,joystick:1}};
let save=JSON.parse(JSON.stringify(defaults)),canSave=true;
try{
 const prev=JSON.parse(localStorage.getItem(saveKey));
 if(prev&&prev.seeds?.length===4&&prev.bag?.length===3&&clothes[prev.look]&&Array.isArray(prev.owned)&&Array.isArray(prev.stamps))Object.assign(save,prev);
}catch{canSave=false}
function normalizeSave(){
 save.stats=Object.assign({},defaults.stats,save.stats||{});
 save.stats.delivered=max(save.stats.delivered,save.orders||0);
 if(save.orders||save.bag.some(Boolean))save.stats.harvested=max(1,save.stats.harvested);
 if(save.stats.harvested||save.seeds.some(Boolean))save.stats.sown=max(1,save.stats.sown);
 save.stats.races=max(save.stats.races,save.best?1:0);
 save.stats.outfits=max(save.stats.outfits,max(0,(save.owned||[]).length-2));
 save.stats.photos=max(0,save.stats.photos||0);
 save.settings=Object.assign({},defaults.settings,save.settings||{});
 save.settings.camera=clamp(+save.settings.camera||defaults.settings.camera,.002,.014);
 save.settings.tilt=clamp(+save.settings.tilt||defaults.settings.tilt,.002,.011);
 save.settings.steering=clamp(+save.settings.steering||1,.55,1.7);
 save.settings.move=clamp(+save.settings.move||1,.7,1.35);
 save.settings.joystick=clamp(+save.settings.joystick||1,.7,1.35);
 save.taskAwards=Array.isArray(save.taskAwards)?save.taskAwards:[];
 for(const [slot,bag,catalog] of [['gear','tools',gear],['accessory','extras',accessories]]){
  const owned=Array.isArray(save[bag])?save[bag]:[];
  save[bag]=[...new Set([...defaults[bag],...owned.filter(id=>catalog[id])])];
  if(!save[bag].includes(save[slot]))save[slot]=0
 }
 if(!Array.isArray(save.hunt)||!save.hunt.length||!save.hunt.every(id=>caches[id]))save.hunt=null;
 loadFriends();
}
normalizeSave();
function storeGame(){
 try{localStorage.setItem(saveKey,JSON.stringify(save))}catch{canSave=false}
}
const keys=new Set(),P={x:places[0].x,y:.063,z:places[0].z,a:3.34,walking:false,phase:0};
const V={x:0,y:.066,z:-28,a:0,v:0,pitch:0,vy:0,wing:0,flying:false,boost:false};
let driving=false,yaw=.39,tilt=.37,zoom=1,drag=null,modal='',photo=false,sunset=0;
let race=null,now=0,elapsed=0,stampTime=0,joy={x:0,y:0},action=null,plotChoice=null,pose=0,toastEnd=0,initial=true;
let targets=[],touchedBoost=false,cam=null,aim=null;
const total=()=>save.bag.reduce((a,b)=>a+b,0);
const value=()=>save.bag.reduce((a,b,i)=>a+b*crops[i].price,0);
const here=()=>driving?V:P;
const dist=(p,a)=>hypot(p.x-a.x,p.z-a.z);
function nearPlace(p){return area().stops.map(i=>places[i]).reduce((a,b)=>dist(p,a)<dist(p,b)?a:b)}
function txt(id,t){const e=el(id);if(e.textContent!==String(t))e.textContent=t}
function vis(id,on){const e=el(id);if(e.hidden===on)e.hidden=!on}
function keyLabel(id,key,label){let elmt=el(id);if(elmt.dataset.label!==label){elmt.dataset.label=label;elmt.innerHTML='<kbd>'+key+'</kbd>'+label}}
function toast(s,len=2.7){txt('toast',s);vis('toast',true);toastEnd=elapsed+len}
function updateStats(){txt('money',save.cash);txt('bag',total());txt('seals',save.stamps.length+'/'+places.length)}
function reward(n){save.cash+=n;updateStats();storeGame()}
function timeLeft(q){return q?max(0,Math.ceil(crops[q.id].seconds-(Date.now()-q.when)/1000)):0}

const taskDefs=[
 {id:'sow',title:'播下第一颗种子',desc:'在柑橘农场的菜地播种一次',reward:5,done:()=>save.stats.sown>=1,progress:()=>save.stats.sown?'1/1':'0/1'},
 {id:'harvest',title:'收获自己的蔬菜',desc:'等待成熟后收获一份作物',reward:8,done:()=>save.stats.harvested>=1,progress:()=>save.stats.harvested?'1/1':'0/1'},
 {id:'delivery',title:'把新鲜蔬菜送到咖啡馆',desc:'在薄荷咖啡馆完成一次交货',reward:12,done:()=>save.stats.delivered>=1,progress:()=>save.stats.delivered?'1/1':'0/1'},
 {id:'stamps',title:'走遍晴湾',desc:'收集本岛五枚印章',reward:15,done:()=>homeStampCount()===5,progress:()=>homeStampCount()+'/5'},
 {id:'outfit',title:'换一套喜欢的装扮',desc:'在旅行衣橱解锁一套新服装',reward:10,done:()=>save.owned.length>=3,progress:()=>min(max(0,save.owned.length-2),1)+'/1'},
 {id:'photo',title:'留下晴湾明信片',desc:'保存一张自己的晴湾照片',reward:10,done:()=>save.stats.photos>=1,progress:()=>save.stats.photos?'1/1':'0/1'},
  {id:'race',title:'完成海风环岛赛',desc:'驾驶跑车通过八道拱门',reward:20,done:()=>save.stats.races>=1,progress:()=>save.stats.races?'1/1':'0/1'},
  {id:'voyage',title:'群岛旅行家',desc:'收集四座岛的全部印章',reward:35,done:()=>save.stamps.length===places.length,progress:()=>save.stamps.length+'/'+places.length}
];
function syncTasks(silent=false){
 let changed=false,completed=[];
 for(const q of taskDefs)if(q.done()&&!save.taskAwards.includes(q.id)){
  save.taskAwards.push(q.id);save.cash+=q.reward;changed=true;completed.push(q)
 }
 if(changed){updateStats();storeGame();if(!silent)toast('任务完成：'+completed.map(q=>q.title).join('、')+' · 奖励 '+completed.reduce((n,q)=>n+q.reward,0)+' 金币',4)}
 return changed
}
function activeTask(){return taskDefs.find(q=>!save.taskAwards.includes(q.id))||{id:'free',title:'自由探索',desc:'任务手册已完成，晴湾仍然欢迎你',reward:0,progress:()=>''}}
function objectivePlace(){
 const q=activeTask();
 if(q.id==='sow'||q.id==='harvest')return 0;
  if(q.id==='delivery')return total()?1:0;
  if(q.id==='stamps'||q.id==='voyage')return places.findIndex((p,i)=>!save.stamps.includes(i));
 if(q.id==='photo')return 2;
 return -1;
}
function objectivePoint(){
 if(pinned!==null)return places[pinned];
 if(treasure())return trackedTreasure()||null;
 if(island)return nearPlace(here());
 const i=objectivePlace();
 if(i>=0&&islandOf(i)===island)return places[i];
 if(activeTask().id==='race')return {x:0,z:-50,short:'环岛赛',ink:'#e58638',iso:0};
 return null;
}
function objectiveText(){
 const q=activeTask(),target=objectivePlace();
 if(q.id==='sow')return '在农场菜地播种，开启晴湾生活';
 if(q.id==='harvest')return '回到农场收获成熟的蔬菜';
 if(q.id==='delivery')return total()?'送到薄荷咖啡馆，赚 '+value()+' 金币':'先在农场收获一份蔬菜';
 if(q.id==='stamps')return target>=0?'前往「'+places[target].name+'」收集旅行印章':'五枚印章已收齐';
 if(q.id==='outfit')return '打开衣橱，解锁一套喜欢的装扮';
 if(q.id==='photo')return '去白帆沙滩拍一张明信片';
 if(q.id==='race')return '前往南边起跑线，完成环岛赛';
 if(q.id==='voyage'&&target>=0)return '去'+islands[islandOf(target)].name+' · '+places[target].name;
 if(q.id==='free')return '任务手册已完成，去海边拍照或自由驾驶吧';
 return q.desc;
}
function closestField(){
 if(island)return -1;
 const list=plots.map(([x,z],i)=>({i,d:hypot(x-P.x,z-P.z)})).sort((a,b)=>a.d-b.d);
 if(list[0].d>3.66){plotChoice=null;return -1}
 if(plotChoice!==null&&list.some(x=>x.i===plotChoice&&x.d<5.55))return plotChoice;
 return list[0].i
}
function interact(){
 if(modal||photo||!action)return;
 switch(action.type){
  case 'field':return field(action.i);
  case 'sell':return shop();
  case 'npc':return talk(action.i);
  case 'activity':return playActivity();
  case 'chest':return openChest();
  case 'race':return raceConfirm();
 }
}
function changePlot(){
 if(driving)return;
 const i=closestField();if(i<0)return;
 for(let k=1;k<=4;k++){
  let j=(i+k)%4;let [x,z]=plots[j];if(hypot(P.x-x,P.z-z)<5.55){plotChoice=j;refresh();break}
 }
}
function collect(i){
 let q=save.seeds[i];if(!q||timeLeft(q)>0)return;
 save.bag[q.id]++;save.seeds[i]=null;save.stats.harvested++;pose=.48;toast('收获了 1 份'+crops[q.id].name+'，可以送去咖啡馆');updateStats();storeGame();syncTasks()
}
function field(i){
 const q=save.seeds[i];
 if(q){
  if(!timeLeft(q))return collect(i);
  panel('第 '+(i+1)+' 块菜地','<p>'+crops[q.id].name+'正在生长，预计还要 '+timeLeft(q)+' 秒。可以先照料其他地块。</p><button class="primary" id="other">看看下一块地</button>');
  el('other').onclick=()=>{closePanel();changePlot()};return;
 }
 panel('播种 · 第 '+(i+1)+' 块地','<p>种子免费。每块地收获一份，交给咖啡馆换金币。</p>'+crops.map((c,i)=>'<button class="item" data-seed="'+i+'"><span class="swatch" style="--col:#'+c.color.toString(16).padStart(6,'0')+'"></span><span><strong>'+c.name+'</strong><small>'+c.seconds+' 秒成熟</small></span><b>'+c.price+' 金币</b></button>').join(''));
 el('body').querySelectorAll('[data-seed]').forEach(b=>b.onclick=()=>{
   let id=+b.dataset.seed;save.seeds[i]={id,when:Date.now()};save.stats.sown++;storeGame();pose=.55;plotChoice=i;closePanel();syncTasks();
  toast(crops[id].name+'已播种，可以开车去逛逛')
 })
}
function shop(){
 const sum=value(),count=total();
 panel('薄荷咖啡馆 · 阿葵','<p>'+(sum?'我正缺今天的鲜蔬。你带来的这些，我都收下啦！':'欢迎来喝杯薄荷茶。农场有四块地，我每天都收新鲜的蔬菜。')+'</p>'+
  '<div class="hint">'+crops.map((c,i)=>c.name+' × '+save.bag[i]).join('　')+'</div>'+
   (sum?'<button id="sell" class="primary">送出 '+count+' 份蔬菜 · 收取 '+sum+' 金币</button>':'<button id="home" class="primary">回农场播种</button>')+
   '<button class="lite" id="chatCafe">和阿葵聊聊 · 居民委托</button>');
 el('chatCafe').onclick=()=>talk(1);
 if(sum)el('sell').onclick=()=>{
   if(!total())return;
   save.bag=[0,0,0];save.orders++;save.stats.delivered++;reward(sum);syncTasks();closePanel();toast('送货完成，到账 '+sum+' 金币'+(save.cash>=20?' · 可以看看衣橱了':''),3.7)
 };
 else el('home').onclick=()=>travel(0)
}
function panel(title,html,css='info'){
 modal=css;el('modal').className=css;txt('title',title);el('body').innerHTML=html;
 el('sheet').scrollTop=0;vis('modal',true);vis('hud',false);clearControls();el('close').focus({preventScroll:true})
}
function closePanel(){
 modal='';vis('modal',false);vis('hud',!photo);clearControls();refresh()
}
const wardrobe={
 look:{title:'套装',items:clothes,owned:'owned'},
 accessory:{title:'配饰',items:accessories,owned:'extras'},
 gear:{title:'装备',items:gear,owned:'tools'}
};
let preview={};
function showCloset(slot='look',choice=save[slot]){
 if(race){toast('先完成这一圈，再去换装吧');return}
 if(driving&&V.y>.17){toast('请先把车停回地面');return}
 preview={look:save.look,accessory:save.accessory,gear:save.gear,[slot]:choice};
 const {title,items,owned}=wardrobe[slot],inventory=save[owned],s=items[choice],own=inventory.includes(choice);
 const label=own?(choice===0&&slot!=='look'?'卸下'+title:'穿戴'+title):save.cash<s.cost?'还差 '+(s.cost-save.cash)+' 金币':'解锁并穿戴 · '+s.cost+' 金币';
 panel('旅行衣橱',`<div class="row">${Object.entries(wardrobe).map(([k,v])=>`<button class="${k===slot?'primary':'lite'}" data-tab="${k}">${v.title}</button>`).join('')}</div>
  <div class="looklist">${items.map((c,i)=>`<button class="item ${i===choice?'sel':''}" data-look="${i}"><span class="swatch" style="--col:#${(c.color||c.top).toString(16).padStart(6,'0')}"></span><span><strong>${c.name}</strong><small>${save[slot]===i?'已穿戴':inventory.includes(i)?'已拥有':c.cost+' 金币'}</small></span></button>`).join('')}</div>
  <div class="hint">${s.desc||'可与其他栏位独立搭配。'}<br><b>余额 ${save.cash} 金币</b></div>
  <button id="wear" class="primary" ${!own&&save.cash<s.cost?'disabled':''}>${label}</button>`,'outfits');
 el('body').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showCloset(b.dataset.tab));
 el('body').querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>showCloset(slot,+b.dataset.look));
 el('wear').onclick=()=>{
  if(!inventory.includes(choice)){if(save.cash<s.cost)return;save.cash-=s.cost;inventory.push(choice)}
  save[slot]=choice;if(slot==='look')save.stats.outfits++;
  storeGame();syncTasks();closePanel();updateStats();toast('已切换 · '+s.name)
 }
}
function showGuide(){
 panel('今天，想去哪里？','<p><b>群岛旅行</b>　按 M 去珊瑚渔港钓鱼、松雾森林寻宝、星灯夜市翻牌。下船后按 E 和居民聊天，按 G 玩当地游戏。</p>'+
  '<p><b>居民委托</b>　按 J 打开居民委托，拜访、接取，达成目标后找本人交付。按 B 挑装备，按 C 试穿套装和配饰。</p>'+
  '<p><b>农场送货</b>　靠近菜地按 E 播种、收获。按 R 上车，沿起始方向直行，到十字路口的薄荷咖啡馆按 E 交货。</p>'+
 '<p><b>自由旅行</b>　WASD 或方向键移动，拖动画面环顾，滚轮拉近拉远。Shift 加速。车停稳后按 R 下车，走远后再按 R 可以召车。</p>'+
 '<p><b>飞车</b>　开车时按 F 展翼，再按一次降落。沿直路飞跃橙色跳台，或在地图中开始环岛计时赛。比赛时有转向辅助，松开油门减速。</p>'+
 '<p><b>生活</b>　按 C 换装，M 旅行，P 拍照和切换日落。Esc 退出面板。触屏用左下摇杆，长按加速键。</p>'+
 '<div class="hint">'+(canSave?'金币、衣橱、菜地、旅行印章和最快成绩保存在当前浏览器。重新打开会回到农场。':'当前环境限制了存储，本次游玩进度仅在页面打开时有效。')+'</div><button class="primary" id="okay">继续探索</button>');
 el('okay').onclick=closePanel
}
function showTasks(){
 if(race){toast('先完成比赛或退出，再拜访居民吧');return}
 syncTasks(true);
 const ready=stories.filter((s,i)=>errand(i).ready).length;
 panel('任务手册','<div class="row"><button class="primary">旅行任务</button><button class="lite" id="friendTasks">居民委托'+(ready?' · '+ready+' 可交付':'')+'</button></div><p>旅行任务完成后自动发奖，居民委托请找本人交付。</p><div class="tasklist">'+taskDefs.map(q=>{
  const done=save.taskAwards.includes(q.id);
  return '<div class="taskRow '+(done?'done':'')+'"><span class="taskIcon">'+(done?'✓':'·')+'</span><span><strong>'+q.title+'</strong><small>'+q.desc+' · '+q.progress()+'</small></span><span class="taskReward">'+(done?'已完成':'+'+q.reward+' 金币')+'</span></div>'
 }).join('')+'</div><div class="hint">当前目标：<b>'+activeTask().title+'</b><br>'+objectiveText()+'</div><button class="primary" id="taskMap">查看目标地图</button>');
 el('taskMap').onclick=showMap;el('friendTasks').onclick=friendBoard
}
function openJob(){
 if(island&&errand(area().people[0]).ready&&pinned===null&&!treasure())visit(area().people[0]);
 else showTasks()
}
function showSettings(){
 const s=save.settings;
 const formats={camera:x=>(x*1000).toFixed(1)+'‰',tilt:x=>(x*1000).toFixed(1)+'‰',steering:x=>x.toFixed(2),move:x=>x.toFixed(2),joystick:x=>x.toFixed(2)};
 panel('操作设置','<p>调整后会立即生效，并保存在当前浏览器。键盘、鼠标和触屏会使用同一套移动与转向参数。</p>'+[
  ['camera','镜头拖动灵敏度',s.camera,.002,.014,.0001],
  ['tilt','镜头上下灵敏度',s.tilt,.002,.011,.0001],
  ['steering','车辆转向灵敏度',s.steering,.55,1.7,.05],
  ['move','步行速度',s.move,.7,1.35,.05],
  ['joystick','摇杆响应',s.joystick,.7,1.35,.05]
 ].map(([id,label,value,minV,maxV,step])=>'<div class="setting"><label for="set_'+id+'">'+label+'<output id="out_'+id+'">'+formats[id](value)+'</output></label><input id="set_'+id+'" type="range" min="'+minV+'" max="'+maxV+'" step="'+step+'" value="'+value+'"></div>').join('')+'<button id="resetSettings" class="lite wide">恢复默认</button>');
 for(const id of Object.keys(formats)){const input=el('set_'+id),out=el('out_'+id);input.oninput=()=>{s[id]=+input.value;out.textContent=formats[id](s[id]);storeGame()}}
 el('resetSettings').onclick=()=>{Object.assign(s,defaults.settings);showSettings()}
}
function showMap(){
 if(race){toast('计时中，退出比赛后就能传送');return}
 const a=area();
 panel(a.name+' · 群岛地图',
  '<div class="subhead">乘船去别的岛　·　免费往返</div><div class="ferries">'+islands.filter(b=>b!==a).map(b=>{
   const p=places[b.stops[0]];
   return `<button style="--isle:${p.ink}" data-to="${p.iso}"><b>${b.name} ›</b><small>${b.game}</small></button>`
  }).join('')+'</div><div class="split"><canvas aria-label="岛上位置图" id="atlas" width="740" height="740"></canvas><div id="stops">'+
  a.stops.map(i=>{
   const p=places[i];
   return `<div class="stop"><button data-to="${i}" class="item"><span class="swatch" style="--col:${p.ink}">${i+1}</span><span><strong>${p.name}${save.stamps.includes(i)?' ✓':''}</strong><small>${p.note}</small></span><b>前往</b></button><button class="pin" data-pin="${i}">${i===pinned?'取消':'导航'}</button></div>`
  }).join('')+'<div class="local">'+a.people.map(i=>`<button data-visit="${i}">找${npcs[i].name}聊聊</button>`).join('')+'</div></div></div>'+
  '<div class="hint">'+(pinned!==null?'导航至 '+places[pinned].name:island?a.game+' · '+places[a.stops[0]].note:objectiveText())+'　·　首次到访 +5 金币</div><div class="row"><button id="toRace" class="primary">本岛环岛赛</button><button id="toHouse" class="lite">回家 · 车辆归位</button></div>','map');
 drawMap(el('atlas'),true);
 el('body').querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>travel(+b.dataset.to));
 el('body').querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{pinned=pinned===+b.dataset.pin?null:+b.dataset.pin;closePanel()});
 el('body').querySelectorAll('[data-visit]').forEach(b=>b.onclick=()=>visit(+b.dataset.visit));
 el('toRace').onclick=raceConfirm;el('toHouse').onclick=()=>travel(0)
}
function visit(i){
 const n=npcs[i];
 travel(stories[i].home);
 if(!island){
  const [x,z]=[[-8.65,-30.1],[3.55,-2.3],[54.82,1.32]][i];
  Object.assign(P,{x,z});
 }
 yaw=P.a=atan2(n.x-P.x,n.z-P.z);checkStamps();refresh();drawScene();talk(i)
}
function relocateCar(x,z,a){
 Object.assign(V,{x,z,a,v:0,y:.066,pitch:0,wing:0,flying:false,vy:0,boost:false})
}
function travel(i){
 const p=places[i];closePanel();race=null;plotChoice=null;initial=false;
 changeIsland(islandOf(i));
 let spawn=p.car||[[0,-28,0],[0,-8,0],[49.5,-9.9,0],[.3,44,0],[-49.4,-3.53,0]][i];
 relocateCar(...spawn);Object.assign(P,{x:p.x,z:p.z,y:.064,a:p.a,walking:false});
 driving=false;yaw=p.a;tilt=.3;zoom=1;toast(p.name+' · '+p.note);checkStamps();refresh();resizeNeeded=true
}
function raceConfirm(){
 panel('海风环岛赛','<p>从格子线出发，沿环岛公路穿过 8 座金色拱门。按住 W 或推摇杆前进，弯道有方向辅助，Shift 冲刺。用 A 和 D 切换内外侧车道，穿过蓝色小圈可减时 0.5 秒。比赛中不能飞行。</p>'+
 '<div class="hint">完赛奖励 25 金币　·　'+(save.best?'个人最好 '+save.best.toFixed(2)+' 秒':'还没有成绩')+'</div><button class="primary" id="startRace">坐上跑车，准备出发</button>');
 el('startRace').onclick=()=>{
  closePanel();changeIsland(0);relocateCar(0,-R,PI/2);driving=true;initial=false;race={time:0,gate:1,running:false,rings:0};yaw=PI/2;tilt=.31;zoom=1;toast('按住前进起跑，蓝圈可减时',2.6)
 }
}
function gatePoint(i){return {x:R*sin(i*PI/4),z:-R*cos(i*PI/4)}}
function raceEnd(){
 let rings=race.rings,t=max(.01,race.time-rings*.5);race=null;V.v=0;
 const pb=!save.best||t<save.best;if(pb)save.best=t;
 save.stats.races++;reward(25);syncTasks();
 panel(pb?'新的环岛纪录！':'完成环岛赛','<p>8 道拱门全部通过，穿过 '+rings+' 个蓝圈，减时 '+(rings*.5).toFixed(1)+' 秒。最终成绩 <b>'+t.toFixed(2)+' 秒</b>，个人最好 '+save.best.toFixed(2)+' 秒。</p><div class="hint">比赛奖金 25 金币已收好。</div><div class="row"><button class="primary" id="again">再跑一圈</button><button id="finish">继续逛岛</button></div>');
 el('again').onclick=raceConfirm;el('finish').onclick=closePanel
}
function checkStamps(){
 const p=here();
 if(p.y>3.4||race)return;
 if(pinned!==null&&dist(p,places[pinned])<3.5){toast('已到达 '+places[pinned].name);pinned=null}
 for(const i of area().stops)if(!save.stamps.includes(i)&&dist(p,places[i])<7.5){
   save.stamps.push(i);save.stats.visits=(save.stats.visits||0)+1;reward(5);syncTasks();toast('收集「'+places[i].name+'」印章 +5'+(save.stamps.length===places.length?' · 群岛打卡完成！':''),3.4)
  }
}
function setSunset(value){
 sunset=value;document.body.classList.toggle('dusk',!!sunset);
 txt('dusk',sunset?(island===3?'切换夜景':'切换晴天'):'切换日落')
}
function togglePhoto(on){if(modal||race)return;photo=on;vis('hud',!on);vis('capture',on);setSunset(sunset);clearControls()}
function download(){
 save.stats.photos++;storeGame();syncTasks();
 drawScene();const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;
 const g=out.getContext('2d'),sky=g.createLinearGradient(0,0,0,out.height);
 (sunset?['#827fc7','#ffb2a6','#ffdaaa','#fff0be']:island===3?['#19183f','#68528a','#ff9787']:['#61befc','#94deff','#d3f2ff','#fffae2']).forEach((s,i)=>sky.addColorStop((island===3&&!sunset?[0,.27,.6]:[0,.18,.35,.6])[i],s));
 g.fillStyle=sky;g.fillRect(0,0,out.width,out.height);g.drawImage(canvas,0,0);
 const data=out.toDataURL('image/png');
 panel('晴湾明信片','<img id="card" alt="当前视角的晴湾照片" style="width:100%;max-height:51vh;object-fit:contain;border-radius:12px;user-select:auto"><p>点击下载，也可以右键或长按照片保存。</p><button id="getPicture" class="primary">下载 PNG</button>');
 el('card').src=data;
 el('getPicture').onclick=()=>{
  const a=document.createElement('a');a.download='Sunbay-'+Date.now()+'.png';
  const bytes=atob(data.slice(data.indexOf(',')+1));
  const url=URL.createObjectURL(new Blob([Uint8Array.from(bytes,x=>x.charCodeAt(0))],{type:'image/png'}));
  a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)
 }
}
// Collisions use expanded rectangles and a round coastline. Test the two axes separately to allow sliding.
function valid(x,z,r,y=0){
 if(hypot(x,z)>area().radius-.05-r)return false;
 for(const o of solids)if(y<o.h&&abs(o.x-x)<o.w+r&&abs(o.z-z)<o.d+r)return false;
 if(y<1.3)for(const i of area().people){const n=npcs[i];if(hypot(x-n.x,z-n.z)<r+.32)return false}
 return true
}
function ground(x,z){return !island&&z>17&&z<24&&abs(x)<3?.126+(z-17)*.30:.064}
function ride(){
 if(modal||photo)return;
 if(race){toast('比赛时请留在车内');return}
 if(driving){
  if(V.flying||V.y>.25){toast('先降落到平地再下车');return}
  if(abs(V.v)>2){V.v=0;toast('已刹车，再按一次下车');return}
  for(let a of [-PI/2,PI/2,PI,0]){
   let d=abs(sin(a))>.1?1.83:2.58,x=V.x+sin(a+V.a)*d,z=V.z+cos(a+V.a)*d;
   if(valid(x,z,.34)){Object.assign(P,{x,z,a:V.a,y:ground(x,z),walking:false});V.v=0;driving=false;tilt=.36;plotChoice=null;return}
  }
  toast('两边太挤，往前挪一点再下车');return
 }
 if(dist(P,V)>6.35){
  let ok=false;
  for(let d of [3.9,5.2,2.98])for(let i=0;i<12&&!ok;i++){
   let a=yaw+i*PI/6,x=P.x+d*sin(a),z=P.z+d*cos(a);
   if(valid(x,z,1.69)&&ground(x,z)<.1){relocateCar(x,z,yaw);ok=true}
  }
  toast(ok?'跑车到了，再按一次上车':'这里太窄，去空旷一点的地方叫车');return
 }
 initial=false;driving=true;yaw=V.a;plotChoice=null;tilt=.29;zoom=1;toast(area().name+' · F 展翼飞行')
}
function wing(){
 if(!driving||modal||photo)return;
 if(race){toast('计时赛只能在路上跑');return}
 V.flying=!V.flying;V.vy=0;
 toast(V.flying?'机翼展开，自动爬升 · 再按 F 降落':'正在寻找安全落点')
}
function stepPlayer(dt,forward,side,boost){
 let speed=(boost?9:5.5)*save.settings.move*(save.gear===4?1.25:1),a=clamp(hypot(forward,side),0,1);
 P.walking=a>.06;
 if(P.walking){
  initial=false;let heading=yaw+atan2(side,forward);
  let dx=sin(heading)*dt*speed*a,dz=cos(heading)*dt*speed*a;
  const test=(x,z)=>{
   let xx=(x-V.x)*cos(V.a)-(z-V.z)*sin(V.a),zz=(x-V.x)*sin(V.a)+(z-V.z)*cos(V.a);
   return valid(x,z,.265)&&!(abs(xx)<1.26&&abs(zz)<2.17)&&ground(x,z)-P.y<.31
  };
  if(test(P.x+dx,P.z))P.x+=dx;
  if(test(P.x,P.z+dz))P.z+=dz;
  P.a+=angle(P.a,heading)*min(1,dt*15);P.phase+=dt*(boost?16:11);
  if(plotChoice!==null&&hypot(P.x-plots[plotChoice][0],P.z-plots[plotChoice][1])>3.25)plotChoice=null
 }
 P.y=max(ground(P.x,P.z),P.y-dt*7);
 if(!island&&P.x< -4&&P.x> -8.02&&P.z> -29.84&&P.z< -25.83)P.y=.266
}
function stepCar(dt,forward,steer,boost){
 if(boost&&forward===0)forward=1;
 const limit=boost?32:20;
 let target=forward>0?limit*forward:forward*8;
 const rate=forward*V.v<0?33:forward?boost?22:13:16;
 V.v+=clamp(target-V.v,-rate*dt,rate*dt);V.boost=boost&&V.v>8;
 const v=abs(V.v),r=hypot(V.x,V.z);
 if(race){
  if(forward>0)race.running=true;
  if(race.running)race.time+=dt;
  let theta=atan2(V.x,-V.z),desired=PI/2-theta+clamp((R-r)*.28,-.97,.97);
  if(v>.1)V.a+=clamp(angle(V.a,desired),-1,1)*dt*5.4;
  if(abs(R-r)>8){
   const last=gatePoint(race.gate-1);relocateCar(last.x,last.z,PI/2-(race.gate-1)*PI/4);race.time+=1.5;
   toast('回到上一道门 · 加时 1.5 秒',1.4)
  }
 }
 V.a+=steer*dt*(V.flying?1.49:1.94)*save.settings.steering*min(1,v/3+.14)*(V.v<-.1?-1:1);
 let dx=sin(V.a)*V.v*dt,dz=cos(V.a)*V.v*dt;
 const test=(x,z)=>valid(x,z,1.025,V.y-.05)&&(V.flying||ground(x,z)<V.y+.41);
 let moved=false;
 if(test(V.x+dx,V.z)){V.x+=dx;moved=abs(dx)>.001}
 if(test(V.x,V.z+dz)){V.z+=dz;moved=moved||abs(dz)>.001}
 if(!moved&&v>.25)V.v*=.71;
 let g=ground(V.x,V.z);
 if(V.flying){
  V.vy=0;V.y=min(18.5,V.y+dt*7.5);V.pitch=lerp(V.pitch,V.y<18?.18:0,dt*6)
 }else{
  if(V.y>g+.005||V.vy>0){
   if(V.wing>.1)V.vy=-6.48;
   else V.vy-=dt*14.6;
   let nextY=max(g,V.y+dt*V.vy);
   if(!valid(V.x,V.z,1.025,nextY-.05)&&V.y>1){
    V.flying=true;V.vy=0;toast('下方有障碍，请移到空地再降落')
   }else V.y=nextY;
   V.pitch=lerp(V.pitch,clamp(V.vy*.026,-.19,.16),dt*5.3)
  }
  if(V.y<=g+.01){
   V.y=g;V.vy=0;V.pitch=lerp(V.pitch,g>.12?.275*cos(V.a):0,dt*13);
   if(g>1.94&&dz>0&&V.v>5){V.vy=V.v*.321;V.y+=.024}
  }
 }
 V.wing=clamp(V.wing+dt*(V.flying?2.8:V.y>.25&&V.wing>.1?0:-3),0,1);
 if(!drag&&!photo)yaw+=angle(yaw,V.a)*min(1,dt*(v>1?5:.88));
 if(race&&dist(V,gatePoint(race.gate))<5.82){
  const turn=race.gate*PI/4,radius=hypot(V.x,V.z);
  if(V.x*cos(turn)+V.z*sin(turn)>=0&&V.v>0){
   if(abs(radius-(R+(race.gate%2?-2.54:2.54)))<1.3){race.rings++;toast('命中蓝圈 · 减时 0.5 秒',.71)}
   race.gate++;if(race.gate===9)raceEnd()
  }
 }
}
function refresh(){
 const a=here(),p=nearPlace(a),f=driving?-1:closestField();
 const q=treasure(),canPlay=island&&!driving&&dist(a,p)<=5;
 let s='',i=area().people.find(j=>dist(P,npcs[j])<2.4);
 action=null;
 if(!race&&a.y<3){
   if(q&&!driving&&dist(a,q)<=2.9){
    action={type:'chest'};s='打开宝箱'
   }else if(i!==undefined&&!driving){
    action={type:'npc',i};s=errand(i).ready?'向'+npcs[i].name+'交付':'和'+npcs[i].name+'说话'
   }else if(canPlay){
    action={type:'activity'};s=playLabel()
  }else if(f>=0){
   action={type:'field',i:f};let seed=save.seeds[f],t=timeLeft(seed);
   s=(f+1)+' 号地 · '+(!seed?'播种':t?crops[seed.id].name+' '+t+' 秒':'收获'+crops[seed.id].name)
   }else if(!island&&hypot(a.x-3.2,a.z+2.4)<7.23){
   action={type:'sell'};s=total()?'交货 · '+value()+' 金币':'与店长交谈'
   }else if(!island&&hypot(a.x,a.z+50)<6.98){
   action={type:'race'};s='参加环岛赛'
   }
 }
 vis('cue',!!action);vis('next',action?.type==='field');if(s)keyLabel('use','E',s);
 vis('playHere',!!canPlay&&action?.type==='npc');if(canPlay)keyLabel('playHere','G',playLabel());
 vis('bar',driving);vis('fly',driving&&!race);vis('ride',!race);vis('clock',!!race);
 if(race){txt('lap',(race.running?(race.time-race.rings*.5).toFixed(1)+' s':'等待起跑')+'　'+(race.gate-1)+'/8');txt('mission','环岛赛 · 蓝圈 '+race.rings+'/8');txt('goal',race.gate%2?'下一圈在左侧 · A':'下一圈在右侧 · D')}
  else if(pinned!==null){
   txt('mission','正在导航 · '+places[pinned].name);txt('goal',Math.ceil(dist(a,places[pinned]))+' 米 · 地图可取消')
  }else if(q){
   txt('mission','森林寻宝 · '+(3-save.hunt.length)+'/3');txt('goal',q.clue+(trackedTreasure()?' · '+Math.ceil(dist(a,q))+' 米':''))
  }else if(island){
   const host=area().people[0],job=errand(host);
   txt('mission',area().name+' · '+area().game);
   txt('goal',job.ready?'找'+npcs[host].name+'交付委托 · 点击拜访':job.active?stories[host].goal+' · '+job.status:dist(a,p)<5?p.note:'前往'+p.name+' · '+Math.ceil(dist(a,p))+' 米')
  }else{
   const q=activeTask();
   txt('mission','任务 '+(save.taskAwards.length>=taskDefs.length?'已完成':'进行中')+' · '+q.title);
   txt('goal',objectiveText())
  }
 txt('region',race?'环岛公路':dist(a,p)<12?p.name:island?area().name:abs(hypot(a.x,a.z)-50)<6?'环岛公路':hypot(a.x,a.z)>61?'晴湾海岸':'晴湾小镇');
 keyLabel('ride','R',driving?'下车':dist(P,V)>6.35?'召车':'上车');
 keyLabel('fly','F',V.flying?'降落':'展翼');txt('speed',Math.round(abs(V.v)*3.6));
 if(elapsed>=toastEnd)vis('toast',false);
}
function drawMap(canvas,big){
 const c=canvas.getContext('2d'),w=canvas.width,h=w*.5,k=w/(2*area().radius+18);
 const x=a=>h+k*a,z=b=>h-k*b;
 function circ(a,b,r,col){c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,TAU);c.fill()}
 function path(ax,az,bx,bz,l,col){c.beginPath();c.moveTo(x(ax),z(az));c.lineTo(x(bx),z(bz));c.lineWidth=l;c.strokeStyle=col;c.stroke()}
 c.fillStyle='#83d4da';c.fillRect(0,0,w,w);
 circ(h,h,k*(area().radius+1),'#ffedb0');circ(h,h,area().land*k,area().color);
 if(island){
  c.fillStyle='#fff1cd';islandPaths((u,v,b,d)=>c.fillRect(x(u-b/2),z(v+d/2),b*k,d*k))
 }else{
  c.strokeStyle='#fff8df';c.lineWidth=8.1*k;c.beginPath();c.arc(h,h,k*R,0,TAU);c.stroke();
  path(0,-R,0,R,k*7.9,'#fff8df');path(-R,0,R,0,k*7.9,'#fff8df')
 }
 for(let a of solids){
  if(a.w>1){c.fillStyle='#dc9c76';c.fillRect(x(a.x-a.w),z(a.z+a.d),a.w*k*2,a.d*k*2)}
  else if(big)circ(x(a.x),z(a.z),2.12*k,a.x<-34?'#e89fa7':'#69ac70')
 }
 let a=here(),point=objectivePoint();
 if(point&&!race){
  c.setLineDash([k*2,k*1.25]);path(a.x,a.z,point.x,point.z,k*(big?1.55:1.1),'#e58638');c.setLineDash([])
 }
 c.textAlign='center';c.textBaseline='middle';c.font='bold '+(big?24:20)+'px system-ui';
 if(point&&!race)circ(x(point.x),z(point.z),big?30:17,'#ff9b21');
 for(const i of area().stops){
  const p=places[i],r=big?20:9;
  circ(x(p.x),z(p.z),r+3,'#fffefa');circ(x(p.x),z(p.z),r,p.ink);
  if(big){
   const label=(i+1)+' '+p.short,u=x(p.x),v=z(p.z)+(p.z<0?-48:48);
   c.font='bold 26px system-ui';c.lineWidth=8;c.strokeStyle='#fffefa';c.strokeText(label,u,v);c.fillStyle='#184c53';c.fillText(label,u,v)
  }
 }
 if(big&&!island){
  circ(x(0),z(-50),12,'#fffefa');circ(x(0),z(-50),9,'#e58638');c.fillStyle='#fffefa';c.font='bold 13px system-ui';c.fillText('赛',x(0),z(-50));c.fillStyle='#184c53';c.font='700 16px system-ui';c.fillText('环岛赛',x(0),z(-50)+23)
 }
 if(!driving){c.fillStyle='#ef4234';c.fillRect(x(V.x)-7,z(V.z)-9,14,18)}
 if(race){let p=gatePoint(race.gate);circ(x(p.x),z(p.z),16,'#ffb621');circ(x(p.x),z(p.z),8,'#fff')}
 c.save();c.translate(x(a.x),z(a.z));c.rotate(yaw);c.beginPath();let s=big?21:16;c.moveTo(0,-s);c.lineTo(.79*s,.79*s);c.lineTo(0,.48*s);c.lineTo(-.79*s,.79*s);c.closePath();c.fillStyle='#162e4f';c.strokeStyle='#fff';c.lineWidth=5;c.stroke();c.fill();c.restore();
 c.fillStyle='#184c53';c.font='700 '+(big?24:20)+'px system-ui';c.fillText('N',h,w*.044)
}
function drawScene(){
 start(1);
 if(!island)mill(elapsed);
 if(island===3)ferrisWheel(elapsed);
 if(treasure())drawChest(treasure(),elapsed);
 const time=Date.now();
 if(!island)for(let i=0;i<plots.length;i++)plant(i,save.seeds[i],time);
 if(action?.type==='field'&&!modal&&!photo){
  let [x,z]=plots[action.i];
  for(let i of [-1,1])for(let j of [-1,1]){box(x+i*.953,.231,z+j*.76,.064,.065,.446,0xffed86);box(x+i*.76,.231,z+j*.953,.446,.065,.064,0xffed86)}
 }
  for(const i of area().people){
   let n=npcs[i],a=dist(n,here())<4?atan2(here().x-n.x,here().z-n.z):n.a;
   person(n.x,.062,n.z,a,n.look,elapsed*1.15,false,dist(n,here())<4?.72+.28*sin(elapsed*4):0);
   if(!photo&&!modal&&dist(n,here())<10){
    const y=2.56+.1*sin(elapsed*2);
    if(errand(i).ready){cyl(n.x,y,n.z,.084,.32,0xffc03e,6,.125);ball(n.x,y-.15,n.z,.096,.09,.096,0xffc03e)}
    else ball(n.x,y,n.z,.11,.162,.11,parseInt(n.ink.slice(1),16),5,3)
   }
 }
 if(!driving&&modal!=='outfits')person(P.x,P.y,P.z,P.a,save.look,P.walking?P.phase:elapsed*2,P.walking,pose*2.27,save);
 if(modal!=='outfits')vehicle(V,driving?save:null,V.wing,V.boost);
 if(!island&&!race&&!photo&&!modal&&total()){
  let v=1.38,h=3.72+.33*sin(elapsed*2.65);
  cyl(v,h,-2.96,0,.85,0xffac11,5,.57);cyl(v,h+.84,-2.96,.57,.24,0xffde57,5,.05)
 }
 if(race){
  let pos=gatePoint(race.gate);
  group(pos.x,0,pos.z,PI/2-race.gate*PI/4,()=>{
   for(let s of [-1,1]){
    box(s*4.81,2.51,0,.385,5.12,.384,0xffb40d);
    for(let i=0;i<5;i++)box(s*4.81,i+.35,0,.395,.4,.394,cream)
   }
   box(0,5.19,0,10.09,.6,.445,0xffbc24);
   for(let i=-4;i<=4;i++)box(i,5.21,-.24,.545,.45,.136,cream)
   let side=race.gate%2?-2.54:2.54;
   for(let j=0;j<22;j++){
    const a=TAU*j/22,b=TAU*(j+1)/22;
    rod(side+1.43*cos(a),1.28+1.43*sin(a),-.17,side+1.43*cos(b),1.28+1.43*sin(b),-.17,.134,j%4?0x14deff:0xe3ffff,6)
   }
  })
 }
 if(modal==='outfits'){
  const portrait=innerWidth<=610&&innerHeight>innerWidth;
  const h=here();person(h.x,.095,h.z,yaw+PI+.24*sin(elapsed*1.48),preview.look,elapsed*2,false,0,preview);
  cam={x:h.x,y:portrait?-.22:1.21,z:h.z,yaw,pitch:.14,dist:portrait?5.25:3.95,zoom:portrait?1.72:2.04,shift:portrait?0:.84*innerWidth/innerHeight}
 }else{
  const h=here(),narrow=innerWidth/innerHeight<.87;
  cam={x:h.x,z:h.z,y:h.y+(driving?1.16:1.03),yaw,pitch:tilt+(driving&&V.flying?.245:0),dist:zoom*(driving?(V.flying?11.5:8.82):6.51)*(narrow?1.25:1),zoom:narrow?1.48:1.69};
 }
 upload(moving);render(cam,elapsed,sunset,area().radius,island===3&&!sunset)
}
function clearControls(){
 keys.clear();joy.x=joy.y=0;el('joy').firstElementChild.style.transform='none';drag=null;touchedBoost=false;el('boost').classList.remove('held');P.walking=false;V.boost=false
}
function tick(t){
 const dt=now?clamp((t-now)/1000,0,.085):0;now=t;elapsed+=dt;
 if(!modal&&!photo){
  const on=(...arr)=>arr.some(a=>keys.has(a))?1:0;
  const forward=clamp(on('KeyW','ArrowUp')-on('KeyS','ArrowDown')+joy.y,-1,1);
  const steer=clamp(on('KeyD','ArrowRight')-on('KeyA','ArrowLeft')+joy.x,-1,1);
  let boost=touchedBoost||on('ShiftLeft','ShiftRight','Space');
  let left=dt;
  while(left>0&&!modal){
   let d=min(.016,left);left-=d;
   if(driving)stepCar(d,forward,steer,!!boost);else stepPlayer(d,forward,steer,!!boost)
  }
  pose=max(0,pose-dt);checkStamps();refresh();drawMap(el('mini'),false)
 }
 if(modal==='casting')tickCast(t);
 if(!modal||modal==='outfits'||resizeNeeded){drawScene();resizeNeeded=false}
 requestAnimationFrame(tick)
}
let resizeNeeded=true;
window.addEventListener('resize',()=>{resizeNeeded=true});
window.addEventListener('blur',clearControls);
document.addEventListener('visibilitychange',()=>{now=0;clearControls()});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 const k=e.code;if(k==='Escape'){if(modal)closePanel();else if(photo)togglePhoto(false);return}
 if(modal==='casting'&&k==='KeyE'&&!e.repeat){reel(performance.now());return}
 if(modal||photo){if(photo&&k==='KeyP'&&!e.repeat)togglePhoto(false);return}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(k))e.preventDefault();
 keys.add(k);if(e.repeat)return;
  const fn={KeyC:showCloset,KeyB:()=>showCloset('gear'),KeyG:playActivity,KeyE:interact,KeyR:ride,KeyF:wing,KeyM:showMap,KeyH:showGuide,KeyJ:showTasks,KeyO:showSettings,KeyP:()=>togglePhoto(true),KeyQ:changePlot}[k];
 if(fn){e.preventDefault();fn()}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt}};
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  yaw=drag.yaw-(e.clientX-drag.x)*save.settings.camera;tilt=clamp(drag.tilt+(e.clientY-drag.y)*save.settings.tilt,.045,1.21)
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null;
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom+e.deltaY*.00073,.66,1.83)};
const joystick=el('joy');
function pull(e){
 const r=joystick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,n=max(1,hypot(x,y)/38);
 joy.x=clamp(x/38/n*save.settings.joystick,-1,1);joy.y=clamp(-y/38/n*save.settings.joystick,-1,1);
 joystick.firstElementChild.style.transform='translate('+x/n+'px,'+y/n+'px)'
}
joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);pull(e)};
joystick.onpointermove=e=>{if(joystick.hasPointerCapture(e.pointerId))pull(e)};
joystick.onlostpointercapture=joystick.onpointerup=joystick.onpointercancel=()=>{joy.x=joy.y=0;joystick.firstElementChild.style.transform='none'};
el('boost').onpointerdown=e=>{e.preventDefault();el('boost').setPointerCapture(e.pointerId);touchedBoost=true;el('boost').classList.add('held')};
el('boost').onlostpointercapture=el('boost').onpointerup=el('boost').onpointercancel=()=>{touchedBoost=false;el('boost').classList.remove('held')};
const handlers={use:interact,playHere:playActivity,next:changePlot,ride,fly:wing,job:openJob,mapBtn:showMap,radar:showMap,closet:()=>showCloset(),equipment:()=>showCloset('gear'),photo:()=>togglePhoto(true),help:showGuide,settings:showSettings,download,quitPhoto:()=>togglePhoto(false),close:closePanel,
  dusk:()=>setSunset(1-sunset),
 giveup:()=>{race=null;V.v=0;toast('已结束计时，继续自由驾驶')}};
for(let id in handlers)el(id).onclick=handlers[id];
el('modal').onpointerdown=e=>{if(e.target===el('modal'))closePanel()};
buildMap();updateStats();syncTasks(true);refresh();drawMap(el('mini'),false);drawScene();requestAnimationFrame(tick);
