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

var spriteRows = {
  heroDown:[
    ".......HH.......","......hHHh......",".....hHHHHh.....",".....hhHHhh.....",
    "....hhsssshh....","....hssSSSsh....","....hssese sh....".replace(/ /g,""),
    ".....hssss h.....".replace(/ /g,""),"......sSSs......",".....gRRRRg.....",
    "....gRRRRRRg....","...gRRRbbRRRg...","...RRRRbbRRRR...","....RRRggRRR....",
    ".....RRggRR.....",".....RRggRR.....","....RR....RR....","....kk....kk....",
    "....kk....kk....","...kkk....kkk...","...kkk....kkk...","...kkkk..kkkk...","....kkkkkkkk....",".....kkkkkk....."
  ],
  heroUp:[
    ".......HH.......","......hHHh......",".....hHHHHh.....","....hHHHHHHh....",
    "....hhHHHHhh....","....hRRRRRRh....","...hRRggggRRh...","...RRRRggRRRR...",
    "...RRRRRRRRRR...","....RRRRRRRR....","....RRRbbRRR....",".....RRbbRR.....",
    ".....RRbbRR.....","....RR....RR....","....kk....kk....","...kkk....kkk...",
    "....kk....kk....",".....kkkkkk.....","......kkkk......"
  ],
  heroSide:[
    "......HHH.......",".....hHHHHh.....",".....hhHHHHh....",".....hsssssh....",
    ".....hssSSSsh...","......hseseh....",".......ssss.....",".......sSSs.....",
    "......gRRRRg....",".....gRRRRRRg...","....gRRRbbRRRg..","....RRRRbbRRRR..",
    ".....RRRggRRR...","......RRggRR....","......RR...RR...",".....kk....kk...",
    ".....kk....kk...","....kkkk..kkkk.."
  ],
  blueDown:[
    ".......HH.......","......hHHh......",".....hHHHHh.....",".....hhHHhh.....",
    "....hhsssshh....","....hssSSSsh....","....hssese sh....".replace(/ /g,""),".....hssssh......",
    "......sSSs......",".....gBBBBg.....","....gBBBBBBg....","...gBBBbbBBB g...".replace(/ /g,""),
    "...BBBBbbBBBB...","....BBBggBBB....",".....BBggBB.....",".....BBggBB.....",
    "....BB....BB....","....kk....kk....","...kkk....kkk...","...kkkk..kkkk..."
  ],
  goldDown:[
    ".......HH.......","......hHHh......",".....hHHHHh.....",".....hhHHhh.....",
    "....hhsssshh....","....hssSSSsh....","....hssese sh....".replace(/ /g,""),".....hssssh......",
    "......sSSs......",".....gYYYYg.....","....gYYYYYYg....","...gYYYbbYYYg...",
    "...YYYYbbYYYY...","....YYYggYYY....",".....YYggYY.....",".....YYggYY.....",
    "....YY....YY....","....kk....kk....","...kkk....kkk...","...kkkk..kkkk..."
  ],
  guard:[
    ".......HH.......","......hHHh......",".....hHHHHh.....","....hhHHHHhh....",
    "....hhsssshh....","....hssSSSsh....","....hsseessh....",".....hssssh.....",
    "......sSSs......",".....gMMMMg.....","....gMMMMMMg....","...gMMMbbMMMg...",
    "...MMMMbbMMMM...","....MMMggMMM....",".....MMggMM.....","....RR....RR....",
    "...RRR....RRR...","...kkk....kkk..."
  ],
  oldMan:[
    ".......WW.......","......wWWWw.....",".....wWWWWWWw...","....wwWWWWWWww..",
    "....wwssssssww..","....wssSSSSssw..","....wssseesssw..",".....ssssss.....",
    "......SSSS......",".....gGGGGg.....","....gGGGGGGg....","...gGGGbbGGGg...",
    "...GGGGbbGGGG...","....GGGggGGG....",".....GGggGG.....","....kk....kk....",
    "...kkk....kkk..."
  ],
  courier:[
    ".......HH.......","......hHHh......",".....hHHHHh.....","....hhHHHHhh....",
    "....hhsssshh....","....hssSSSsh....","....hsseessh....",".....hssssh.....",
    "......sSSs......",".....gOOOOg.....","....gOOOOOOg....","...gOOOggOOOg...",
    "...OOOOggOOOO...","....OOOggOOO....",".....OOggOO.....","....kk....kk....",
    "...kkk....kkk..."
  ],
  bandit:[
    ".......hh.......","......hHHh......",".....hhHHhh.....",".....hsssshh....",
    "....hssSSSsh....","....hssese sh....".replace(/ /g,""),".....hssssh.....",
    "......sSSs......",".....gDDDDg.....","....gDDDDDDg....","...gDDDbbDDDg...",
    "...DDDDbbDDDD...","....DDDggDDD....","...ddDDggDDdd...","...dd......dd...",
    "...kk......kk...","..kkk......kkk.."
  ],
  boss:[
    "......HHHH......",".....hHHHHHh....","....hhHHHHHHh...","....hsssssssh...",
    "...hssSSSSSssh..","...hssse e ssh..".replace(/ /g,""),"...hssssssss h..".replace(/ /g,""),
    ".....sSSSSs.....","....gMMMMMMg....","...gMMMMMMMMg...","..gMMMbbbbMMMg..",
    "..MMMMbbbbMMMM..","...MMMggggMMM...","...RRRRggRRRR...","...RRR....RRR...",
    "..kkk......kkk..","..kkk......kkk.."
  ],
  wolf:[
    ".............",".....wwww....","...wwWWWWww..","..wwWWWWWWWw.",
    ".wwWWWWWWWWww","wwWWWWWWWWWWw","wwWWwWWWWwWWw","wwWWWWWWWWWWw",
    ".wWWWWWWWWWw.","..wWWWWWWWw..","...wWWWWWw...","....ww.ww....",
    "...kk...kk...","..kkk...kkk.."
  ],
  guardian:[
    "......HHHH......",".....hHHHHHh....","....hhHHHHHHh...","....hsssssssh...",
    "...hssSSSSSssh..","...hsse eessh..".replace(/ /g,""),"...hssssssssh...",
    ".....sSSSSs.....","....gMMMMMMg....","...gMMMMMMMMg...","..gMMMbbbbMMMg..",
    "..MMMMbbbbMMMM..","...MMMggggMMM...","...RRRRggRRRR...","...RRR....RRR...",
    "..kkk......kkk..","..kkk......kkk.."
  ]
};

