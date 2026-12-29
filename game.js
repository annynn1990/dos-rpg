(function () {
"use strict";

/* 太康年間：固定 VGA 640 x 480、傳統程序式 JavaScript。 */
var canvas=document.getElementById("screen");
var ctx=canvas.getContext("2d");
var nameInput=document.getElementById("hero-name");
var startButton=document.getElementById("start-button");
var loadButton=document.getElementById("load-button");
var loadFile=document.getElementById("load-file");
var W=640,H=480,FIELD_H=350,HUD_Y=350;
var mode="title",panel="",dialog=null,dialogIndex=0;
var message="",messageTime=0,menuIndex=0,battleIndex=0,battleSub="";
var tick=0,battle=null,activeActor=0,assets={},assetsReady=false,assetsFailed=[];
var colours={ink:"#21170f",paper:"#ead9b2",paper2:"#d3bd91",gold:"#c5a166",gold2:"#785431",blue:"#182435",blue2:"#26374a",red:"#b54132",green:"#7b984b",sp:"#4c83a3"};
ctx.imageSmoothingEnabled=false;

var game={name:"沈孤鴻",map:"town",x:6,y:5,facing:0,level:1,exp:0,gold:35,steps:0,flags:{}};
var party=[];
var items=[];
var quests=[];
var notes=[];

var charIndex={hero:0,woman:1,warrior:2,guard:3,old:4,courier:5,bandit:6,boss:7,wolf:8};
var portraitIndex=charIndex;
var dirIndex={down:0,left:1,up:2,right:3};
var maps={
 town:{name:"太康城・南街",bg:"town",w:12,h:9,
  npcs:[
   {id:"inn",x:4,y:3,name:"客棧掌櫃",kind:"guard",lines:["客官，近來江湖不太平。三日前，振遠鏢局押送一只古匣出城，至今未歸。","聽說鏢隊最後在城西楓林露面，少俠若要查探，可去找沈捕頭。"],action:"rumor"},
   {id:"guard",x:8,y:4,name:"沈捕頭",kind:"guard",lines:["在下沈捕頭。失蹤鏢隊最後一次露面，是在城西楓林。","楓林有山賊出沒，少俠若肯查探，沿西門出城即可。"],action:"quest"},
   {id:"herb",x:9,y:7,name:"藥鋪老者",kind:"old",lines:["行走江湖，身上總要帶些救命之物。","這兩株金創藥贈與少俠，盼你平安歸來。"],action:"herb"}
  ],exits:[{x:0,y:5,to:"forest",tx:11,ty:5,label:"城外古道"}]},
 forest:{name:"城郊・楓林古道",bg:"forest",w:12,h:9,
  npcs:[{id:"courier",x:7,y:4,name:"受傷鏢師",kind:"courier",lines:["少俠……山賊奪了木匣，往荒山石窟去了。","匣中藏著一枚銅符，據說與太康年間一樁舊案有關。切不可讓它落入歹人之手。"],action:"witness"}],
  exits:[{x:11,y:5,to:"town",tx:1,ty:5,label:"太康城"},{x:11,y:2,to:"cave",tx:1,ty:5,label:"荒山石窟"}]},
 cave:{name:"荒山・藏兵石窟",bg:"cave",w:12,h:9,
  npcs:[],exits:[{x:0,y:5,to:"forest",tx:10,ty:2,label:"楓林古道"}]}
};
var enemyDefs={
 bandit:[{kind:"bandit",name:"攔路山賊",hp:62,maxHp:62,atk:12,def:2,exp:16,gold:9},{kind:"bandit",name:"山賊嘍囉",hp:52,maxHp:52,atk:10,def:1,exp:12,gold:7}],
 wolf:[{kind:"wolf",name:"山林野狼",hp:55,maxHp:55,atk:11,def:1,exp:14,gold:5}],
 boss:[{kind:"bandit",name:"黑風寨眾",hp:68,maxHp:68,atk:13,def:2,exp:12,gold:6},{kind:"boss",name:"黑風寨主",hp:142,maxHp:142,atk:18,def:5,exp:52,gold:45}],
 guardian:[{kind:"guard",name:"石窟刀客",hp:82,maxHp:82,atk:16,def:4,exp:20,gold:10},{kind:"boss",name:"守匣刀客",hp:172,maxHp:172,atk:22,def:7,exp:78,gold:68}]
};

function img(name) { return assets[name]; }
function drawRect(x,y,w,h,c) { ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h)); }
function drawText(s,x,y,size,color,align) {
 ctx.font=size+"px '新細明體','PMingLiU','MingLiU',serif";
 ctx.textAlign=align||"left";ctx.textBaseline="top";ctx.fillStyle=color||colours.ink;ctx.fillText(String(s),x,y);
}
function drawLine(x1,y1,x2,y2,c,w) { ctx.strokeStyle=c;ctx.lineWidth=w||1;ctx.beginPath();ctx.moveTo(x1+.5,y1+.5);ctx.lineTo(x2+.5,y2+.5);ctx.stroke(); }
function polygon(points,c) { ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(var i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.fillStyle=c;ctx.fill(); }
function frame(x,y,w,h) {
 drawRect(x,y,w,h,"#22160e");drawRect(x+2,y+2,w-4,h-4,colours.gold2);
 drawRect(x+5,y+5,w-10,h-10,colours.paper);drawRect(x+8,y+8,w-16,h-16,colours.paper2);
 drawLine(x+9,y+9,x+w-10,y+9,"#f3e3bf",1);drawLine(x+9,y+9,x+9,y+h-10,"#f3e3bf",1);
 drawLine(x+10,y+h-10,x+w-10,y+h-10,"#89704b",1);drawLine(x+w-10,y+10,x+w-10,y+h-10,"#89704b",1);
}
function blueFrame(x,y,w,h) {
 drawRect(x,y,w,h,"#17100b");drawRect(x+2,y+2,w-4,h-4,colours.gold2);
 drawRect(x+5,y+5,w-10,h-10,colours.blue);drawRect(x+8,y+8,w-16,h-16,colours.blue2);
 drawLine(x+9,y+9,x+w-10,y+9,"#c39c61",1);drawLine(x+9,y+9,x+9,y+h-10,"#c39c61",1);
 drawLine(x+w-10,y+10,x+w-10,y+h-10,"#5b452d",1);drawLine(x+10,y+h-10,x+w-10,y+h-10,"#5b452d",1);
}
function loadAssets() {
 var list=["town","forest","cave","battle","sprites","portraits"],i,name,im,done=0;
 for(i=0;i<list.length;i++) {
  name=list[i];im=new Image();assets[name]=im;
  im.onload=function(){done++;if(done===list.length){assetsReady=true;draw();}};
  im.onerror=function(){assetsFailed.push(this.src);done++;if(done===list.length){assetsReady=true;draw();}};
  im.src="./assets/"+name+".svg";
 }
}
function sprite(kind,x,y,scale,dir,frameNo) {
 if(!assetsReady||!img("sprites")||!img("sprites").complete)return;
 var col=charIndex[kind]||0,row=dirIndex[dir]||0,frame=frameNo||0;
 var sx=(col*2+frame)*32,sy=row*44;
 ctx.drawImage(img("sprites"),sx,sy,32,44,x-16*scale,y-39*scale,32*scale,44*scale);
}
function portrait(kind,x,y,w,h) {
 if(!img("portraits")||!img("portraits").complete)return;
 var n=portraitIndex[kind]||0,sx=(n%3)*80,sy=Math.floor(n/3)*80;
 ctx.drawImage(img("portraits"),sx,sy,80,80,x,y,w,h);
}
function background(name) {
 var im=img(name);
 if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,0,0,640,350);
 else {drawRect(0,0,640,350,"#657a65");drawText("載入場景素材中…",320,160,16,"#fff","center");}
}
function project(gx,gy) {
 return {x:320+(gx-gy)*18,y:95+(gx+gy)*10};
}
function drawCharacters() {
 var m=maps[game.map],list=[],i,n,p,kind;
 for(i=0;i<m.npcs.length;i++)list.push({kind:"npc",data:m.npcs[i],depth:m.npcs[i].x+m.npcs[i].y});
 list.push({kind:"party",data:{x:game.x-1,y:game.y+1,char:"warrior"},depth:game.x+game.y+1});
 list.push({kind:"party",data:{x:game.x-2,y:game.y+2,char:"woman"},depth:game.x+game.y+2});
 list.push({kind:"party",data:{x:game.x,y:game.y,char:"hero"},depth:game.x+game.y+3});
 list.sort(function(a,b){return a.depth-b.depth;});
 for(i=0;i<list.length;i++) {
  n=list[i].data;p=project(n.x,n.y);
  if(list[i].kind==="npc")kind=n.kind;
  else kind=n.char;
  sprite(kind,p.x,p.y,1.45,game.facing,tick%2);
  if(list[i].kind==="npc") {
   drawRect(p.x-22,p.y-56,44,13,"#20180f");
   drawText(n.name,p.x,p.y-55,9,"#e8d2a1","center");
  }
 }
}
function drawTopMenu() {
 var options=["天書","奇術","物品","狀態"],i;
 blueFrame(8,8,112,117);
 for(i=0;i<4;i++) {
  if(i===menuIndex){drawRect(17,18+i*26,94,22,"#97703d");drawText("▶",20,20+i*26,12,"#f0d69a");drawText(options[i],43,19+i*26,14,"#f2e2c1");}
  else drawText(options[i],43,19+i*26,14,"#ded0b1");
 }
}
function drawBar(x,y,w,h,val,max,color) {
 var ratio=max>0?Math.max(0,Math.min(1,val/max)):0;
 drawRect(x,y,w,h,"#100d0a");drawRect(x+2,y+2,w-4,h-4,"#494339");drawRect(x+3,y+3,(w-6)*ratio,h-6,color);
 drawLine(x+2,y+1,x+w-3,y+1,"#b5a17b",1);
}
function drawHud() {
 var i,x,p;
 drawRect(0,HUD_Y,640,130,"#15110e");drawRect(0,HUD_Y,640,3,colours.gold);drawRect(0,HUD_Y+4,640,2,"#49321e");
 for(i=0;i<party.length;i++) {
  p=party[i];x=7+i*209;blueFrame(x,HUD_Y+8,202,112);
  drawRect(x+8,HUD_Y+18,64,85,"#19130d");drawRect(x+10,HUD_Y+20,60,81,"#8f7045");
  portrait(p.kind,x+12,HUD_Y+22,56,77);
  drawText(p.name,x+78,HUD_Y+16,14,"#e4cb92");
  drawText(p.role+"　Lv."+p.level,x+78,HUD_Y+35,9,"#c7b890");
  drawText("氣",x+78,HUD_Y+53,9,"#eee0c5");drawBar(x+92,HUD_Y+54,94,8,p.hp,p.maxHp,colours.red);
  drawText("靈",x+78,HUD_Y+68,9,"#eee0c5");drawBar(x+92,HUD_Y+69,94,8,p.mp,p.maxMp,colours.green);
  drawText("體",x+78,HUD_Y+83,9,"#eee0c5");drawBar(x+92,HUD_Y+84,94,8,p.sp,p.maxSp,colours.sp);
  drawText(p.hp+"/"+p.maxHp,x+188,HUD_Y+96,8,"#b9aa86","right");
 }
 drawText("太康七年・秋　／　方向鍵移動　Enter交談　1-4指令　F存檔",12,HUD_Y+121,8,"#a99a7a");
 drawText("銀兩 "+game.gold,626,HUD_Y+121,9,"#d7b86f","right");
}
function drawToast() {
 if(messageTime<=0||!message)return;
 frame(142,214,356,39);drawText(message,320,227,12,"#312217","center");
}
function drawDialog() {
 if(!dialog)return;
 frame(12,264,616,80);
 drawRect(22,274,54,59,"#241a11");drawRect(25,277,48,53,"#c0a16b");
 portrait(dialog.kind,27,279,44,48);
 drawText(dialog.name,87,274,13,"#783b27");drawLine(86,292,615,292,"#aa9161",1);
 drawText(dialog.lines[dialogIndex]||"",91,302,12,"#2c2116");
 drawText(dialogIndex<dialog.lines.length-1?"Enter／空白鍵　繼續 ▼":"Enter／空白鍵　結束對話 ×",614,326,9,"#745a34","right");
}
function drawModal() {
 var title="",rows=[],i;
 if(panel==="book"){title="天書";rows=["太康年間，傳說有古符可開山中秘門。","失蹤鏢隊押送的木匣，或與舊朝秘事有關。"];}
 else if(panel==="skills"){title="奇術";rows=["破風劍　以劍氣攻擊敵人。","烈火符　消耗八點靈力，造成術法傷害。","回春術　消耗十點靈力，恢復全隊氣血。"];}
 else if(panel==="items"){title="物品";rows=["金創藥　×"+countItem("金創藥")+"　恢復四十點氣血。","回元散　×"+countItem("回元散")+"　恢復三十點靈力。"];}
 else if(panel==="quests"){title="江湖事略";if(!quests.length)rows.push("尚未接獲江湖委託。");for(i=0;i<quests.length;i++)rows.push((quests[i].done?"【已畢】 ":"【待辦】 ")+quests[i].title+"："+quests[i].desc);}
 else {title="人物狀態";for(i=0;i<party.length;i++)rows.push(party[i].name+"　"+party[i].role+"　攻 "+party[i].atk+"　防 "+party[i].def);rows.push("隊伍等級："+game.level+"　銀兩："+game.gold);}
 frame(100,72,440,264);drawText(title,320,88,19,"#783b26","center");drawLine(120,119,520,119,"#aa8d5b",1);
 for(i=0;i<rows.length;i++)drawText(rows[i],130,141+i*34,12,"#302416");
 drawText("按 Esc 返回",510,310,9,"#755b34","right");
}
function drawField() {
 background(maps[game.map].bg);
 drawCharacters();
 blueFrame(8,8,144,25);drawText(maps[game.map].name,80,14,11,"#ead8ad","center");
 blueFrame(497,8,135,25);drawText("太康七年・秋",564,14,10,"#ead8ad","center");
 drawTopMenu();
 if(dialog)drawDialog();else drawHud();
 if(mode==="panel")drawModal();
 if(!dialog)drawToast();
}
function drawTitle() {
 background("town");
 drawRect(0,0,640,350,"#162328aa");
 frame(125,55,390,113);drawText("太 康 年 間",320,72,30,"#653e24","center");drawText("TAI KANG CHRONICLES",320,119,10,"#7a5932","center");
 drawText("山河有信　刀劍無言",320,191,18,"#f0dfba","center");
 frame(150,238,340,71);drawText("一段失落於史冊之外的江湖傳奇",320,253,14,"#4b321e","center");
 drawText("請輸入俠士姓名，按下方「開始遊戲」",320,278,12,"#6e4528","center");
 drawText("原創武俠故事　・　像素場景　・　回合制戰鬥",320,324,10,"#d6c49e","center");
 drawHudTitle();
}
function drawHudTitle() {
 drawRect(0,350,640,130,"#15110e");drawRect(0,350,640,3,colours.gold);
 drawText("人物頭像與狀態將於踏入江湖後顯示",320,405,13,"#b7a77d","center");
 drawText("VGA 640 × 480",320,447,10,"#87785e","center");
}
function drawBattle() {
 background("battle");
 drawText("江湖爭鋒",18,13,16,"#f3e0b4");
 var enemyPos=[{x:95,y:160},{x:205,y:130},{x:315,y:163}],partyPos=[{x:394,y:165},{x:462,y:183},{x:520,y:153}],i,e,p;
 for(i=0;i<battle.enemies.length;i++){
  e=battle.enemies[i];if(e.hp<=0)continue;p=enemyPos[i%3];
  sprite(e.kind,p.x,p.y,1.8,"left",tick%2);
  drawText(e.name,p.x,p.y-54,10,"#fff0cf","center");drawBar(p.x-23,p.y+5,48,6,e.hp,e.maxHp,colours.red);
 }
 for(i=0;i<party.length;i++){p=partyPos[i];sprite(party[i].kind,p.x,p.y,1.65,"right",tick%2);}
 blueFrame(508,76,124,206);
 var opts=battleSub==="magic"?["烈火符","回春術","返回"]:(battleSub==="items"?["金創藥","回元散","返回"]:["攻擊","武功","仙術","物品","防禦","逃跑"]);
 for(i=0;i<opts.length;i++){
  if(i===battleIndex){drawRect(519,89+i*29,102,24,"#92703e");drawText("▶",523,94+i*29,12,"#f3dca4");drawText(opts[i],545,92+i*29,13,"#f5e6c9");}
  else drawText(opts[i],545,92+i*29,13,"#ded0ad");
 }
 frame(15,290,477,51);drawText(battle.message,253,307,12,"#302316","center");
 drawHud();
}
function draw() {
 if(!assetsReady) {
  drawRect(0,0,640,480,"#171b1d");drawText("太康年間　正在載入像素素材…",320,220,16,"#e3d2a9","center");return;
 }
 if(mode==="title"){drawTitle();return;}
 if(mode==="battle"){drawBattle();return;}
 drawField();
}

