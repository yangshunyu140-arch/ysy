"use strict";
// Atelier • Xiyin & Lingyu. Meshes are built once per style and shared across characters.
(()=>{
const T=THREE,P=Math.PI,U=2*P,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x);
const looks=[
 ["潮汐",0x1a1e49,0x3d518a,0x5cdada,0x117d9b,0x91f9e6,0xe06753],
 ["栖霞",0x591939,0xbd5160,0xffb888,0xb83146,0xffdc87,0x55254c],
 ["月白",0x8785b9,0xf5f2ff,0xb396ff,0x7452a2,0xe2c9ff,0x815286],
 ["青竹",0x11253c,0x205266,0x8fe7b1,0x128472,0xb7ffcc,0xb84738],
 ["铃羽",0xc16752,0xffbd85,0xffedcf,0xc65169,0xffdd72,0x6d4485]
];
window.skyLooks=looks.slice(0,4);
const faceMaps=new Map(),variants=new Map();
function face(sleep,variant){
 const id=sleep?5:variant;
 if(faceMaps.has(id))return faceMaps.get(id);
 const m=SkyArt.canvas(1536,512,c=>{
   const ellipse=(x,y,w,h,a,color)=>SkyArt.oval(c,x,y,w,h,a,color);
   const path=(d,col,w)=>{const p=new Path2D(d);if(w){c.strokeStyle=col;c.lineWidth=w;c.lineCap="round";c.stroke(p)}else{c.fillStyle=col;c.fill(p)}};
   const grad=c.createLinearGradient(0,0,0,512);
   for(const [v,t] of [[0,"#ba6265"],[.22,"#ed9e8f"],[.39,"#ffdbc6"],[.51,"#ffebdd"],[.67,"#ffdec8"],[.80,"#ffe6d1"],[.93,"#ffd6bf"],[1,"#d87675"]])grad.addColorStop(v,t);
   c.fillStyle=grad;c.fillRect(0,0,1536,512);c.translate(768,0);
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    c.save();c.translate(149,333);c.scale(1,.57);
    const blush=c.createRadialGradient(0,0,1,0,0,97);blush.addColorStop(0,"#ff77796f");blush.addColorStop(1,"#ff907100");ellipse(0,0,98,98,0,blush);c.restore();
    for(let j=0;j<3;j++)path("M"+(117+j*14)+" 326l-5 9","#d2747085",1.75);
    path("M42 202 Q114 170 183 202 Q116 182 49 211Z",["#493259","#853244","#995f88","#393347","#ad5451"][variant]);
    path("M43 253Q92 191 157 219Q100 193 43 253Z","#bc6759a0");
    if(!sleep){
     c.translate(6,variant===4?-9:18);c.scale(.954,variant===4?1.036:.925);
     const lid="M35 281 C53 232 103 211 167 237 Q166 276 142 301 Q91 322 46 296Z";
     path(lid,"#fffef3");c.save();c.clip(new Path2D(lid));
     const col=["#008baa","#cb4b40","#8357be","#028870","#ce6c1c"][variant],iris=c.createLinearGradient(0,229,0,320);
     for(const [t,k] of [[0,"#100e34"],[.34,"#203257"],[.63,col],[.90,["#9cfff8","#ffde64","#f3aaff","#bcff82","#fff378"][variant]],[1,"#ffeda4"]])iris.addColorStop(t,k);
     ellipse(96,264,46,55,0,"#321e41");ellipse(96,264,42,51,0,iris);
     ellipse(93,260,18,31,0,"#151539");
     path("M59 274 Q70 303 97 293 Q116 297 134 273 Q122 310 99 316 Q64 312 59 274Z","#fde4b535");
     path("M94 268l3 9 6 2-6 2-3 8-2-8-6-2 6-2Z","#cefff58f");
     for(let j=0;j<7;j++){const a=j*.326+.46;ellipse(96+31*Math.cos(a),263+36*Math.sin(a),2,5,a-1.57,"#fff0adbc")}
     path("M33 263 Q102 211 165 261L173 204H23Z","#471d493d");
     ellipse(74,248,12,10,.23,"#ffffff");ellipse(66,265,4,3,.2,"#ffffff");ellipse(115,286,6,5,0,"#fffede");
     path("M124 241l3 8 7 3-7 2-3 9-2-9-7-2 7-3Z","#ffffff");
     c.restore();
     path("M35 282C56 213 127 208 158 229L179 215L171 232L192 226Q184 242 163 247L167 265L154 246Q82 209 35 282Z","#241a3a");
     path("M41 272Q51 223 107 220Q59 229 41 272Z","#663343");
     path("M122 306Q152 303 161 282","#823f45",3);path("M177 230l18-11-16 18M169 234l12-25-21 23","#46203a");
     path("M158 287l10 1-15 6Z","#622e3b");
    }else path("M33 274Q100 306 171 263L186 255L178 269L191 269Q107 320 33 274Z","#341f36");
    c.restore();
   }
   ellipse(-2,331,6,3,-.2,"#fffdf1");
   path("M-6 346L-1 353 6 350","#be645b",2.3);
   const lip=c.createRadialGradient(0,396,2,0,396,40);lip.addColorStop(0,"#ff9d914a");lip.addColorStop(1,"#ff879000");
   ellipse(0,395,44,12,0,lip);
   path("M-36 390Q-8 404 6 396 Q26 396 37 386 Q17 403 2 400 Q-19 403-36 390Z","#962f47");
   path("M-12 408Q-4 410 10 408","#fff7ea",3);
   if(variant===4)path("M0 146 l4 13 9 5-9 3-4 15-4-15-9-3 9-5Z","#e99245");
 });
 faceMaps.set(id,m);return m;
}
function design(variant,light){
 const [,rootColor,hair,glow,sea,jade,crimson]=looks[variant];
 const rose=variant===1,moon=variant===2,green=variant===3,angel=variant===4;
 const dark=[0x142040,0x321937,0x342155,0x10283b,0x62265a][variant];
 const boot=[0x2a3466,0x5b2a55,0x533785,0x165659,0xad4e6f][variant];
 const white=0xfff6e4,gold=0xf2af50,lit=0xffe799,skin=0xffdfcc,silk=[0xc1edff,0xffc1ac,0xe3deff,0xcbffc5,0xffdeb8][variant],brass=0x975035;
 const blend=(a,b,t)=>C(a).lerp(C(b),Math.min(1,Math.max(0,t)));
 const tone=(a,b,y0,y1)=>p=>blend(a,b,(p.y-y0)/(y1-y0));
 const gild=p=>blend(gold,lit,.52+.45*Math.cos(17*p.x+21*p.y));
 const data={},batches=new Map();
 const obj=(id,parent,x=0,y=0,z=0)=>{data[id]={parent,x,y,z};return id};
 function add(o,g,tint,cen=V(),rot=V()){
   if(!batches.has(o))batches.set(o,{p:[],n:[],c:[],ix:[]});
   const a=batches.get(o),start=a.p.length/3;
   if(!g.attributes.normal)g.computeVertexNormals();
   const q=new T.Quaternion().setFromEuler(new T.Euler(rot.x,rot.y,rot.z,"YXZ"));
   const pt=V(),normal=V(),solid=typeof tint==="function"?null:C(tint);
   for(let i=0;i<g.attributes.position.count;i++){
    pt.fromBufferAttribute(g.attributes.position,i).applyQuaternion(q).add(cen);
    normal.fromBufferAttribute(g.attributes.normal,i).applyQuaternion(q);
    const c=solid||tint(pt,i);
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
  return grid(light?Math.max(10,2*Math.round(n*.305)):n,rows.length-1,(t,v,j)=>{
   const [y,w,h,z=0,dy=0,ox=0]=rows[j],a=U*(t-.5),f=1+fold*Math.cos(a*12);
   return [ox+w*Math.sin(a)*f,y+dy*Math.cos(a),h*Math.cos(a)*f+z];
  });
 }
 function form(o,rows,c,n,fold){add(o,shape(rows,n,fold),c)}
 function ball(o,x,y,z,w,h,d,c,rz=0,rx=0,n=12){
   add(o,new T.SphereGeometry(1,light?Math.min(n,7):n,light?4:n>9?8:5).scale(w,h,d),c,V(x,y,z),V(rx,0,rz));
 }
 function band(o,y,w,d,h,c,z=0){form(o,[[y-h,w,d,z],[y+h,w,d,z]],c,16)}
 function cord(o,points,r,c){add(o,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),light?Math.max(3,points.length):Math.max(4,points.length*2-1),r,light?3:5),c)}
 function gem(o,x,y,z,k,c,rz=0){add(o,new T.OctahedronGeometry(1).scale(k*.66,k,k*.43),c,V(x,y,z),V(0,0,rz))}

 // Oriented cross sections keep tips fine even for horizontally sweeping curls.
 function plume(o,points,w,d,c1,c2,twist=0,shimmer=true,steps=17){
   if(light)steps=Math.max(5,Math.floor(steps*.53));
   const line=new T.CatmullRomCurve3(points.map(p=>V(...p)));line.arcLengthDivisions=light?22:48;
   const wdir=V(1,0,0),axis=V(0,0,1),a=V(),b=V(),q=V(),tan=V(),n=8;
   const g=grid(n,steps,(t,v,j,i)=>{
     if(!i){
       line.getPointAt(v,q);line.getTangentAt(v,tan);
       if(Math.abs(wdir.dot(tan))>.985)wdir.set(0,1,0);
       wdir.addScaledVector(tan,-tan.dot(wdir)).normalize();
       a.copy(wdir).applyAxisAngle(tan,twist*(v-.19));b.crossVectors(tan,a);
     }
     const f=typeof w==="function"?w(v):w*(.59*Math.pow(1-v,.6)+.57*Math.sin(P*Math.pow(v,.78))+.013);
     const h=typeof d==="function"?d(v):d*(.62*Math.pow(1-v,.7)+.47*Math.sin(P*v)+.01);
     return q.clone().addScaledVector(a,Math.cos(t*U)*f).addScaledVector(b,Math.sin(t*U)*h).toArray();
   });
   add(o,g,(p,i)=>{
     const v=Math.floor(i/(n+1))/steps,u=i%(n+1),crest=(u===2||u===6),rim=(u===0||u===4||u===8);
     const col=blend(c1,c2,v*v);
     if(shimmer&&v>.21&&v<.36&&crest)col.lerp(C(silk),.14);
     return col.multiplyScalar(rim?.58:crest?1.09:.9);
   });
 }
 function lily(o,x,y,z,r,ink,side=1,count=6){
   for(let i=0;i<count;i++){
     const t=i*U/count+.024,dx=Math.sin(t),dy=Math.cos(t);
     ball(o,x+dx*r*.49,y+dy*r*.49,z,r*.231,r*.484,r*.112,i%2?ink:white,-t,0,7);
   }
   gem(o,x,y,z+.007*side,r*.52,gold);
   gem(o,x,y,z+.012*side,r*.319,jade);
 }
 function star(o,x,y,z,k,c=lit){
   add(o,new T.OctahedronGeometry(1).scale(k*.29,k,k*.19),c,V(x,y,z));
   add(o,new T.OctahedronGeometry(1).scale(k*.71,k*.22,k*.17),c,V(x,y,z));
 }
 const hip=obj("hip","root",0,.986),body=obj("body",hip,0,.016),head=obj("head",body,0,.74);
 // Jaw, nasal bridge, flattened orbital plane, temples and chin. UV height follows real Y.
 const cranium=[[-.13,.003,.007,.074],[-.124,.022,.028,.061],[-.115,.042,.047,.057],
 [-.098,.067,.066,.044],[-.076,.09,.088,.029],[-.056,.105,.099,.021],[-.038,.112,.107,.014],
 [-.018,.115,.113,.007],[.004,.116,.118,.002],[.025,.116,.119,.001],
 [.052,.113,.116],[.075,.106,.109],[.098,.092,.095],[.115,.069,.079],[.126,.042,.047],[.13,.002,.004]];
 const faceGeo=shape(cranium,64),pos=faceGeo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   if(z>0){
    const f=Math.max(0,Math.cos(Math.abs(x)*10));
    const cheek=.0115*Math.sin(20*x)**2*Math.exp(-((y+.02)**2)/.007);
    const nose=.012*Math.exp(-x*x/.00019-(y+.047)**2/.00027)+.0037*Math.exp(-x*x/.00031-(y+.032)**2/.0014);
    const mouth=.003*Math.exp(-x*x/.0008-(y+.071)**2/.0001);
    pos.setZ(i,z+Math.min(1,z/.072)*(cheek*f+nose+mouth));
   }
   faceGeo.attributes.uv.setY(i,(y+.13)/.26);
 }
 faceGeo.computeVertexNormals();
 const neck=tone(0xfcb29a,skin,.605,.549);
 form(body,[[.475,.07,.066],[.534,.041,.046,-.006],[.576,.036,.041,-.006],[.636,.038,.045],[.666,.047,.051]],neck,24);
 for(const s of [-1,1]){
   ball(head,.113*s,-.033,-.001,.019,.032,.018,skin,-s*.29,0,10);
   ball(head,.122*s,-.032,.009,.008,.019,.006,0xe69883,-s*.31,0,8);
 }
 // Sculpted crown. A broken parting frames the eyes instead of hiding the eyebrows.
 form(head,[[-.156,.045,.042,-.062],[-.126,.088,.086,-.063],[-.068,.127,.105,-.045],[-.005,.136,.115,-.035],
   [.049,.134,.125,-.012],[.086,.122,.123,0],[.12,.097,.103,-.002],[.143,.067,.072,-.009],[.156,.039,.044,-.01],[.161,.014,.018,-.012],[.162,.001,.002,-.012]],
   tone(rootColor,hair,-.13,.13),36);
 const side=rose||green?-1:1;
 // Nine locks with staggered tips, a narrow hairline and an asymmetric cowlick.
 const cuts=moon?[-.029,.009,.026,.031,.016,.004,.033,.021,-.052]:
    angel?[-.075,.01,.022,.006,.044,.03,.015,-.006,-.062]:
    [-.071,-.003,.032,.044,.029,.005,.023,.012,-.076];
 for(let j=-4;j<=4;j++){
   const k=j/4,v=j+4,rx=.111*k,dx=side*(rx+.014*Math.cos(3*k));
   const z=.132-.067*k*k;
   plume(head,[[side*(-.041+.024*k),.144,.021],[side*(rx*.51-.026),.117,.081-.021*k*k],
     [side*(rx*.83-.002),.081+.006*Math.sin(v),z-.014],[dx,.053-.016*k*k,z],[dx+.021*side*Math.cos(3.4*k),cuts[v],z+.001]],
     .0265+.006*Math.abs(k),.016,hair,rootColor,side*k*.59);
 }
 plume(head,[[-.032*side,.129,.05],[-.048*side,.099,.109],[-.036*side,.072,.134],[.011*side,.042,.143],[.039*side,.015,.128]],.019,.01,hair,rootColor,.39);
 plume(head,[[-.028*side,.12,.073],[-.067*side,.086,.121],[-.091*side,.035,.105],[-.115*side,.012,.092]],.008,.007,hair,hair,.29);
 plume(head,[[-.034*side,.122,.031],[-.047*side,.168,.012],[-.107*side,.18,-.005],[-.13*side,.154,.01]],.009,.004,hair,glow,.47);
 for(const s of [-1,1]){
   for(let k=0;k<3;k++){
     const f=k*.019;
     plume(head,[[s*.024,.149,.021-f*2],[s*.092,.121,.028-f*2],[s*.132,.053,.028-f*2],[s*.13,-.044,-.053-f*2]],
       .019,.012,hair,rootColor,s*.99,true,13);
   }
   // Temples, fine cheek wisps and suspended shell earrings.
   const short=angel||rose&&s===1;
   const drop=short?-.16:green?-.38:moon?-.289:-.253;
   plume(head,[[s*.02,.132,.01],[s*.101,.087,.071],[s*.114,.013,.072],[s*.109,-.085,.071],[s*.135,drop*.83,.099],[s*.092,drop,.128]],.028,.019,hair,angel?silk:glow,s*.78,true,21);
   plume(head,[[s*.072,.114,.049],[s*.114,.06,.071],[s*.103,-.052,.069],[s*.092,-.128,.086]],.012,.007,hair,hair,.38);
   plume(head,[[s*.044,.131,.014],[s*.124,.079,.029],[s*.133,.007,.024],[s*.137,-.094,.038],[s*.162,short?-.126:-.195,.073]],.021,.018,hair,rootColor,s*.29);
   ball(head,s*.134,-.055,.039,.009,.009,.008,gold,0,0,7);
   cord(head,[[s*.134,-.055,.041],[s*.138,-.083,.05],[s*.136,-.11,.057]],.0022,gold);
   gem(head,s*.136,-.114,.057,.021,lit);gem(head,s*.136,-.113,.063,.014,jade);
   if(s===-1||angel||moon){
    for(let i=0;i<(green?2:3);i++){
     const t=i*1./3;
     plume(head,[[s*.111,.032,.056],[s*(.139+.028*t),.074-.034*t,.038],[s*(.15+.053*t),.128-.085*t,.016-.065*t]],.015,.008,i===1?lit:white,i===1?gold:silk,.47,false,7);
    }
    lily(head,s*.125,.035,.077,.042,rose?crimson:lit);
   }else{
    cord(head,[[.088,.088,.094],[.113,.057,.084],[.125,.034,.069]],.003,gold);
    star(head,.118,.042,.088,.026);
   }
 }
 // Layered hair at the nape, with variations in crown and length.
 for(let i=-3;i<=3;i++){
    const k=i/3;
    const l=angel?-.183:moon?-.735:rose?-.295:green?-.385:-.245;
    plume(head,[[.023*k,.124,-.035],[.091*k,.053,-.117+.048*k*k],[.106*k,-.057,-.142+.052*k*k],
     [.107*k+.011,l*.72,-.17+.055*k*k],[.148*k+.026*Math.cos(2*i),l+.035*k*k,-.14+.024*k*k]],.034,.028,hair,moon?glow:rootColor,k*.71);
 }
 for(const s of [-1,1]){
   const tied=rose||green,px=tied?.037:.095,py=tied?.111:.053;
   const t=obj("tail"+s,head,s*px,py,-.116);
   const short=angel||moon;
   const len=[.93,.817,.56,1.034,.356][variant];
   const fan=tied?.58:short?.83:1;
   for(let k=0;k<4;k++){
     const f=k/3,L=len*(1-.203*f);if(light&&k===2)continue;
     const a=tied?.063:.127;
     plume(t,[[0,.006,0],[s*(a-.042*f)*fan,.018-.058*f,-.068-.02*f],
       [s*(.183-.112*f)*fan,-L*.235,-.107-.049*f],
       [s*(.114-.078*f)*fan,-L*.579,-.166+.025*f],
       [s*(.185-.125*f)*fan,-L*.858,-.179-.045*f],
       [s*(.291-.121*f)*fan,-L,-.094-.155*f]],
        (short?.039:.049)-f*.01,.026,k===1?hair:rootColor,k===3?hair:glow,s*.91,true,23);
   }
   for(let k=0;k<2;k++){
     const a=fan*(.079+k*.072);
     plume(t,[[0,.02,0],[s*a,-.01,-.098],[s*(a+.065),-.25*len,-.16],[s*a,-.55*len,-.196],[s*(a+.117),-.86*len,-.22]],.009,.006,hair,k?glow:lit,s*.71,false,15);
   }
   for(let i=0;i<3;i++)gem(head,s*(px+.034*i),py+.036-i*.027,-.152,.048,i===1?lit:sea,-s*(.77+i*.37));
   ball(head,s*px,py,-.145,.037,.028,.028,gold,0,0,9);
   cord(head,[[s*px,py,-.163],[s*.066,.003,-.166],[0,-.032,-.178]],.0031,gold);
 }
 star(head,0,-.031,-.184,.039,lit);gem(head,0,-.031,-.191,.021,jade);


 // A lined cutaway coat, the score-shaped lapel and embroidered waist.
 const shadeCloth=(a,b)=>p=>blend(a,b,Math.min(1,Math.abs(p.x*5))).multiplyScalar(.94+.06*Math.cos(29*p.y));
 form(body,[[-.072,.158,.115],[.023,.164,.119],[.082,.145,.108],[.16,.119,.088],[.23,.119,.083],
  [.287,.134,.093],[.345,.156,.108,.006],[.385,.163,.116,.013],[.413,.159,.113,.014],
  [.457,.158,.094,.011],[.484,.184,.078],[.506,.168,.067,-.005],[.526,.064,.054,-.002]],shadeCloth(white,silk),32);
 form(body,[[.032,.161,.121],[.093,.145,.109],[.15,.123,.094],[.215,.122,.089],
  [.26,.132,.091],[.286,.139,.097],[.313,.151,.11,-.004,-.034]],tone(dark,boot,.19,.32),32);
 form(body,[[.494,.09,.07],[.518,.061,.055],[.552,.052,.048,-.002],[.56,.055,.051,-.002]],dark,24);
 band(body,.555,.056,.052,.004,gold,-.002);band(body,.516,.067,.064,.003,lit);
 for(const s of [-1,1]){
   const panel=[[s*.071,.515,.053],[s*.118,.483,.074],[s*.13,.415,.093],[s*.115,.357,.091],[s*.067,.286,.098],[s*.022,.224,.102]];
   plume(body,panel,.032,.011,sea,dark,s*.49,false);
   cord(body,panel.map(([x,y,z],i)=>[x-s*(i===5?.002:.022),y+.007,z+.011]),.0045,gild);
   cord(body,[[s*.175,.461,.035],[s*.146,.386,.063],[s*.117,.331,.078],[s*.093,.275,.073],[s*.077,.195,.074],[s*.105,.098,.077]],.0045,gold);
   cord(body,[[s*.09,.286,.079],[s*.048,.224,.096],[s*.037,.177,.094],[s*.058,.131,.094],[s*.131,.085,.077]],.003,lit);
   cord(body,[[s*.09,.51,-.055],[s*.116,.406,-.094],[s*.097,.311,-.1],[s*.055,.218,-.088],[0,.136,-.101]],.005,gold);
   cord(body,[[s*.161,.444,-.062],[s*.087,.312,-.109],[0,.258,-.107]],.006,sea);
   // Shoulder cape overlaps the sleeve; the lower point swings away from the neck.
   plume(body,[[s*.028,.494,-.056],[s*.124,.485,-.055],[s*.167,.462,-.092],[s*.116,.328,-.134],[s*.051,.244,-.117]],
      .055,.013,white,sea,-s*.21,false);
   plume(body,[[0,.47,-.104],[s*.091,.403,-.126],[s*.102,.298,-.124],[s*.086,.179,-.123],[s*.191,.046,-.143]],.042,.01,sea,silk,s*.22,false);
   cord(body,[[s*.067,.503,-.093],[s*.126,.437,-.113],[s*.09,.347,-.138],[s*.045,.301,-.113],[0,.286,-.118]],.004,gild);
   ball(body,s*.17,.471,-.012,.063,.038,.082,sea,-s*.33,0,10);
   for(let k=0;k<(moon?3:2);k++){
     const w=k*.026;
     plume(body,[[s*.129,.498-w,.043],[s*.186,.483-w,.063],[s*(.25+w),.443-w,.04]],
       .016,.014,k?lit:white,k?gold:sea,-s*.45,false,7);
   }
   gem(body,s*.166,.491,.067,.029,gold,-s*.72);
   // Cravat and gold chains.
   plume(body,[[0,.478,.112],[s*.043,.488,.099],[s*.072,.474,.1],[s*.092,.426,.125]],.022,.012,crimson,rose?sea:dark,s*.58,false,9);
   plume(body,[[0,.466,.119],[s*.025,.426,.139],[s*.048,.396,.143],[s*.044,.344,.129]],.015,.007,crimson,white,s*.31,false,8);
   cord(body,[[s*.09,.448,.106],[s*.046,.418,.14],[0,.411,.14]],.0026,gold);
 }
 for(let i=0;i<3;i++)star(body,0,.275-i*.053,.105-i*.002,i?.013:.022,lit);
 for(const sign of [-1,1]){
   const y=sign===1?.469:.423,z=sign===1?.132:-.146;
   star(body,0,y,z,.056,gold);
   gem(body,0,y,z+.008*sign,.033,dark);gem(body,0,y,z+.014*sign,.026,jade);
   star(body,0,y+.005,z+.025*sign,.014,white);
 }
 // Lined pleats, a scalloped underskirt and separate panels of brocade.
 const skirt=obj("skirt",hip,0,.114);
 const bias=rose?.064:green?-.055:.016;
 if(angel||moon){
   for(let i=0;i<7;i++){
     const f=(i-3)/3;
     plume(body,[[.032*f,.477,-.078],[.16*f,.398,-.145],[.187*f,.219,-.164],[.234*f,.117+.13*Math.abs(f),-.183]],.044,.014,white,angel?lit:silk,f*.62,false,12);
   }
 }
 if(angel){
   for(const s of [-1,1])lily(body,s*.103,.467,.101,.047,lit);
   form(body,[[.107,.151,.119],[.166,.13,.099],[.206,.129,.097]],tone(lit,sea,.107,.206),24);
 }
 function hem(a,v,h,w,d,drop,r=0){
   const f=Math.pow(v,1.24),tuck=1+(.018+.045*f)*Math.cos(a*12+.28*f);
   const x=(.135+(w-.135)*f)*tuck+r;
   const z=(.099+(d-.099)*f)*tuck+r;
   const edge=.012*Math.cos(12*a)+.007*Math.cos(6*a);
   return [x*Math.sin(a),-v*h+v*v*(drop*Math.cos(a)+bias*Math.sin(a)+edge),z*Math.cos(a)-.031*f];
 }
 const length=angel?.456:moon?.51:green?.534:.471;
 const layers=[[length,.298,.267,.079,angel?lit:white],[length-.031,.305,.273,.084,dark],[length-.058,.309,.282,.079,sea],[length-.099,.304,.268,.085,angel?0xffc4ac:white]];
 for(let j=0;j<layers.length;j++){
   const [h,w,d,drop,col]=layers[j];
   const edge=(a,v,r)=>hem(a,v,h,w,d,drop,r);
   add(skirt,grid(72,6,(u,v)=>edge((u-.5)*U,1-v,0)),(p,i)=>{
     const f=1-Math.floor(i/73)/6,fold=.885+.115*Math.cos(i%73*U/6+.3);
     return blend(j===3?silk:dark,col,Math.min(1,f*1.13)).multiplyScalar(fold);
   });
   add(skirt,grid(72,1,(u,v)=>edge((u-.5)*U,.989-v*.016,.0026)),j===0?silk:gild);
 }
 for(const s of [-1,1]){
   const [h,w,d,drop]=layers[3];
   // Cut the two over-panels so they open in a V over the petticoat.
   const pt=(t,v,r=0)=>{
     const a=s*(.042+.565*v+.045*Math.sin(v*P)+t*(2.98-.626*v));
     const f=1-.1*Math.sin(4*t*P)**2+.105*Math.sin(P*t),q=hem(a,v,h+.039,w+.012,d+.018,drop,.008+r);
     q[1]+=(1-f)*.4*v*v;
     return q;
   };
   add(skirt,grid(42,8,(u,v)=>pt(u,1-v)),(p,i)=>{
     const t=(i%43)/42,f=1-Math.floor(i/43)/8;
     return blend(dark,sea,f*f).multiplyScalar(.83+.13*Math.cos(31*t+f));
   });
   for(const pos of [.98,.924])add(skirt,grid(42,1,(u,v)=>pt(u,pos-v*(pos>.95?.017:.007),.003)),gild);
   for(const pos of [.016,.98])add(skirt,grid(1,12,(u,v)=>pt(pos+u*.015,v,.004)),gild);
   for(let i=0;i<5;i++){
     const t=.022+.222*i;
     const path=[.18,.42,.69,.89].map(v=>pt(t,v,.006));
     cord(skirt,path,.0024,i%2?gold:silk);
     let [x,y,z]=path[3];gem(skirt,x,y,z,.022,i%2?lit:jade,s*.16);
   }
 }
 // Sash and pendant with a small row of beads.
 form(hip,[[.035,.19,.147,.001,-.012],[.073,.171,.136],[.116,.152,.121,.001,.008]],tone(dark,crimson,.015,.086),32);
 form(hip,[[.034,.192,.149,.001,-.012],[.042,.19,.148,.001,-.012]],gild,32);
 form(hip,[[.108,.155,.124,0,.008],[.116,.154,.123,0,.008]],lit,32);
 for(let k=0;k<8;k++){
   const a=k*U/8;
   gem(hip,.172*Math.sin(a),.074,.138*Math.cos(a),.014,lit);
 }
 for(const s of [-1,1]){
   cord(hip,[[0,.087,.146],[s*.072,.03,.141],[s*.152,.019,.091],[s*.184,.074,0]],.0036,gold);
   ball(hip,s*.08,.076,-.16,.081,.041,.036,crimson,s*.397,0,9);
   const train=obj("train"+s,hip,s*.072,.081,-.145);
   const L=angel?.471:rose&&s<0?.43:green?.87:.763;
   const q=(u,v)=>{
     const a=.114+.092*Math.sin(v*P*.97);
     const x=.228*Math.sin(v*P*.74)+(.084+(moon?.056:0))*v*v;
     const z=-.19*Math.sin(v*2.1)-.126*v;
     const taper=1-Math.pow(v,7);
     return [s*(x+(u-.5)*a*taper),-v*L+.083*(u-.5)*v,z+(u-.5)*.12*Math.sin(4*v)+.019*Math.cos(U*u+5*v)];
   };
   add(train,grid(8,17,q),(p,i)=>blend(dark,sea,Math.min(1,-p.y/L*1.39)).lerp(C(jade),Math.max(0,-p.y/L-.67)*2.1).multiplyScalar(.85+.14*Math.cos(i*U/9)));
   for(const t of [.035,.855,.941])add(train,grid(1,17,(u,v)=>q(t+u*.025,v).map((c,j)=>j===2?c-.003:c)),t===.855?silk:gild);
   const [x,y,z]=q(.5,1);
   gem(train,x,y-.011,z,.035,gold);gem(train,x,y-.019,z-.008,.019,jade);
   const trail=[[0,0,0],[s*.082,-.147,-.13],[s*.125,-.269,-.182],[s*.078,-.459,-.213],[s*.188,-L*.96,-.193]];
   plume(train,trail,.031,.013,crimson,lit,s*.8,false);
 }
 lily(hip,.006,.069,.153,.049,lit);star(hip,0,.079,-.186,.075,gold);gem(hip,0,.079,-.198,.04,jade);

 // The palm, thumb and four flexed fingers are separate tapered surfaces, attached at the wrist.
 function finger(o,path,width){
   const line=new T.CatmullRomCurve3(path.map(q=>V(...q)));
   const g=grid(8,7,(u,v,i)=>{
     const center=line.getPoint(v),r=width*[.85,1,.94,.9,.84,.79,.64,.09][i];
     return [center.x+Math.cos(U*u)*r,center.y,center.z+Math.sin(U*u)*r*.92];
   });
   add(o,g,(p,i)=>blend(skin,0xe79380,.11+.22*(i/72)));
 }
 for(const s of [-1,1]){
  const arm=obj("arm"+s,body,s*.193,.456),hand=obj("hand"+s,arm,0,-.297),palm=obj("palm"+s,hand,0,-.256);
  form(arm,[[-.316,.036,.039],[-.268,.039,.042],[-.181,.044,.049],[-.094,.055,.055],[-.03,.053,.059],[.023,.041,.045],[.043,.011,.019]],tone(0xf5ac96,skin,-.303,-.205),20);
  form(arm,[[-.136,.061,.065],[-.105,.068,.069],[-.06,.066,.069],[-.027,.059,.068],[.018,.053,.055],[.04,.031,.035],[.046,.004,.012]],tone(white,silk,-.037,-.136),24,.023);
  band(arm,-.124,.069,.071,.013,sea);band(arm,-.113,.071,.073,.004,gold);
  band(arm,-.145,.062,.066,.004,lit);band(arm,-.196,.049,.05,.008,gold);
  // The detached lower sleeve opens into a bell with a longer silk panel at the back.
  ball(hand,0,0,0,.039,.042,.041,skin,0,0,10);
  form(hand,[[-.264,.026,.03],[-.209,.032,.036],[-.118,.041,.043],[-.054,.043,.046],[-.003,.037,.04]],skin,16);
  form(hand,[[-.226,.067,.072,0,.018],[-.188,.053,.058],[-.132,.043,.049],[-.058,.049,.055],[.016,.045,.047],[.044,.05,.051]],tone(boot,dark,-.22,-.02),20);
  band(hand,.034,.049,.052,.006,gold);
  form(hand,[[-.233,.069,.075,0,.018],[-.204,.065,.068,0,.018],[-.16,.051,.057,0,.016]],tone(white,sea,-.221,-.164),20);
  form(hand,[[-.231,.071,.077,0,.018],[-.222,.071,.076,0,.018]],lit,20);
  band(hand,-.098,.048,.053,.006,gold);
  gem(hand,0,-.107,.055,.036,gold);gem(hand,0,-.109,.064,.023,jade);
  for(const t of [-1,1])cord(hand,[[0,.024,.051],[t*.026,-.048,.049],[0,-.11,.056]],.003,lit);
  plume(hand,[[s*.028,-.056,-.032],[s*.039,-.141,-.049],[s*.044,-.228,-.073],[s*.069,-.331,-.109]],.039,.01,sea,jade,.53,false,10);
  band(palm,.002,.028,.031,.009,gold);
  form(palm,[[-.091,.011,.027],[-.081,.019,.038],[-.055,.022,.042],[-.022,.021,.033],[0,.024,.029],[.011,.024,.028]],tone(0xf8ae91,skin,-.118,-.06),16);
  for(let i=0;i<4;i++){
    const z=.029-i*.019,off=[.006,0,.01,.026][i],turn=.012+.004*i;
    finger(palm,[[0,-.067,z],[-s*.002,-.095,z*1.07],[-s*.009,-.122+off*.57,z*1.20],[-s*turn,-.155+off,z*1.32]],.00955-i*.0004);
  }
  finger(palm,[[-s*.006,-.026,.023],[-s*.018,-.05,.039],[-s*.028,-.073,.049],[-s*.034,-.089,.049]],.0117);
  // Tailored leg, two-tone gaiter, heel and a continuous toe box with a separate outsole.
  const leg=obj("leg"+s,hip,s*.082,-.024),ankle=obj("ankle"+s,leg,0,-.448);
  form(leg,[[-.46,.049,.056],[-.413,.055,.062],[-.336,.065,.073],[-.226,.074,.08],[-.133,.084,.091],[-.047,.084,.087],[.028,.072,.079],[.071,.048,.055]],tone(0xfabca7,skin,-.177,-.331),20);
  form(leg,[[-.464,.051,.056],[-.405,.058,.067],[-.343,.067,.076],[-.253,.072,.082,0,.024]],tone(dark,boot,-.26,-.405),20);
  form(leg,[[-.273,.074,.083,0,.024],[-.25,.074,.084,0,.024]],sea,20);
  form(leg,[[-.251,.075,.085,0,.024],[-.245,.075,.085,0,.024]],lit,20);
  for(let i=0;i<2;i++)cord(leg,[[s*.048,-.251-i*.03,.064],[0,-.326-i*.023,.079],[-s*.048,-.251-i*.03,.064]],.0035,i?gold:white);
  gem(leg,0,-.32,.08,.021,lit);
  ball(ankle,0,0,0,.051,.053,.056,boot,0,0,12);
  form(ankle,[[-.418,.036,.048],[-.377,.034,.041,-.005],[-.315,.035,.043,-.007],[-.235,.046,.054,-.011],[-.157,.056,.067,-.016],[-.102,.057,.065,-.013],[-.058,.054,.059,-.005],[.003,.051,.056]],tone(dark,boot,-.304,-.06),20);
  form(ankle,[[-.414,.042,.054],[-.364,.042,.053,-.002],[-.324,.041,.051,-.006],[-.206,.057,.069,-.011,.02],[-.158,.063,.072,-.012,.031]],tone(dark,sea,-.365,-.109),20);
  form(ankle,[[-.19,.064,.074,-.012,.03],[-.157,.065,.075,-.012,.03]],white,20);
  form(ankle,[[-.162,.066,.076,-.012,.03],[-.153,.066,.076,-.012,.03]],gold,20);
  band(ankle,-.339,.044,.052,.005,gold,-.004);band(ankle,-.364,.046,.056,.011,sea);
  cord(ankle,[[0,-.134,.064],[0,-.228,.056],[0,-.319,.044],[0,-.386,.057]],.0035,gold);
  star(ankle,0,-.182,.066,.037,lit);
  gem(ankle,0,-.207,.061,.024,jade);
  gem(ankle,s*.053,-.221,-.018,.047,gold,s*.22);gem(ankle,s*.058,-.232,-.018,.035,jade,s*.22);
  form(ankle,[[-.493,.051,.114,.052],[-.479,.053,.116,.052],[-.463,.054,.113,.051],[-.447,.049,.095,.035,.004],[-.424,.045,.068,.009],[-.393,.042,.053,.001],[-.355,.036,.042,-.005]],tone(boot,dark,-.49,-.426),24);
  form(ankle,[[-.513,.045,.109,.059],[-.51,.05,.115,.055],[-.493,.054,.118,.054],[-.486,.055,.118,.054]],dark,24);
  band(ankle,-.486,.057,.121,.005,gold,.054);
  form(ankle,[[-.514,.037,.037,-.027],[-.476,.04,.039,-.026]],boot,16);
  for(const t of [-1,1])cord(ankle,[[t*.041,-.383,.022],[t*.035,-.414,.056],[0,-.44,.105]],.004,lit);
  gem(ankle,0,-.429,.09,.021,jade);
 }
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
   vec3 shade=mix(vec3(.62,.57,.77),vec3(1.06,1.02,1.),smoothstep(.06,.23,light));
   shade*=mix(vec3(1.),vec3(.70,.8,1.),night);
   float rim=pow(1.-abs(N.z),3.8)*(.3+.7*max(.0,N.y));
   float hair=smoothstep(.04,.25,albedo.b-albedo.r);
   float streak=pow(max(0.,dot(N,normalize(vec3(-.11,.46,.88)))),23.);
   vec3 base=albedo*shade+mix(vec3(.66,.7,.64),vec3(.31,.8,1.),night)*rim*.39;
   float metallic=smoothstep(.34,.64,albedo.r-albedo.b)*smoothstep(.09,.37,albedo.g)*(1.-smoothstep(.31,.55,albedo.b));
   base+=vec3(.09,.11,.19)*hair*streak;
   base+=metallic*vec3(.62,.53,.28)*smoothstep(.69,.92,dot(N,normalize(vec3(.35,.62,.72))));
   base=mix(vec3(.019,.012,.037),base,.31+.69*smoothstep(.019,.18,abs(N.z)));
   gl_FragColor=vec4(base,1.);
   #include <colorspace_fragment>
 }`});
window.makeTraveler=function(world,variant=0,guest=false){
 const root=new T.Group(),base=new T.Group();root.name="Xiyin";base.name="Rig";base.rotation.y=P;root.add(base);
 world.scene.add(root);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.18,.87),new T.MeshBasicMaterial({map:world.realm.soft,color:0x0a112b,transparent:true,opacity:.8,depthWrite:false}));
 shadow.rotation.x=-P/2;shadow.visible=!!world.realm.soft;world.scene.add(shadow);
 const faceMat=new T.MeshBasicMaterial();
 // Compress the eyelid plane during a blink. The closed lashes share one map.
 const lidPose={value:0};
 faceMat.onBeforeCompile=m=>{
   m.uniforms.lidPose=lidPose;
   m.fragmentShader="uniform float lidPose;\n"+m.fragmentShader.replace("#include <map_fragment>",`
      vec2 uvFace=vMapUv;
      float eye=abs(uvFace.x-.5);
      float eyeZone=smoothstep(.014,.029,eye)*(1.-smoothstep(.101,.134,eye));
      float height=uvFace.y-.461;
      uvFace.y+=height*eyeZone*lidPose*(1.-smoothstep(.025,.116,abs(height)));
      diffuseColor*=texture2D(map,uvFace);
      diffuseColor.rgb*=mix(vec3(.64,.75,1.),vec3(1.),1.-step(270.,cameraPosition.x)*(1.-step(780.,cameraPosition.x)));
      `);
 };
 let joints,mesh,light=!!(guest&&world.realm.soft&&!world.photo&&variant!==4);
 function dress(index,simplified=light){
  light=!!simplified;variant=index;
  const key=index+(light?8:0);
  if(!variants.has(key))variants.set(key,design(index,light));
  const {data,pieces,faceGeo}=variants.get(key);
  base.clear();joints={root:base};
  for(const [id,v] of Object.entries(data)){
    const g=new T.Group();g.name=id;g.position.set(v.x,v.y,v.z);joints[v.parent].add(g);joints[id]=g;
  }
  for(const [id,geo] of pieces)joints[id].add(new T.Mesh(geo,toon));
  joints.head.scale.setScalar(variant===4?1.16:1.054);
  if(variant===4){joints.body.scale.set(.89,.94,.89);joints.skirt.scale.set(1.06,1.11,1.06)}
  faceMat.map=face(false,index);face(true,index);
  mesh=new T.Mesh(faceGeo,faceMat);mesh.name="Face";joints.head.add(mesh);
 }
 dress(variant);
 let stride=0,move=0,air=0,heel=0,wasUp=false,blinkSeed=Math.random()*3.6,turn=0,prevYaw=0,cape=0,armLift=0;
 const smallLight=guest?null:world.flare(0,0,0,0x9ffffc,.44);
 function animate(t,dt,speed,jump,floor,pose=0,portrait=false){
   let {hip,body,head,skirt}=joints;
   const delta=root.rotation.y-prevYaw;prevYaw=root.rotation.y;
   const bend=Math.min(.46,Math.max(-.46,Math.atan2(Math.sin(delta),Math.cos(delta))*4));
   turn+=(bend-turn)*(1-Math.exp(-dt*7.6));
   const k=1-Math.exp(-dt*13),sprint=Math.min(1,Math.max(0,(speed-4)/3.5));
   move+=(Math.min(1,speed/4.6)-move)*k;
   air+=(Number(jump)-air)*k;if(!jump&&wasUp)heel=1;wasUp=jump;
   heel*=Math.exp(-dt*14);
   stride+=dt*speed*(1.95-.19*sprint);
   const walk=move*(1-air),swing=Math.sin(stride)*walk,breath=Math.sin(t*2.46),float=Math.sin(t*1.98),plane=SkyWorld.surface(root.position.x,root.position.z)?.top||0;
   base.position.y=guest&&!world.realm.soft?-.13:plane-.13;
   cape+=(move-cape)*(1-Math.exp(-dt*5));
   armLift+=(pose-armLift)*(1-Math.exp(-dt*11));
   const still=1-Math.max(move,air),express=portrait?1:0;
   hip.position.y=.986+.0014*breath+walk*(.018-.029*Math.cos(2*stride))-.043*heel;
   body.position.y=.016+.0041*breath;
   hip.rotation.y=.102*swing-.122*still;hip.rotation.z=.032*swing;
   body.rotation.x=.15*move+.09*move*sprint+.095*air+.13*heel;
   body.rotation.z=-.056*swing-.16*turn+.023*still*float;body.rotation.y=-.219*swing+.165*still;
   head.rotation.x=-body.rotation.x*.73+.024*Math.cos(2*t);head.rotation.z=.033*float;head.rotation.y=.096*float+.09*swing+.116*turn-.08*express;
   head.rotation.z+=.062*express;
   head.rotation.x+=.052*express;
   const phase=(t+blinkSeed)%3.83;
   const blink=Math.min(1,Math.max(0,1.44-Math.abs(phase-.103)*13.4));
   faceMat.map=face(blink>.86,variant);lidPose.value=blink>.86?0:blink;
   skirt.rotation.x=-.118*move-.16*air+.019*breath;skirt.rotation.z=.042*swing+.018*float;
   skirt.scale.z=1+(variant===4?.06:0)+.49*Math.abs(swing)+.13*air;
   skirt.rotation.y=.087*swing-.25*turn;
   for(const s of [-1,1]){
    const leg=joints["leg"+s],knee=joints["ankle"+s],arm=joints["arm"+s],hand=joints["hand"+s],tail=joints["tail"+s],ribbon=joints["train"+s];
    leg.rotation.x=-s*swing*(.618+.212*sprint)-.159*walk-air*(.36+.31*s)+s*still*.076;
    leg.rotation.z=s*(.018+.009*still);leg.rotation.y=s*.122; knee.rotation.x=.026+(Math.max(0,-s*Math.cos(stride))*(1.11+.31*sprint)+.1)*walk+air*(.73-.13*s)+.35*heel;
    arm.rotation.x=s*swing*.77+.053+.221*walk+.046*s*still;
    arm.rotation.z=s*(.205+.097*move+.022*breath+.98*air+armLift*1.09);arm.rotation.y=s*(.107+.061*float);
    hand.rotation.x=-.236-.846*walk-.15*air-armLift*.45;
    hand.rotation.z=.038*s;hand.rotation.y=.12*s;
    const palm=joints["palm"+s];palm.rotation.z=-s*(.14+.07*breath);palm.rotation.x=-.06+.081*float;palm.rotation.y=s*.34;
    if(portrait&&s===1){
      arm.rotation.x=-.27+.035*float;arm.rotation.y=.415;
      arm.rotation.z=.411+.035*float;
      hand.rotation.x=-1.52-.087*breath;
      hand.rotation.z=.258;hand.rotation.y=-.16;
      palm.rotation.x=-.21;palm.rotation.z=.84;palm.rotation.y=.47;
    }
    if(variant===4){
      arm.rotation.z=s*.202;arm.rotation.x=-.196;arm.rotation.y=-s*.075;
      hand.rotation.z=-s*.239;hand.rotation.x=-.729;hand.rotation.y=-s*.21;
      palm.rotation.z=-s*.21;palm.rotation.x=-.038;
      leg.rotation.x+=.197+s*.098;knee.rotation.x+=.258;
    }
    tail.rotation.x=.057+.054*Math.sin(t*1.91+s*.27)+.45*cape+.13*air+walk*.114*Math.sin(2*stride-.46);
    tail.rotation.z=s*(.04+.03*breath+.094*move+.104*air)+.067*swing+.38*turn;
    ribbon.rotation.x=.043+.041*float+.48*cape+.25*air+.13*walk*Math.sin(2*stride-.87);
    ribbon.rotation.z=.108*swing+.51*turn+s*(.08+.05*Math.sin(t*2.3));
   }
   shadow.position.set(root.position.x,floor+plane+.013,root.position.z);shadow.material.opacity=jump?.32:.79;
   if(smallLight)smallLight.position.set(root.position.x-.66*Math.cos(root.rotation.y),root.position.y+1.38+.087*Math.sin(t*3),root.position.z+.66*Math.sin(root.rotation.y));
 }
 function visible(on){root.visible=shadow.visible=on;if(smallLight)smallLight.visible=on}
 function remove(){world.scene.remove(root,shadow);shadow.geometry.dispose();faceMat.dispose();shadow.material.dispose();if(smallLight)world.scene.remove(smallLight)}
 return {root,animate,dress,visible,remove,quality(level){if(light!==(level===0))dress(variant,level===0)},get variant(){return variant}};
};
})();

// Interactive turntable on the title screen. Nothing renders here while the world is active.
window.skyWardrobe=function(choice,select){
 const T=THREE,$=s=>document.querySelector(s),canvas=$("#hero"),dock=$("#colors");
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.03,32);
 const studio={scene,realm:{soft:null},photo:true},actor=makeTraveler(studio,choice,true);
 const rig=$("#atelier"),cover=$("#cover");
 let inspecting=false,wing=false,angel,walking=false;
 actor.root.position.y=.13;
 let renderer=null,drag=null,yaw=-.18,desired=-.18,zoom=false,back=0,last=0,frame=0;
 function mark(){
   Array.from(dock.children).forEach((b,i)=>b.setAttribute("aria-pressed",String(i===choice)));
   const tone=skyLooks[choice][0];
   $("#looks span").textContent=wing?"铃羽 · 晨曦":"汐音 · "+tone;
   $("#bios small").textContent=wing?"天空城堡　/　乐符天使":"天空城堡　/　拾音师";
   $("#bios h3").textContent=wing?"铃羽":"汐音";
   $("#bios p").textContent=wing?"05　晨曦":"0"+(choice+1)+"　"+tone;
   $("#showAngel").textContent=wing?"查看汐音":"查看铃羽";$("#testWalk").hidden=wing;
   $("#testWalk").textContent=walking?"站立":"试跑";$("#testWalk").setAttribute("aria-pressed",String(walking));
   dock.hidden=wing;
   if(angel)angel.root.visible=wing;actor.root.visible=!wing;
   rig.style.setProperty("--aura","#"+(wing?0xffc194:skyLooks[choice][3]).toString(16).padStart(6,"0"));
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
   const model=wing?angel:actor;
   model.root.rotation.y=yaw+.059*Math.sin(t*1.34);
   if(wing){
     angel.root.position.y=.13+.024*Math.sin(t*2.16);
     angel.display(t,dt);
   }else actor.animate(t,dt,walking?5.31:0,false,0,0,!walking);
   const wide=Math.max(1,(wing?1.10:.617)/cam.aspect);
   const crop=Math.max(1,.74/cam.aspect);
   const y=wing?1.154+.435*back:.986+back*.616;
   const z=(1-back)*(wing?4.607:3.894)*wide+(wing?1.993:1.272)*back*crop;
   cam.position.set(0,y,-z);cam.lookAt(0,y,0);renderer.render(scene,cam);
 }
 function focus(value){zoom=value;$("#zoom").textContent=zoom?"全身":"近景"}
 $("#zoom").onclick=()=>focus(!zoom);
 function inspect(open){
   inspecting=open;cover.classList.toggle("inspectMode",open);
   for(const node of cover.children)if(node!==rig)node.inert=open;
   $("#inspect span").textContent=open?"返回":"角色鉴赏";
   $("#inspect").setAttribute("aria-pressed",String(open));
   walking=wing=false;desired=-.18;focus(false);mark();size();
 }
 $("#inspect").onclick=()=>inspect(!inspecting);
 $("#showAngel").onclick=()=>{
   if(!angel){angel=makeAngel(studio);angel.root.scale.setScalar(1)}
   wing=!wing;walking=false;desired=-.22;mark();
 };
 $("#testWalk").onclick=()=>{walking=!walking;focus(false);mark()};
 window.addEventListener("keydown",e=>{
   if(!inspecting||cover.hidden)return;
   if(e.code==="Escape")inspect(false);
   if(e.code==="ArrowRight")desired+=.17;if(e.code==="ArrowLeft")desired-=.17;
 });
 canvas.onwheel=e=>{if(inspecting&&Math.abs(e.deltaY)>3){e.preventDefault();focus(e.deltaY<0)}};
 canvas.ondblclick=()=>focus(!zoom);
 canvas.onpointerdown=e=>{drag=SkyScreen.point(e).x;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag===null)return;const x=SkyScreen.point(e).x;desired+=(x-drag)*.016;drag=x};
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
 addEventListener("sky:resize",()=>{drag=null;size()});
 function show(){
   if(!renderer)renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
   size();if(!frame)frame=requestAnimationFrame(paint);
 }
 show();return {show};
};
