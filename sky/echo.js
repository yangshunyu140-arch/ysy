"use strict";
// World layers are decoded once and share the same clock as the pitched puzzle cues.
window.makeSoundscape=function(settings){
 const C=window.AudioContext||window.webkitAudioContext,ctx=C?new C():null;
 const buffers={},beds={},sources=new Set(),scale=[293.665,369.994,440,587.33];
 let boxOpen=false,mix,score,ambience,sfx,regionScore="",scoreTicket=0,callAt=10,duck=false,birdAt=3,scintAt=1;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function gain(to,v){
   const g=ctx.createGain();g.gain.value=v;g.connect(to);return g;
 }
 function apply(){
  if(!ctx)return;
  mix.gain.setTargetAtTime(settings.mute?0:settings.volume,ctx.currentTime,.05);
  score.gain.setTargetAtTime(settings.music&&!boxOpen?(duck?.054:.37):0,ctx.currentTime,.27);
  ambience.gain.setTargetAtTime(duck?.16:.62,ctx.currentTime,.2);
 }
 function pan(to,v){
  if(!ctx.createStereoPanner)return to;
  const p=ctx.createStereoPanner();p.pan.value=clamp(v,-1,1);p.connect(to);return p;
 }
 const isScore=key=>key==="arrival"||key==="mist"||key==="tide";
 function play(key,v=1,stereo=0,loop=false){
  if(!ctx||!buffers[key])return;
  const node=ctx.createBufferSource();node.buffer=buffers[key];node.loop=loop;
  const g=gain(loop?(isScore(key)?score:ambience):sfx,v);
  const p=pan(g,stereo);node.connect(p);node.start();
  if(loop)beds[key]={g,p,node};else node.onended=()=>{node.disconnect();p.disconnect();g.disconnect()};
 }
 async function load(key,ticket){
  const path=isScore(key)?key+".mp3":"../media/world/"+key+".mp3";
  try{
   const res=await fetch(SkyWorld.url(path));
   const data=await ctx.decodeAudioData(await res.arrayBuffer());
   if(isScore(key)&&ticket!==scoreTicket)return;
   buffers[key]=data;
   if(isScore(key)){
    play(key,0,0,true);beds[key].g.gain.setTargetAtTime(1,ctx.currentTime,.48);
   }else if(["brook","breeze"].includes(key))play(key,key==="breeze"?.42:0,0,true);
  }catch{console.warn("未能载入音层",key)}
 }
 function region(night,coast=false){
  const name=coast?"tide":night?"mist":"arrival";
  if(!ctx||regionScore===name)return;
  const previous=beds[regionScore];
  if(previous){
    previous.g.gain.setTargetAtTime(0,ctx.currentTime,.2);previous.node.stop(ctx.currentTime+1.44);
    previous.node.onended=()=>{previous.node.disconnect();previous.g.disconnect();previous.p.disconnect()};
    delete beds[regionScore];delete buffers[regionScore];
  }
  regionScore=name;load(name,++scoreTicket);
 }
 function strike(key,delay=0,drum=false){
  if(!ctx)return;
  const at=ctx.currentTime+delay,base=drum?[82,189][key]:[196,220,246.9417,293.665,329.628][key];
  const partials=drum?[[1,.38,.74],[1.53,.18,.29],[2.26,.09,.24],[5.82,.11,.08],[9.74,.08,.05]]:
    [[1,.21,2.16],[2,.125,1.1],[3.005,.09,.75],[4.04,.05,.38],[5.04,.056,.21],[7.007,.034,.09]];
  for(const [multiple,v,decay] of partials){
   const o=ctx.createOscillator(),a=gain(sfx,0);
   o.frequency.setValueAtTime(base*multiple*(drum?1.68:1.011),at);
   o.frequency.exponentialRampToValueAtTime(base*multiple,at+(drum?.061:.047));
   a.gain.setValueAtTime(0,at);a.gain.linearRampToValueAtTime(v,at+.005);a.gain.exponentialRampToValueAtTime(.00001,at+decay);
   o.connect(a);sources.add(o);o.onended=()=>{sources.delete(o);a.disconnect();o.disconnect()};
   o.start(at);o.stop(at+decay+.015);
  }
 }
 function tone(note,delay=0,stereo=0,volume=.84,duration=1.66){
  if(!ctx)return;
  const at=ctx.currentTime+delay,base=scale[(note%4+4)%4]*Math.pow(2,Math.floor(note/4));
  const out=pan(sfx,stereo);
  for(const [ratio,v,decay] of [[1,.24,1],[2.006,.068,.66],[3.014,.033,.395],[4.69,.014,.18]]){
    const osc=ctx.createOscillator(),a=gain(out,0);
    const len=duration*decay;osc.type="sine";osc.frequency.value=base*ratio;
    a.gain.setValueAtTime(0,at);a.gain.linearRampToValueAtTime(volume*v,at+.009);
    a.gain.exponentialRampToValueAtTime(.000045,at+len);
    osc.connect(a);osc.start(at);osc.stop(at+len+.04);sources.add(osc);
    osc.onended=()=>{sources.delete(osc);osc.disconnect();a.disconnect()};
  }
 }
 function cancel(){for(const s of sources)try{s.stop()}catch{}sources.clear()}
 if(ctx){
   const limiter=ctx.createDynamicsCompressor();limiter.connect(ctx.destination);mix=gain(limiter,0);
   score=gain(mix,0);sfx=gain(mix,.85);ambience=gain(mix,0);
   ctx.resume().catch(()=>{});apply();
   ["breeze","bird","bell","chime","crystal","warp","floor-grass-0","floor-grass-1","floor-stone-0","floor-stone-1","brook","gong"].forEach(load);
 }
 function relative(x,z,p,yaw){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   return {pan:(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,d),d};
 }
 function update(t,p,yaw,hunt){
   if(!ctx)return;
   const water=p.x>780?relative(1020,p.z-5,p,yaw):p.x>260?relative(519,-18,p,yaw):relative(26,-8,p,yaw);
   if(beds.brook){
    const {g,p:node}=beds.brook;
    g.gain.setTargetAtTime(.64/(1+(water.d/9)**2),ctx.currentTime,.1);
    node.pan?.setTargetAtTime(water.pan*.9,ctx.currentTime,.08);
   }
   if(p.x>780&&t>=callAt&&!duck){
     const q=relative(1024+18*Math.sin(t*.172-.51),-6+18*Math.cos(t*.172-.51),p,yaw);
     whale(2,.08,.18,q.pan);callAt=t+19;
   }
   if(p.x<260&&t>=birdAt){birdAt=t+9+Math.random()*11;play("bird",.145,relative(-8,0,p,yaw).pan)}
   if(hunt&&t>=scintAt){
    scintAt=t+3.65;
    for(let i=0;i<3;i++){
     const [x,z]=SkyWorld.markers[5+i],r=relative(x,z,p,yaw);
     if(r.d<17)tone([0,1,3][i],i*.57,r.pan,.65/(1+(r.d/7)**2),1.05);
    }
   }
 }
 function whale(index,delay=0,amount=1,stereo=0){
   if(!ctx)return;
   const at=ctx.currentTime+delay,curve=[[164,228,304],[310,228,165],[169,319,169]][index];
   for(const [factor,level] of [[1,.175],[2,.055],[3,.017],[.5,.059]]){
     const o=ctx.createOscillator(),v=gain(sfx,0);
     curve.forEach((q,j)=>j?o.frequency.exponentialRampToValueAtTime(q*factor,at+j*.49):o.frequency.setValueAtTime(q*factor,at));
     v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(level,at+.22);v.gain.linearRampToValueAtTime(level*.86,at+.82);v.gain.exponentialRampToValueAtTime(.0001,at+1.47);
     const amp=gain(sfx,amount),node=pan(amp,stereo);v.disconnect();v.connect(node);o.connect(v);o.start(at);o.stop(at+1.51);sources.add(o);o.onended=()=>{sources.delete(o);node.disconnect();amp.disconnect();v.disconnect();o.disconnect()};
   }
 }
 // Each tine starts with a hammer transient and a short inharmonic shimmer.
 function tine(midi,delay=0,level=1){
  if(!ctx)return;
  const at=ctx.currentTime+delay,base=440*2**((midi-69)/12),len=1.93*2**((72-midi)/58);
  for(const [k,v,d] of [[1,.21,len],[2.008,.067,len*.48],[3.97,.033,.21],[6.13,.019,.061]]){
   if(k*base>ctx.sampleRate*.46)continue;
   const o=ctx.createOscillator(),envelope=gain(sfx,0);
   o.frequency.setValueAtTime(base*k*1.0018,at);o.frequency.exponentialRampToValueAtTime(base*k,at+.036);
   envelope.gain.setValueAtTime(.00001,at);envelope.gain.linearRampToValueAtTime(v*level,at+.003);
   envelope.gain.exponentialRampToValueAtTime(.00002,at+d);
   o.connect(envelope);o.start(at);o.stop(at+d+.01);sources.add(o);
   o.onended=()=>{sources.delete(o);envelope.disconnect();o.disconnect()};
  }
 }
 return {tine,box:v=>{boxOpen=v;apply()},now:()=>ctx?ctx.currentTime:performance.now()/1000,whale,tone,strike,play,region,apply,cancel,update,relative,ok:!!ctx,
   resume:()=>ctx?.resume().catch(()=>{}),stop:()=>ctx?.suspend().catch(()=>{}),
   duck:v=>{duck=v;apply()},
   phrase(notes,interval=.43){notes.forEach((n,i)=>tone(n,.06+i*interval,0,.88,1.38))},
   chime(final=false){
     play(final?"bell":"chime",.56);
     (final?[-4,0,2,3,5,6,7]:[0,2,3]).forEach((n,i)=>tone(n,i*(final?.23:.12),0,.8,2.64));
   }
 };
};
