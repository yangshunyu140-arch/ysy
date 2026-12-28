"use strict";
// Lingyu carries a visible clockwork chest and hovers just off the approach to each chapter.
window.makeAngel=function(W){
 const T=THREE,P=Math.PI,star=0xffd677,cream=0xfff3c7,turq=0x55ddde;
 const npc=makeTraveler(W,4,true),root=npc.root;root.name="Lingyu";root.scale.setScalar(.713);
 const rig=root.getObjectByName("Rig"),halo=new T.Group();root.add(halo);
 const wing=[],hinge=new T.Group(),chest=new T.Group();root.add(chest);chest.add(hinge);
 chest.name="MusicBox";hinge.name="Hinge";chest.position.set(0,.963,-.289);chest.scale.setScalar(.762);hinge.position.set(0,.1,.14);
 const data=[];
 function part(parent,g,color,x,y,z,spin=0){
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color}));parent.add(m);m.position.set(x,y,z);m.rotation.z=spin;data.push(m);return m;
 }
 function plate(p,x,y,z,w,h,d,c){return part(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
 function ring(o,r,t,c,x,y,z){
   const m=part(o,new T.TorusGeometry(r,t,6,40),c,x,y,z);
   m.rotation.x=P*.5;return m;
 }
 // Curve each pinion from the shoulder, with a convex centre, a split tip and a gilt shaft.
 function feather(parent,side,start,end,width,col,depth,curve,quill){
   const v=[],ix=[],rows=11;
   const dx=end[0]-start[0],dy=end[1]-start[1],len=Math.hypot(dx,dy);
   for(let i=0;i<=rows;i++)for(let j=0;j<5;j++){
     const q=j*.5-1,a=i/rows,f=(.12+.88*Math.sin(Math.pow(a,.83)*P))*(1-.71*a);
     const x=start[0]+dx*a,y=start[1]+dy*a+curve*Math.sin(P*a);
     const span=width*(1.17+q*.13)*q*f;
     v.push((x-dy/len*span)*side,y+dx/len*span,depth-.047*Math.sin(P*a)+.019*Math.abs(q)+.029*a);
     if(i<rows&&j<4){const k=i*5+j;ix.push(k,k+1,k+5,k+1,k+6,k+5)}
   }
   const g=new T.BufferGeometry();g.setIndex(ix);
   g.setAttribute("position",new T.Float32BufferAttribute(v,3));
   part(parent,g,col,0,0,0);
   if(quill){
     const pts=[0,.3,.58,.85].map(a=>new T.Vector3((start[0]+dx*a)*side,start[1]+dy*a+curve*Math.sin(P*a),depth-.053*Math.sin(P*a)+.029*a-.002));
     part(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts),9,.005,4),star,0,0,0);
   }
 }
 for(const s of [-1,1]){
  const w=new T.Group();w.name=s===1?"RightWing":"LeftWing";w.position.set(.119*s,1.249,.159);root.add(w);wing.push(w);
  for(let i=0;i<9;i++){
    const a=i/8;
    feather(w,s,[.041+a*.036,.096-a*.18],[1.102-.79*a*a,.938-1.57*a],.182-.054*a,[0xfff9e8,0xffecce,0xfffdf8][i%3],.079-.014*i,.132,i%2===0);
  }
  for(let i=0;i<7;i++){
    const a=i/6;
    feather(w,s,[0,0],[.754-.471*a*a,.634-1.071*a],.129,i%2?0xfff8e8:0xffe1ca,-.042-.011*i,.097,i%2===1);
  }
  for(let i=0;i<5;i++){
    const a=i/4;
    feather(w,s,[0,-.032],[.427-.242*a,.312-.523*a],.118,i%2?0xfff1ca:0xfffcf3,-.104-.007*i,.051,false);
  }
  part(w,new T.OctahedronGeometry(.085,0),star,.191*s,.021,-.168).scale.y=1.63;
  part(w,new T.OctahedronGeometry(.065,0),turq,.191*s,.021,-.201).scale.y=1.44;
 }
 halo.name="Aureole";halo.position.y=2.05;
 ring(halo,.305,.013,star,0,0,0);ring(halo,.348,.004,cream,0,.014,0);
 for(let i=0;i<12;i++){
   const t=i*P/6;
   part(halo,new T.OctahedronGeometry(i%3===0?.031:.009,0),cream,.348*Math.sin(t),.018,.348*Math.cos(t)).scale.y=1.8;
 }
 const crystal=part(halo,new T.OctahedronGeometry(.047,0),0xffdd82,0,.024,-.345);crystal.scale.y=1.41;

 plate(chest,0,0,0,.47,.21,.32,0x107d93);plate(chest,0,-.105,0,.49,.024,.336,star);
 plate(chest,0,.09,0,.49,.026,.34,star);plate(hinge,0,0,-.15,.49,.046,.327,0x1e507b);
 plate(hinge,0,.025,-.15,.411,.014,.268,star);
 part(chest,new T.OctahedronGeometry(.067,0),cream,0,.013,-.181);
 for(let i=-3;i<=3;i++)plate(chest,i*.052,.115,0,.034,.022,.22-Math.abs(i)*.021,i%2?cream:turq);
 const notes=[];
 for(let j=0;j<3;j++){
  const n=new T.Group();n.name="Note"+j;root.add(n);notes.push(n);
  const disk=part(n,new T.SphereGeometry(1,8,6),star,-.048,0,0,.37);disk.scale.set(.08,.051,.04);
  plate(n,.018,.114,0,.018,.234,.018,star);plate(n,.062,.21,0,.11,.038,.03,cream).rotation.z=-.34;
 }
 // Fold static decorative parts into one draw per joint.
 for(const node of [halo,...wing,chest,hinge,...notes]){
   const xyz=[],colors=[],idx=[];
   for(const m of data.filter(m=>m.parent===node)){
     m.updateMatrix();const g=m.geometry.applyMatrix4(m.matrix),base=xyz.length/3;
     xyz.push(...g.attributes.position.array);
     for(let i=0;i<g.attributes.position.count;i++)colors.push(...m.material.color.toArray());
     if(g.index)for(let i of g.index.array)idx.push(i+base);
     else for(let i=0;i<g.attributes.position.count;i++)idx.push(i+base);
     node.remove(m);m.geometry.dispose();m.material.dispose();
   }
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
   node.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
 }
 function display(t,dt){
   npc.animate(t,dt,0,false,0,.19);
   halo.rotation.x=.18+.075*Math.sin(t);
   wing.forEach((n,i)=>n.rotation.y=(i?1:-1)*(.18+.21*Math.sin(3.5*t)));
   hinge.rotation.x=.91+.12*Math.sin(t*2);chest.visible=true;
   notes.forEach((n,i)=>{const a=t*1.41+i*2.095;n.position.set(.886*Math.cos(a),1.56+.353*Math.sin(a*2),.27+.19*Math.sin(a));n.rotation.z=.19*Math.sin(a)});
 }
 const name=document.querySelector("#angelName"),v=new T.Vector3(),spot=new T.Vector3();
 let ready=false,near=false;
 function place(p,yaw){
   for(const [side,forward] of [[1.34,2.45],[-1.34,2.45],[1.25,-1.55],[-1.25,-1.55],[0,1.6],[0,0]]){
     const x=p.x-side*Math.cos(yaw)-forward*Math.sin(yaw),z=p.z+side*Math.sin(yaw)-forward*Math.cos(yaw),f=SkyWorld.surface(x,z);
     if(f){spot.set(x,f.y+.45,z);break}
   }
 }
 function update(t,dt,p,gift,hidden){
   const d=Math.hypot(p.x-spot.x,p.z-spot.z);
   near=d<3.83;
   const visible=d<22;name.hidden=true;
   npc.visible(visible);if(!visible)return;
   root.position.copy(spot);root.position.y+=.063*Math.sin(t*2.36);
   root.rotation.y=Math.atan2(spot.x-p.x,spot.z-p.z);
   npc.animate(t,dt,0,false,spot.y-.45,.19);
   halo.rotation.x=.165+.063*Math.sin(t);halo.position.y=2.082+.011*Math.cos(t*2);wing.forEach((n,i)=>n.rotation.y=(i?1:-1)*(.19+.195*Math.sin(3.6*t)));
   hinge.rotation.x=gift?.12:.93+.12*Math.sin(t*2);chest.visible=!gift;
   notes.forEach((n,i)=>{
     const a=t*1.73+i*2.095;n.position.set(.92*Math.cos(a),1.58+.38*Math.sin(a*2),.27+.19*Math.sin(a));n.rotation.z=.19*Math.sin(a);
   });
   v.copy(root.position);v.y+=1.779;v.project(W.camera);
   if(hidden||d>8||v.z>1||v.z<0||Math.abs(v.x)>.9||Math.abs(v.y)>.84)return;
   name.hidden=false;name.style.left=clamp((1+v.x)*SkyScreen.width/2,68,SkyScreen.width-68)+"px";
   name.style.top=clamp((1-v.y)*SkyScreen.height/2,83,SkyScreen.height-96)+"px";
   if(ready!==gift){ready=gift;name.textContent=gift?"♫　铃羽":"♬　乐符天使 · 铃羽"}
 }
 function clamp(x,a,b){return Math.max(a,Math.min(x,b))}
 return {place,update,display,root,get near(){return near}};
};

