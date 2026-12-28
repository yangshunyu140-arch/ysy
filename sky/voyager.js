"use strict";
// Xiyin. Cross sections and locks are lofted once, then batched by animated joint.
(()=>{
const T=THREE,P=Math.PI,U=2*P,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x);
const looks=[
 ["潮汐",0x183058,0x31548a,0x61e3ef,0x167893,0x8efbec,0xd95d46],
 ["栖霞",0x47213f,0x9c4367,0xff997d,0xa63759,0xffcb78,0x702142],
 ["月白",0x6d73a2,0xe0e9ff,0xaaa0ff,0x66539e,0xceacff,0x523667],
 ["青竹",0x173339,0x27646a,0x77db96,0x257057,0xc2f982,0x892e34]
];
window.skyLooks=looks;
const faceMaps=new Map(),variants=new Map();
function face(sleep,variant){
 const id=sleep*4+variant;
 if(faceMaps.has(id))return faceMaps.get(id);
 const m=SkyArt.canvas(1536,512,c=>{
   const ellipse=(x,y,w,h,a,color)=>SkyArt.oval(c,x,y,w,h,a,color);
   const path=(d,col,w)=>{const p=new Path2D(d);if(w){c.strokeStyle=col;c.lineWidth=w;c.lineCap="round";c.stroke(p)}else{c.fillStyle=col;c.fill(p)}};
   const grad=c.createLinearGradient(0,0,0,512);
   for(const [v,t] of [[0,"#e99586"],[.37,"#ffdbc2"],[.59,"#ffe6d4"],[.87,"#ffdfc7"],[1,"#e78e80"]])grad.addColorStop(v,t);
   c.fillStyle=grad;c.fillRect(0,0,1536,512);c.translate(768,0);
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    const blush=c.createRadialGradient(144,329,1,144,329,78);blush.addColorStop(0,"#ff75678c");blush.addColorStop(1,"#ff907100");ellipse(144,329,84,43,0,blush);
    for(let j=0;j<3;j++)path("M"+(117+j*14)+" 326l-5 9","#d27470b0",2);
    path("M51 204 Q116 164 176 202 Q122 178 53 211Z","#693d52");
    if(!sleep){
     const lid="M38 281 C51 232 105 211 163 237 Q167 277 141 303 Q86 322 46 296Z";
     path(lid,"#fffef3");c.save();c.clip(new Path2D(lid));
     const col=["#008ba7","#d85051","#6060bd","#128575"][variant],iris=c.createLinearGradient(0,229,0,320);
     for(const [t,k] of [[0,"#100e34"],[.34,"#203257"],[.63,col],[.92,"#baffe4"],[1,"#ffeda4"]])iris.addColorStop(t,k);
     ellipse(96,264,46,55,0,"#321e41");ellipse(96,264,42,51,0,iris);
     ellipse(93,260,19,33,0,"#14243e");
     for(let j=0;j<7;j++){const a=j*.326+.46;ellipse(96+31*Math.cos(a),263+36*Math.sin(a),2,5,a-1.57,"#fff0adbc")}
     path("M33 263 Q102 211 165 261L173 204H23Z","#471d493d");
     ellipse(75,248,13,11,.23,"#ffffff");ellipse(115,283,6,5,0,"#fffede");
     path("M124 241l3 8 7 3-7 2-3 9-2-9-7-2 7-3Z","#ffffff");
     c.restore();
     path("M35 282C56 213 127 208 158 229L179 215L171 232L192 226Q184 242 163 247L167 265L154 246Q82 209 35 282Z","#241a3a");
     path("M41 272Q51 223 107 220Q59 229 41 272Z","#663343");
     path("M128 306Q152 302 158 287","#823f45",3);
     path("M158 287l10 1-15 6Z","#622e3b");
    }else path("M33 274Q100 306 171 263L186 255L178 269L191 269Q107 320 33 274Z","#341f36");
    c.restore();
   }
   path("M-5 348Q-1 354 6 351","#c36d69",3);
   path("M-31 394Q-1 411 32 391Q5 418-31 394Z","#a34452");
   path("M-12 408Q-4 410 10 408","#fff7ea",3);
   ellipse(0,157,5,10,0,"#df774d");
 });
 faceMaps.set(id,m);return m;
}
function design(variant){
 const [,rootColor,hair,glow,sea,jade,crimson]=looks[variant];
 const dark=0x142343,boot=0x233357,white=0xfff6df,gold=0xffc668,lit=0xffeda2,skin=0xffdfca,silk=0xb9e6e9;
 const data={},batches=new Map();
 const obj=(id,parent,x=0,y=0,z=0)=>{data[id]={parent,x,y,z};return id};
 function add(o,g,tint,cen=V(),rot=V()){
   if(!batches.has(o))batches.set(o,{p:[],n:[],c:[],ix:[]});
   const a=batches.get(o),start=a.p.length/3;
   if(!g.attributes.normal)g.computeVertexNormals();
   const q=new T.Quaternion().setFromEuler(new T.Euler(rot.x,rot.y,rot.z,"YXZ"));
   const pt=V(),normal=V();
   for(let i=0;i<g.attributes.position.count;i++){
    pt.fromBufferAttribute(g.attributes.position,i).applyQuaternion(q).add(cen);
    normal.fromBufferAttribute(g.attributes.normal,i).applyQuaternion(q);
    const c=typeof tint==="function"?tint(pt,i):C(tint);
    a.p.push(pt.x,pt.y,pt.z);a.n.push(normal.x,normal.y,normal.z);a.c.push(c.r,c.g,c.b);
   }
   if(g.index)for(const ix of g.index.array)a.ix.push(ix+start);
   else for(let i=0;i<g.attributes.position.count;i++)a.ix.push(start+i);
   g.dispose();
 }
 function grid(n,m,point){
   const a=[],ix=[],uv=[];
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const k=j*(n+1)+i;
    a.push(...point(i/n,j/m,j,i));uv.push(i/n,j/m);
    if(i<n&&j<m)ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
   }
   const g=new T.BufferGeometry();
   g.setAttribute("position",new T.Float32BufferAttribute(a,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 function shape(rows,n=20,fold=0){
  return grid(n,rows.length-1,(t,v,j)=>{
   const [y,w,h,z=0,dy=0]=rows[j],a=U*(t-.5),f=1+fold*Math.cos(a*12);
   return [w*Math.sin(a)*f,y+dy*Math.cos(a),h*Math.cos(a)*f+z];
  });
 }
 function form(o,rows,c,n,fold){add(o,shape(rows,n,fold),c)}
 function ball(o,x,y,z,w,h,d,c,rz=0,rx=0,n=12){
   add(o,new T.SphereGeometry(1,n,8).scale(w,h,d),c,V(x,y,z),V(rx,0,rz));
 }
 function band(o,y,w,d,h,c,z=0){form(o,[[y-h,w,d,z],[y+h,w,d,z]],c,16)}
 function cord(o,points,r,c){add(o,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),Math.max(4,points.length*2),r,5),c)}
 function gem(o,x,y,z,k,c,rz=0){add(o,new T.OctahedronGeometry(1).scale(k*.66,k,k*.43),c,V(x,y,z),V(0,0,rz))}
 function lock(o,points,w,d,c1,c2,twist=0,edge=.04){
  const line=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  const g=grid(8,12,(t,v)=>{
    const p=line.getPoint(v),a=t*U,ang=twist*(v-.17),r=.68*Math.pow(Math.max(0,1-v),.52)+.44*Math.sin(v*P)+edge*v;
    const u=w*Math.cos(a)*r,k=d*Math.sin(a)*r;
    return [p.x+u*Math.cos(ang)+k*Math.sin(ang),p.y,p.z+k*Math.cos(ang)-u*Math.sin(ang)];
  });
  add(o,g,(_,i)=>{
    const v=Math.floor(i/9)/12;
    return C(c1).lerp(C(c2),v*v).multiplyScalar((i%9===2||i%9===6?1.15:.86)*(v>.20&&v<.31?1.34:1));
  });
 }
 const hip=obj("hip","root",0,.925),body=obj("body",hip,0,.01),head=obj("head",body,0,.735);
 // Painted face wraps around a rounded jaw, with a raised nose and temple cut.
 const headRows=[[-.204,.013,.034,.086],[-.17,.09,.091,.048],[-.136,.137,.139,.026],[-.102,.168,.162,.012],[-.068,.185,.175,.005],[-.034,.19,.182],[0,.19,.186],[.034,.189,.187],[.068,.18,.178],[.102,.167,.166],[.136,.146,.145],[.17,.108,.11],[.204,.025,.025]];
 const faceGeo=shape(headRows,56),vp=faceGeo.attributes.position;
 for(let i=0;i<vp.count;i++){
   const x=vp.getX(i),y=vp.getY(i),z=vp.getZ(i);
   if(z>0)vp.setZ(i,z+.018*Math.exp(-x*x/.0008-(y+.063)**2/.0009));
 }
 faceGeo.computeVertexNormals();
 form(body,[[.49,.074,.068],[.562,.06,.062],[.64,.064,.068]],skin);
 // Crown, soft fringe, swept side locks, plum hairpins and trailing ribbons.
 form(head,[[-.225,.065,.078,-.07],[-.18,.144,.121,-.085,-.019],[-.087,.206,.153,-.065],[.056,.226,.184,-.058],[.152,.207,.198,-.01],[.212,.153,.15],[.247,.074,.077],[.255,.001,.001]],p=>C(rootColor).lerp(C(hair),.4+p.y*1.6),32);
 for(let j=-4;j<=4;j++){
   const k=j/4,side=j<0?-1:1,tip=[.02,.062,.046,.015,-.079][Math.abs(j)]+(j<0?-.012:0);
   const x=k*.178+Math.sin(j*5)*.006;
   lock(head,[[x*.32-.038,.214,.068],[x*.72-.021,.177,.151-k*k*.045],[x,.097,.207-k*k*.097],[x+side*.031+.012,tip,.202-k*k*.122]],.039+Math.abs(k)*.012,.025,hair,rootColor,k*.52);
 }
 lock(head,[[-.04,.196,.115],[-.064,.167,.161],[-.038,.103,.213],[.042,.023,.21]],.035,.021,hair,rootColor,.75);
 for(const s of [-1,1]){
  ball(head,.184*s,-.048,0,.035,.052,.034,skin);
  lock(head,[[s*.03,.226,0],[s*.14,.176,.072],[s*.191,.037,.091],[s*.193,-.082,.105],[s*.16,-.272,.127]],.05,.03,hair,glow,s*.31);
  lock(head,[[s*.06,.2,.024],[s*.168,.112,.097],[s*.2,-.074,.058],[s*.242,-.169,.135]],.035,.035,rootColor,hair,-s*.64);
  ball(head,s*.207,-.102,-.004,.014,.019,.014,gold);
  gem(head,s*.211,-.155,-.004,.04,jade);
  for(let k=0;k<5;k++){
    const a=k*U/5;
    ball(head,s*(.203+Math.cos(a)*.034),.058+Math.sin(a)*.034,.077,.036,.016,.017,k%2?lit:white,s*a);
  }
  gem(head,s*.209,.058,.098,.025,gold);
  gem(head,s*.208,.06,.107,.016,jade);
  for(let j=0;j<3;j++)gem(head,s*(.221+j*.019),.098+j*.016,.006-j*.032,.058+j*.013,j===1?lit:gold,-s*(.44+j*.14));
 }

 // Cascading twin tails tied high, ending in transparent-seeming sea glass tips.
 for(const s of [-1,1]){
  const t=obj("tail"+s,head,s*.138,.073,-.152);
  for(let k=0;k<4;k++){
   const f=k/3;
   lock(t,[[0,.04,0],[s*(.126-.068*f),-.04,-.036-f*.035],[s*(.175-.133*f),-.3,-.097-f*.022],[s*(.111-.1*f),-.588,-.096-f*.074],[s*(.206-.13*f),-.791+.07*f,-.18],[s*(.284-.108*f),-.96+.058*k,-.124-.065*f]],.083-.008*f,.039,k===3?hair:rootColor,k<3?glow:hair,s*.45);
  }
  for(let j=0;j<2;j++){
   const x=.114+j*.062;
   cord(t,[[0,0,-.02],[s*x,-.158,-.088],[s*(x+.015),-.325,-.146],[s*(x-.04),-.524,-.16]],.004,j?lit:glow);
   gem(t,s*(x-.04),-.54,-.16,.028,j?gold:jade);
  }
  ball(head,s*.128,.095,-.185,.065,.042,.044,gold);
  for(let i=0;i<2;i++)gem(head,s*(.169+.048*i),.151-.044*i,-.19,.093,i?sea:white,-s*(.57+i*.86));
 }
 cord(head,[[-.126,.158,-.166],[0,.067,-.25],[.126,.158,-.166]],.007,gold);
 gem(head,0,.064,-.247,.051,lit);gem(head,0,.065,-.267,.037,jade);
 // Bodice, crossing gold soutache, high collar and four pointed brooch.
 form(body,[[-.06,.154,.117],[.024,.17,.12],[.16,.124,.083],[.272,.139,.1],[.34,.17,.123,.016],[.399,.177,.121,.018],[.47,.197,.097],[.503,.179,.086],[.535,.078,.069]],white);
 form(body,[[.03,.177,.125],[.187,.133,.096],[.247,.146,.1],[.278,.149,.11]],dark);
 for(const h of [.053,.154,.237])band(body,h,h===.053?.174:.145,h===.053?.125:.104,.009,gold);
 band(body,.529,.091,.081,.034,sea);
 band(body,.559,.094,.084,.006,lit);
 for(const s of [-1,1]){
  cord(body,[[s*.118,.489,.083],[s*.108,.428,.119],[s*.08,.364,.145],[0,.291,.119]],.011,sea);
  cord(body,[[s*.19,.487,.045],[s*.126,.369,.107],[s*.052,.253,.113],[0,.18,.104]],.007,gold);
  cord(body,[[s*.172,.465,-.061],[s*.12,.366,-.106],[0,.261,-.112]],.009,gold);
  cord(body,[[s*.13,.243,.055],[s*.094,.145,.086],[s*.14,.077,.086]],.006,lit);
  ball(body,s*.19,.467,-.004,.087,.051,.119,sea,-s*.32);
  gem(body,s*.188,.498,.059,.062,gold,-s*.64);
 }
 for(const sign of [-1,1]){
  const y=sign===1?.414:.398,z=sign===1?.146:-.118;
  for(let i=0;i<4;i++){const a=i*P/2;gem(body,.045*Math.sin(a),y+.045*Math.cos(a),z,.051,lit,-a)}
  gem(body,0,y,z+sign*.026,.061,sea);gem(body,0,y,z+sign*.043,.046,jade);
 }
 const skirt=obj("skirt",hip,0,.075);
 for(const [h,w,d,c,dy] of [[-.403,.329,.28,white,.057],[-.375,.345,.292,sea,.058],[-.329,.34,.29,dark,.068],[-.291,.334,.287,white,.073]]){
   form(skirt,[[h,w,d,-.035,dy],[h+.12,w*.84,d*.86,-.025,dy*.51],[0,.15,.114]],c,48,.064);
   form(skirt,[[h+.012,w-.001,d,-.035,dy],[h+.021,w-.005,d-.003,-.035,dy]],gold,48,.061);
 }
 for(let i=0;i<12;i++){
  const a=i*U/12;
  gem(skirt,.34*Math.sin(a),-.239+.067*Math.cos(a),.296*Math.cos(a)-.033,.031,i%2?gold:sea);
   const stripe=[.18,.258,.349].map((w,j)=>[w*Math.sin(a),[-.006,-.14,-.278][j]+j*.036*Math.cos(a),w*.868*Math.cos(a)-.016*j]);
   cord(skirt,stripe,.0038,gold);
 }
 form(hip,[[.039,.191,.146],[.112,.166,.119]],crimson);
 band(hip,.109,.17,.124,.007,gold);band(hip,.038,.193,.15,.007,lit);
 for(let j=0;j<12;j++){
   const a=j*U/12;
   gem(hip,.18*Math.sin(a),.073,.134*Math.cos(a),.016,lit);
 }
 for(const s of [-1,1]){
   ball(hip,s*.089,.072,-.125,.107,.047,.06,crimson,.33*s);
   const train=obj("train"+s,hip,s*.075,.065,-.139);
   const trail=[[0,0,0],[s*.1,-.125,-.084],[s*.191,-.361,-.142],[s*.13,-.582,-.194],[s*.233,-.791,-.189]];
   lock(train,trail,.077,.018,sea,glow,s*.81,.12);
   cord(train,trail.map(([x,y,z],i)=>[x,y,z-(i===4?.014:.023)]),.005,lit);
   gem(train,s*.233,-.798,-.189,.036,gold);
   const arm=obj("arm"+s,body,s*.218,.452),hand=obj("hand"+s,arm,0,-.283);
   ball(arm,0,-.038,0,.064,.092,.07,white);
   form(arm,[[-.29,.048,.047],[-.161,.071,.071],[-.099,.091,.085],[-.027,.062,.067],[.047,.012,.012]],white);
   band(arm,-.109,.093,.086,.011,sea);band(arm,-.14,.084,.083,.007,gold);
   form(arm,[[-.291,.056,.056],[-.183,.076,.076]],dark);
   band(arm,-.185,.077,.077,.007,gold);
   ball(hand,0,0,0,.049,.054,.05,dark);
   form(hand,[[-.247,.083,.078],[-.114,.054,.06],[-.021,.056,.053],[.025,.039,.041]],sea);
   band(hand,-.246,.084,.079,.012,gold);band(hand,-.216,.081,.076,.014,white);
   ball(hand,0,-.298,0,.043,.079,.052,skin);
   ball(hand,-s*.025,-.287,.04,.023,.046,.018,skin,-s*.24);
   const leg=obj("leg"+s,hip,s*.087,-.018),ankle=obj("ankle"+s,leg,0,-.407);
   form(leg,[[-.42,.059,.066],[-.34,.073,.078],[-.158,.095,.096],[-.02,.088,.095],[.057,.045,.055]],boot);
   band(leg,-.329,.079,.083,.018,sea);
   band(leg,-.314,.08,.086,.006,gold);
   ball(ankle,0,-.012,.006,.063,.073,.07,boot);
   form(ankle,[[-.392,.052,.066],[-.283,.045,.051],[-.147,.071,.078,-.014],[-.068,.071,.069],[-.026,.063,.067]],dark);
   band(ankle,-.091,.075,.077,.012,gold,-.009);
   band(ankle,-.313,.054,.062,.017,sea);
   gem(ankle,s*.068,-.136,-.014,.051,jade);
   ball(ankle,0,-.389,.034,.06,.074,.096,dark);
   ball(ankle,0,-.431,.061,.067,.052,.138,boot);
   ball(ankle,0,-.469,.064,.07,.023,.141,gold);ball(ankle,0,-.479,.064,.068,.018,.139,dark);
 }
 gem(hip,0,.079,-.188,.076,gold);gem(hip,0,.079,-.213,.05,jade);
 const pieces=[];
 for(const [id,a] of batches){
  const g=new T.BufferGeometry();
  for(const [attr,k] of [["position","p"],["normal","n"],["color","c"]])g.setAttribute(attr,new T.Float32BufferAttribute(a[k],3));
  g.setIndex(a.ix);pieces.push([id,g]);
 }
 return {data,pieces,faceGeo}
}

