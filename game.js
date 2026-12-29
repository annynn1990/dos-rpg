(function () {
"use strict";

/* 太康年間
   以 DOS 年代程序式寫法製作：var、function、固定畫布、鍵盤事件。
   遊戲畫面使用自行繪製的原創像素素材，不載入外部圖檔或套件。
*/
var canvas = document.getElementById("screen");
var ctx = canvas.getContext("2d");
var nameInput = document.getElementById("hero-name");
var startButton = document.getElementById("start-button");
var loadButton = document.getElementById("load-button");
var loadFile = document.getElementById("load-file");
var TILE = 32;
var FIELD_HEIGHT = 256;
var WIDTH = 20;
var HEIGHT = 8;
var mode = "title";
var panelName = "";
var battleMenu = 0;
var battleSub = "";
var dialogData = null;
var dialogIndex = 0;
var battleMessage = "";
var messageTimer = 0;

var palette = {
  grass: "#557344", grass2: "#607e4b", grass3: "#49663d",
  path: "#ae9369", path2: "#c0a77b", path3: "#8b744f",
  wall: "#30291e", wall2: "#59462e", roof: "#884b35",
  roof2: "#a65c40", roof3: "#6a382b", wood: "#60472f",
  leaf: "#244b32", leaf2: "#37633b", leaf3: "#547845",
  stone: "#77705c", stone2: "#96876a", water: "#3d6871",
  water2: "#5a8790", paper: "#e6d5ad", paper2: "#cfba8b",
  ink: "#241c12", gold: "#d7b66d", red: "#a33f32",
  blue: "#4b7794", green: "#668044"
};

var maps = {
  town: {
    name: "太康城・南街",
    rows: [
      "####################",
      "#gggggggggggggggggg#",
      "#gHHHHgggggggHHHHHg#",
      "#gHHHHgggggggHHHHHg#",
      "#gggggggggggggggggg#",
      "#gggg..............#",
      "#gggggggggggggggggg#",
      "####################"
    ],
    exits: [{x:18,y:5,to:"forest",tx:1,ty:5,label:"城外古道"}]
  },
  forest: {
    name: "城郊・楓林古道",
    rows: [
      "####################",
      "#gggggggggggggggggg#",
      "#ggTggggggggggTgggg#",
      "#ggTggggggggggTgggg#",
      "#gggggggggggggggggg#",
      "#.................g#",
      "#gggggggggggggggggg#",
      "####################"
    ],
    exits: [
      {x:1,y:5,to:"town",tx:17,ty:5,label:"太康城"},
      {x:18,y:5,to:"cave",tx:1,ty:5,label:"荒山石窟"}
    ]
  },
  cave: {
    name: "荒山・藏兵石窟",
    rows: [
      "####################",
      "#ssssssssssssssssss#",
      "#ssssss....ssssssss#",
      "#ssssss....ssssssss#",
      "#ssssssssssssssssss#",
      "#.................#",
      "#ssssssssssssssssss#",
      "####################"
    ],
    exits: [{x:1,y:5,to:"forest",tx:17,ty:5,label:"楓林古道"}]
  }
};

var npcs = [
  {id:"inn",map:"town",x:8,y:4,name:"客棧掌櫃",avatar:"掌",lines:[
    "客官，太康七年秋，江湖上出了件怪事。",
    "振遠鏢局押送一只古匣出城，三日前便失了消息。聽說匣上刻著前朝年號。"
  ],action:"rumor"},
  {id:"guard",map:"town",x:14,y:4,name:"沈捕頭",avatar:"捕",lines:[
    "在下沈捕頭。失蹤鏢隊最後一次露面，是在城西楓林。",
    "若少俠願意查探，便沿南街出城。林中有山賊攔路，還請多加小心。"
  ],action:"quest"},
  {id:"herbalist",map:"town",x:3,y:5,name:"藥鋪老者",avatar:"藥",lines:[
    "行走江湖，身上總要帶些救命之物。",
    "這兩株金創藥贈與少俠，盼你平安歸來。"
  ],action:"herb"},
  {id:"traveler",map:"forest",x:10,y:4,name:"受傷鏢師",avatar:"鏢",lines:[
    "少俠……山賊奪了木匣，往荒山石窟去了。",
    "匣中藏著一枚銅符，據說與太康年間一樁舊案有關。切不可讓它落入歹人之手。"
  ],action:"witness"}
];

var party = [];
var items = [];
var quests = [];
var journal = [];
var state = {
  name:"沈孤鴻", map:"town", x:5, y:5, steps:0,
  flags:{}, gold:35, exp:0, level:1, encounter:0
};
var battle = null;
var currentActor = 0;

function rect(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
}
function line(x1,y1,x2,y2,color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x1+0.5,y1+0.5);
  ctx.lineTo(x2+0.5,y2+0.5);
  ctx.stroke();
}
function text(s,x,y,size,color,align) {
  ctx.font = size + "px 新細明體, PMingLiU, MingLiU, serif";
  ctx.textAlign = align || "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = color || palette.ink;
  ctx.fillText(String(s),x,y);
}
function frame(x,y,w,h) {
  rect(x,y,w,h,"#281b10");
  rect(x+2,y+2,w-4,h-4,"#98774a");
  rect(x+5,y+5,w-10,h-10,palette.paper);
  rect(x+7,y+7,w-14,h-14,palette.paper2);
  line(x+8,y+8,x+w-9,y+8,"#f1e3c1");
  line(x+8,y+8,x+8,y+h-9,"#f1e3c1");
  line(x+9,y+h-9,x+w-9,y+h-9,"#856b45");
  line(x+w-9,y+9,x+w-9,y+h-9,"#856b45");
}
function darkFrame(x,y,w,h) {
  rect(x,y,w,h,"#1c130c");
  rect(x+3,y+3,w-6,h-6,"#765333");
  rect(x+6,y+6,w-12,h-12,"#241b12");
  line(x+7,y+7,x+w-8,y+7,"#c39b5c");
  line(x+7,y+7,x+7,y+h-8,"#c39b5c");
}
function currentMap() { return maps[state.map]; }
function livingCount() {
  var n = 0, i;
  for (i=0;i<party.length;i++) if (party[i].hp>0) n++;
  return n;
}
function addJournal(s) {
  journal.unshift(s);
  if (journal.length>30) journal.length=30;
}
function addQuest(id,title,desc) {
  var i;
  for (i=0;i<quests.length;i++) if (quests[i].id===id) return;
  quests.push({id:id,title:title,desc:desc,done:false});
  addJournal("接獲事略："+title);
}
function completeQuest(id) {
  var i;
  for (i=0;i<quests.length;i++) {
    if (quests[i].id===id && !quests[i].done) {
      quests[i].done=true;
      state.exp += 20;
      state.gold += 18;
      addJournal("完成事略："+quests[i].title);
      checkLevel();
    }
  }
}
function checkLevel() {
  var need = state.level * 35;
  if (state.exp>=need) {
    state.exp -= need;
    state.level++;
    party[0].maxHp += 14;
    party[0].maxMp += 5;
    party[0].hp = party[0].maxHp;
    party[0].mp = party[0].maxMp;
    party[0].atk += 3;
    party[0].def += 1;
    addJournal("武藝精進，升至第 "+state.level+" 級。");
  }
}
function setMessage(s) {
  battleMessage = s;
  messageTimer = 180;
}
function drawTitle() {
  var x,y;
  rect(0,0,640,400,"#171b16");
  rect(8,8,624,384,"#6c6045");
  rect(12,12,616,376,"#161f1d");
  for (y=24;y<250;y+=16) {
    for (x=20;x<620;x+=16) {
      if (((x+y)/16)%3===0) rect(x,y,8,2,"#273b2d");
    }
  }
  rect(0,248,640,152,"#26352b");
  rect(0,292,640,108,"#192820");
  /* 遠山與夕照 */
  rect(452,40,82,82,"#b69a65");
  rect(460,48,66,66,"#c8ad77");
  rect(0,190,640,80,"#31483a");
  rect(0,222,640,48,"#263c33");
  for (x=0;x<640;x+=32) {
    rect(x,208+(x%5)*3,45,4,"#405a42");
  }
  rect(0,263,640,3,"#8b8060");
  rect(0,277,640,2,"#6a7455");
  /* 山門與松 */
  rect(78,138,16,116,"#382d20");
  rect(64,134,44,10,"#8a5735");
  rect(72,121,27,8,"#b58b55");
  rect(72,149,6,88,"#715034");
  rect(92,149,6,88,"#715034");
  for (x=28;x<110;x+=8) rect(x,116+(x%3)*3,10,60,"#203a2b");
  for (x=520;x<610;x+=9) rect(x,160+(x%4)*2,12,80,"#1e392b");
  text("太 康 年 間",320,65,38,"#e5d3a8","center");
  text("TAI  KANG  CHRONICLES",320,112,12,"#cbb17a","center");
  text("山河有信　刀劍無言",320,155,18,"#e1d0a5","center");
  darkFrame(178,202,284,94);
  text("一段埋藏於太康年間的江湖舊事",320,216,15,"#e7d4a9","center");
  text("新  開  始",320,247,18,"#f1dfb6","center");
  text("在下："+state.name,320,326,14,"#ddc99b","center");
  text("請輸入姓名後，按「開始遊戲」或 Enter",320,352,12,"#adbd9a","center");
  text("本遊戲為原創故事與原創像素繪圖",320,377,10,"#788b72","center");
}
function tileColor(c,x,y) {
  if (c==="g") return ((x*7+y*13)%4===0)?palette.grass2:(((x+y)%5===0)?palette.grass3:palette.grass);
  if (c===".") return ((x+y)%3===0)?palette.path2:palette.path;
  if (c==="H") return palette.roof;
  if (c==="T") return palette.leaf;
  if (c==="s") return ((x+y)%4===0)?palette.stone2:palette.stone;
  if (c==="~") return palette.water;
  return palette.wall;
}
function drawTile(x,y,c) {
  var px=x*TILE, py=y*TILE, i;
  rect(px,py,TILE,TILE,tileColor(c,x,y));
  if (c==="g") {
    rect(px+5+(x*7%17),py+6+(y*5%15),2,3,"#8ca05b");
    rect(px+22,py+20,2,2,"#344f34");
  } else if (c===".") {
    rect(px+4,py+7,5,2,"#d0b88b");
    rect(px+18,py+23,7,2,"#90754e");
  } else if (c==="H") {
    rect(px,py+3,32,5,palette.roof3);
    for(i=3;i<32;i+=8) rect(px+i,py+10,2,16,"#bd7950");
    rect(px+3,py+26,26,4,"#4d3525");
    rect(px+9,py+13,5,5,"#dfb878");
  } else if (c==="T") {
    rect(px+13,py+18,7,13,"#5a3c26");
    rect(px+5,py+7,23,18,palette.leaf2);
    rect(px+10,py+2,15,19,palette.leaf);
    rect(px+9,py+10,5,5,palette.leaf3);
    rect(px+21,py+15,5,5,"#416d3d");
  } else if (c==="s") {
    rect(px+3,py+5,8,3,"#aea184");
    rect(px+18,py+18,9,4,"#625b4a");
    rect(px+11,py+27,5,2,"#b1a184");
  } else if (c==="~") {
    rect(px+4,py+8,14,2,palette.water2);
    rect(px+18,py+22,10,2,palette.water2);
  } else {
    rect(px+2,py+2,28,28,"#3e3629");
    rect(px+5,py+5,22,22,"#796b50");
  }
}
function drawPerson(px,py,robe,hair,skin,weapon,large) {
  var k=large?2:1, w=large?64:32, h=large?64:32, ox=px+(w-32*k)/2, oy=py+(h-32*k)/2;
  function p(a,b,c,d,col) { rect(ox+a*k,oy+b*k,c*k,d*k,col); }
  p(8,27,16,3,"#30271d");
  p(10,23,5,7,"#3b2b22"); p(18,23,5,7,"#3b2b22");
  p(8,13,17,12,robe); p(5,15,5,10,robe); p(23,15,5,10,robe);
  p(10,15,13,2,"#dfc58b");
  p(11,5,11,10,skin); p(9,3,15,5,hair); p(11,1,11,4,hair);
  p(13,9,2,2,"#231b15"); p(19,9,2,2,"#231b15");
  p(12,0,10,2,weapon||hair);
  if (weapon) { p(25,14,2,13,weapon); p(24,12,4,2,"#d5c79c"); }
}
function drawMap() {
  var m=currentMap(), x,y,n;
  for(y=0;y<HEIGHT;y++) for(x=0;x<WIDTH;x++) drawTile(x,y,m.rows[y].charAt(x));
  if(state.map==="town") {
    rect(64,62,128,4,"#c38c54");
    rect(64,66,128,3,"#4d3525");
    rect(448,62,128,4,"#c38c54");
    rect(448,66,128,3,"#4d3525");
    text("悅來客棧",128,83,13,"#f1d9a4","center");
    text("振遠鏢局",512,83,13,"#f1d9a4","center");
  }
  for(n=0;n<npcs.length;n++) {
    var npc=npcs[n];
    if(npc.map===state.map) {
      drawPerson(npc.x*TILE,npc.y*TILE,"#8d4936","#29211b","#d5ad80","#c8b98e",false);
      rect(npc.x*TILE-4,npc.y*TILE-10,40,13,"#261c13");
      text(npc.avatar,npc.x*TILE+16,npc.y*TILE-10,11,"#f0dca9","center");
    }
  }
  /* 隊伍同伴跟隨主角 */
  drawPerson((state.x-1)*TILE,state.y*TILE,"#315c72","#29211b","#d5ad80","#c8b98e",false);
  drawPerson((state.x-2)*TILE,state.y*TILE,"#a18a4d","#33261b","#d5ad80","#d2c08d",false);
  drawPerson(state.x*TILE,state.y*TILE,"#8b3b31","#241d18","#dfb88e","#d6c28f",false);
  rect(8,8,202,23,"#241d13");
  text(m.name,17,11,14,"#f0ddb0");
  text("太康七年・秋",623,11,12,"#ead7a7","right");
}
function drawPortrait(x,y,index) {
  var c=party[index];
  rect(x,y,45,48,"#24170e");
  rect(x+2,y+2,41,44,"#b8a06d");
  rect(x+4,y+4,37,40,"#3c473b");
  rect(x+14,y+10,18,18,"#d6ad83");
  rect(x+11,y+7,23,8,"#2d2119");
  rect(x+11,y+7,5,20,"#2d2119");
  rect(x+17,y+18,3,2,"#231a13");
  rect(x+27,y+18,3,2,"#231a13");
  rect(x+11,y+28,23,11,c.robe);
  rect(x+14,y+30,17,2,"#dbc68e");
  if(c.hp<=0) rect(x+4,y+4,37,40,"#554c42");
}
function drawBar(x,y,w,h,value,max,color) {
  var part=max>0?Math.max(0,Math.min(1,value/max)):0;
  rect(x,y,w,h,"#211b14");
  rect(x+1,y+1,w-2,h-2,"#5d5542");
  rect(x+2,y+2,Math.floor((w-4)*part),h-4,color);
}
function drawStatusPanel() {
  var i,x;
  rect(0,256,640,144,"#17150f");
  rect(0,256,640,3,"#b18c54");
  for(i=0;i<party.length;i++) {
    x=12+i*210;
    drawPortrait(x,273,i);
    text(party[i].name,x+54,270,14,"#e7d5ab");
    text(party[i].role,x+54,290,11,"#bda979");
    text("氣",x+54,309,10,"#d8c69e");
    drawBar(x+69,310,105,9,party[i].hp,party[i].maxHp,palette.red);
    text(party[i].hp+"/"+party[i].maxHp,x+180,308,10,"#d6c59f","right");
    text("內",x+54,327,10,"#d8c69e");
    drawBar(x+69,328,105,8,party[i].mp,party[i].maxMp,palette.blue);
    text(party[i].mp+"/"+party[i].maxMp,x+180,326,10,"#d6c59f","right");
    text("攻 "+party[i].atk+"　防 "+party[i].def,x+54,347,10,"#a99a77");
  }
  line(213,270,213,390,"#625039");
  line(423,270,423,390,"#625039");
  text("等級 "+state.level+"　經驗 "+state.exp+"/"+(state.level*35),16,371,10,"#9f9576");
  text("銀兩 "+state.gold,625,371,11,"#d7bb7d","right");
}
function drawDialog() {
  if(!dialogData) return;
  frame(14,264,612,126);
  rect(24,275,64,91,"#2c2519");
  rect(27,278,58,85,"#c8b48a");
  drawPerson(40,295,"#8c4937","#292019","#d7b18b","#d2c28e",true);
  text(dialogData.name,105,278,16,"#7d3a29");
  line(104,301,604,301,"#aa9162");
  var str=dialogData.lines[dialogIndex]||"", max=27, i=0, row=0;
  while(i<str.length) {
    text(str.substr(i,max),106,313+row*24,16,"#282015");
    i+=max; row++;
  }
  text(dialogIndex<dialogData.lines.length-1?"Enter／空白鍵　繼續 ▼":"Enter／空白鍵　結束對話 ×",604,367,11,"#6a5130","right");
}
function drawField() {
  drawMap();
  if(dialogData) drawDialog();
  else drawStatusPanel();
  if(mode==="panel") drawModal();
  if(messageTimer>0 && !dialogData && mode==="field") {
    frame(120,202,400,43);
    text(battleMessage,320,215,14,"#302316","center");
  }
}
function drawModal() {
  var title="", rows=[], i, y=105;
  if(panelName==="items") {
    title="隨身行囊";
    rows=["金創藥　×"+itemCount("金創藥")+"　恢復四十氣血","回元散　×"+itemCount("回元散")+"　恢復三十內力","按 Esc 返回"];
  } else if(panelName==="quests") {
    title="江湖事略";
    rows=[];
    if(quests.length===0) rows.push("尚未接獲江湖委託。");
    for(i=0;i<quests.length;i++) rows.push((quests[i].done?"【已畢】 ":"【待辦】 ")+quests[i].title+"："+quests[i].desc);
    rows.push("按 Esc 返回");
  } else {
    title="俠士人物";
    rows=[];
    for(i=0;i<party.length;i++) rows.push(party[i].name+"　"+party[i].role+"　等級 "+state.level+"　攻 "+party[i].atk+"　防 "+party[i].def);
    rows.push("武學：破風劍、回春術、烈火符");
    rows.push("按 Esc 返回");
  }
  frame(100,62,440,276);
  text(title,320,79,20,"#753a27","center");
  line(120,108,520,108,"#a48a5c");
  for(i=0;i<rows.length;i++) {
    text(rows[i],128,y+i*33,14,"#2d2115");
  }
}
function itemCount(name) {
  var i;
  for(i=0;i<items.length;i++) if(items[i].name===name) return items[i].count;
  return 0;
}
function findItem(name) {
  var i;
  for(i=0;i<items.length;i++) if(items[i].name===name) return items[i];
  return null;
}
function drawBattleBackground() {
  var x,y;
  rect(0,0,640,256,"#77784d");
  rect(0,0,640,95,"#7d8460");
  rect(0,95,640,161,"#9a8b5f");
  rect(0,65,640,42,"#69764c");
  for(x=0;x<640;x+=32) {
    rect(x,118+(x%5)*5,17,3,"#b5a174");
    rect(x+12,190+(x%4)*3,11,3,"#76684b");
  }
  rect(30,42,180,4,"#586645");
  rect(30,46,180,2,"#3f583b");
  rect(430,54,190,4,"#586645");
  rect(430,58,190,2,"#3f583b");
}
function drawEnemy() {
  var e=battle, x=430, y=63;
  if(!e) return;
  if(e.kind==="wolf") {
    rect(x+20,y+55,112,38,"#403a30");
    rect(x+94,y+30,45,42,"#554a37");
    rect(x+122,y+42,30,20,"#5d503a");
    rect(x+124,y+28,10,20,"#3d3427");
    rect(x+100,y+25,8,28,"#403629");
    rect(x+34,y+85,15,34,"#3e3428");
    rect(x+108,y+85,15,34,"#3e3428");
    rect(x+147,y+48,8,5,"#e0c276");
    rect(x+16,y+63,20,12,"#554936");
    rect(x+12,y+65,11,5,"#30271d");
  } else {
    var robe=e.kind==="boss"?"#69402f":"#51463a";
    rect(x+36,y+100,28,26,"#34271c");
    rect(x+76,y+100,28,26,"#34271c");
    rect(x+30,y+50,88,64,robe);
    rect(x+18,y+57,24,52,robe);
    rect(x+108,y+57,24,52,robe);
    rect(x+50,y+21,52,43,"#d0a47b");
    rect(x+43,y+15,66,20,"#282018");
    rect(x+45,y+20,12,30,"#282018");
    rect(x+86,y+20,15,30,"#282018");
    rect(x+61,y+40,5,4,"#211912");
    rect(x+88,y+40,5,4,"#211912");
    rect(x+50,y+72,48,8,"#c4a267");
    rect(x+126,y+67,8,77,"#9e9c8a");
    rect(x+122,y+59,16,11,"#dfd0a8");
  }
}
function drawBattleMenu() {
  var opts, i, x=20, y=143;
  if(battleSub==="magic") opts=["烈火符　內力 8","回春術　內力 10","返回"];
  else if(battleSub==="items") opts=["金創藥　×"+itemCount("金創藥"),"回元散　×"+itemCount("回元散"),"返回"];
  else opts=["攻擊","奇術","物品","撤退"];
  darkFrame(x,y,178,opts.length*26+23);
  for(i=0;i<opts.length;i++) {
    if(i===battleMenu) {
      rect(x+11,y+10+i*26,154,22,"#b99a5b");
      text("▶",x+17,y+12+i*26,13,"#3a2413");
      text(opts[i],x+37,y+12+i*26,14,"#24170f");
    } else {
      text(opts[i],x+37,y+12+i*26,14,"#e2d1a9");
    }
  }
}
function drawBattle() {
  drawBattleBackground();
  text("江湖爭鋒",20,12,17,"#f1d8a3");
  text("太康七年・秋",620,15,12,"#f0d9a9","right");
  drawEnemy();
  text(battle.name,502,24,17,"#fff0ca","center");
  text("敵方氣血",500,133,11,"#f0dcb5","center");
  drawBar(405,151,196,12,battle.hp,battle.maxHp,"#a83e32");
  drawBattleMenu();
  frame(215,183,392,58);
  text(battleMessage,411,202,14,"#2c2116","center");
  drawStatusPanel();
  if(battleSub==="magic" || battleSub==="items") text("選擇指令　↑ ↓　Enter",605,244,9,"#eddbb6","right");
  else text("輪到："+party[currentActor].name+"　↑ ↓ 選擇　Enter 確認",605,244,10,"#eddbb6","right");
}
function draw() {
  if(mode==="title") drawTitle();
  else if(mode==="battle") drawBattle();
  else drawField();
}
function blocked(x,y) {
  var c, rows=currentMap().rows;
  if(x<0 || y<0 || x>=WIDTH || y>=HEIGHT) return true;
  c=rows[y].charAt(x);
  return c==="#" || c==="H" || c==="T" || c==="~";
}
function distance(x1,y1,x2,y2) {
  return Math.abs(x1-x2)+Math.abs(y1-y2);
}
function findNearbyNpc() {
  var i,n;
  for(i=0;i<npcs.length;i++) {
    n=npcs[i];
    if(n.map===state.map && distance(state.x,state.y,n.x,n.y)<=1) return n;
  }
  return null;
}
function openDialog(npc) {
  dialogData=npc;
  dialogIndex=0;
  draw();
}
function finishDialog() {
  var action=dialogData.action;
  dialogData=null;
  if(action==="rumor") state.flags.rumor=true;
  if(action==="quest") {
    addQuest("forest","楓林查探","前往城外楓林，查明失蹤鏢隊的去向。");
    state.flags.questStarted=true;
  }
  if(action==="herb" && !state.flags.herbGift) {
    items[0].count+=2;
    state.flags.herbGift=true;
    setMessage("藥鋪老者送你兩株金創藥。");
  }
  if(action==="witness") {
    addQuest("box","追回古匣","擊敗石窟中的守匣刀客，取回刻有舊年號的銅匣。");
    state.flags.witness=true;
    completeQuest("forest");
  }
  draw();
}
function talk() {
  var npc=findNearbyNpc(), i, ex;
  if(npc) {
    if(npc.action==="herb" && state.flags.herbGift) {
      setMessage("藥鋪老者：少俠保重。");
      draw();
      return;
    }
    openDialog(npc);
    return;
  }
  ex=currentMap().exits;
  for(i=0;i<ex.length;i++) {
    if(distance(state.x,state.y,ex[i].x,ex[i].y)<=1) {
      if(ex[i].to==="cave" && !state.flags.leaderDefeated) {
        setMessage("石窟被山賊封鎖，先尋得古匣線索。");
        draw();
        return;
      }
      changeMap(ex[i].to,ex[i].tx,ex[i].ty);
      return;
    }
  }
  setMessage("四下無人，只有秋風掠過林梢。");
  draw();
}
function changeMap(to,x,y) {
  state.map=to; state.x=x; state.y=y;
  addJournal("來到："+maps[to].name);
  setMessage("你來到"+maps[to].name+"。");
  draw();
}
function move(dx,dy) {
  var nx=state.x+dx, ny=state.y+dy, i, ex;
  if(blocked(nx,ny)) return;
  state.x=nx; state.y=ny; state.steps++;
  ex=currentMap().exits;
  for(i=0;i<ex.length;i++) {
    if(nx===ex[i].x && ny===ex[i].y) {
      if(ex[i].to==="cave" && !state.flags.leaderDefeated) {
        state.x-=dx; state.y-=dy;
        setMessage("洞口被山賊把守，尚不可進入。");
        draw();
        return;
      }
      changeMap(ex[i].to,ex[i].tx,ex[i].ty);
      return;
    }
  }
  if(state.map==="forest" && nx===6 && ny===5 && !state.flags.firstBandit) {
    state.flags.firstBandit=true;
    beginBattle("bandit");
    return;
  }
  if(state.map==="forest" && nx===15 && ny===5 && !state.flags.leaderDefeated) {
    beginBattle("boss");
    return;
  }
  if(state.map==="cave" && nx===14 && ny===5 && !state.flags.guardianDefeated) {
    beginBattle("guardian");
    return;
  }
  if(state.map==="forest" && state.steps%9===0 && Math.random()<0.22) {
    beginBattle("wolf");
    return;
  }
  draw();
}
function beginBattle(kind) {
  var data;
  if(kind==="wolf") data={kind:"wolf",name:"山林野狼",hp:55,maxHp:55,atk:11,def:1,exp:13,gold:5};
  else if(kind==="boss") data={kind:"boss",name:"黑風寨主",hp:145,maxHp:145,atk:18,def:5,exp:55,gold:48};
  else if(kind==="guardian") data={kind:"guardian",name:"守匣刀客",hp:175,maxHp:175,atk:21,def:7,exp:78,gold:70};
  else data={kind:"bandit",name:"攔路山賊",hp:72,maxHp:72,atk:12,def:2,exp:20,gold:15};
  battle=data;
  currentActor=nextLiving(-1);
  battleMenu=0; battleSub="";
  battleMessage=data.name+"喝道：「留下行囊！」";
  mode="battle";
  draw();
}
function nextLiving(start) {
  var i;
  for(i=start+1;i<party.length;i++) if(party[i].hp>0) return i;
  return -1;
}
function advanceActor() {
  var next=nextLiving(currentActor);
  if(next<0) enemyRound();
  else { currentActor=next; battleMenu=0; battleSub=""; }
  draw();
}
function battleWin() {
  var kind=battle.kind, rewardExp=battle.exp, rewardGold=battle.gold;
  state.exp+=rewardExp; state.gold+=rewardGold;
  addJournal("擊敗"+battle.name+"，得經驗 "+rewardExp+"、銀兩 "+rewardGold+"。");
  if(kind==="bandit") addJournal("山賊敗退，楓林深處傳來一聲號角。");
  if(kind==="boss") {
    state.flags.leaderDefeated=true;
    completeQuest("forest");
    addJournal("黑風寨主供出古匣藏於荒山石窟。");
  }
  if(kind==="guardian") {
    state.flags.guardianDefeated=true;
    completeQuest("box");
    addJournal("奪回古銅匣。第一回・江湖舊夢，至此告一段落。");
  }
  checkLevel();
  battle=null; mode="field"; battleSub="";
  setMessage("戰鬥勝利！獲得經驗 "+rewardExp+"、銀兩 "+rewardGold+"。");
  draw();
}
function enemyRound() {
  var i, target, damage;
  for(i=0;i<party.length;i++) {
    if(party[i].hp>0) {
      target=party[i];
      damage=Math.max(1,battle.atk-target.def+Math.floor(Math.random()*5));
      target.hp=Math.max(0,target.hp-damage);
      battleMessage=battle.name+"攻擊"+target.name+"，造成 "+damage+" 點傷害。";
    }
  }
  if(livingCount()===0) {
    var j;
    for(j=0;j<party.length;j++) party[j].hp=Math.max(1,Math.floor(party[j].maxHp/2));
    state.map="town"; state.x=5; state.y=5;
    state.gold=Math.max(0,state.gold-10);
    battle=null; mode="field";
    setMessage("眾人力竭，被城中百姓救回。銀兩遺失十兩。");
    draw();
    return;
  }
  currentActor=nextLiving(-1);
  battleMenu=0; battleSub="";
  draw();
}
function damageEnemy(amount) {
  battle.hp=Math.max(0,battle.hp-amount);
  if(battle.hp<=0) battleWin();
  else advanceActor();
}
function useMagic(index) {
  var actor=party[currentActor], damage, i, healed;
  if(index===0) {
    if(actor.mp<8) { battleMessage="內力不足，無法施展烈火符。"; draw(); return; }
    actor.mp-=8;
    damage=Math.max(9,actor.atk+Math.floor(Math.random()*9)+15-battle.def);
    battleMessage=actor.name+"使出烈火符，造成 "+damage+" 點傷害！";
    damageEnemy(damage);
  } else if(index===1) {
    if(actor.mp<10) { battleMessage="內力不足，無法施展回春術。"; draw(); return; }
    actor.mp-=10; healed=0;
    for(i=0;i<party.length;i++) {
      var old=party[i].hp;
      party[i].hp=Math.min(party[i].maxHp,party[i].hp+28);
      healed+=party[i].hp-old;
    }
    battleMessage=actor.name+"施展回春術，眾人恢復氣血。";
    advanceActor();
  } else {
    battleSub=""; battleMenu=0; draw();
  }
}
function useBattleItem(index) {
  var actor=party[currentActor], it;
  if(index===0) {
    it=findItem("金創藥");
    if(!it || it.count<1) { battleMessage="金創藥已用盡。"; draw(); return; }
    it.count--;
    actor.hp=Math.min(actor.maxHp,actor.hp+40);
    battleMessage=actor.name+"使用金創藥，恢復四十點氣血。";
    advanceActor();
  } else if(index===1) {
    it=findItem("回元散");
    if(!it || it.count<1) { battleMessage="回元散已用盡。"; draw(); return; }
    it.count--;
    actor.mp=Math.min(actor.maxMp,actor.mp+30);
    battleMessage=actor.name+"使用回元散，恢復三十點內力。";
    advanceActor();
  } else {
    battleSub=""; battleMenu=0; draw();
  }
}
function battleChoose() {
  if(battleSub==="magic") {
    useMagic(battleMenu);
    return;
  }
  if(battleSub==="items") {
    useBattleItem(battleMenu);
    return;
  }
  if(battleMenu===0) {
    var actor=party[currentActor];
    var damage=Math.max(1,actor.atk+Math.floor(Math.random()*8)-battle.def);
    battleMessage=actor.name+"揮劍攻擊，造成 "+damage+" 點傷害。";
    damageEnemy(damage);
  } else if(battleMenu===1) {
    battleSub="magic"; battleMenu=0; draw();
  } else if(battleMenu===2) {
    battleSub="items"; battleMenu=0; draw();
  } else {
    if(Math.random()<0.55) {
      battle=null; mode="field"; battleMessage="眾人趁隙脫身。"; draw();
    } else {
      battleMessage="退路被封，撤退失敗！";
      enemyRound();
    }
  }
}
function openPanel(which) {
  if(mode!=="field" || dialogData) return;
  panelName=which; mode="panel"; draw();
}
function saveGame() {
  var save={state:state,party:party,items:items,quests:quests,journal:journal};
  var blob=new Blob([JSON.stringify(save,null,2)],{type:"application/json"});
  var url=URL.createObjectURL(blob);
  var a=document.createElement("a");
  a.href=url; a.download="太康年間-存檔.json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  setMessage("存檔已匯出。請妥善保存 JSON 檔案。");
  draw();
}
function loadGame(file) {
  var reader=new FileReader();
  reader.onload=function() {
    try {
      var save=JSON.parse(reader.result);
      if(!save || !save.state || !save.party || !maps[save.state.map]) throw new Error("bad save");
      state=save.state; party=save.party; items=save.items||[]; quests=save.quests||[]; journal=save.journal||[];
      battle=null; dialogData=null; mode="field";
      setMessage("存檔讀取成功。");
      draw();
    } catch(e) {
      window.alert("存檔格式錯誤，無法讀取。");
    }
  };
  reader.readAsText(file);
}
function startGame() {
  state.name=(nameInput.value||"沈孤鴻").substr(0,8);
  party=[
    {name:state.name,role:"劍客",hp:108,maxHp:108,mp:42,maxMp:42,atk:17,def:7,robe:"#8b3b31"},
    {name:"柳青",role:"醫者",hp:86,maxHp:86,mp:62,maxMp:62,atk:11,def:5,robe:"#315c72"},
    {name:"秦牧",role:"刀客",hp:120,maxHp:120,mp:28,maxMp:28,atk:19,def:9,robe:"#a18a4d"}
  ];
  items=[{name:"金創藥",count:3},{name:"回元散",count:2}];
  quests=[]; journal=[];
  state.map="town"; state.x=5; state.y=5; state.gold=35; state.exp=0; state.level=1; state.steps=0;
  state.flags={}; state.encounter=0;
  addJournal("太康七年秋，你與同伴來到太康城。");
  mode="field"; draw();
}
function keyDown(e) {
  var k=e.key;
  if(mode==="title") {
    if(k==="Enter" || k===" ") { e.preventDefault(); startGame(); }
    return;
  }
  if(dialogData) {
    if(k==="Enter" || k===" ") {
      e.preventDefault();
      if(dialogIndex<dialogData.lines.length-1) { dialogIndex++; draw(); }
      else finishDialog();
    }
    return;
  }
  if(mode==="battle") {
    if(k==="ArrowUp" || k==="w" || k==="W") { battleMenu--; }
    else if(k==="ArrowDown" || k==="s" || k==="S") { battleMenu++; }
    else if(k==="Enter" || k===" ") { e.preventDefault(); battleChoose(); return; }
    else if(k==="Escape" && battleSub) { battleSub=""; battleMenu=0; }
    else if(k==="Escape") { return; }
    else return;
    var max=battleSub==="magic" || battleSub==="items"?3:4;
    if(battleMenu<0) battleMenu=max-1;
    if(battleMenu>=max) battleMenu=0;
    draw(); return;
  }
  if(mode==="panel") {
    if(k==="Escape" || k==="i" || k==="I" || k==="j" || k==="J" || k==="c" || k==="C") { mode="field"; draw(); }
    return;
  }
  if(k==="ArrowUp" || k==="w" || k==="W") move(0,-1);
  else if(k==="ArrowDown" || k==="s" || k==="S") move(0,1);
  else if(k==="ArrowLeft" || k==="a" || k==="A") move(-1,0);
  else if(k==="ArrowRight" || k==="d" || k==="D") move(1,0);
  else if(k==="Enter" || k===" ") { e.preventDefault(); talk(); }
  else if(k==="i" || k==="I") openPanel("items");
  else if(k==="j" || k==="J") openPanel("quests");
  else if(k==="c" || k==="C") openPanel("status");
  else if(k==="f" || k==="F") saveGame();
  else if(k==="Escape") { panelName=""; mode="field"; draw(); }
}
startButton.onclick=function() { startGame(); };
loadButton.onclick=function() { loadFile.click(); };
loadFile.onchange=function() { if(loadFile.files && loadFile.files[0]) loadGame(loadFile.files[0]); loadFile.value=""; };
document.addEventListener("keydown",keyDown,false);
draw();
})();