window.musicBox=function({A,settings,btn,open,close,save,has,claim,pulse,notice,signal}){
 const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
 const storeKey="soundframe.sky.musicbox.1";
 const keys=["KeyA","KeyW","KeyS","KeyE","KeyD","KeyF","KeyT","KeyG","KeyY","KeyH","KeyU","KeyJ","KeyK"];
 const labels=["1","♯1","2","♯2","3","4","♯4","5","♯5","6","♯6","7","1′"];
 const tunes=[["天空城堡","arrival.mp3"],["雾海听灯","mist.mp3"],["鲸歌归航","tide.mp3"]];
 const emblem=`<div class="jewelBox" aria-hidden="true"><i>♫</i><div>✦</div></div>`;
 let events=[],recording=false,playing=false,oct=5,begin=0,start=0,id=0,idx=0,player=null,file="",until=0,shelf=[],loop=false,broadcast=false;
 try{const raw=JSON.parse(localStorage.getItem(storeKey));if(Array.isArray(raw))shelf=raw.filter(q=>Array.isArray(q)&&q.length>0&&q.length<=600&&q.every(a=>Array.isArray(a)&&a.length===2&&Number.isFinite(a[0])&&a[0]>=0&&Number.isInteger(a[1])&&a[1]>=48&&a[1]<=96)).slice(0,8)}catch{}
 if(shelf.length)events=shelf[0].slice();
 const info=t=>{if($("#boxMsg"))$("#boxMsg").textContent=t};
 function greet(){
   if(has()){show();return}
   A.cancel();A.resume();A.play("chime",.35);
   open("angel","风 的 赠 礼　·　乐 符 天 使","铃羽",`${emblem}
    <p>「汐音，我等你好久啦。把海风、钟声，还有你听到的第一段旋律，都装进这只八音盒吧。」</p>
    <div class="options">${btn("later","稍后再来")}${btn("claim","领取星潮八音盒","gilt")}</div>`);
   $("#later").onclick=close;$("#claim").onclick=()=>{
    claim();save();pulse();close();A.play("crystal",.6);show();
   };
 }
 function note(n){
   if(n<0||n>=13)return;
   A.resume();const midi=oct*12+n;A.tine(midi);paint(n);
   if(broadcast)signal(midi);
   if(recording){
      if(!events.length)begin=A.now();
      events.push([Math.round((A.now()-begin)*1000),midi]);info("录制中　·　"+events.length+" 音");
      if(events.length>=600||A.now()-begin>=180)finish();
   }
 }
 function paint(n){
   const el=$('[data-key="'+n+'"]');
   if(el){el.getAnimations().forEach(f=>f.cancel());el.animate([{background:"#fbd781",translate:"0 3px"},{}],315)}
   const star=$("#musicIcon");if(star)star.animate([{transform:"rotate(-8deg) scale(1.32)"},{}],320);
 }
 function stop(){
   playing=false;clearInterval(id);A.cancel();
   if($("#replay"))$("#replay").textContent="回放";
 }
 function finish(){
   recording=false;$("#record").textContent="● 录制";
   $("#record").classList.remove("capturing");
   if(!events.length){events=shelf[0]?.slice()||[];info("没有录到音符");return}
   shelf.unshift(events.slice());shelf=shelf.slice(0,8);drawShelf();
   try{localStorage.setItem(storeKey,JSON.stringify(shelf));info("已保存到本机　·　"+events.length+" 音")}
   catch{info("当前存储空间不足，本次可回放")}
 }
 function drawShelf(){
   const list=$("#savedSong");list.replaceChildren();
   if(!shelf.length)list.add(new Option("暂无录音",""));
   shelf.forEach((track,j)=>list.add(new Option("第 "+(j+1)+" 首 · "+track.length+" 音",String(j))));
   list.disabled=recording||!shelf.length;
 }
 function replay(){
   if(recording)finish();
   if(playing){stop();info("已停止");return}
   if(!events.length){info("先录一段旋律吧");return}
   playing=true;start=A.now()+.07;idx=0;until=0;$("#replay").textContent="停止";
   info("回放中　·　可跟弹");
   function tick(){
    while(idx<events.length){
      const [time,midi]=events[idx],delay=start+time*.001-A.now();if(delay>.09)break;
      idx++;if(midi<48||midi>96||!Number.isFinite(delay))continue;
      A.tine(midi,Math.max(0,delay));paint(midi-oct*12);
      until=start+time*.001+.77;
    }
    if(idx===events.length&&A.now()>=until){
      if(loop){idx=0;start=A.now()+.08}
      else{playing=false;clearInterval(id);$("#replay").textContent="回放";info("回放完毕")}
    }
   }
   id=setInterval(tick,30);tick();
 }
 function dispose(){
   if(recording)finish();
   stop();if(player){player.pause();player.removeAttribute("src");player.load();player=null}
   if(file)URL.revokeObjectURL(file);file="";A.box(false);broadcast=false;
 }
 function show(){
  A.cancel();A.resume();A.box(true);
  open("box","汐 音 的 行 囊　·　自 由 演 奏","星潮八音盒",`
   <div class="mb-top"><button id="octDown">− 低</button><span id="pitch"></span><button id="octUp">高 +</button><b id="musicIcon">♫</b><button id="shareNotes">仅自己听</button></div>
   <div id="boxKeys" role="group" aria-label="钢片琴键"></div>
   <div class="mb-row"><button id="record">● 录制</button><select id="savedSong" aria-label="选择本机录音"></select><button id="replay">回放</button><button id="cycle">循环</button></div>
   <p id="boxMsg" role="status">可多指弹奏，也能用电脑键盘。自动保留最近 8 段演奏。</p>
   <section class="boxTracks">
    <div class="mb-row"><b>点歌</b><select id="disc" aria-label="原声与本地歌曲">${tunes.map(([name],j)=>`<option value="${j}">${name}</option>`).join("")}</select>
    <button id="pickFile" type="button">＋ 本地歌曲</button><input hidden id="songFile" type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac"></div>
    <audio controls preload="metadata" playsinline></audio>
    <small>可以导入已获授权的热门音乐。文件只在本机播放，组队时也不会上传。</small>
   </section>`);
  const keyboard=$("#boxKeys"),fingers=new Map();let white=0;
  keys.forEach((code,n)=>{
    const b=document.createElement("button"),sharp=labels[n].includes("♯");b.dataset.key=n;
    b.innerHTML=`<span>${labels[n]}</span><small>${code.slice(3)}</small>`;b.className=sharp?"sharp":"ivory";
    if(sharp)b.style.left=12.5*white+"%";else white++;
    b.onclick=e=>{if(e.detail===0)note(n)};keyboard.append(b);
  });
  function touch(e){
    const el=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-key]");
    if(el&&el!==fingers.get(e.pointerId)){fingers.set(e.pointerId,el);note(+el.dataset.key)}
  }
  keyboard.onpointerdown=e=>{keyboard.setPointerCapture(e.pointerId);touch(e)};
  keyboard.onpointermove=e=>{if(fingers.has(e.pointerId))touch(e)};
  keyboard.onlostpointercapture=keyboard.onpointercancel=keyboard.onpointerup=e=>fingers.delete(e.pointerId);
  function octave(step){oct=Math.max(4,Math.min(7,oct+step));$("#pitch").textContent="C"+(oct-1)+" – C"+oct;$("#octDown").disabled=oct===4;$("#octUp").disabled=oct===7}
  $("#octUp").onclick=()=>octave(1);$("#octDown").onclick=()=>octave(-1);octave(0);
  $("#record").onclick=()=>{
   if(recording){finish();return}
   stop();recording=true;events=[];$("#savedSong").disabled=true;$("#record").classList.add("capturing");$("#record").textContent="■ 保存";info("从第一音开始计时　·　最多 3 分钟");
  };
  $("#savedSong").onchange=e=>{stop();events=shelf[+e.target.value].slice();info("已选择　"+events.length+" 音")};
  $("#replay").onclick=replay;$("#cycle").onclick=()=>{$("#cycle").setAttribute("aria-pressed",String(loop=!loop))};
  $("#cycle").setAttribute("aria-pressed",String(loop));drawShelf();
  $("#shareNotes").onclick=e=>{
    broadcast=!broadcast;e.currentTarget.textContent=broadcast?"分享琴音":"仅自己听";e.currentTarget.setAttribute("aria-pressed",String(broadcast));
    info(broadcast?"同房间的队友能听见你现场弹奏的琴音":"琴音仅自己可听");
  };
  player=$("#panel audio");player.volume=settings.volume;player.muted=settings.mute;
  const disc=$("#disc"),load=()=>{player.src=disc.value==="local"?file:SkyWorld.url(tunes[+disc.value][1])};
  player.onerror=()=>{if(player&&player.error)info("此音频无法播放，可试试 MP3 或 WAV 文件")};
  disc.onchange=()=>{load();player.play().catch(()=>info("点播放键开始收听"))};load();
  $("#pickFile").onclick=()=>$("#songFile").click();
  $("#songFile").onchange=e=>{
    const f=e.target.files?.[0];if(!f)return;
    if(!(f.type.startsWith("audio/")||/\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(f.name))){info("请选择音频文件");return}
    if(file)URL.revokeObjectURL(file);file=URL.createObjectURL(f);
    disc.querySelector('[value="local"]')?.remove();disc.add(new Option(f.name,"local"));disc.value="local";disc.onchange();
  };
 }
 function key(e){
  if(e.target.tagName==="SELECT"||e.ctrlKey||e.metaKey||e.altKey)return;
  const j=keys.indexOf(e.code);
  if(j!==-1){e.preventDefault();if(!e.repeat)note(j)}
 }
 return {greet,show,dispose,key,pause:()=>player?.pause()};
};
