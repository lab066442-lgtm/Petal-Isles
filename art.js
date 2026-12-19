import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export {T}
export const PI=Math.PI,TAU=2*PI,{sin,cos,abs,max,min,hypot}=Math,V=(...a)=>new T.Vector3(...a),clamp=T.MathUtils.clamp,damp=T.MathUtils.damp
let seed=498
export const rand=()=> (seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rand()*a.length)]
export const cream=0xfff6de,white=0xfffafa,berry=0xf44973,lemon=0xffc343,mint=0x45cda9,leaf=0x60bf65,wood=0xad624d,ink=0x4d2a42,sky=0x6fcefa,lilac=0xb19af6
const geos=new Map(),mats=new Map()
function geo(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
function mat(color){
 if(color.isMaterial)return color
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:color===ink?.21:.78}))
 return mats.get(color)
}
export function group(p,x=0,y=0,z=0,g=new T.Group()){
 p?.add(g);g.position.set(x,y,z);return g
}
export function mesh(p,g,c,x,y,z,w=1,h=1,d=1){
 const m=group(p,x,y,z,new T.Mesh(g,mat(c)));m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;return m
}
export function ball(p,c,x,y,z,w,h=w,d=w,n=16){
 return mesh(p,geo('o'+n,()=>new T.SphereGeometry(1,n,Math.max(6,n*.65|0))),c,x,y,z,w,h,d)
}
export function box(p,c,x,y,z,w,h,d,r=.1){
 const k=[w,h,d,r].join()
 return r?mesh(p,geo(k,()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z):mesh(p,geo('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
}
export function cyl(p,c,x,y,z,r,h,b=r,n=24){
 return mesh(p,geo('c'+[r/b,n],()=>new T.CylinderGeometry(r/b,1,1,n)),c,x,y,z,b,h,b)
}
export function ring(p,c,x,y,z,r,s,horiz=false){
 const a=mesh(p,geo('t'+[r,s],()=>new T.TorusGeometry(r,s,9,36)),c,x,y,z)
 if(horiz)a.rotation.x=PI/2
 return a
}
export function tube(p,c,pts,r,n=12){
 const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
 return mesh(p,new T.TubeGeometry(curve,n,r,7,false),c,0,0,0)
}
export function shape(p,c,type,x,y,z,size,depth=.22){
 const g=geo(type+depth,()=>{
  const s=new T.Shape()
  if(type==='heart'){
   s.moveTo(0,-.92);s.bezierCurveTo(-.35,-.66,-1,-.25,-1,.31);s.bezierCurveTo(-1,.93,-.32,1.05,0,.55);s.bezierCurveTo(.32,1.05,1,.93,1,.31);s.bezierCurveTo(1,-.25,.35,-.66,0,-.92)
  }else if(type==='arch'){
   s.moveTo(-1,0);s.lineTo(1,0);s.lineTo(1,1.25);s.absarc(0,1.25,1,0,PI,false)
  }else if(type==='gable'){
   s.moveTo(-1,0);s.lineTo(1,0);s.lineTo(0,.84)
  }else{
   const n=type==='star'?5:4
   for(let i=0;i<n*2;i++){const a=i*PI/n,r=i%2?(n===5?.55:.3):1;s[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}
  }
  s.closePath()
  const geo=new T.ExtrudeGeometry(s,{depth,bevelThickness:.085,bevelSize:.075,bevelSegments:3,curveSegments:10})
  geo.translate(0,0,-depth*.5);return geo
 })
 return mesh(p,g,c,x,y,z,size,size,size)
}
export function flower(p,x,y,z,r,c=white){
 let g=group(p,x,y,z)
 for(let j=0;j<5;j++){let a=j*TAU/5;ball(g,c,sin(a)*r*.58,cos(a)*r*.58,0,.43*r,.55*r,.26*r,10).rotation.z=-a}
 ball(g,lemon,0,0,r*.24,r*.42,r*.42,r*.27,12)
 return g
}
export function fruit(p,x,y,z,s,gold=false){
 let g=group(p,x,y,z)
 for(let i of [-1,1])ball(g,gold?0xffb40d:0xee3249,i*.2,0,0,.52,.63,.61,20).rotation.z=-i*.2
 cyl(g,wood,.025,.69,0,.061,.49).rotation.z=-.24
 ball(g,0x6ec639,.32,.81,0,.35,.13,.14).rotation.z=.45
 ball(g,0xfffbcf,-.32,.29,.54,.072,.14,.035).rotation.z=-.4
 g.scale.setScalar(s);return g
}
const shadowMap=(()=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'rgba(72,34,70,.34)');g.addColorStop(.58,'rgba(72,34,70,.18)');g.addColorStop(1,'rgba(72,34,70,0)');c.fillStyle=g;c.fillRect(0,0,64,64)
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),depthWrite:false,transparent:true})
})()
export function shadow(p,x,y,z,r){
 let m=mesh(p,geo('shade',()=>new T.PlaneGeometry(2,2)),shadowMap,x,y+.024,z,r,r,1)
 m.rotation.x=-PI/2;m.castShadow=m.receiveShadow=false;return m
}
// Bake repeated scenery into spatial batches, keeping interactive objects separate.
export function batch(root,scene){
 root.updateMatrixWorld(true)
 const parts=new Map(),paint=mat(0xffffff)
 root.traverse(o=>{
  if(!o.isMesh)return
  const v=V().setFromMatrixPosition(o.matrixWorld),s=V().setFromMatrixScale(o.matrixWorld)
  const detail=Math.max(s.x,s.y,s.z)<.39&&!o.geometry.isRoundedBoxGeometry
  const k=[Math.floor(v.x/32),Math.floor(v.z/32),o.geometry.id,o.material===shadowMap,detail].join()
  if(!parts.has(k))parts.set(k,[])
  parts.get(k).push(o)
 })
 let batches=[]
 for(const list of parts.values()){
  const {geometry,material,castShadow}=list[0],obj=new T.InstancedMesh(geometry,material===shadowMap?material:paint,list.length)
  list.forEach((o,i)=>{obj.setMatrixAt(i,o.matrixWorld);obj.setColorAt(i,o.material.color)})
  obj.computeBoundingSphere()
  obj.castShadow=castShadow;obj.receiveShadow=true;obj.userData.limit=obj.boundingSphere.radius+ (list.length>35?38:55)
  scene.add(obj);batches.push(obj)
 }
 return batches
}
export async function loadActor(url,height=2){
 const {scene,animations}=await new GLTFLoader().loadAsync(url)
 const bounds=new T.Box3().setFromObject(scene),factor=height/Math.max(.001,bounds.max.y-bounds.min.y)
 const root=group(null);root.add(scene);scene.scale.multiplyScalar(factor);scene.position.y-=bounds.min.y*factor
 scene.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
 const mixer=new T.AnimationMixer(scene),clips=new Map(animations.map(a=>[a.name.toLowerCase(),mixer.clipAction(a)]))
 let active
 function play(name,seconds=.2){
  const next=clips.get(name.toLowerCase())||[...clips].find(([k])=>k.includes(name.toLowerCase()))?.[1]||clips.values().next().value
  if(!next||next===active)return
  active?.fadeOut(seconds);next.reset().fadeIn(seconds).play();active=next
 }
 play('idle')
 return {root,mixer,clips,play,update:dt=>mixer.update(dt),dispose(){mixer.stopAllAction();mixer.uncacheRoot(scene);root.removeFromParent()}}
}
