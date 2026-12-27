"use strict";
// World layers are decoded once and share the same clock as the pitched puzzle cues.
window.makeSoundscape=function(settings){
 const C=window.AudioContext||window.webkitAudioContext,ctx=C?new C():null;
 const buffers={},beds={},sources=new Set(),scale=[293.665,369.994,440,587.33];
 let mix,score,ambience,sfx,duck=false,birdAt=3,scintAt=1;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function gain(to,v){
   const g=ctx.createGain();g.gain.value=v;g.connect(to);return g;
 }
 function apply(){
  if(!ctx)return;
  mix.gain.setTargetAtTime(settings.mute?0:settings.volume,ctx.currentTime,.05);
  score.gain.setTargetAtTime(settings.music?(duck?.054:.37):0,ctx.currentTime,.27);
  ambience.gain.setTargetAtTime(duck?.16:.62,ctx.currentTime,.2);
 }
 function pan(to,v){
  if(!ctx.createStereoPanner)return to;
  const p=ctx.createStereoPanner();p.pan.value=clamp(v,-1,1);p.connect(to);return p;
 }
 function play(key,v=1,stereo=0,loop=false){
  if(!ctx||!buffers[key])return;
  const node=ctx.createBufferSource();node.buffer=buffers[key];node.loop=loop;
  const g=gain(loop?(key==="arrival"?score:ambience):sfx,v);
  const p=pan(g,stereo);node.connect(p);node.start();
  if(loop)beds[key]={g,p};else node.onended=()=>{node.disconnect();p.disconnect();g.disconnect()};
 }
 async function load(key){
  const path=key==="arrival"?"arrival.mp3":"../media/world/"+key+".mp3";
  try{
   const res=await fetch(SkyWorld.url(path));
   buffers[key]=await ctx.decodeAudioData(await res.arrayBuffer());
   if(["arrival","brook","breeze"].includes(key))play(key,key==="arrival"?1:key==="breeze"?.42:0,0,true);
  }catch{console.warn("未能载入音层",key)}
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
   ["breeze","bird","bell","chime","crystal","warp","floor-grass-0","floor-grass-1","floor-stone-0","floor-stone-1","brook","arrival"].forEach(load);
 }
 function relative(x,z,p,yaw){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   return {pan:(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,d),d};
 }
 function update(t,p,yaw,hunt){
   if(!ctx)return;
   const water=relative(26,-8,p,yaw);
   if(beds.brook){
    const {g,p:node}=beds.brook;
    g.gain.setTargetAtTime(.64/(1+(water.d/9)**2),ctx.currentTime,.1);
    node.pan?.setTargetAtTime(water.pan*.9,ctx.currentTime,.08);
   }
   if(t>=birdAt){birdAt=t+9+Math.random()*11;play("bird",.145,relative(-8,0,p,yaw).pan)}
   if(hunt&&t>=scintAt){
    scintAt=t+3.65;
    for(let i=0;i<3;i++){
     const [x,z]=SkyWorld.markers[5+i],r=relative(x,z,p,yaw);
     if(r.d<17)tone([0,1,3][i],i*.57,r.pan,.65/(1+(r.d/7)**2),1.05);
    }
   }
 }
 return {tone,play,apply,cancel,update,relative,ok:!!ctx,
   resume:()=>ctx?.resume().catch(()=>{}),stop:()=>ctx?.suspend().catch(()=>{}),
   duck:v=>{duck=v;apply()},
   phrase(notes,interval=.43){notes.forEach((n,i)=>tone(n,.06+i*interval,0,.88,1.38))},
   chime(final=false){
     play(final?"bell":"chime",.56);
     (final?[-4,0,2,3,5,6,7]:[0,2,3]).forEach((n,i)=>tone(n,i*(final?.23:.12),0,.8,2.64));
   }
 };
};