function pixelColors(robe) {
  var red=robe || "#8d3b31", lighter="#c56b4f", shadow="#562820";
  if(robe==="#315c72") { red="#315c72"; lighter="#6091a7"; shadow="#203b50"; }
  if(robe==="#a18a4d") { red="#9b8144"; lighter="#d4b66c"; shadow="#66532e"; }
  if(robe==="#8d4936") { red="#6d4936"; lighter="#a17a53"; shadow="#433020"; }
  return {
    ".":null,"h":"#201810","H":"#4b3020","s":"#e3bd91","S":"#b77e61",
    "e":"#2a1c15","r":shadow,"R":red,"l":lighter,"g":"#d7b66f",
    "b":"#493526","k":"#241e18","m":"#858b83","M":"#d9d0ad",
    "B":"#315c72","Y":"#a18a4d","D":"#5a4030","d":"#38291e",
    "W":"#c5c2a7","w":"#88836f","O":"#9a5a3d"
  };
}
function drawPixelSprite(x,y,rows,colors,scale,flip) {
  var max=0,i,j,row,ch,offset;
  for(i=0;i<rows.length;i++) if(rows[i].length>max) max=rows[i].length;
  for(i=0;i<rows.length;i++) {
    row=rows[i]; offset=Math.floor((max-row.length)/2);
    for(j=0;j<row.length;j++) {
      ch=row.charAt(j);
      if(colors[ch]) {
        var xx=flip ? max-1-(offset+j) : offset+j;
        rect(x+xx*scale,y+i*scale,scale,scale,colors[ch]);
      }
    }
  }
}
function spriteFor(kind,face) {
  if(kind==="blue") return spriteRows.blueDown;
  if(kind==="gold") return spriteRows.goldDown;
  if(kind==="guard") return spriteRows.guard;
  if(kind==="herbalist") return spriteRows.oldMan;
  if(kind==="traveler") return spriteRows.courier;
  if(kind==="bandit") return spriteRows.bandit;
  if(kind==="boss") return spriteRows.boss;
  if(kind==="wolf") return spriteRows.wolf;
  if(kind==="guardian") return spriteRows.guardian;
  if(face==="up") return spriteRows.heroUp;
  if(face==="left" || face==="right") return spriteRows.heroSide;
  return spriteRows.heroDown;
}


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
  name:"沈孤鴻", map:"town", x:5, y:5, steps:0, facing:"down",
  flags:{}, gold:35, exp:0, level:1, encounter:0
};
var battle = null;
var currentActor = 0;
var spritePixelScale = 2;
var lastMoveTick = 0;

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
  rect(0,0,640,480,"#171b16");
  rect(8,8,624,464,"#6c6045");
  rect(12,12,616,456,"#161f1d");
  rect(18,18,604,444,"#24352b");
  /* 山巒、雲霧與夕照均以像素塊逐層繪製 */
  rect(465,42,92,92,"#8f805d");
  rect(473,50,76,76,"#c2a875");
  rect(482,59,58,58,"#d5bd89");
  for(x=0;x<640;x+=8) {
    rect(x,170+(x%7)*3,32,3,"#475c43");
    rect(x,203+(x%9)*2,40,3,"#354b38");
  }
  rect(0,238,640,242,"#26372a");
  rect(0,292,640,188,"#1d2d23");
  for(x=0;x<640;x+=24) {
    rect(x,262+(x%6)*3,19,3,"#8c825e");
    rect(x+7,315+(x%4)*5,23,2,"#69794d");
  }
  /* 山門 */
  rect(77,142,12,118,"#35271b"); rect(103,142,12,118,"#35271b");
  rect(63,131,67,12,"#8c5635"); rect(70,123,54,8,"#c29b5e");
  rect(70,149,9,106,"#765034"); rect(111,149,8,106,"#765034");
  rect(78,169,34,7,"#1b241b");
  /* 松樹 */
  for(x=23;x<112;x+=9) {
    rect(x,151+(x%4)*5,8,69,"#1e3828");
    rect(x-5,165+(x%3)*6,17,7,"#31573a");
  }
  for(x=518;x<614;x+=10) {
    rect(x,165+(x%5)*3,8,76,"#1c3526");
    rect(x-5,179+(x%4)*4,17,7,"#335a39");
  }
  text("太 康 年 間",320,62,40,"#e8d7b3","center");
  text("TAI  KANG  CHRONICLES",320,112,12,"#cbb17a","center");
  text("山河有信　刀劍無言",320,155,18,"#e1d0a5","center");
  darkFrame(164,212,312,105);
  text("一段埋藏於太康年間的江湖舊事",320,229,15,"#e7d4a9","center");
  text("新　　開　　始",320,260,18,"#f1dfb6","center");
  text("在下："+state.name,320,362,14,"#ddc99b","center");
  text("按 Enter 踏入江湖",320,389,12,"#adbd9a","center");
  text("原創故事．像素人物．回合制武俠",320,438,10,"#788b72","center");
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
  var px=x*TILE, py=y*TILE, n;
  rect(px,py,TILE,TILE,tileColor(c,x,y));
  if(c==="g") {
    rect(px+4+(x*7%20),py+4+(y*5%22),2,2,"#91a565");
    rect(px+19,py+9+(x%5),2,4,"#789052");
    rect(px+8,py+24,3,2,"#405d38");
    if((x*3+y*7)%11===0) {
      rect(px+14,py+13,3,3,"#c2ad74");
      rect(px+13,py+12,5,1,"#e2cb8d");
    }
  } else if(c===".") {
    rect(px+2,py+3,10,3,"#c6ae7f");
    rect(px+17,py+8,9,2,"#987d54");
    rect(px+7,py+21,6,3,"#8c754f");
    rect(px+21,py+25,8,2,"#d1b889");
    rect(px+14,py+15,3,2,"#89724e");
  } else if(c==="H") {
    rect(px,py,32,7,"#5b3025");
    rect(px+1,py+2,30,4,"#9f563b");
    rect(px+3,py+8,26,17,"#8c4933");
    for(n=3;n<30;n+=7) {
      rect(px+n,py+8,2,16,"#bd7950");
      rect(px+n+2,py+11,2,12,"#713b2c");
    }
    rect(px+2,py+25,28,4,"#4c3425");
    rect(px+5,py+28,22,2,"#d0a16a");
  } else if(c==="T") {
    rect(px+13,py+17,7,15,"#62422a");
    rect(px+4,py+9,25,18,"#203f2b");
    rect(px+7,py+4,20,20,"#2c5936");
    rect(px+10,py+1,13,18,"#426b3f");
    rect(px+9,py+9,6,6,"#63854c");
    rect(px+20,py+13,5,5,"#547c43");
    rect(px+4,py+19,6,5,"#294b32");
    rect(px+22,py+6,4,4,"#6c8c4e");
    rect(px+14,py+25,4,4,"#8a744b");
  } else if(c==="s") {
    rect(px+2,py+4,10,6,"#999079");
    rect(px+4,py+5,7,2,"#c0b393");
    rect(px+17,py+15,12,7,"#625d50");
    rect(px+19,py+16,8,2,"#aaa087");
    rect(px+8,py+26,8,4,"#5d584b");
    rect(px+10,py+26,5,1,"#b4a98a");
  } else if(c==="~") {
    rect(px+2,py+7,16,2,palette.water2);
    rect(px+13,py+15,15,2,"#315b66");
    rect(px+5,py+24,19,2,palette.water2);
    rect(px+20,py+5,7,2,"#80a1a0");
  } else {
    rect(px+2,py+2,28,28,"#3e3629");
    rect(px+5,py+5,22,22,"#796b50");
    rect(px+8,py+8,16,3,"#9c8b69");
  }
}

