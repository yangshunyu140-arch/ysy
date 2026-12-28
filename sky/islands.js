"use strict";
window.SkyWorld=(()=>{
 const T=THREE,pi=Math.PI,tau=2*pi;
 const url=file=>window.SKY_ASSETS?.[file]||file;
 const lands=[
  {x:0,z:21,y:0,r:12,name:"风起台"},{x:0,z:-5,y:1.65,r:11,name:"引星庭"},
  {x:-26,z:-5,y:3.1,r:10,name:"落樱花庭"},{x:26,z:-5,y:3.1,r:10,name:"回音水廊"},
  {x:0,z:-35,y:4.9,r:15.2,name:"天穹城堡"},
  {x:512,z:21,y:3,r:12,name:"听风渡"},{x:512,z:-11,y:5.65,r:12,name:"悬鼓台"},{x:512,z:-47,y:10.2,r:16,name:"照月寺"},
  {x:1024,z:21,y:1.6,r:13,name:"旋贝滩"},{x:1024,z:-11,y:3.55,r:12,name:"风帆礁"},{x:1024,z:-47,y:6.4,r:16,name:"白昼塔"}
 ];
 const links=[[0,1],[1,2],[1,3],[1,4],[5,6],[6,7],[8,9],[9,10]].map(([a,b])=>{
  const p=lands[a],q=lands[b],len=Math.hypot(q.x-p.x,q.z-p.z),x=(q.x-p.x)/len,z=(q.z-p.z)/len;
  return {x:p.x+x*(p.r-1),z:p.z+z*(p.r-1),dx:x,dz:z,length:len-p.r-q.r+2,y:p.y,rise:q.y-p.y,a,b};
 });
 const markers=[
   [0,19,"风起钟"],[-26,-7.5,"花之琴"],[26,.5,"听潮台"],[0,-24.7,"天穹门"],[0,-36,"星穹大钟"],
   [21.5,-9,"西侧水晶"],[26,-11.5,"北侧水晶"],[30.5,-9,"东侧水晶"],
   [512,18,"三方风铃"],[512,-12,"悬岩大鼓"],[512,-49,"归月古琴"],
   [1024,23,"引潮螺"],[1024,-12,"风琴阵"],[1024,-46,"归航之灯"],
   [1018,17,"西岸海螺"],[1024,14,"北岸海螺"],[1030,17,"东岸海螺"]
 ];
 const shards=[[0,25],[0,22],[7.6,17],[-6,-5.5],[-32,-3],[-22,-11],[32,-2],[22,-10],[6,-38],[517.4,22],[504,17],[506,-7],[518,-15],[502,-45],[521,-52],[1024,27],[1016,23],[1031,19],[1017,-8],[1032,-14],[1016,-42],[1033,-48],[1021,-54]];
 function surface(x,z){
  for(const b of links){
   const dx=x-b.x,dz=z-b.z,d=dx*b.dx+dz*b.dz,l=dx*b.dz-dz*b.dx;
   if(Math.abs(l)<2.13&&d>=0&&d<=b.length)
     return {y:b.y+b.rise*d/b.length,id:d<b.length/2?b.a:b.b,stone:true,top:.066};
  }
  for(let id=0;id<lands.length;id++){
    const p=lands[id],dx=Math.abs(x-p.x),dz=Math.abs(z-p.z);
    if(Math.hypot(dx,dz)<p.r-.19){
      const walk=([0,1,4,5,6,7,8,9,10].includes(id)&&dx<1.83)||(id>=1&&id<=3&&dz<1.85);
      const court=Math.hypot(dx,dz)<3.56;
      return {id,y:p.y,stone:walk||court,top:court?.10:walk?.03:0};
    }
  }
  return null;
 }
 function create(canvas,low){
  const renderer=new T.WebGLRenderer({canvas,antialias:!low,alpha:false,powerPreference:"high-performance"});
  const camera=new T.PerspectiveCamera(57,1,.09,375),scene=new T.Scene();
  const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(()=>{let j=1886;return ()=>((j=Math.imul(1664525,j)+1013904223>>>0)/4294967296)})();
  const textures=new T.TextureLoader();
  const load=(path,repeat=1)=>{
    const t=textures.load(url(path));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
    t.repeat.set(repeat,repeat);t.anisotropy=4;return t;
  };
  const tex=(name,r)=>load("../assets/materials/"+name+".webp",r);
  const sky=new T.Mesh(new T.SphereGeometry(294,64,32),new T.MeshBasicMaterial({map:load("sky.webp"),side:T.BackSide,depthWrite:false,fog:false}));
  sky.rotation.y=-.54;sky.renderOrder=-5;scene.add(sky);
  scene.background=new T.Color("#a0d7ff");scene.fog=new T.FogExp2(0xc3dff5,.0104);
  const sun=new T.DirectionalLight(0xffe1ad,2.55);sun.position.set(-31,54,22);sun.target.position.set(0,0,-5);
  scene.add(sun,sun.target,new T.HemisphereLight(0xfff7ea,0x96a2c1,1.75));
  const rim=new T.DirectionalLight(0xffdbbc,1.05);rim.position.set(15,15,-32);scene.add(rim);
  if(!low){
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;
    const sh=sun.shadow;sh.mapSize.set(1536,1536);sh.normalBias=.032;sh.bias=-.00032;
    Object.assign(sh.camera,{left:-45,right:45,bottom:-42,top:42,near:.1,far:136});sh.camera.updateProjectionMatrix();
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  }
  const lit=(p={})=>new T.MeshLambertMaterial(p),flat=p=>new T.MeshBasicMaterial(p);
  const mats={plain:lit(),tile:lit({map:tex("paving",2.8),emissive:0x867359}),lawn:lit({map:tex("grass",5),emissive:0x3c5f2b}),rock:lit({map:tex("stone",1.55)}),raw:lit({map:tex("plaster",1.4),emissive:0x665749}),shine:flat({}),leaf:lit({side:T.DoubleSide}),water:flat({transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide})};
  const garden=SkyArt.surfaces({mats,tex,low});
  const geometries=new Map(),groups={},obstacles=[];
  let moving=null;const bells=[];
  const m=new T.Object3D(),white=0xfff1d5,sand=0xd7b881,gold=0xf8b959,blue=0x156380,ink=0x213e59;
  function batch(kind,x,y,z,w,h,l,color,mat="plain",rx=0,ry=0,rz=0){
   const key=kind+"-"+mat+(x>780?"-sea":x>280?"-moon":"-sun")+(moving?("-"+moving.id):"");
   if(!groups[key])groups[key]={kind,mat,parent:moving||scene,items:[]};
   m.position.set(x,y,z);if(moving)m.position.sub(moving.position);m.scale.set(w,h,l);
   if(rx?.isQuaternion)m.quaternion.copy(rx);else m.rotation.set(rx,ry,rz,"YXZ");
   m.updateMatrix();groups[key].items.push([m.matrix.clone(),color]);
  }
  const geo={
    box:()=>new T.BoxGeometry(),pillar:()=>new T.CylinderGeometry(1,1,1,16),
    drum:()=>new T.CylinderGeometry(1,1,1,36),cap:()=>new T.CylinderGeometry(.67,1,1,12),
    taper:()=>new T.CylinderGeometry(1,.78,1,12),spire:()=>new T.ConeGeometry(1,1,12),
    rod:()=>new T.CylinderGeometry(1,1,1,6),cone:()=>new T.ConeGeometry(1,1,6),
    block:()=>new T.DodecahedronGeometry(1,0),bud:()=>new T.IcosahedronGeometry(1,0),
    ring:()=>new T.TorusGeometry(1,.031,5,40),arch:()=>new T.TorusGeometry(1,.099,6,20,pi),
    archTrim:()=>new T.TorusGeometry(1,.036,4,20,pi),plane:()=>new T.PlaneGeometry()
  };
  const box=(x,y,z,w,h,l,col,rot=0,mat="plain")=>batch("box",x,y,z,w,h,l,col,mat,0,rot);
  const cy=(x,y,z,r,h,col,kind="pillar",mat="plain")=>batch(kind,x,y,z,r,h,r,col,mat);
  function beam(a,b,r,col,kind="rod",mat="plain"){
   const v=b.clone().sub(a),mid=a.clone().lerp(b,.5),h=v.length();
   batch(kind,mid.x,mid.y,mid.z,r,h,r,col,mat,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
  }
  function ring(x,y,z,r,col,horiz=true,kind="ring"){
   batch(kind,x,y,z,r,r,r,col,"plain",horiz?pi*.5:0);
  }
  function build(){
   for(const {kind,mat,items,parent} of Object.values(groups)){
    if(!geometries.has(kind))geometries.set(kind,geo[kind]());
    const b=new T.InstancedMesh(geometries.get(kind),mats[mat],items.length);
    items.forEach(([matrix,c],i)=>{b.setMatrixAt(i,matrix);b.setColorAt(i,new T.Color(c))});
    b.receiveShadow=mat!=="water";b.castShadow=!["shine","water","leaf","lawn","tile","court","fire","shade","arbor","bloom","pine","wild","paper","lily"].includes(mat);
    b.computeBoundingSphere();parent.add(b);
   }
  }
  function shade(x,y,z,r){
    batch("plane",x+.2*r,y+.033,z-.18*r,r*2.95,r*2.67,1,0x142433,"shade",-pi/2);
  }
  function tree(x,y,z,h,pink=true,solid=true){
   if(solid){obstacles.push([x,z,h*.072]);shade(x,y,z,h*.33)}
   const trunk=0xfce4d7,b=V(x+.07*h,y+.56*h,z);
   const ankle=V(x-.024*h,y+.145*h,z+.018*h);
   beam(V(x,y-.023*h,z),ankle,.081*h,trunk,"cap","bark");
   beam(ankle.clone().add(V(0,-h*.028,0)),b,.056*h,trunk,"cap","bark");
   const treeRng=SkyArt.rng((Math.abs(3421*x+z*106)|0)+123);
   for(let i=0;i<6;i++){
    const a=i*2.399,r=i===0?.06:.23+rnd()*.16;
    const t=V(x+h*r*Math.cos(a),y+h*(i?.65+rnd()*.3:1.03),z+h*r*Math.sin(a));
    const j=b.clone().lerp(t,.55);j.y-=h*.105;
    beam(b.clone().add(V(0,-h*.12,0)),j,.033*h,trunk,"cap","bark");
    beam(j,t,.024*h,trunk,"cap","bark");
    const rr=treeRng;
    for(let k=0;k<(solid?(low?5:8):3);k++){
     const q=2.4*k+a,m=h*(.065+rr()*.118);
     const v=t.clone().add(V(m*Math.cos(q),h*(rr()-.51)*.227,m*Math.sin(q)));
     if(k%2===0&&solid)beam(j.clone().lerp(t,.33),v,.009*h,trunk,"cap","bark");
     const size=h*(.3+.23*rr()),color=v.y>t.y?0xfffef5:0xe0becb;
     batch("plane",v.x,v.y,v.z,size,size*.694,1,color,pink?"bloom":"pine",-.3-rr()*.75,.78*k+a,(rr()-.5)*.67);
    }
    if(solid&&pink){
       const leaf=SkyArt.rng(Math.abs(177*i+z*211+x*188)|0);
       for(let n=0;n<(low?2:4);n++){
         const dx=h*(leaf()-.5)*.43,dz=h*(leaf()-.5)*.45;
         const mid=t.clone().add(V(dx,-.058*h,dz)),end=mid.clone().add(V(dx*.48,-(.05+.178*leaf())*h,dz*.49));
         beam(t,mid,.006*h,trunk,"rod","bark");beam(mid,end,.003*h,trunk,"rod","bark");
         for(let m=0;m<3;m++){
           const v=mid.clone().lerp(end,m*.48),size=h*(.225-.061*m);
           batch("plane",v.x,v.y,v.z,size,.87*size,1,m===2?0xffeadd:0xefbbd4,"bloom",.05,leaf()*pi,.13*m);
         }
       }
     }
     if(solid&&i%2===0){
     const j2=V(x+h*.08,y+.22*h,z),base=V(x+h*.21*Math.cos(a),y-.05,z+h*.21*Math.sin(a));
     beam(base,j2,.04*h,trunk,"rod","bark");
    }
   }
  }
  function column(x,y,z,h,r){
   cy(x,y+h*.5,z,r,h,white,"cap");
   for(const [k,s,c] of [[0,1.44,sand],[.1,1.22,white],[.88,1,gold],[.98,1.43,white],[1.01,1.3,gold]])cy(x,y+h*k,z,r*s,r*.48,c);
  }
  function flag(x,y,z,h,color){
    cy(x,y+h/2,z,.048,h,oldGold,"rod");cy(x,y+h+.16,z,.113,.44,gold,"cone");
    box(x+.51,y+h-.1,z,1.18,.057,.065,gold);
    box(x+.54,y+h-1.103,z,.84,1.99,.05,color);
    for(const dx of [.154,.934])box(x+dx,y+h-1.1,z+.031,.025,1.99,.026,gold);
    box(x+.54,y+h-1.07,z+.041,.29,.29,.04,gold,0);
    batch("cone",x+.54,y+h-2.27,z,.46,.38,.047,color,"plain",pi);
  }
  const oldGold=0xa37743;
  function tower(x,y,z,r,h,detail=true){
    cy(x,y+h*.46,z,r,h*.99,white,"pillar");cy(x,y+h*.2,z,r*1.09,h*.4,0xe4c9a1,"cap");
    for(const [k,w,c] of [[.32,1.08,sand],[.39,1.04,white],[.74,1.12,sand],[.79,1.1,white],[.98,1.13,white],[1,1.16,gold]])cy(x,y+h*k,z,r*w,.115*r,c);
    for(let j=0;j<8;j++){
      const a=j*pi/4,co=Math.cos(a),si=Math.sin(a);
      for(const k of detail?[.585,.887]:[.87]){
        const H=h*(k>.7?.141:.215);
        box(x+si*r*.993,y+h*k,z+co*r*.993,r*.256,H,.088*r,ink,a);
        if(detail)box(x+si*r*1.045,y+h*k,z+co*r*1.045,r*.079,H*.8,.02*r,0xffdc8e,a,"shine");
      }
      cy(x+Math.sin(a+.39)*r*.99,y+h*.712,z+Math.cos(a+.39)*r*.99,r*.087,h*.56,0xeedbb2,"rod");
    }
    cy(x,y+h+r*1.62,z,r*1.26,r*3.31,blue,"spire");
    cy(x,y+h+r*.41,z,r*1.3,r*.78,0x207792,"cap");
    cy(x,y+h+r*.025,z,r*1.34,.11*r,gold);
    for(let j=0;j<6;j++){
     const a=j*pi/3;
     beam(V(x+Math.sin(a)*1.25*r,y+h,z+Math.cos(a)*1.25*r),V(x,y+h+3.3*r,z),.026*r,gold);
    }
    cy(x,y+h+r*3.39,z,r*.092,r*.8,gold,"spire");
    batch("bud",x,y+h+r*3.68,z,.115*r,.16*r,.115*r,0xffdc81,"shine");
  }
  function falls(x,y,z,width){
    for(let j=0;j<14;j++){
      const a=(j-6.5)*width/13;
      const len=10+rnd()*20;
      batch("box",x+a,y-len/2,z+rnd()*.28,width/12,len,.1+rnd()*.4,j%3===1?0xb1f6ff:0x5ab4de,"water",-.049);
    }
  }
  function island(x,y,z,r,near){
    cy(x,y-.57,z,r,1.03,0xa4a6a5,near?"drum":"pillar","rock");
    cy(x,y-.105,z,r,.19,x>780?0xb3fcdf:near?0xafda61:0xa8be73,"drum","lawn");
    batch("spire",x,y-r*1.12,z,r*1.04,r*1.95,r*1.04,0x888786,"rock",pi);
    const n=near?35:15;
    for(let i=0;i<n;i++){
      const a=i*tau/n,l=r*(.14+rnd()*.17),v=.72+rnd()*.15;
      const xx=x+Math.cos(a)*r*v,zz=z+Math.sin(a)*r*v;
      batch("block",xx,y-l*1.4,zz,l*.8,l*1.27,l,0x9a998c,"rock",rnd()*.4,a,.28);
      batch("cone",xx,y-l*2.6,zz,l*.68,l*3.2,l*.78,0x8e8883,"rock",pi-.17,a);
      if(near&&Math.abs(Math.cos(a)*r)>3.5)batch("block",x+Math.cos(a)*(r-.14),y-.24,z+Math.sin(a)*(r-.14),.71,.48,.77,0x95a251,"plain",0,a,.3);
    }
  }
  for(const [i,p] of lands.entries()){
    const {x,y,z,r}=p;island(x,y,z,r,true);
    if(i!==2)falls(x+r*.65,y-.24,z+r*.8,1.65);
    const path=(w,l,py=0)=>box(x,y-.028+py,z,w,.109,l,0xeddfbe,0,"tile");
    if([0,1,4,5,6,7,8,9,10].includes(i))path(3.66,r*2-.35);
    if([1,2,3].includes(i))path(r*2-.35,3.69,.003);
    cy(x,y+.026,z,3.66,.07,0xd7bc83,"drum");cy(x,y+.071,z,3.48,.05,0xf4ecdc,"drum","court");
    for(const size of [1.55,2.85,3.4])ring(x,y+.103,z,size,gold);
    for(let j=0;j<16;j++){let a=tau*j/16;box(x+Math.sin(a)*2.23,y+.109,z+Math.cos(a)*2.23,.135,.018,.77,sand,a)}
    for(let j=0;j<(i>=8?(low?60:126):low?126:298);j++){
      const a=rnd()*tau,l=(.31+.69*Math.sqrt(rnd()))*r,dx=Math.sin(a)*l,dz=Math.cos(a)*l;
      if(Math.abs(dx)<2.28||i!==0&&Math.abs(dz)<2.28)continue;
      if(j%3!==1)batch("plane",x+dx,y+.19,z+dz,1.54,.61+rnd()*.44,1,0xe4f4dd,"arbor",-.08,a,0);
      if(j%5===0)for(const rot of [a,a+1.571])
       batch("plane",x+dx,y+.27,z+dz,1.14,.87,1,0xc1ea8b,"pine",-.35,rot,.1);
      for(let k=0;k<2;k++){
       const h=.18+rnd()*.37,sx=dx+rnd()*.52,sz=dz+rnd()*.47;
       const tilt=(rnd()-.5)*.42,spin=a+rnd();
       if(k===0||j%6===2)batch("plane",x+sx,y+h*.56,z+sz,h*1.7,h*1.39,1,[0xffedea,0xfff6ff,0xfebdaa,0xecdbff][j%4],"wild",tilt,spin);
      }
    }
  }
  for(const [x,z,h,pink] of [[-7,23,6.8],[-5.9,14,5.3,false],[7.1,25,6.35],[8.7,19,5.8],[-7,1,5.2],[-5,-12,5.6,false],[7.1,-11,5.9],[6.5,1,5.7,false],[-32,-8,7.7],[-20,-8,6.2],[-28,1,5.85],[-22,1,6.7],[21.5,-1,5,false],[31,-1,6.9],[25,-13,5,false],[-8,-35,6],[8,-35,6],[504,26,8],[520,23,7],[505,14,6,false],[519,15,8],[504,-8,7,false],[521,-8,9],[505,-16,6],[520,-17,7,false],[503,-41,9],[521,-42,8],[501,-52,6],[524,-47,9,false]]){
    const p=surface(x,z);if(p)tree(x,p.y,z,h,pink);
  }
  for(let i=0;i<links.length;i++){
    const b=links[i],len=b.length,ang=Math.atan2(b.dx,b.dz),a=Math.atan(b.rise/len);
    const at=(f,o=0)=>V(b.x+f*len*b.dx+o*b.dz,b.y+f*b.rise,b.z+f*len*b.dz-o*b.dx);
    const p=at(.5);
    batch("box",p.x,p.y-.232,p.z,4.36,.583,Math.hypot(len,b.rise)+.24,0xf0e3cc,"tile",-a,ang);
    batch("box",p.x,p.y-.75,p.z,4.62,.48,Math.hypot(len,b.rise)+.22,sand,"plain",-a,ang);
    for(let side of [-1,1]){
      for(let j=0;j<=6;j++){
        const v=at(j/6,side*2.05);
        box(v.x,v.y+.437,v.z,.25,1.02,.25,white,ang);
        cy(v.x,v.y+.991,v.z,.21,.16,gold,"cap");
        if(j%3===0)batch("bud",v.x,v.y+1.24,v.z,.129,.256,.129,0xffe899,"shine");
      }
      const v=at(.5,side*2.06);
      for(const k of [.26,.89])batch("box",v.x,v.y+k,v.z,.17,.146,Math.hypot(len,b.rise),k>.6?sand:white,"plain",-a,ang);
      batch("arch",v.x,v.y-len*.46-1,v.z,len*.51,len*.5,len*.68,white,"plain",0,ang+pi/2);
    }
  }

  function arc(x,y,z,r,h,rot=0){
   for(const j of [-1,1])column(x+j*r*Math.cos(rot),y,z-j*r*Math.sin(rot),h,.32);
   for(const [off,rr,kind,c] of [[0,1,"arch",white],[.03,1.12,"archTrim",gold],[.03,.88,"archTrim",sand]])
     batch(kind,x,y+h,z+off,r*rr,r*rr,r*1.4,c,"plain",0,rot);
   cy(x,y+h+r+.463,z,.17,.88,gold,"spire");
  }
  for(const j of [-1,1]){
    for(const z of [13.8,21.2,26.6]){
      const y=z===13.8?4.2:2.1;
      column(j*3.68,0,z,y,.32);cy(j*3.68,y+.45,z,.335,.82,blue,"spire");cy(j*3.68,y+.88,z,.08,.44,gold,"spire");
    }
    flag(j*2.95-.5,0,14.4,4.12,blue);flag(j*3.15-.52,1.65,-12,4.74,blue);
    for(let i=0;i<3;i++)arc(j*7.92,4.9,-29.5-i*4,2,3.66,pi/2);
    for(let z of [-29,-33,-37,-41])flag(j*7.5-.47,4.94,z,4,blue);
    tower(j*7.91,4.86,-26.2,1.95,8.7);
    tower(j*10.2,4.87,-34.5,2.14,12.2);
    tower(j*6.95,4.87,-42,2.26,15);
    tower(j*3.86,4.87,-44.4,2.13,11);
    box(j*4.92,7.76,-27,5.32,5.74,1.8,white);
    for(let a=0;a<6;a++)box(j*(2.65+a*.88),10.88,-27,.56,.61,1.91,sand);
    for(const h of [5.2,9.1,10.39])box(j*4.85,h,-27,5.1,.22,2,0xceb489);
    for(let a=0;a<4;a++){
      const x=j*(3.28+.8*a);
      box(x,7.53,-26.04,.3,1.94,.11,blue);
      box(x,7.53,-25.97,.13,1.75,.02,0xffdb9b,0,"shine");
    }
    tower(j*2.73,4.89,-26.46,.83,7.34);
    obstacles.push([j*7.96,-26.25,2.25],[j*10.25,-34.5,2.47],[j*6.98,-42,2.65],[j*3.86,-44.4,2.5]);
    for(let z of [-12,-7,-2]){
      let p=surface(32,z);if(p)column(32,p.y,z,3,.32);
    }
    for(const k of [-1,1]){
      const x=26+4*j,z=-5+k*3.4;
      cy(x,3.135,z,1.33,.121,0x70cec9,"drum");ring(x,3.2,z,1.23,sand);
    }
    flag(-26+3.4*j,3.1,-8.27,4.3,0xb74568);
    arc(j*5.7,1.66,-5,2.33,3.42,pi/2);
  }
  arc(0,4.9,-26.5,2.38,4.9);arc(0,1.65,-12.35,2.94,3.8);
  tower(0,4.87,-45.7,3.76,17.58);
  obstacles.push([0,-45.7,4.2]);
  for(let k=0;k<21;k++){
    const a=(k+.2)*tau/21,r=56+rnd()*62,x=r*Math.sin(a),z=r*Math.cos(a)-12,y=rnd()*25-16,w=4+rnd()*8;
    island(x,y,z,w,false);
    if(k%4!==0)tower(x,y,z,w*.21,w*(.79+rnd()*.81),false);
    else tree(x,y,z,w*.8,true,false);
    if(k%3===1){tower(x-w*.53,y,z+1,w*.16,w*.78,false);falls(x,y,z+w*.9,w*.2)}
  }
  // Crystal instruments and a small arched frame around each sounding bell.
  const crystals=[];
  markers.forEach(([x,z],j)=>{
    const y=surface(x,z).y;
    if(j===3||j>=8)return;
    const wide=j<5?1.09:.67;
    cy(x,y+.18,z,wide,.2,sand,"cap");cy(x,y+.32,z,wide*.85,.14,white,"cap");
    ring(x,y+.417,z,wide*.78,gold);
    if(j===0||j===4){
      const r=j===4?1.16:.68,h=1.03+r;
      arc(x,y,z,r*1.56,h+1.21);
      beam(V(x,y+h,z),V(x,y+h+1.25+r*1.56,z),.069,gold);
      moving=new T.Group();moving.position.set(x,y+h+.74*r,z);scene.add(moving);
      bells.push({node:moving,id:j});
      cy(x,y+h,z,r,1.35*r,0xab6b23,"cap");
      cy(x,y+h-.69*r,z,r*1.095,.19*r,gold,"cap");
      cy(x,y+h+.7*r,z,r*.67,.37*r,gold,"cap");
      for(const delta of [-.52,.32,.57])ring(x,y+h+delta*r,z,r*(.84-delta*.24),gold);
      for(let k=0;k<15;k++)batch("bud",x+r*.87*Math.sin(tau*k/15),y+h-r*.115,z+r*.87*Math.cos(tau*k/15),.072,.123,.072,gold);
      batch("bud",x,y+h-r*.98,z,.17,.21,.17,gold);
      moving=null;obstacles.push([x,z,r+.12]);
    }else if(j===1){
      for(let k=0;k<7;k++){
        const h=1.4+Math.abs(k-3)*.45,px=x+.307*(k-3);
        cy(px,y+h/2,z,.118,h,gold);
        cy(px,y+h,z,.144,.09,blue);
      }
    }else{
      const g=new T.Group();
      for(const sign of [1,-1]){
        const o=new T.Mesh(new T.ConeGeometry(.38,.73,6),new T.MeshPhongMaterial({color:[0xffd37d,0x51f0df,0xf596d3,0xb7a1ff][Math.max(0,j-4)],emissive:0x10363c,shininess:85}));
        o.position.y=sign*.365;o.rotation.x=sign<0?pi:0;g.add(o);
      }
      g.position.set(x,y+1.325,z);scene.add(g);crystals.push({g,y:g.position.y});
    }
  });
  // Gilded strings, fluted stone, carved windows and wind chimes along the approach.
  function approach(){
   const random=SkyArt.rng(12528),paper=0xffedc4,mist=0x80fff4,bronze=0x89512f,teal=0x165575;
   mats.gilt=new T.MeshStandardMaterial({metalness:.27,roughness:.27,emissive:0x2c1405});
   const chain=(start,end,dip,count)=>{
     let p=start;
     for(let i=1;i<=count;i++){
       const v=i/count,q=start.clone().lerp(end,v);q.y-=dip*4*v*(1-v);
       beam(p,q,.013,0xfac47a,"rod","gilt");
       if(i%2)batch("bud",q.x,q.y,q.z,.027,.036,.027,paper,"shine");
       p=q;
     }
   };
   for(const side of [-1,1]){
     const x=3.68*side;
     for(const z of [13.8,21.2,26.6]){
       const h=z===13.8?4.2:2.1;
       for(let i=0;i<10;i++){
         const a=i*tau/10,dx=Math.sin(a),dz=Math.cos(a);
         beam(V(x+.304*dx,.37,z+.304*dz),V(x+.229*dx,h*.865,z+.229*dz),.024,paper,"rod","plain");
       }
       for(const [f,r,width] of [[.043,.41,.053],[.173,.333,.075],[.81,.29,.044],[.922,.375,.103]]){
         cy(x,h*f,z,r,width,teal,"drum");
         for(const s of [-1,1])cy(x,h*f+width*.57*s,z,r*1.03,.016,gold,"drum","gilt");
       }
       for(const sign of [-1,1]){
         const a=x+sign*.8;
         beam(V(x,h+.077,z),V(a,h+.27,z),.034,bronze);
         beam(V(x,h-.12,z),V(a,h+.27,z),.015,gold,"rod","gilt");
         batch("bud",a,h+.27,z,.06,.115,.06,gold,"gilt");
         for(let i=0;i<3;i++){
           const dx=a-sign*.124*i,top=h+.2-i*.057,length=.31+.12*Math.cos(i+z);
           beam(V(dx,top,z),V(dx,top-.207,z),.009,gold,"rod","gilt");
           cy(dx,top-.207-length*.5,z,.026,length,i===1?teal:gold,"rod","gilt");
           batch("bud",dx,top-.246-length,z,.045,.09,.045,i===1?mist:paper,"shine");
         }
       }
       const fz=z+.39;
       batch("bud",x,h*.74,fz,.128,.213,.061,0xe9ad4f,"gilt");
       batch("bud",x,h*.74,fz+.045,.089,.151,.039,teal);
       batch("bud",x,h*.74,fz+.08,.031,.071,.024,mist,"shine");
     }
     for(const [a,b] of [[13.8,21.2],[21.2,26.6]]){
       chain(V(x,a===13.8?4.28:2.17,a),V(x,2.17,b),.72,24);
       chain(V(x,a===13.8?4.26:2.1,a),V(x,2.1,b),.94,24);
     }
     // Ribbon of vermilion and ivory wildflowers along the island's white marble path.
     for(let j=0;j<(low?60:112);j++){
       const z=11.1+random()*20,x=side*(1.97+random()**2*1.25);
       if(Math.hypot(x,z-21)<3.55)continue;
       const h=.137+random()*.34;
       batch("plane",x,h*.39,z,1.3*h,1.27*h,1,[0xffcca1,0xf9c1ec,0xffd9e1,0xffffc1][j%4],"wild",-.16,random()*pi,random()*.33);
     }
     for(let i=0;i<3;i++)box(side*(1.59+i*.082),.032,21,i===0?.036:.016,.007,22.3,i===1?teal:gold,0,"gilt");
     for(let i=0;i<24;i++){
       const z=10.36+i*.911;
       if(Math.abs(z-21)<3.1)continue;
       box(side*1.677,.042,z,.094,.013,.094,gold,pi/4,"gilt");
       batch("bud",side*1.677,.054,z,.028,.014,.028,mist,"shine");
     }
     // Warm clerestory lights framed by shallow buttresses at the rear of the courtyard.
     for(let i=0;i<4;i++){
       const x=side*(3.15+i*1.06),z=-25.92;
       box(x,8.27,z,.53,2.97,.108,teal);
       for(const k of [-1,1])box(x+k*.121,8.32,z+.064,.154,2.41,.083,i%2?paper:mist,0,"shine");
       for(const y of [7.28,7.83,8.52,9.15])box(x,y,z+.12,.63,.068,.105,gold,0,"gilt");
       batch("archTrim",x,9.72,z+.074,.61,.61,.68,gold,"gilt");
     }
   }
   const relief=SkyArt.rng(8127);
   for(const [x,z,y,r] of lands.map(k=>[k.x,k.z,k.y,k.r])){
     for(let k=0;k<48;k++){
       const a=k*tau/48,sw=k%4===0,dx=Math.sin(a),dz=Math.cos(a);
       box(x+dx*3.118,y+.111,z+dz*3.118,.038,.017,sw?.365:.131,sw?blue:gold,a,"gilt");
       if(sw)batch("bud",x+dx*2.7,y+.12,z+dz*2.7,.067,.018,.067,x>780?0xe89163:x>280?0x63e5ee:0x257a8c,"shine");
     }
     // Small pieces of blossom on the paving, one instance batch per region.
     for(let i=0;i<(low?36:82);i++){
       const dx=(relief()-.5)*3.4,dz=(relief()-.5)*1.7*r,py=Math.hypot(dx,dz)<3.55?.126:.04;
       batch("bud",x+dx,y+py,z+dz,.054,.007,.023,[0xffbeba,0xffe6e3,0xf3af85][i%3],"plain",0,relief()*pi);
     }
   }
  }
  approach();
  const realm=makeRealm({T,scene,sky,sun,rim,renderer,low,garden,mats,geo,lands,markers,obstacles,batch,box,cy,beam,ring,flare,V,load,surface});
  const coast=makeCoast({T,scene,low,lands,markers,batch,box,cy,beam,ring,flare,V,obstacles,garden});
  build();
  const gate=new T.Group();gate.position.set(0,4.9,-26.32);scene.add(gate);
  for(const j of [-1,1]){
    const g=new T.Group();g.position.x=j*2.26;gate.add(g);
    const slab=(x,y,z,a,b,c,col)=>{
      const q=new T.Mesh(new T.BoxGeometry(a,b,c),lit({color:col}));q.position.set(-j*x,y,z);g.add(q);return q;
    };
    slab(1.13,2.55,0,2.26,5.1,.23,0x17516d);
    for(let k=0;k<6;k++)slab(.2+k*.366,2.6,.131,.05,4.83,.05,0x389397);
    for(let dx of [.14,2.15])slab(dx,2.55,.16,.079,5,.08,gold);
    for(let z of [.22,1.36,3.84,4.93])slab(1.13,z,.17,2.23,.082,.08,gold);
    slab(1.12,2.59,.17,.91,.91,.143,gold).rotation.z=pi/4;
    slab(1.12,2.59,.28,.71,.71,.14,blue).rotation.z=pi/4;
  }
  const orrery=new T.Group();orrery.position.set(0,22,-35);scene.add(orrery);
  for(let j=0;j<3;j++){
    const o=new T.Mesh(new T.TorusGeometry(5+j,.099,6,70),lit({color:gold,emissive:0xb17423}));
    o.rotation.x=.68+j*.48;o.rotation.y=j*.35;orrery.add(o);
  }
  const core=new T.Mesh(new T.IcosahedronGeometry(1.3,2),flat({color:0xffeba0}));orrery.add(core);
  function flare(x,y,z,col,size){
   const c=document.createElement("canvas");c.height=c.width=64;
   const t=c.getContext("2d"),g=t.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"white");g.addColorStop(.22,"#ffffff90");g.addColorStop(1,"#ffffff00");t.fillStyle=g;t.fillRect(0,0,64,64);
   const f=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthWrite:false,color:col,blending:T.AdditiveBlending}));
   f.position.set(x,y,z);f.scale.set(size,size,1);scene.add(f);return f;
  }
  const beacon=flare(0,22,-35,0xffcd56,11);
  const motes=shards.map(([x,z])=>{
    const y=surface(x,z).y+1.12;
    const g=new T.Group();scene.add(g);g.position.set(x,y,z);
    const o=new T.Mesh(new T.OctahedronGeometry(.22),flat({color:0xffec91}));o.scale.y=1.7;g.add(o);
    const r=new T.Mesh(new T.TorusGeometry(.36,.018,4,28),flat({color:0xffc643}));r.rotation.y=.53;g.add(r);
    return {g,y,f:flare(x,y,z,0xffc252,1.55)};
  });
  const rays=new T.Group();scene.add(rays);
  for(let j=0;j<3;j++){
    const f=new T.Mesh(new T.RingGeometry(.94,1,68),flat({color:0xfff1b3,side:T.DoubleSide,depthWrite:false,transparent:true}));f.rotation.x=-pi/2;rays.add(f);
  }
  const dust=new T.BufferGeometry(),count=low?460:1150,pts=new Float32Array(3*count);
  for(let k=0;k<count;k++){pts[k*3]=rnd()*76-38;pts[k*3+1]=rnd()*16;pts[k*3+2]=rnd()*85-49}
  dust.setAttribute("position",new T.BufferAttribute(pts,3));
  const pollen=new T.Points(dust,new T.PointsMaterial({size:.069,color:0xfff1ad,depthWrite:false,transparent:true,opacity:.84}));
  scene.add(pollen);
  const birds=Array.from({length:8},(_,i)=>{
    const g=new T.Group();scene.add(g);
    for(const sign of [-1,1]){
      const arm=new T.Group(),wild=new T.Mesh(new T.ConeGeometry(.092,.87,4),lit({color:0xfff9db}));
      wild.rotation.z=-sign*pi/2;wild.position.x=sign*.426;arm.add(wild);g.add(arm);
    }
    return g;
  });
  const shower=new T.InstancedMesh(new T.OctahedronGeometry(1),flat({color:0xffefad}),low?84:172);
  shower.frustumCulled=false;shower.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(shower);
  const glow=flare(0,0,0,0xffd850,5);
  function ringEffect(t,state){
    const d=t-(state.struck??-10),big=state.bell===4;
    for(const {node,id} of bells)node.rotation.z=id===state.bell?.39*Math.sin(d*7.8)*Math.exp(-d*1.46):0;
    glow.visible=shower.visible=d>=0&&d<3.3;
    if(!shower.visible)return;
    const [x,z]=markers[state.bell],y=surface(x,z).y;
    glow.position.set(x,y+2.04,z);glow.material.opacity=Math.max(0,1-d*.5);
    for(let k=0;k<shower.count;k++){
      const v=(k*7%29)/29,a=2.4*k+1.45*d,r=(.18+v*1.3)*(1+d*1.7),e=(1-d/3.3)*(.03+v*.068);
      m.position.set(x+r*Math.cos(a),y+1.36+d*(big?4:2.12)*(1.8-v)+.56*Math.cos(k*7.3)-d*d*.46,z+r*Math.sin(a));
      m.rotation.set(.17*d,a,.38*Math.sin(k));m.scale.set(e,e*2.18,e);m.updateMatrix();shower.setMatrixAt(k,m.matrix);
    }
    shower.instanceMatrix.needsUpdate=true;
  }
  let openness=0;
  // High quality only. Downsample the luminous parts in linear light before compositing.
  let finish=null;
  function cinema(){
    const gl=renderer.getContext();
    if(!renderer.capabilities.isWebGL2||!gl.getExtension("EXT_color_buffer_float"))return null;
    const size=renderer.getDrawingBufferSize(new T.Vector2());
    const beauty=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,depthBuffer:true});
    const small=new T.WebGLRenderTarget(Math.ceil(size.x/4),Math.ceil(size.y/4),{depthBuffer:false});
    const step={value:new T.Vector2(1/size.x,1/size.y)};
    const camera2=new T.OrthographicCamera(-1,1,1,-1,0,1),stage=new T.Scene();
    function pass(code){
      return new T.ShaderMaterial({
       uniforms:{frame:{value:beauty.texture},glow:{value:small.texture},pixel:step},
       vertexShader:`varying vec2 st;
       void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
       fragmentShader:`varying vec2 st;
       uniform sampler2D frame,glow;
       uniform vec2 pixel;
       `+code,depthTest:false,depthWrite:false
      });
    }
    const mask=pass(`void main(){
      vec2 d=pixel*1.42;
      vec3 b=(texture2D(frame,st+d).rgb+texture2D(frame,st-d).rgb+
         texture2D(frame,st+vec2(d.x,-d.y)).rgb+texture2D(frame,st+vec2(-d.x,d.y)).rgb)*.25;
      float l=max(b.r,max(b.g,b.b));
      gl_FragColor=vec4(b*smoothstep(.62,1.52,l),1.);
    }`);
    const grade=pass(`
      vec3 soft(vec2 d){
        return .25*(texture2D(glow,st+d).rgb+texture2D(glow,st-d).rgb+
          texture2D(glow,st+vec2(d.x,-d.y)).rgb+texture2D(glow,st+vec2(-d.x,d.y)).rgb);
      }
      void main(){
        vec3 rgb=texture2D(frame,st).rgb;
        vec2 d=pixel*.0024/pixel.y;
        vec3 haze=.42*soft(d*2.2)+.35*soft(d*4.8)+.23*soft(d*10.);
        rgb+=haze*.215;
        float lum=dot(rgb,vec3(.2126,.7152,.0722));
        rgb*=vec3(1.036,1.015,1.012);
        rgb=mix(vec3(lum),rgb,1.066)+vec3(.002,.004,.009)*(1.-smoothstep(.05,.5,lum));
        rgb=max(vec3(0.),rgb);
        vec3 roll=max(vec3(0.),rgb-.695);
        rgb=min(vec3(.695),rgb)+roll/(1.+2.96*roll);
        vec2 edge=(st-.5)*vec2(1.05,.93);
        rgb*=1.-.21*smoothstep(.077,.48,dot(edge,edge));
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }`);
    const pane=new T.Mesh(new T.PlaneGeometry(2,2),mask);pane.frustumCulled=false;stage.add(pane);
    return {
      draw(){
       renderer.getDrawingBufferSize(size);
       beauty.setSize(size.x,size.y);small.setSize(Math.ceil(size.x/4),Math.ceil(size.y/4));
       step.value.set(1/size.x,1/size.y);
       renderer.setRenderTarget(beauty);renderer.render(scene,camera);
       pane.material=mask;renderer.setRenderTarget(small);renderer.render(stage,camera2);
       pane.material=grade;renderer.setRenderTarget(null);renderer.render(stage,camera2);
      },
      dispose(){beauty.dispose();small.dispose();pane.geometry.dispose();mask.dispose();grade.dispose()}
    };
  }
  function update(t,state,dt){
    garden.time.value=t;realm.update(t,camera,state,dt);coast.update(t,camera,state);
    ringEffect(t,state);
    openness+=(Number(state.open)-openness)*Math.min(1,dt*4);
    gate.children.forEach((g,i)=>g.rotation.y=(i?1:-1)*1.48*openness);
    orrery.rotation.y=.32*Math.sin(.44*t);orrery.rotation.z=.23*Math.cos(.27*t);
    orrery.children[1].rotation.y=.34+t*.31;beacon.material.opacity=.58+.19*Math.sin(t*2.4);
    core.scale.setScalar(state.end?1.48:.86+.11*Math.sin(t*2.4));
    motes.forEach(({g,y,f},j)=>{g.visible=f.visible=!state.got.includes(j);g.rotation.y=t*1.65;g.position.y=f.position.y=y+.127*Math.sin(t*3+j)});
    crystals.forEach(({g,y},i)=>{g.position.y=y+.13*Math.sin(t*2+i);g.rotation.y=t});
    const d=t-state.pulse;rays.visible=d<1.7;
    if(rays.visible){
      rays.position.copy(state.center);rays.position.y+=.18;
      rays.children.forEach((r,i)=>{const a=Math.max(0,d-.19*i);r.scale.setScalar(.25+a*10);r.material.opacity=.8*Math.max(0,1-a*.79)});
    }
    birds.forEach((b,i)=>{
      const a=t*.146+i*1.17,r=14+i*2;
      b.position.set(Math.sin(a)*r,7+i*.98+Math.sin(t*.9+i),Math.cos(a)*r-11);
      b.rotation.y=a+pi/2;
      b.children.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.29+.44*Math.sin(t*3.7+i)));
    });
    pollen.position.set(Math.sin(t*.21)*3,Math.cos(t*.34)*1.25,Math.sin(t*.54));
    // In balanced mobile mode, long samples and hysteresis avoid quality changes during a cut.
    if(low&&quality===1&&dt>0){
      frames++;elapsed+=dt;
      if(frames>=96){
        const rate=frames/elapsed,prior=adaptive;frames=elapsed=0;
        if(rate<26)adaptive=Math.max(.68,adaptive-.16);
        else if(rate>52)adaptive=Math.min(1,adaptive+.08);
        if(prior!==adaptive)renderer.setPixelRatio(nativeRatio*adaptive);
      }
    }
    sky.position.copy(camera.position);if(finish)finish.draw();else renderer.render(scene,camera);
  }
  let quality=1,adaptive=1,frames=0,elapsed=0,nativeRatio=1;
  function resize(setting){
    if([0,1,2].includes(setting))quality=setting;
    const w=SkyScreen.width,h=SkyScreen.height;
    const cap=[450000,low?865000:1900000,low?1610000:3200000][quality];
    frames=elapsed=0;adaptive=1;
    nativeRatio=Math.min(Math.max(devicePixelRatio,quality===2?1.3:1),[1,low?1.42:1.55,2][quality],Math.sqrt(cap/w/h));
    renderer.setPixelRatio(nativeRatio);
    const shadow=quality===2||quality===1&&!low;
    if(shadow&&!sun.castShadow){
      sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
      sun.shadow.normalBias=.028;sun.shadow.bias=-.00036;Object.assign(sun.shadow.camera,{left:-44,right:44,bottom:-44,top:44,near:.1,far:140});sun.shadow.camera.updateProjectionMatrix();
      renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
    }
    renderer.shadowMap.enabled=shadow;renderer.shadowMap.needsUpdate=true;
    renderer.setSize(w,h,false);
    if(quality===2)finish??=cinema();
    else if(finish){finish.dispose();finish=null}
    camera.aspect=w/h;camera.fov=56;camera.updateProjectionMatrix();
  }
  resize();return {compact:low,scene,camera,update,resize,renderer,obstacles,flare,realm,coast};
 }
 return {create,lands,links,markers,shards,surface,url};
})();
