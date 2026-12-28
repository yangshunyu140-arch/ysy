"use strict";
// The Dawn Coast follows its own sun, wind and wave cycle.
window.makeCoast=function({T,scene,low,lands,markers,batch,box,cy,beam,ring,flare,V,obstacles,garden}){
 const tau=Math.PI*2,rng=SkyArt.rng(1452),x0=1024,pearl=0xfff4d9,aqua=0x087f91,navy=0x17445d,gold=0xeaa94a,rose=0xed4f39;
 const group=new T.Group();group.position.x=x0;scene.add(group);
 const water=new T.Mesh(new T.CircleGeometry(174,80),new T.ShaderMaterial({
   uniforms:{clock:garden.time},vertexShader:`varying vec2 xy;
   void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 xy;uniform float clock;
    void main(){
      float a=xy.x+.47*sin(1.64*xy.y+clock),b=xy.y+.4*cos(.82*xy.x-clock*.68);
      float c=sin(a*.63+b*1.4-clock)+sin(b*2.75+clock*1.8)+.6*sin(5.34*b-.4*a);
      float d=length(xy);
      vec3 sea=mix(vec3(.017,.47,.56),vec3(.018,.21,.41),.58+.39*cos(b*.16-a*.09));
      sea+=vec3(.05,.19,.16)*smoothstep(1.,2.75,c);
      sea+=vec3(1.,.64,.27)*exp(-abs(a-.36*b)*.14)*smoothstep(.31,1.9,c);
      sea=mix(sea,vec3(.99,.72,.53),smoothstep(33.,146.,d));
      gl_FragColor=vec4(sea,1.);
      #include <colorspace_fragment>
    }`}));
 water.rotation.x=-Math.PI/2;water.position.y=-4.3;group.add(water);
 for(let i=0;i<53;i++){
   const a=i*2.4,d=47+rng()*79,h=4+rng()*25,x=x0+Math.sin(a)*d,z=-12+Math.cos(a)*d;
   if(Math.abs(x-x0)<18)continue;
   batch("block",x,-5,z,4+rng()*6,h,5+rng()*6,i%2?0x548398:0x426483,"rock",.14,a);
   batch("block",x+.47,h*.78-5,z,4,h*.24,4,0x5bba8b,"moss",0,a);
 }
 function sail(x,y,z,h,spin,s){
  const pole=(u,v,w)=>V(x+u*Math.cos(spin)+w*Math.sin(spin),y+v,z-u*Math.sin(spin)+w*Math.cos(spin));
  cy(x,y+h*.5,z,.058,h,navy,"rod");
  beam(pole(-.16,h*.85,0),pole(s*h*.41,h*.85,0),.046,gold);
  beam(pole(0,h*.22,0),pole(s*.41*h,h*.29,0),.046,gold);
  const p=[],uv=[],ix=[];
  for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){
    const u=i/8,v=j/8,k=j*9+i;
    p.push(...pole(s*h*(.022+u*(.364-.14*Math.sin(v*Math.PI))),h*(.85-.629*v+.06*v*u),h*.117*Math.sin(v*Math.PI)*(1-.57*u)).toArray());
    uv.push(u,v);if(i<8&&j<8)ix.push(k,k+1,k+9,k+1,k+10,k+9);
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const m=new T.Mesh(g,canvasMat);m.position.x=-x0;group.add(m);obstacles.push([x,z,.12]);
 }
 const print=SkyArt.canvas(256,384,(c,w,h)=>{
    c.fillStyle="#fff6d7";c.fillRect(0,0,w,h);
    c.fillStyle="#118b9c";c.fillRect(0,11,w,59);c.fillRect(0,h-50,w,41);
    c.strokeStyle="#e6a353";c.lineWidth=9;c.strokeRect(6,5,w-12,h-10);
    c.translate(128,193);
    for(let i=0;i<8;i++){c.rotate(tau/8);SkyArt.line(c,[[0,20],[15,38],[0,i%2?70:92],[-15,38],[0,20]],i%2?"#1595a7":"#ed6d42",6)}
    SkyArt.oval(c,0,0,16,16,0,"#ffb446");
 });
 const canvasMat=new T.MeshBasicMaterial({map:print,side:T.DoubleSide});
 const beacons=[];
 for(let id=8;id<=10;id++){
  const {x,y,z,r}=lands[id],k=id-8;
  for(const s of [-1,1]){
    sail(x+s*(r-.91),y,z+.5,6.8+k,.32*s,-s);
    sail(x+s*5.42,y,z-6.67,5.7+k,-.52*s,s);
    for(let i=0;i<14;i++){
     const a=i*.196+.29,xx=x+s*(r-.68)*Math.sin(a),zz=z+(r-.68)*Math.cos(a);
     if(Math.abs(xx-x)<3.3)continue;
     const h=.79+rng()*1.67,c=i%3===0?0xe55463:0xff8760;
     cy(xx,y+.07,zz,.68,.18,0xc7af8c,"cap","moss");
     for(let j=0;j<4;j++){
       const angle=i*2.4+j*1.75,w=V(.25*Math.sin(angle),0,.26*Math.cos(angle));
       const at=V(xx,y+.14,zz),b=at.clone().add(w).add(V(0,h*(.32+j*.13),0));
       beam(at,b,.086,c);
       beam(b.clone().lerp(at,.47),b.clone().add(w.clone().multiplyScalar(1.65)),.06,c);
       batch("bud",b.x,b.y,b.z,.116,.15,.116,j%2?0xffd886:0x9ffff4,"shine");
     }
    }
  }
  for(const s of [-1,1]){
   const px=x+s*3.45,pz=z+5.1;
   cy(px,y+1.9,pz,.215,3.8,pearl);cy(px,y+3.74,pz,.31,.178,gold);cy(px,y+.19,pz,.46,.39,navy,"cap");
   cy(px,y+4.28,pz,.38,.94,aqua,"spire");obstacles.push([px,pz,.3]);
  }
  batch("arch",x,y+3.53,z+5.1,3.44,2.16,3.44,pearl);
  batch("archTrim",x,y+3.53,z+5.1,3.47,2.19,3.56,gold,"plain");
  for(let j=0;j<7;j++){
    const h=.22+Math.abs(j-3)*.19;
    cy(x+(j-3)*.42,y+5.51-h*.5,z+5.1,.043,h,gold,"rod");
    batch("bud",x+(j-3)*.42,y+5.47-h,z+5.1,.095,.166,.095,0xffed92,"shine");
  }
  const [a,b]=markers[11+k];
  cy(a,y+.195,b,1.25,.24,navy,"drum");cy(a,y+.33,b,1.22,.084,gold,"drum");
  ring(a,y+.37,b,1.19,pearl);
  const f=flare(a,y+2.36,b,0xffde6d,2.5);beacons.push(f);
  if(k===1){
    for(let i=-4;i<=4;i++){
     const h=2+Math.abs(i)*.53,xx=x+i*.415;
     cy(xx,y+.43+h*.5,b,.196,h,i%2?navy:aqua);
     for(const v of [.45,.65,h+.32,h+.41])cy(xx,y+v,b,.214,.08,gold);
     cy(xx,y+h+.458,b,.15,.012,0x173145);
    }
  }
 }
 for(const n of [11,14,15,16]){
   const [x,z]=markers[n],y=1.6,s=n===11?1.21:.74;
   cy(x,y+.55,z,s*.47,.59,pearl,"cap");
   for(let i=0;i<=14;i++){
    const a=i/14*3.95-1.976;
    beam(V(x,y+.77,z),V(x+Math.sin(a)*s*.87,y+.77+(Math.cos(a)+.77)*s,z-.159*Math.cos(a)),s*.144,i%2?pearl:n===14?0xf97477:n===16?0x219fa8:gold,"cap");
   }
   batch("bud",x,y+1.1,z+.24,.33,.33,.33,n===11?0x91ffff:0xffe29c,"shine");
   obstacles.push([x,z,.47*s]);
 }
 // Spiral lighthouse, Fresnel lantern and animated sweep.
 const by=6.4,bz=-55;
 cy(x0,by+.35,bz,3.7,.73,navy,"drum");
 for(let i=0;i<8;i++){
  const r=2.52-i*.129;
  cy(x0,by+1.54+1.58*i,bz,r,1.65,i%2?pearl:rose,"drum");
  cy(x0,by+2.349+1.58*i,bz,r+.035,.08,gold,"drum");
  for(let j=0;j<6;j++){
    const a=j*tau/6;
    box(x0+Math.sin(a)*r,by+1.47+i*1.58,bz+r*Math.cos(a),.42,.82,.085,navy,a);
  }
 }
 obstacles.push([x0,bz,2.64]);cy(x0,by+13.47,bz,2.41,.42,navy,"drum");
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  cy(x0+Math.sin(a)*1.67,by+14.71,bz+Math.cos(a)*1.67,.056,2.09,gold);
 }
 cy(x0,by+14.8,bz,1.45,2.15,0xffc968,"drum","shine");
 cy(x0,by+16.75,bz,2.44,2.43,aqua,"spire");cy(x0,by+18.19,bz,.06,2,gold);
 const beacon=flare(x0,by+14.8,bz+1.24,0xffdf79,9);
 for(let i=0;i<3;i++)ring(x0,by+2.4,-46,1.14+.26*i,gold,false);
 cy(x0,by+1.33,-46,.08,1.77,navy);
 batch("bud",x0,by+2.31,-46,.67,.96,.67,0xffcd53,"shine");
 const ray=new T.Mesh(new T.ConeGeometry(4.2,36,24,1,true),new T.MeshBasicMaterial({color:0xffeba6,transparent:true,opacity:.115,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
 const pivot=new T.Group();pivot.position.set(0,by+14.78,bz);pivot.add(ray);group.add(pivot);ray.position.x=18;ray.rotation.z=Math.PI/2;

 // A blue star whale. Its spine bends along its length, with separate articulated flukes and flippers.
 const whale=new T.Group();group.add(whale);
 const blue=0x205e8b;
 const positions=[],colors=[],ix=[];
 const contour=new T.CatmullRomCurve3([[-5.5,.02,.01],[-5,.34,.41],[-4.32,.26,1.12],[-3.2,.13,1.71],[-1.66,0,2.04],[.6,0,1.84],[2.8,-.13,1.06],[5,0,.48],[6.1,.13,.26],[6.57,.15,.01]].map(a=>V(...a)));
 for(let j=0;j<=42;j++){
  const q=contour.getPoint(j/42),x=q.x;
  for(let i=0;i<=24;i++){
    const a=i*tau/24,y=Math.cos(a),k=j*25+i;
    positions.push(x,q.y+y*q.z*.81,Math.sin(a)*q.z);
    const c=new T.Color(y<-.25?0xe5fff6:blue).lerp(new T.Color(0x61eeed),y>=-.25?Math.pow(1-Math.abs(y),2)*.91:.13);
    if(y<-.25&&i%2===0)c.multiplyScalar(.75);
    if(y>.05&&rng()<.107)c.set(0xf8edcb);
    colors.push(c.r,c.g,c.b);
    if(i<24&&j<42)ix.push(k,k+1,k+25,k+1,k+26,k+25);
  }
 }
 const body=new T.BufferGeometry();body.setAttribute("position",new T.Float32BufferAttribute(positions,3));body.setAttribute("color",new T.Float32BufferAttribute(colors,3));
 body.setIndex(ix);body.computeVertexNormals();
 const skin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const clock={value:0};skin.onBeforeCompile=shader=>{
   shader.uniforms.wave=clock;
   shader.vertexShader="uniform float wave;\n"+shader.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   transformed.y+=1.1*pow(max(0.,position.x/6.57),2.)*sin(wave-position.x*.17);`);
 };
 whale.add(new T.Mesh(body,skin));
 const tail=new T.Group();whale.add(tail);tail.position.x=6.31;
 const fins=[];
 function ell(o,x,y,z,w,h,d,col,glow=0){
  const b=new T.Mesh(new T.SphereGeometry(1,18,10),new T.MeshLambertMaterial({color:col,emissive:glow}));
  b.position.set(x,y,z);b.scale.set(w,h,d);o.add(b);return b;
 }
 for(const s of [-1,1]){
   ell(whale,-3.83,.065,1.355*s,.18,.16,.168,0x071625);
   ell(whale,-3.87,.118,1.49*s,.048,.046,.046,0xfff3c4,0xffd969);
   const fin=new T.Group();whale.add(fin);fin.position.set(-1.52,-.43,1.46*s);fins.push(fin);
   ell(fin,.94,-.11,1.6*s,.64,.16,2.23,0x187fa0).rotation.y=.61*s;
   ell(fin,1.74,-.11,2.61*s,.35,.145,1.12,0x85f2f6).rotation.y=.75*s;
   ell(tail,.78,0,1.13*s,.67,.16,1.72,blue).rotation.y=.61*s;
   for(let j=0;j<8;j++)ell(whale,-2.45+j*.49,.64+.12*Math.sin(j),s*(1.87-.043*j),.078,.078,.079,0xffe9b6,0xdc8e22);
 }
 const calf=whale.clone();group.add(calf);
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(.045,5,4),new T.MeshBasicMaterial({color:0xd2fffe}),low?66:150);
 bubbles.frustumCulled=false;group.add(bubbles);const m=new T.Matrix4();
 function update(t,camera,state){
  group.visible=camera.position.x>780;
  if(!group.visible)return;
  const step=state.coast||0,home=step===3;
  beacons.forEach((f,i)=>{f.material.opacity=step>i?.54:.21+.17*Math.sin(t*2.3+i);f.material.color.set(step>i?0x44ffeb:0xffd464)});
  pivot.rotation.y=.44*t;ray.visible=home;beacon.material.opacity=home?.9:.42;
  clock.value=t*2.1;tail.position.y=.14+Math.sin(t*2.1-1.09);tail.rotation.z=.33*Math.sin(t*2.1-1.18);
  fins.forEach((f,j)=>f.rotation.x=(j?1:-1)*(.23+.46*Math.sin(t*1.55)));
  const a=t*.172,angle=home?a:a-.51;
  whale.position.set((home?13:18)*Math.sin(angle),home?13.9+1.9*Math.sin(t):15.37+.59*Math.sin(t),home?-49+9*Math.cos(a):-6+18*Math.cos(angle));
  whale.rotation.y=Math.PI+angle;whale.rotation.z=.094*Math.sin(t*1.7);
  whale.scale.setScalar(home?1.04:1.21);
  calf.position.copy(whale.position);calf.position.x-=7.27*Math.cos(angle);calf.position.y+=1.41*Math.sin(1.2*t)-1.25;calf.position.z+=7.27*Math.sin(angle)-3.1;
  calf.rotation.copy(whale.rotation);calf.scale.setScalar(.55);
  calf.children[1].position.y=tail.position.y;calf.children[1].rotation.z=tail.rotation.z;
  calf.children[4].rotation.x=fins[0].rotation.x;calf.children[17].rotation.x=fins[1].rotation.x;
  for(let i=0;i<bubbles.count;i++){
   const k=(i*7.483+t*.95)%11;
   m.makeTranslation(15*Math.sin(4.81*i)+.52*Math.sin(k*.7),k+camera.position.y-5,camera.position.z-7+14*Math.cos(i*1.33));
   bubbles.setMatrixAt(i,m);
  }
  bubbles.instanceMatrix.needsUpdate=true;
 }
 return {update,whale};
};


window.coastalQuest=function({k,S,A,btn,open,close,save,clear,after,finish,tip}){
 const $=s=>document.querySelector(s),names=["上行","下行","先升后降"];
 const play=j=>{A.cancel();A.whale(j)};
 const panel=(tag,title,content)=>open("melody","第 三 章　·　"+tag,title,content);
 if(k===11||k>=14){
  if(k===11){
   S.seeking=true;save();
   panel("旋 贝 滩","纸鹤里的鲸鸣",`<p>纸鹤在浪尖展开。小鲸被大雾冲散了，只有一只海螺记得它母亲的声音。</p><p>记住这声鲸鸣的高低走向，走到西、北、东三只海螺旁，听一听哪只和它相同。</p>
    <div class="options">${btn("again","重听鲸鸣")}${btn("assist","显示走向")}${btn("seek","去寻找","gilt")}</div><p id="review"></p>`);
   $("#again").onclick=()=>play(S.call);$("#assist").onclick=()=>$("#review").textContent="鲸鸣 · "+names[S.call];
   $("#seek").onclick=()=>{close();tip("寻找其他海螺，点「聆听」重听鲸鸣",4)};play(S.call);return;
  }
  if(!S.seeking&&!S.coast){tip("先听引潮螺里的鲸鸣");return}
  const j=k-14;
  panel("听 声 寻 螺",SkyWorld.markers[k][2],`<p>现在听到的是海螺里的声音。它和小鲸在寻找的声音一样吗？</p>
    <div class="options">${btn("again","听海螺")}${btn("wanted","听鲸鸣")}${btn("assist","走向提示")}</div>
    <p id="review"></p><div class="options">${btn("moveOn","再找找")}${btn("choose","就是它","gilt")}</div>`);
  $("#moveOn").onclick=close;$("#again").onclick=()=>play(j);$("#wanted").onclick=()=>play(S.call);
  $("#assist").onclick=()=>$("#review").textContent="鲸鸣 "+names[S.call]+"　·　海螺 "+names[j];
  $("#choose").onclick=()=>{
    if(S.call===j){S.seeking=false;finish(0)}
    else $("#review").textContent="这只是"+names[j]+"，去其他岸边听听。";
  };play(j);return;
 }
 if(k===12){
  const target=[[0,2,4],[1,2,3],[0,1,3]][S.call],v=target.map((n,j)=>(n+2+j)%5),labels=["宫","商","角","徵","羽"];
  panel("风 帆 礁","调准潮汐风琴",`<p>三根音管吹乱了。听示范的三个音，依次轻触音管升高一音，过了羽会回到宫。让和声与示范一致。</p>
   <div class="pads pipes">${v.map((_,i)=>`<button class="pad" data-pipe="${i}"></button>`).join("")}</div>
   <div class="options">${btn("again","示范")}${btn("mine","我的和声")}${btn("assist","音高提示")}</div>
   <p id="review"></p>${btn("tune","确认和声","gilt")}`);
  const sound=notes=>{A.cancel();notes.forEach((x,i)=>{A.strike(x,i*.39);A.strike(x,1.45)})};
  function paint(){v.forEach((n,i)=>{const el=$('[data-pipe="'+i+'"]');el.textContent=(i+1)+" · "+labels[n];el.style.setProperty("--n",n)})}
  v.forEach((_,i)=>$('[data-pipe="'+i+'"]').onclick=()=>{A.cancel();v[i]=(v[i]+1)%5;A.strike(v[i]);paint()});
  $("#again").onclick=()=>sound(target);$("#mine").onclick=()=>sound(v);
  $("#assist").onclick=()=>$("#review").textContent="示范　"+target.map(t=>labels[t]).join("　");
  $("#tune").onclick=()=>{
   const d=v.findIndex((q,i)=>q!==target[i]);
   if(d===-1)finish(1);else $("#review").textContent="第 "+(d+1)+" 根音管偏"+(v[d]>target[d]?"高":"低")+"，再听一次。";
  };paint();sound(target);return;
 }
 // The beacon ticks on an audio clock. Eight hits can be recovered without restarting the chapter.
 let start=-1,hits=0,loose=false,used=new Set(),running=false;
 const beat=710;
 panel("白 昼 塔","把光送到海面",`<p>光圈收进金环时，轻触灯芯或按 1。前两拍示范，随后八拍中点亮六次，就能唤回鲸群。</p>
  <button class="pad" id="beacon"><i></i><b>✦</b></button>
  <p id="review">准备好后点「开始」</p><div class="options">${btn("assist","辅助节拍")}${btn("again","开始","gilt")}</div>`);
 const msg=x=>$("#review").textContent=x;
 const startBeat=()=>{
  clear();A.cancel();hits=0;used.clear();running=true;$("#again").textContent="重新开始";
  start=performance.now()+beat*3;
  for(let i=-2;i<8;i++){
   const delay=(i+3)*beat;A.strike(i<0?0:1,delay/1000,true);
   after(delay-600,()=>{
     const el=$("#beacon i");el.getAnimations().forEach(x=>x.cancel());
     el.animate([{transform:"scale(1.85)",opacity:0},{opacity:1,offset:.52},{transform:"scale(1)",opacity:.94,offset:.85},{transform:"scale(.82)",opacity:0}],706);
     if(i<0)msg("听示范　"+(2+i)+" / 2");else if(i===0)msg("轮到你了");
   });
  }
  after(beat*10+435,()=>{
    running=false;
    if(hits>=6)finish(2,hits);else msg("已点亮 "+hits+" / 8　·　可以打开辅助重试");
  });
 };
 $("#assist").onclick=()=>{loose=!loose;$("#assist").textContent=loose?"恢复标准":"辅助节拍";msg(loose?"辅助已开，每拍内点击一次即可":"已恢复标准判定")};
 $("#again").onclick=startBeat;
 $("#beacon").onclick=()=>{
   if(!running){startBeat();return}
   const delta=performance.now()-start,j=Math.round(delta/beat);
   if(j<0||j>7||used.has(j))return;
   if(Math.abs(delta-j*beat)>(loose?360:185)){msg("稍等光圈收拢");return}
   used.add(j);hits++;A.strike([0,2,3,4,2,1,2,4][j]);
   $("#beacon").animate([{background:"#fff5b5",color:"#085b75"},{background:"#075679"}],295);msg("灯火　"+hits+" / 8");
 };
};
