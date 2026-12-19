import {T,PI,TAU,ball,box,cyl,tube,ring,group,shape,flower,cream,white,berry,lemon,mint,wood,ink,sky,lilac,sin,cos,damp,max,min,abs,loadActor} from './art.js'
export const costumes=[0xff4969,0xff93c9,0xffb717,0x583957]
export const cast=[
 ['لوزة','bun',0xffe2bb,0x33b6b2],
 ['توتة','bear',0xd78c62,0xf26078,'chef'],
 ['بندق','mouse',0xc4a4ed,0xffa24b,'specs'],
 ['مشمش','fox',0xffaa66,0x57b68d,'leaf'],
 ['لولو','bun',0xffbcbd,0xd589ed,'petal'],
 ['سُكّر','deer',0xffce8b,0xeb80b4,'petal'],
 ['حِبر','owl',0x7466aa,0x47345f,'mage'],
 ['نسمة','bird',0x89cfee,0x4c87d6,'pilot'],
 ['ندى','axolotl',0xffb3c4,0x4ac9b2,'leaf'],
 ['قشطة','panda',0xff956c,0xffbb40,'chef'],
 ['نبض','bear',0x87dacc,0x7263be,'phones'],
 ['غفوة','mouse',0xf8b688,0x8d75df,'night'],
 ['شهاب','fox',0xad94f2,0x665ab1,'crown'],
 ['وهج','deer',0xff9ba1,0xed5881,'crown'],
 ['نُقطة','panda',0xd87f51,0x55bea5,'specs'],
 ['فلفل','owl',0x8fd59e,0x387ab1,'pilot'],
 ['موزة','axolotl',0xffde7e,0xf67563,'phones']
]
function bone(parent,name,x=0,y=0,z=0){
 let b=group(parent,x,y,z,new T.Bone());b.name=name;return b
}
export function actor(parent,id,scale=1,url){
 const [name,kind,fur,coat,hat]=cast[id],root=group(parent),rig=bone(root,'Root'),hips=bone(rig,'Hips',0,.54),spine=bone(hips,'Spine',0,.16),chest=bone(spine,'Chest',0,.18),neck=bone(chest,'Neck',0,.21),head=bone(neck,'Head',0,.39),eyes=[],limbs=[]
 const main=id===0,bird=kind==='bird'||kind==='owl',soft=kind==='bun'
 const accent=new T.MeshStandardMaterial({color:costumes[0]})
 root.scale.setScalar(scale)
 ball(hips,coat,0,.12,0,.455,.48,.39,28)
 ball(chest,cream,0,.005,.02,.42,.275,.34,24)
 ball(hips,coat,0,.23,.292,.32,.26,.108)
 ring(chest,coat,0,.117,0,.32,.069,true)
 for(let i of [-1,1]){
  let side=i<0?'R':'L',leg=bone(hips,'Leg_'+side,i*.213,-.095),shoulder=bone(chest,'Shoulder_'+side,i*.389,.035),arm=bone(shoulder,'Arm_'+side),ear=bone(head,'Ear_'+side,i*.493,.395)
  ball(leg,fur,0,-.19,0,.191,.263,.19)
  ball(leg,coat,0,-.295,.052,.205,.15,.25)
  ball(leg,cream,0,-.374,.046,.201,.077,.252)
  ball(arm,cream,0,-.135,0,.174,.21,.18)
  ball(arm,fur,0,-.325,.01,.159,.215,.166)
  ball(chest,coat,i*.223,.032,.283,.066,.19,.055).rotation.z=-i*.2
  ball(chest,lemon,i*.217,-.046,.359,.058)
  if(soft){
   ball(ear,fur,i*.196,-.27,-.012,.26,.57,.235,32).rotation.z=i*.25
   ball(ear,0xffac9d,i*.218,-.31,.158,.154,.395,.088,26).rotation.z=i*.25
   ball(ear,cream,i*.275,-.64,-.008,.215,.226,.192,24)
  }else if(kind==='fox'||kind==='deer'){
   ball(ear,fur,0,.07,0,.21,.365,.178,24).rotation.z=-i*.46
   ball(ear,0xff9f98,0,.088,.09,.133,.252,.12).rotation.z=-i*.46
   if(kind==='deer'){
    tube(head,wood,[[.25*i,.45,0],[.29*i,.77,0],[.22*i,.89,0]],.053)
    tube(head,wood,[[.28*i,.71,0],[.4*i,.78,0]],.042)
    for(let k=0;k<3;k++)ball(head,cream,i*(.11+.085*k),.282+.053*(k%2),.464-k*.032,.045)
   }
  }else if(kind==='axolotl'){
   for(let j=-1;j<=1;j++)ball(ear,coat,.186*i,-.372+.222*j,0,.29,.094,.11).rotation.z=i*j*.52
  }else if(!bird){
   const r=kind==='mouse'?.327:.213
   ball(ear,kind==='panda'?ink:fur,0,0,0,r,r,.157,26)
   ball(ear,0xffaa97,0,0,.069,r*.69,r*.68,.103,20)
  }else{
   for(let j=0;j<3;j++)ball(ear,coat,i*.04,.069*j-.1,0,.15,.2,.13).rotation.z=-i*.61
  }
  if(bird||kind==='panda'||kind==='fox')ball(head,kind==='panda'?wood:cream,.267*i,-.03,.418,.251,.263,.112,26)
  const eye=group(head,i*.275,-.028,.522)
  eye.rotation.y=i*.29
  ball(eye,ink,0,0,0,.079,.118,.058,26)
  ball(eye,white,-.017,.048,.052,.027)
  ball(eye,white,.022,-.052,.05,.012)
  eyes.push(eye)
  ball(head,0xff8a91,i*.439,-.16,.419,.106,.053,.033).rotation.y=i*.6
  if(hat==='specs')ring(head,ink,i*.237,-.036,.585,.204,.023)
  if(hat==='phones')ball(head,ink,i*.675,0,0,.148,.25,.235)
  limbs.push({leg,arm,ear,i})
 }
 ball(head,fur,0,0,0,.699,.603,.56,40)
 ball(head,cream,0,-.155,.507,.199,.149,.072,24)
 ball(head,bird?lemon:ink,0,-.105,.576,bird?.118:.059,.044,.047)
 if(!bird)for(let s of [-1,1])tube(head,ink,[[0,-.129,.578],[s*.04,-.188,.582],[s*.101,-.159,.569]],.012)
 ball(hips,cream,0,.025,-.386,.166)
 const trim=bone(head,'Petal',0,.52,-.03)
 if(main||hat==='petal'||hat==='leaf'){
  for(let j of [-1,1])ball(trim,mint,j*.158,.119,0,.119,.246,.08).rotation.z=-j*.92
  if(hat!=='leaf'){
   const bloom=flower(trim,0,.086,.018,.256,main?accent:white)
   ball(bloom,lemon,0,0,-.066,.104,.104,.064)
  }
 }
 if(hat==='chef'){
  cyl(trim,white,0,.052,0,.33,.237)
  for(let j=-1;j<2;j++)ball(trim,white,j*.21,.211,0,.216,.24,.29)
  ring(trim,coat,0,-.023,0,.342,.042,true)
 }
 if(hat==='mage'||hat==='night'){
  ball(trim,coat,0,0,0,.697,.12,.61);cyl(trim,coat,0,.256,0,.051,.69,.467)
  shape(trim,lemon,'star',0,.2,.347,.121)
  ball(trim,cream,0,.598,0,.102)
 }
 if(hat==='pilot'||hat==='phones'){
  tube(head,ink,[[-.66,0,0],[-.475,.496,0],[0,.62,0],[.475,.496,0],[.66,0,0]],.052,24)
  if(hat==='pilot')for(let i of [-1,1]){
   ball(head,sky,i*.197,.375,.395,.19,.146,.104);ring(head,wood,i*.197,.375,.463,.169,.036)
  }
 }
 if(hat==='crown'){
  cyl(trim,lemon,0,.067,0,.302,.187,.245)
  for(let j=0;j<6;j++)shape(trim,lemon,'star',.243*sin(j*PI/3),.2,.243*cos(j*PI/3),.108).rotation.y=j*PI/3
 }
 if(main){
  box(chest,wood,0,-.108,-.35,.638,.565,.292,.132)
  box(chest,accent,0,-.108,-.394,.605,.52,.265,.118)
  box(chest,cream,0,-.031,-.464,.568,.294,.155,.072)
  shape(chest,lemon,'star',0,-.089,-.569,.139)
  for(let i of [-1,1])ball(chest,wood,i*.246,.078,-.221,.051,.159,.125)
 }
 let pace=0,speed=0,air=0,wave=0,land=0,external
 if(url)loadActor(url).then(a=>{root.add(a.root);rig.visible=false;external=a}).catch(()=>{rig.visible=true})
 function animate(dt,t,move=0,vy=0,flying=false,hi=false,landing=false,work=false){
  speed=damp(speed,move,13,dt);air=damp(air,+flying,17,dt);wave=damp(wave,+hi,11,dt)
  if(landing)land=.19
  land=damp(land,0,14,dt)
  if(external){
   external.play(work?'interact':hi?'wave':flying?vy>0?'jump':'fall':move>.7?'run':move>.02?'walk':'idle')
   external.update(dt);return
  }
  const swing=speed*(1-air),breath=sin(t*2.63),greet=sin(t*11),bounce=abs(sin(pace))
  pace+=dt*(4+speed*9)
  let stretch=air*min(.104,abs(vy)*.011)-land
  rig.scale.set(1-stretch*.5,1+stretch,1-stretch*.5)
  hips.position.y=.557+.122*bounce*swing+.018*breath+.105*wave*abs(greet)
  spine.rotation.x=speed*.23+.046*breath+air*.09+(work?.27+.18*greet:0)
  chest.rotation.y=.13*sin(pace)*swing
  head.rotation.z=.054*sin(t*1.87)+wave*.123
  head.rotation.x=-speed*.19-.047*breath
  trim.rotation.z=.16*sin(t*3.67)+.222*swing*sin(pace)
  for(let eye of eyes)eye.scale.y=1-.965*max(0,1-abs(t%4.08-3.8)*10)
  for(let {arm,leg,ear,i} of limbs){
   arm.rotation.x=i*sin(pace)*swing*1.01-(work?1.1+.51*greet:0)
   arm.rotation.z=i*(.19+.06*breath+.22*speed+air*1.28+(i===1?wave*(1.97+.37*greet):0))
   leg.rotation.x=-i*sin(pace)*swing*.99+air*(.28+i*.57)
   ear.rotation.z=i*(.068*breath+.17*swing*sin(2*pace)+.39*air)
  }
 }
 return {root,animate,accent,name}
}
