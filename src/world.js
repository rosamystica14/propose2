import * as THREE from 'three'
import gsap from 'gsap'
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
export const RING=V(0,-.9,-72)
export const curve=new THREE.CatmullRomCurve3([V(0,0,-4),V(.5,.1,-15),V(-.5,-.1,-27),V(.4,.1,-39),V(0,0,-51),V(0,0,-62)])
export const world={mode:'rig',t:0,p:V(0,0,7),l:V(0,0,0),par:{x:0,y:0},focus:{k:0,p:V(),l:V()},orbit:{k:0}}
export function parallax(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return()=>{}
  const x=gsap.quickTo(world.par,'x',{duration:.9}),y=gsap.quickTo(world.par,'y',{duration:.9})
  const move=e=>{x(e.clientX/innerWidth*2-1);y(1-e.clientY/innerHeight*2)}
  const tilt=e=>{if(e.gamma!=null){x(THREE.MathUtils.clamp(e.gamma/30,-1,1));y(THREE.MathUtils.clamp((45-e.beta)/30,-1,1))}}
  addEventListener('pointermove',move);addEventListener('deviceorientation',tilt)
  return()=>{removeEventListener('pointermove',move);removeEventListener('deviceorientation',tilt)}
}
export function glowTexture(){
  const c=document.createElement('canvas');c.width=c.height=64
  const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32)
  r.addColorStop(0,'#fff');r.addColorStop(.4,'#ffffff66');r.addColorStop(1,'#fff0')
  g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)
}
