"use strict";
// World-space lighting, tiled roofs, shrine grounds and the moonlit cloud sea.
window.makeRealm=function(env){
 const {T,scene,sky,sun,rim,renderer,low,garden,mats,geo,lands,markers,obstacles,batch,box,cy,beam,ring,flare,V,load,surface}=env;
 const {canvas,oval,rng}=SkyArt,pi=Math.PI,tau=pi*2,rnd=rng(5938);
 const gold=0xd9954e,ink=0x102b3b,slate=0x215366,vermilion=0xce4527,wood=0x7e2e23,ivory=0xeee6c8,amber=0xffb34e;
 const hemi=scene.children.find(x=>x.isHemisphereLight);
 const phase={value:0};
 const plume=canvas(512,156,(g,w,h,r)=>{
   for(let j=0;j<300;j++){
     const a=r()*tau,l=r(),x=w/2+Math.cos(a)*176*l,y=h/2+Math.sin(a)*34*l;
     const q=g.createRadialGradient(x,y,0,x,y,29+r()*36);
     q.addColorStop(0,"#ffffff78");q.addColorStop(1,"#ffffff00");
     oval(g,x,y,80,48,0,q);
   }
 });
 const skyMat=new T.ShaderMaterial({
  uniforms:{bg:{value:sky.material.map},night:phase,t:garden.time},
  depthWrite:false,side:T.BackSide,
  vertexShader:`varying vec2 coord;varying vec3 n;
   void main(){coord=uv;n=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D bg;uniform float night,t;varying vec2 coord;varying vec3 n;
   float hash(vec2 p){return fract(sin(dot(p,vec2(23.41,51.718)))*14233.159);}
   float noise(vec2 p){vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(hash(i),hash(i+vec2(1.,0)),a.x),mix(hash(i+vec2(0.,1)),hash(i+vec2(1.)),a.x),a.y);}
   void main(){
     vec3 dir=normalize(n);
     vec3 bgColor=texture2D(bg,coord+vec2(.00033*t,0.)).rgb;
     float flare=distance(dir,normalize(vec3(-.56,.31,-1.)));
     float sunBeam=max(0.,1.-flare);
     vec3 day=bgColor*vec3(1.025,1.01,1.08)+vec3(1.,.68,.32)*(pow(sunBeam,6.)*.74+pow(sunBeam,52.)*2.5);
     vec3 color=day;
     if(night>1.5){
       float y=smoothstep(-.08,.6,dir.y),h=dot(bgColor,vec3(.22,.68,.1));
       color=mix(vec3(1.,.57,.37),vec3(.018,.32,.61),y);
       color=mix(color,vec3(1.,.82,.69),clamp((h-.25)*1.9,0.,.88));
       float sun=length(dir-normalize(vec3(.38,.268,-1.)));
       color+=vec3(1.,.48,.12)*(.85*exp(-sun*5.)+.46*exp(-sun*12.));
       color+=vec3(1.,.99,.88)*(1.-smoothstep(.072,.076,sun));
     }else if(night>.01){
       float l=dot(bgColor,vec3(.2126,.7152,.0722));
       vec3 nightColor=mix(vec3(.045,.22,.32),vec3(.002,.009,.063),smoothstep(-.14,.49,dir.y));
       color=nightColor+vec3(.055,.077,.145)*l;
       float distanceMoon=length(dir-normalize(vec3(-.354,.437,-1.)));
       float glow=exp(-distanceMoon*7.5);
       color+=glow*vec3(.31,.45,.55)+vec3(.21,.52,.55)*exp(-distanceMoon*17.);
       if(distanceMoon<.084){
         float variation=noise(dir.xy*70.)*.18+.08*noise(dir.xy*185.);
         color=mix(color,vec3(1.-variation*.62,1.-variation*.31,1.-variation*.4),1.-smoothstep(.079,.082,distanceMoon));
       }
       vec2 stars=coord*vec2(580.,290.);
       float id=hash(floor(stars));
       float point=1.-smoothstep(.0,.17,length(fract(stars)-.5));
       color+=vec3(.68,.87,1.)*point*step(.981,id)*smoothstep(.04,.2,dir.y)*(.58+.36*sin(t*1.58+id*1368.));
     }
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
   }`
 });
 sky.material=skyMat;
 // Four-sloped, flared tile roof with upturned ridge corners. Each tier shares one indexed mesh.
 function roofGeometry(){
  const points=[],uv=[],tri=[];
  for(let face=0;face<4;face++){
   const base=points.length/3,co=Math.cos(face*pi/2),si=Math.sin(face*pi/2);
   for(let j=0;j<=5;j++){
    const v=j/5,r=.27+v*.73;
    for(let i=0;i<=12;i++){
     const u=i/6-1,x=u*r,z=r;
     points.push(x*co+z*si,(1-v)**2+.32*v**2*Math.pow(u,4)+.045*Math.abs(u),z*co-x*si);
     uv.push((u+1)*2,v);
     const k=base+j*13+i;if(i&&j)tri.push(k-14,k-13,k,k-14,k,k-1);
    }
   }
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(points,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals();return g;
 }
 geo.eaves=roofGeometry;
 const tile=canvas(256,256,(g,w,h,r)=>{
  g.fillStyle="#427582";g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){
   const v=i*16,q=g.createLinearGradient(v,0,v+16,0);
   for(const [a,c] of [[0,"#20364a"],[.26,"#417480"],[.59,"#8da6a0"],[.78,"#1c4152"],[1,"#21293c"]])q.addColorStop(a,c);
   g.fillStyle=q;g.fillRect(v,0,16,h);
   for(let j=0;j<8;j++){g.fillStyle="#12263bab";g.fillRect(v,j*32,16,2)}
  }
 });
 tile.wrapS=T.RepeatWrapping;mats.eave=new T.MeshLambertMaterial({map:tile,side:T.DoubleSide});
 const shade=(x,y,z,a,b)=>batch("plane",x,y,z,a,b,1,0x040d23,"shade",-pi/2);
 function roof(x,y,z,w,h,d){
  batch("eaves",x,y,z,w,h,d,0xfff7ed,"eave");
  box(x,y+h*.965,z,w*.6,.16,d*.6,slate);
  box(x,y-.06,z,w*1.72,.19,d*1.71,wood);
  box(x,y-.17,z,w*1.6,.089,d*1.59,gold);
  for(let j=0;j<4;j++){
   const a=j*pi/2,co=Math.cos(a),si=Math.sin(a);
   const edge=(u,v)=>V(x+(u*co+si)*v*w,y+h*((1-(v-.27)/.73)**2+.32*((v-.27)/.73)**2*u**4+.045*Math.abs(u))+.018,z+(co-u*si)*v*d);
   for(let k=0;k<6;k++)beam(edge(k/3-1,1),edge((k+1)/3-1,1),.058,gold);
   for(let k=0;k<4;k++)beam(edge(1,.27+.1825*k),edge(1,.27+.1825*(k+1)),.08,0xcba166);
   const p=edge(1,1);beam(p,p.clone().add(V((co+si)*.24,.51,(co-si)*.24)),.092,0xfbbe61,"cone");
  }
 }
 function lamp(x,y,z,s=1,chain=0){
  if(chain)cy(x,y+chain*.5,z,.018,chain,gold,"rod");
  cy(x,y,z,.275*s,.57*s,0xffffff,"pillar","paper");
  for(const sign of [-1,1])cy(x,y+sign*.31*s,z,.23*s,.092*s,wood,"pillar");
  cy(x,y-.525*s,z,.055*s,.34*s,vermilion,"rod");
  batch("plane",x,y,z+.03,s*2.18,s*2.44,1,0xbd4c17,"fire");
  batch("plane",x,y,z,s*2.18,s*2.44,1,0xb0400d,"fire",0,pi/2);
 }
 function post(x,y,z,h,r=.24){
  cy(x,y+h/2,z,r,h,vermilion,"pillar");
  for(let j=0;j<3;j++)cy(x,y+.105+j*.172,z,r*(1.92-.32*j),.171,ivory,"cap","moss");
  for(const k of [.12,.17,.86,.94])cy(x,y+h*k,z,r*1.07,.094,gold);
  for(let i=0;i<3;i++)box(x,y+h-.54+i*.22,z,r*(3+i*1.86),.215,r*(3+i*1.4),i===1?gold:wood);
 }
 function lintel(x,y,z,w,h){
  for(let sign of [-1,1]){
   post(x+w*sign,y,z,h,.27);lamp(x+(w-.83)*sign,y+h-1.39,z,1.26,1.1);
   obstacles.push([x+w*sign,z,.42]);shade(x+w*sign,y+.046,z,3.35,2.7);
  }
  box(x,y+h-.23,z,w*2.5,.37,.68,vermilion);box(x,y+h-.53,z,w*2.4,.084,.71,gold);
  box(x,y+h-.53,z,1.85,.83,.8,0x163945);
  for(let k=-2;k<=2;k++)batch("box",x+.29*k,y+h-.53,z+.411,.155,.155,.046,gold,"plain",0,0,.785);
  roof(x,y+h,z,w*1.34,1.16,1.4);
 }
 function pagoda(x,y,z,s,n=4,detail=false){
  cy(x,y-.21,z,3.91*s,.72*s,0xd7c5aa,"cap","moss");
  for(let j=0;j<n;j++){
   const r=(3.53-j*.36)*s,t=y+j*3.63*s;
   box(x,t+1.41*s,z,r*1.8,3.28*s,r*1.78,wood);
   box(x,t+1.59*s,z,r*1.82,1.57*s,r*1.8,0xf69b4e,0,"shine");
   for(let k=0;k<6;k++)box(x,t+(.8+.316*k)*s,z,r*1.833,s*(k===0||k===5?.16:.054),r*1.815,ink);
   if(detail)for(let k=-6;k<=6;k++)box(x+r*.135*k,t+1.59*s,z+r*.915,s*.035,s*1.54,.07*s,ink);
   for(const sign of [-1,1]){
    for(let i=-3;i<=3;i++){
     box(x+r*i*.27,t+1.55*s,z+r*sign*.928,.16*s,2.86*s,.13*s,ink);
     box(x+r*sign*.928,t+1.55*s,z+r*i*.27,.13*s,2.86*s,.16*s,ink);
    }
    if(detail)for(let i of [-1,1]){
     post(x+sign*r*.974,t,z+i*r*.98,3.12*s,.16*s);
     if(i>0)lamp(x+sign*r*1.26,t+2.46*s,z+i*r*1.23,.79*s,1.06*s);
    }
   }
   if(detail||j===0||j===n-1)roof(x,t+3.05*s,z,r*1.37,1.46*s,r*1.37);
   else{batch("eaves",x,t+3.05*s,z,r*1.37,1.46*s,r*1.37,0xffffff,"eave");box(x,t+3*s,z,r*2.36,.125*s,r*2.37,gold)}
  }
  cy(x,y+n*3.63*s+.86*s,z,1.22*s,1.19*s,ink,"cap");
  cy(x,y+n*3.63*s+2.61*s,z,.44*s,3.6*s,gold,"spire");
  for(let j=0;j<5;j++)cy(x,y+(n*3.63+1.53+.4*j)*s,z,(.63-.092*j)*s,.14*s,gold,"cap");
 }

 // Layered ridges rise from the clouds, fading with distance.
 geo.crag=()=>{
   const g=new T.CylinderGeometry(.5,1,1,12,7),pos=g.attributes.position;
   for(let i=0;i<pos.count;i++){
     let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=Math.atan2(z,x);
     const k=1+.185*Math.sin(5*a)+.079*Math.cos(9*a+9*y);
     pos.setXYZ(i,x*k+.25*y,y+.027*Math.sin(7*a+2*y),z*k);
   }
   g.computeVertexNormals();return g;
 };
 for(let i=0;i<56;i++){
   const a=i*2.4,r=46+rnd()*103,x=512+Math.cos(a)*r,z=-15+Math.sin(a)*(r+25),h=32+rnd()*60,w=5+rnd()*15;
   if(Math.abs(x-512)<21&&z>-90&&z<58)continue;
   for(let j=0;j<3;j++){
    const width=w*(j?.55:1);
    batch("crag",x+Math.sin(a*j)*w,h*.4-39-j*9,z+Math.cos(a*j)*w,width,h,width,0x587b8c,"rock",0,rnd()*pi);
   }
   if(i%7===2)pagoda(x,h*.9-39,z+w,.68,3);
 }
 pagoda(512,10.12,-58,1.32,5,true);obstacles.push([512,-58,5.23]);
 for(const sign of [-1,1]){
   pagoda(512+sign*17,4.68,-23,1.038,4,true);
   cy(512+sign*17,-12.4,-23,5.48,34,0x698687,"cap","rock");
   pagoda(512+sign*26,9.7,8,.81,3);
   cy(512+sign*26,-7.2,8,5.42,34,0x658587,"cap","rock");
   for(let i=0;i<4;i++){
    const z=-41-i*3;post(512+sign*6,10.2,z,4.1);obstacles.push([512+sign*6,z,.38]);
    if(i!==3)lamp(512+sign*6,13,z-1.4,.93,.84);
   }
   roof(512+sign*6,14.24,-45.4,1.66,1.05,6.72);
 }
 lintel(512,3,24,3.2,4.64);lintel(512,3,12,3.12,4.2);lintel(512,5.65,-2,3.44,4.53);
 lintel(512,5.65,-20.5,3.24,4.87);lintel(512,10.2,-36,3.18,4.75);
 // Curved petals and stamens catch little pools of firelight among the night grasses.
 const lily=canvas(224,256,(c,w,h,r)=>{
   const pen=(a,b,d,color,k)=>{
    c.strokeStyle=color;c.lineWidth=k;c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...b,...d);c.stroke();
   };
   pen([108,260],[122,197],[112,108],"#477145",8);
   for(let j=0;j<9;j++){
    const side=j%2?-1:1,dx=side*(26+r()*83);
    pen([112,260],[112+dx*.74,202],[112+dx,118+r()*43],"#689547",6);
    pen([112,138],[112+dx*.2,91],[112+dx*.78,69+r()*41],"#ac2825",5);
   }
   for(let j=0;j<35;j++){
    const a=tau*j/35,x=112+77*Math.cos(a),y=84+41*Math.sin(a);
    const end=[x+Math.cos(a)*22,y-20-r()*24];
    pen([112,114],[x,81],end,"#ffbf63",2);
    oval(c,...end,3,2.4,a,"#fff4ad");
    pen([112,102],[x,y-50],[x+7*Math.cos(a),y+10],["#983332","#cb4334","#fa4430","#ff8661","#ff516a"][Math.floor(j/7)],7);
   }
 });
 mats.lily=new T.MeshBasicMaterial({map:lily,alphaTest:.38,side:T.DoubleSide});
 for(let id=5;id<=7;id++){
  const {x,y,z,r}=lands[id];
  for(let j=0;j<8;j++){
    const dx=(j%2?1:-1)*(2.27+j%3*.28),dz=(Math.floor(j/2)-1.5)*4.5;
    cy(x+dx,y+.5,z+dz,.227,.95,0xc8b99f,"cap","moss");lamp(x+dx,y+1.28,z+dz,.77);
    batch("plane",x+dx,y+.136,z+dz,3.76,3.76,1,0x9d4816,"fire",-pi/2);
  }
  for(let j=0;j<112;j++){
    const a=rnd()*tau,l=(.46+.5*rnd())*r,dx=l*Math.sin(a),dz=l*Math.cos(a);
    if(Math.abs(dx)<3.5)continue;
    const h=.3+rnd()*.46;
    for(const rot of [a,a+pi*.5])batch("plane",x+dx,y+.46*h,z+dz,h*.76,h,1,j%2?0xfabbac:0xffede0,"lily",-.18,rot,.13);
  }
  const [a,b]=markers[id+3];
  cy(a,y+.193,b,1.49,.19,0xd7c499,"drum","moss");cy(a,y+.31,b,1.31,.058,gold,"drum");
  if(id===5){
   box(a,y+2.44,b,3.66,.112,.17,gold);
   for(const sign of [-1,1])post(a+sign*1.47,y,b,2.52,.12);
   for(let k=0;k<3;k++){
    const h=1.42+.23*k;
    cy(a+k-1,y+(2.45+h)/2,b,.022,2.45-h,gold,"rod");
    cy(a+k-1,y+h,b,.33,.5,0xffbd52,"cap");cy(a+k-1,y+h-.23,b,.368,.071,gold);
    cy(a+k-1,y+h-.46,b,.056,.37,0xffa970,"rod","shine");
    box(a+k-1,y+h-.69,b,.096,.36,.06,vermilion);
   }
  }else if(id===6){
   for(let k of [-1,1])beam(V(a+k*1.01,y+.34,b),V(a-k*1.22,y+1.8,b),.095,wood);
   batch("drum",a,y+1.66,b,1.015,.93,1.015,0xa72e22,"plain",pi/2);
   for(let sign of [-1,1]){
    batch("drum",a,y+1.66,b+sign*.48,.963,.041,.963,0xffedcf,"plain",pi/2);
    ring(a,y+1.66,b+sign*.51,.883,gold,false);ring(a,y+1.66,b+sign*.512,.494,vermilion,false);
   }
   for(let i=0;i<24;i++)batch("bud",a+.773*Math.sin(i*tau/24),y+1.66+.773*Math.cos(i*tau/24),b+.515,.054,.054,.056,gold);
  }else{
   box(a,y+1.2,b,3.94,.23,.84,0x703623);box(a,y+1.37,b,3.89,.127,.75,ink);
   for(let sign of [-1,1])box(a+sign*1.21,y+.748,b,.21,.91,.71,wood);
   for(let j=0;j<7;j++)box(a,y+1.464,b+(j-3)*.09,3.7,.012,.014,0xffdda0,0,"shine");
   ring(a,y+2,b-.72,1.77,gold,false);
  }
  obstacles.push([a,b,1.05]);
 }
 // Small-scale architectural highlights and grounding occlusion in both chapters.
 for(const {x,y,z,r} of lands){
  for(const sign of [-1,1])for(let j=0;j<2;j++){
   const px=x+sign*(1.57+j*.125);
   box(px,y+.037,z,.041,.01,r*2-.6,0xb38449);
  }
  for(let j=0;j<16;j++){
   const a=tau*j/16,dx=Math.sin(a),dz=Math.cos(a);
   batch("box",x+dx*2.24,y+.127,z+dz*2.24,.16,.012,.16,0xf0bd69,"plain",0,a+.785);
  }
 }
 for(const [x,z,r] of obstacles){
   const y=surface(x,z)?.y;if(y!==undefined)shade(x,y+.122,z,r*5.17,r*4.65);
 }
 for(const j of [-1,1]){
  for(const z of [13.8,21.2,26.6]){
    const x=j*3.68;shade(x,.022,z,3,2.76);
    const h=z===13.8?4.2:2.1;
    for(let k=0;k<8;k++){
     const a=k*pi/4;cy(x+.294*Math.cos(a),.475*h,z+.294*Math.sin(a),.042,h*.67,0xf0cca1,"rod");
    }
    cy(x,h+.214,z,.52,.115,gold,"cap");
    cy(x,h+.262,z,.43,.118,0x284e62,"cap");
   }
  for(const z of [-12,-9,-6,-3,0,3]){
   const x=26+j*6;
   if(surface(x,z))batch("plane",x,3.146,z,2.5,2,1,0x215c5c,"shade",-pi/2);
  }
 }
 // Local shafts of sunlight, tinted clouds, falling petals, fireflies and lantern halos.
 const clouds=[],cloudMat=new T.MeshBasicMaterial({map:plume,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.52,fog:false});
 for(let i=0;i<(low?13:24);i++){
  const a=i*2.4;
  const mesh=new T.Mesh(new T.PlaneGeometry(36+28*rnd(),3+rnd()*7),cloudMat);
  mesh.position.set(Math.cos(a)*(35+rnd()*28),rnd()*10-10,Math.sin(a)*(43+rnd()*30)-9);
  mesh.rotation.y=pi/2-a;scene.add(mesh);clouds.push({mesh,x:mesh.position.x});
 }
 const count=low?164:338;
 const petalGeometry=new T.CircleGeometry(.052,7);
 petalGeometry.scale(.64,1.09,1);
 const petals=new T.InstancedMesh(petalGeometry,new T.MeshBasicMaterial({side:T.DoubleSide}),count),matrix=new T.Object3D();
 petals.frustumCulled=false;petals.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(petals);
 const seeds=Array.from({length:count},(_,i)=>{
  petals.setColorAt(i,new T.Color([0xffdfda,0xffb2c3,0xfff2d4,0xe28b99][i%4]));
  return [rnd()*27-13.5,rnd()*23-11.5,rnd()*13,rnd()*tau];
 });
 const fly=new T.InstancedMesh(new T.OctahedronGeometry(.052),new T.MeshBasicMaterial({color:0xffdd8d}),count);fly.frustumCulled=false;scene.add(fly);
 const focusLights=[0,1,2].map(i=>{
   const [x,z]=markers[8+i];
   return flare(x,surface(x,z).y+2,z+.84,0xffaa31,4.3);
 });
 const moonFire=[];
 for(let i=0;i<43;i++){
   const x=512+(i%2?-1:1)*(7+38*rnd()),y=1+27*rnd(),z=30-98*rnd(),k=.45+rnd()*.87;
   const lampMesh=flare(x,y,z,0xff8b26,1.48*k);moonFire.push({mesh:lampMesh,y});
   batch("cap",x,y,z,k*.16,k*.37,k*.16,0xffc56a,"shine");
 }
 const shafts=canvas(128,512,(g,w,h,r)=>{
  for(let i=0;i<17;i++){const x=w*r(),rad=5+r()*22;const q=g.createLinearGradient(x-rad,0,x+rad,0);
   q.addColorStop(0,"#ffecbb00");q.addColorStop(.5,"#ffe6c030");q.addColorStop(1,"#ffe6c000");g.fillStyle=q;g.fillRect(x-rad,0,rad*2,h)}
  g.globalCompositeOperation="destination-in";const q=g.createLinearGradient(0,0,0,h);
  q.addColorStop(0,"#ffffff00");q.addColorStop(.43,"#ffffffaa");q.addColorStop(1,"#ffffff00");g.fillStyle=q;g.fillRect(0,0,w,h);
 });
 const rays=new T.MeshBasicMaterial({map:shafts,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.33,side:T.DoubleSide});
 for(const [x,y,z] of [[-3,5,19],[4,6,17],[-27,7,-8],[1,8,-8],[24,7,-3]]){
   const sh=new T.Mesh(new T.PlaneGeometry(5.7,20),rays);sh.position.set(x,y,z);sh.rotation.z=-.43;scene.add(sh);
 }


 let isNight=null;
 const torch=new T.PointLight(0xffbf79,0,8,1.6);scene.add(torch);
 function climate(night,sea){
  isNight=sea?2:night?1:0;phase.value=isNight;
  scene.fog.color.set(night?0x245779:0xc6deff);scene.fog.density=night?.0142:.0128;
  sun.position.set(night?487:-31,52,night?-29:22);sun.target.position.set(night?512:0,0,night?-12:-5);
  sun.color.set(night?0x92cdff:0xffe4ba);sun.intensity=night?1.56:2.08;
  rim.position.set(night?537:17,16,night?17:-32);
  rim.target.position.set(night?512:0,0,0);rim.target.updateMatrixWorld();
  rim.color.set(night?0xffbd82:0xffc684);rim.intensity=night?.55:1.17;
  hemi.intensity=night?.79:1.37;hemi.color.set(night?0xbcd0fd:0xfff8ee);
  hemi.groundColor.set(night?0x5e81bf:0x9c97ba);
  for(const k of ["bloom","pine","arbor","wild"])mats[k].color.set(night?0x788abc:0xfff5ef);
  mats.lawn.emissive.set(night?0x071321:0x1c3b1e);
  cloudMat.color.set(night?0x5885b8:0xfff7f4);
  if(sea){
   scene.fog.color.set(0xffd9b8);scene.fog.density=.0093;
   sun.position.set(999,52,18);sun.target.position.set(1024,2,-12);
   rim.position.set(1044,21,-35);rim.target.position.set(1024,3,0);rim.target.updateMatrixWorld();
   hemi.color.set(0xfff1de);hemi.groundColor.set(0x71edf4);
   sun.color.set(0xffdea9);sun.intensity=2.05;
  }
  renderer.shadowMap.needsUpdate=true;
  torch.intensity=night?2.35:0;
  petals.visible=!night;fly.visible=night;
 }
 const wrap=(u,w)=>u-w*Math.floor(u/w);
 function update(t,camera,state,dt){
   const p=camera.position,sea=p.x>780,night=!sea&&p.x>260;
   if(isNight!==(sea?2:night?1:0))climate(night,sea);
   const focus=camera.getWorldDirection(new T.Vector3()).multiplyScalar(4.9).add(p);
   torch.position.set(focus.x+1.45,focus.y+1.14,focus.z+1.3);
   const inst=night?fly:petals;
   for(let i=0;i<count;i++){
    const [x,z,y,a]=seeds[i],sway=Math.sin(t*.87+a),cx=focus.x,cz=focus.z;
    const px=cx+wrap(x+.46*t+1.18*sway-cx+13.5,27)-13.5,pz=cz+wrap(z+.85*Math.cos(t*.62+a)-cz+11.5,23)-11.5;
    const h=focus.y-2.3+wrap(y+(night?.34:-.81)*t,13);
    matrix.position.set(px,h,pz);matrix.rotation.set(sway*2.1,t*1.45+a,t*.89+a*3);
    matrix.scale.setScalar(night?.65+.5*sway:.62+.4*Math.sin(a));matrix.updateMatrix();inst.setMatrixAt(i,matrix.matrix);
   }
   inst.instanceMatrix.needsUpdate=true;
   clouds.forEach(({mesh,x},i)=>{mesh.position.x=(sea?1024:night?512:0)+x+Math.sin(t*.042+i)*5});
   if(night){
    focusLights.forEach((o,i)=>{o.material.opacity=(i<(state.moon||0)?.97:.52)+.17*Math.sin(t*2+i);o.material.color.set(i<(state.moon||0)?0x9affda:0xff9f42)});
    moonFire.forEach(({mesh,y},i)=>{mesh.position.y=y+.16*Math.sin(t+i);mesh.material.opacity=.63+.28*Math.cos(t+i)});
   }
 }
 return {update,soft:garden.soft};
};
