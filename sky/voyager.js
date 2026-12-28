"use strict";
window.makeTraveler=world=>{
 const T=THREE,P=Math.PI,mats=new Map(),root=new T.Group();world.scene.add(root);
 const blue=0x164467,dusk=0x172843,ink=0x212334,azure=0x126680,leather=0x693d30,honey=0xffae27,gold=0xffce65,skin=0xb77754;
 function group(parent,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
 function mesh(parent,geo,color,x,y,z){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:color===gold?.36:.71,metalness:color===gold?.29:0}));
  const o=new T.Mesh(geo,mats.get(color));o.position.set(x,y,z);parent.add(o);return o;
 }
 const ball=(p,x,y,z,w,h,l,c)=>{const o=mesh(p,new T.SphereGeometry(1,14,10),c,x,y,z);o.scale.set(w,h,l);return o};
 const cyl=(p,x,y,z,top,bot,h,c,l=1)=>{const o=mesh(p,new T.CylinderGeometry(top,bot,h,14),c,x,y,z);o.scale.z=l;return o};
 const cube=(p,x,y,z,w,h,d,c)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 const body=group(root),hip=group(body,0,.91),head=group(hip,0,.694,-.024);
 const left=[],right=[];
 for(let j=0;j<2;j++){
  const side=j?1:-1,leg=group(hip,side*.118,-.017,0),knee=group(leg,0,-.39,.0),arm=group(hip,side*.254,.478,0),hand=group(arm,0,-.317,.013);
  cyl(leg,0,-.184,0,.11,.084,.409,ink);
  ball(knee,0,0,0,.088,.097,.083,ink);
  cyl(knee,0,-.175,0,.105,.072,.334,leather,.88);
  cyl(knee,0,-.056,0,.122,.11,.099,dusk);
  cyl(knee,0,-.086,0,.124,.124,.024,gold);
  ball(knee,0,-.347,-.036,.105,.116,.15,leather);
  ball(knee,0,-.398,-.063,.11,.071,.19,ink);
  cyl(arm,0,-.163,0,.119,.082,.323,blue);
  ball(arm,0,.003,.0,.136,.118,.149,azure);
  cyl(arm,0,-.076,0,.154,.117,.081,dusk);
  cyl(arm,0,-.109,0,.131,.137,.021,gold);
  ball(hand,0,0,0,.088,.089,.089,ink);
  cyl(hand,0,-.122,0,.097,.068,.246,leather);
  cyl(hand,0,-.057,0,.107,.101,.059,gold);
  cyl(hand,0,-.205,0,.079,.08,.035,gold);
  ball(hand,0,-.292,-.016,.067,.096,.075,ink);
  (j?right:left).push(leg,knee,arm,hand);
 }
 cyl(hip,0,.241,0,.239,.159,.511,blue,.755);
 ball(hip,0,.443,0,.313,.162,.169,dusk);
 cyl(hip,0,-.012,0,.173,.306,.316,azure,.82);
 cyl(hip,0,-.183,0,.31,.324,.039,gold,.82);
 cyl(hip,0,.144,0,.212,.219,.117,leather,.92);
 cube(hip,0,.19,.192,.071,.645,.027,leather).rotation.z=-.72;
 const bag=group(hip,-.241,.043,.102);bag.rotation.z=-.16;
 cube(bag,0,0,0,.16,.189,.147,leather);
 cube(bag,0,.044,.081,.169,.084,.04,0x936040);
 ball(bag,0,.018,.111,.023,.022,.011,gold);
 ball(head,0,0,0,.196,.224,.206,skin);
 ball(head,0,.048,.037,.259,.276,.259,dusk);
 ball(head,0,.051,-.086,.225,.255,.162,ink);
 ball(head,0,-.011,-.157,.166,.172,.115,skin);
 for(const sign of [-1,1]){
  ball(head,.164*sign,.008,-.176,.045,.178,.088,0x432b26).rotation.z=sign*.17;
  ball(head,.069*sign,-.007,-.258,.022,.031,.014,ink);
  ball(head,.076*sign,.004,-.271,.007,.009,.006,0xfce7a1);
  ball(head,.213*sign,.043,-.04,.034,.186,.152,blue);
  ball(head,.14*sign,.138,-.199,.064,.125,.074,0x392a2a).rotation.z=sign*.45;
 }
 ball(head,0,-.089,.095,.237,.133,.193,blue);
 ball(head,0,.204,.166,.169,.123,.177,blue);
 const hood=mesh(head,new T.TorusGeometry(.217,.016,5,32),gold,0,.045,-.125);hood.scale.y=1.115;
 ball(head,0,.062,.297,.066,.108,.018,gold);
 ball(head,0,.064,.309,.043,.077,.016,azure);
 // A woven traveling hat, hanging silk knots and moving embroidered mantle.
 const hat=group(head,0,.245,.01);hat.rotation.x=.092;
 const weave=SkyArt.canvas(512,146,(g,w,h,r)=>{
   const q=g.createLinearGradient(0,0,0,h);
   q.addColorStop(0,"#724837");q.addColorStop(.51,"#382937");q.addColorStop(1,"#12263c");g.fillStyle=q;g.fillRect(0,0,w,h);
   for(let j=0;j<128;j++){
     g.fillStyle=j%8?"#dcad6729":"#edb77496";g.fillRect(j*4,0,1.35,h);
   }
   for(let j=0;j<35;j++){
     g.fillStyle=j%2?"#cf783b42":"#070f228f";g.fillRect(0,j*4,w,1.6);
   }
   g.fillStyle="#ffd585";g.fillRect(0,h-12,w,3);g.fillRect(0,h-6,w,1);
 });
 const straw=new T.Mesh(new T.CylinderGeometry(.064,.442,.21,40,1,true),new T.MeshStandardMaterial({map:weave,side:T.DoubleSide,roughness:.65}));
 hat.add(straw);cyl(hat,0,-.107,0,.444,.447,.014,gold);cyl(hat,0,.103,0,.06,.078,.047,honey);
 ball(hat,0,.146,0,.04,.05,.04,0x42dbc4);
 const tassel=group(hat,-.297,-.101,.26);
 cyl(tassel,0,-.076,0,.005,.005,.15,gold);
 ball(tassel,0,-.145,0,.024,.031,.024,0x43c6b9);
 cyl(tassel,0,-.216,0,.015,.039,.133,0xc53b30);
 const robe=group(hip,0,.46,.155);
 function cape(wide,color,start,end,z){
  const cols=28,rows=22,arr=[],tri=[],uv=[];
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const u=k/cols*2-1,v=start+(end-start)*j/rows;
    arr.push(u*(.276+.224*v)*wide,-v*.977+.019*Math.cos(u*6)+.062*u*u*v,z+.285*v+.048*Math.cos(u*14)*v-.136*u*u);uv.push((u+1)/2,1-v);
    const i=j*(cols+1)+k;if(j&&k)tri.push(i-cols-2,i-1,i,i-cols-2,i,i-cols-1);
  }
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(arr,3));geo.setIndex(tri);geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return mesh(robe,geo,color,0,0,0);
 }
 const cloak=cape(1,blue,0,1,0);
 cloak.material=new T.MeshStandardMaterial({map:SkyArt.silk(),side:T.DoubleSide,roughness:.69,emissive:0x041122});
 const seam=cloak.geometry.attributes.position,base=seam.array.slice();
 const gem=mesh(robe,new T.OctahedronGeometry(.056),gold,0,-.459,.205);gem.scale.y=1.76;
 ball(robe,0,-.456,.249,.028,.057,.021,0x5cfcf2);
 cyl(hip,0,.562,0,.27,.317,.12,honey,.9);
 cyl(hip,0,.537,0,.298,.313,.034,0xda7425,.886);
 ball(hip,.148,.568,.249,.111,.097,.085,honey);
 const scarf=group(hip,.16,.58,.275),tail=[];
 for(let i=0,p=scarf;i<10;i++){
  const part=group(p,i?.113:0,0,i?.042:0);const w=.145-i*.005;
  const o=cube(part,.056,0,.023,.135,w,.025,i===8?gold:honey);o.rotation.y=-.36;
  p=part;tail.push(p);
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(1.54,1.69),new T.MeshBasicMaterial({map:world.realm.soft,color:0x151529,transparent:true,opacity:.62,depthWrite:false}));
 shadow.rotation.x=-P/2;shadow.scale.y=.66;world.scene.add(shadow);
 const sprite=group(world.scene);
 const light=world.flare(0,0,0,0xffca58,.95);
 mesh(sprite,new T.OctahedronGeometry(.099),gold,0,0,0);
 const wings=[-1,1].map(sign=>ball(sprite,sign*.12,.037,0,.121,.04,.044,0xc0fffe));
 let stride=0;
 return {root,animate(t,dt,speed,jump,floor){
  const k=Math.min(1,speed/4.2);stride+=dt*(speed*1.62+2.65);const f=Math.sin(stride)*k;
  const ground=SkyWorld.surface(root.position.x,root.position.z)?.top||0;
  body.position.y=ground-.158+Math.abs(Math.cos(stride))*.048*k+.005*Math.sin(2.5*t);
  hip.rotation.y=f*.067;hip.rotation.x=-.084*k;head.rotation.y=Math.sin(t*1.4)*.074;
  let j=0;
  for(const [leg,knee,arm,hand] of [left,right]){
   const u=j++?1:-1;
   leg.rotation.x=jump?.32*u+.13:u*f*.62+.05;
   knee.rotation.x=-.11-.64*k*Math.max(0,-Math.cos(stride)*u)-(jump?.32:0);
   arm.rotation.x=-u*f*.56;arm.rotation.z=u*(.135+.119*k+(jump?1.05:0));
   hand.rotation.x=.187+.34*k;
  }
  tassel.rotation.x=.17+.57*k+.11*Math.cos(t*3.41);tassel.rotation.z=.16*Math.sin(t*3.09);
  for(let i=0;i<seam.count;i++){
    const j=i*3,f=Math.max(0,-base[j+1]-.32);
    const wave=Math.sin(t*(4.3+k*3.15)+base[j]*11-7*f);
    seam.setXYZ(i,base[j]+.076*f*f*Math.cos(4*t-f*8),base[j+1]+f*f*.054*wave,base[j+2]+(.092+.13*k)*wave*f*f);
  }
  seam.needsUpdate=true;cloak.geometry.computeVertexNormals();
  robe.rotation.x=-.103-.19*k+Math.sin(t*5)*.039;
  tail.forEach((p,i)=>{p.rotation.z=.15*Math.sin(t*5-i*.58)-.021;p.rotation.y=-.14*k+.052*Math.sin(t*3.7-i*.7)});
  shadow.position.set(root.position.x+.02,floor+ground+.016,root.position.z-.03);shadow.material.opacity=jump?.32:.88;
  sprite.position.copy(root.position).add(new T.Vector3(-.83,1.62+.13*Math.sin(t*3.4),-.34).applyAxisAngle(new T.Vector3(0,1,0),root.rotation.y));
  light.position.copy(sprite.position);wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.76*Math.sin(t*19)+.34));
 }};
};
