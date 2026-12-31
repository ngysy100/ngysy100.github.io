(function(){
"use strict";
var app=document.getElementById("app"),fx=document.getElementById("fx");
var FRIENDS=[["🦉","波波"],["🐰","綿綿"],["🐻","包包"],["🐱","咪咪"],["🐼","團團"],["🦊","橙橙"]];
var GAMES=[
 {id:"count",intro:"數一數呀，撳住啲圖逐個數，睇下有幾多個啦",name:"數一數",ic:"🍎"},
 {id:"more",intro:"邊邊多啲呀，撳多啲嗰邊啦",name:"邊邊多啲",ic:"⚖️"},
 {id:"match",intro:"配對數字呀，邊個數字同啲圖一樣多呢",name:"配對數字",ic:"🔢"},
 {id:"order",intro:"數字排隊呀，唔見咗邊個數字呢",name:"數字排隊",ic:"🚂"},
 {id:"add",intro:"加埋一齊呀，兩邊加埋有幾多個啦",name:"加埋一齊",ic:"➕"},
 {id:"shape",intro:"形狀顏色呀，數下有幾多個啦",name:"形狀顏色",ic:"🔴"},
 {id:"glance",intro:"一眼睇數量呀，唔使逐個數嘅，睇下有幾多啦",name:"一眼睇數量",ic:"🎲"},
 {id:"chinese",intro:"中文認字呀，睇圖同聽聲揀啱個字啦",name:"中文認字",ic:"字"},
 {id:"english",intro:"英文認字呀，睇圖同聽聲揀啱個詞啦",name:"英文認字",ic:"ABC"},
 {id:"place",intro:"地名認字呀，先睇片跟讀，再聽聲揀地名啦",name:"地名認字",ic:"🏠"},
 {id:"plane",intro:"飛機大冒險，儲夠五粒星就可以玩，收集星星啦",name:"飛機大冒險",ic:"✈️"},
 {id:"mole",intro:"打地鼠，儲夠十粒星就可以玩，輕輕敲地鼠啦",name:"打地鼠",ic:"🐹"}];
var CHINESE=[["🧑","人"],["☀️","日"],["🌙","月"],["💧","水"],["🐱","貓"],["🐶","狗"],["🐭","鼠"],["👩","媽"],["👨","爸"],["⛰️","山"],["🌸","花"],["🐠","魚"],["🐦","鳥"],["🐴","馬"],["🐮","牛"],["🐑","羊"],["🐔","雞"],["🦆","鴨"],["🚗","車"],["⛵","船"],["📖","書"],["✏️","筆"],["✋","手"],["🦶","腳"],["👀","眼"],["👂","耳"],["👄","口"],["🙂","頭"],["☁️","天"],["🌧️","雨"],["🔥","火"],["🌳","木"],["🪨","石"],["🌾","田"],["🍚","米"],["🍵","茶"],["🥛","奶"],["🥚","蛋"],["🍎","果"],["⭐","星"],["⚽","球"]];
var ENGLISH=[["🐱","cat"],["🐶","dog"],["🍎","apple"],["👩","mom"],["👨","dad"],["🐠","fish"],["🐦","bird"],["🥚","egg"],["🥛","milk"],["⚽","ball"],["🚗","car"],["🚌","bus"],["📖","book"],["✏️","pen"],["☀️","sun"],["🌙","moon"],["⭐","star"],["🌳","tree"],["🌸","flower"],["🍰","cake"],["🍌","banana"],["🍊","orange"],["🐷","pig"],["🐮","cow"],["🦆","duck"],["🐸","frog"],["🐻","bear"],["🐰","rabbit"],["✋","hand"],["👀","eye"],["👃","nose"],["🔴","red"],["🔵","blue"],["🟡","yellow"],["🟢","green"]];
var PLACES=["北角","鰂魚涌","合一堂","糖水道","和富道"];
var ITEMS=["🍎","🍌","🍓","🐶","🐱","🐰","⭐","🎈","🍬","🌸","🚗","⚽","🍇","🍊","🦋","🐠","🍦","🎁","🌻","🐥","🍩","🚀"];
var WELCOME=["妹妹你好呀，今日玩邊個遊戲呀？","嚟啦妹妹，揀個遊戲一齊玩啦","妹妹，準備好未呀，揀個嚟玩啦","你好呀，揀你鍾意嗰個啦"];
var PRAISE=["好叻呀，答啱啦！","叻女喎，又答啱啦","啱啦，數得好準喎","好犀利呀妹妹","答啱啦，好專心喎","叻叻，難唔到你㗎","好叻呀，拍下手啦"];
var CHEER=["唔緊要，慢慢嚟啦","加油呀，你得㗎","唔使急，睇清楚啲啦","差少少咋，再試下啦","慢慢數啦，我陪住你","唔緊要㗎，試多一次啦"];
var QPHRASE={count:["數下有幾多個呀，撳住佢哋數啦","嚟逐個數下，有幾多個呢","睇下有幾多個呀，慢慢數啦"],more:["邊邊多啲呀，撳嗰邊啦","邊一邊多啲呢","睇下邊邊多啲啦"],match:["邊個數字同啲圖一樣多呀","數下啲圖，揀啱嗰個數字啦","有幾多個圖呀，揀嗰個數字啦"],order:["唔見咗邊個數字呀","邊個數字唔見咗呢","排隊少咗邊個呀"],add:["加埋有幾多個呀","兩邊加埋總共有幾多呢","一齊數下，加埋有幾多啦"],glance:["一眼睇有幾多個呀","唔使逐個數，有幾多呢","睇下有幾多個啦"]};
function pick(a){return a[rnd(a.length)];}
var lastKeys={};
var state=load();
function blankGame(){return{right:0,total:0,times:[],level:1,bar:0,streakWrong:0,streakRight:0};}
function load(){var s=null;try{s=JSON.parse(localStorage.getItem("mathGame")||"null");}catch(e){}
 if(!s||!s.games)s={games:{},unlocked:1,totalTime:0,stars:0};
 for(var i=0;i<GAMES.length;i++){if(!s.games[GAMES[i].id])s.games[GAMES[i].id]=blankGame();
  if(typeof s.games[GAMES[i].id].streakRight!=="number")s.games[GAMES[i].id].streakRight=0;}
 if(typeof s.stars!=="number"){s.stars=0;for(var j=0;j<GAMES.length;j++)s.stars+=s.games[GAMES[j].id].right||0;}
 if(!s.unlocked)s.unlocked=1;if(!s.totalTime)s.totalTime=0;return s;}
function save(){try{localStorage.setItem("mathGame",JSON.stringify(state));}catch(e){}}
function rnd(n){return Math.floor(Math.random()*n);}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function maxNum(lv){return lv===1?5:(lv===2?10:20);}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
var cur=null,startAt=0,timerId=null,miniTimer=null,miniState=null,sessionStart=new Date().getTime(),fxCount=0;
function fmt(sec){var m=Math.floor(sec/60),s=sec%60;return m+"分"+(s<10?"0":"")+s+"秒";}
var soundOn=false,voiceHK=null;
var VOICES=[{name:"teacher1",pitch:0.98,rate:0.98},{name:"teacher2",pitch:1.03,rate:1.0},{name:"teacher3",pitch:0.94,rate:0.96},{name:"teacher4",pitch:1.0,rate:0.95}];
var curVoice=VOICES[1],lastVoiceIdx=-1;
function newVoice(){var i=rnd(VOICES.length);if(i===lastVoiceIdx)i=(i+1+rnd(VOICES.length-1))%VOICES.length;lastVoiceIdx=i;curVoice=VOICES[i];return curVoice;}
function pickVoice(){try{if(!window.speechSynthesis)return;var vs=speechSynthesis.getVoices()||[];var best=null,score=-1;
 for(var i=0;i<vs.length;i++){var v=vs[i],n=(v.name||"").toLowerCase(),l=(v.lang||"").toLowerCase(),sc=0;
  if(l==="zh-hk"||l==="yue-hk"||l.indexOf("zh-hk")===0)sc+=10;
  if(n.indexOf("sin-ji")>=0||n.indexOf("sinji")>=0)sc+=10;
  if(n.indexOf("cantonese")>=0||n.indexOf("粵語")>=0||n.indexOf("廣東")>=0)sc+=8;
  if(l.indexOf("yue")===0)sc+=8;
  if(sc>score){score=sc;best=v;}}
 if(score>=8)voiceHK=best;else voiceHK=null;}catch(e){}}
try{if(window.speechSynthesis){pickVoice();if(speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=pickVoice;}}catch(e){}
/* 跟讀出字：讀到邊，啲字出到邊，好似卡拉OK */
var karaokeSeq=0,karaokeTimer=null;
function karaokeHTML(t){var h="";for(var i=0;i<t.length;i++){var c=t.charAt(i);
  h+='<span class="kchar">'+(c===" "?"&nbsp;":esc(c))+"</span>";}return h;}
function karaokeReveal(el,n){if(!el)return;var spans=el.getElementsByClassName("kchar");
 for(var i=0;i<spans.length;i++){spans[i].className="kchar"+(i<n-1?" on":(i===n-1?" on now":""));}}
function karaokeShowAll(el){if(el)karaokeReveal(el,el.getElementsByClassName("kchar").length+1);}
function speak(t,force,el,lang){
 var seq=++karaokeSeq;
 if(karaokeTimer){clearInterval(karaokeTimer);karaokeTimer=null;}
 if(el)el.innerHTML=karaokeHTML(t);
 var canSpeak=false;try{canSpeak=!!window.speechSynthesis;}catch(e){}
 if(!voiceHK)pickVoice();
 if(lang!=="en"&&!voiceHK){karaokeShowAll(el);return;}
 if(!canSpeak||(!soundOn&&!force)){karaokeShowAll(el);return;}
 try{
  var u=new SpeechSynthesisUtterance(t);
  if(lang==="en"){u.lang="en-US";var vs=speechSynthesis.getVoices()||[];
   for(var vi=0;vi<vs.length;vi++)if((vs[vi].lang||"").toLowerCase().indexOf("en")===0){u.voice=vs[vi];break;}}
  else{u.lang="zh-HK";u.voice=voiceHK;}
  u.rate=curVoice.rate;u.pitch=curVoice.pitch;u.volume=0.95;
  var total=t.length,shown=0;
  /* 計時器估算逐字出（唔支援 onboundary 嘅瀏覽器靠佢）；
     有 onboundary 就跟 boundary 推進，邊個快跟邊個，盡量同步 */
  var perChar=270/curVoice.rate,started=new Date().getTime()+180;
  if(el){karaokeTimer=setInterval(function(){
    if(seq!==karaokeSeq){clearInterval(karaokeTimer);karaokeTimer=null;return;}
    var n=Math.floor((new Date().getTime()-started)/perChar)+1;
    if(n>shown){shown=Math.min(n,total);karaokeReveal(el,shown);}
    if(shown>=total){clearInterval(karaokeTimer);karaokeTimer=null;}
   },60);}
  u.onboundary=function(e){if(seq!==karaokeSeq||!el)return;
   var idx=(typeof e.charIndex==="number")?e.charIndex:0;
   var len=(typeof e.charLength==="number"&&e.charLength>0)?e.charLength:1;
   var n=Math.min(total,idx+len);
   if(n>shown){shown=n;karaokeReveal(el,shown);}};
  u.onend=function(){if(seq===karaokeSeq){karaokeShowAll(el);
   if(karaokeTimer){clearInterval(karaokeTimer);karaokeTimer=null;}}};
  u.onerror=u.onend;
  speechSynthesis.cancel();speechSynthesis.speak(u);
 }catch(e){karaokeShowAll(el);}}
function sayEl(){return document.getElementById("say");}
function qEl(){return document.getElementById("qtext");}
function gameIntro(id){for(var i=0;i<GAMES.length;i++)if(GAMES[i].id===id)return GAMES[i].intro;return "";}
function buddyHTML(say){var f=FRIENDS[Math.min(state.unlocked-1,5)];
 return '<div class="buddy" id="buddy"><span class="face">'+f[0]+'</span><span class="say" id="say">'+esc(say||(f[1]+"陪你玩！"))+'</span></div>';}
function setSay(t,cls){var b=document.getElementById("buddy");
 if(b&&cls){b.className="buddy "+cls;setTimeout(function(){b.className="buddy";},1100);}}
function home(){
 stopTimer();stopMini();cur=null;
 var h='<h1>🌈 妹妹數學遊戲</h1><button class="startbtn" id="startBtn">'+(soundOn?'🔊 有聲啦，揀遊戲玩啦！':'▶️ 🔊 撳我開始，有聲玩！')+'</button><div class="top"><span>⭐ '+state.stars+' 粒星，揀個遊戲玩啦</span><button class="btn" id="parentBtn">家長</button></div><div class="grid">';
 for(var i=0;i<GAMES.length;i++){if(GAMES[i].id==="plane"||GAMES[i].id==="mole")continue;h+='<button class="card" data-game="'+GAMES[i].id+'"><span class="ic">'+GAMES[i].ic+'</span>'+GAMES[i].name+'</button>';}
 h+='</div><div class="friends">我嘅朋友：';
 for(var j=0;j<FRIENDS.length;j++)h+='<span class="f'+(j<state.unlocked?"":" locked")+'" title="'+FRIENDS[j][1]+'">'+FRIENDS[j][0]+'</span>';
 h+='<br>通關可以解鎖新朋友！已收集 '+state.unlocked+' / 6</div>'+buddyHTML();
 app.innerHTML=h;
 var cards=app.getElementsByClassName("card");
 for(var k=0;k<cards.length;k++)(function(el){el.onclick=function(){startGame(el.getAttribute("data-game"));};})(cards[k]);
 document.getElementById("parentBtn").onclick=parentPage;
 document.getElementById("startBtn").onclick=function(){soundOn=true;var b=document.getElementById("startBtn");if(b)b.innerHTML="🔊 有聲啦，揀遊戲玩啦！";newVoice();speak(pick(WELCOME),true,sayEl());};
}
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
function stopMini(){if(miniTimer){clearInterval(miniTimer);miniTimer=null;}miniState=null;}
var firstQ=false;
function startGame(id){stopMini();cur=id;sessionStart=new Date().getTime();firstQ=true;
 if(id==="place"){placeVideo();return;}
 if(id==="plane"){planeGame();return;}
 if(id==="mole"){moleGame();return;}
 nextQ();}
function lockedPage(title,msg){app.innerHTML=header(msg)+'<div class="stage"><div class="bigicon">🔒</div><div class="q">'+esc(title)+'</div></div>'+buddyHTML();bindHeader(msg);speak(msg,false,qEl());}
function placeVideo(){var q="先睇片跟讀地名啦";
 var h=header(q)+'<div class="stage videostage"><video class="placevideo" controls playsinline preload="metadata" src="place-names.mp4"></video><div class="answers">';
 for(var i=0;i<PLACES.length;i++)h+='<button class="ans placebtn" data-p="'+PLACES[i]+'">'+PLACES[i]+'</button>';
 h+='</div><button class="startbtn" id="quizBtn">開始答問題 ▶</button></div>'+buddyHTML();
 app.innerHTML=h;bindHeader(q);
 var bs=app.getElementsByClassName("placebtn");
 for(var j=0;j<bs.length;j++)(function(el){el.onclick=function(){soundOn=true;speak(el.getAttribute("data-p"),true,qEl());};})(bs[j]);
 document.getElementById("quizBtn").onclick=function(){firstQ=false;nextQ();};
 speak(q,false,qEl());}
function wordOpts(list,idx,field){var out=[list[idx][field]],guard=0;
 while(out.length<3&&guard++<100){var v=list[rnd(list.length)][field];if(out.indexOf(v)<0)out.push(v);}
 return shuffle(out);}
function textAnswers(opts){var h='<div class="answers">';
 for(var i=0;i<opts.length;i++)h+='<button class="ans textans" data-v="'+esc(opts[i])+'">'+esc(opts[i])+'</button>';
 return h+"</div>";}
function bindTextAnswers(correct){var bs=app.getElementsByClassName("textans");
 for(var i=0;i<bs.length;i++)(function(el){el.onclick=function(){
  if(el.getAttribute("data-v")===correct)right();else wrong(el);};})(bs[i]);}
function finishMini(score,label){stopMini();var g=state.games[cur];
 g.right+=score;g.total+=Math.max(score,1);state.stars+=3;state.totalTime+=30;save();effect(true);
 var msg=label+"完成啦，你得到 "+score+" 分，獎你 3 粒星！";
 app.innerHTML=header(msg)+'<div class="stage"><div class="bigicon">🏆</div><button class="startbtn" id="againBtn">再玩一次</button><button class="btn" id="home2Btn">🏠 主頁</button></div>'+buddyHTML();
 bindHeader(msg);speak(msg,false,qEl());
 document.getElementById("againBtn").onclick=function(){startGame(cur);};
 document.getElementById("home2Btn").onclick=home;}
function planeGame(){var q="撳左右掣，幫飛機收集星星，避開雲啦";
 app.innerHTML=header(q)+'<div class="stage"><div class="sky" id="sky"><div class="plane" id="plane">✈️</div></div><div class="answers"><button class="ans" id="leftBtn">⬅️</button><span class="miniscore" id="miniScore">⭐ 0</span><button class="ans" id="rightBtn">➡️</button></div></div>'+buddyHTML();
 bindHeader(q);speak(q,false,qEl());
 miniState={x:45,score:0,left:30,items:[]};
 document.getElementById("leftBtn").onclick=function(){miniState.x=Math.max(0,miniState.x-12);};
 document.getElementById("rightBtn").onclick=function(){miniState.x=Math.min(88,miniState.x+12);};
 var sky=document.getElementById("sky"),tick=0;
 miniTimer=setInterval(function(){if(!miniState||!document.getElementById("sky")){stopMini();return;}
  tick++;var plane=document.getElementById("plane");plane.style.left=miniState.x+"%";
  if(tick%8===0){var el=document.createElement("span");var cloud=Math.random()<0.3;
   el.className="fallitem";el.innerHTML=cloud?"☁️":"⭐";el.style.left=rnd(90)+"%";el.style.top="-40px";
   sky.appendChild(el);miniState.items.push({el:el,y:-10,cloud:cloud,x:parseInt(el.style.left,10)});}
  for(var i=miniState.items.length-1;i>=0;i--){var it=miniState.items[i];it.y+=4;it.el.style.top=it.y+"%";
   if(it.y>82&&Math.abs(it.x-miniState.x)<13){if(it.cloud)miniState.score=Math.max(0,miniState.score-1);else miniState.score++;
    document.getElementById("miniScore").innerHTML="⭐ "+miniState.score;
    sky.removeChild(it.el);miniState.items.splice(i,1);}
   else if(it.y>105){sky.removeChild(it.el);miniState.items.splice(i,1);}}
  if(tick%10===0){miniState.left--;var t=document.getElementById("timer");if(t)t.innerHTML="⏱ "+miniState.left+"秒";}
  if(miniState.left<=0){var sc=miniState.score;finishMini(sc,"飛機大冒險");}
 },100);}
function moleGame(){var q="地鼠出嚟就輕輕敲佢啦";
 var h=header(q)+'<div class="stage"><div class="miniscore" id="miniScore">🐹 0</div><div class="moles">';
 for(var i=0;i<9;i++)h+='<button class="hole" data-i="'+i+'">🕳️</button>';
 h+='</div></div>'+buddyHTML();app.innerHTML=h;bindHeader(q);speak(q,false,qEl());
 miniState={score:0,left:30,active:-1};
 var holes=app.getElementsByClassName("hole");
 for(var j=0;j<holes.length;j++)(function(el){el.onclick=function(){
  if(miniState&&parseInt(el.getAttribute("data-i"),10)===miniState.active){
   miniState.score++;miniState.active=-1;el.innerHTML="⭐";
   document.getElementById("miniScore").innerHTML="🐹 "+miniState.score;}};})(holes[j]);
 var tick=0;miniTimer=setInterval(function(){if(!miniState){return;}tick++;
  if(tick%9===0){for(var k=0;k<holes.length;k++)holes[k].innerHTML="🕳️";
   miniState.active=rnd(9);holes[miniState.active].innerHTML="🐹";}
  if(tick%10===0){miniState.left--;var t=document.getElementById("timer");if(t)t.innerHTML="⏱ "+miniState.left+"秒";}
  if(miniState.left<=0){var sc=miniState.score;finishMini(sc,"打地鼠");}
 },100);}
function header(qtext){
 var g=state.games[cur];
 var h='<div class="top"><button class="btn" id="homeBtn">🏠 主頁</button><span>第 '+g.level+' 級</span><span id="timer">⏱ 0分00秒</span><button class="btn speakbig" id="speakBtn">🔊 再聽</button></div>';
 h+='<div class="barwrap"><div class="bar" style="width:'+(g.bar/6*100)+'%"></div><span>⭐ '+g.bar+' / 6</span></div>';
 h+='<div class="q" id="qtext">'+karaokeHTML(qtext)+'</div>';
 return h;
}
function bindHeader(qtext){
 document.getElementById("homeBtn").onclick=home;
 document.getElementById("speakBtn").onclick=function(){soundOn=true;speak(qtext,true,qEl());};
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
 var s=[ans],guard=0;
 while(s.length<3&&guard++<60){var v=ans+(rnd(5)-2);if(v<1||v>Math.max(max,ans+2))v=1+rnd(Math.max(max,ans+2));
  if(s.indexOf(v)<0)s.push(v);}
 return shuffle(s);
}
function itemsHTML(icon,n,clickable){
 var h='<div class="items">';
 for(var i=0;i<n;i++)h+=clickable?'<button class="item" data-i="'+i+'">'+icon+'</button>':'<span class="item">'+icon+'</span>';
 return h+"</div>";
}
function bindCount(icon){
 var counted={},count=0,btns=app.getElementsByClassName("item");
 for(var i=0;i<btns.length;i++)(function(el){el.onclick=function(){
  var idx=el.getAttribute("data-i");if(counted[idx])return;counted[idx]=1;count++;
  el.innerHTML=icon+'<span class="n">'+count+'</span>';speak(["","一","二","三","四","五","六","七","八","九","十","十一","十二","十三","十四","十五","十六","十七","十八","十九","二十"][count]||String(count));};})(btns[i]);
}
function nextQ(){
 newVoice();
 var g=state.games[cur],max=maxNum(g.level),icon=pick(ITEMS),q="",body="",correct=0,opts=null,key="",tries=0;
 do{tries++;icon=pick(ITEMS);
 if(cur==="count"){
   correct=1+rnd(max);q=pick(QPHRASE.count);
   body='<div class="stage">'+itemsHTML(icon,correct,true)+"</div>"+answersHTML(optsFor(correct,max));
 }else if(cur==="more"){
   var a=1+rnd(max),b=1+rnd(max);while(b===a)b=1+rnd(max);
   var icon2=ITEMS[rnd(ITEMS.length)];while(icon2===icon)icon2=ITEMS[rnd(ITEMS.length)];
   correct=a>b?0:1;q=pick(QPHRASE.more);
   body='<div class="stage"><div class="side"><button class="box" data-v="0">'+itemsHTML(icon,a)+'</button><button class="box" data-v="1">'+itemsHTML(icon2,b)+"</button></div></div>";
 }else if(cur==="match"){
   correct=1+rnd(max);q=pick(QPHRASE.match);
   body='<div class="stage">'+itemsHTML(icon,correct)+"</div>"+answersHTML(optsFor(correct,max));
 }else if(cur==="order"){
   var start=1+rnd(Math.max(1,max-3));correct=start+2;
   q=pick(QPHRASE.order);
   body='<div class="stage"><div class="items" style="font-size:40px;font-weight:bold">'+start+" → "+(start+1)+' → ❓ → '+(start+3)+"</div></div>"+answersHTML(optsFor(correct,max+2));
 }else if(cur==="add"){
   var x=1+rnd(Math.min(9,max)),y=1+rnd(Math.min(9,max));correct=x+y;
   var icon3=ITEMS[rnd(ITEMS.length)];
   q=pick(QPHRASE.add);
   body='<div class="stage"><div class="side"><div class="box">'+itemsHTML(icon,x)+'</div><div style="font-size:40px;align-self:center">➕</div><div class="box">'+itemsHTML(icon3,y)+"</div></div></div>"+answersHTML(optsFor(correct,correct+5));
 }else if(cur==="shape"){
   var shapes=[["🔴","紅色圓形"],["🔵","藍色圓形"],["🟢","綠色圓形"],["🟡","黃色圓形"],["🟩","綠色正方形"],["🟦","藍色正方形"],["🟧","橙色正方形"],["⭐","星星"],["❤️","心心"],["💙","藍色心心"],["🔺","紅色三角形"]];
   var target=shapes[rnd(shapes.length)];correct=1+rnd(Math.min(8,max));
   var all=[];for(var i=0;i<correct;i++)all.push(target[0]);
   var others=2+rnd(5);for(var j=0;j<others;j++){var s2=shapes[rnd(shapes.length)];if(s2[0]!==target[0])all.push(s2[0]);}
   shuffle(all);q="數下有幾多個"+target[1]+"呀";
   body='<div class="stage"><div class="items">';
   for(var k=0;k<all.length;k++)body+='<span class="item">'+all[k]+"</span>";
   body+="</div></div>"+answersHTML(optsFor(correct,10));
 }else if(cur==="chinese"||cur==="english"||cur==="place"){
   var list=cur==="chinese"?CHINESE:(cur==="english"?ENGLISH:null);
   if(cur==="place"){
     correct=PLACES[rnd(PLACES.length)];q="聽聲揀地名："+correct;
     var popts=[correct];while(popts.length<3){var pv=pick(PLACES);if(popts.indexOf(pv)<0)popts.push(pv);}
     body='<div class="stage"><div class="bigicon">🔊</div></div>'+textAnswers(shuffle(popts));
   }else{
     var idx=rnd(list.length),mode=rnd(3),item=list[idx];
     if(cur==="english"&&mode===2){
       var letters="abcdefghijklmnopqrstuvwxyz",li=rnd(26);
       correct=letters.charAt(li);q="邊個係細楷 "+letters.charAt(li).toUpperCase()+" 呀";
       var lopts=[correct];while(lopts.length<3){var lv=letters.charAt(rnd(26));if(lopts.indexOf(lv)<0)lopts.push(lv);}
       body='<div class="stage"><div class="bigword">'+letters.charAt(li).toUpperCase()+'</div></div>'+textAnswers(shuffle(lopts));
     }else if(mode===0){
       correct=item[1];q=cur==="chinese"?("邊個字係呢幅圖呀"):"邊個英文詞係呢幅圖呀";
       body='<div class="stage"><div class="bigicon">'+item[0]+'</div></div>'+textAnswers(wordOpts(list,idx,1));
     }else if(mode===1){
       correct=item[1];q=cur==="chinese"?("聽聲揀字："+item[1]):("聽聲揀英文詞："+item[1]);
       body='<div class="stage"><div class="bigicon">🔊</div></div>'+textAnswers(wordOpts(list,idx,1));
     }else{
       correct=item[0];q="邊幅圖係「"+item[1]+"」呀";
       body='<div class="stage"><div class="bigword">'+esc(item[1])+'</div></div>'+textAnswers(wordOpts(list,idx,0));
     }
   }
 }else{ /* glance */
   if(g.level===1&&Math.random()<0.6){
     correct=1+rnd(6);q=pick(QPHRASE.glance);
     var pos={1:[[61,61]],2:[[25,25],[97,97]],3:[[25,25],[61,61],[97,97]],4:[[25,25],[97,25],[25,97],[97,97]],5:[[25,25],[97,25],[61,61],[25,97],[97,97]],6:[[25,20],[97,20],[25,61],[97,61],[25,102],[97,102]]};
     body='<div class="stage"><div class="dice">';
     for(var d=0;d<pos[correct].length;d++)body+='<span class="dot" style="left:'+pos[correct][d][0]+'px;top:'+pos[correct][d][1]+'px;background:'+pick(["#e64980","#1971c2","#2f9e44","#f08c00","#7048e8"])+'"></span>';
     body+="</div></div>"+answersHTML(optsFor(correct,6));
   }else{
     correct=1+rnd(10);q=pick(QPHRASE.glance);
     body='<div class="stage"><div class="ten">';
     for(var c=0;c<10;c++)body+='<div class="cell">'+(c<correct?pick(["🔵","🔴","🟢","🟡","🟣"]):"")+"</div>";
     body+="</div></div>"+answersHTML(optsFor(correct,10));
   }
 }
 key=cur+"|"+q+"|"+correct+"|"+body;
 }while(lastKeys[cur]===key&&tries<8);
 lastKeys[cur]=key;
 app.innerHTML=header(q)+body+buddyHTML();
 bindHeader(q);
 if(cur==="count")bindCount(icon);
 if(cur==="more"){
   var boxes=app.getElementsByClassName("box");
   for(var b2=0;b2<boxes.length;b2++)(function(el){el.onclick=function(){
     if(parseInt(el.getAttribute("data-v"),10)===correct)right();else wrong(el);};})(boxes[b2]);
 }else if(cur==="chinese"||cur==="english"||cur==="place")bindTextAnswers(String(correct));
 else bindAnswers(correct);
 startAt=new Date().getTime();
 if(firstQ){firstQ=false;var full=gameIntro(cur)+"。"+q;
   /* 重綁再聽掣，讀返成段跟讀 */
   document.getElementById("speakBtn").onclick=function(){soundOn=true;speak(full,true,qEl());};
   speak(full,false,qEl());}else if(cur==="english"&&q.indexOf("聽聲")===0)speak(String(correct),false,qEl(),"en");
 else speak(q,false,qEl());
}
var answered=false;
function right(){
 if(answered)return;answered=true;
 var g=state.games[cur],secs=(new Date().getTime()-startAt)/1000;
 g.right++;g.total++;g.times.push(Math.round(secs*10)/10);g.streakWrong=0;g.streakRight=(g.streakRight||0)+1;state.stars++;
 var gain=(secs<=8)?2:1;g.bar=Math.min(6,g.bar+gain);
 state.totalTime+=Math.round(secs);
 var praiseText=pick(PRAISE);
 setSay(praiseText,"jump");speak(praiseText,false,sayEl());
 effect(false);
 var full=g.bar>=6;
 if(full){g.bar=0;if(g.level<3)g.level++;
   var newFriend=false;
   if(state.unlocked<6){state.unlocked++;newFriend=true;}
   setTimeout(function(){bigReward(newFriend);},900);
 }
 save();
 setTimeout(function(){answered=false;if(full)rewardChoice();else nextQ();},full?2600:1400);
}
function wrong(el){
 var g=state.games[cur];g.total++;g.streakWrong++;g.streakRight=0;
 if(g.streakWrong>=3){g.streakWrong=0;if(g.level>1)g.level--;}
 save();var cheerText=pick(CHEER);
 setSay(cheerText,"shake");speak(cheerText,false,sayEl());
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
function rewardChoice(){
 var msg="答題儲滿啦，揀個獎勵遊戲玩啦";
 app.innerHTML=header(msg)+'<div class="stage"><div class="bigicon">🎁</div><div class="answers"><button class="ans" id="rewardPlane">✈️ 飛機大冒險</button><button class="ans" id="rewardMole">🐹 打地鼠</button></div><button class="btn" id="rewardSkip">繼續答題</button></div>'+buddyHTML();
 bindHeader(msg);speak(msg,false,qEl());
 document.getElementById("rewardPlane").onclick=function(){startGame("plane");};
 document.getElementById("rewardMole").onclick=function(){startGame("mole");};
 document.getElementById("rewardSkip").onclick=function(){nextQ();};
}
function bigReward(newFriend){
 var f=FRIENDS[Math.min(state.unlocked-1,5)];
 var rewardText=newFriend?("滿分啦，升級啦！新朋友"+f[1]+"嚟陪你玩啦"):pick(["滿分啦，升級啦，好叻呀","嘩滿分喎，你好犀利呀","升級啦妹妹，好叻呀"]);
 fx.innerHTML='<div class="bigfx">🌈🏆⭐</div><div id="rewardText" style="position:absolute;left:4%;right:4%;top:42%;text-align:center;font-size:34px;font-weight:bold;color:#d6336c"></div>';
 speak(rewardText,false,document.getElementById("rewardText"));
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
