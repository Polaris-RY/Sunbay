// One conversation and one optional errand per resident. Reply IDs and accepted counters persist across visits.
const stories=[
 {home:0,greeting:'早啊！我给菜地浇过水了，今天想种点什么？',
  topic:'你为什么住在风车旁？',question:'小时候我一听见风车转就知道该回家吃饭了。你喜欢这里的哪种声音？',
  replies:[['风吹过麦田的声音。','我也喜欢。像一整片地在小声说话。','今天有风，田里的声音正好听。'],['当然是跑车的声音！','哈哈，那辆红车借你。沿着直路冲上橙色跳台试试！','一听到引擎声，我就知道是你来了！']],
  hint:()=>total()?'菜装好啦？去十字路口找阿葵吧。':'四块地各自计时，按 Q 换一块。想早点收成，就种胡萝卜。',
  job:'邻里的菜篮',goal:'收获 2 份蔬菜',stat:'harvested',count:2,pay:16,thanks:'这一季的收成不错，我把你的种法记在风车旁的小本子里了。'},
 {home:1,greeting:'刚泡好一壶茶，坐一会儿吧。你也可以把菜直接交给我。',
  topic:'想听听新菜单。',question:'我想做一份代表晴湾的早餐。你会选什么？',
  replies:[['金南瓜浓汤。','撒上烤过的南瓜籽，再配一片脆面包。就这么定了！','还记得你点的南瓜汤吗？今天我多烤了片面包。'],['冰镇番茄汁。','放两片薄荷和一撮海盐，夏天喝最舒服。','你爱喝的番茄汁，我又试了个新配方。']],
  hint:()=>`你已经送过 ${save.orders} 次菜了。`+(total()?`这次的 ${total()} 份可以卖 ${value()} 金币。`:'农场的三种蔬菜我都收。'),
  job:'咖啡馆的早餐',goal:'向阿葵交货 1 次',stat:'delivered',count:1,pay:18,thanks:'早餐准时出锅了！客人一直追问我，蔬菜是谁种的。'},
 {home:2,greeting:'来得正好，海风把云都吹开了。把相机带来了吗？',
  topic:'你拍过最美的风景是什么？',question:'有一次落日正好卡在帆船的两根桅杆之间。你会拍什么？',
  replies:[['等到晚霞映在海里。','可以把镜头放低一点，让海面多占些画面。','今晚的海像一面镜子，适合你喜欢的晚霞照。'],['拍一张飞车的照片。','记得在空中打开相机，机翼展开时特别漂亮！','又来拍飞车了吗？我给你留了个好角度。']],
  hint:()=>`你有 ${save.stamps.length} 枚印章了。按 P 进入相机，拖动取景，再点「保存照片」就能做明信片。`,
  job:'寄给海风',goal:'制作 1 张明信片',stat:'photos',count:1,pay:15,thanks:'照片里连风的样子都拍出来了！我想挂在海边的小木屋里。'},
 {home:5,greeting:'欢迎上栈桥。别踩响了木板，底下有一群鱼！',
  topic:'船长也会空手而归吗？',question:'当然。上次我等了半天，只钓到一只旧靴子。换作你会怎么办？',
  replies:[['再等一等，总有鱼来的。','和我想的一样！后来我真钓到了金尾月鱼。','有耐心的钓友，今天一起等条大鱼吧。'],['换到贝壳浅滩看看。','从地图去浅滩很快。说不定还能找到另一只靴子。','今天想去浅滩碰碰运气吗？']],
  hint:()=>`你已发现 ${save.fish.filter(Boolean).length} 种鱼。浮漂沉下再收线；珊瑚海竿能多给你一秒。`,
  job:'船长的渔获簿',goal:'成功钓到 2 条鱼',stat:'caught',count:2,pay:24,thanks:'渔获簿上多了两条记录。这一页就用你的名字命名吧！'},
 {home:7,greeting:'嘘，别惊动松鼠。它们最近在帮我藏宝箱。',
  topic:'为什么要把宝箱藏起来？',question:'为了让路过的人慢下来，看看树林。走进森林，你最先注意什么？',
  replies:[['大蘑菇和闪亮的石头。','西边有红蘑菇，南边有蓝水晶，都是认路的好帮手。','你喜欢的蘑菇，雨后又长高了一截。'],['树梢间的方向。','那你一定擅长看地图。小地图上方永远是北。','认路高手，又来挑战新的路线了吗？']],
  hint:()=>treasure()?`下一条线索是「${treasure().clue}」。找到宝箱后记得下车打开。`:'从营地或石阵出发，沿路找三处地标。罗盘会在小地图上标记宝箱。',
  job:'松鼠的捉迷藏',goal:'集齐 3 箱，完成 1 轮寻宝',stat:'hunts',count:1,pay:26,thanks:'三把锁都打开了！这次松鼠们要重新商量藏哪儿了。'},
 {home:9,greeting:'夜市开张啦！你听，摩天轮又转起来了。',
  topic:'花灯上的字有什么故事？',question:'花、星、月、海，每对灯都能寄一个愿望。你想把愿望送去哪？',
  replies:[['挂到星星旁边。','星灯要挂在摩天轮最高处，那样更近一些。','抬头看，你那盏星灯正在转呢。'],['让海浪带走。','那就选海灯，明天船长应该能看见。','船长捎来消息，说他看见你的海灯了。']],
  hint:()=>save.bestPairs?`你的最好成绩是 ${save.bestPairs} 次。还要再试一次吗？`:'翻开相同的两个字就能点亮一对灯。萤火提灯可以帮你偷看一次。',
  job:'点亮夜市',goal:'完成 1 局花灯翻牌',stat:'games',count:1,pay:22,thanks:'花灯都亮了！看，整条街的人都在向你挥手。'}
];
function loadFriends(){
 const previous=save.friends;
 save.friends=stories.map((s,i)=>{
  const f=previous?.[i];
  return {reply:s.replies[f?.reply]?f.reply:null,start:Number.isInteger(f?.start)?clamp(f.start,0,save.stats[s.stat]):null,paid:!!f?.paid}
 })
}
function errand(i){
 const f=save.friends[i],s=stories[i],active=f.start!==null&&!f.paid;
 const progress=f.paid?s.count:active?min(s.count,save.stats[s.stat]-f.start):0;
 const ready=active&&progress===s.count;
 const status=f.paid?'已交付':ready?'可交付':active?`${progress}/${s.count}`:'未接取';
 return {active,ready,status}
}
function talk(i,line=''){
 const n=npcs[i],s=stories[i],f=save.friends[i],job=errand(i);
 const last=s.replies[f.reply];
 const greeting=job.ready?'回来啦！委托已经完成，快来拿报酬吧。':last?last[2]:s.greeting;
 const jobLabel=f.paid?'已交付':job.ready?'交付委托':job.active?'继续委托':'接取委托';
 const service=i===0?'去菜地':i===1?(total()?'交货 · '+value()+' 金币':'看看收购单'):i===2?'打开相机':playLabel();
 panel(n.name+' · '+n.role,`<div class="profile" style="--npc:${n.ink}"><span class="profileBadge">${n.symbol}</span><span><strong>${n.name}</strong><small>${places[s.home].name} · ${f.paid?'好朋友':last?'熟人':'初次见面'}</small></span></div>
  <p class="speech">${line||greeting}</p>
  <button class="reply" id="topic">${s.topic}</button><button class="reply" id="hint">有什么小窍门？</button>
  <div class="hint"><b>${s.job}　·　${job.status}</b><br>${s.goal}　·　${f.paid?'已领':'奖励'} ${s.pay} 金币</div>
  <div class="row"><button id="errand" class="${job.ready?'primary':'lite'}" ${f.paid?'disabled':''}>${jobLabel}</button><button id="service" class="primary">${service}</button></div>`,'chat');
 el('topic').onclick=()=>{
  panel(n.name+' · 聊聊天',`<p class="speech">${s.question}</p>${s.replies.map(([reply],j)=>`<button class="reply" data-reply="${j}">${reply}</button>`).join('')}<button id="back" class="lite">换个话题</button>`,'chat');
  el('body').querySelectorAll('[data-reply]').forEach(b=>b.onclick=()=>{
   f.reply=+b.dataset.reply;storeGame();talk(i,s.replies[f.reply][1])
  });
  el('back').onclick=()=>talk(i)
 };
 el('hint').onclick=()=>talk(i,s.hint());
 el('service').onclick=()=>{
  if(i===0)return travel(0);
  if(i===1)return shop();
  if(i===2){closePanel();togglePhoto(true);return}
  playActivity()
 };
 el('errand').onclick=()=>{
  if(f.paid)return;
  if(errand(i).ready){
   f.paid=true;reward(s.pay);talk(i,s.thanks+'（+'+s.pay+' 金币）');return
  }
  if(f.start===null){
   f.start=save.stats[s.stat];storeGame();talk(i,'说定啦！从现在开始，'+s.goal+'，然后回来找我。任务手册里可以随时查进度。');return
  }
  el('service').click()
 }
}
function friendBoard(){
 panel('居民委托',`<div class="row"><button class="lite" id="mainTasks">旅行任务</button><button class="primary">居民委托</button></div>
  <p>点击居民可直接拜访。接取后开始计数，完成后再找本人交付，领取金币。</p>
  <div class="tasklist">${stories.map((s,i)=>{
   const n=npcs[i],j=errand(i);
   return `<button data-friend="${i}" class="taskRow ${j.ready||save.friends[i].paid?'done':''}"><span class="profileBadge" style="--npc:${n.ink}">${n.symbol}</span><span><strong>${n.name} · ${s.job}</strong><small>${s.goal} · ${s.pay} 金币</small></span><b>${j.status} ›</b></button>`
  }).join('')}</div>`);
 el('mainTasks').onclick=showTasks;
 el('body').querySelectorAll('[data-friend]').forEach(b=>b.onclick=()=>visit(+b.dataset.friend))
}