const toon=new T.ShaderMaterial({
 side:T.DoubleSide,vertexColors:true,
 vertexShader:`varying vec3 albedo,n;varying float night;
 void main(){albedo=color;n=normalMatrix*normal;
 night=step(270.,cameraPosition.x)*(1.-step(780.,cameraPosition.x));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
 fragmentShader:`varying vec3 albedo,n; varying float night;
 void main(){
   vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;
   float light=dot(N,normalize(vec3(-.52,.73,.44)));
   vec3 shade=mix(vec3(.62,.61,.78),vec3(1.06,1.02,1.),smoothstep(.06,.23,light));
   shade*=mix(vec3(1.),vec3(.70,.8,1.),night);
   float rim=pow(1.-abs(N.z),3.8)*(.3+.7*max(.0,N.y));
   float hair=smoothstep(.04,.25,albedo.b-albedo.r);
   float streak=pow(max(0.,dot(N,normalize(vec3(-.11,.46,.88)))),23.);
   vec3 base=albedo*shade+mix(vec3(.66,.7,.64),vec3(.31,.8,1.),night)*rim*.49;
   base+=vec3(.061,.095,.14)*hair*streak;
   base*=mix(.60,1.,smoothstep(0.,.16,abs(N.z)));
   gl_FragColor=vec4(base,1.);
   #include <colorspace_fragment>
 }`});
window.makeTraveler=function(world,variant=0,guest=false){
 const root=new T.Group(),base=new T.Group();root.name="Xiyin";base.name="Rig";base.rotation.y=P;root.add(base);
 world.scene.add(root);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.18,.87),new T.MeshBasicMaterial({map:world.realm.soft,color:0x0a112b,transparent:true,opacity:.8,depthWrite:false}));
 shadow.rotation.x=-P/2;shadow.visible=!!world.realm.soft;world.scene.add(shadow);
 const faceMat=new T.MeshBasicMaterial();
 let joints,mesh;
 function dress(index){
  variant=index;
  if(!variants.has(index))variants.set(index,design(index));
  const {data,pieces,faceGeo}=variants.get(index);
  base.clear();joints={root:base};
  for(const [id,v] of Object.entries(data)){
    const g=new T.Group();g.name=id;g.position.set(v.x,v.y,v.z);joints[v.parent].add(g);joints[id]=g;
  }
  for(const [id,geo] of pieces)joints[id].add(new T.Mesh(geo,toon));
  faceMat.map=face(false,index);face(true,index);
  mesh=new T.Mesh(faceGeo,faceMat);mesh.name="Face";joints.head.add(mesh);
 }
 dress(variant);
 let stride=0,move=0,air=0,heel=0,wasUp=false,blinkSeed=Math.random()*3.6;
 const smallLight=guest?null:world.flare(0,0,0,0x9ffffc,.44);
 function animate(t,dt,speed,jump,floor,pose=0){
   let {hip,body,head,skirt}=joints;
   const k=1-Math.exp(-dt*13),sprint=Math.min(1,Math.max(0,(speed-4)/3.5));
   move+=(Math.min(1,speed/4.6)-move)*k;
   air+=(Number(jump)-air)*k;if(!jump&&wasUp)heel=1;wasUp=jump;
   heel*=Math.exp(-dt*14);
   stride+=dt*speed*(1.95-.19*sprint);
   const walk=move*(1-air),swing=Math.sin(stride)*walk,breath=Math.sin(t*2.46),float=Math.sin(t*1.98),plane=SkyWorld.surface(root.position.x,root.position.z)?.top||0;
   base.position.y=plane-.126;
   hip.position.y=.925+.006*breath+walk*(.012-.044*Math.cos(2*stride))-.067*heel;
   hip.rotation.y=.102*swing;hip.rotation.z=.032*swing;
   body.rotation.x=.15*move+.09*move*sprint+.095*air+.13*heel;
   body.rotation.z=-.071*swing;body.rotation.y=-.24*swing;
   head.rotation.x=-body.rotation.x*.73+.024*Math.cos(2*t);head.rotation.z=.033*float;head.rotation.y=.092*float+.1*swing;
   faceMat.map=face((t+blinkSeed)%3.74<.121,variant);
   skirt.rotation.x=.17*move+.08*air;skirt.rotation.z=.042*swing+.018*float;
   for(const s of [-1,1]){
    const leg=joints["leg"+s],knee=joints["ankle"+s],arm=joints["arm"+s],hand=joints["hand"+s],tail=joints["tail"+s],ribbon=joints["train"+s];
    leg.rotation.x=-s*swing*(.75+.24*sprint)-.18*walk-air*(.39+.43*s);
    leg.rotation.z=s*.064; knee.rotation.x=.046+(Math.max(0,-s*Math.cos(stride))*(1.11+.31*sprint)+.1)*walk+air*(.73-.13*s)+.35*heel;
    arm.rotation.x=s*swing*.82+.04+.25*walk;arm.rotation.z=s*(.158+.07*move+.027*breath+.93*air+pose*1.36);
    hand.rotation.x=-.21-.76*walk-.15*air-pose*.45;
    tail.rotation.x=.06+.062*float+.45*move+.13*air+walk*.114*Math.sin(2*stride-.46);
    tail.rotation.z=s*(.04+.03*breath+.094*move+.104*air)+.067*swing;
    ribbon.rotation.x=.08+.03*float+.55*move+.25*air+.13*walk*Math.sin(2*stride-.87);
    ribbon.rotation.z=.108*swing+s*(.08+.05*Math.sin(t*2.3));
   }
   shadow.position.set(root.position.x,floor+plane+.013,root.position.z);shadow.material.opacity=jump?.32:.79;
   if(smallLight)smallLight.position.set(root.position.x-.66*Math.cos(root.rotation.y),root.position.y+1.38+.087*Math.sin(t*3),root.position.z+.66*Math.sin(root.rotation.y));
 }
 function visible(on){root.visible=shadow.visible=on;if(smallLight)smallLight.visible=on}
 function remove(){world.scene.remove(root,shadow);shadow.geometry.dispose();faceMat.dispose();shadow.material.dispose();if(smallLight)world.scene.remove(smallLight)}
 return {root,animate,dress,visible,remove,get variant(){return variant}};
};
})();

// Interactive turntable on the title screen. Nothing renders here while the world is active.
window.skyWardrobe=function(choice,select){
 const T=THREE,$=s=>document.querySelector(s),canvas=$("#hero"),dock=$("#colors");
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.03,8);
 const actor=makeTraveler({scene,realm:{soft:null}},choice,true);actor.root.position.y=.13;
 let renderer=null,drag=null,yaw=.29,desired=.29,zoom=false,back=0,last=0,frame=0;
 function mark(){
   Array.from(dock.children).forEach((b,i)=>b.setAttribute("aria-pressed",String(i===choice)));
   $("#looks span").textContent="汐音 · "+skyLooks[choice][0];
 }
 skyLooks.forEach(([name,,,v],i)=>{
  const b=document.createElement("button");b.type="button";b.title=name;b.setAttribute("aria-label",name);
  b.style.setProperty("--tone","#"+v.toString(16).padStart(6,"0"));
  b.onclick=()=>{choice=i;actor.dress(i);select(i);mark()};dock.append(b)
 });
 mark();
 function size(){
   if(!renderer||!canvas.clientWidth||!canvas.clientHeight)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   renderer.setPixelRatio(Math.min(1.75,devicePixelRatio,Math.sqrt(880000/w/h)));
   renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
 }
 function paint(ms){
   if($("#cover").hidden){frame=0;return}
   frame=requestAnimationFrame(paint);if(ms-last<32||document.hidden)return;
   const dt=Math.min(.08,(ms-last)/1000),t=ms*.001;last=ms;
   yaw+=(desired-yaw)*(1-Math.exp(-15*dt));back+=(Number(zoom)-back)*(1-Math.exp(-9*dt));
   actor.root.rotation.y=yaw+.08*Math.sin(t*1.34);
   actor.animate(t,dt,0,false,0);
   const y=1+back*.47;
   cam.position.set(0,y,-(4.04-2.14*back));cam.lookAt(0,y,0);renderer.render(scene,cam);
 }
 $("#zoom").onclick=()=>{zoom=!zoom;$("#zoom").textContent=zoom?"全身":"近景"};
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag===null)return;desired+=(e.clientX-drag)*.016;drag=e.clientX};
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
 addEventListener("resize",size);
 function show(){
   if(!renderer)renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
   size();if(!frame)frame=requestAnimationFrame(paint);
 }
 show();return {show};
};