function drawPerson(px,py,robe,hair,skin,weapon,large,kind) {
  var style=kind || "hero";
  var rows=spriteFor(style,state.facing || "down");
  var scale=large?3:2;
  var colors=pixelColors(robe);
  if(kind==="herbalist") colors.W="#ded2b4";
  rect(px+6,py+21,21,5,"#2a241b");
  rect(px+8,py+22,16,2,"#55432c");
  drawPixelSprite(px,py-(large?0:27),rows,colors,scale,kind==="hero" && state.facing==="right");
  if(!large) {
    rect(px+12,py+13,2,1,"#d8c89e");
  }
}

function drawMap() {
  var m=currentMap(),x,y,npc;
  for(y=0;y<HEIGHT;y++) for(x=0;x<WIDTH;x++) drawTile(x,y,m.rows[y].charAt(x));
  if(state.map==="town") {
    rect(50,58,148,5,"#4d3525"); rect(52,53,144,4,"#c38c54");
    rect(420,58,166,5,"#4d3525"); rect(422,53,162,4,"#c38c54");
    text("悅 來 客 棧",124,72,12,"#efd39d","center");
    text("振 遠 鏢 局",502,72,12,"#efd39d","center");
    rect(64,172,3,34,"#5d4428"); rect(73,168,2,38,"#bd965e");
    rect(58,168,16,5,"#c5a16b");
  }
  if(state.map==="forest") {
    rect(264,94,4,35,"#63462c");
    rect(249,98,34,5,"#6b8b4c");
    rect(255,88,22,12,"#315f3b");
    rect(285,205,15,4,"#c5b48a");
    rect(312,215,10,3,"#81765c");
  }
  for(npc=0;npc<npcs.length;npc++) {
    var person=npcs[npc];
    if(person.map===state.map) {
      var kind=person.id==="guard"?"guard":(person.id==="herbalist"?"herbalist":(person.id==="traveler"?"traveler":"bandit"));
      drawPerson(person.x*TILE,person.y*TILE,"#8d4936","#29211b","#d5ad80","#c8b98e",false,kind);
      rect(person.x*TILE-5,person.y*TILE-15,42,13,"#261c13");
      text(person.avatar,person.x*TILE+16,person.y*TILE-14,11,"#f0dca9","center");
    }
  }
  drawPerson((state.x-1)*TILE,state.y*TILE,"#315c72","#29211b","#d5ad80","#c8b98e",false,"blue");
  drawPerson((state.x-2)*TILE,state.y*TILE,"#a18a4d","#33261b","#d5ad80","#d2c08d",false,"gold");
  drawPerson(state.x*TILE,state.y*TILE,"#8b3b31","#241d18","#dfb88e","#d6c28f",false,"hero");
  rect(8,8,202,23,"#241d13");
  text(m.name,17,11,14,"#f0ddb0");
  text("太康七年・秋",623,11,12,"#ead7a7","right");
}

