"use strict";
// Roster, admission and duet turns are authoritative in Postgres. Realtime carries disposable movement samples.
// The low-frequency HTTPS lease also supplies positions if a carrier blocks WebSockets.
window.skyParty=function({W,A,open,close,btn,notice,pulse,current,meet,pose}){
 const $=q=>document.querySelector(q),T=THREE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const host="scvzranonpfkpmxwwzie.supabase.co",key="sb_publishable_4OSUi2RxiEsOWs1w5i3MPg_e4yfWMci";
 const sequence=[0,2,1,3,2,1,3,0],tones=["宫","商","角","羽"],sounds=[0,1,2,4],names=["海风","流萤","弦月","星芒"],tints=["#92f5fd","#ffc59c","#ddc3ff","#c3ff98"];
 const peers=new Map(),secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,"0")).join("");
 const status={expired:"席位已释放，请再加入一次。",gone:"房间已关闭，请确认邀请码。",fast:"操作太快，请稍等片刻。",full:"四个席位都有人了。",input:"请输入 10 位邀请码。",network:"暂时无法连接组队服务。检查网络后可重试，单人进度不受影响。"};
 let room=null,token="",invite="",version=0,serial=0,socket=null,joined=false,topic="",ref=1,heartbeat,timer,retry,slow=false,sending=false;
 let sent=0,packet="",lastPoll=0,connecting=false,playing=false,lastFX=0;
 const sample=()=>[...pose().map(x=>Math.round(x*1000)/1000),++serial];
 const valid=s=>Array.isArray(s)&&s.length===8&&s.every(Number.isFinite)&&Number.isInteger(s[5])&&s[5]>=0&&s[5]<4&&Math.abs(s[1])<26&&Math.abs(s[3])<8&&Math.abs(s[4])<=12&&Math.abs(s[6])<3&&!!SkyWorld.surface(s[0],s[2]);
 const badge=$("#party small"),note=msg=>{if(current()==="party"&&$("#partyNote"))$("#partyNote").textContent=msg;else notice(msg,2.6)};
 async function call(action,extra={}){
   const body={action,secret:token,code:room?.code||invite,state:sample(),...extra};
   const a=new AbortController(),t=setTimeout(()=>a.abort(),10500);
   try{
    const reply=await fetch("https://"+host+"/functions/v1/sky-party",{method:"POST",headers:{"Content-Type":"application/json",apikey:key},
      body:JSON.stringify(body),signal:a.signal,keepalive:action==="leave"});
    const data=await reply.json();
    if(data.error||!reply.ok)throw Error(data.error||"network");
    return data;
   }finally{clearTimeout(t)}
 }
 function wsSend(event,payload,target=topic){
   if(socket?.readyState===1)socket.send(JSON.stringify({event,topic:target,payload,ref:String(ref++),join_ref:target===topic?"1":null}));
 }
 function tell(action=0){
   if(joined&&room)wsSend("broadcast",{type:"broadcast",event:"pose",payload:{tag:room.tag,state:sample(),action}});
 }
 function hangup(){
   clearInterval(heartbeat);clearTimeout(retry);joined=false;
   if(socket){socket.onopen=socket.onclose=socket.onmessage=null;socket.close();socket=null}
 }
 function connect(){
   if(!room)return;
   hangup();let ws;
   try{ws=socket=new WebSocket("wss://"+host+"/realtime/v1/websocket?apikey="+key+"&vsn=1.0.0")}
   catch{retry=setTimeout(connect,9500);return}
   ref=1;topic="realtime:sky-"+room.channel;
   ws.onopen=()=>wsSend("phx_join",{config:{broadcast:{ack:false,self:false},presence:{enabled:false},private:false}});
   ws.onmessage=e=>{
     if(typeof e.data!=="string"||e.data.length>2400||!room||socket!==ws)return;
     let event;try{event=JSON.parse(e.data)}catch{return}
     if(event.topic!==topic)return;
     if(event.event==="phx_reply"&&event.ref==="1"){
       if(event.payload?.status!=="ok"){ws.close();return}
       joined=true;tell(4);refresh();
       heartbeat=setInterval(()=>wsSend("heartbeat",{},"phoenix"),18000);
     }
     if(event.event==="phx_error"||event.event==="phx_close"){ws.close();return}
     if(event.event!=="broadcast"||event.payload?.event!=="pose")return;
     const d=event.payload.payload;if(!d||d.tag===room.tag||!valid(d.state))return;
     const actor=peers.get(d.tag);
     if(!actor){if(d.action===4)schedule(120);return}
     accept(actor,d.state);
     if(Number.isInteger(d.action)&&d.action>=48&&d.action<=96&&performance.now()-(actor.tine||0)>45){
       actor.tine=performance.now();actor.fx=actor.tine;
       if(!current()||current()==="box")A.tine(d.action,0,.71);
     }
     if(d.action===4){tell();schedule(230)}
     if(d.action===5){schedule(130)}
     if(d.action>=1&&d.action<=3&&performance.now()-actor.fx>480){
       actor.fx=performance.now();
       const [x,,z]=pose(),[ox,,oz]=d.state,dist=Math.hypot(ox-x,oz-z);
       if(dist<24&&!current()){
         const v=new T.Vector3(ox,d.state[1]+1,oz).project(W.camera);
         A.tone(actor.seat,.02,clamp(v.x,-1,1),.38/(1+dist*.17));
       }
     }
     if(d.action===6)schedule(60);
   };
   ws.onclose=()=>{if(socket!==ws)return;clearInterval(heartbeat);joined=false;refresh();schedule(350);retry=setTimeout(connect,6100)};
 }
 function accept(o,state){
   if(!valid(state)||state[7]<=o.n)return;
   o.n=state[7];o.sample=performance.now();o.aim=state;
   if(o.model.variant!==state[5])o.model.dress(state[5]);
 }
 function remove(id){
   const v=peers.get(id);if(!v)return;
   v.model.remove();v.label.remove();peers.delete(id);
 }
 function apply(d){
   if(!d?.members||room&&room.revision>=d.revision)return;
   const old=room;room=d;slow=false;badge.hidden=false;badge.textContent=d.members.length+"/4";
   for(const id of peers.keys()){
     if(!d.members.some(m=>m.tag===id)){notice(names[peers.get(id).seat]+" 离开了队伍");remove(id)}
   }
   for(const m of d.members){
     if(m.tag===d.tag||!valid(m.state))continue;
     if(!peers.has(m.tag)){
       if(peers.size>=3)break;
       const model=makeTraveler(W,m.state[5],true),label=document.createElement("span");
       label.style.color=tints[m.seat];label.textContent=(m.seat+1)+"P · "+names[m.seat];label.hidden=true;
       $("#peers").append(label);
       model.root.position.set(...m.state.slice(0,3));model.root.rotation.y=m.state[3];
       peers.set(m.tag,{model,label,n:0,seat:m.seat,fx:-1000,aim:m.state});
       if(old)notice(names[m.seat]+" 加入了队伍");
     }
     accept(peers.get(m.tag),m.state);
   }
   if(old&&d.wins>old.wins){
      pulse();A.chime(true);note("八音接力完成！全队合鸣　✦　"+d.wins+" 次");
   }else if(old&&d.step>old.step&&old.members[old.step%old.members.length].tag!==old.tag&&current()==="party")A.strike(sounds[sequence[d.step-1]]);
   refresh();
 }
 function schedule(delay){
  clearTimeout(timer);if(!room)return;
  timer=setTimeout(sync,Math.max(delay,450-(performance.now()-lastPoll)));
 }
 async function sync(){
  if(!room)return;
  if(sending){schedule(220);return}
  const n=version;sending=true;lastPoll=performance.now();
  try{
    const res=await call("sync");if(n===version)apply(res);
  }catch(e){
    if(n!==version)return;
    if(["gone","expired"].includes(e.message)){
      leave(false);if(current()==="party")show();note(status[e.message]);return;
    }
    slow=true;refresh();
  }finally{
    if(n===version){sending=false;schedule(slow?2800:joined?(current()==="party"?2250:7500):1150)}
  }
 }
 function leave(report=true){
  if(room&&report){tell(5);call("leave").catch(()=>{})}
  version++;room=null;sending=connecting=playing=slow=false;badge.hidden=true;clearTimeout(timer);hangup();
  for(const id of peers.keys())remove(id);
 }
 async function enter(action){
  if(connecting||room)return;
  invite=$("#invitation").value.toUpperCase().replace(/[\s-]/g,"");
  if(action==="join"&&!/^[A-HJ-NP-Z2-9]{10}$/.test(invite)){note(status.input);return}
  connecting=true;token=secret();const n=++version;
  note("正在连接…");
  try{
   const old=token,data=await call(action);if(n!==version){
     if(data.code)call("leave",{secret:old,code:data.code}).catch(()=>{});return;
   }
   if(!data.members)throw Error("network");
   invite=data.code;apply(data);connect();schedule(900);
   if(action==="join"&&valid(data.members[0].state)&&data.members[0].tag!==data.tag)meet(data.members[0].state,data.members.find(m=>m.tag===data.tag)?.seat);
   if(current()==="party")show();
   else notice("已加入房间　"+invite);
  }catch(e){if(n===version)note(status[e.message]||status.network)}
  finally{if(n===version)connecting=false}
 }
 function refresh(){
  if(!room||current()!=="party"||!$("#roster"))return;
  const {members,step,wins}=room;
  $("#conn").textContent=(slow?"重连中":joined?"实时同步":"位置同步")+" · "+members.length+" / 4 人　·　合鸣 "+wins+" 次";
  const seats=$("#roster");seats.replaceChildren();
  for(const m of members){
    const b=document.createElement("button"),mine=m.tag===room.tag;
    const area=SkyWorld.surface(m.state[0],m.state[2])?.id;
    b.textContent=(m.seat+1)+"P "+names[m.seat]+(mine?" · 我":" · 会合");
    b.title=SkyWorld.lands[area]?.name||"队友";b.style.color=tints[m.seat];
    b.disabled=mine;b.onclick=()=>{const t=peers.get(m.tag)?.aim;if(valid(t))meet(t,room.members.find(v=>v.tag===room.tag)?.seat)};seats.append(b);
  }
  const turn=members[step%members.length],mine=turn.tag===room.tag;
  Array.from($("#tunePath").children).forEach((b,i)=>{
   b.className=i<step?"done":i===step?"next":"";
   b.textContent=tones[sequence[i]];b.title=names[members[i%members.length].seat];
  });
  $("#turn").textContent=members.length<2?"等一位好友加入即可开始":(mine?"轮到你":"等待"+names[turn.seat])+" · 第 "+(step+1)+" 音「"+tones[sequence[step]]+"」";
 }
 async function hit(i){
  if(!room||playing)return;
  A.strike(sounds[i]);const {step,wins,members}=room;
  if(members.length<2||members[step%members.length].tag!==room.tag)return;
  const n=version;playing=true;note("正在应和…");
  try{
   const data=await call("note",{step,note:i,wins});if(n!==version)return;
   apply(data);tell(6);
   if(data.result!=="won")note(data.result==="retry"?"音高不对，再试试":data.result==="hit"?"接上了，下一位！":"轮到其他队员了");
  }catch(e){if(n===version)note("没收到回应，稍后再试")}
  finally{if(n===version)playing=false}
 }

 function show(){
  if(!room){
   open("party","云 上 同 行　·　1 – 4 人","组队探索",`<p>创建房间，把邀请码告诉好友。加入后会传送到队友附近，可以一起看鲸、听彼此的共鸣，或挑战八音接力。</p>
    <div class="options">${btn("host","创建房间","gilt")}</div>
    <div class="joinrow"><input autocomplete="off" id="invitation" aria-label="房间邀请码" placeholder="输入 10 位邀请码" spellcheck="false" maxlength="14" autocapitalize="characters">${btn("join","加入")}</div>
    <p id="partyNote" role="status"></p><small>仅组队时联网。同步游戏位置、外观和演奏动作。<br>章节任务各自保存，队友可以随时会合。</small>`);
   $("#invitation").value=invite;
   $("#host").onclick=()=>enter("create");$("#join").onclick=()=>enter("join");
   $("#invitation").onkeydown=e=>{if(e.key==="Enter")enter("join")};
   if(connecting)note("正在连接…");return;
  }
  open("party","云 上 同 行　·　邀 请 码",room.code,`<div class="options">${btn("copyCode","复制邀请码")}</div>
    <p id="conn"></p><div id="roster"></div>
    <div class="relay"><b>八音接力</b><small>按席位轮流演奏，错音可以重试</small>
    <div id="tunePath">${sequence.map(()=>"<b></b>").join("")}</div><div id="turn"></div>
    <div id="tones">${tones.map((t,i)=>`<button data-tone="${i}">${t}<small>${i+1}</small></button>`).join("")}</div>
    <p id="partyNote" role="status"></p></div>
    <div class="options">${btn("depart","退出队伍")}${btn("together","一起探索","gilt")}</div>`);
  $("#copyCode").onclick=async()=>{
    try{await navigator.clipboard.writeText(room.code);note("已复制邀请码")}
    catch{const r=document.createRange();r.selectNodeContents($("#modalTitle"));const s=getSelection();s.removeAllRanges();s.addRange(r);let ok=false;try{ok=document.execCommand("copy")}catch{}note(ok?"已复制邀请码":"请长按邀请码复制，或直接告诉好友。")}
  };
  $("#depart").onclick=()=>{leave();close();notice("已回到单人探索")};
  $("#together").onclick=close;
  Array.from($("#tones").children).forEach((b,i)=>b.onclick=()=>hit(i));
  refresh();schedule(350);
 }
 const to= new T.Vector3(),pos=new T.Vector3();
 function update(ms,dt,t){
   if(!room)return;
   if(joined&&ms-sent>=119){
    const frame=pose().map(x=>Math.round(x*50)).join();
    if(frame!==packet||ms-sent>=1690){tell();packet=frame;sent=ms}
   }
   for(const o of peers.values()){
    const model=o.model,[x,y,z,a,v,,jump]=o.aim,elapsed=ms-o.sample;
    const visible=Math.abs(x-W.camera.position.x)<130&&elapsed<28000;
    model.visible(visible);if(!visible){o.label.hidden=true;continue}
    to.set(x,y,z);const r=model.root;
    if(r.position.distanceToSquared(to)>49)r.position.copy(to);
    else r.position.lerp(to,1-Math.exp(-dt*(joined?12:4)));
    r.rotation.y+=Math.atan2(Math.sin(a-r.rotation.y),Math.cos(a-r.rotation.y))*(1-Math.exp(-dt*14));
    model.animate(t,dt,elapsed<(joined?480:1780)?v:0,jump>.025,y-.13-jump,clamp(1-(ms-o.fx)/590,0,1));
    pos.copy(r.position);pos.y+=2.23;pos.project(W.camera);
    const hide=pos.z>1||pos.z<0||Math.abs(pos.x)>.99||Math.abs(pos.y)>.98;
    o.label.hidden=hide;if(!hide)o.label.style.transform=`translate(${Math.round((1+pos.x)*SkyScreen.width*.5)}px,${Math.round((1-pos.y)*SkyScreen.height*.5)}px) translate(-50%,-100%)`;
   }
 }
 function signal(action){if(room&&performance.now()-lastFX>325){lastFX=performance.now();tell(action)}}
 function cancelJoin(){if(connecting&&!room){version++;connecting=false}}
 return {show,update,leave,signal,cancelJoin,music:m=>{if(joined)tell(m)}};
};
