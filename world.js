import {T,V,PI,TAU,abs,sin,cos,max,min,hypot,clamp,rand,pick,cream,white,berry,lemon,mint,leaf,wood,ink,sky,lilac,ball,box,cyl,mesh,group,ring,shape,shadow,flower,fruit,tube,batch} from './art.js'
import {actor} from './cast.js'
export const zones=[
 ['قرية التفاح',0,11],['غابة الفطر',-42,7],['مقهى الغيم',-35,-32],['بحيرة السكّر',42,12],['مدينة الأضواء',35,-32],['برج الأمنيات',0,-48]
]
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export const terrain=(x,z)=>{
 const a=hypot(x+35,z+40),b=hypot(x-42,z)
 return 4*smooth((23-a)/12)-.61*smooth((11-b)*2)*smooth((b-5)*2)-.6*smooth((2.2-b)*2)-3*smooth((Math.hypot(x,(z+20)*1.13)-66)/5)
}
export function floor(x,z){
 if(abs(x-42)<1.57&&abs(z)>4&&abs(z)<12)return .4*sin((abs(z)-4)*PI/8)+.07
 return terrain(x,z)
}
export function world(scene,models={}){
 const land=group(null),actors=[],solids=[],walls=[],items=[],clouds=[],stages=[],cycles=[],flags=[],movers=[],batches=[]
 const pink=0xff9cb7,blush=0xffc1c3,teal=0x35bbaa,roof=0xef5260
 function wall(x,z,w,d,h,y=terrain(x,z),angle=0,collide=true){
  let obstacle=mesh(null,new T.BoxGeometry(w,h,d),white,x,y+h/2,z)
  obstacle.rotation.y=angle;obstacle.updateMatrixWorld();walls.push(obstacle)
  if(collide)solids.push({x,z,w:w/2,d:d/2,y,h,c:cos(angle),s:sin(angle)})
 }
 const grid=new T.PlaneGeometry(156,156,240,240).rotateX(-PI/2).translate(0,0,-20)
 let pos=grid.attributes.position,colors=[]
 for(let j=0;j<pos.count;j++){
  let x=pos.getX(j),z=pos.getZ(j),y=terrain(x,z),c=new T.Color(0x99df73)
  c.lerp(new T.Color(0xcbe977),.23+.21*sin(x*.73+z*.6)+rand()*.17)
  c.lerp(new T.Color(0x69cec2),smooth((-x-23)/17)*.66)
  c.lerp(new T.Color(0xffc1c9),smooth((19-hypot(x-35,z+40))/7))
  if(y<-.18)c.set(0xfce198)
  pos.setY(j,y);colors.push(c.r,c.g,c.b)
 }
 grid.setAttribute('color',new T.Float32BufferAttribute(colors,3));grid.computeVertexNormals()
 let ground=mesh(scene,grid,new T.MeshStandardMaterial({vertexColors:true}),0,0,0);ground.castShadow=false
 let water=mesh(scene,new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({color:0x50dbe4,roughness:.32}),0,-.32,0);water.rotation.x=-PI/2;water.castShadow=false
 for(let i=0;i<110;i++){
  let a=rand()*TAU,r=5.7+rand()*4.4
  ball(land,0xb0faf3,42+sin(a)*r,-.308,cos(a)*r,.14+rand()*.25,.009,.036,8)
 }
 function path(x,z,X,Z,w=4){
  const dx=X-x,dz=Z-z,l=hypot(dx,dz),a=Math.atan2(dx,dz),n=Math.ceil(l/.68),seg=[],idx=[]
  for(let j=0;j<=n;j++){
   let u=x+dx*j/n,v=z+dz*j/n
   for(let i=-3;i<=3;i++){
    let q=w*i/6+(abs(i)===3?.1*sin(j*1.4):0)
    const px=u+cos(a)*q,pz=v-sin(a)*q
    seg.push(px,terrain(px,pz)+.046,pz)
    let k=j*7+i+3
    if(i<3&&j<n)idx.push(k,k+7,k+1,k+7,k+8,k+1)
   }
   for(let i of [-1,1]){
    let px=u+i*cos(a)*w*.54,pz=v-i*sin(a)*w*.54
    ball(land,pick([0xffd49d,cream,0xffe2b6]),px,terrain(px,pz)+.03,pz,.212,.089,.332,9).rotation.y=a
   }
   const offset=(rand()-.5)*w*.8,px=u+cos(a)*offset,pz=v-sin(a)*offset
   ball(land,pick([0xffe4b9,0xffdfb2,0xffe9c1]),px,terrain(px,pz)+.053,pz,.2+rand()*.28,.022,.12+rand()*.12,10).rotation.y=rand()
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(seg,3));g.setIndex(idx);g.computeVertexNormals()
  let road=mesh(scene,g,0xffcf98,0,0,0);road.castShadow=false
 }
 path(0,23,0,-54,4.6);path(-43,4,31,4,3.7);path(-42,5,-35,-40);path(-35,-40,35,-40);path(35,-40,42,-11)
 path(0,3,-7,-1,2.65);path(0,3,7,-1,2.65);path(31,4,34,13,3);path(34,13,42,13,3);path(42,11,42,21,3);path(42,13,52,13,3)
 // Causeway ends at the island edge.
 function garden(x,z,size=1,color=berry){
  let g=group(land,x,terrain(x,z),z);g.scale.setScalar(size)
  shadow(g,0,0,0,1.28)
  for(let j=-2;j<=2;j++){
   let h=.25+rand()*.27,d=rand()*.32
   ball(g,pick([0x52bb76,0x70cb65,0x49ab73]),j*.33,h*.47,d,.44,h,.4,10)
   flower(g,j*.351,h*1.27,d+.32,.151+rand()*.093,j%2?color:white).rotation.x=-.55
  }
 }
 function fence(x,z,n,a=0){
  let g=group(land,x,terrain(x,z),z);g.rotation.y=a
  for(let y of [.285,.692])box(g,0xffddba,(n-1)*.27,y,0,n*.54,.135,.13,.035)
  for(let i=0;i<n;i++){
   box(g,cream,i*.54,.52,.11,.356,1.016,.145,.066)
   ball(g,cream,i*.54,1,.11,.177,.156,.075,12)
  }
  wall(x+cos(a)*(n-1)*.27,z-sin(a)*(n-1)*.27,n*.54,.18,.86,terrain(x,z),a)
 }
 function tree(x,z,s=1,color=0x7ed363,apples=false){
  const y=terrain(x,z),g=group(land,x,y,z);g.scale.setScalar(s)
  shadow(g,0,0,0,2.38)
  cyl(g,wood,0,1.46,0,.234,2.92,.455,12)
  for(let i of [-1,1])cyl(g,wood,i*.47,1.94,0,.143,1.59,.22,10).rotation.z=-i*.72
  let tone=new T.Color(color)
  for(let i=0;i<7;i++){
   let a=TAU*i/7
   const c=tone.clone().offsetHSL(0,0,rand()*.095-.055).getHex()
   ball(g,c,sin(a)*1.07,3.24+rand()*.7,cos(a)*1.02,1.21,1.14,1.22,14)
  }
  ball(g,color,0,4.38,0,1.73,1.366,1.61,18)
  for(let j=0;j<9;j++){
   let a=j*TAU/9,q=group(g,2.1*sin(a),3+rand()*.82,2.1*cos(a));q.rotation.y=a
   if(apples)fruit(q,0,0,0,.32)
   else if(color===pink||color===blush)flower(q,0,0,0,.216,cream)
  }
  wall(x,z,.78*s,.78*s,3.9*s,y);wall(x,z,3.55*s,3.5*s,2.9*s,y+2.5*s,0,false)
 }
 function lamp(x,z){
  let g=group(land,x,terrain(x,z),z)
  cyl(g,wood,0,1.39,0,.082,2.78,.118)
  cyl(g,teal,0,.22,0,.19,.44,.256)
  for(let y of [.38,2.43,2.64])cyl(g,lemon,0,y,0,.157,.093)
  ball(g,0xfff3b3,0,2.961,0,.349,.45,.349)
  cyl(g,teal,0,3.374,0,.115,.315,.446)
  ball(g,lemon,0,3.572,0,.117)
  wall(x,z,.25,.25,2.9)
 }
 function windowPane(g,x,y,z,c,round=false){
  if(round){
   ball(g,0x83d7f2,x,y,z,.677,.677,.106)
   ring(g,cream,x,y,z+.083,.645,.112)
  }else{
   box(g,cream,x,y,z,1.42,1.64,.19,.092)
   box(g,0x81cfe2,x,y,z+.096,1.169,1.411,.121,.056)
   box(g,wood,x,y-.84,z+.224,1.63,.26,.484,.062)
   for(let j=-2;j<=2;j++)flower(g,x+j*.28,y-.614,z+.34,.158,j%2?lemon:c)
  }
  box(g,cream,x,y,z+.169,.084,1.344,.08,.02);box(g,cream,x,y,z+.172,1.253,.086,.08,.02)
 }
 function house(x,z,c,a=0,shop=false,icon='heart',s=1){
  const y=terrain(x,z),g=group(land,x,y,z);g.rotation.y=a;g.scale.setScalar(s)
  shadow(g,0,.025,0,5.52)
  box(g,shop?0xfff4ec:0xffe4b8,0,2.13,0,7.2,4.26,5.6,.215)
  box(g,0xe59e77,0,.29,0,7.37,.58,5.77,.129)
  box(g,cream,0,.64,0,7.38,.163,5.79,.066)
  shape(g,cream,'gable',0,4.06,0,3.59,1.42)
  for(let i of [-1,1]){
   const r=group(g,i*2.049,5.61,0);r.rotation.z=-i*.681
   box(r,c,0,0,0,5.52,.43,6.846,.21)
   for(let k=-2;k<=2;k++)box(r,c,k*1.007,.178,0,1.22,.31,6.81,.147)
   for(let j=-4;j<=4;j++)ball(r,c,i*2.598,.002,j*.746,.36,.266,.405)
   box(r,cream,0,-.117,3.386,5.698,.24,.251,.117)
   box(g,cream,i*3.449,2.25,2.778,.268,3.78,.251,.092)
   windowPane(g,i*2.246,2.109,2.858,c)
   for(let j of [-1,1]){
    let side=group(g,i*3.61,2.09,j*1.26);side.rotation.y=i*PI/2;windowPane(side,0,0,0,c)
   }
  }
  box(g,c,0,7.35,0,.476,.46,6.888,.215)
  box(g,0xe89a79,2.57,5.931,-1.34,.785,2.97,.882,.088);box(g,cream,2.57,7.4,-1.34,1.06,.387,1.15)
  for(let j=0;j<3;j++)ball(g,white,2.57+j*.213,7.953+j*.56,-1.34,.274+j*.11)
  windowPane(g,0,5.285,2.912,c,true)
  shape(g,c,icon,0,5.25,3.17,.359)
  shape(g,cream,'arch',0,.234,2.83,1.136)
  shape(g,shop?teal:c,'arch',0,.24,2.986,.957)
  ring(g,cream,0,1.989,3.173,.372,.068);ball(g,0x83daed,0,1.989,3.143,.368,.37,.059)
  ball(g,lemon,.629,1.081,3.18,.114);box(g,cream,0,.151,3.19,2.66,.3,.922)
  if(shop){
   for(let k=-5;k<=5;k++){
    let col=k%2?c:white
    box(g,col,k*.615,3.544,3.455,.63,.18,1.616,.073).rotation.x=.333
    ball(g,col,k*.615,3.193,4.17,.324,.288,.119)
   }
   if(icon==='heart')fruit(g,0,5.27,3.379,.783)
  }else{
   for(let i of [-1,1]){cyl(g,wood,i*1.329,2.45,3,.079,.486);ball(g,lemon,i*1.329,2.4,3.14,.146,.203,.146)}
  }
  wall(x,z,7.3*s,5.69*s,5.6*s,y,a)
  wall(x,z,7.9*s,6.9*s,3.18*s,y+3.9*s,a,false)
 }
 function picnic(x,z,c){
  const g=group(land,x,terrain(x,z),z)
  cyl(g,cream,0,.84,0,1.026,.15)
  cyl(g,wood,0,.428,0,.155,.856,.248)
  cyl(g,wood,0,1.67,0,.049,3.32)
  cyl(g,c,0,3.147,0,.132,.768,1.86)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   ball(g,i%2?c:cream,1.592*sin(a),2.798,1.592*cos(a),.487,.173,.488)
  }
  for(let i of [-1,1]){
   cyl(g,c,i*1.359,.454,0,.462,.174);cyl(g,wood,i*1.359,.21,0,.272,.427)
   cyl(g,white,i*.569,.942,0,.32,.069);ring(g,0xc4783c,i*.569,1.069,0,.155,.093,true)
   ring(g,pink,i*.569,1.114,0,.159,.071,true)
  }
  wall(x,z,2,1.52,2.9)
 }
 function bunting(x,X,z,y,count){
  const curve=u=>y-1.24*sin(u*PI)
  tube(land,wood,Array.from({length:16},(_,i)=>[x+(X-x)*i/15,curve(i/15),z]),.033,36)
  for(let i=0;i<count;i++){
   const u=(i+.5)/count,px=x+(X-x)*u,h=curve(u)
   let pennant=shape(land,[berry,lemon,teal,white,lilac][i%5],'gable',px,h,z,.299,.055)
   pennant.rotation.z=PI; pennant.scale.y=.584
   ball(land,cream,px-.36,h,z,.071)
  }
 }
 house(-8,-4,roof,.29);house(8,-4,0xf77796,-.29,true)
 house(-16,-17,0xe68658,.42,false,'star',.73);house(16,-17,teal,-.42,false,'heart',.73)
 for(let i of [-1,1]){
  fence(i===1?3.74:-12.92,2.145,18)
  for(let j=0;j<4;j++)garden(i*(4.46+2.3*j),2.631,.873,j%2?pink:berry)
  lamp(i*3.13,2.276)
  tree(i*6.79,8.67,1.27,i===1?pink:blush)
  for(let j=0;j<3;j++)garden(i*(3.971+j*1.58),8.2+j*1.048,1.13,j===0?berry:lemon)
  for(let j=0;j<4;j++)tree(i*(5+rand()*3),-10-j*6,1+rand()*.5,j%2?pink:0x79ca74)
  for(let j=0;j<4;j++)garden(i*3.52,-6-j*3,1.25)
 }
 bunting(-9,9,-.18,6.3,20)
 picnic(11,7,berry);picnic(16,7,lemon)
 for(let [x,z] of [[-11,8],[-16,7],[-20,10],[-17,15],[-11,15],[-22,18]])tree(x,z,.96,0x82cf46,true)
 fence(-21,18,22)
 for(let j=0;j<5;j++)garden(-19+j*2.3,17,.92,pink)
 function fountain(x,z){
  cyl(land,cream,x,.384,z,2.66,.753)
  cyl(land,sky,x,.783,z,2.53,.072)
  ring(land,white,x,.792,z,2.619,.156,true)
  cyl(land,cream,x,1.38,z,.318,1.22,.647)
  cyl(land,cream,x,2.041,z,1.446,.402,.785)
  cyl(land,sky,x,2.256,z,1.359,.039)
  for(let i=0;i<8;i++){
   let a=i*TAU/8
   tube(land,0x81e2fb,[[1.18,2.237],[1.64,2.34],[1.96,.79]].map(([r,h])=>[x+r*sin(a),h,z+r*cos(a)]),.062)
  }
  shape(land,lemon,'star',x,2.93,z,.767)
  wall(x,z,4.94,4.94,2.59)
 }
 fountain(0,-10)
 function sign(x,z,dir=1){
  let g=group(land,x,terrain(x,z),z)
  cyl(g,wood,0,1.03,0,.092,2.061,.117)
  for(let j=0;j<2;j++){
   let h=1.647-j*.579,i=dir*(j?-1:1)
   box(g,j?teal:0xed9565,0,h,0,1.58,.49,.18)
   shape(g,cream,j?'star':'heart',0,h,.148,.174)
   shape(g,j?teal:0xed9565,'gable',.731*i,h,0,.277).rotation.z=-i*PI/2
  }
  ball(g,lemon,0,2.071,0,.136);wall(x,z,.29,.3,2)
 }
 sign(-3.15,6.48);sign(25,6.43);sign(-28,6.38,-1);sign(3,-36);sign(-31,-37)
 function mushroom(x,z,s,c){
  let g=group(land,x,terrain(x,z),z);g.scale.setScalar(s)
  shadow(g,0,0,0,2.499);cyl(g,cream,0,1.5,0,.745,2.996,1.223)
  ball(g,white,0,2.794,0,2.308,.567,2.308)
  ball(g,c,0,3.349,0,2.475,1.414,2.475,28)
  for(let i=0;i<9;i++){
   let a=i*TAU/9
   ball(g,cream,sin(a)*2,4.105,cos(a)*2,.371,.264,.357)
  }
  shape(g,wood,'arch',0,0,1.14,.71);ball(g,lemon,.376,.681,1.29,.082)
  wall(x,z,2.245*s,2.245*s,3*s);wall(x,z,4*s,4*s,2*s,terrain(x,z)+2.65*s,0,false)
 }
 house(-46,-6,0xf06aa8,.21,true)
 for(let [x,z,s] of [[-36,-4,1.23],[-52,5,1.66],[-46,13,1.15],[-32,11,.89],[-48,-16,1.4],[-32,-13,1.03]])mushroom(x,z,s,x===-36?0x8465b1:pink)
 house(-36,-45,sky,0,true,'star');picnic(-42,-39,sky);picnic(-29,-42,lilac)
 for(let i of [-1,1]){
  for(let j=0;j<19;j++){
   const z=(4+j*8/18)*i,h=floor(42,z)
   box(land,j%2?0xcb825a:0xe09e69,42,h-.095,z,3.25,.186,.437,.049)
   if(j%3===0)for(let k of [-1,1]){cyl(land,wood,42+k*1.56,h+.19,z,.1,1.175);ball(land,lemon,42+k*1.56,h+.805,z,.122)}
  }
  for(let k of [-1,1])tube(land,cream,[4,6,8,10,12].map(z=>[42+k*1.56,floor(42,z*i)+.64,z*i]),.062)
 }
 ring(land,0xe7985a,42,.159,0,3.354,.806,true);ring(land,pink,42,.41,0,3.354,.659,true)
 for(let j=0;j<39;j++){let a=j*TAU/39;box(land,pick([cream,lemon,sky]),42+3.372*sin(a),1.058,3.372*cos(a),.254,.076,.084,.034).rotation.y=rand()*PI}
 picnic(51,16,lemon);house(51,9,lemon,-.43,false,'heart',.68)
 for(let j=0;j<3;j++){
  let x=26+j*9
  house(x,-46,[lilac,teal,berry][j],0,true,'star',.95)
  for(let i=-2;i<=2;i++)ball(land,j%2?lemon:0xa4eeff,x+i*.93,4.013,-42.97,.237)
 }
 bunting(24,46,-42,7,23);picnic(27,-35,lilac)
 box(land,ink,31,1.218,-37,1.82,2.41,1.12);box(land,sky,31,1.579,-36.436,1.52,1.19,.12)
 for(let i of [-1,1]){shape(land,lemon,'star',31+i*.357,1.583,-36.33,.243);ball(land,berry,31+i*.48,.946,-36.146,.151)}
 wall(31,-37,1.8,1.21,2.4)
 cyl(land,cream,42,.21,-36,2.648,.394,2.226);ring(land,berry,42,.41,-36,2.476,.092,true)
 for(let i=-2;i<=2;i++)ball(land,0xffd296,42+i*.566,.524,-36,.524,.271,1.377)
 for(let j=0;j<68;j++){
  const x=rand()*114-57,z=rand()*72-58
  if(min(...zones.map(([,X,Z])=>hypot(x-X,z-Z)))<12||abs(x)<6||abs(z-4)<4||abs(z+40)<4||abs(abs(x)-38)<6||hypot(x,(z+20)*1.13)>63||z>0&&abs(x)<24)continue
  tree(x,z,.74+rand()*.86,pick([pink,blush,0x6ac68e,0x83c952]))
 }
 for(let j=0;j<31;j++){
  let a=TAU*j/31
  ball(land,pick([0x84d5c1,0xa7dfab,0x9ed3e0,0xbbaae8]),sin(a)*84,-5,cos(a)*80-20,10+rand()*12,12+rand()*19,16)
 }
 for(let j=0;j<790;j++){
  let x=(rand()-.5)*(j<160?34:104),z=j<160?rand()*21-6:rand()*73-54,y=terrain(x,z)
  if(y<0||abs(x)<2.72||abs(z-4)<2.25||abs(z+40)<2.5||abs(abs(x)-39)<4||z<3&&abs(x)<11&&z>-7)continue
  let g=group(land,x,y,z)
  for(let i=-1;i<=1;i++)ball(g,pick([0x70c260,0x8cc94d,0x50bb76]),i*.099,.106,0,.053,.168,.042,7).rotation.z=-i*.61
  if(j%3===0)flower(g,0,.219,0,.108+rand()*.105,pick([white,white,lemon,pink])).rotation.x=-.62
 }

 function cloud(g,r){
  for(let j=0;j<7;j++)ball(g,white,.659*r*sin(j*TAU/7),-.359,.635*r*cos(j*TAU/7),.51*r,.364,.511*r,14)
  ball(g,white,0,-.328,0,r,.329,r,24)
 }
 function platform(x,y,z,r,type,index){
  const g=group(scene,x,y,z)
  if(type===0)cloud(g,r)
  if(type===1){
   let c=pick([pink,teal,lilac,lemon])
   for(let h of [-.21,-.625])ball(g,c,0,h,0,r,.22,r,24)
   cyl(g,cream,0,-.427,0,r*.94,.158)
   ring(g,c,0,-.299,0,r*.918,.088,true)
  }
  if(type===2){
   shape(g,lemon,'star',0,-.351,0,r*1.25,.24).rotation.x=-PI/2
   shape(g,cream,'star',0,-.011,0,r*.651,.037).rotation.x=-PI/2
   movers.push(g)
  }
  stages.push({x,y,z,r:r*(type===2?.919:1),index})
 }
 const skyRoute=[[-29,4.91,-35],[-26,5.85,-36],[-24,6.79,-39],[-25,7.73,-42],[-28,8.67,-43]]
 skyRoute.forEach(([x,y,z])=>platform(x,y,z,1.54,0,-1))
 const tower=[[0,-51],[0,-54.4],[-2.7,-56.9],[-5.8,-55.5],[-6,-52],[-3.6,-49.4],[0,-49.6],[3,-51.2],[5.8,-53.7],[4.8,-57],[1.6,-58.4],[-1.7,-57],[-3.4,-53.9],[0,-52.8]]
 tower.forEach(([x,z],i)=>platform(x,(i+1)*1.035,z,i===13?3:1.57,i%3,i))
 let peak=14*1.035
 const dome=group(land,0,peak,-54.1)
 cyl(dome,lilac,0,1.354,-1.7,2.39,2.709)
 ball(dome,0x7162b6,0,2.671,-1.7,2.461,2.394,2.461)
 for(let y of [.21,2.613])ring(dome,lemon,0,y,-1.7,2.379,.116,true)
 shape(dome,ink,'arch',0,0,.611,.855);shape(dome,lemon,'star',0,2.98,.796,.496)
 let scope=group(dome,0,4.21,-1.613);scope.rotation.z=-.76
 cyl(scope,ink,0,1.694,0,.477,3.51,.315);cyl(scope,lemon,0,3.412,0,.587,.325)
 ball(scope,sky,0,3.567,0,.506,.143,.51)
 function spawn(id,x,z,y=floor(x,z),s=.89){
  const a=actor(scene,id,s,models[id]);a.root.position.set(x,y,z)
  actors.push({...a,id,x,y,z,shade:shadow(scene,x,y+.038,z,.927)})
 }
 spawn(1,-1.94,1.58,0,.965);spawn(2,-11,5.79);spawn(3,14,4);spawn(4,-18,4)
 spawn(5,-44,1);spawn(6,-36,-.68);spawn(7,-33,-37,4)
 spawn(8,42,3.45,1.061);spawn(9,48,13)
 spawn(10,32,-37);spawn(11,42,-36,.794);spawn(12,-1, -52.38,peak);spawn(13,1,-52.38,peak)
 spawn(14,10,9);spawn(15,-47,7);spawn(16,24,-40)
 function item(type,x,z,y=floor(x,z),index=0){
  let g=group(scene,x,y+1,z)
  if(type==='apple'||type==='gold')fruit(g,0,0,0,type==='gold'?.537:.389,type==='gold')
  else if(type==='page'){
   box(g,cream,0,0,0,.675,.882,.125,.056)
   for(let i=-1;i<2;i++)box(g,lilac,0,i*.111-.143,.074,.391,.032,.03,0)
   shape(g,berry,'heart',0,.189,.084,.117)
  }else shape(g,type==='heart'?berry:lemon,type==='heart'?'heart':'star',0,0,0,type==='heart'?.301:.413)
  const key=type+items.length
  items.push({key,type,x,y,z,g,index,shade:shadow(scene,x,y+.046,z,.452)})
 }
 for(let [x,z] of [[-9,7],[-14,9],[-19,8],[-15,14],[-10,13]])item('gold',x,z)
 for(let [x,z] of [[-49,2],[-45,10],[-34,7]])item('page',x,z)
 for(let [x,y,z] of skyRoute)item('spice',x,z,y)
 for(let i=0;i<13;i++)item('heart',tower[i][0],tower[i][1],(i+1)*1.035,i)
 for(let [x,z] of [[2.98,7.36],[-3.18,10],[5,4],[-7,4],[17,4],[22,4],[31,4],[39,12],[44,15],[42,-14],[39,-23],[36,-30],[26,-38],[19,-40],[10,-40],[-15,-40],[-35,-25],[-42,-11],[-40,4],[-29,4],[-23,4],[-4,-12],[3,-24],[-2,-31],[0,-44],[-19,13],[0,18]])item(items.length%3===0?'apple':'heart',x,z)
 for(let i=0;i<27;i++){
  let a=i*TAU/27,g=group(scene,sin(a)*67,13+rand()*21,cos(a)*67-20)
  g.scale.setScalar(1.2+rand()*1.6)
  for(let j=-2;j<=2;j++)ball(g,white,j*1.751,j===0?.786:0,0,2.26,2.6-.69*abs(j),1.734,14)
  clouds.push({g,x:g.position.x})
 }
 for(let [x,y,z,c] of [[-19,14,-28,berry],[14,12,-25,lemon],[27,20,-61,lilac],[-25,11,29,teal]]){
  const g=group(scene,x,y,z)
  for(let j=0;j<12;j++)ball(g,j%2?cream:c,1.154*sin(j*PI/6),0,1.154*cos(j*PI/6),.972,2.518,.971)
  cyl(g,wood,0,-3.7,0,.711,.762,.562)
  for(let i of [-1,1])cyl(g,wood,i*.641,-2.646,0,.045,1.548)
  clouds.push({g,x})
 }
 batches.push(...batch(land,scene))
 return {items,actors,solids,walls,stages,batches,clouds,movers,peak}
}
