"use strict";
// Draw reusable foliage, embroidery and stone detail on the device once, then instance them in 3D.
window.SkyArt=(()=>{
 const T=THREE,pi=Math.PI,tau=2*pi;
 function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
 function canvas(w,h,paint){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const g=c.getContext("2d");paint(g,w,h,rng(8427));
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
 }
 function oval(g,x,y,w,h,a,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill();
 }
 function line(g,pts,c,l=1){
  g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(...pts[0]);
  pts.slice(1).forEach(p=>g.lineTo(...p));g.stroke();
 }
 function spray(pink){
  const colors=pink?["#a04d6b","#b25678","#d57b8b","#f78eac","#ffa6bc","#ffd2d7","#ffe5e7","#fff4e6"]:
   ["#133d3a","#24483b","#427153","#62924f","#8aad4d","#bed762","#d7e776","#fff7a5"];
  return canvas(512,440,(g,w,h,r)=>{
    const nodes=[];
    for(let i=0;i<49;i++){
      const a=r()*tau,t=Math.sqrt(r()),x=256+Math.cos(a)*174*t,y=211+Math.sin(a)*131*t;
      nodes.push({x,y,shade:Math.max(0,Math.min(3,Math.floor((1-y/h)*3+r()-.3)))});
      line(g,[[255,350],[260+(x-260)*.4,270],[x,y]],"#61404a",1.6);
    }
    nodes.sort((a,b)=>b.y-a.y);
    for(const {x,y,shade} of nodes){
      for(let i=0;i<130;i++){
        const a=r()*tau,n=Math.sqrt(r()),dx=Math.cos(a)*n*64,dy=Math.sin(a)*n*48;
        const q=shade+Math.floor(1.35-1.16*dy/48+r()*2.26);
        const color=colors[Math.min(7,q)];
        oval(g,x+dx,y+dy,5+r()*8,2+r()*4,a*.6+r()*.52,color);
        if(pink&&i%3===0){
          for(let k=0;k<5;k++)oval(g,x+dx+Math.sin(k*1.257)*3,y+dy+Math.cos(k*1.257)*3,3.4,2.25,pi/2-k*1.257,colors[Math.min(7,q+1)]);
          oval(g,x+dx,y+dy,1.6,1.6,0,"#ffbc75");
        }
      }
    }
  })
 }
 function thicket(){
  return canvas(256,170,(g,w,h,r)=>{
   for(let i=0;i<170;i++){
    const x=r()*256,k=24+r()*117,dx=(r()-.5)*74;
    const q=g.createLinearGradient(0,h,0,h-k);
    q.addColorStop(0,"#124236");q.addColorStop(.55,i%2?"#729442":"#7ea83a");q.addColorStop(1,i%3?"#e2f899":"#b7e955");
    g.fillStyle=q;g.beginPath();g.moveTo(x-3,h);g.quadraticCurveTo(x-4,h-k*.47,x+dx,h-k);
    g.quadraticCurveTo(x+5,h-k*.4,x+5,h);g.fill();
    if(i%15===0)for(let j=0;j<5;j++)oval(g,x+dx+Math.cos(j*1.257)*4,h-k+Math.sin(j*1.257)*4,4.1,2.5,j*1.257,i%2?"#ffedaa":"#fff9e8");
   }
  });
 }
 function wildflowers(){
  return canvas(256,256,(c,w,h,r)=>{
   for(let i=0;i<8;i++){
    const x=27+204*r(),y=40+r()*92;
    line(c,[[94+65*r(),260],[x-7,(260+y)/2],[x,y]],"#699049",2.6);
    for(let j=0;j<5;j++){
      const a=j%2?1:-1;
      oval(c,x+a*(10+r()*4)-4,y+37+j*18,19,5,-.58*a,j%3?"#a8bc55":"#75af4a");
    }
    c.save();c.translate(x,y);c.rotate(.48-r());c.scale(1,.48+r()*.46);
    const n=5+i%3;
    for(let j=0;j<n;j++){
     const a=tau*j/n;
     oval(c,Math.cos(a)*12,Math.sin(a)*12,14,8,a,["#ffe2ed","#fdacb9","#fffaf3","#e3e0ff"][i%4]);
     line(c,[[0,0],[Math.cos(a)*17,Math.sin(a)*17]],"#c855754d",2);
    }
    oval(c,0,0,7,7,0,"#ffb62f");oval(c,0,-2,4,4,0,"#fff491");c.restore();
   }
  });
 }
 function paper(){
  return canvas(512,192,(c,w,h,r)=>{
   const g=c.createLinearGradient(0,0,0,h);
   for(const [x,t] of [[0,"#94331c"],[.16,"#ff8936"],[.46,"#fff8b9"],[.66,"#ffcb61"],[.91,"#ea581e"],[1,"#842215"]])g.addColorStop(x,t);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=6){c.fillStyle="#a52c1238";c.fillRect(0,y,w,1.6)}
   for(let j=0;j<16;j++){
    const x=j*w/16;
    line(c,[[x,0],[x,h]],"#7f2b235c",2);
    for(const y of [16,h-16])line(c,[[x-16,y],[x,y+9],[x+16,y],[x,y-9],[x-16,y]],"#ffe190cd",2.4);
    if(j%4===2){
     c.save();c.translate(x,100);
     for(let a=0;a<8;a++){
      c.rotate(pi/4);line(c,[[0,-40],[8,-22],[0,-8],[-8,-22],[0,-40]],"#ad352694",2.5);
     }
     oval(c,0,0,7,7,0,"#ca521d");c.restore();
    }
   }
   for(let j=0;j<1500;j++){c.fillStyle="#6b313323";c.fillRect(r()*w,r()*h,3,1)}
  });
 }
 function paving(){
  return canvas(768,768,(g,w,h,r)=>{
    g.fillStyle="#655653";g.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
     const x=i*192+(j%2)*96,y=j*96;
     const v=Math.floor(r()*18);
     g.fillStyle="#fff3d8";g.fillRect(x+1,y+1,190,94);
     g.fillStyle="rgb("+(192+v)+","+(177+v)+","+(153+v)+")";g.fillRect(x+2,y+3,189,93);
     for(let k=0;k<43;k++)oval(g,x+r()*192,y+r()*96,2+r()*15,.3+r()*3,r(),r()>.6?"#89777017":"#fff3c91e");
     if(r()<.18)line(g,[[x+13,y],[x+19,y+12],[x+16,y+18],[x+29,y+38]],"#54423966");
    }
    for(let i=0;i<18000;i++){g.fillStyle=i%2?"#70523c28":"#fffdea48";g.fillRect(r()*w,r()*h,1.8,1.8)}
  });
 }
 function silk(){
  return canvas(512,512,(c,w,h,r)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#194d65");g.addColorStop(.66,"#124575");g.addColorStop(1,"#09162e");c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<15;i++){
     const x=512*i/14,H=310*Math.pow(Math.cos(.94*i),2);
     const stripe=c.createLinearGradient(x-26,0,x+37,0);stripe.addColorStop(0,"#91e9ff00");stripe.addColorStop(.45,"#80d8f821");stripe.addColorStop(.9,"#01204315");
     c.fillStyle=stripe;c.fillRect(x-26,0,62,510);
     line(c,[[x,0],[x,H*.58],[x+10,H*.68],[x,H]],"#f0d39932",1.8);
    }
    c.translate(256,225);
    for(const sign of [-1,1]){
     c.save();c.scale(sign,1);
     for(let n=0;n<5;n++)line(c,[[13,25+n*11],[98+n*20,-62+n*17],[75+n*22,10+n*11],[29,70+n*9]],n===0?"#ffd382":"#9cc4bf",n?2:4);
     line(c,[[5,-108],[52,26],[5,155],[20,45],[3,29],[22,14],[3,-58]],"#f5d692",3);
     line(c,[[0,200],[154,116],[222,-111],[239,152],[178,173],[138,142],[0,226]],"#ebc989",5);
     for(let i=0;i<43;i++){
      const x=r()*224,y=r()*394-207;
      if(x>98)oval(c,x,y,1.45,2+r()*4,0,"#ffde99");
     }
     c.restore();
    }
    for(let i=0;i<22;i++){
      const x=i*24-250;
      line(c,[[x,227],[x+12,243],[x+24,227]],"#dcb46c",2);
    }
  });
 }
 function surfaces({mats,tex,low}){
  const time={value:0};
  function blades(map,amp,base){
   const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.43,forceSinglePass:true});
   mat.onBeforeCompile=shader=>{
    shader.uniforms.breezeTime=time;
    shader.vertexShader="uniform float breezeTime;\\n".replace("\\n","\n")+shader.vertexShader.replace("#include <begin_vertex>",
     `#include <begin_vertex>
      vec3 anchor=instanceMatrix[3].xyz;
      float sway=sin(breezeTime*1.7+anchor.x*0.82+anchor.z*.53)+.37*sin(breezeTime*2.4-anchor.x*1.14);
      transformed.x+=sway*${amp}*pow(uv.y,2.);
      transformed.y+=${base}*sway*sin(uv.x*3.1416);`);
   };
   mat.customProgramCacheKey=()=>"wind"+amp;
   return mat;
  }
  const stone=paving();stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(1,3.3);
  const round=stone.clone();round.repeat.set(1.55,1.55);round.needsUpdate=true;
  const lit=(p)=>new T.MeshLambertMaterial(p);
  mats.tile=lit({map:stone,bumpMap:low?null:stone,bumpScale:.029});mats.court=lit({map:round,bumpMap:low?null:round,bumpScale:.015});
  mats.bark=lit({map:tex("bark",1.4),emissive:0x160d16});
  mats.moss=lit({map:tex("plaster",2),emissive:0x2b2321});
  mats.wood=lit({map:tex("bark",1),emissive:0x2b1110});
  mats.paper=new T.MeshBasicMaterial({map:paper()});
  mats.wild=blades(wildflowers(),.062,.007);
  mats.bloom=blades(spray(true),.024,.009);
  mats.pine=blades(spray(false),.025,.012);mats.arbor=blades(thicket(),.13,.012);
  mats.lawn.emissive.set(0x1c3b1e);
  // World-space leaf occlusion. A single repeating tile moves with the canopy, even without shadow maps.
  const dapple=canvas(512,512,(g,w,h,random)=>{
    g.fillStyle="white";g.fillRect(0,0,w,h);
    for(let j=0;j<48;j++){
     const x=random()*w,y=random()*h,r=18+random()*49;
     const pattern=Array.from({length:32},()=>[(random()-.5)*r*2.53,(random()-.5)*r*2.08,4+random()*13,random()*pi]);
     for(const u of [-512,0,512])for(const v of [-512,0,512]){
       if(x+u< -92||x+u>604||y+v< -92||y+v>604)continue;
       const f=g.createRadialGradient(x+u,y+v,0,x+u,y+v,r);
       f.addColorStop(0,"#15132095");f.addColorStop(1,"#29204100");
       oval(g,x+u,y+v,r,r,0,f);
       for(const [dx,dy,l,a] of pattern)oval(g,x+u+dx,y+v+dy,l,l*.47,a,"#1a203537");
     }
    }
  });
  dapple.wrapS=dapple.wrapT=T.RepeatWrapping;
  for(const k of ["tile","court","lawn","bark"]){
    const material=mats[k];
    material.onBeforeCompile=shader=>{
      shader.uniforms.canopy={value:dapple};shader.uniforms.breezeTime=time;
      shader.vertexShader="varying vec3 stagePoint;\n"+shader.vertexShader.replace("#include <project_vertex>",`
        #include <project_vertex>
        #ifdef USE_INSTANCING
          stagePoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #else
          stagePoint=(modelMatrix*vec4(transformed,1.)).xyz;
        #endif
        `);
      shader.fragmentShader="varying vec3 stagePoint; uniform sampler2D canopy; uniform float breezeTime;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
        vec2 pos=stagePoint.xz+vec2(-.6,.4)*stagePoint.y;
        vec2 drift=.006*vec2(sin(breezeTime*.86+pos.y*.42),cos(breezeTime*.52+pos.x*.27));
        float veil=texture2D(canopy,pos*.084+drift,1.0).r;
        float light=smoothstep(.055,.88,veil);
        float moon=step(265.,stagePoint.x)*(1.-step(767.,stagePoint.x));
        outgoingLight*=mix(vec3(.56,.66,.84),vec3(1.10,1.058,1.),light);
        outgoingLight+=vec3(.052,.032,.012)*light*(1.-moon);
        #include <opaque_fragment>`);
    };
    material.customProgramCacheKey=()=>"canopy";
  }
  const dark=canvas(128,128,(c)=>{
   const radial=c.createRadialGradient(64,64,1,64,64,64);
   radial.addColorStop(0,"#ffffffd4");radial.addColorStop(.57,"#ffffff65");radial.addColorStop(1,"#ffffff00");
   c.fillStyle=radial;c.fillRect(0,0,128,128);
  });
  mats.shade=new T.MeshBasicMaterial({map:dark,transparent:true,opacity:.64,depthWrite:false});
  mats.fire=new T.MeshBasicMaterial({map:dark,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  return {time,soft:dark};
 }
 return {surfaces,rng,canvas,silk,oval,line};
})();
