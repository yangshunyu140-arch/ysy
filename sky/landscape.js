"use strict";
// The entire stage, including the menus, lives in a single landscape coordinate system.
window.SkyScreen=(()=>{
 const app=document.querySelector("#app"),doc=document,root=doc.documentElement;
 const touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0;
 const embedded=window.parent!==window;
 let width=0,height=0,scale=1,turn=false,tx=0,ty=0;
 let lockRequested=false,frame=0,side=1;
 const directionKey="soundframe.sky.landscape";
 try{if(localStorage.getItem(directionKey)==="-1")side=-1}catch{}
 const legacy=!CSS.supports("container-type","size");
 const full=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement);
 const installed=()=>matchMedia("(display-mode: fullscreen)").matches||matchMedia("(display-mode: standalone)").matches;
 function fit(){
   const w=innerWidth,h=innerHeight;
   if(!w||!h)return;
   // A tall touch viewport gets the same stage rotated clockwise. Keep desktop windows upright.
   turn=touch&&h>w;
   const long=turn?h:w,short=Math.min(turn?w:h,long*.75);
   scale=legacy?Math.min(1,long/830,short/495):Math.min(1,long/600,short/315);
   width=Math.round(long/scale);height=Math.round(short/scale);
   tx=turn?(w+side*height*scale)*.5:(w-width*scale)*.5;
   ty=turn?(h-side*width*scale)*.5:(h-height*scale)*.5;
   app.style.width=width+"px";app.style.height=height+"px";
   app.style.transform="translate("+tx+"px,"+ty+"px) rotate("+(turn?side*90:0)+"deg) scale("+scale+")";
   app.classList.toggle("turned",turn);
   app.classList.toggle("reversed",turn&&side<0);
   doc.querySelector("#flip").hidden=!turn;
   app.classList.toggle("compact",height<=540);
   app.dataset.screen=turn?"rotated":"landscape";
   app.style.setProperty("--vw",width*.01+"px");app.style.setProperty("--vh",height*.01+"px");
   const button=document.querySelector("#fullscreen");
   if(button){
     button.hidden=!(doc.fullscreenEnabled||doc.webkitFullscreenEnabled)||installed()&&!full();
     button.textContent=full()?"退出全屏":"全屏";
     button.setAttribute("aria-pressed",String(full()));
   }
 }
 function point(e){
   return turn?{x:side*(e.clientY-ty)/scale,y:side*(tx-e.clientX)/scale}:
     {x:(e.clientX-tx)/scale,y:(e.clientY-ty)/scale};
 }
 function delta(x,y){return turn?{x:side*y/scale,y:-side*x/scale}:{x:x/scale,y:y/scale}}
 function refresh(){
   fit();cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{fit();window.dispatchEvent(new Event("sky:resize"))});
 }
 function unlock(){
   if(lockRequested){try{screen.orientation?.unlock?.()}catch{}}
   lockRequested=false;
 }
 async function enter(force=false){
   if(!force&&(!touch||location.href.startsWith("file:///android_asset/")))return;
   try{
     if(!full()&&!installed()&&!embedded){
       const show=root.requestFullscreen||root.webkitRequestFullscreen;
       if(show)await show.call(root,{navigationUI:"hide"});
     }
   }catch{}
   try{
     if(touch&&!embedded&&screen.orientation?.lock){
       lockRequested=true;await screen.orientation.lock("landscape");
     }
   }catch{} // In-app browsers and Safari still use the landscape transform.
   refresh();
 }
 async function leave(){
   unlock();
   if(full())try{await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc)}catch{}
   refresh();
 }
 doc.querySelector("#flip").onclick=()=>{
   if(!turn)return;
   side=-side;
   try{localStorage.setItem(directionKey,String(side))}catch{}
   refresh();
 };
 doc.querySelector("#fullscreen").onclick=()=>full()?leave():enter(true);
 for(const type of ["fullscreenchange","webkitfullscreenchange"])doc.addEventListener(type,()=>{if(!full())unlock();refresh()});
 addEventListener("resize",refresh);
 addEventListener("pageshow",refresh);
 addEventListener("pagehide",unlock);
 screen.orientation?.addEventListener?.("change",refresh);
 if(touch&&installed())enter();
 fit();
 return {get width(){return width},get height(){return height},get turned(){return turn},
          get scale(){return scale},point,delta,enter,leave};
})();