function drawPortrait(x,y,index) {
  var c=party[index], robe=c.robe, rows=index===1?spriteRows.blueDown:(index===2?spriteRows.goldDown:spriteRows.heroDown);
  var colors=pixelColors(robe);
  rect(x,y,58,78,"#1e160e");
  rect(x+2,y+2,54,74,"#ad8b50");
  rect(x+4,y+4,50,70,index===1?"#526f70":(index===2?"#7a6841":"#52614c"));
  rect(x+7,y+7,44,64,"#30382c");
  drawPixelSprite(x+6,y+5,rows,colors,3,false);
  rect(x+7,y+67,44,5,"#39271a");
  rect(x+10,y+68,38,2,"#d0b36f");
  if(c.hp<=0) {
    rect(x+4,y+4,50,70,"#574d40");
    text("昏",x+29,y+26,17,"#e2d2a9","center");
  }
}
function drawBar(x,y,w,h,value,max,color) {
  var part=max>0?Math.max(0,Math.min(1,value/max)):0;
  rect(x,y,w,h,"#211b14");
  rect(x+1,y+1,w-2,h-2,"#5d5542");
  rect(x+2,y+2,Math.floor((w-4)*part),h-4,color);
}

function drawStatusPanel() {
  var i,x,cardY=271;
  rect(0,256,640,224,"#17150f");
  rect(0,256,640,3,"#b18c54");
  for(i=0;i<party.length;i++) {
    x=9+i*210;
    darkFrame(x,cardY,202,180);
    drawPortrait(x+8,cardY+13,i);
    text(party[i].name,x+78,cardY+13,15,"#ecd9ac");
    text(party[i].role,x+78,cardY+34,11,"#bba574");
    text("等級 "+state.level,x+78,cardY+53,10,"#9e987d");
    text("氣",x+77,cardY+72,10,"#e1c69a");
    drawBar(x+93,cardY+73,93,9,party[i].hp,party[i].maxHp,"#a83f32");
    text(party[i].hp+"/"+party[i].maxHp,x+188,cardY+71,9,"#dbc99d","right");
    text("術",x+77,cardY+92,10,"#e1c69a");
    drawBar(x+93,cardY+93,93,9,party[i].mp,party[i].maxMp,"#63844c");
    text(party[i].mp+"/"+party[i].maxMp,x+188,cardY+91,9,"#dbc99d","right");
    text("力",x+77,cardY+112,10,"#e1c69a");
    drawBar(x+93,cardY+113,93,9,party[i].sp||0,party[i].maxSp||60,"#47748c");
    text((party[i].sp||0)+"/"+(party[i].maxSp||60),x+188,cardY+111,9,"#dbc99d","right");
    line(x+10,cardY+137,x+190,cardY+137,"#695238");
    text("攻 "+party[i].atk+"　防 "+party[i].def,x+14,cardY+146,10,"#bba87c");
  }
  text("經驗 "+state.exp+"/"+(state.level*35),16,459,10,"#9f9576");
  text("銀兩 "+state.gold,625,459,11,"#d7bb7d","right");
}