function countItem(name){var i;for(i=0;i<items.length;i++)if(items[i].name===name)return items[i].count;return 0;}
function findItem(name){var i;for(i=0;i<items.length;i++)if(items[i].name===name)return items[i];return null;}
function note(s){notes.unshift(s);if(notes.length>30)notes.length=30;}
function addQuest(id,title,desc){var i;for(i=0;i<quests.length;i++)if(quests[i].id===id)return;quests.push({id:id,title:title,desc:desc,done:false});note("接獲事略："+title);}
function completeQuest(id){var i;for(i=0;i<quests.length;i++)if(quests[i].id===id&&!quests[i].done){quests[i].done=true;game.exp+=25;game.gold+=20;levelUp();note("完成事略："+quests[i].title);}}
function levelUp(){var need=game.level*45,i;while(game.exp>=need){game.exp-=need;game.level++;for(i=0;i<party.length;i++){party[i].level=game.level;party[i].maxHp+=12;party[i].maxMp+=6;party[i].atk+=2;party[i].def++;party[i].hp=party[i].maxHp;party[i].mp=party[i].maxMp;}need=game.level*45;note("眾人武藝精進，升至第 "+game.level+" 級。");}}
function setMessage(s){message=s;messageTime=130;draw();}
function distance(x1,y1,x2,y2){return Math.abs(x1-x2)+Math.abs(y1-y2);}
function nearNpc(){var list=maps[game.map].npcs,i;for(i=0;i<list.length;i++)if(distance(game.x,game.y,list[i].x,list[i].y)<=1)return list[i];return null;}
function openDialog(n){dialog=n;dialogIndex=0;draw();}
function closeDialog(){
 var a=dialog.action;dialog=null;
 if(a==="quest"){addQuest("forest","楓林查探","前往城外楓林，尋找失蹤鏢隊的線索。");game.flags.questStarted=true;}
 if(a==="herb"&&!game.flags.herbGift){items[0].count+=2;game.flags.herbGift=true;setMessage("藥鋪老者贈你兩株金創藥。");}
 if(a==="witness"){addQuest("box","追回古匣","擊敗石窟守匣刀客，取回刻有舊年號的銅匣。");completeQuest("forest");}
 draw();
}
function talk(){
 var n=nearNpc(),exits=maps[game.map].exits,i;
 if(n){if(n.action==="herb"&&game.flags.herbGift){setMessage("藥鋪老者：少俠一路保重。");return;}openDialog(n);return;}
 for(i=0;i<exits.length;i++)if(distance(game.x,game.y,exits[i].x,exits[i].y)<=1){changeMap(exits[i]);return;}
 setMessage("四下無人，只有秋風掠過屋瓦。");
}
function changeMap(e){game.map=e.to;game.x=e.tx;game.y=e.ty;game.facing=0;note("來到："+maps[game.map].name);setMessage("你來到"+maps[game.map].name+"。");}
function move(dx,dy){
 var m=maps[game.map],nx=game.x+dx,ny=game.y+dy,i,e;
 if(dx<0)game.facing=1;else if(dx>0)game.facing=3;else if(dy<0)game.facing=2;else game.facing=0;
 if(nx<0||ny<0||nx>=m.w||ny>=m.h)return;
 for(i=0;i<m.npcs.length;i++)if(m.npcs[i].x===nx&&m.npcs[i].y===ny)return;
 game.x=nx;game.y=ny;tick++;game.steps++;
 for(i=0;i<m.exits.length;i++){e=m.exits[i];if(nx===e.x&&ny===e.y){changeMap(e);return;}}
 if(game.map==="forest"&&nx===5&&ny===6&&!game.flags.bandits){game.flags.bandits=true;beginBattle("bandit");return;}
 if(game.map==="forest"&&nx===9&&ny===3&&!game.flags.boss){game.flags.boss=true;beginBattle("boss");return;}
 if(game.map==="cave"&&nx===9&&ny===5&&!game.flags.guardian){game.flags.guardian=true;beginBattle("guardian");return;}
 if(game.map==="forest"&&game.steps%9===0&&Math.random()<0.18){beginBattle("wolf");return;}
 draw();
}
function living(){var n=0,i;for(i=0;i<party.length;i++)if(party[i].hp>0)n++;return n;}
function nextActor(from){var i;for(i=from+1;i<party.length;i++)if(party[i].hp>0)return i;return -1;}
function beginBattle(kind){
 var def=enemyDefs[kind],enemies=[],i;
 for(i=0;i<def.length;i++)enemies.push({kind:def[i].kind,name:def[i].name,hp:def[i].hp,maxHp:def[i].maxHp,atk:def[i].atk,def:def[i].def,exp:def[i].exp,gold:def[i].gold});
 battle={kind:kind,enemies:enemies,message:"敵人攔住去路！"};
 mode="battle";battleActor=nextActor(-1);battleIndex=0;battleSub="";draw();
}
function firstEnemy(){var i;for(i=0;i<battle.enemies.length;i++)if(battle.enemies[i].hp>0)return battle.enemies[i];return null;}
function deadEnemies(){var i;for(i=0;i<battle.enemies.length;i++)if(battle.enemies[i].hp>0)return false;return true;}
function victory(){
 var i,exp=0,gold=0,kind=battle.kind;
 for(i=0;i<battle.enemies.length;i++){exp+=battle.enemies[i].exp;gold+=battle.enemies[i].gold;}
 game.exp+=exp;game.gold+=gold;levelUp();note("擊退敵人，獲得經驗 "+exp、+"。");
 if(kind==="boss"){game.flags.bossDefeated=true;completeQuest("forest");}
 if(kind==="guardian"){game.flags.guardianDefeated=true;completeQuest("box");note("尋回古銅匣，第一回・江湖舊夢完。");}
 battle=null;mode="field";setMessage("戰鬥勝利！獲得經驗 "+exp+"、銀兩 "+gold+"。");
}
function enemyTurn(){
 var i,j,targets=[],e,t,damage;
 for(i=0;i<party.length;i++)if(party[i].hp>0)targets.push(party[i]);
 for(i=0;i<battle.enemies.length;i++){e=battle.enemies[i];if(e.hp>0&&targets.length){t=targets[Math.floor(Math.random()*targets.length)];damage=Math.max(1,e.atk-t.def+Math.floor(Math.random()*5));t.hp=Math.max(0,t.hp-damage);battle.message=e.name+"攻擊"+t.name+"，造成 "+damage+" 點傷害。";}}
 if(!living()){for(j=0;j<party.length;j++){party[j].hp=Math.floor(party[j].maxHp/2);party[j].mp=Math.floor(party[j].maxMp/2);}game.map="town";game.x=6;game.y=5;game.gold=Math.max(0,game.gold-10);battle=null;mode="field";setMessage("眾人力竭，被城中百姓救回。");return;}
 battleActor=nextActor(-1);battleIndex=0;battleSub="";draw();
}
function nextTurn(){var n=nextActor(battleActor);if(n<0)enemyTurn();else{battleActor=n;battleIndex=0;battleSub="";draw();}}
function hurtEnemy(power,skillName){
 var e=firstEnemy(),a=party[battleActor],d;
 if(!e)return;
 d=Math.max(1,a.atk+Math.floor(Math.random()*8)+power-e.def);e.hp=Math.max(0,e.hp-d);
 battle.message=a.name+skillName+"，對"+e.name+"造成 "+d+" 點傷害。";
 if(deadEnemies()){draw();victory();return;}nextTurn();
}
function battleChoose(){
 var a=party[battleActor],e=firstEnemy(),it,i;
 if(battleSub==="magic"){
  if(battleIndex===0){if(a.mp<8){battle.message="靈力不足。";draw();return;}a.mp-=8;hurtEnemy(15,"施展烈火符");return;}
  if(battleIndex===1){if(a.mp<10){battle.message="靈力不足。";draw();return;}a.mp-=10;for(i=0;i<party.length;i++)party[i].hp=Math.min(party[i].maxHp,party[i].hp+28);battle.message=a.name+"施展回春術，全隊恢復氣血。";nextTurn();return;}
  battleSub="";battleIndex=0;draw();return;
 }
 if(battleSub==="items"){
  if(battleIndex===0){it=findItem("金創藥");if(!it||!it.count){battle.message="金創藥已用盡。";draw();return;}it.count--;a.hp=Math.min(a.maxHp,a.hp+40);battle.message=a.name+"使用金創藥，恢復四十點氣血。";nextTurn();return;}
  if(battleIndex===1){it=findItem("回元散");if(!it||!it.count){battle.message="回元散已用盡。";draw();return;}it.count--;a.mp=Math.min(a.maxMp,a.mp+30);battle.message=a.name+"使用回元散，恢復三十點靈力。";nextTurn();return;}
  battleSub="";battleIndex=0;draw();return;
 }
 if(battleIndex===0)hurtEnemy(0,"揮劍攻擊");
 else if(battleIndex===1)hurtEnemy(10,"使出破風劍");
 else if(battleIndex===2){battleSub="magic";battleIndex=0;draw();}
 else if(battleIndex===3){battleSub="items";battleIndex=0;draw();}
 else if(battleIndex===4){a.def+=4;battle.message=a.name+"擺出防禦架勢。";nextTurn();a.def-=4;}
 else {if(Math.random()<0.55){battle=null;mode="field";setMessage("眾人趁隙脫身。");}else{battle.message="退路被封，撤退失敗！";enemyTurn();}}
}
function saveGame(){
 var data={game:game,party:party,items:items,quests:quests,notes:notes};
 var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
 var url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="太康年間-存檔.json";document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);setMessage("存檔已匯出。");
}
function loadGame(file){
 var reader=new FileReader();
 reader.onload=function(){try{var d=JSON.parse(reader.result);if(!d||!d.game||!d.party||!maps[d.game.map])throw new Error("invalid");game=d.game;party=d.party;items=d.items||[];quests=d.quests||[];notes=d.notes||[];mode="field";draw();}catch(e){window.alert("存檔格式錯誤，無法讀取。");}};
 reader.readAsText(file);
}
function startGame(){
 game.name=(nameInput.value||"沈孤鴻").substring(0,8);game.map="town";game.x=6;game.y=5;game.level=1;game.exp=0;game.gold=35;game.flags={};game.steps=0;
 party=[
  {name:game.name,role:"劍客",kind:"hero",level:1,hp:108,maxHp:108,mp:48,maxMp:48,sp:62,maxSp:62,atk:17,def:7},
  {name:"柳青",role:"醫者",kind:"woman",level:1,hp:88,maxHp:88,mp:72,maxMp:72,sp:70,maxSp:70,atk:11,def:5},
  {name:"秦牧",role:"刀客",kind:"warrior",level:1,hp:124,maxHp:124,mp:34,maxMp:34,sp:58,maxSp:58,atk:19,def:9}
 ];
 items=[{name:"金創藥",count:3},{name:"回元散",count:2}];quests=[];notes=["太康七年秋，你與同伴來到太康城。"];mode="field";draw();
}
function selectCommand(i){menuIndex=i;panel=["book","skills","items","status"][i];mode="panel";draw();}
function keyDown(e){
 var k=e.key,max;
 if(mode==="title"){if(k==="Enter"||k===" "){e.preventDefault();startGame();}return;}
 if(dialog){if(k==="Enter"||k===" "){e.preventDefault();if(dialogIndex<dialog.lines.length-1){dialogIndex++;draw();}else{closeDialog();}}return;}
 if(mode==="panel"){if(k==="Escape"||k==="Enter"||k==="i"||k==="I"||k==="j"||k==="J"||k==="c"||k==="C"){mode="field";draw();}return;}
 if(mode==="battle"){
  if(k==="ArrowUp"||k==="w"||k==="W")battleIndex--;
  else if(k==="ArrowDown"||k==="s"||k==="S")battleIndex++;
  else if(k==="Enter"||k===" "){e.preventDefault();battleChoose();return;}
  else if(k==="Escape"&&battleSub){battleSub="";battleIndex=0;draw();return;}else return;
  max=battleSub?3:6;if(battleIndex<0)battleIndex=max-1;if(battleIndex>=max)battleIndex=0;draw();return;
 }
 if(k==="ArrowUp"||k==="w"||k==="W")move(0,-1);
 else if(k==="ArrowDown"||k==="s"||k==="S")move(0,1);
 else if(k==="ArrowLeft"||k==="a"||k==="A")move(-1,0);
 else if(k==="ArrowRight"||k==="d"||k==="D")move(1,0);
 else if(k==="Enter"||k===" "){e.preventDefault();talk();}
 else if(k==="1")selectCommand(0);
 else if(k==="2")selectCommand(1);
 else if(k==="3"||k==="i"||k==="I")selectCommand(2);
 else if(k==="4"||k==="c"||k==="C")selectCommand(3);
 else if(k==="j"||k==="J"){panel="quests";mode="panel";draw();}
 else if(k==="f"||k==="F")saveGame();
 else if(k==="Escape"){mode="field";draw();}
}
startButton.onclick=startGame;
loadButton.onclick=function(){loadFile.click();};
loadFile.onchange=function(){if(loadFile.files&&loadFile.files[0])loadGame(loadFile.files[0]);loadFile.value="";};
document.addEventListener("keydown",keyDown,false);
window.setInterval(function(){tick++;if(messageTime>0)messageTime--;if(mode!=="title"&&mode!=="panel"&&!dialog)draw();},220);
loadAssets();
})();