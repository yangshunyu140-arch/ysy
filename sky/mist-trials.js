"use strict";
// Wind chimes use stereo placement, the drum judges relative intervals and the zither uses pitch memory.
window.mistTrial=function({i,A,S,open,btn,close,clear,after,finish}){
 const $=s=>document.querySelector(s);
 const level=Math.min(S.stamps[i],2),drum=i===1,chime=i===0;
 const notes=[
  [[0,2,1,0],[1,2,0,2,1],[0,1,2,0,2,1,0]],
  [[0,1,0,1,0],[0,1,1,0,1,0],[0,0,1,0,1,1,0]],
  [[0,2,4,3,1],[1,0,2,4,3,1],[0,4,2,1,3,4,2,0]]
 ][i][level];
 const offsets=drum?[[0,1,2,4,5],[0,1,2,4,5,7],[0,1,3,4,6,7,8]][level]:notes.map((_,i)=>i);
 const len=notes.length,labels=chime?["左铃","中铃","右铃"]:drum?["鼓心","鼓沿"]:["宫","商","角","徵","羽"];
 const name=["听风渡 · 辨方位","悬鼓台 · 合鼓点","照月寺 · 续琴歌"][i];
 const help=chime?"听铃声来自左边、中央还是右边，再依次敲响。使用外放时可打开方位提示。":
  drum?"听鼓心和鼓沿的问答。第一击起算，实心格敲击，空心格停一拍。":
   "跟着五弦古琴的音高回奏。左低右高，弹错时可以从这一音继续。";
 const beat=chime?.71-level*.094:drum?.67-level*.072:.555-level*.069;
 let at=0,start=0,errors=0,busy=false,hints=!A.ok,finished=false,stumbles=0;
 open("melody","雾 海 听 灯　·　"+["引路","夜游","无双"][level],name,
   `<p>${help}</p><div class="slots mist-slots"></div><div class="pads mist-pads">${labels.map((l,j)=>`<button type="button" class="pad" style="--n:${j}" data-n="${j}"><i>${chime?"♢":drum?"◉":"♬"}</i>${l}<small>${j+1}</small></button>`).join("")}</div>
   <p id="review" role="status"></p><div class="options">${btn("again","▷　重听")}${btn("assist","演奏提示")}</div>`);
 const pads=Array.from(document.querySelectorAll(".mist-pads .pad"));
 function playNote(key,d=0){
   if(chime)A.tone([1,1,1][key],d,(key-1)*.98,.98,1);
   else A.strike(key,d,drum);
 }
 const message=t=>$("#review").textContent=t;
 function light(j){
   const el=pads[j];el.classList.remove("glow");void el.offsetWidth;el.classList.add("glow");
 }
 function render(){
  const slots=Array.from({length:offsets.at(-1)+1},(_,n)=>{
    const j=offsets.indexOf(n);
    if(j<0)return '<b class="empty" aria-label="休止">休</b>';
    const text=hints||j<at||drum?(chime?["左","中","右"][notes[j]]:drum?["心","沿"][notes[j]]:notes[j]+1):"·";
    return `<b data-place="${j}" class="${j<at?"done":j===at?"now":""}">${text}</b>`;
  });
  $(".mist-slots").innerHTML=slots.join("");
  $("#assist").textContent=hints?"关闭提示":drum?"放宽节拍":chime?"方位提示":"显示音序";
 }
 function demo(){
   if(finished)return;
   clear();A.cancel();at=0;errors=0;busy=true;render();message(drum?"听清鼓点和停顿":"听示范…");
   notes.forEach((x,j)=>{
    const delay=offsets[j]*beat+.18;playNote(x,delay);
    after(delay*1000,()=>{
     if(hints||drum)light(x);
     const el=$('[data-place="'+j+'"]');el.classList.add("sounding");
     after(beat*630,()=>el.classList.remove("sounding"));
    });
   });
   after((offsets.at(-1)+1)*beat*1000+187,()=>{busy=false;message(drum?"从第一击起算　·　"+Math.round(60/beat)+" BPM":"轮到你了　·　依次轻触或按数字键")});
 }
 function tap(j){
   if(busy||finished)return;
   const now=performance.now()/1000;
   playNote(j);light(j);
   if(j!==notes[at]){
    message(chime?"方位有些偏，重试这一步":drum?"这一下要敲"+labels[notes[at]]:j>notes[at]?"这个音偏高了，再试一次":"这个音偏低了，再试一次");
    if(drum)errors=2;
    else if(++stumbles>=2){hints=true;render()}
    return;
   }
   if(!at)start=now;
   const error=Math.abs(now-start-offsets[at]*beat);
   if(drum&&!hints&&error>beat*(.46-level*.07))errors++;
   at++;render();
   message(drum?error>.21&&!hints?"留意拍点，跟上下一击":"合拍　·　"+at+" / "+len:"共鸣　·　"+at+" / "+len);
   if(at!==len)return;
   if(drum&&!hints&&errors>1){
    stumbles++;message("鼓点有些偏。可放宽节拍再试。");at=0;errors=0;render();
    if(stumbles>=2){hints=true;render();message("已放宽节拍，按顺序演奏即可。")}
    return;
   }
   finished=true;busy=true;message("✦　灯火已亮");
   after(520,()=>{close();finish(i,level)});
 }
 pads.forEach((b,j)=>{b.onclick=()=>tap(j)});
 $("#again").onclick=demo;
 $("#assist").onclick=()=>{
  if(finished)return;
  hints=!hints;render();if(drum)message(hints?"练习辅助开启　·　只看鼓面顺序":"已恢复节拍判定");
 };
 demo();
};