function drawDialog() {
  if(!dialogData) return;
  frame(12,264,616,205);
  rect(24,278,93,165,"#241b12");
  rect(27,281,87,159,"#c5ae7a");
  rect(30,284,81,153,"#364536");
  var portraitRows=dialogData.id==="herbalist"?spriteRows.oldMan:(dialogData.id==="guard"?spriteRows.guard:(dialogData.id==="traveler"?spriteRows.courier:spriteRows.bandit));
  drawPixelSprite(38,294,portraitRows,pixelColors("#8d4936"),4,false);
  text(dialogData.name,132,280,17,"#783725");
  line(131,306,606,306,"#a58c5e");
  var str=dialogData.lines[dialogIndex]||"", max=24, i=0, row=0;
  while(i<str.length) {
    text(str.substr(i,max),134,322+row*29,17,"#282015");
    i+=max; row++;
  }
  text(dialogIndex<dialogData.lines.length-1?"Enter／空白鍵　繼續 ▼":"Enter／空白鍵　結束對話 ×",604,441,11,"#6a5130","right");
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
  rect(0,0,640,256,"#7d8460");
  rect(0,0,640,94,"#8b906b");
  rect(0,94,640,162,"#a08b60");
  for(x=0;x<640;x+=8) {
    rect(x,73+(x%7)*2,28,3,"#75825c");
    rect(x+11,101+(x%9)*2,31,3,"#6b784e");
  }
  for(x=0;x<640;x+=32) {
    rect(x,147+(x%5)*5,17,3,"#c1a87a");
    rect(x+12,211+(x%4)*3,11,3,"#7b694b");
  }
  rect(30,43,180,4,"#586645"); rect(30,47,180,2,"#3f583b");
  rect(430,55,190,4,"#586645"); rect(430,59,190,2,"#3f583b");
  rect(0,244,640,12,"#746344");
}

