const fish=[
 {name:'银鳞沙丁',price:8,color:'#448ca6'},
 {name:'珊瑚小丑鱼',price:12,color:'#d76b34'},
 {name:'蓝鳍鲷',price:16,color:'#2466a5'},
 {name:'金尾月鱼',price:23,color:'#ba7724'}
];
const activityNames=['','海钓','森林寻宝','花灯翻牌'];
function shuffle(items){
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){const j=floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function playActivity(){
 if(!island||driving||dist(P,nearPlace(P))>5)return;
 if(island===1)fishing();
 if(island===2)huntPanel();
 if(island===3)lanterns()
}
function playLabel(){return island===2&&save.hunt?'查看藏宝图':activityNames[island]}
function result(title,text,again){
 panel(title,`<div class="hint">${text}</div><p>余额 ${save.cash} 金币</p><div class="row"><button class="primary" id="retry">再玩一次</button><button class="lite" id="leave">继续探索</button></div>`);
 el('retry').onclick=again;el('leave').onclick=closePanel
}

// Fishing runs only while the cast panel is visible. The same clock drives the float and the catch window.
let cast=null;
function fishing(){
 const ready=save.gear===1||save.gear===2;
 panel('渔港海钓',`<div class="surf"><div class="float"></div></div>
  <p>等浮漂沉下，出现「咬钩了」再按 E 或点收线。渔获会自动卖给阿沐。</p>
  <div class="hint">${ready?gear[save.gear].name+' · '+gear[save.gear].desc:'这里可以免费领用竹节鱼竿，会替换当前手持装备。'}</div>
  <button class="primary" id="cast">${ready?'抛竿':'装备竹节鱼竿并抛竿'}</button>
  <div class="subhead">鱼类图鉴 · ${save.fish.filter(Boolean).length} / ${fish.length}</div>
  <div class="fishList">${fish.map((f,i)=>`<span style="color:${f.color}">${save.fish[i]?f.name+' × '+save.fish[i]:'尚未钓到'}</span>`).join('')}</div>`);
 el('cast').onclick=()=>{
  if(!ready){save.gear=1;storeGame();drawScene()}
  const bite=performance.now()+1400+Math.random()*2600;
  cast={bite,end:bite+(save.gear===2?2400:1400)};
  panel('渔港海钓 · '+gear[save.gear].name,`<div class="surf" id="water"><div class="float"></div></div>
   <div id="bite">浮漂轻轻摇动，等一等…</div><div class="gauge"><div id="catchTime"></div></div>
   <button class="primary" id="reel">收线 <kbd>E</kbd></button>`,'casting');
  el('reel').onclick=()=>reel(performance.now())
 }
}
function tickCast(t){
 if(t<cast.bite)return;
 if(t>=cast.end)return reel(t);
 el('water').classList.add('dip');txt('bite','咬钩了！快收线！');
 el('catchTime').style.transform=`scaleX(${(cast.end-t)/(cast.end-cast.bite)})`
}
function reel(t){
 if(modal!=='casting')return;
 if(t<cast.bite||t>=cast.end)return result('鱼溜走了',t<cast.bite?'太早啦，等浮漂下沉再收线。':'晚了一步，下次看到提示就收线吧。',fishing);
 const roll=Math.random(),i=roll<.1?3:roll<.3?2:roll<.6?1:0;
 const prize=fish[i].price+(save.gear===2?5:0);
 save.fish[i]++;save.stats.caught++;reward(prize);
 result('钓到'+fish[i].name+'！',`阿沐付了 ${prize} 金币 · 已钓到 ${save.fish[i]} 条${fish[i].name}`,fishing)
}

// The remaining cache order is saved, so a detour to another island never resets the hunt.
function treasure(){return island===2&&save.hunt?caches[save.hunt[0]]:null}
function trackedTreasure(){return save.gear===3&&treasure()}
function huntPanel(){
 const q=treasure();
 panel('松雾藏宝图',`<p>沿十字小路，根据线索依次找到三个宝箱。靠近后下车按 E 开箱。集齐一轮得 32 金币。</p>
  <div class="hint">${q?'已找到 '+(3-save.hunt.length)+' / 3 · 下一站：'+q.clue:'四个地标中，每轮会随机挑选三处。'}<br>${save.gear===3?'已装备罗盘，橙色虚线指向下一处。':'装备探宝罗盘可在小地图看到宝箱位置。'}</div>
  <button class="primary" id="hunt">${q?'继续寻找':'展开藏宝图'}</button>`);
 el('hunt').onclick=()=>{
  if(!q){save.hunt=shuffle([0,1,2,3]).slice(0,3);storeGame()}
  pinned=null;closePanel();toast('寻宝线索 · '+treasure().clue)
 }
}
function openChest(){
 const q=treasure();if(!q||driving||dist(P,q)>2.9)return;
 save.hunt.shift();
 if(!save.hunt.length){
  save.hunt=null;save.stats.hunts++;reward(32);
  panel('宝藏集齐了！','<div class="hint">三个宝箱全部找到，获得 32 金币。</div><button class="primary" id="camp">返回松果营地</button>');
  el('camp').onclick=()=>travel(7)
 }else{storeGame();toast('发现宝藏！下一站 · '+treasure().clue)}
 refresh()
}
function drawChest(q,t){
 group(q.x,.07,q.z,atan2(-q.x,-q.z),()=>{
  box(0,.34,0,1.28,.65,.8,brown);box(0,.77,0,1.32,.22,.84,wood);
  for(const s of [-1,1])box(s*.44,.47,0,.11,.93,.86,0xffb531);
  box(0,.64,.44,.26,.26,.06,0xffdb5a);
  cyl(0,1.65+.14*sin(t*3),0,0,.53,0xffcb40,5,.26)
 })
}

function lanterns(){
 const lit=save.gear===5;
 panel('花灯翻牌',`<p>每次翻两张，记住图案，找齐四对即可获胜。翻得越少，奖金越多，最多 28 金币。</p>
  <div class="hint">${save.bestPairs?'最少尝试 '+save.bestPairs+' 次':'还没有纪录'} · ${lit?'提灯可照亮全部牌一次':'装备萤火提灯可查看所有牌面一次'}</div>
  <button class="primary" id="deal">开始翻牌</button>`);
 el('deal').onclick=()=>{
  const symbols=['花','星','月','海'],colors=['#c94d68','#b56b10','#635daa','#107f73'];
  const deck=shuffle([0,1,2,3,0,1,2,3]);
  let first=-1,matched=0,tries=0,locked=false;
  panel('花灯翻牌',`<div class="hint" id="score">配对 0 / 4 · 尝试 0 次</div><div id="tiles">${deck.map((v,i)=>`<button aria-label="第 ${i+1} 张牌" style="--face:${colors[v]}">?</button>`).join('')}</div>${lit?'<button class="primary" id="reveal">点亮提灯 · 1 次</button>':''}`,'memory');
  const tiles=[...el('tiles').children];
  function flip(i,up){
   const b=tiles[i];b.classList.toggle('up',up);b.textContent=up?symbols[deck[i]]:'?';
   b.setAttribute('aria-label','第 '+(i+1)+' 张牌'+(up?' · '+symbols[deck[i]]:''))
  }
  if(lit)el('reveal').onclick=()=>{
   if(locked)return;
   locked=true;el('reveal').disabled=true;txt('reveal','提灯已使用');
   tiles.forEach((b,i)=>flip(i,true));
   setTimeout(()=>{tiles.forEach((b,i)=>flip(i,b.disabled||first===i));locked=false},1700)
  };
  tiles.forEach((b,i)=>b.onclick=()=>{
   if(locked||first===i||b.disabled)return;
   flip(i,true);
   if(first<0){first=i;return}
   const j=first;first=-1;tries++;
   if(deck[i]===deck[j]){matched++;b.disabled=tiles[j].disabled=true}
   else{
    locked=true;
    setTimeout(()=>{flip(i,false);flip(j,false);locked=false},760)
   }
   txt('score',`配对 ${matched} / 4 · 尝试 ${tries} 次`);
   if(matched===4){
    save.bestPairs=min(tries,save.bestPairs||tries);save.stats.games++;
    const prize=max(10,28-(tries-4)*2);reward(prize);
    result('花灯全亮了！',`共尝试 ${tries} 次 · 最佳 ${save.bestPairs} 次 · 获得 ${prize} 金币`,lanterns)
   }
  })
 }
}
