"use strict";
(()=>{
 const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
 const {lands,markers,shards,surface}=SkyWorld,coarse=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0;
 const low=coarse||innerWidth<850||navigator.hardwareConcurrency<=4;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),phrase=[0,2,1],finale=[0,2,1,3,2];
 const key="soundframe.sky.ch1.1",audioKey=key+".audio";
 function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
 const settings={volume:.91,music:true,mute:false,quality:1,...read(audioKey)};
 const fresh=()=>({x:1.13,z:28,yaw:0,moon:0,stamps:[0,0,0],dayPos:null,nightPos:null,wind:false,flower:false,hunt:false,water:false,open:false,end:false,got:[],visited:[0],target:Math.floor(Math.random()*3)});
 let S={...fresh(),...read(key)},p,W,H,A,floor,active=false,started=false,dialog="",modalTimer,playback=[],shot=null;
 if(!surface(S.x,S.z)||!Array.isArray(S.got)||!Array.isArray(S.visited)||!(S.target>=0&&S.target<3))S=fresh();
 if(!Array.isArray(S.stamps)||S.stamps.length!==3||!Number.isInteger(S.moon)||S.moon>3||S.moon<0){S.moon=0;S.stamps=[0,0,0]}
 const night=()=>floor?.id>=5;
 const scoreText=dark=>S.got.filter(i=>(i>=9)===dark).length+" / "+(dark?6:9);
 const spawns=[[1.13,25],[0,-4],[-26,-4],[26,-3],[0,-22.6],[513.59,29.85],[513.3,-6],[513.3,-41]];
 let startOther=false;
 let yaw=S.yaw,pitch=.093,speed=0,vy=0,height=0,walked=0,step=0,age=0,clock=0,last=0,lastSave=0,guide=-1,nearest=-1;
 let fx,noticeTill=-1,tipTill=-1,lastObjective="",keys={},stick=[0,0],look,thumb,stored=true;
 document.body.classList.toggle("touch",coarse);
 if(window.SKY_ASSETS)document.body.classList.add("native");
 $("#cover").style.setProperty("--art","url('"+SkyWorld.url("arrival.webp")+"')");
 function title(){
   const dark=surface(S.x,S.z).id>=5;
   $("#mist").textContent=dark?"☀　天空城堡":"☾　雾海听灯";
   $("#play").textContent=S.started?(dark?"继续夜游　✦":"继续旅程　✦"):"踏上旅程　✦";
   $("#status").textContent=S.started?lands[surface(S.x,S.z).id].name+"　·　音羽 "+scoreText(dark)+"　·　已自动保存":"戴上耳机，循声寻找天空城堡";
 }
 title();
 function save(){
  if(!p)return;
  S.x=p.x;S.z=p.z;S.yaw=yaw;S[night()?"nightPos":"dayPos"]=[p.x,p.z,yaw];S.started=true;lastSave=age;
  try{localStorage.setItem(key,JSON.stringify(S))}catch{if(stored){stored=false;tip("当前浏览器无法保存，离开后会丢失进度",7)}}
 }
 function soundSettings(){
  $("#sound").classList.toggle("muted",settings.mute||!settings.volume);
  $("#sound").setAttribute("aria-pressed",String(!settings.mute&&!!settings.volume));
  A?.apply();try{localStorage.setItem(audioKey,JSON.stringify(settings))}catch{}
 }
 soundSettings();
 function setPos(x,z,a,silent=false){
  yaw=a;pitch=.093;floor=surface(x,z);p.set(x,floor.y+.13,z);H.root.rotation.y=a;
  if(night())pitch=-.015;
  if(!S.visited.includes(floor.id))S.visited.push(floor.id);
  if(!silent)A?.region(night());
  cameraLength=5.25;
  height=vy=speed=walked=0;guide=-1;nearest=-1;lastObjective="";
 }
 function notice(msg,sec=3){$("#message").textContent=msg;noticeTill=age+sec}
 function tip(msg,sec=4){$("#tip").textContent=msg;tipTill=age+sec}
 function pulse(){fx.pulse=clock;fx.center.copy(p)}
 function distance([x,z]){return Math.hypot(x-p.x,z-p.z)}
 function goal(){
  if(night())return S.moon<3?8+S.moon:-1;
  if(!S.wind)return 0;
  if(!S.flower&&!S.water)return floor.id===3||p.x>4?2:1;
  if(!S.flower)return 1;
  if(!S.water)return 2;
  if(!S.open)return 3;
  if(!S.end)return 4;
  return -1;
 }
 const islandFor=[0,2,3,4,4,3,3,3,5,6,7];
 function pending(){
  if(night())return ["寻声 · 听风渡","和鸣 · 悬鼓台","回奏 · 照月寺","灯火归来　"+S.stamps.reduce((a,b)=>a+b,0)+" / 9"][S.moon];
  if(!S.wind)return "敲响风起钟";
  if(!S.flower&&!S.water)return S.hunt&&floor.id===3?"辨认水晶　0 / 2":"寻找花音与潮音　0 / 2";
  if(!S.flower)return "回奏花之琴　1 / 2";
  if(!S.water)return (S.hunt?"辨认水晶":"聆听潮音")+"　1 / 2";
  if(!S.open)return "合奏 · 开启天穹门";
  return S.end?(S.got.filter(i=>i<9).length===9?"云上收藏家":"寻访散落的音羽"):"唤醒星穹大钟";
 }
 function task(){
  let g=goal(),id=floor.id,aim=guide>=0?guide:islandFor[g],pt=g<0?null:markers[g],hint;
  if(night())hint=["听左右风铃，依次回奏","分清鼓心与鼓沿，注意停顿","跟随琴声，点亮最后一盏灯","重访三处乐器，挑战更难的夜曲"][S.moon];
  if(S.hunt&&!S.water&&id===3&&guide===-1){
    pt=[26,-10,"三枚水晶"];aim=3;hint="听音高选水晶，Q 重听目标音";
  }else if(g<0&&guide<0){
    pt=shards.filter((_,j)=>(j>=9)===night()&&!S.got.includes(j)).sort((a,b)=>distance(a)-distance(b))[0];
    if(pt){aim=surface(...pt).id;pt=[...pt,"音羽"]}else hint=night()?"重访乐器，收集九枚灯印":"通过地图前往雾海听灯";
  }
  if(guide>=0){
    const l=lands[guide];pt=[l.x,l.z,l.name];hint="正在前往"+l.name;
    if(id===guide&&(distance(pt)<5.5||id===4&&p.z<=-21.6)){guide=-1;return task()}
  }
  // Send the player over the correct bridge instead of pointing across a gap.
  if(pt&&aim!==id){
    const next=night()?id+Math.sign(aim-id):id===1?aim:1,a=lands[id],b=lands[next],d=Math.hypot(a.x-b.x,a.z-b.z);
    const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d,along=(p.x-a.x)*dx+(p.z-a.z)*dz;
    const lateral=Math.abs((p.x-a.x)*dz-(p.z-a.z)*dx);
    const dist=along>a.r-3&&lateral<1.92?d-b.r+2:a.r-1.9;
    pt=[a.x+dx*dist,a.z+dz*dist,b.name];
    hint=hint||"穿过云桥，前往"+b.name;
  }
  if(id===4&&pt&&p.z> -26.1&&pt[1]<-26.5)pt=[0,-26.5,"天穹门"];
  if(id===4&&pt&&p.z< -27.5&&pt[1]>-26.5)pt=[0,-26.5,"天穹门"];
  return {pt,hint:hint||(g===0?"走向金钟，靠近后共鸣":g===1?"听琴声，弹回三个音":g===2?"向金色水晶共鸣":g===3?"让花音与潮音交汇":g===4?"走进城堡，重奏星之歌":"靠近光点，收集音羽")};
 }
 function updateHUD(){
  const {pt,hint}=task();
  nearest=-1;let min=3.56;
  markers.forEach((m,i)=>{const d=distance(m);if(d<min){nearest=i;min=d}});
  const current=[floor.id,pending(),hint,S.got.length,nearest].join("|");
  if(current!==lastObjective){
   lastObjective=current;
   $("#zone").textContent="✧　"+lands[floor.id].name+"　›";
   $("#objective").textContent=pending();$("#hint").textContent=hint;
   $("#feathers").textContent="✦　音羽 "+scoreText(night());
   $("#use").classList.toggle("ready",nearest>=0);$("#use span").textContent=nearest>=5&&nearest<=7?"选定":nearest===3?"开门":"共鸣";
   $("#floater").textContent=nearest>=0?(coarse?"点击":"E　")+markers[nearest][2]:"";
  }
  const el=$("#direction");
  el.hidden=!pt||distance(pt)<3.2||nearest>=0&&pt===markers[nearest];
  if(!el.hidden){
    const [x,z,label]=pt;
    const pos=new THREE.Vector3(x,(surface(x,z)?.y||0)+3.62,z).project(W.camera);
    const rel=A.relative(x,z,p,yaw),behind=(p.x-x)*Math.sin(yaw)+(p.z-z)*Math.cos(yaw)<0;
    const sign=rel.pan<0?-1:1,edge=behind||Math.abs(pos.x)>.8;
    const px=edge?(sign<0?60:innerWidth-60):clamp((pos.x+1)*innerWidth*.5,60,innerWidth-60);
    el.style.left=px+"px";el.style.top=(edge?innerHeight*.43:clamp((1-pos.y)*innerHeight*.5-36,innerHeight<510?85:117,innerHeight*.55))+"px";
    el.textContent=(edge&&sign<0?"‹ ":"")+label+"  "+Math.ceil(distance(pt))+"m"+(edge&&sign>0?" ›":"");
  }
  $("#message").classList.toggle("visible",age<noticeTill);
  $("#tip").classList.toggle("visible",age<tipTill&&nearest<0);
 }


 const blocked=(x,z)=>x<260&&z< -25.59&&z> -28.41&&(!S.open||Math.abs(x)>1.5);
 function move(x,z){
   for(const [ox,oz,r] of W.obstacles){
    const dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz);
    if(d<r+.34&&d>0){x=ox+dx*(r+.34)/d;z=oz+dz*(r+.34)/d}
   }
   const q=surface(x,z);
   if(q&&!blocked(x,z)){
     if(q.id!==floor.id&&!S.visited.includes(q.id)){
       S.visited.push(q.id);notice("✦　"+lands[q.id].name+"　·　传送点已解锁");
       A.play("crystal",.44);
     }
     floor=q;p.x=x;p.z=z;
   }
 }
 let cameraLength=5.25;
 function view(dt){
   const dx=Math.sin(yaw),dz=Math.cos(yaw);
   let dist=innerWidth<innerHeight?5.76:5.25;
   for(const [x,z,r] of W.obstacles){
     const f=(x-p.x)*dx+(z-p.z)*dz,l=Math.abs((x-p.x)*dz-(z-p.z)*dx);
     if(f>0&&l<r+.28)dist=Math.min(dist,Math.max(1.34,f-r-.34));
   }
   if(Math.abs(dz)>.025)for(const wall of [-25.64,-28.4]){
     const f=(wall-p.z)/dz;
     if(f>.1&&f<dist&&Math.abs(p.x+f*dx)<9&&(!S.open||Math.abs(p.x+f*dx)>1.47))dist=Math.max(1.34,f-.27);
   }
   cameraLength+= (dist-cameraLength)*(dist<cameraLength?1:Math.min(1,dt*6));
   const k=cameraLength,focus=p.y+1.42-height*.38;
   W.camera.position.set(p.x+dx*k,Math.max(floor.y+.69,focus+k*pitch+(k<3?(3-k)*.43:0)),p.z+dz*k);
   W.camera.lookAt(p.x,focus,p.z);W.camera.updateMatrixWorld();
 }
 function tick(dt){
   const a=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick[0];
   const b=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stick[1];
   const n=Math.hypot(a,b),vx=a*Math.cos(yaw)-b*Math.sin(yaw),vz=-a*Math.sin(yaw)-b*Math.cos(yaw);
   if(n>.08){
    const walk=keys.ShiftLeft||keys.ShiftRight||Math.hypot(...stick)>.84?7.7:4.63;
    const s=walk*dt*Math.min(1,n)/n,ox=p.x,oz=p.z;
    move(p.x+vx*s,p.z);move(p.x,p.z+vz*s);
    const d=Math.hypot(p.x-ox,p.z-oz);
    speed=d/Math.max(.001,dt);
    const diff=Math.atan2(-vx,-vz)-H.root.rotation.y;
    H.root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*14);
    if(height===0)walked+=d;
    if(walked>1.64){A.play("floor-"+(floor.stone?"stone":"grass")+"-"+(step++%2),.6);walked=0}
   }else speed=0;
   const air=height>0;
   vy-=16.6*dt;height=Math.max(0,height+vy*dt);
   if(!height){vy=0;if(air)A.play(floor.stone?"floor-stone-1":"floor-grass-0",.83)}
   p.y=floor.y+.13+height;
   shards.forEach((s,i)=>{
     if(!S.got.includes(i)&&distance(s)<1.68){
      S.got.push(i);A.tone(i%4,.01,.22,.7);A.play("crystal",.24);pulse();save();
      if(S.got.filter(i=>(i>=9)===night()).length===(night()?6:9)){A.chime(true);notice(night()?"六枚夜羽齐鸣　✦　获得「掌灯人」":"九枚音羽齐鸣　✦　获得「逐风者」",5)}
      else if(i>1)notice("拾得音羽　✦　"+scoreText(night()),1.35);
     }
   });
   if(age-lastSave>2.5)save();
   view(dt);H.animate(clock,dt,speed,height>0,floor.y);updateHUD();A.update(age,p,yaw,!night()&&S.hunt&&!S.water);
 }
 function showBell(k,done){
  const [x,z]=markers[k];
  const y=surface(x,z).y;
  fx.struck=clock;fx.bell=k;fx.center.set(x,y,z);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){done();return}
  clearMove();dialog="shot";shot={k,x,z,y,done,start:performance.now(),duration:k===4?3290:1920};
  $("#playfield").classList.add("cutscene");$("#skipScene").hidden=false;
 }
 function finishShot(){
   if(!shot)return;
   const next=shot.done;shot=null;dialog="";$("#skipScene").hidden=true;$("#playfield").classList.remove("cutscene");
   view(.016);next();
 }
 $("#skipScene").onclick=finishShot;
 function shotView(ms,dt){
   const {x,y,z,k,start,duration}=shot,a=clamp((ms-start)/duration,0,1),b=a*a*(3-2*a);
   clock+=dt;
   const big=k===4||k===10,r=big?8.2+8*b:6.2+.6*b,angle=(big?-1:1)*(.85-.72*b);
   W.camera.position.set(x+Math.sin(angle)*r,y+2.3+b*(big?7:1.36),z+Math.cos(angle)*r);
   W.camera.lookAt(x,y+(big?2.5+6.6*b:2),z);W.camera.updateMatrixWorld();
   H.animate(clock,dt,0,false,floor.y);
   if(a===1)finishShot();
 }
 let frameId;
 function draw(ms){
   if(!active)return;
   const dt=clamp((ms-last)/1000,.001,.067);last=ms;
   if(!document.hidden){
     if(!dialog){age+=dt;clock+=dt;tick(dt)}
     if(shot)shotView(ms,dt);
     if(!dialog||dialog==="reward"||shot){
       fx.open=S.open;fx.end=S.end;fx.moon=S.moon;fx.got=S.got;
       W.update(clock,fx,dt);
     }
   }
   frameId=requestAnimationFrame(draw);
 }
 function jump(){if(!height&&!vy){vy=6.2;A.play("breeze",.16)}}
 function listen(){
   pulse();A.cancel();
   if(S.hunt&&!S.water&&floor.id===3){
    A.tone([0,1,3][S.target]);notice("听潮台　·　找到同音的水晶",2);return;
   }
   const {pt}=task();
   if(!pt){A.chime();return}
   const r=A.relative(pt[0],pt[1],p,yaw);
   A.tone(0,0,r.pan);A.tone(goal()===2?1:2,.32,r.pan);
   tip(pt[2]+"　·　"+(Math.abs(r.pan)<.16?"沿指引前进":r.pan>0?"在右侧":"在左侧")+"　"+Math.ceil(r.d)+" 米");
 }
 function clearMove(){keys={};stick=[0,0];look=thumb=null;$("#knob").style.transform=""}
 function clearTimers(){clearTimeout(modalTimer);playback.forEach(clearTimeout);playback=[]}
 function close(){
   if(dialog==="melody")A?.cancel();
   clearTimers();dialog="";$("#modal").hidden=true;$("#panel").innerHTML="";clearMove();A?.duck(false);last=performance.now();
 }
 const btn=(id,label,cl="ghost")=>`<button id="${id}" class="${cl}">${label}</button>`;
 function open(type,tag,name,content){
   clearMove();clearTimers();dialog=type;A?.duck(true);
   $("#panel").innerHTML=`<button id="closeDialog" aria-label="关闭">×</button><p class="overline">${tag}</p><h2 id="modalTitle">${name}</h2>${content}`;
   $("#panel").className=type;$("#panel").scrollTop=0;$("#modal").hidden=false;$("#closeDialog").onclick=close;
 }
 function reward(name,story,label="继续旅程"){
   open("reward","✧　云 上 手 记　✧",name,`<p>${story}</p>${btn("onward",label+"　›","gilt")}`);
   $("#onward").onclick=close;
 }
 function finish(final){
   close();pulse();A.chime(final);
   if(final){
    S.end=true;save();notice("星穹大钟　·　苏醒",3);
    showBell(4,()=>reward("城堡再次升起","风穿过钟楼，金色的回声一圈圈照亮云海。小向导贴近你的耳朵。<br>「听……云海下面，有人用同一段旋律在回答。」<br><small>序章完成　·　音羽 "+scoreText(false)+"　·　从地图进入「雾海听灯」</small>","留在云上"));
   }else{
    S.flower=true;save();
    reward("收下了花音","花枝抖落一串和声。"+(S.water?"潮音在你的行囊里轻轻回应。去北方的天穹门，试着让它们一同响起。":"隔着引星庭，东边的水廊传来了相似的音色。去听潮台记住它。"));
   }
 }


 function puzzle(final,free=false){
  const notes=final?finale:phrase;
  const labels=["低风","花雨","潮声","星光"];
  let step=0,hints=!A.ok,busy=false,won=false;
  open("melody",free?"自 由 演 奏":final?"星 之 歌　·　终 奏":"第 一 道 和 声　·　记 忆",""+(final?"星穹大钟":"落樱花庭"),
   `<p>${free?"让钟声回荡在城堡上空。":"记住旋律，按顺序点亮下方琴弦。左低右高。"}</p>
    <div class="slots"></div><div class="pads">${labels.map((l,i)=>`<button class="pad" data-n="${i}" style="--n:${i}"><i>✧</i>${l}<small>${i+1}</small></button>`).join("")}</div>
    <p id="review" role="status"></p><div class="options">${btn("again","▷　重听旋律")}${btn("assist","显示音序")}</div>`);
  function render(){
   $(".slots").innerHTML=free?"":notes.map((n,i)=>`<b class="${i<step?"done":i===step?"now":""}">${i<step||hints?n+1:"·"}</b>`).join("");
   $("#assist").textContent=hints?"隐藏音序":"显示音序";
  }
  function light(i){
   const node=$(".pad[data-n='"+i+"']");node.classList.remove("glow");void node.offsetWidth;node.classList.add("glow");
  }
  function play(){
   if(won)return;
   A.cancel();clearTimers();busy=true;step=0;render();
   $("#review").textContent="正在聆听…";A.phrase(notes,.55);
   notes.forEach((n,i)=>playback.push(setTimeout(()=>{if(hints||free)light(n)},60+i*550)));
   modalTimer=setTimeout(()=>{busy=false;$("#review").textContent=free?"自由弹奏":"轮到你了　·　点击琴弦或按 1 至 4"},notes.length*550+50);
  }
  $$(".pad").forEach((node,i)=>node.onclick=()=>{
    if(busy||won)return;
    A.tone(i);light(i);if(free)return;
    if(notes[step]===i){
     step++;render();
     if(step===notes.length){
      won=true;$("#review").textContent="✦　共鸣成功";
      modalTimer=setTimeout(()=>finish(final),530);
     }else $("#review").textContent="正确　·　"+step+" / "+notes.length;
    }else $("#review").textContent="这颗音有些"+(i>notes[step]?"高":"低")+"，再试这一步";
  });
  $("#assist").onclick=()=>{hints=!hints;render();if(hints&&busy)play()};
  $("#again").onclick=play;render();if(!free)play();
 }
 function fountain(){
   S.hunt=true;save();const tone=()=>{A.cancel();A.tone([0,1,3][S.target],.08)};
   open("tide","潮 音　·　辨 别 音 高","记住水的声音",
    `<p>北面的三枚水晶会轮流歌唱。走近它们，找到与听潮台音高相同的一枚。<br>途中按「聆听」可随时重听。</p>
     <p id="visual"></p><div class="options">${btn("again","▷　目标音")}${btn("assist","视觉提示")}${btn("seek","去寻找","gilt")}</div>`);
   $("#again").onclick=tone;$("#seek").onclick=()=>{close();yaw=0;pitch=.21;guide=-1;tip("三枚水晶在北侧，靠近后按「选定」",6)};
   $("#assist").onclick=()=>$("#visual").textContent="目标音　·　"+["低音","中音","高音"][S.target]+"　　西低　北中　东高";
   tone();
 }
 function crystal(k){
  const heard=[0,1,3][k],wanted=[0,1,3][S.target];
  A.cancel();A.tone(heard);pulse();
  if(S.water){notice("✧　"+markers[k+5][2]);return}
  if(!S.hunt){notice("先去南边的金色听潮台，听听要找的音。");return}
  if(k!==S.target){
   A.tone(wanted,.83);
   notice("这枚水晶偏"+(heard>wanted?"高":"低")+"，再听一次目标音。",3);return;
  }
  S.water=true;save();A.chime();
  reward("找到了潮音","一滴水浮到了你的掌心。"+(S.flower?"潮音与花音汇成和弦。去引星庭北面的天穹门，唤醒沉睡的城堡。":"远方有琴弦在应和。穿过引星庭，去西边的落樱花庭。"));
 }
 function cross(){
   const next=!night(),v=next?S.nightPos:S.dayPos;
   save();clearMove();A.cancel();close();
   const resume=Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&surface(v[0],v[1])&&((v[0]>260)===next);
   const a=resume?v:next?[...spawns[5],0]:[1.13,28,0];
   setPos(...a);pulse();A.play("warp",.42);save();
   if(next&&!resume){
    notice("「钟声越过雾海，山寺的三盏引路灯却熄灭了。」",5.25);
    tip(coarse?"左手推摇杆前行，向三方风铃共鸣":"向前走，靠近风铃后按 E 共鸣",7);
   }else if(!next&&!resume)welcome();
   else notice("✦　"+lands[floor.id].name);
 }
 function finishMist(i,level){
   const first=S.moon===i;
   S.stamps[i]=Math.min(3,level+1);S.moon=Math.max(S.moon,i+1);save();
   pulse();A.chime(i===2);if(i===1)A.play("gong",.51);
   const count=S.stamps.reduce((a,b)=>a+b,0);
   if(!first){reward(count===9?"九灯长明":"再燃一盏灯","已获得灯印 "+count+" / 9。"+(count===9?"你听见山谷里所有的回声汇成一声清亮的钟鸣。":"再去其他乐器旁试试更难的乐段吧。"));return}
   const stories=[
    ["山风回来了","三枚风铃同时摇动。雾里传来一声鼓响，有人在等你回应。沿着北面的云桥，穿过石门去悬鼓台。"],
    ["雾中来信","鼓声荡开山雾。桥那端，一只纸鹤落在琴上。它衔着一根金线，与你斗篷上的针脚一模一样。沿云桥前往照月寺。"],
    ["月照归途","三盏灯亮了。一个熟悉的声音从琴腹里传来。<br>「我把回家的路藏在海潮里了。」<br>你收起纸鹤。远处的海面，正亮起第四盏灯。<br><small>雾海听灯完成　·　重访三件乐器可挑战夜游和无双难度</small>"]
   ];
   const tell=()=>reward(...stories[i],i===2?"留在山寺":"循声前行");
   if(i===2)showBell(10,tell);else tell();
 }
 function interact(){
  if(!active||dialog)return;
  const k=nearest;if(k<0){listen();notice("靠近声源，再按「共鸣」",2);return}
  pulse();guide=-1;
  if(k>=8){
   const i=k-8;
   if(i>S.moon){notice("先去"+lands[S.moon+5].name+"点亮引路灯");return}
   mistTrial({i,S,A,open,close,btn,clear:clearTimers,after:(ms,f)=>playback.push(setTimeout(f,ms)),finish:finishMist});return;
  }
  if(k===0){
   A.chime(true);
   if(S.wind){fx.struck=clock;fx.bell=0;notice("钟声沿云桥传向引星庭");return}
   S.wind=true;save();
   showBell(0,()=>reward("风起钟醒了","「拾音师，托住城堡的歌断了。」<br>小向导指向云桥彼岸。去引星庭的两侧，找回西边的花音和东边的潮音。<br><small>在地图上可以传送到已到访的岛屿</small>","跨过云桥"));
  }else if(!S.wind)notice("先回风起台敲响金钟，唤醒向导。");
  else if(k===1)puzzle(false,S.flower);
  else if(k===2){if(S.water){A.tone([0,1,3][S.target]);notice("你已收下潮音")}else fountain()}
  else if(k>=5)crystal(k-5);
  else if(k===3){
   if(S.open){notice("天穹门已开启");return}
   if(!S.flower||!S.water){notice("门上还缺"+(!S.flower&&!S.water?"花音与潮音":S.flower?"潮音":"花音"));return}
   S.open=true;A.play("warp",.67);A.chime(true);save();yaw=0;pitch=.075;
   notice("花音与潮音交汇　·　天穹门开启",4.1);
  }else if(k===4&&S.open)puzzle(true,S.end);
 }
 // Map is projected from world coordinates, so its breadcrumb, direction and gate state stay in sync.
 function chart(){
  let selection=guide<0?(islandFor[goal()]??floor.id):guide;
  const xy=(x,z)=>night()?[200+(x-512)*4,218+z*3.16]:[200+x*4,210+z*3.82];
  open("mapview",night()?"雾 海 听 灯　·　山 寺 图":"天 空 城 堡　·　浮 岛 图",""+pending(),
   `<svg class="chart" viewBox="0 0 400 356" role="img" aria-label="五座浮岛和你的位置">
   <g fill="none" stroke="#ddb577" opacity=".23"><circle cx="200" cy="187" r="152"/><circle cx="200" cy="187" r="155"/><path d="M10 187h380M200 7v334"/></g>
   <text x="356" y="37">北</text><path d="m356 9 -5 13 5-3 5 3z" fill="#f6cb75"/>
   ${SkyWorld.links.filter(b=>(b.a>=5)===night()).map(({a,b})=>`<path d="M${xy(lands[a].x,lands[a].z)} L${xy(lands[b].x,lands[b].z)}" stroke="#ffd595" stroke-width="6" stroke-dasharray="2 3"/>`).join("")}
   ${lands.map(({x,z,name,r},i)=>(i>=5)!==night()?"":`<g class="isle ${S.visited.includes(i)?"seen":""}" data-i="${i}" tabindex="0" role="button" aria-label="${name}" transform="translate(${xy(x,z)})">
     <circle r="${r*3.02}"/><circle r="${r*3.02-4}" fill="none"/><text y="4">${["♬","✥","❀","♢","♜","♬","◉","☾"][i]}</text>
     <text class="label" y="${r*3.02+16}">${name}</text></g>`).join("")}
   ${shards.map(([x,z],i)=>(i>=9)!==night()||S.got.includes(i)?"":`<g transform="translate(${xy(x,z)})"><path fill="#ffde82" d="M0 -5 3 0 0 5 -3 0z"/></g>`).join("")}
   <path transform="translate(${xy(p.x,p.z)}) rotate(${-yaw*180/Math.PI})" d="M0 -11 8 8 0 5 -8 8z" fill="#fff" stroke="#0b687d" stroke-width="1.6" pointer-events="none"/></svg>
   <div id="destination"></div><div class="options">${btn("cross",night()?"☀ 天空城堡":"☾ 雾海听灯")}${btn("track","指引路线")}${btn("travel","传送","gilt")}</div>`);
  $("#cross").onclick=cross;
  function select(i){
   selection=i;const visited=S.visited.includes(i);
   $$(".isle").forEach((node,j)=>node.classList.toggle("selected",i===Number(node.dataset.i)));
   $("#destination").textContent=lands[i].name+(night()?"　·　灯印 "+S.stamps[i-5]+" / 3":"")+"　·　"+(visited?"传送已解锁":"到访后可传送");
   $("#travel").disabled=!visited;
  }
  $$(".isle").forEach(node=>{const i=Number(node.dataset.i);node.onclick=()=>select(i);node.onkeydown=e=>{if(e.key==="Enter")select(i)}});
  $("#track").onclick=()=>{close();guide=selection;tip("已标记　·　"+lands[guide].name)};
  $("#travel").onclick=()=>{
   if(!S.visited.includes(selection))return;
   const [x,z]=spawns[selection];
   close();setPos(x,z,selection===3?Math.PI:0);pulse();A.play("warp",.58);save();notice("✧　"+lands[selection].name);
  };
  select(selection);
 }


 function pause(){
   save();
   open("optionsPanel","旅 途 中　·　"+lands[floor.id].name,"稍作歇息",
    `<p>${coarse?"左手摇杆移动，推到底奔跑。右手拖动画面转向。":"WASD 移动，Shift 奔跑，拖动视角，空格跳跃。<br>Q 聆听　E 共鸣　M 地图　R 回正镜头"}<br>靠近声源共鸣，聆听指引方位。点击左上角任务查看地图。</p>
    <label>画质<select id="quality">${["流畅","均衡","精致 · 阴影增强"].map((s,i)=>`<option value="${i}" ${settings.quality===i?"selected":""}>${s}</option>`).join("")}</select></label>
    <label>总音量<input type="range" min="0" max="1" step=".01" value="${settings.mute?0:settings.volume}" id="vol"></label>
    <label>原声配乐<input id="music" type="checkbox" ${settings.music?"checked":""}></label>
    <div class="options">${btn("home","回到标题")}${btn("center","回正镜头")}${btn("continue","继续","gilt")}</div>
    <button id="reset">重置两章进度</button>`);
   $("#quality").onchange=e=>{settings.quality=+e.target.value;W.resize(settings.quality);soundSettings();W.update(clock,fx,.016)};
   $("#vol").oninput=e=>{settings.mute=false;settings.volume=Number(e.target.value);soundSettings()};
   $("#music").onchange=e=>{settings.music=e.target.checked;soundSettings()};
   $("#home").onclick=()=>{
    close();active=false;cancelAnimationFrame(frameId);A.stop();title();$("#playfield").hidden=true;$("#cover").hidden=false;
   };
   $("#center").onclick=()=>{yaw=H.root.rotation.y;pitch=.093;close()};
   $("#continue").onclick=close;
   $("#reset").onclick=()=>{
    open("confirm","重 新 出 发","要清除这次旅程吗？","<p>天空城堡、雾海听灯、灯印和音羽进度都将从头开始。</p><div class='options'>"+btn("no","保留进度")+btn("yes","重新开始","gilt")+"</div>");
    $("#no").onclick=pause;$("#yes").onclick=()=>{S=fresh();close();setPos(S.x,S.z,0);save();pulse();welcome()};
   };
 }
 function welcome(){
   notice("「拾音师，快听……风里的钟声消失了。」",5.6);
   tip(coarse?"左手推摇杆移动，右手拖动画面转向":"按 W 走近金钟，按 E 敲响它",7);
   A.tone(2,.28,-.35,.55);A.tone(0,1,.15,.42);
 }
 function launch(){
  try{
   if(!started){
    W=SkyWorld.create($("#world"),low);H=makeTraveler(W);p=H.root.position;
    fx={pulse:-50,center:new THREE.Vector3()};started=true;setPos(S.x,S.z,yaw,startOther);
   }
   A.resume();active=true;$("#cover").hidden=true;$("#playfield").hidden=false;
   W.resize(settings.quality);if(startOther)cross();else if(!S.started)welcome();else notice("✦　"+lands[floor.id].name);
   last=performance.now();draw(last);save();
  }catch(e){
   console.error(e);active=false;A?.stop();$("#playfield").hidden=true;$("#cover").hidden=false;
   $("#status").textContent="无法启动 3D 场景，请开启硬件加速或更新浏览器和 Android 系统 WebView。";
  }finally{$("#play").disabled=false;$("#mist").disabled=false}
 }
 $("#mist").onclick=$("#play").onclick=e=>{
   startOther=e.currentTarget.id==="mist";$("#mist").disabled=true;
   $("#status").textContent="云海正在展开…";$("#play").disabled=true;
   A=A||makeSoundscape(settings);A.resume();requestAnimationFrame(()=>requestAnimationFrame(launch));
 };
 $("#install").onclick=()=>open("install","安 卓 离 线 版","把城堡装进口袋","<p>下载《云上回声》APK，打开下载文件并按系统提示安装。只在确认来源可信时允许浏览器安装，安装后可关闭该权限。<br><br>游戏资源包含在安装包中，无需联网或登录。建议 Android 8 及以上，需支持 WebGL 的新版系统 WebView。网页版与安装版各自保存在本机。</p>"+btn("ok","知道了","gilt"));
 $("#modal").onclick=e=>{if(e.target.id==="ok"||e.target.id==="modal")close()};
 $("#sound").onclick=()=>{settings.mute=!settings.mute&&!!settings.volume;if(!settings.volume)settings.volume=.85;A.resume();soundSettings();notice(settings.mute?"声音已关闭":"声音已开启",1.46)};
 $("#map").onclick=$("#quest").onclick=chart;$("#pause").onclick=pause;
 $("#listen").onclick=listen;$("#jump").onclick=jump;$("#use").onclick=$("#floater").onclick=interact;
 window.skyBack=()=>{
  if(shot){finishShot();return true}
  if(dialog){close();return true}
  if(active){pause();return true}return false;
 };
 addEventListener("keydown",e=>{
  if(e.code==="Escape"){window.skyBack();return}
  if(!active)return;
  if(dialog){
   if(dialog==="mapview"&&e.code==="KeyM")close();
   else if(dialog==="shot"&&e.code==="Space")finishShot();
   else if(dialog==="melody"&&/^Digit[1-5]$/.test(e.code)&&!e.repeat)$$(".pad")[Number(e.key)-1]?.click();
   return;
  }
  keys[e.code]=true;if(e.code==="Space"||e.code.startsWith("Arrow"))e.preventDefault();if(e.repeat)return;
  ({Space:jump,KeyE:interact,KeyQ:listen,KeyM:chart,KeyR:()=>{yaw=H.root.rotation.y;pitch=.093}})[e.code]?.();
 });
 addEventListener("keyup",e=>delete keys[e.code]);
 const canvas=$("#world"),pad=$("#stick");
 canvas.onpointerdown=e=>{
   if(look)return;look={x:e.clientX,y:e.clientY,id:e.pointerId,start:e.timeStamp,travel:0};canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
   if(look?.id!==e.pointerId)return;
   const x=e.clientX-look.x,y=e.clientY-look.y;
   yaw-=x*(coarse?.0084:.005);pitch=clamp(pitch+y*.004,-.24,.98);
   look.travel+=Math.abs(x)+Math.abs(y);look.x=e.clientX;look.y=e.clientY;
 };
 canvas.onpointerup=e=>{
   if(look?.id!==e.pointerId)return;
   const tap=look.travel<9&&e.timeStamp-look.start<500;look=null;
   if(tap&&nearest>=0)interact();
 };
 canvas.onlostpointercapture=canvas.onpointercancel=()=>look=null;
 function joystick(e){
  if(thumb!==e.pointerId)return;
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const radius=r.width*.34,n=Math.max(radius,Math.hypot(x,y));
  stick=[x/n,y/n];$("#knob").style.transform="translate("+stick[0]*radius+"px,"+stick[1]*radius+"px)";
 }
 pad.onpointerdown=e=>{thumb=e.pointerId;pad.setPointerCapture(thumb);joystick(e)};
 pad.onpointermove=joystick;
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===thumb){thumb=null;stick=[0,0];$("#knob").style.transform=""}};
 addEventListener("resize",()=>{if(active){W.resize();if(dialog)W.update(clock,fx,0)}});
 addEventListener("blur",clearMove);
 document.addEventListener("visibilitychange",()=>{
   clearMove();if(!active)return;
   if(document.hidden){save();A.stop()}else{last=performance.now();A.resume()}
 });
 addEventListener("pagehide",()=>{if(active){save();A.stop()}});
 addEventListener("pageshow",()=>{if(active)A.resume()});
 if(!window.SKY_ASSETS&&"serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
