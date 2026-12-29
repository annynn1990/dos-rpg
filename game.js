(()=>{
"use strict";
const $=id=>document.getElementById(id);
const canvas=$("world"),ctx=canvas.getContext("2d");
ctx.imageSmoothingEnabled=false;
const TILE=32,W=20,H=14;
const COLORS={grass:"#53694c",grass2:"#607650",path:"#aa936c",path2:"#b6a17a",water:"#456c70",water2:"#5b8580",wall:"#76694f",roof:"#873e32",roof2:"#a65b43",wood:"#594b38",leaf:"#294b3d",leaf2:"#426044",stone:"#92866b"};
const maps={
town:{name:"太康城・南街",tiles:[
"####################",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"#gggggggggggggggggg#",
"####################"
],path:[[3,2],[4,2],[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[11,2],[12,2],[13,2],[14,2],[15,2],[16,2],[3,3],[3,4],[3,5],[3,6],[3,7],[3,8],[3,9],[3,10],[3,11],[4,11],[5,11],[6,11],[7,11],[8,11],[9,11],[10,11],[11,11],[12,11],[13,11],[14,11],[15,11],[16,11]],buildings:[{x:1,y:1,w:4,h:3,c:"roof",label:"悅來客棧"},{x:14,y:1,w:5,h:3,c:"roof2",label:"太康鏢局"},{x:1,y:8,w:4,h:4,c:"wood",label:"藥鋪"},{x:15,y:8,w:4,h:4,c:"wood",label:"城門" }],exits:[{x:18,y:6,to:"forest",tx:2,ty:10,label:"城外古道"}]},
forest:{name:"城郊・楓林古道",tiles:Array.from({length:14},(_,y)=>Array.from({length:20},(_,x)=>x===0||y===0||x===19||y===13?"#":(x>7&&x<12&&y>2&&y<11?"p":"g")).join("")),path:[[2,10],[3,10],[4,10],[5,10],[6,10],[7,10],[8,10],[9,10],[10,10],[11,10],[12,10],[13,10],[14,10],[15,10],[16,10],[17,10],[10,9],[10,8],[10,7],[10,6],[10,5],[10,4],[10,3]],trees:[[3,2],[5,3],[7,2],[14,2],[16,3],[4,6],[6,7],[14,7],[17,6],[3,11],[6,11],[14,11],[17,11]],exits:[{x:1,y:10,to:"town",tx:17,ty:6,label:"太康城"},{x:18,y:3,to:"cave",tx:2,ty:10,label:"藏劍洞"}]},
cave:{name:"荒山・藏劍洞",tiles:Array.from({length:14},(_,y)=>Array.from({length:20},(_,x)=>x===0||y===0||x===19||y===13?"#":"s").join("")),path:[[2,10],[3,10],[4,10],[5,10],[6,10],[7,10],[8,10],[9,10],[10,10],[11,10],[12,10],[13,10],[14,10],[15,10],[16,10],[17,10]],exits:[{x:1,y:10,to:"forest",tx:17,ty:10,label:"楓林古道"}]}
};
let state={started:false,name:"無名",level:1,exp:0,hp:100,maxHp:100,mp:30,maxMp:30,atk:12,def:5,agi:8,gold:20,x:8,y:6,map:"town",items:[{id:"herb",name:"止血草",count:3,desc:"恢復 35 點氣血。"},{id:"wine",name:"女兒紅",count:1,desc:"恢復 20 點內力。"}],quests:[],journal:["太康七年，秋。你來到太康城。"],talked:{},battle:null,dialog:null,flags:{},steps:0};
const npcs=[
{id:"inn",map:"town",x:7,y:3,name:"客棧掌櫃",avatar:"掌",color:"#c89a60",lines:["客官，近來城外不太平。昨夜有鏢師渾身是血地逃回來，嘴裡只念著『赤水、銅印』二字。","若要打聽消息，去問城南的沈捕頭。他在城門附近巡查。"],quest:"q1"},
{id:"guard",map:"town",x:13,y:6,name:"沈捕頭",avatar:"捕",color:"#8c9c91",lines:["你也聽說鏢隊失蹤一事？三日前，振遠鏢局押送一只木匣出城，至今杳無音信。","城外楓林有山賊出沒。若你肯查探，先去林中找找線索。"],quest:"q1"},
{id:"herbalist",map:"town",x:6,y:10,name:"藥鋪老者",avatar:"藥",color:"#8caa83",lines:["年輕人，刀劍無眼，身上帶些草藥總是好的。","這株止血草送你，行走江湖，救命的東西別嫌少。"],once:true},
{id:"traveler",map:"forest",x:12,y:7,name:"受傷鏢師",avatar:"鏢",color:"#c38b69",lines:["少俠……山賊搶走了木匣，往西北的荒山去了。匣中之物，萬不可落入他們手中。","木匣上刻著『太康』二字。那不是尋常貨物，是一段不能見光的舊事。"],quest:"q2"}
];
const enemies={
bandit:{name:"攔路山賊",level:1,hp:62,atk:9,def:2,exp:18,gold:12,art:"賊"},
leader:{name:"山賊頭目",level:3,hp:115,atk:15,def:4,exp:42,gold:38,art:"魁"},
wolf:{name:"山林野狼",level:2,hp:48,atk:11,def:1,exp:14,gold:8,art:"狼"},
guardian:{name:"守匣刀客",level:4,hp:150,atk:18,def:6,exp:65,gold:60,art:"刀"}
};
let currentDialog=null,dialogIndex=0;
function log(s){const p=document.createElement("p");p.textContent="› "+s;$("event-log").prepend(p);while($("event-log").children.length>12)$("event-log").lastChild.remove()}
function journal(s){state.journal.unshift(s);$("journal-list").textContent=state.journal.slice(0,8).join("　／　")}
function map(){return maps[state.map]}
function blocked(x,y){const m=map();if(x<0||y<0||x>=W||y>=H)return true;if(m.tiles[y][x]==="#")return true;if((m.buildings||[]).some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h))return true;return false}
function tileAt(x,y){const m=map();if(m.path?.some(p=>p[0]===x&&p[1]===y))return "path";return m.tiles[y][x]}
function drawTile(x,y,t){let c=t==="g"?(x*7+y*11)%3===0?COLORS.grass2:COLORS.grass:t==="p"?COLORS.path:t==="s"?COLORS.stone:COLORS.grass;ctx.fillStyle=c;ctx.fillRect(x*TILE,y*TILE,TILE,TILE);if(t==="g"&&(x*13+y*17)%7===0){ctx.fillStyle="#809064";ctx.fillRect(x*TILE+7,y*TILE+8,2,2);ctx.fillRect(x*TILE+22,y*TILE+23,2,2)}if(t==="s"){ctx.fillStyle="#a99c7c";ctx.fillRect(x*TILE+5,y*TILE+8,7,3);ctx.fillRect(x*TILE+20,y*TILE+22,5,3)}}
function drawBuilding(b){const x=b.x*TILE,y=b.y*TILE,w=b.w*TILE,h=b.h*TILE;ctx.fillStyle="#302f29";ctx.fillRect(x+3,y+8,w-2,h-3);ctx.fillStyle=b.c==="roof"?COLORS.roof:b.c==="roof2"?COLORS.roof2:"#66543e";ctx.fillRect(x,y,w,h*.48);ctx.fillStyle="#bd8c58";ctx.fillRect(x+4,y+5,w-8,4);ctx.fillStyle="#3a3027";ctx.fillRect(x+w*.42,y+h*.48,w*.18,h*.52);ctx.fillStyle="#b89a68";ctx.fillRect(x+w*.42+4,y+h*.48+5,w*.18-8,3);ctx.fillStyle="#e2d1a8";ctx.font="10px serif";ctx.textAlign="center";ctx.fillText(b.label,x+w/2,y+h*.38)}
function drawTree(x,y){const px=x*TILE,py=y*TILE;ctx.fillStyle="#403d2d";ctx.fillRect(px+14,py+17,6,14);ctx.fillStyle=COLORS.leaf;ctx.fillRect(px+4,py+3,25,17);ctx.fillRect(px+8,py-2,17,17);ctx.fillStyle=COLORS.leaf2;ctx.fillRect(px+9,py+6,8,7);ctx.fillRect(px+20,py+11,6,5)}
function drawPerson(x,y,avatar,color,hero=false){const px=x*TILE,py=y*TILE;ctx.fillStyle="#1a211c";ctx.fillRect(px+8,py+27,17,3);ctx.fillStyle=hero?"#c7b17b":color;ctx.fillRect(px+10,py+13,13,14);ctx.fillStyle="#d4b58a";ctx.fillRect(px+11,py+5,11,10);ctx.fillStyle="#302c27";ctx.fillRect(px+9,py+4,14,4);ctx.fillStyle=hero?"#a43e32":"#303a36";ctx.fillRect(px+8,py+17,3,10);ctx.fillRect(px+22,py+17,3,10);ctx.fillStyle="#f0e3c1";ctx.font="9px serif";ctx.textAlign="center";ctx.fillText(avatar,px+16,py-2)}
function render(){ctx.clearRect(0,0,640,448);const m=map();for(let y=0;y<H;y++)for(let x=0;x<W;x++)drawTile(x,y,tileAt(x,y));(m.buildings||[]).forEach(drawBuilding);(m.trees||[]).forEach(p=>drawTree(...p));(m.exits||[]).forEach(e=>{ctx.fillStyle="#d2bd87";ctx.fillRect(e.x*TILE+8,e.y*TILE+8,16,16);ctx.fillStyle="#4a4132";ctx.font="10px serif";ctx.textAlign="center";ctx.fillText("門",e.x*TILE+16,e.y*TILE+20)});npcs.filter(n=>n.map===state.map).forEach(n=>drawPerson(n.x,n.y,n.avatar,n.color));drawPerson(state.x,state.y,"俠","#c9a56a",true);$("map-coord").textContent="X "+String(state.x).padStart(2,"0")+" / Y "+String(state.y).padStart(2,"0")}
function updateUI(){$("location-name").textContent=map().name;$("character-name").textContent=state.name;$("level-label").textContent="等級 "+state.level;$("character-title").textContent=state.level<3?"初入江湖":state.level<5?"江湖少俠":"一方俠士";$("exp-label").textContent="經驗 "+state.exp+" / "+(state.level*30);$("exp-fill").style.width=Math.min(100,state.exp/(state.level*30)*100)+"%";$("hp-label").textContent=state.hp+" / "+state.maxHp;$("mp-label").textContent=state.mp+" / "+state.maxMp;$("hp-fill").style.width=state.hp/state.maxHp*100+"%";$("mp-fill").style.width=state.mp/state.maxMp*100+"%";$("atk-label").textContent=state.atk;$("def-label").textContent=state.def;$("agi-label").textContent=state.agi;$("gold-label").textContent=state.gold;render();renderQuests();renderItems()}
function renderQuests(){$("quest-list").innerHTML="";if(!state.quests.length){$("quest-list").innerHTML='<p class="muted-copy">尚未接獲江湖委託。</p>';return}state.quests.forEach(q=>{const d=document.createElement("div");d.className="quest-entry"+(q.done?" done":"");const b=document.createElement("strong");b.textContent=(q.done?"✓ ":"◇ ")+q.title;const p=document.createElement("p");p.textContent=q.desc;d.append(b,p);$("quest-list").append(d)})}
function renderItems(){$("inventory-list").innerHTML="";state.items.forEach(it=>{const d=document.createElement("div");d.className="inventory-item";const a=document.createElement("span");a.textContent=it.name;const b=document.createElement("small");b.textContent="× "+it.count;d.append(a,b);$("inventory-list").append(d)})}
function setTab(t){document.querySelectorAll(".tab-button").forEach(b=>b.classList.toggle("active",b.dataset.tab===t));["quest","inventory","journal"].forEach(k=>$("tab-"+k).hidden=k!==t)}
function addQuest(id,title,desc){if(!state.quests.some(q=>q.id===id))state.quests.push({id,title,desc,done:false});renderQuests()}
function completeQuest(id){const q=state.quests.find(q=>q.id===id);if(q&&!q.done){q.done=true;state.exp+=25;state.gold+=20;log("完成事略："+q.title+"。獲得經驗 25、銀兩 20。");journal("完成："+q.title);gainLevel();updateUI()}}
function gainLevel(){while(state.exp>=state.level*30){state.exp-=state.level*30;state.level++;state.maxHp+=15;state.maxMp+=5;state.atk+=3;state.def+=1;state.hp=state.maxHp;state.mp=state.maxMp;log("武藝精進！升至 "+state.level+" 級，氣血與內力已恢復。")}}
function startDialog(n){state.dialog=n;dialogIndex=0;$("dialog-panel").hidden=false;showDialogLine()}
function showDialogLine(){const n=state.dialog;if(!n)return;$("dialog-avatar").textContent=n.avatar||"客";$("dialog-speaker").textContent=n.name;$("dialog-text").textContent=n.lines[dialogIndex]||"";$("dialog-next").textContent=dialogIndex<n.lines.length-1?"繼續　▼":"告辭　×"}
function nextDialog(){const n=state.dialog;if(!n)return;if(dialogIndex<n.lines.length-1){dialogIndex++;showDialogLine();return}$("dialog-panel").hidden=true;state.dialog=null;if(n.id==="guard"){addQuest("q1","楓林查探","前往城外楓林，尋找失蹤鏢隊的線索。");}if(n.id==="traveler"){addQuest("q2","追回木匣","鏢師稱木匣被山賊帶往荒山。");completeQuest("q1");}if(n.id==="herbalist"&&!state.flags.herbGift){state.items.find(i=>i.id==="herb").count+=1;state.flags.herbGift=true;log("藥鋪老者贈你一株止血草。")}updateUI()}
function nearbyNpc(){return npcs.find(n=>n.map===state.map&&Math.abs(n.x-state.x)+Math.abs(n.y-state.y)<=1)}
function talk(){if(state.battle)return;const n=nearbyNpc();if(n){if(n.once&&state.talked[n.id]){log(n.name+"向你點頭致意。");return}state.talked[n.id]=true;startDialog(n);return}const ex=map().exits.find(e=>Math.abs(e.x-state.x)+Math.abs(e.y-state.y)<=1);if(ex){changeMap(ex);return}log("四下無人。風聲穿過街巷，遠處傳來幾聲犬吠。")}
function changeMap(e){if(e.to==="cave"&&!state.flags.leader){log("荒山洞口被山賊封鎖，先擊敗楓林中的山賊頭目。");return}state.map=e.to;state.x=e.tx;state.y=e.ty;log("你來到"+map().name+"。");journal("來到"+map().name);updateUI()}
function move(dx,dy){if(!state.started||state.battle||state.dialog||!$("battle-panel").hidden)return;const nx=state.x+dx,ny=state.y+dy;if(blocked(nx,ny))return;state.x=nx;state.y=ny;state.steps++;const ex=map().exits.find(e=>e.x===nx&&e.y===ny);if(ex){changeMap(ex);return}if(state.map==="forest"&&nx===5&&ny===10&&!state.flags.firstBandit){state.flags.firstBandit=true;beginBattle("bandit")}else if(state.map==="forest"&&nx===15&&ny===10&&!state.flags.leader){state.flags.leader=true;beginBattle("leader")}else if(state.map==="cave"&&nx===16&&ny===10&&!state.flags.guardian){state.flags.guardian=true;beginBattle("guardian")}else if(state.map==="forest"&&Math.random()<.055){beginBattle("wolf")}render()}
function beginBattle(id){const e=enemies[id];state.battle={id,name:e.name,hp:e.hp,maxHp:e.hp,atk:e.atk,def:e.def,exp:e.exp,gold:e.gold,art:e.art};$("battle-panel").hidden=false;$("enemy-name").textContent=e.name;$("enemy-level").textContent="等級 "+e.level;$("enemy-art").textContent=e.art;$("battle-message").textContent=e.name+"攔住去路！";battleUI();log("遭遇"+e.name+"！");}
function battleUI(){$("enemy-health-fill").style.width=Math.max(0,state.battle.hp/state.battle.maxHp*100)+"%";$("battle-message").textContent=$("battle-message").textContent;document.querySelectorAll(".battle-actions button").forEach(b=>b.disabled=!state.battle)}
function enemyTurn(){if(!state.battle)return;const e=state.battle;const dmg=Math.max(1,e.atk-state.def+Math.floor(Math.random()*5));state.hp=Math.max(0,state.hp-dmg);$("battle-message").textContent=e.name+"使出攻勢，你受到 "+dmg+" 點傷害。";if(state.hp<=0){state.hp=Math.max(1,Math.floor(state.maxHp*.35));state.gold=Math.max(0,state.gold-8);$("battle-message").textContent="你力竭倒地，被路過的村民救起。醒來時已回到太康城。";state.map="town";state.x=8;state.y=6;setTimeout(endBattle,1300)}updateUI();battleUI()}
function winBattle(){const e=state.battle;state.exp+=e.exp;state.gold+=e.gold;log("擊敗"+e.name+"，獲得經驗 "+e.exp+"、銀兩 "+e.gold+"。");journal("擊敗"+e.name);if(e.id==="bandit"){addQuest("q2","追回木匣","擊退山賊後，繼續沿古道追查木匣下落。");}if(e.id==="leader"){state.flags.caveOpen=true;log("山賊頭目臨死前吐露：木匣已被送往荒山洞窟。");journal("得知木匣藏於荒山洞窟");}if(e.id==="guardian"){completeQuest("q2");state.flags.gameClear=true;log("你奪回刻有太康年號的銅匣。匣中秘密，似乎才是故事的開端。");journal("尋回古銅匣，第一回完");setTimeout(()=>{if(!state.battle)log("第一回・江湖舊夢　完。更多篇章待續。")},100)}gainLevel();updateUI();endBattle()}
function endBattle(){$("battle-panel").hidden=true;state.battle=null;updateUI()}
function battleAction(a){const e=state.battle;if(!e)return;if(a==="escape"){if(Math.random()<.6){$("battle-message").textContent="你趁隙脫身。";setTimeout(endBattle,500)}else{$("battle-message").textContent="退路被封，撤退失敗！";enemyTurn()}return}if(a==="item"){const it=state.items.find(i=>i.id==="herb"&&i.count>0);if(!it){$("battle-message").textContent="你已沒有止血草。";return}it.count--;state.hp=Math.min(state.maxHp,state.hp+35);$("battle-message").textContent="使用止血草，恢復 35 點氣血。";enemyTurn();updateUI();return}let dmg;if(a==="skill"){if(state.mp<8){$("battle-message").textContent="內力不足，無法施展破風劍。";return}state.mp-=8;dmg=Math.max(8,state.atk*2+Math.floor(Math.random()*8)-e.def);$("battle-message").textContent="你施展破風劍，造成 "+dmg+" 點傷害！"}else{dmg=Math.max(1,state.atk+Math.floor(Math.random()*7)-e.def);$("battle-message").textContent="你揮劍進擊，造成 "+dmg+" 點傷害。"}e.hp=Math.max(0,e.hp-dmg);battleUI();updateUI();if(e.hp<=0){setTimeout(winBattle,450);return}setTimeout(enemyTurn,400)}
function exportSave(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="太康年間-存檔.json";a.click();URL.revokeObjectURL(a.href);log("存檔已匯出至你的裝置。")}
function importSave(file){const r=new FileReader();r.onload=()=>{try{const s=JSON.parse(r.result);if(!s||!s.name||!maps[s.map]||!Number.isFinite(s.hp))throw Error();state={...state,...s,dialog:null,battle:null};$("title-screen").hidden=true;$("game-shell").hidden=false;state.started=true;updateUI();log("存檔載入成功。")}catch(e){alert("存檔格式不正確，無法載入。")}};r.readAsText(file)}
function start(){state.name=$("hero-name").value.trim()||"無名";state.started=true;$("title-screen").hidden=true;$("game-shell").hidden=false;updateUI();log(state.name+"踏入太康城。先與客棧掌櫃、沈捕頭交談，打聽失蹤鏢隊的消息。");journal("你以"+state.name+"之名，踏入江湖。")}
$("begin-button").addEventListener("click",start);$("dialog-next").addEventListener("click",nextDialog);
$("talk-button").addEventListener("click",talk);$("bag-button").addEventListener("click",()=>setTab("inventory"));$("quest-button").addEventListener("click",()=>setTab("quest"));$("status-button").addEventListener("click",()=>{setTab("quest");log("你查看自身狀態。")});
document.querySelectorAll(".tab-button").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
document.querySelectorAll(".battle-actions button").forEach(b=>b.addEventListener("click",()=>battleAction(b.dataset.action)));
$("export-save").addEventListener("click",exportSave);$("import-save").addEventListener("click",()=>$("save-file").click());$("save-file").addEventListener("change",e=>{if(e.target.files[0])importSave(e.target.files[0]);e.target.value=""});
$("sound-toggle").addEventListener("click",()=>{const b=$("sound-toggle");const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",String(on));b.textContent="音效："+(on?"開":"關");log(on?"音效提示已開啟（目前為無聲版本）。":"音效提示已關閉。")});
document.addEventListener("keydown",e=>{if(!state.started)return;if(state.dialog){if(e.key==="Enter"||e.key===" "){e.preventDefault();nextDialog()}return}if(state.battle){const k=e.key.toLowerCase();if(k==="a")battleAction("attack");if(k==="s")battleAction("skill");if(k==="h")battleAction("item");if(k==="q")battleAction("escape");return}if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();switch(e.key){case"ArrowUp":case"w":case"W":move(0,-1);break;case"ArrowDown":case"s":case"S":move(0,1);break;case"ArrowLeft":case"a":case"A":move(-1,0);break;case"ArrowRight":case"d":case"D":move(1,0);break;case" ":case"Enter":talk();break;case"i":case"I":setTab("inventory");break;case"j":case"J":setTab("quest");break;case"Escape":$("dialog-panel").hidden=true;state.dialog=null;break}});
render();
})();