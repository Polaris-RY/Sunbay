// Only the current island's mesh and collision list are resident. Place and resident IDs are stable across saves.
const islands=[
 {name:'晴湾本岛',stops:[0,1,2,3,4],people:[0,1,2],radius:72,land:62,color:'#9fd078',game:'农场送货 · 环岛赛'},
 {name:'珊瑚渔港',stops:[5,6],people:[3],radius:42,land:33,color:'#adce88',game:'海钓'},
 {name:'松雾森林',stops:[7,8],people:[4],radius:42,land:39,color:'#7cb48b',game:'寻宝'},
 {name:'星灯夜市',stops:[9,10],people:[5],radius:42,land:38,color:'#a89ab7',game:'花灯翻牌'}
];
let island=0,pinned=null;
const area=()=>islands[island];
const islandOf=i=>islands.findIndex(a=>a.stops.includes(i));
const homeStampCount=()=>islands[0].stops.filter(i=>save.stamps.includes(i)).length;
const caches=[
 {x:-18,z:0,clue:'西边的红蘑菇',ink:'#b6412b'},
 {x:18,z:0,clue:'东边的蜂蜜帐篷',ink:'#b57023'},
 {x:0,z:24,clue:'北边的月牙石阵',ink:'#8262a9'},
 {x:0,z:-27,clue:'南边的蓝水晶',ink:'#227fab'}
];
function changeIsland(id){
 pinned=null;
 if(id===island)return;
 island=id;buildMap();
 document.body.classList.toggle('night',id===3);
 if(id===3)setSunset(0);
}
function islandPaths(draw){
 draw(0,0,7,island===1?80:69);
 draw(0,0,69,7);
}
function buildIslet(){
 const r=area().radius;
 cyl(0,-1.3,0,r+1.5,1.29,island===3?0xc7a080:sand,96,r+.5);
 cyl(0,-.18,0,area().land,.18,[0,0x9acd74,0x559a68,0x87789c][island],96);
 islandPaths((x,z,w,d)=>quad(x,w===7?.015:.02,z,w,d,island===3?0xc58e7a:0xe6c588));
 for(let i=0;i<12;i++){
  const a=i*TAU/12,x=sin(a)*80,z=cos(a)*80;
  cyl(x,-1,z,14,rand()*13+4,island===3?0x413965:0x71a794,8,6);
  if(island!==3)ball(x,18+rand()*7,z,12,3,7,cream,8,4);
 }
 if(island===1)buildHarbor();
 if(island===2)buildWoods();
 if(island===3)buildMarket();
}
function buildHarbor(){
 for(let i=0;i<14;i++)sail(sin(i*TAU/14)*52,cos(i*TAU/14)*52,i*.8,1.6+rand());
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const col=[0x1c999b,red,0xefab37,0x4881a8][i];
   cottage(side*(10+rand()*2),-22+i*13,side*PI/2,cream,col,7,4+rand()*2,6);
   palm(side*(19+rand()*6),i*13-24,1.3);
   palm(side*6,i*13-28,1);
  }
  palm(side*9,30,1.3);parasol(side*6,26,2,red);
  for(let i=0;i<4;i++){
   const z=30+3.6*i;
   cyl(side*3.16,-1,z,.19,2.25,wood,9);cyl(side*3.16,1.25,z,.2,.1,cream);
   if(i)rod(side*3.16,.94,z,side*3.16,.94,z-3.6,.055,cream);
  }
  parasol(-31,side*6,2.1,0x3daaac);palm(-34,side*9,1.1);
  for(let i=0;i<5;i++){
   ball(side*(4+i*1.5),.45,38+rand()*2,.73,.8,.69,i%2?red:cream);
   ball(-35+rand()*3,.05,side*(2+i),.29,.18,.26,i%2?cream:0xf5a696);
  }
 }
 for(let i=0;i<23;i++)box(0,.024,29+i*.58,6.35,.046,.557,i%3?0xcf9059:0xdfae76);
 for(let i=0;i<3;i++){
  const x=-2+i*.64;
  box(x,.29,40.4,.6,.57,.72,0xbd6739);box(x,.54,40.4,.67,.09,.8,cream);
  ball(x,.68,40.4,.14,.13,.24,0x54adbb);
 }
}
function fir(x,z,h){
 cyl(x,0,z,.24,h*.65,brown,7);
 for(let j=0;j<3;j++)cyl(x,h*(.18+j*.19),z,h*(.29-j*.046),h*.45,[0x16574f,0x23725c,0x40945f][j],8,0);
 solid(x,z,.58,.58,h);
}
function tent(x,z,color){
 for(const s of [-1,1])group(x+s*1.04,1.4,z,PI/2,()=>box(0,0,0,4.27,.13,3.56,color),-s*.93);
 face([pt(x-2,0,z+2),pt(x+2,0,z+2),pt(x,2.78,z+2)],color,1);
 box(x,.12,z,4,.16,4,wood);solid(x,z,4,4,2.75);
}
function buildWoods(){
 for(let i=0;i<145;i++){
  const a=rand()*TAU,r=8+rand()*31,x=sin(a)*r,z=cos(a)*r;
  if(abs(x)<5||abs(z)<6||abs(x)<11&&z<0&&z>-17||hypot(x-17,z-5)<6)continue;
  fir(x,z,5+rand()*7);
  for(let j=0;j<3;j++)flower(x+rand()*2,.6+z+rand(),j?cream:0xffcb53);
 }
 tent(-7,-8,0xde6551);tent(7,-8,0x66b9bd);tent(18,5.6,0xffb22a);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  ball(sin(a)*.9,.22,-5+cos(a)*.9,.47,.33,.43,shade);
  if(i!==4){
   const x=sin(a)*5,z=24+cos(a)*5;
   cyl(x,0,z,1.15,4.1,0x797491,6,.84);cyl(x,3.75,z,.97,.2,0xffda86,6);solid(x,z,1.7,1.7,4.1);
  }
 }
 cyl(0,.18,-5,.67,1.33,red,6,0);cyl(0,.16,-5,.77,.9,0xffc65a,7,0);
 for(let i=0;i<5;i++){
  const x=-21+rand()*4,z=3+rand()*2,h=1+rand()*1.8;
  cyl(x,0,z,.44,h,cream);ball(x,h,z,1.25,.81,1.25,red);
  for(let j=-1;j<=1;j++)ball(x+.7*j,h+.39,z-.91+.25*abs(j),.2,.19,.2,cream);
  const u=i*1.35-2.7;
  cyl(u,0,-31,.7,h,0x439bad,5);cyl(u,h,-31,.7,1.2,0x89f3f8,5,0);
 }
}
const lampColors=[0xff6550,0xffcf61,0x53e8d8,0xff85b7];
function buildMarket(){
 for(let i=0;i<95;i++){
  const a=rand()*TAU,r=42+rand()*45;
  ball(sin(a)*r,10+rand()*35,cos(a)*r,.14,.14,.14,0xffecb6,5,3);
 }
 for(let i=0;i<7;i++){
  const z=-25+i*7.5;
  for(const s of [-1,1]){
   const x=s*7.5,col=lampColors[(i+s+1)%4];
   box(x,.57,z,3,1.15,4.9,col);box(x,1.18,z,3.2,.16,5.2,cream);solid(x,z,3,5,3.5);
   for(const t of [-1,1])cyl(x-s*1.1,0,z+2.3*t,.1,4.6,brown);
   for(let j=-3;j<=3;j++){
    box(x,3.22,z+j*.75,4,.28,.76,j%2?col:cream);
    ball(x-s,1.55,z+j*.61,.28,.3,.27,lampColors[(j+3)%4]);
   }
   tree(s*15,z,5.5,true);
  }
  for(let j=-5;j<=5;j++){
   const y=4+.025*j*j,c=lampColors[(i+j+5)%4];
   rod(j-1,y-.025*(2*j-1),z,j,y,z,.04,navy,5);
   ball(j,y-.36,z,.28,.36,.28,c,8,5);cyl(j,y-.84,z,.06,.2,0xfcb534,6);
  }
 }
 for(let s of [-1,1])rod(s*5,0,29,0,10,29,.4,cream);
 solid(0,29,11,2,17);
}
function ferrisWheel(t){
 const hub=pt(0,10,29);
 for(let i=0;i<12;i++){
  const a=t*.12+i*TAU/12,x=8*sin(a),y=10+8*cos(a);
  rod(...hub,x,y,29,.09,cream);rod(x,y,29,8*sin(a+PI/6),10+8*cos(a+PI/6),29,.18,0xffca50);
  box(x,y-.74,29,1.77,1.2,1.62,lampColors[i%4]);box(x,y-.44,29,1.35,.46,1.7,cream);
 }
 ball(...hub,1.1,1.1,.65,0xffb52a);
}
