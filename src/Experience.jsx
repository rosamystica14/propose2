import {useMemo,useRef,useEffect} from 'react'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {Stars,Sparkles,Environment,Lightformer} from '@react-three/drei'
import * as THREE from 'three'
import {world,curve,RING,parallax} from './world'
import EnvelopeScene from './EnvelopeScene'
import MemoryTunnel from './MemoryTunnel'
import RingBoxReveal from './RingBoxReveal'

function Camera(){
  const {camera,size}=useThree(),p=useMemo(()=>new THREE.Vector3(),[]),l=useMemo(()=>new THREE.Vector3(),[])
  useEffect(parallax,[])
  useEffect(()=>{const a=size.width/size.height
    camera.fov=a<1?Math.min(68,2*THREE.MathUtils.radToDeg(Math.atan(.31/a))):45;camera.updateProjectionMatrix()},[size,camera])
  useFrame(()=>{
    if(world.mode==='story'){curve.getPointAt(world.t,p);curve.getPointAt(Math.min(1,world.t+.08),l);l.z=p.z-6}
    else{p.copy(world.p);l.copy(world.l)}
    const o=world.orbit
    if(o.k){const a=Math.sin(performance.now()/5000)*.5*o.k,r=p.distanceTo(RING);p.x=RING.x+Math.sin(a)*r;p.z=RING.z+Math.cos(a)*r}
    const f=world.focus;p.lerp(f.p,f.k);l.lerp(f.l,f.k)
    camera.position.set(p.x+world.par.x*.2,p.y+world.par.y*.15,p.z);camera.lookAt(l)
  })
  return null
}
// drifting petals (fall) and lanterns (rise)
function Drift({count,color,size,speed,z,depth}){
  const ref=useRef(),o=useMemo(()=>new THREE.Object3D(),[])
  const s=useMemo(()=>Array.from({length:count},()=>[(Math.random()-.5)*14,Math.random()*10,z-Math.random()*depth,Math.random()*6]),[count,z,depth])
  useFrame(({clock})=>{const t=clock.elapsedTime
    s.forEach(([x,y,d,r],i)=>{o.position.set(x+Math.sin(t*.3+r),((y+t*speed)%10+10)%10-5,d);o.rotation.set(t*.4+r,r,t*.2);o.scale.set(size,size*1.4,size*.3);o.updateMatrix();ref.current.setMatrixAt(i,o.matrix)})
    ref.current.instanceMatrix.needsUpdate=true})
  return <instancedMesh ref={ref} args={[null,null,count]} frustumCulled={false}><sphereGeometry args={[1,8,6]}/><meshBasicMaterial color={color} transparent opacity={.75}/></instancedMesh>
}
export default function Experience({phase,onPick}){
  const amb=useRef()
  return <Canvas style={{position:'fixed',inset:0,touchAction:'pan-y'}} dpr={[1,1.6]} camera={{position:[0,0,7]}}>
    <color attach="background" args={['#12080d']}/><fog attach="fog" args={['#240c16',7,24]}/>
    <ambientLight ref={amb} intensity={.7} color="#f9e5cc"/>
    <directionalLight position={[-4,2,-3]} intensity={1.6} color="#ffae52"/>
    <Environment resolution={64}>
      <Lightformer position={[0,4,2]} scale={5} intensity={2} color="#fff1d6"/>
      <Lightformer position={[-4,0,1]} scale={2} intensity={3} color="#ffb060"/>
      <Lightformer position={[4,1,-2]} scale={2} intensity={2} color="#f5d08a"/>
    </Environment>
    <Camera/>
    <Stars radius={60} depth={50} count={1200} factor={3} fade/>
    <Sparkles count={350} scale={[12,8,84]} position={[0,0,-34]} size={2.5} speed={.25} color="#f5d08a"/>
    <Drift count={45} color="#a8304a" size={.07} speed={-.25} z={2} depth={50}/>
    <Drift count={50} color="#ffb45c" size={.1} speed={.3} z={-58} depth={20}/>
    {phase==='sealed'&&<EnvelopeScene/>}
    <MemoryTunnel onPick={onPick}/>
    {(phase==='ring'||phase==='yes')&&<RingBoxReveal yes={phase==='yes'} amb={amb}/>}
  </Canvas>
}
