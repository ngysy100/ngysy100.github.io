(function(){
"use strict";
var app=document.getElementById("app"),fx=document.getElementById("fx");
var FRIENDS=[["🦉","波波"],["🐰","綿綿"],["🐻","包包"],["🐱","咪咪"],["🐼","團團"],["🦊","橙橙"]];
var GAMES=[
 {id:"count",intro:"數一數。撳下啲圖案，逐個數，有幾多個呀？",name:"數一數",ic:"🍎"},
 {id:"more",intro:"邊邊多啲。撳多啲嗰邊啦！",name:"邊邊多啲",ic:"⚖️"},
 {id:"match",intro:"配對數字。邊個數字同啲圖一樣多呀？",name:"配對數字",ic:"🔢"},
 {id:"order",intro:"數字排隊。唔見咗邊個數字呀？",name:"數字排隊",ic:"🚂"},
 {id:"add",intro:"加埋一齊。兩邊加埋有幾多個呀？",name:"加埋一齊",ic:"➕"},
 {id:"shape",intro:"形狀顏色。數一數有幾多個呀？",name:"形狀顏色",ic:"🔴"},
 {id:"glance",intro:"一眼睇數量。唔使逐個數，一眼睇有幾多呀？",name:"一眼睇數量",ic:"🎲"}];
var ITEMS=["🍎","🍌","🍓","🐶","🐱","🐰","⭐","🎈","🍬","🌸","🚗","⚽"];
var state=load();
function load(){try{var s=JSON.parse(localStorage.getItem("mathGame")||"null");if(s&&s.games)return s;}catch(e){}
 var g={};for(var i=0;i<GAMES.length;i++)g[GAMES[i].id]={right:0,total:0,times:[],level:1,bar:0,streakWrong:0};
 return{games:g,unlocked:1,totalTime:0};}
function save(){try{localStorage.setItem("mathGame",JSON.stringify(state));}catch(e){}}
function rnd(n){return Math.floor(Math.random()*n);}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function maxNum(lv){return lv===1?5:(lv===2?10:20);}
function esc(s){return String(s);}
var cur=null,startAt=0,timerId=null,sessionStart=new Date().getTime(),fxCount=0;
function fmt(sec){var m=Math.floor(sec/60),s=sec%60;return m+"分"+(s<10?"0":"")+s+"秒";}
var soundOn=false,voiceHK=null;
function pickVoice(){try{if(!window.speechSynthesis)return;var vs=speechSynthesis.getVoices()||[];var best=null,score=-1;
 for(var i=0;i<vs.length;i++){var v=vs[i],n=(v.name||"").toLowerCase(),l=(v.lang||"").toLowerCase(),sc=0;
  if(l==="zh-hk"||l==="yue-hk"||l.indexOf("zh-hk")===0)sc+=10;
  if(n.indexOf("sin-ji")>=0||n.indexOf("sinji")>=0)sc+=10;
  if(n.indexOf("cantonese")>=0||n.indexOf("粵語")>=0||n.indexOf("廣東")>=0)sc+=8;
  if(l.indexOf("yue")===0)sc+=8;
  if(l.indexOf("zh")===0)sc+=2;
  if(sc>score){score=sc;best=v;}}
 if(score>0)voiceHK=best;}catch(e){}}
try{if(window.speechSynthesis){pickVoice();if(speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=pickVoice;}}catch(e){}
function speak(t,force){try{if(!window.speechSynthesis)return;if(!soundOn&&!force)return;
 if(!voiceHK)pickVoice();
 var u=new SpeechSynthesisUtterance(t);u.lang="zh-HK";if(voiceHK)u.voice=voiceHK;u.rate=0.88;u.pitch=1.05;
 speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function gameIntro(id){for(var i=0;i<GAMES.length;i++)if(GAMES[i].id===id)return GAMES[i].intro;return "";}
function buddyHTML(say){var f=FRIENDS[Math.min(state.unlocked-1,5)];
 return '<div class="buddy" id="buddy"><span class="face">'+f[0]+'</span><span class="say" id="say">'+esc(say||(f[1]+"陪你玩！"))+'</span></div>';}
function setSay(t,cls){var s=document.getElementById("say"),b=document.getElementById("buddy");
 if(s)s.innerHTML=t;if(b&&cls){b.className="buddy "+cls;setTimeout(function(){b.className="buddy";},1100);}}
function home(){
 stopTimer();cur=null;
 var h='<h1>🌈 妹妹數學遊戲</h1><button class="startbtn" id="startBtn">'+(soundOn?'🔊 有聲啦，揀遊戲玩啦！':'▶️ 🔊 撳我開始，有聲玩！')+'</button><div class="top"><span>⭐ 揀個遊戲玩啦</span><button class="btn" id="parentBtn">家長</button></div><div class="grid">';
 for(var i=0;i<GAMES.length;i++)h+='<button class="card" data-game="'+GAMES[i].id+'"><span class="ic">'+GAMES[i].ic+'</span>'+GAMES[i].name+'</button>';
 h+='</div><div class="friends">我嘅朋友：';
 for(var j=0;j<FRIENDS.length;j++)h+='<span class="f'+(j<state.unlocked?"":" locked")+'" title="'+FRIENDS[j][1]+'">'+FRIENDS[j][0]+'</span>';
 h+='<br>通關可以解鎖新朋友！已收集 '+state.unlocked+' / 6</div>'+buddyHTML();
 app.innerHTML=h;
 var cards=app.getElementsByClassName("card");
 for(var k=0;k<cards.length;k++)(function(el){el.onclick=function(){startGame(el.getAttribute("data-game"));};})(cards[k]);
 document.getElementById("parentBtn").onclick=parentPage;
 document.getElementById("startBtn").onclick=function(){soundOn=true;var b=document.getElementById("startBtn");if(b)b.innerHTML="🔊 有聲啦，揀遊戲玩啦！";speak("你好呀妹妹！揀個遊戲玩啦！",true);};
}
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
var firstQ=false;function startGame(id){cur=id;sessionStart=new Date().getTime();firstQ=true;nextQ();}
function header(qtext){
 var g=state.games[cur];
 var h='<div class="top"><button class="btn" id="homeBtn">🏠 主頁</button><span>第 '+g.level+' 級</span><span id="timer">⏱ 0分00秒</span><button class="btn speakbig" id="speakBtn">🔊 再聽</button></div>';
 h+='<div class="barwrap"><div class="bar" style="width:'+(g.bar/6*100)+'%"></div><span>⭐ '+g.bar+' / 6</span></div>';
 h+='<div class="q">'+qtext+'</div>';
 return h;
}
function bindHeader(qtext){
 document.getElementById("homeBtn").onclick=home;
 document.getElementById("speakBtn").onclick=function(){soundOn=true;speak(qtext,true);};
 stopTimer();
 timerId=setInterval(function(){var t=document.getElementById("timer");
  if(t)t.innerHTML="⏱ "+fmt(Math.floor((new Date().getTime()-sessionStart)/1000));},1000);
}
function answersHTML(opts){
 var h='<div class="answers">';
 for(var i=0;i<opts.length;i++)h+='<button class="ans" data-v="'+opts[i]+'">'+opts[i]+'</button>';
 return h+"</div>";
}
function bindAnswers(correct){
 var btns=app.getElementsByClassName("ans");
 for(var i=0;i<btns.length;i++)(function(el){el.onclick=function(){
   if(parseInt(el.getAttribute("data-v"),10)===correct)right();
   else wrong(el);};})(btns[i]);
}
function optsFor(ans,max){
 var s=[ans];while(s.length<3){var v=1+rnd(max);if(s.indexOf(v)<0)s.push(v);}
 return shuffle(s);
}
function itemsHTML(icon,n,clickable){
 var h='<div class="items">';
 for(var i=0;i<n;i++)h+='<button class="item" data-i="'+i+'">'+icon+'</button>';
 return h+"</div>";
}
function bindCount(icon){
 var counted={},count=0,btns=app.getElementsByClassName("item");
 for(var i=0;i<btns.length;i++)(function(el){el.onclick=function(){
  var idx=el.getAttribute("data-i");if(counted[idx])return;counted[idx]=1;count++;
  el.innerHTML=icon+'<span class="n">'+count+'</span>';speak(["","一","二","三","四","五","六","七","八","九","十","十一","十二","十三","十四","十五","十六","十七","十八","十九","二十"][count]||String(count));};})(btns[i]);
}
function nextQ(){
 var g=state.games[cur],max=maxNum(g.level),icon=ITEMS[rnd(ITEMS.length)],q="",body="",correct=0,opts=null;
 if(cur==="count"){
   correct=1+rnd(max);q="數一數，有幾多個？撳下佢哋幫手數！";
   body='<div class="stage">'+itemsHTML(icon,correct,true)+"</div>"+answersHTML(optsFor(correct,max));
 }else if(cur==="more"){
   var a=1+rnd(max),b=1+rnd(max);while(b===a)b=1+rnd(max);
   var icon2=ITEMS[rnd(ITEMS.length)];while(icon2===icon)icon2=ITEMS[rnd(ITEMS.length)];
   correct=a>b?0:1;q="邊邊多啲？撳多啲嗰邊！";
   body='<div class="stage"><div class="side"><button class="box" data-v="0">'+itemsHTML(icon,a)+'</button><button class="box" data-v="1">'+itemsHTML(icon2,b)+"</button></div></div>";
 }else if(cur==="match"){
   correct=1+rnd(max);q="邊個數字同圖一樣多？";
   body='<div class="stage">'+itemsHTML(icon,correct)+"</div>"+answersHTML(optsFor(correct,max));
 }else if(cur==="order"){
   var start=1+rnd(Math.max(1,max-3));correct=start+2;
   q="數字排隊，唔見咗邊個？";
   body='<div class="stage"><div class="items" style="font-size:40px;font-weight:bold">'+start+" → "+(start+1)+' → ❓ → '+(start+3)+"</div></div>"+answersHTML(optsFor(correct,max+2));
 }else if(cur==="add"){
   var x=1+rnd(Math.min(9,max)),y=1+rnd(Math.min(9,max));correct=x+y;
   var icon3=ITEMS[rnd(ITEMS.length)];
   q="加埋一齊有幾多個？";
   body='<div class="stage"><div class="side"><div class="box">'+itemsHTML(icon,x)+'</div><div style="font-size:40px;align-self:center">➕</div><div class="box">'+itemsHTML(icon3,y)+"</div></div></div>"+answersHTML(optsFor(correct,correct+5));
 }else if(cur==="shape"){
   var shapes=[["🔴","紅色圓形"],["🔵","藍色圓形"],["🟩","綠色正方形"],["⭐","星星"],["❤️","心心"]];
   var target=shapes[rnd(shapes.length)];correct=1+rnd(Math.min(8,max));
   var all=[];for(var i=0;i<correct;i++)all.push(target[0]);
   var others=2+rnd(5);for(var j=0;j<others;j++){var s2=shapes[rnd(shapes.length)];if(s2[0]!==target[0])all.push(s2[0]);}
   shuffle(all);q="數一數，有幾多個"+target[1]+"？";
   body='<div class="stage"><div class="items">';
   for(var k=0;k<all.length;k++)body+='<span class="item">'+all[k]+"</span>";
   body+="</div></div>"+answersHTML(optsFor(correct,10));
 }else{ /* glance */
   if(g.level===1&&Math.random()<0.6){
     correct=1+rnd(6);q="一眼睇，骰子有幾多點？";
     var pos={1:[[61,61]],2:[[25,25],[97,97]],3:[[25,25],[61,61],[97,97]],4:[[25,25],[97,25],[25,97],[97,97]],5:[[25,25],[97,25],[61,61],[25,97],[97,97]],6:[[25,20],[97,20],[25,61],[97,61],[25,102],[97,102]]};
     body='<div class="stage"><div class="dice">';
     for(var d=0;d<pos[correct].length;d++)body+='<span class="dot" style="left:'+pos[correct][d][0]+'px;top:'+pos[correct][d][1]+'px"></span>';
     body+="</div></div>"+answersHTML(optsFor(correct,6));
   }else{
     correct=1+rnd(10);q="一眼睇，十格框有幾多個？";
     body='<div class="stage"><div class="ten">';
     for(var c=0;c<10;c++)body+='<div class="cell">'+(c<correct?"🔵":"")+"</div>";
     body+="</div></div>"+answersHTML(optsFor(correct,10));
   }
 }
 app.innerHTML=header(q)+body+buddyHTML();
 bindHeader(q);
 if(cur==="count")bindCount(icon);
 if(cur==="more"){
   var boxes=app.getElementsByClassName("box");
   for(var b2=0;b2<boxes.length;b2++)(function(el){el.onclick=function(){
     if(parseInt(el.getAttribute("data-v"),10)===correct)right();else wrong(el);};})(boxes[b2]);
 }else bindAnswers(correct);
 startAt=new Date().getTime();
 if(firstQ){firstQ=false;speak(gameIntro(cur)+" "+q);}else speak(q);
}
var answered=false;
function right(){
 if(answered)return;answered=true;
 var g=state.games[cur],secs=(new Date().getTime()-startAt)/1000;
 g.right++;g.total++;g.times.push(Math.round(secs*10)/10);g.streakWrong=0;
 var gain=(secs<=8)?2:1;g.bar=Math.min(6,g.bar+gain);
 state.totalTime+=Math.round(secs);
 var praise=["好叻呀！答啱啦！","叻女！又答啱啦！","好犀利呀！","啱啦！好叻呀！"];
 var praiseText=praise[rnd(praise.length)];
 setSay(praiseText+" 🎉","jump");speak(praiseText);
 effect(false);
 var full=g.bar>=6;
 if(full){g.bar=0;if(g.level<3)g.level++;
   var newFriend=false;
   if(state.unlocked<6){state.unlocked++;newFriend=true;}
   setTimeout(function(){bigReward(newFriend);},900);
 }
 save();
 setTimeout(function(){answered=false;nextQ();},full?2600:1400);
}
function wrong(el){
 var g=state.games[cur];g.total++;g.streakWrong++;
 if(g.streakWrong>=3){g.streakWrong=0;if(g.level>1)g.level--;}
 save();var cheer=["唔緊要，再試下，慢慢數。","加油呀，慢慢嚟，你得㗎！","再睇清楚啲，慢慢數啦。"];
 var cheerText=cheer[rnd(cheer.length)];
 setSay(cheerText+" 💪","shake");speak(cheerText);
 if(el){el.className+=" shake";}
}
function effect(big){
 fxCount++;var kinds=["🌈","⭐","😄","🎉","🎆"];
 var kind=kinds[fxCount%kinds.length];
 if(kind==="🌈"){fx.innerHTML='<div class="bigfx">🌈</div><div class="rainbow" style="margin-top:170px"></div>';}
 else{
   var h="";for(var i=0;i<24;i++)h+='<span class="fxp" style="left:'+rnd(95)+'%;top:-50px;-webkit-animation:fall '+(1.2+Math.random())+'s linear;animation:fall '+(1.2+Math.random())+'s linear">'+kind+"</span>";
   fx.innerHTML=h;
 }
 setTimeout(function(){fx.innerHTML="";},1600);
}
function bigReward(newFriend){
 var f=FRIENDS[Math.min(state.unlocked-1,5)];
 fx.innerHTML='<div class="bigfx">🌈🏆⭐</div><div style="position:absolute;left:0;right:0;top:42%;text-align:center;font-size:30px;font-weight:bold;color:#d6336c">滿分啦！升級！'+(newFriend?"<br>新朋友 "+f[0]+" "+f[1]+" 嚟啦！":"")+"</div>";
 speak(newFriend?("滿分啦！升級！新朋友"+f[1]+"嚟啦！"):"滿分啦！升級！好叻呀！");
 setTimeout(function(){fx.innerHTML="";},2400);
}
function parentPage(){
 stopTimer();cur=null;
 var h='<h1>家長頁</h1><div class="top"><button class="btn" id="homeBtn">🏠 主頁</button><span>總遊戲時間：'+fmt(state.totalTime)+'</span><button class="btn" id="resetBtn">清除重來</button></div><div class="scroll"><table><tr><th>遊戲</th><th>級別</th><th>答啱</th><th>正確率</th><th>平均時間</th><th>最快/最慢</th><th>評估</th></tr>';
 for(var i=0;i<GAMES.length;i++){
   var g=state.games[GAMES[i].id],rate=g.total?Math.round(g.right/g.total*100):0;
   var avg=0,fast="-",slow="-";
   if(g.times.length){var sum=0;fast=slow=g.times[0];
     for(var j=0;j<g.times.length;j++){sum+=g.times[j];if(g.times[j]<fast)fast=g.times[j];if(g.times[j]>slow)slow=g.times[j];}
     avg=Math.round(sum/g.times.length*10)/10;}
   var judge="未玩過";
   if(g.total){if(rate>=80&&avg<=10)judge="熟練 ⭐ 又快又啱";else if(rate>=70)judge="答得啱，慢慢數緊";else if(rate>=50)judge="練習中";else judge="有啲難，陪佢一齊玩";}
   h+="<tr><td>"+GAMES[i].ic+" "+GAMES[i].name+"</td><td>"+g.level+"</td><td>"+g.right+"/"+g.total+"</td><td>"+rate+"%</td><td>"+(avg?avg+"秒":"-")+"</td><td>"+fast+" / "+slow+"</td><td>"+judge+"</td></tr>";
 }
 h+="</table><p style='text-align:center'>已解鎖朋友："+state.unlocked+" / 6。進度只存喺呢部機。</p></div>"+buddyHTML();
 app.innerHTML=h;
 document.getElementById("homeBtn").onclick=home;
 document.getElementById("resetBtn").onclick=function(){
   if(confirm("清除所有進度重新嚟過？")){try{localStorage.removeItem("mathGame");}catch(e){}state=load();home();}};
}
home();
})();