function drawEnemy() {
  var rows=spriteFor(battle.kind,"down"), colors=pixelColors("#6d4637");
  var sc=battle.kind==="wolf"?5:4;
  rect(406,205,178,9,"#625339");
  rect(421,204,148,5,"#9a8256");
  drawPixelSprite(445,44,rows,colors,sc,false);
  if(battle.kind==="boss" || battle.kind==="guardian") {
    rect(512,70,4,112,"#b8aa81");
    rect(505,61,18,10,"#d4c79d");
    rect(508,54,12,8,"#665b45");
  }
}

function drawBattleMenu() {
  var opts, i, x=18, y=119;
  if(battleSub==="magic") opts=["烈火符　仙術 8","回春術　仙術 10","返回"];
  else if(battleSub==="items") opts=["金創藥　×"+itemCount("金創藥"),"回元散　×"+itemCount("回元散"),"返回"];
  else opts=["攻擊","奇術","物品","撤退"];
  frame(x,y,190,opts.length*27+25);
  for(i=0;i<opts.length;i++) {
    if(i===battleMenu) {
      rect(x+12,y+11+i*27,164,23,"#bda06c");
      text("▶",x+18,y+14+i*27,13,"#49301b");
      text(opts[i],x+41,y+14+i*27,14,"#24170f");
    } else {
      text(opts[i],x+41,y+14+i*27,14,"#463521");
    }
  }
}

function drawBattle() {
  drawBattleBackground();
  text("江湖爭鋒",20,12,17,"#f1d8a3");
  text("太康七年・秋",620,15,12,"#f0d9a9","right");
  drawEnemy();
  text(battle.name,503,24,17,"#fff0ca","center");
  text("敵方氣血",500,184,11,"#f0dcb5","center");
  drawBar(405,201,196,12,battle.hp,battle.maxHp,"#a83e32");
  drawBattleMenu();
  frame(224,184,382,55);
  text(battleMessage,415,202,13,"#2c2116","center");
  drawStatusPanel();
  text("輪到："+party[currentActor].name+"　↑ ↓ 選擇　Enter 確認",605,244,10,"#eddbb6","right");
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
  if(dx<0) state.facing="left";
  else if(dx>0) state.facing="right";
  else if(dy<0) state.facing="up";
  else state.facing="down";
  if(blocked(nx,ny)) { draw(); return; }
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
    state.flags.firstBandit=true; beginBattle("bandit"); return;
  }
  if(state.map==="forest" && nx===15 && ny===5 && !state.flags.leaderDefeated) {
    beginBattle("boss"); return;
  }
  if(state.map==="cave" && nx===14 && ny===5 && !state.flags.guardianDefeated) {
    beginBattle("guardian"); return;
  }
  if(state.map==="forest" && state.steps%9===0 && Math.random()<0.22) {
    beginBattle("wolf"); return;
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
    {name:state.name,role:"劍客",hp:108,maxHp:108,mp:42,maxMp:42,atk:17,def:7,robe:"#8b3b31",sp:60,maxSp:60},
    {name:"柳青",role:"醫者",hp:86,maxHp:86,mp:62,maxMp:62,atk:11,def:5,robe:"#315c72",sp:70,maxSp:70},
    {name:"秦牧",role:"刀客",hp:120,maxHp:120,mp:28,maxMp:28,atk:19,def:9,robe:"#a18a4d",sp:55,maxSp:55}
  ];
  items=[{name:"金創藥",count:3},{name:"回元散",count:2}];
  quests=[]; journal=[];
  state.map="town"; state.x=5; state.y=5; state.facing="down"; state.gold=35; state.exp=0; state.level=1; state.steps=0;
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