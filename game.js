(function () {
"use strict";

/*
  太康年間 - 1990 年代中國武俠 RPG
  固定 640 x 480 畫布、程序式 JavaScript、逐像素精靈與等角地圖。
  不使用框架、外部圖檔、外部字型、CDN 或瀏覽器儲存空間。
*/

var canvas = document.getElementById("screen");
var ctx = canvas.getContext("2d");
var nameInput = document.getElementById("hero-name");
var startButton = document.getElementById("start-button");
var loadButton = document.getElementById("load-button");
var loadFile = document.getElementById("load-file");

var SCREEN_W = 640;
var SCREEN_H = 480;
var TILE_W = 48;
var TILE_H = 24;
var ORIGIN_X = 320;
var ORIGIN_Y = 24;
var HUD_Y = 350;

var mode = "title";
var panelName = "";
var dialogData = null;
var dialogIndex = 0;
var message = "";
var messageTicks = 0;
var commandIndex = 0;
var battleMenu = 0;
var battleSub = "";
var battleActor = 0;
var tick = 0;
var walking = false;
var lastFacing = "down";

ctx.imageSmoothingEnabled = false;

var C = {
  outline:"#20180f", black:"#15130f", deep:"#282018",
  gold:"#c9a363", goldLight:"#e2c78c", goldDark:"#72502d",
  paper:"#e8d6ae", paper2:"#d2bb8e", paperDark:"#a58b5c",
  grass:"#65804b", grass2:"#789356", grassDark:"#425d39",
  grassLight:"#8ba267", path:"#b7a078", path2:"#d0b58a",
  pathDark:"#8e754f", water:"#386b79", water2:"#5a8b91",
  waterLight:"#84a8a0", stone:"#8e8978", stone2:"#b3a78c",
  roof:"#353b4b", roof2:"#54596a", roof3:"#242a38",
  wall:"#b18c5b", wall2:"#80603e", wood:"#69452d",
  red:"#b84235", redLight:"#df6b4f", green:"#7f9a4c",
  blue:"#4e83a5", blueLight:"#83b1c2",
  skin:"#e2b68e", skinDark:"#a76f52", skinLight:"#f0d2ac",
  hair:"#241b18", hair2:"#493027",
  white:"#e4ddc7"
};

var spriteData = {
  hero:{
    robe:"#345f86",
    rows:[
      ".......HHHH.......",
      "......hHHHHh......",
      ".....hHHHHHHh.....",
      ".....hhHHHHhh.....",
      "......oSSSSo......",
      "......SSSSSS......",
      "......SSEESS......",
      ".......SSSS.......",
      "........oo........",
      "......oRRRRRo.....",
      ".....oRRRRRRRo....",
      "....oRRRLLRRRRo...",
      "....RRRRLLRRRRR...",
      ".....RRRggRRR.....",
      "......RRggRR......",
      "......RRggRR......",
      ".....RR....RR.....",
      ".....bb....bb.....",
      ".....bb....bb.....",
      "....bbb....bbb....",
      "....kkk....kkk....",
      "...kkkk....kkkk...",
      "...kkkk....kkkk...",
      "....kkkkkkkkkk...."
    ]
  },
  woman:{
    robe:"#bd5d79",
    rows:[
      ".......HHHH.......",
      "......hHHHHh......",
      ".....hHHHHHHh.....",
      "....hHHHHHHHHh....",
      "....hhSSSSSShh....",
      ".....SSSSSSSS.....",
      ".....SSEESSSS.....",
      "......SSSSSS......",
      ".......oooo.......",
      ".....oRRRRRRo.....",
      "....oRRRRRRRRo....",
      "...oRRRLLLRRRRo...",
      "..oRRRRLLLLRRRRo..",
      "..RRRRRggRRRRRR...",
      "...RRRggggRRR.....",
      "....RRRggRRR......",
      "....RR....RR......",
      "...RRR....RRR.....",
      "...bbb....bbb.....",
      "...kkk....kkk.....",
      "..kkkk....kkkk....",
      "..kkkk....kkkk...."
    ]
  },
  warrior:{
    robe:"#6b7850",
    rows:[
      "......HHHHHH......",
      ".....hHHHHHHh.....",
      "....hHHHHHHHHh....",
      "....hhHHHHHHhh....",
      ".....oSSSSSSo.....",
      ".....SSSSSSSS.....",
      ".....SSEESSSS.....",
      "......SSSSSS......",
      ".......oooo.......",
      ".....oRRRRRRo.....",
      "....oRRRRRRRRo....",
      "...oRRRLLLLRRRRo..",
      "...RRRRLLLLRRRRR..",
      "...RRRRggggRRRR...",
      "....RRRggggRRR....",
      "....RRR....RRR....",
      "...RRR......RRR...",
      "...bb........bb...",
      "..bbb........bbb..",
      "..kkk........kkk..",
      "..kkkk......kkkk..",
      "..kkkk......kkkk.."
    ]
  },
  guard:{
    robe:"#9a7241",
    rows:[
      "......HHHHHH......",
      ".....hHHHHHHh.....",
      "....hHHHHHHHHh....",
      "....hhHHHHHHhh....",
      ".....oSSSSSSo.....",
      ".....SSSSSSSS.....",
      ".....SSEESSSS.....",
      "......SSSSSS......",
      ".......oooo.......",
      "....oRRRRRRRRo....",
      "...oRRRRRRRRRRo...",
      "...RRRLLLLLLRRR...",
      "...RRRRggggRRRR...",
      "...RRRRggggRRRR...",
      "....RRRggggRRR....",
      "....RRR....RRR....",
      "...RRR......RRR...",
      "...bb........bb...",
      "...kk........kk...",
      "..kkkk......kkkk.."
    ]
  },
  old:{
    robe:"#9a8c62",
    rows:[
      ".......WWWW.......",
      "......wWWWWw......",
      ".....wWWWWWWw.....",
      ".....wwWWWWww.....",
      "......oSSSSo......",
      ".....oSSSSSSo.....",
      ".....SSEESSss.....",
      "......SSSSSS......",
      ".......oooo.......",
      "......oRRRRRo......",
      ".....oRRRRRRRo.....",
      ".....RRRLLRRRR.....",
      "......RRggRRR......",
      ".......RRggRR......",
      ".......RR..RR......",
      "......bb....bb.....",
      "......kk....kk....."
    ]
  },
  bandit:{
    robe:"#75452f",
    rows:[
      ".......HHHH.......",
      "......hHHHHh......",
      ".....hHHHHHHh.....",
      "....hhHHHHHHhh....",
      ".....oSSSSSSo.....",
      ".....SSSSSSSS.....",
      ".....SSEESSSS.....",
      "......SSSSSS......",
      ".......oooo.......",
      ".....oRRRRRRo.....",
      "....oRRRRRRRRo....",
      "...oRRRLLRRRRRo...",
      "...RRRRggRRRRRR...",
      "....RRRgggRRR.....",
      "...RRRR...RRRR....",
      "...bb......bb.....",
      "..bbb......bbb....",
      "..kkk......kkk...."
    ]
  },
  boss:{
    robe:"#752f2c",
    rows:[
      ".....HHHHHHHH.....",
      "....hHHHHHHHHh....",
      "...hHHHHHHHHHHh...",
      "...hhHHHHHHHHhh...",
      "....oSSSSSSSSo....",
      "....SSSSSSSSSS....",
      "....SSEESSSSSS....",
      ".....SSSSSSSS.....",
      "......oooo........",
      "...oRRRRRRRRRo.....",
      "..oRRRRRRRRRRRo....",
      ".oRRRLLLLLLRRRRo...",
      ".RRRRRLLLLRRRRRR...",
      "..RRRRggggRRRRR....",
      "..RRRggggggRRR.....",
      ".RRR.... ....RRR...".replace(/ /g,""),
      ".bbb........bbb....",
      ".kkk........kkk...."
    ]
  },
  wolf:{
    robe:"#70634b",
    rows:[
      ".......wwww.......",
      ".....wwWWWWww.....",
      "...wwWWWWWWWWw....",
      "..wWWWWWWWWWWWw...",
      ".wWWWWWWWWWWWWWw..",
      "wWWWWWWWWWWWWWWWw.",
      "wWWWwWWWWWWwWWWWWw",
      "wWWWWWWWWWWWWWWWWw",
      ".wWWWWWWWWWWWWWWw.",
      "..wWWWWWWWWWWWWw..",
      "...wwWWWWWWWWww...",
      ".....ww....ww......",
      "....kk......kk.....",
      "...kkk......kkk...."
    ]
  },
  merchant:{
    robe:"#a47740",
    rows:[
      "......HHHHHH......",
      ".....hHHHHHHh.....",
      "....hHHHHHHHHh....",
      "....hhHHHHHHhh....",
      ".....oSSSSSSo.....",
      ".....SSSSSSSS.....",
      ".....SSEESSSS.....",
      "......SSSSSS......",
      ".......oooo.......",
      ".....oRRRRRRo.....",
      "....oRRRRRRRRo....",
      "...oRRRLLLLRRRRo..",
      "...RRRRggggRRRRR...",
      "....RRRggggRRR.....",
      "....RRR....RRR.....",
      "...bb......bb......",
      "...kk......kk......"
    ]
  }
};

function spritePalette(robe) {
  var p = {
    ".":null,"o":"#271a13","h":"#201710","H":"#493025",
    "w":"#c4c0a8","W":"#827c68","S":C.skinDark,"s":C.skinDark,
    "E":"#261914","e":"#261914","g":C.gold,"b":"#34302a",
    "k":"#211a17","R":robe||"#345f86","L":lighten(robe||"#345f86"),
    "r":darken(robe||"#345f86")
  };
  return p;
}
function lighten(hex) {
  if(hex==="#345f86") return "#74a5c1";
  if(hex==="#bd5d79") return "#e69aae";
  if(hex==="#6b7850") return "#a5b678";
  if(hex==="#9a7241") return "#c29a5d";
  if(hex==="#75452f") return "#ad714d";
  if(hex==="#752f2c") return "#ad5443";
  return "#b49b68";
}
function darken(hex) {
  if(hex==="#345f86") return "#203b59";
  if(hex==="#bd5d79") return "#793a50";
  if(hex==="#6b7850") return "#3d4c32";
  if(hex==="#9a7241") return "#604323";
  if(hex==="#75452f") return "#452c20";
  if(hex==="#752f2c") return "#481f20";
  return "#51402b";
}
function drawRect(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));
}
function drawText(s,x,y,size,color,align) {
  ctx.font=size+"px 新細明體, PMingLiU, MingLiU, serif";
  ctx.textAlign=align||"left";
  ctx.textBaseline="top";
  ctx.fillStyle=color||C.ink;
  ctx.fillText(String(s),x,y);
}
function drawLine(x1,y1,x2,y2,color,width) {
  ctx.strokeStyle=color;
  ctx.lineWidth=width||1;
  ctx.beginPath();
  ctx.moveTo(x1+0.5,y1+0.5);
  ctx.lineTo(x2+0.5,y2+0.5);
  ctx.stroke();
}
function fillPoly(points,color) {
  var i;
  ctx.beginPath();
  ctx.moveTo(points[0][0],points[0][1]);
  for(i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();
}
function frame(x,y,w,h) {
  drawRect(x,y,w,h,"#24180f");
  drawRect(x+2,y+2,w-4,h-4,C.goldDark);
  drawRect(x+5,y+5,w-10,h-10,C.paper);
  drawRect(x+8,y+8,w-16,h-16,C.paper2);
  drawLine(x+9,y+9,x+w-10,y+9,"#f6e7c6",1);
  drawLine(x+9,y+9,x+9,y+h-10,"#f6e7c6",1);
  drawLine(x+10,y+h-10,x+w-10,y+h-10,"#826744",1);
  drawLine(x+w-10,y+10,x+w-10,y+h-10,"#826744",1);
}
function blueFrame(x,y,w,h) {
  drawRect(x,y,w,h,"#1a120d");
  drawRect(x+2,y+2,w-4,h-4,C.goldDark);
  drawRect(x+5,y+5,w-10,h-10,"#151c2a");
  drawRect(x+8,y+8,w-16,h-16,"#1f2937");
  drawLine(x+9,y+9,x+w-10,y+9,"#b98e4c",1);
  drawLine(x+9,y+9,x+9,y+h-10,"#b98e4c",1);
  drawLine(x+w-10,y+10,x+w-10,y+h-10,"#5a4226",1);
  drawLine(x+10,y+h-10,x+w-10,y+h-10,"#5a4226",1);
}
function drawPixelSprite(kind,x,y,scale,flip) {
  var data=spriteData[kind]||spriteData.hero;
  var rows=data.rows;
  var colors=spritePalette(data.robe);
  var max=0,i,j,row,ch,off,xx;
  for(i=0;i<rows.length;i++) if(rows[i].length>max) max=rows[i].length;
  for(i=0;i<rows.length;i++) {
    row=rows[i];
    off=Math.floor((max-row.length)/2);
    for(j=0;j<row.length;j++) {
      ch=row.charAt(j);
      if(colors[ch]) {
        xx=flip ? max-1-(off+j) : off+j;
        drawRect(x+xx*scale,y+i*scale,scale,scale,colors[ch]);
      }
    }
  }
  return {width:max*scale,height:rows.length*scale};
}
function isoPoint(gx,gy) {
  return {x:ORIGIN_X+(gx-gy)*TILE_W/2,y:ORIGIN_Y+(gx+gy)*TILE_H/2};
}
function diamond(x,y,color) {
  fillPoly([[x,y-TILE_H/2],[x+TILE_W/2,y],[x,y+TILE_H/2],[x-TILE_W/2,y]],color);
}
function terrainAt(map,gx,gy) {
  var key=gy+","+gx;
  if(map.water[key]) return "water";
  if(map.bridge[key]) return "bridge";
  if(map.path[key]) return "path";
  return "grass";
}
function tileColor(kind,gx,gy) {
  if(kind==="water") return ((gx+gy)%2===0)?C.water:C.water2;
  if(kind==="bridge") return "#9b7951";
  if(kind==="path") return ((gx+gy)%3===0)?C.path2:C.path;
  return ((gx*7+gy*11)%5===0)?C.grass2:C.grass;
}
function drawTerrainTile(map,gx,gy) {
  var p=isoPoint(gx,gy);
  var kind=terrainAt(map,gx,gy);
  diamond(p.x,p.y,tileColor(kind,gx,gy));
  if(kind==="grass") {
    drawRect(p.x-12+(gx*5%17),p.y-2+(gy*3%7),2,2,C.grassLight);
    drawRect(p.x+7-(gy*2%8),p.y+3,2,1,C.grassDark);
    if((gx*3+gy*5)%13===0) {
      drawRect(p.x-2,p.y-4,2,2,"#c8b77e");
      drawRect(p.x+1,p.y-6,2,2,"#d5c18a");
    }
  } else if(kind==="path") {
    drawRect(p.x-16,p.y-3,6,2,"#d7bd91");
    drawRect(p.x+7,p.y+2,5,2,C.pathDark);
    drawRect(p.x-2,p.y+5,3,1,"#806746");
  } else if(kind==="water") {
    drawLine(p.x-15,p.y-3,p.x-5,p.y-5,C.waterLight,1);
    drawLine(p.x+4,p.y+2,p.x+15,p.y,C.waterLight,1);
    drawLine(p.x-2,p.y+6,p.x+7,p.y+4,"#315765",1);
  } else {
    drawLine(p.x-15,p.y-3,p.x+11,p.y+4,"#d4b78a",2);
    drawLine(p.x-7,p.y+3,p.x+17,p.y-3,"#76583a",1);
    drawRect(p.x-6,p.y-8,2,2,"#d4ba8d");
    drawRect(p.x+8,p.y+8,2,2,"#725332");
  }
  drawLine(p.x,p.y-TILE_H/2,p.x+TILE_W/2,p.y,"#ffffff16",1);
}
function drawTreeAt(gx,gy,kind) {
  var p=isoPoint(gx,gy),x=p.x,y=p.y;
  drawRect(x-8,y-4,18,6,"#3d3826");
  drawRect(x-4,y-15,8,17,"#65472b");
  drawRect(x-18,y-40,37,27,"#20432d");
  drawRect(x-14,y-49,29,25,"#315a37");
  drawRect(x-9,y-57,20,19,"#477143");
  drawRect(x-18,y-34,13,13,"#315c39");
  drawRect(x+6,y-33,14,12,"#456f40");
  drawRect(x-9,y-48,7,7,"#6c8c4a");
  drawRect(x+3,y-39,5,6,"#6f914b");
  if(kind==="autumn") {
    drawRect(x-16,y-43,9,8,"#a84e30");
    drawRect(x+7,y-52,8,8,"#c16b35");
    drawRect(x-1,y-59,8,6,"#d18a42");
  }
}
function drawHouse(gx,gy,type,label) {
  var p=isoPoint(gx,gy),x=p.x,y=p.y;
  var wide=type==="inn"?54:48;
  var wall=type==="inn"?"#b98e5e":"#b5a078";
  var side=type==="inn"?"#795337":"#765e43";
  var roof=type==="inn"?"#323849":"#4a3a32";
  /* 房屋陰影與立面 */
  fillPoly([[x-wide/2,y-48],[x+4,y-29],[x+4,y+10],[x-wide/2,y-9]],"#30271d");
  fillPoly([[x+4,y-29],[x+wide/2,y-48],[x+wide/2,y-8],[x+4,y+10]],side);
  fillPoly([[x-wide/2,y-48],[x+4,y-68],[x+wide/2,y-48],[x+4,y-29]],roof);
  fillPoly([[x-wide/2,y-48],[x+4,y-29],[x+4,y-23],[x-wide/2,y-42]],"#202735");
  fillPoly([[x+4,y-29],[x+wide/2,y-48],[x+wide/2,y-41],[x+4,y-22]],"#252b38");
  /* 屋瓦的逐片細線 */
  drawLine(x-wide/2+4,y-48,x+3,y-64,"#788092",2);
  drawLine(x+5,y-64,x+wide/2-4,y-48,"#788092",2);
  drawLine(x-wide/2+10,y-45,x+4,y-29,"#5e6879",1);
  drawLine(x+13,y-61,x+wide/2-2,y-43,"#697184",1);
  drawLine(x-wide/2+19,y-40,x+4,y-23,"#222b3b",1);
  /* 木樑、窗與門 */
  fillPoly([[x-wide/2+4,y-43],[x+2,y-25],[x+2,y+4],[x-wide/2+4,y-14]],wall);
  drawRect(x-wide/2+10,y-35,10,15,"#4a3425");
  drawRect(x-wide/2+12,y-33,6,11,"#d3a96e");
  drawRect(x-5,y-22,12,32,"#4b2d1d");
  drawRect(x-3,y-20,8,28,"#8c633a");
  drawRect(x+wide/2-12,y-38,3,28,"#c49c62");
  drawRect(x+wide/2-7,y-41,3,29,"#c49c62");
  drawLine(x-wide/2+2,y-12,x+3,y+5,"#d0aa70",2);
  drawLine(x+4,y-23,x+wide/2-2,y-42,"#d0aa70",2);
  drawText(label,x+2,y-57,9,"#f1d9aa","center");
  /* 石階 */
  fillPoly([[x-12,y+10],[x+5,y+18],[x+20,y+11],[x+4,y+4]],"#918067");
}
function drawBridge(gx,gy) {
  var p=isoPoint(gx,gy),x=p.x,y=p.y;
  fillPoly([[x-25,y-2],[x,y-15],[x+26,y-2],[x,y+11]],"#8b806b");
  fillPoly([[x-25,y-2],[x,y+11],[x,y+16],[x-25,y+3]],"#665a49");
  fillPoly([[x,y+11],[x+26,y-2],[x+26,y+4],[x,y+16]],"#504a3d");
  drawLine(x-22,y-4,x,y-17,"#d4c3a0",2);
  drawLine(x,y-17,x+23,y-4,"#d4c3a0",2);
  drawLine(x-23,y-11,x,y+2,"#8d7958",2);
  drawLine(x,y+2,x+24,y-11,"#8d7958",2);
  drawLine(x-21,y-12,x-21,y-3,"#b4a27e",2);
  drawLine(x+21,y-12,x+21,y-3,"#b4a27e",2);
}
function drawPerson(kind,gx,gy,scale,flip) {
  var p=isoPoint(gx,gy);
  var sprite=spriteData[kind]||spriteData.hero;
  var h=sprite.rows.length*scale;
  drawRect(p.x-12,p.y+6,25,5,"#3b3526");
  drawPixelSprite(kind,p.x-9*scale,p.y-h+13,scale,flip);
}
function drawPortrait(kind,x,y) {
  var data=spriteData[kind]||spriteData.hero;
  drawRect(x,y,58,77,"#1b130d");
  drawRect(x+2,y+2,54,73,C.goldDark);
  drawRect(x+5,y+5,48,67,"#253341");
  drawRect(x+7,y+7,44,63,"#52604b");
  drawPixelSprite(kind,x+8,y+4,2,false);
  drawRect(x+5,y+68,48,2,"#d3b36e");
}
function drawBar(x,y,w,h,value,max,color) {
  var part=max>0?Math.max(0,Math.min(1,value/max)):0;
  drawRect(x,y,w,h,"#120e0a");
  drawRect(x+2,y+2,w-4,h-4,"#4d4737");
  drawRect(x+3,y+3,Math.floor((w-6)*part),h-6,color);
  drawLine(x+2,y+1,x+w-3,y+1,"#b39b70",1);
}
function drawHud() {
  var i,x,hero,cardW=202;
  drawRect(0,HUD_Y,640,130,"#16120e");
  drawRect(0,HUD_Y,640,3,C.gold);
  drawRect(0,HUD_Y+4,640,2,"#49321d");
  for(i=0;i<party.length;i++) {
    x=7+i*209;
    hero=party[i];
    blueFrame(x,HUD_Y+8,cardW,112);
    drawPortrait(hero.kind,x+9,HUD_Y+22);
    drawText(hero.name,x+76,HUD_Y+17,14,C.goldLight);
    drawText(hero.role,x+76,HUD_Y+36,10,"#c4b28c");
    drawText("等級 "+hero.level,x+76,HUD_Y+51,9,"#a99a79");
    drawText("氣",x+76,HUD_Y+67,9,"#f0d9bc");
    drawBar(x+91,HUD_Y+68,99,8,hero.hp,hero.maxHp,C.red);
    drawText(hero.hp+"/"+hero.maxHp,x+190,HUD_Y+64,8,"#e1d2b4","right");
    drawText("靈",x+76,HUD_Y+81,9,"#f0d9bc");
    drawBar(x+91,HUD_Y+82,99,8,hero.mp,hero.maxMp,C.green);
    drawText(hero.mp+"/"+hero.maxMp,x+190,HUD_Y+78,8,"#e1d2b4","right");
    drawText("體",x+76,HUD_Y+95,9,"#f0d9bc");
    drawBar(x+91,HUD_Y+96,99,8,hero.sp,hero.maxSp,C.blue);
  }
  drawText("太康七年・秋",15,HUD_Y+121,8,"#9c8c69");
  drawText("銀兩 "+game.gold,625,HUD_Y+121,8,"#d0b36e","right");
}
var game = {
  name:"沈孤鴻",map:"town",x:7,y:6,facing:"down",level:1,exp:0,gold:35,
  flags:{},steps:0,day:7,playTime:0
};
var party = [];
var inventory = [];
var quests = [];
var journal = [];
var battle = null;

var maps = {
  town:{
    name:"太康城・南街",
    water:{"0,4":1,"1,4":1,"0,5":1,"1,5":1,"2,5":1,"1,6":1,"2,6":1,"3,6":1},
    bridge:{"3,6":1,"4,6":1},
    path:{"5,6":1,"6,6":1,"7,6":1,"8,6":1,"9,6":1,"10,6":1,"11,6":1,
      "7,5":1,"7,4":1,"7,7":1,"8,7":1,"9,7":1,"10,7":1,"11,7":1},
    houses:[{x:4,y:2,type:"inn",label:"悅來客棧"},{x:10,y:2,type:"inn",label:"振遠鏢局"},{x:11,y:7,type:"house",label:"藥鋪"}],
    trees:[{x:1,y:1},{x:2,y:2},{x:12,y:1},{x:13,y:3,kind:"autumn"},{x:2,y:8,kind:"autumn"},{x:12,y:8}],
    bridges:[{x:3,y:6}],
    exits:[{x:13,y:6,to:"forest",tx:1,ty:6,label:"城外古道"}]
  },
  forest:{
    name:"城郊・楓林古道",
    water:{"0,7":1,"1,7":1,"2,7":1,"3,7":1},
    bridge:{},
    path:{"1,6":1,"2,6":1,"3,6":1,"4,6":1,"5,6":1,"6,6":1,"7,6":1,"8,6":1,"9,6":1,"10,6":1,"11,6":1,"12,6":1,"13,6":1,
      "7,5":1,"7,4":1,"8,4":1,"9,4":1,"10,4":1,"11,4":1},
    houses:[],
    trees:[{x:1,y:2,kind:"autumn"},{x:3,y:3},{x:5,y:1},{x:6,y:8,kind:"autumn"},{x:9,y:2},{x:11,y:2,kind:"autumn"},{x:12,y:8},{x:4,y:8}],
    bridges:[],
    exits:[{x:1,y:6,to:"town",tx:12,ty:6,label:"太康城"},{x:13,y:4,to:"cave",tx:1,ty:6,label:"藏兵石窟"}]
  },
  cave:{
    name:"荒山・藏兵石窟",
    water:{},bridge:{},
    path:{"1,6":1,"2,6":1,"3,6":1,"4,6":1,"5,6":1,"6,6":1,"7,6":1,"8,6":1,"9,6":1,"10,6":1,"11,6":1,"12,6":1},
    houses:[],trees:[],bridges:[],
    exits:[{x:1,y:6,to:"forest",tx:12,ty:4,label:"楓林古道"}]
  }
};
var npcs = [
  {id:"inn",map:"town",x:6,y:4,name:"客棧掌櫃",kind:"merchant",lines:["客官，近來江湖不太平。三日前，振遠鏢局押送一只古匣出城，至今未歸。","聽說鏢隊最後在城西楓林露面，少俠若要查探，可去找沈捕頭。"],action:"rumor"},
  {id:"guard",map:"town",x:9,y:5,name:"沈捕頭",kind:"guard",lines:["在下沈捕頭。失蹤鏢隊最後一次露面，是在城西楓林。","楓林有山賊出沒，少俠若肯查探，沿南街出城即可。"],action:"quest"},
  {id:"herbalist",map:"town",x:10,y:8,name:"藥鋪老者",kind:"old",lines:["行走江湖，身上總要帶些救命之物。","這兩株金創藥贈與少俠，盼你平安歸來。"],action:"herb"},
  {id:"traveler",map:"forest",x:9,y:5,name:"受傷鏢師",kind:"merchant",lines:["少俠……山賊奪了木匣，往荒山石窟去了。","匣中藏著一枚銅符，據說與太康年間一樁舊案有關。切不可讓它落入歹人之手。"],action:"witness"}
];

function getMap() { return maps[game.map]; }
function isBlocked(gx,gy) {
  var m=getMap(),i,h,t;
  if(gx<0||gy<0||gx>=14||gy>=10) return true;
  if(m.water[gy+","+gx]) return true;
  for(i=0;i<m.houses.length;i++) {
    h=m.houses[i];
    if(Math.abs(h.x-gx)<=1 && Math.abs(h.y-gy)<=1) return true;
  }
  for(i=0;i<m.trees.length;i++) {
    t=m.trees[i];
    if(t.x===gx && t.y===gy) return true;
  }
  return false;
}
function addJournal(s) {
  journal.unshift(s);
  if(journal.length>24) journal.length=24;
}
function addQuest(id,title,desc) {
  var i;
  for(i=0;i<quests.length;i++) if(quests[i].id===id) return;
  quests.push({id:id,title:title,desc:desc,done:false});
  addJournal("接獲事略："+title);
}
function completeQuest(id) {
  var i,q;
  for(i=0;i<quests.length;i++) {
    q=quests[i];
    if(q.id===id&&!q.done) {
      q.done=true;
      game.exp+=25;
      game.gold+=20;
      checkLevel();
      addJournal("完成事略："+q.title+"，獲銀兩二十。");
    }
  }
}
function checkLevel() {
  var need=game.level*45,i;
  while(game.exp>=need) {
    game.exp-=need;
    game.level++;
    for(i=0;i<party.length;i++) {
      party[i].maxHp+=12; party[i].maxMp+=6; party[i].atk+=2; party[i].def+=1;
      party[i].hp=party[i].maxHp; party[i].mp=party[i].maxMp;
    }
    addJournal("眾人武藝精進，升至第 "+game.level+" 級。");
    need=game.level*45;
  }
}
function setMessage(s) { message=s; messageTicks=130; }
function manhattan(x1,y1,x2,y2) { return Math.abs(x1-x2)+Math.abs(y1-y2); }
function findNpcNear() {
  var i,n;
  for(i=0;i<npcs.length;i++) {
    n=npcs[i];
    if(n.map===game.map && manhattan(game.x,game.y,n.x,n.y)<=1) return n;
  }
  return null;
}
function projectWalk(dx,dy) {
  if(dx<0) game.facing="left";
  else if(dx>0) game.facing="right";
  else if(dy<0) game.facing="up";
  else game.facing="down";
  var nx=game.x+dx,ny=game.y+dy,i,ex;
  if(isBlocked(nx,ny)) { draw(); return; }
  game.x=nx; game.y=ny; game.steps++; walking=true; tick++;
  ex=getMap().exits;
  for(i=0;i<ex.length;i++) {
    if(nx===ex[i].x&&ny===ex[i].y) {
      changeMap(ex[i].to,ex[i].tx,ex[i].ty); return;
    }
  }
  if(game.map==="forest"&&nx===6&&ny===6&&!game.flags.firstBandit) {
    game.flags.firstBandit=true; beginBattle("bandit"); return;
  }
  if(game.map==="forest"&&nx===11&&ny===4&&!game.flags.bossDefeated) {
    beginBattle("boss"); return;
  }
  if(game.map==="cave"&&nx===11&&ny===6&&!game.flags.guardianDefeated) {
    beginBattle("guardian"); return;
  }
  if(game.map==="forest"&&game.steps%8===0&&Math.random()<0.22) {
    beginBattle("wolf"); return;
  }
  draw();
}
function changeMap(to,x,y) {
  game.map=to; game.x=x; game.y=y; game.facing="down";
  addJournal("來到："+getMap().name);
  setMessage("你來到"+getMap().name+"。");
  draw();
}
function openDialog(npc) {
  dialogData=npc; dialogIndex=0; draw();
}
function closeDialog() {
  var action=dialogData.action;
  dialogData=null;
  if(action==="rumor") game.flags.rumor=true;
  if(action==="quest") {
    addQuest("forest","楓林查探","前往城外楓林，尋找失蹤鏢隊的線索。");
    game.flags.questStarted=true;
  }
  if(action==="herb"&&!game.flags.herbGift) {
    inventory[0].count+=2; game.flags.herbGift=true;
    setMessage("藥鋪老者送你兩株金創藥。");
  }
  if(action==="witness") {
    addQuest("box","追回古匣","擊敗石窟中的守匣刀客，取回古銅符。");
    game.flags.witness=true; completeQuest("forest");
  }
  draw();
}
function talk() {
  var npc=findNpcNear(),i,ex=getMap().exits;
  if(npc) {
    if(npc.action==="herb"&&game.flags.herbGift) { setMessage("藥鋪老者：少俠，路上小心。"); draw(); return; }
    openDialog(npc); return;
  }
  for(i=0;i<ex.length;i++) {
    if(manhattan(game.x,game.y,ex[i].x,ex[i].y)<=1) {
      changeMap(ex[i].to,ex[i].tx,ex[i].ty); return;
    }
  }
  setMessage("四下無人，只有秋風掠過屋瓦。");
  draw();
}
function drawIsoWorld() {
  var m=getMap(),gx,gy,i,list=[],p,obj;
  drawRect(0,0,640,HUD_Y,"#7790a0");
  drawRect(0,0,640,16,"#506c70");
  /* 山巒遠景 */
  fillPoly([[0,125],[74,68],[125,98],[210,35],[285,105],[360,44],[430,104],[514,51],[640,126],[640,190],[0,190]],"#687d76");
  fillPoly([[0,141],[100,94],[171,136],[264,76],[348,131],[444,84],[552,140],[640,98],[640,210],[0,210]],"#82918a");
  fillPoly([[0,155],[82,121],[145,159],[239,104],[320,160],[412,113],[510,166],[600,126],[640,153],[640,225],[0,225]],"#566e59");
  /* 地圖菱形地磚 */
  for(gy=0;gy<10;gy++) for(gx=0;gx<14;gx++) drawTerrainTile(m,gx,gy);
  /* 依深度排序，建築、樹木及人物才能互相遮擋 */
  for(i=0;i<m.houses.length;i++) list.push({type:"house",data:m.houses[i],depth:m.houses[i].x+m.houses[i].y});
  for(i=0;i<m.trees.length;i++) list.push({type:"tree",data:m.trees[i],depth:m.trees[i].x+m.trees[i].y});
  for(i=0;i<(m.bridges||[]).length;i++) list.push({type:"bridge",data:m.bridges[i],depth:m.bridges[i].x+m.bridges[i].y});
  for(i=0;i<npcs.length;i++) if(npcs[i].map===game.map) list.push({type:"npc",data:npcs[i],depth:npcs[i].x+npcs[i].y});
  list.push({type:"party",data:{x:game.x-1,y:game.y+1,kind:"warrior"},depth:game.x+game.y});
  list.push({type:"party",data:{x:game.x-2,y:game.y+2,kind:"woman"},depth:game.x+game.y+1});
  list.push({type:"party",data:{x:game.x,y:game.y,kind:"hero"},depth:game.x+game.y+2});
  list.sort(function(a,b){return a.depth-b.depth;});
  for(i=0;i<list.length;i++) {
    obj=list[i].data;
    if(list[i].type==="house") drawHouse(obj.x,obj.y,obj.type,obj.label);
    else if(list[i].type==="tree") drawTreeAt(obj.x,obj.y,obj.kind);
    else if(list[i].type==="bridge") drawBridge(obj.x,obj.y);
    else if(list[i].type==="npc") {
      drawPerson(obj.kind,obj.x,obj.y,2,false);
      p=isoPoint(obj.x,obj.y);
      drawRect(p.x-14,p.y-49,30,12,"#20180f");
      drawText(obj.name,p.x+1,p.y-48,8,C.goldLight,"center");
    } else {
      drawPerson(obj.kind,obj.x,obj.y,2,obj.kind==="warrior");
    }
  }
  /* 角落場景標題 */
  blueFrame(8,8,154,27);
  drawText(m.name,85,15,12,C.goldLight,"center");
  blueFrame(493,8,139,27);
  drawText("太康七年・秋",562,15,11,C.goldLight,"center");
  /* 左上指令選單 */
  drawCommandMenu();
  /* 遠處飛鳥與水紋 */
  if(game.map==="town") {
    drawLine(197,69,207,65,"#343a35",1);
    drawLine(207,65,215,69,"#343a35",1);
    drawLine(226,84,234,80,"#343a35",1);
    drawLine(234,80,242,84,"#343a35",1);
  }
}
function drawCommandMenu() {
  var opts=["天書","奇術","物品","狀態"],i,x=8,y=45;
  blueFrame(x,y,124,121);
  for(i=0;i<opts.length;i++) {
    if(i===commandIndex) {
      drawRect(x+10,y+9+i*27,104,24,"#8f6e3e");
      drawRect(x+12,y+11+i*27,100,20,"#35271e");
      drawText("▶",x+17,y+12+i*27,13,C.goldLight);
      drawText(opts[i],x+40,y+11+i*27,14,C.paper);
    } else {
      drawText(opts[i],x+40,y+11+i*27,14,"#d1c09a");
    }
  }
}
function drawHud() {
  var i,x,hero;
  drawRect(0,HUD_Y,640,130,"#15110d");
  drawRect(0,HUD_Y,640,3,C.gold);
  drawRect(0,HUD_Y+4,640,2,"#4a321d");
  for(i=0;i<party.length;i++) {
    x=7+i*209; hero=party[i];
    blueFrame(x,HUD_Y+8,202,112);
    drawPortrait(hero.kind,x+9,HUD_Y+22);
    drawText(hero.name,x+76,HUD_Y+17,14,C.goldLight);
    drawText(hero.role,x+76,HUD_Y+36,10,"#c4b28c");
    drawText("等級 "+hero.level,x+76,HUD_Y+51,9,"#a99a79");
    drawText("氣",x+76,HUD_Y+67,9,"#f0d9bc");
    drawBar(x+91,HUD_Y+68,99,8,hero.hp,hero.maxHp,C.red);
    drawText(hero.hp+"/"+hero.maxHp,x+190,HUD_Y+64,8,"#e1d2b4","right");
    drawText("靈",x+76,HUD_Y+81,9,"#f0d9bc");
    drawBar(x+91,HUD_Y+82,99,8,hero.mp,hero.maxMp,C.green);
    drawText(hero.mp+"/"+hero.maxMp,x+190,HUD_Y+78,8,"#e1d2b4","right");
    drawText("體",x+76,HUD_Y+95,9,"#f0d9bc");
    drawBar(x+91,HUD_Y+96,99,8,hero.sp,hero.maxSp,C.blue);
  }
  drawText("方向鍵移動　Enter交談　1-4指令",15,HUD_Y+121,8,"#9c8c69");
  drawText("銀兩 "+game.gold,625,HUD_Y+121,8,"#d0b36e","right");
}
function drawDialog() {
  if(!dialogData) return;
  frame(12,267,616,76);
  drawRect(22,276,51,57,"#37271a");
  drawRect(24,278,47,53,"#c4a66d");
  drawRect(27,281,41,47,"#53634d");
  drawPixelSprite(dialogData.kind,29,277,2,false);
  drawText(dialogData.name,83,276,12,"#773a26");
  drawLine(82,292,615,292,"#ac9160",1);
  var str=dialogData.lines[dialogIndex]||"";
  drawText(str,86,300,13,"#2d2115");
  drawText(dialogIndex<dialogData.lines.length-1?"Enter／空白鍵　繼續 ▼":"Enter／空白鍵　結束對話 ×",613,325,9,"#715735","right");
}
function drawToast() {
  if(messageTicks<=0||!message) return;
  frame(133,216,374,39);
  drawText(message,320,228,12,"#302316","center");
}
function drawPanel() {
  var title="",rows=[],i;
  if(panelName==="book") {
    title="天書";
    rows=["太康年間，傳說有古符可開山中秘門。","失蹤鏢隊押送的木匣，或與舊朝秘事有關。","按 Esc 返回。"];
  } else if(panelName==="skills") {
    title="奇術";
    rows=["破風劍　以劍氣攻擊敵人。","烈火符　消耗 8 點靈力，造成術法傷害。","回春術　消耗 10 點靈力，恢復全隊氣血。","按 Esc 返回。"];
  } else if(panelName==="items") {
    title="物品";
    rows=["金創藥　×"+countItem("金創藥")+"　恢復 40 點氣血。","回元散　×"+countItem("回元散")+"　恢復 30 點靈力。","按 Esc 返回。"];
  } else if(panelName==="quests") {
    title="江湖事略";
    if(quests.length===0) rows=["尚未接獲江湖委託。"];
    for(i=0;i<quests.length;i++) rows.push((quests[i].done?"【已畢】 ":"【待辦】 ")+quests[i].title+"："+quests[i].desc);
    rows.push("按 Esc 返回。");
  } else {
    title="人物狀態";
    for(i=0;i<party.length;i++) rows.push(party[i].name+"　"+party[i].role+"　攻 "+party[i].atk+"　防 "+party[i].def);
    rows.push("隊伍等級："+game.level+"　銀兩："+game.gold);
    rows.push("按 Esc 返回。");
  }
  frame(105,74,430,260);
  drawText(title,320,91,19,"#7c3b26","center");
  drawLine(126,120,514,120,"#a68a5b",1);
  for(i=0;i<rows.length;i++) drawText(rows[i],139,142+i*34,13,"#302416");
}
function countItem(name) {
  var i;
  for(i=0;i<inventory.length;i++) if(inventory[i].name===name) return inventory[i].count;
  return 0;
}
function findItem(name) {
  var i;
  for(i=0;i<inventory.length;i++) if(inventory[i].name===name) return inventory[i];
  return null;
}
function drawTitle() {
  drawRect(0,0,640,480,"#192a2c");
  fillPoly([[0,215],[95,112],[160,176],[272,70],[382,182],[472,91],[640,194],[640,350],[0,350]],"#344c45");
  fillPoly([[0,242],[120,161],[214,220],[320,128],[446,221],[542,152],[640,228],[640,350],[0,350]],"#263f36");
  drawRect(0,300,640,50,"#1d382e");
  drawRect(412,59,84,84,"#a99b73");
  drawRect(421,68,66,66,"#d0bd8c");
  drawRect(429,76,50,50,"#dfd0a7");
  for(var i=0;i<15;i++) {
    drawRect(35+i*42,205+(i%4)*10,8,65,"#1b3526");
    drawRect(28+i*42,221+(i%3)*11,24,9,"#315b39");
    drawRect(40+i*42,195+(i%3)*9,14,15,"#426e42");
  }
  frame(120,53,400,96);
  drawText("太 康 年 間",320,68,31,"#603b25","center");
  drawText("TAI KANG CHRONICLES",320,111,11,"#795a32","center");
  drawText("山河有信　刀劍無言",320,176,17,"#e2d1a9","center");
  frame(174,244,292,77);
  drawText("一段失落於史冊之外的江湖傳奇",320,260,14,"#49321d","center");
  drawText("按下「開始遊戲」　踏入江湖",320,288,13,"#6d4026","center");
  drawText("原創武俠故事　・　DOS 年代像素美術",320,381,11,"#c8b58b","center");
  drawText("640 × 480　VGA",320,411,10,"#84977f","center");
}
function drawBattle() {
  var i,e,positions=[{x:82,y:153},{x:177,y:121},{x:274,y:160}],partyPos=[{x:380,y:151},{x:432,y:172},{x:472,y:145}];
  drawRect(0,0,640,HUD_Y,"#7b8b83");
  fillPoly([[0,0],[102,24],[177,0],[265,65],[342,8],[450,62],[532,4],[640,37],[640,210],[0,210]],"#71867e");
  fillPoly([[0,71],[84,23],[155,77],[242,19],[327,92],[438,28],[540,76],[640,20],[640,225],[0,225]],"#536e61");
  drawRect(0,207,640,143,"#a28b64");
  for(i=0;i<20;i++) {
    drawRect((i*47)%640,218+(i%5)*22,12,2,"#bba77d");
    drawRect((i*31)%640,244+(i%4)*20,8,2,"#796b50");
  }
  drawText("江湖爭鋒",17,12,16,"#fff0ca");
  drawText("太康七年・秋",622,15,11,"#f0d9a9","right");
  for(i=0;i<battle.enemies.length;i++) {
    e=battle.enemies[i];
    if(e.hp>0) {
      drawRect(positions[i].x-12,positions[i].y+38,55,7,"#62513a");
      drawPixelSprite(e.kind,positions[i].x,positions[i].y,3,false);
      drawText(e.name,positions[i].x+27,positions[i].y-18,10,"#fff0ca","center");
      drawBar(positions[i].x-6,positions[i].y+52,64,7,e.hp,e.maxHp,C.red);
    }
  }
  for(i=0;i<party.length;i++) {
    drawRect(partyPos[i].x-8,partyPos[i].y+49,43,6,"#65533a");
    drawPixelSprite(party[i].kind,partyPos[i].x,partyPos[i].y,2,false);
    drawText(party[i].name,partyPos[i].x+16,partyPos[i].y-15,9,"#fff0ca","center");
    if(party[i].hp<=0) drawText("昏",partyPos[i].x+16,partyPos[i].y+3,15,C.goldLight,"center");
  }
  blueFrame(510,88,122,195);
  var opts=battleSub==="magic"?["烈火符","回春術","返回"]:(battleSub==="items"?["金創藥","回元散","返回"]:["攻擊","武功","仙術","物品","防禦","逃跑"]);
  for(i=0;i<opts.length;i++) {
    if(i===battleMenu) {
      drawRect(520,102+i*27,102,23,"#8d6c3c");
      drawText("▶",526,106+i*27,11,C.goldLight);
      drawText(opts[i],548,105+i*27,13,C.paper);
    } else drawText(opts[i],548,105+i*27,13,"#ded1b0");
  }
  frame(16,294,480,45);
  drawText(battle.message,256,309,12,"#2d2115","center");
  drawHud();
}
function draw() {
  ctx.clearRect(0,0,SCREEN_W,SCREEN_H);
  if(mode==="title") { drawTitle(); return; }
  if(mode==="battle") { drawBattle(); return; }
  drawIsoWorld();
  if(dialogData) drawDialog();
  else drawHud();
  if(mode==="panel") drawPanel();
  if(messageTicks>0&&!dialogData) drawToast();
}
function setModePanel(name) {
  panelName=name; mode="panel"; draw();
}
function livingParty() {
  var i,n=0;
  for(i=0;i<party.length;i++) if(party[i].hp>0) n++;
  return n;
}
function nextActor(after) {
  var i;
  for(i=after+1;i<party.length;i++) if(party[i].hp>0) return i;
  return -1;
}
function beginBattle(kind) {
  var enemies;
  if(kind==="wolf") enemies=[
    {kind:"wolf",name:"山林野狼",hp:50,maxHp:50,atk:10,def:1,exp:12,gold:4}
  ];
  else if(kind==="boss") enemies=[
    {kind:"bandit",name:"黑風寨眾",hp:62,maxHp:62,atk:12,def:2,exp:10,gold:5},
    {kind:"boss",name:"黑風寨主",hp:138,maxHp:138,atk:18,def:5,exp:50,gold:45},
    {kind:"bandit",name:"黑風寨眾",hp:62,maxHp:62,atk:12,def:2,exp:10,gold:5}
  ];
  else if(kind==="guardian") enemies=[
    {kind:"guard",name:"石窟刀客",hp:75,maxHp:75,atk:16,def:4,exp:20,gold:10},
    {kind:"boss",name:"守匣刀客",hp:168,maxHp:168,atk:22,def:7,exp:75,gold:65}
  ];
  else enemies=[
    {kind:"bandit",name:"攔路山賊",hp:66,maxHp:66,atk:12,def:2,exp:16,gold:9},
    {kind:"bandit",name:"山賊嘍囉",hp:54,maxHp:54,atk:10,def:1,exp:12,gold:7}
  ];
  battle={kind:kind,enemies:enemies,message:"敵人攔住去路！"};
  battleActor=nextActor(-1); battleMenu=0; battleSub=""; mode="battle";
  draw();
}
function firstLivingEnemy() {
  var i;
  for(i=0;i<battle.enemies.length;i++) if(battle.enemies[i].hp>0) return battle.enemies[i];
  return null;
}
function allEnemiesDead() {
  var i;
  for(i=0;i<battle.enemies.length;i++) if(battle.enemies[i].hp>0) return false;
  return true;
}
function battleWin() {
  var i,exp=0,gold=0,kind=battle.kind;
  for(i=0;i<battle.enemies.length;i++) { exp+=battle.enemies[i].exp; gold+=battle.enemies[i].gold; }
  game.exp+=exp; game.gold+=gold; checkLevel();
  addJournal("擊退敵人，獲得經驗 "+exp+"、銀兩 "+gold+"。");
  if(kind==="bandit") {
    addQuest("box","追回古匣","前往荒山石窟，尋回失蹤鏢隊的古匣。");
  }
  if(kind==="boss") {
    game.flags.bossDefeated=true; completeQuest("forest");
    addJournal("黑風寨主供出古匣藏於荒山石窟。");
  }
  if(kind==="guardian") {
    game.flags.guardianDefeated=true; completeQuest("box");
    addJournal("尋回古銅符，第一回・江湖舊夢完。");
  }
  battle=null; mode="field"; battleSub="";
  setMessage("戰鬥勝利！獲得經驗 "+exp+"、銀兩 "+gold+"。");
  draw();
}
function enemyPhase() {
  var i,j,targets=[],target,damage;
  for(i=0;i<party.length;i++) if(party[i].hp>0) targets.push(party[i]);
  for(i=0;i<battle.enemies.length;i++) {
    if(battle.enemies[i].hp>0&&targets.length>0) {
      target=targets[Math.floor(Math.random()*targets.length)];
      damage=Math.max(1,battle.enemies[i].atk-target.def+Math.floor(Math.random()*5));
      target.hp=Math.max(0,target.hp-damage);
      battle.message=battle.enemies[i].name+"攻擊"+target.name+"，造成 "+damage+" 點傷害。";
    }
  }
  if(livingParty()===0) {
    for(j=0;j<party.length;j++) { party[j].hp=Math.max(1,Math.floor(party[j].maxHp/2)); party[j].mp=Math.floor(party[j].maxMp/2); }
    game.map="town"; game.x=7; game.y=6; game.gold=Math.max(0,game.gold-12);
    battle=null; mode="field"; setMessage("眾人力竭，被城中百姓救回。遺失銀兩十二。"); draw(); return;
  }
  battleActor=nextActor(-1); battleMenu=0; battleSub=""; draw();
}
function endPlayerTurn() {
  var next=nextActor(battleActor);
  if(next<0) enemyPhase();
  else { battleActor=next; battleMenu=0; battleSub=""; draw(); }
}
function attackEnemy(power,extra) {
  var e=firstLivingEnemy(),actor=party[battleActor],damage;
  if(!e) { battleWin(); return; }
  damage=Math.max(1,actor.atk+Math.floor(Math.random()*7)+power-e.def);
  e.hp=Math.max(0,e.hp-damage);
  battle.message=actor.name+(extra||"揮劍攻擊")+"，對"+e.name+"造成 "+damage+" 點傷害。";
  if(allEnemiesDead()) { draw(); battleWin(); return; }
  endPlayerTurn();
}
function useBattleMagic(which) {
  var actor=party[battleActor],i,e,damage;
  if(which===0) {
    if(actor.mp<8) { battle.message="靈力不足，無法施展烈火符。"; draw(); return; }
    actor.mp-=8; e=firstLivingEnemy();
    damage=Math.max(10,actor.atk+20+Math.floor(Math.random()*8)-e.def);
    e.hp=Math.max(0,e.hp-damage);
    battle.message=actor.name+"施展烈火符，造成 "+damage+" 點傷害！";
    if(allEnemiesDead()) { draw(); battleWin(); return; }
    endPlayerTurn();
  } else if(which===1) {
    if(actor.mp<10) { battle.message="靈力不足，無法施展回春術。"; draw(); return; }
    actor.mp-=10;
    for(i=0;i<party.length;i++) party[i].hp=Math.min(party[i].maxHp,party[i].hp+28);
    battle.message=actor.name+"施展回春術，全隊恢復氣血。";
    endPlayerTurn();
  } else {
    battleSub=""; battleMenu=0; draw();
  }
}
function useBattleItem(which) {
  var actor=party[battleActor],it;
  if(which===0) {
    it=findItem("金創藥");
    if(!it||it.count<=0) { battle.message="金創藥已用盡。"; draw(); return; }
    it.count--; actor.hp=Math.min(actor.maxHp,actor.hp+40);
    battle.message=actor.name+"使用金創藥，恢復四十點氣血。"; endPlayerTurn();
  } else if(which===1) {
    it=findItem("回元散");
    if(!it||it.count<=0) { battle.message="回元散已用盡。"; draw(); return; }
    it.count--; actor.mp=Math.min(actor.maxMp,actor.mp+30);
    battle.message=actor.name+"使用回元散，恢復三十點靈力。"; endPlayerTurn();
  } else { battleSub=""; battleMenu=0; draw(); }
}
function battleChoose() {
  var actor;
  if(battleSub==="magic") { useBattleMagic(battleMenu); return; }
  if(battleSub==="items") { useBattleItem(battleMenu); return; }
  actor=party[battleActor];
  if(battleMenu===0) attackEnemy(0,"揮劍攻擊");
  else if(battleMenu===1) attackEnemy(11,"使出破風劍");
  else if(battleMenu===2) { battleSub="magic"; battleMenu=0; draw(); }
  else if(battleMenu===3) { battleSub="items"; battleMenu=0; draw(); }
  else if(battleMenu===4) {
    actor.def+=5; battle.message=actor.name+"擺出防禦架勢。";
    endPlayerTurn(); actor.def-=5;
  } else {
    if(Math.random()<0.55) { battle=null; mode="field"; setMessage("眾人趁隙脫身。"); draw(); }
    else { battle.message="退路被封，撤退失敗！"; enemyPhase(); }
  }
}
function saveGame() {
  var data={game:game,party:party,inventory:inventory,quests:quests,journal:journal};
  var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  var url=URL.createObjectURL(blob);
  var a=document.createElement("a");
  a.href=url; a.download="太康年間-存檔.json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url); setMessage("存檔已匯出。"); draw();
}
function loadGame(file) {
  var reader=new FileReader();
  reader.onload=function() {
    try {
      var data=JSON.parse(reader.result);
      if(!data||!data.game||!data.party||!maps[data.game.map]) throw new Error("invalid");
      game=data.game; party=data.party; inventory=data.inventory||[];
      quests=data.quests||[]; journal=data.journal||[];
      battle=null; dialogData=null; mode="field";
      setMessage("存檔讀取成功。"); draw();
    } catch(e) { window.alert("存檔格式錯誤，無法讀取。"); }
  };
  reader.readAsText(file);
}
function startGame() {
  game.name=(nameInput.value||"沈孤鴻").substring(0,8);
  game.map="town"; game.x=7; game.y=6; game.facing="down";
  game.level=1; game.exp=0; game.gold=35; game.flags={}; game.steps=0;
  party=[
    {name:game.name,role:"劍客",kind:"hero",level:1,hp:108,maxHp:108,mp:48,maxMp:48,sp:62,maxSp:62,atk:17,def:7},
    {name:"柳青",role:"醫者",kind:"woman",level:1,hp:88,maxHp:88,mp:72,maxMp:72,sp:70,maxSp:70,atk:11,def:5},
    {name:"秦牧",role:"刀客",kind:"warrior",level:1,hp:124,maxHp:124,mp:34,maxMp:34,sp:58,maxSp:58,atk:19,def:9}
  ];
  inventory=[{name:"金創藥",count:3},{name:"回元散",count:2}];
  quests=[]; journal=[]; addJournal("太康七年秋，你與同伴來到太康城。");
  mode="field"; draw();
}
function chooseCommand() {
  if(commandIndex===0) setModePanel("book");
  else if(commandIndex===1) setModePanel("skills");
  else if(commandIndex===2) setModePanel("items");
  else setModePanel("status");
}
function keyDown(e) {
  var k=e.key;
  if(mode==="title") {
    if(k==="Enter"||k===" ") { e.preventDefault(); startGame(); }
    return;
  }
  if(dialogData) {
    if(k==="Enter"||k===" ") {
      e.preventDefault();
      if(dialogIndex<dialogData.lines.length-1) { dialogIndex++; draw(); }
      else closeDialog();
    }
    return;
  }
  if(mode==="battle") {
    if(k==="ArrowUp"||k==="w"||k==="W") battleMenu--;
    else if(k==="ArrowDown"||k==="s"||k==="S") battleMenu++;
    else if(k==="ArrowLeft"||k==="ArrowRight") { battleMenu=(battleMenu+1)%((battleSub==="magic"||battleSub==="items")?3:6); }
    else if(k==="Enter"||k===" ") { e.preventDefault(); battleChoose(); return; }
    else if(k==="Escape"&&battleSub) { battleSub=""; battleMenu=0; }
    else return;
    var max=(battleSub==="magic"||battleSub==="items")?3:6;
    if(battleMenu<0) battleMenu=max-1;
    if(battleMenu>=max) battleMenu=0;
    draw(); return;
  }
  if(mode==="panel") {
    if(k==="Escape"||k==="i"||k==="I"||k==="j"||k==="J"||k==="c"||k==="C") { mode="field"; draw(); }
    return;
  }
  if(k==="ArrowUp"||k==="w"||k==="W") projectWalk(0,-1);
  else if(k==="ArrowDown"||k==="s"||k==="S") projectWalk(0,1);
  else if(k==="ArrowLeft"||k==="a"||k==="A") projectWalk(-1,0);
  else if(k==="ArrowRight"||k==="d"||k==="D") projectWalk(1,0);
  else if(k==="Enter"||k===" ") { e.preventDefault(); talk(); }
  else if(k==="1") { commandIndex=0; chooseCommand(); }
  else if(k==="2") { commandIndex=1; chooseCommand(); }
  else if(k==="3"||k==="i"||k==="I") { commandIndex=2; chooseCommand(); }
  else if(k==="4"||k==="c"||k==="C") { commandIndex=3; chooseCommand(); }
  else if(k==="j"||k==="J") setModePanel("quests");
  else if(k==="f"||k==="F") saveGame();
  else if(k==="Escape") { mode="field"; draw(); }
}
startButton.onclick=function(){startGame();};
loadButton.onclick=function(){loadFile.click();};
loadFile.onchange=function(){if(loadFile.files&&loadFile.files[0])loadGame(loadFile.files[0]);loadFile.value="";};
document.addEventListener("keydown",keyDown,false);
window.setInterval(function() {
  if(messageTicks>0) {
    messageTicks--;
    if(mode!=="title") draw();
  }
},60);
draw();
})();