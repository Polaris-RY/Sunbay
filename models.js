// Change the palette, hat, top and backpack independently, or add another outfit.
const clothes=[
 {name:'橘子汽水',cost:0,top:0xf58b2c,pants:0x31597a,hat:0xffca66,bag:0x327e71,hair:0x512d27,type:0},
 {name:'海盐水手',cost:0,top:0x3888c0,pants:0xf6f1da,hat:0xfcf3db,bag:0xc26236,hair:0x452935,type:1},
 {name:'樱桃野餐',cost:20,top:0xe34957,pants:0x80293c,hat:0xf47687,bag:0xfddd9d,hair:0x683628,type:2},
 {name:'薄荷骑手',cost:32,top:0x1c947d,pants:0x293f52,hat:0x2f534c,bag:0xffac32,hair:0x29202d,type:3},
 {name:'晚霞魔法师',cost:48,top:0x705dbd,pants:0x363458,hat:0x52558a,bag:0xffb941,hair:0xf1c5a1,type:4},
 {name:'珊瑚船长',cost:36,top:0x22698b,pants:0x203050,hat:0xfff8df,bag:0xff8045,hair:0x37292e,type:5},
 {name:'森林游侠',cost:45,top:0x448257,pants:0x623b22,hat:0x925c2c,bag:0xf2b63b,hair:0xbc6031,type:6},
 {name:'花火浴衣',cost:58,top:0xd94e89,pants:0x523575,hat:0x62375b,bag:0xffbf6a,hair:0x412542,type:7},
 {name:'云朵白兔',cost:75,top:0x87cbd8,pants:0xeee8ff,hat:0xfff6f0,bag:0xec95ac,hair:0x875d49,type:8}
];
const gear=[
 {name:'空手',color:0x9baca6,cost:0,desc:'收起手里的工具，轻装出发。'},
 {name:'竹节鱼竿',color:0xbd8442,cost:0,desc:'在渔港下竿，鱼咬钩后有 1.4 秒收线。'},
 {name:'珊瑚海竿',color:0x2399b7,cost:55,desc:'收线时间延长至 2.4 秒，每条鱼多卖 5 金币。'},
 {name:'探宝罗盘',color:0xe8ae38,cost:38,desc:'寻宝时在小地图显示宝箱方向和距离。'},
 {name:'疾风靴',color:0x4b86de,cost:45,desc:'步行和奔跑速度提高 25%。'},
 {name:'萤火提灯',color:0xd45b53,cost:50,desc:'夜市翻牌时，每局可照亮全部牌面一次。'}
];
const accessories=[
 {name:'自然',color:0x98b19c,cost:0},
 {name:'海风墨镜',color:0x294565,cost:0},
 {name:'草莓蝴蝶结',color:0xf15979,cost:16},
 {name:'雏菊花环',color:0xffc53f,cost:28},
 {name:'星星耳机',color:0x765dc7,cost:35},
 {name:'雪白兔耳',color:0xe7b0c8,cost:40}
];
const crops=[
 {name:'胡萝卜',seconds:12,price:12,color:0xff7c19},
 {name:'番茄',seconds:22,price:22,color:0xe64024},
 {name:'金南瓜',seconds:36,price:36,color:0xffb020}
];
function person(x,y,z,dir,look,phase,walking=false,hand=0,style={}){
 let s=clothes[look],skin=0xffbe8c;
 const item=style.gear||0;
 group(x,y,z,dir,()=>{
   let t=walking?sin(phase)*.62:sin(phase*.7)*.045,bob=walking?abs(t)*.095:.018+sin(phase*.7)*.012;
  for(let side of [-1,1]){
   group(.149*side,.62+bob,0,0,()=>{
    cyl(0,-.46,0,.113,.46,s.pants,8,.137);
    box(0,-.485,.043,.236,.151,.329,item===4?0x246dde:cream);box(0,-.565,.05,.241,.053,.343,item===4?0xffbf43:0x384151);
    if(item===4){cyl(0,-.44,0,.132,.15,0x367de5);box(0,-.33,0,.267,.044,.263,cream)}
   },t*side);
   group(side*.33,1.014+bob,0,0,()=>{
    cyl(0,-.263,0,.107,.295,s.top,8,.122);ball(0,-.357,0,.094,.125,.097,skin,7,4);
    if(side===1&&item&&item!==4)group(.08,-.35,0,0,()=>heldTool(item),-.78)
   },side===1&&item&&item!==4?.78-t*.18:-t*side+hand*(side===1?1:.1))
  }
  group(0,bob,0,0,()=>{
   cyl(0,.521,0,.306,.55,s.top,10,.297,.8);
   cyl(0,.526,0,.314,.052,s.type===3?0xffca47:cream,10,.312,.8);
   if(s.type===2||s.type===4)cyl(0,.392,0,.394,.36,s.top,12,.276,.88);
   if(s.type===1)for(let i=0;i<3;i++)cyl(0,.685+i*.096,0,.31,.034,cream,12,.309,.81);
   for(let side of [-1,1]){box(.194*side,.894,.186,.062,.351,.038,s.bag);box(.205*side,1.054,-.056,.068,.066,.43,s.bag)}
   box(0,.838,-.273,.465,.478,.22,s.bag);box(0,.867,-.39,.424,.152,.061,s.bag);
   box(0,.825,-.432,.079,.104,.022,0xffda79);
   ball(0,1.392,-.058,.414,.425,.412,s.hair,12,8);
   ball(0,1.34,.084,.361,.341,.347,skin,12,8);
   for(let k of [-1,1]){
    ball(.338*k,1.251,.009,.092,.124,.102,skin,6,4);
    ball(.147*k,1.34,.4,.035,.058,.023,0x38212b,7,5);
    ball(.147*k+.009,1.361,.422,.011,.014,.008,0xfff9da,6,4);
    ball(.216*k,1.266,.345,.056,.027,.017,0xf18367,6,4);
    ball(k*.333,1.281,.194,.069,.184,.082,s.hair,7,4);
    if(s.type<3)ball(k*.292,1.093,-.19,.141,.234,.166,s.hair,8,4);
    ball(k*.147,1.574,.282,.169,.109,.145,s.hair,7,4)
   }
   for(let i of [-1,1])rod(0,1.225,.419,i*.053,1.247,.419,.011,0x733832,5);
   cyl(0,1.609,s.type===3?.12:0,s.type===0?.553:s.type===4?.555:.442,.069,s.hat,16,.438);
   if(s.type===4){cyl(0,1.67,0,.385,.546,s.hat,10,.096);ball(0,2.215,0,.088,.088,.088,0xffda6c)}
   else ball(0,1.694,-.012,.391,s.type===2?.182:.225,.382,s.hat,12,6);
   cyl(0,1.67,0,.4,.068,s.type===0?red:s.type===1?navy:cream,12,.392);
   if(s.type===2)ball(0,1.902,0,.063,.068,.064,red);
   if(s.type===5){box(0,1.744,.38,.26,.16,.07,navy);ball(0,1.744,.426,.064,.06,.02,0xffc03a)}
   if(s.type===6){cyl(0,1.61,0,.536,.055,s.hat);rod(-.29,1.66,.19,-.51,1.99,.27,.058,0x5abe7b,6,.01)}
   if(s.type===7){cyl(0,.36,0,.382,.4,s.top,10,.29,.87);cyl(0,.61,0,.322,.143,s.bag);for(const k of [-1,1])ball(.34*k,1.72,0,.16,.174,.17,s.hair)}
   if(s.type===8)for(const k of [-1,1])ball(k*.317,1.106,-.22,.16,.21,.18,cream);
   ornament(style.accessory||0,s.type===8)
  })
 })
}
function heldTool(id){
 if(id===1||id===2){
  rod(-.04,-.18,-.09,.39,1.58,.66,.041,gear[id].color,7,.012);
  ball(.12,.13,.03,.078,.085,.076,navy);
  rod(.39,1.58,.66,.39,.55,.66,.007,cream,4);
  ball(.39,.53,.66,.056,.097,.056,red);cyl(.39,.52,.66,.058,.038,cream);
 }else if(id===3){
  cyl(.09,0,0,.177,.08,0xffb733);cyl(.09,.08,0,.146,.016,navy);
  rod(.09,.106,-.12,.09,.106,.12,.03,red,5,0)
 }else if(id===5){
  cyl(.09,-.39,0,.144,.29,0xffd952);cyl(.09,-.1,0,.175,.075,red);cyl(.09,-.441,0,.156,.05,red);
  for(const k of [-1,1])box(.09+k*.132,-.245,0,.03,.3,.045,red)
 }
}
function ornament(id,bunny){
 if(id===1){
  box(0,1.35,.438,.52,.035,.03,navy);
  for(let k of [-1,1]){ball(.155*k,1.34,.439,.14,.102,.044,navy);box(.16*k-.023,1.38,.481,.065,.018,.01,0xb2ecff)}
 }else if(id===2){
  for(let k of [-1,1])ball(.24+.116*k,1.715,.334,.106,.121,.061,0xff436b);
  ball(.24,1.715,.391,.062,.066,.058,0xffba51)
 }else if(id===3){
  for(let i=0;i<10;i++){
   const a=i*TAU/10;
   group(.427*sin(a),1.74,.427*cos(a),a,()=>{
    for(let j=0;j<5;j++)ball(.066*sin(j*TAU/5),.066*cos(j*TAU/5),0,.048,.05,.033,cream,5,3);
    ball(0,0,.031,.055,.055,.04,0xffad2b,6,3)
   })
  }
 }else if(id===4){
  for(let k of [-1,1]){ball(k*.43,1.357,.048,.132,.198,.159,0x795bce);ball(k*.526,1.357,.05,.058,.117,.118,0xffcd49)}
 }
 if(bunny||id===5)for(let k of [-1,1]){
  ball(k*.23,2.043,0,.112,.35,.092,0xfff7ef);ball(k*.23,2.04,.055,.067,.265,.051,0xf399af)
 }
}
function vehicle(car,driver,wing,boost){
 group(car.x,car.y,car.z,car.a,()=>{
  const paint=0xf04632,black=0x243344;
  box(0,.46,0,1.88,.32,3.81,black);box(0,.71,0,1.95,.48,3.79,paint);
  box(0,.963,1.06,1.77,.16,1.59,paint);
  box(0,1.014,-1.42,1.83,.23,.9,paint);
  for(let s of [-1,1]){
   box(s*.18,1.049,1.11,.191,.017,1.47,cream);box(s*.18,1.135,-1.43,.191,.018,.88,cream);
   box(s*.954,.965,-.196,.117,.263,1.82,paint);
   for(let z of [-1.19,1.197]){
    group(s*.939,.422,z,0,()=>{
     group(s*.033,0,0,PI/2,()=>{
      cyl(0,-.155,0,.401,.31,0x172538,14);cyl(0,-.16,0,.264,.32,0xffedcc,12);cyl(0,-.17,0,.153,.34,0x36516a,8)
     },s*PI/2)
    })
   }
   box(s*.467,1.103,-.547,.604,.68,.175,0x3a3843);box(s*.46,1.357,-.54,.434,.23,.22,0x242838);
   box(s*.634,.807,1.911,.464,.203,.052,0xfff4bc);box(s*.657,.805,-1.919,.427,.183,.08,0xffb34b);
   box(s*.644,.464,-1.927,.291,.13,.13,black);box(s*.632,1.197,-1.715,.093,.26,.091,black);
   if(wing>.018)group(s*.933,.819,0,0,()=>{
    let u=pt(0,0,1.05),v=pt(s*2.9*wing,.124,-1.32),w=pt(0,0,-1.17);
    face([u,v,w],0xffcc4e,1);face([u,pt(s*2.9*wing,.034,-1.32),w],red,.83);
    box(s*2.78*wing,.183,-1.26,.165,.51,.76,red);
    box(s*2.78*wing,.45,-1.26,.169,.068,.77,cream)
   });
   if(boost){group(s*.638,.464,-1.95,0,()=>cyl(0,0,0,.126,.77+.2*sin(performance.now()*.022),0x68eeff,6,0),PI/2)}
  }
  box(0,.639,1.926,.781,.24,.04,black);box(0,.683,-1.94,.551,.184,.05,cream);
  box(0,1.312,-1.71,2.11,.095,.31,paint);
  group(0,1.217,.593,0,()=>{box(0,0,0,1.66,.46,.057,0x458998);box(0,.254,0,1.74,.063,.084,black)},.51);
   if(driver)person(-.415,-.095,-.149,0,driver.look,0,false,0,{accessory:driver.accessory});
 },car.pitch)
}
function plant(i,seed,time){
 if(!seed)return;
 let [x,z]=plots[i],type=crops[seed.id],progress=clamp((time-seed.when)/(type.seconds*1000),0,1);
 for(let a of [-1,1])for(let b of [-1,1]){
  let h=.166+.46*progress;
  group(x+.42*a,.24,z+.419*b,0,()=>{
   if(progress>.21){
    let r=progress*(seed.id===2?.365:.23);
    if(seed.id===0)cyl(0,0,0,r*.51,h*.68,type.color,8,r);
    else ball(0,r*.82,0,r,r*.96,r,type.color,9,5)
   }
   for(let s of [-1,1])rod(0,h*.43,0,s*.197,h*1.22,.09*b,.067,0x2a964f,5,.102);
   rod(0,h*.51,0,.024,h*1.35,-.146,.072,0x62bf39,6,.091)
  })
 }
 if(progress>=1)ball(x,1.675+.09*sin(time*.003),z,.131,.19,.13,0xffcb26,6,3)
}
function mill(t){
 group(-12,6.61,-12.82,0,()=>{
  ball(0,0,0,.414,.41,.36,0xe95538,8,5);
  for(let i=0;i<4;i++){
   let a=t*.64+i*PI/2,S=sin(a),C=cos(a);
   rod(0,0,0,S*4.35,C*4.35,0,.084,brown,6);
   let p=(r,w)=>pt(r*S+w*C,r*C-w*S,-.012);face([p(.65,0),p(4.31,0),p(4.31,.824),p(.65,.254)],cream,1)
  }
 })
}
