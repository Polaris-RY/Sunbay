// Map data. Positions and lengths are in metres. The island is a circle of radius 73.
const places=[
 {name:'柑橘农场',short:'农场',x:-4.45,z:-31.15,a:.39,iso:0,ink:'#448856',note:'风车下的小菜园，随时能回来。'},
 {name:'薄荷咖啡馆',short:'咖啡馆',x:1.25,z:-3.9,a:1.04,iso:1,ink:'#c65c36',note:'把菜送到露台，店长会当场结账。'},
 {name:'白帆沙滩',short:'沙滩',x:51,z:-5.2,a:1.08,iso:2,ink:'#0b8f9b',note:'椰子树下的躺椅，正朝着帆船。'},
 {name:'日落灯塔',short:'灯塔',x:-1.5,z:48.4,a:.22,iso:3,ink:'#cb4b42',note:'灯塔以北，就是海风最强的地方。'},
 {name:'樱花山径',short:'樱花',x:-49,z:1.1,a:-1.52,iso:4,ink:'#bc6582',note:'沿着粉色花树之间的小径漫步。'},
 {name:'海钓栈桥',short:'栈桥',x:0,z:37,a:.06,iso:5,ink:'#137b93',note:'找阿沐借竿，等浮漂下沉收线。',car:[4,29,PI]},
 {name:'贝壳浅滩',short:'浅滩',x:-30,z:-3,a:-1.55,iso:6,ink:'#cb714c',note:'棕榈树下的第二处海钓点。',car:[-25,-4,0]},
 {name:'松果营地',short:'营地',x:0,z:-11,a:0,iso:7,ink:'#287354',note:'找松露领藏宝图，去林间寻宝。',car:[4,-15,0]},
 {name:'月牙石阵',short:'石阵',x:0,z:24,a:.1,iso:8,ink:'#8262a9',note:'石阵下也能开始一轮寻宝。',car:[0,16,PI]},
 {name:'花灯长街',short:'灯街',x:0,z:-12,a:0,iso:9,ink:'#b95072',note:'和灯灯玩翻牌，找出四对花灯。',car:[3,-16,0]},
 {name:'星灯广场',short:'广场',x:0,z:11,a:0,iso:10,ink:'#7964a5',note:'摩天轮下的第二处翻牌摊。',car:[-4,7,0]}
];
const plots=[[-5,-28.85],[-7.04,-28.85],[-5,-26.78],[-7.04,-26.78]];
const R=50, solids=[], npcs=[
 {x:-8.72,z:-28.45,a:1.66,name:'小满',role:'农场邻居',symbol:'田',ink:'#448856',look:1},
 {x:5.12,z:-2.25,a:-1.76,name:'阿葵',role:'薄荷咖啡馆店长',symbol:'茶',ink:'#c65c36',look:3},
 {x:56.44,z:1.46,a:-1.91,name:'椰子',role:'海岛向导',symbol:'海',ink:'#0b8f9b',look:0},
 {x:1.65,z:38.1,a:-2.16,name:'阿沐',role:'渔港船长',symbol:'渔',ink:'#137b93',look:5},
 {x:-1.65,z:-9.95,a:2.14,name:'松露',role:'森林探险家',symbol:'林',ink:'#287354',look:6},
 {x:1.65,z:-10.96,a:-2.11,name:'灯灯',role:'夜市摊主',symbol:'灯',ink:'#b95072',look:7}
];
const ramps=[{x:0,z:17,w:6,d:7,h:2.1}];
const T=0x157c75,cream=0xfff2d6,red=0xed5943,wood=0xbd7342,brown=0x814c35,navy=0x214457;
const grass=0x97cd65, sand=0xffde9d,shade=0x384957, road=0x556576;
let seed=17;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function pick(a){return a[floor(rand()*a.length)]}
function solid(x,z,w,d,h=4){solids.push({x,z,w:w/2,d:d/2,h})}
function ring(x,y,z,inner,outer,c,n=112,from=0,len=TAU){
 for(let i=0;i<n;i++){
  const p=from+i*len/n,q=p+len/n,t=(a,r)=>pt(x+sin(a)*r,y,z+cos(a)*r);
  face([t(p,inner),t(p,outer),t(q,outer),t(q,inner)],c,1)
 }
}
function tree(x,z,h,pink=false){
 const c=pink?pick([0xff9db2,0xffb0bc,0xee879f]):pick([0x429c65,0x489658,0x62af50,0x48a376]);
 cyl(x,0,z,.063*h,.72*h,brown,6,h*.034);
 ball(x,h*.76,z,h*.324,h*.357,h*.32,c,7,4);
 if(pink||h>5.2){ball(x-.213*h,h*.63,z+.06*h,.24*h,.26*h,.24*h,c,6,4);ball(x+.23*h,h*.69,z-.02*h,.23*h,.24*h,.22*h,c,7,4)}
 solid(x,z,.4,.4,h*.85)
}
function palm(x,z,s){
 rod(x,0,z,x+.48*s,4.58*s,z,s*.205,0xc88d52,7,.12*s);
 for(let i=0;i<9;i++)group(x+.48*s,4.5*s,z,i*TAU/9,()=>{
  const k=rand()*.8, h=s*(.56+k);
  let a=pt(0,0,0),b=pt(-.58*s,h*.86,1.26*s),c=pt(.58*s,h*.86,1.26*s),d=pt(0,s*(k-.62),2.6*s),e=pt(0,h,1.39*s),color=i%2?0x319a62:0x5cbb5e;
  face([a,b,e],color,1.05);face([a,e,c],color,.88);face([b,d,e],color,.9);face([c,d,e],color,1.1)
 });
 for(let i=0;i<3;i++)ball(x+s*(i*.25+.2),4.38*s,z-.13,.19,.23,.2,0x815735,6,3);
 solid(x+.16,z,.6,.6,4.25*s)
}
function fence(x,z,count,a=0){
 group(x,0,z,a,()=>{
  for(let i=0;i<=count;i++){box(i*1.36,.51,0,.15,1.02,.14,cream);cyl(i*1.36,1.02,0,.115,.12,cream,4,0)}
  for(let y of [.4,.78])box(count*.68,y,0,count*1.36,.123,.1,cream)
 })
}
function windowBox(x,y,z,w,h,c){
 box(x,y,z,w+.18,h+.18,.14,cream);box(x,y,z-.084,w,h,.045,0x36667b);
 box(x,y,z-.13,.058,h,.04,cream);box(x,y+.13,z-.135,w,.07,.04,cream);
 box(x,y-h*.5-.1,z-.08,w+.35,.14,.26,c)
}
function cottage(x,z,a,col,roof,w=6,h=4,d=5,shop=false){
 group(x,0,z,a,()=>{
  box(0,h*.5,0,w,h,d,col);box(0,.22,0,w+.2,.41,d+.16,cream);
  let Z=-d/2,hh=w*.23;
  for(let s of [-1,1]){
   face([pt(-w/2,h,s*d/2),pt(0,h+hh,s*d/2),pt(w/2,h,s*d/2)],col,1);
   group(s*w*.251,h+hh*.45,0,s*PI/2,()=>box(0,0,0,d+.85,.235,w*.55+.76,roof),-.43);
   box(s*w*.485,h*.5,Z,.22,h,.2,cream);
   windowBox(s*w*.313,1.78,Z-.02,w*.188,1.5,roof)
  }
  box(0,h+hh+.004,0,.24,.22,d+.96,roof);
  box(-w*.27,h+hh*.76,d*.27,.69,1.9,.69,col);box(-w*.27,h+hh*.76+.95,d*.27,.8,.24,.8,roof);
  box(0,1.25,Z-.08,1.46,2.56,.15,cream);box(0,1.19,Z-.177,1.21,2.36,.09,shop?T:brown);
  box(0,1.8,Z-.23,.81,.68,.062,0x689495);ball(.423,1.1,Z-.266,.08,.08,.08,0xfdbd45,6,3);
  for(let y=4.66;y<h-.4;y+=2.7)for(let i of [-1,0,1])windowBox(i*w*.307,y,Z,w*.165,1.43,roof);
  for(let s of [-1,1])group(s*w/2,0,0,-s*PI/2,()=>{for(let i of [-1,1])for(let y=1.87;y<h-.5;y+=2.7)windowBox(i*d*.226,y,0,1.13,1.47,roof)});
  if(shop){
   for(let i=0;i<11;i++){let col=i%2?cream:roof;group((i-5)*w*.087,2.9,Z-.71,0,()=>box(0,0,0,w*.088,.108,1.58,col),.24);box((i-5)*w*.087,2.61,Z-1.45,w*.088,.3,.09,col)}
   box(0,3.61,Z-.102,2.1,.72,.14,roof);
   cyl(0,3.32,Z-.28,.19,.4,cream,9,.3);ball(.242,3.54,Z-.26,.165,.146,.1,cream,6,4)
  }else{
   for(let i of [-1,1])box(i*1.38,1.38,Z-1.37,.155,2.8,.15,cream);
   group(0,2.94,Z-.8,0,()=>box(0,0,0,3.63,.18,1.99,roof),.21)
  }
 });
 solid(x,z,abs(cos(a))*w+abs(sin(a))*d,abs(cos(a))*d+abs(sin(a))*w,h+w*.16)
}
function parasol(x,z,r,color){
 cyl(x,0,z,.054,r*1.4,brown,7);
 group(x,r*1.32,z,0,()=>{
 for(let i=0;i<12;i++){let a=i*PI/6,b=a+PI/6;let u=pt(0,.43*r,0),v=pt(sin(a)*r,0,cos(a)*r),w=pt(sin(b)*r,0,cos(b)*r),c=i%2?color:cream;face([u,v,w],c,1);face([v,w,pt(sin(a+.26)*r,-.14,cos(a+.26)*r)],c,.9)}
 });solid(x,z,.36,.36,r*1.4)
}
function flower(x,z,k){
 cyl(x,0,z,.033,.28,0x57a04b,4);ball(x,.3,z,.146,.124,.132,k,5,3)
}
function lampPost(x,z){
 cyl(x,0,z,.11,3.46,navy,7,.072);box(x,3.54,z,.47,.63,.47,0xffe79b);cyl(x,3.87,z,.49,.39,navy,4,0);cyl(x,0,z,.222,.42,navy,7,.16)
}
function sail(x,z,a,size){
 group(x,0,z,a,()=>{
  cyl(0,-.68,0,.65*size,.72*size,cream,9,.94*size,2.04);
  cyl(0,.03,0,.065,4.6*size,brown,6);
  face([pt(0,.48,0),pt(0,4.55*size,0),pt(0,.45,1.65*size)],cream,1);
  face([pt(0,.35,-.12),pt(0,3.75*size,-.12),pt(0,.35,-1.52*size)],red,1);
 })
}
function buildMap(){
  solids.length=0;seed=17;
  start(2);quad(0,-.55,0,520,520,0x43bbc9);upload(sea);
  start();
  if(island){buildIslet();upload(land);return}
 cyl(0,-1.3,0,74.58,1.29,sand,120,72.43);
 cyl(0,-.18,0,62,.18,grass,112,61.83);
 // Light and dark bands break up the lawns and leave the centre roads perfectly level.
 for(let i=0;i<165;i++){
  let a=rand()*TAU,d=sqrt(rand())*59;
  cyl(sin(a)*d,.001+rand()*.003,cos(a)*d,rand()*3.2+.45,.002,pick([0x9dd26a,0x90c965,0x93ca62]),8)
 }
 for(let i=0;i<16;i++){let a=i*TAU/16,r=107+rand()*32,x=sin(a)*r,z=cos(a)*r;
  cyl(x,-1,z,18+rand()*13,7+rand()*14,pick([0x599c89,0x65a68b,0x7aa890]),8,5+rand()*8);
  for(let j=0;j<4;j++)ball(x+rand()*20-9,18+rand()*6,z-9,7+rand()*9,rand()*3+2,6,0xfff9ec,8,4)
 }
 for(let i=0;i<14;i++){let a=(i+.73)*TAU/14,r=82+rand()*15;sail(sin(a)*r,cos(a)*r,a+.8,1+rand()*.53)}
 ring(0,.014,0,44.3,55.7,0xdccfb3);
 ring(0,.026,0,45.18,54.82,road);
 ring(0,.037,0,45.48,45.62,cream);ring(0,.037,0,54.38,54.52,cream);
 for(let i=0;i<68;i++){ring(0,.047,0,49.91,50.09,cream,3,i*TAU/68,.044)}
 for(let a of [0,PI/2])group(0,0,0,a,()=>{
  quad(0,.016,0,10.05,97,0xe4d5b5);quad(0,.032+a*.002,0,8.09,101,road);
  for(let s of [-1,1]){quad(3.74*s,.046,-25,.12,39,cream);quad(3.74*s,.046,25,.12,39,cream)}
  for(let i=-10;i<=10;i++)if(abs(i)>1)quad(0,.049,i*4.48,.16,2.16,0xffe8a3);
  for(let s of [-1,1])for(let i=-4;i<=4;i++)quad(.79*i,.052,5.24*s,.43,1.34,cream)
 });
 for(let i=0;i<18;i++){let a=i*TAU/18;if(i%9!==0){let x=sin(a)*44,z=cos(a)*44;lampPost(x,z)}}
 // Farm
 quad(-6.07,.02,-27.82,5.53,5.62,0xc8ca68);
 for(let [x,z] of plots){
  box(x,.086,z,1.93,.16,1.93,wood);box(x,.179,z,1.74,.064,1.74,0x895035);
  for(let i=-1;i<2;i++)box(x+i*.53,.229,z,.39,.061,1.54,0xa36740)
 }
 cottage(-13,-22.9,.03,0xffdb91,0xdf593a,7.9,3.76,5.35);
 fence(-16.5,-31.7,6);fence(-16.4,-31.7,5,-PI/2);fence(-8.65,-24.34,3);
 for(let i=0;i<8;i++)flower(-9.7-i*.75,-31.15+rand()*.25,i%2?0xffbd29:cream);
 for(let [x,z] of [[-15,-30],[-18,-23],[-9.3,-19.5],[-12,-15.3],[-16,-14.5],[-17.2,-32.5],[9,-28],[13,-31],[7,-20]])tree(x,z,4.3+rand()*2);
 for(let i=0;i<8;i++)cyl(-12.9+sin(i)*.4,.017,-26-i*.89,.59,.06,0xffe3ac,7,.48,.75);
 for(let i=0;i<2;i++){let x=-7.74+i*1.55;box(x,.45,-23.8,1.33,.91,1.2,0xe2ad51);box(x,.92,-23.8,1.35,.08,1.24,0xf6c666)}
 // Working windmill
 cyl(-12,0,-10,2.5,7.8,cream,12,1.62);cyl(-12,7.8,-10,2.32,2.65,red,12,.15);
 cyl(-12,4.53,-10,2.13,.31,wood,12);box(-12,1.14,-12.26,1.24,2.3,.39,wood);
 solid(-12,-10,4.8,4.8,9.3);
 for(let i=0;i<38;i++)flower(-5.52-rand()*4,-14.45+rand()*5.8,pick([0xffaf29,cream,0xf26a4d]));
 // Town square
 for(let [x,z,a,c,r,w,h,d] of [
 [10,-2,-PI/2,0xffd695,T,8.3,4.37,6.16],[10,-12,-PI/2,0xfff0d8,0xe3694b,7.6,6.4,6.2],
 [11,9,-PI/2,0xf9a679,0xc44631,6.6,7.32,6],[11,19,-PI/2,0x95dac9,T,8.4,4.59,6.36],
 [-10,9,PI/2,0xf9cc73,0xc75538,6,5.93,6],[-19,10,PI,0xec9277,0x417385,8,4.69,6],
 [-30,10,PI,0xffedbc,0xe25a38,10,6.98,6],[24,-10,0,0xf4ad97,0xa94440,8.8,6.72,5.75],
 [33,-10,0,0x85c5c0,0x217476,7.55,4.16,5.2],[24,10,PI,0xffefa7,0xd76941,8.6,6.23,6]
 ])cottage(x,z,a,c,r,w,h,d,true);
 for(let [x,z] of [[6.12,3.01],[6.35,-7.5],[-6.38,5.55]]){
  parasol(x,z,1.57,red);cyl(x,.81,z,.73,.11,cream,10);
  for(let i of [-1,1]){cyl(x,.01,z+i*.89,.256,.54,T,8)}
 }
 for(let i=0;i<6;i++){let x=6.05+i*.6;box(x,.23,-17.2,.57,.44,.56,brown);ball(x,.53,-17.2,.42,.42,.34,0x41835b,6,4)}
 for(let [x,z] of [[5.04,15],[-5.09,12],[5.1,-16],[-5.06,-18],[16,5.14],[-19,-5.14],[5,34]])lampPost(x,z);
 // Beyond town
 for(let i=0;i<66;i++){
  let a=rand()*TAU,r=13+rand()*30,x=sin(a)*r,z=cos(a)*r;
  if(abs(x)<6.9||abs(z)<7||x<0&&z<0&&x>-19&&z> -34||x>0&&x<17&&z>-18&&z<24||abs(z)<15&&abs(x)<37)continue;
  tree(x,z,3.25+rand()*4.85,x< -25)
 }
 for(let i=0;i<30;i++){
  let a=i*TAU/30,r=59.1,x=sin(a)*r,z=cos(a)*r;if(abs(x)<8||abs(z)<12)continue;
  if(x>19)palm(x,z,.84+rand()*.5);else tree(x,z,3.58+rand()*3,x< -23)
 }
 for(let i=0;i<210;i++){
  let a=rand()*TAU,r=rand()*60,x=sin(a)*r,z=cos(a)*r;
  if(abs(x)>5.5&&abs(z)>5.5&&abs(r-50)>6&&!(x>-9&&x<0&&z< -23&&z> -32)){
   let col=pick([0x66a94e,0x75b855,0xe9eb99]);
   for(let j=0;j<3;j++)cyl(x+j*.13,.01,z+rand()*.225,.094,.18+rand()*.15,col,4,0)
  }
 }
 // Lighthouse
 const lx=1,lz=62;
 cyl(lx,0,lz,2.93,1.08,navy,16,2.76);
 for(let i=0;i<5;i++)cyl(lx,1+i*2.01,lz,2.56-i*.2,2.02,i%2?red:cream,16,2.36-i*.2);
 cyl(lx,11.05,lz,2.08,.4,navy,16);cyl(lx,11.44,lz,1.34,1.78,0xffd973,12);
 for(let [s,k] of loop(8)){cyl(lx+s*1.33,11.4,lz+k*1.33,.072,1.83,navy,5)}
 cyl(lx,13.2,lz,1.9,1.83,red,12,.13);cyl(lx,15,lz,.085,.95,navy,8);
 box(lx,1.55,lz-2.41,1.41,2.96,.33,T);for(let y of [4.31,7.32,9.8])box(lx,y,lz-2.78+y*.098,.67,1.14,.25,navy);
 solid(lx,lz,5.3,5.3,15);
 for(let i=0;i<4;i++){
  let z=-10+i*6.54,x=63+(i%2)*2;
  parasol(x,z,1.99,i%2?red:T);palm(59.65,z+2,1.1+rand()*.38);
  for(let k of [-1,1]){box(x+.5,.36,z+k*.96,2.28,.26,.82,cream);box(x+.49,.507,z+k*.96,2.19,.06,.67,i%2?red:T)}
 }
 quad(-60,.018,0,11.39,3.39,0xf3d490);
 for(let i=0;i<4;i++)for(let s of [-1,1])tree(-56-i*3.4,s*(3.19+rand()*1.26),5+rand()*1.6,true);
 for(let i=0;i<40;i++)quad(-56-rand()*10,.03,rand()*4-2,.19,.13,0xffb7bf);
 for(let s of [-1,1]){box(-61,1.83,s*2.19,.34,3.76,.34,red);box(-61,.4,s*2.19,.48,.8,.48,navy)}
 box(-61,3.15,0,.35,.21,5.67,red);box(-61,3.96,0,.46,.53,6.27,red);box(-61,4.31,0,.71,.27,6.69,navy);
 // Takeoff ramp
 for(const p of ramps){
  group(p.x,.06,p.z,0,()=>{
   for(let i of [-1,1])face([pt(i*p.w/2,0,0),pt(i*p.w/2,0,p.d),pt(i*p.w/2,p.h,p.d)],0xd65937,1);
   box(0,p.h/2,p.d,p.w,p.h,.14,0xf7813f);
   group(0,p.h/2,p.d/2,0,()=>{
    box(0,0,0,p.w,.1,hypot(p.h,p.d),0xed6636);
    for(let z of [-2.35,-.03,2.25])for(let s of [-1,1])group(s*.96,.069,z,-s*.5,()=>quad(0,0,0,2.44,.47,cream));
    for(let s of [-1,1])box(s*2.86,.065,0,.22,.09,7.33,0xffcb35)
   },atan2(p.h,p.d))
  })
 }
 // Timing line and starting flags on the ring.
 for(let j=0;j<12;j++)for(let i=0;i<2;i++)quad(i*.69,.064,-53.84+j*.69,.69,.69,(i+j)%2?cream:navy);
 for(let z of [-55,-45]){
  cyl(.06,0,z,.091,4.53,navy,6);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(.06,4.35-j*.3,z-.33-i*.3,.068,.302,.301,(i+j)%2?red:cream)
 }
 for(let i=0;i<8;i++){const a=i*PI/4;for(let s of [-1,1]){
  let r=R+s*5.8;group(r*sin(a),0,r*cos(a),a,()=>{box(0,.68,0,.09,1.36,.11,cream);box(0,1.54,0,.3,.72,.29,0xffaf25)})
 }}
 upload(land);
}
