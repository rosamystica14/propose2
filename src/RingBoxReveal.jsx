import {useRef,useMemo} from 'react'
import {useFrame} from '@react-three/fiber'
import {RoundedBox,ContactShadows,MeshReflectorMaterial} from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import {useGSAP} from '@gsap/react'
import {world,RING} from './world'
import HeartParticles from './HeartParticles'

const Velvet=({c='#5c102b'})=><meshPhysicalMaterial color={c} roughness={.85} sheen={1} sheenColor="#e0738c"/>
const Gold=()=><meshStandardMaterial color="#f2c56f" metalness={1} roughness={.18}/>

export default function RingBoxReveal({yes,amb}){
  const lid=useRef(),ring=useRef(),spin=useRef(),spot=useRef()
  const target=useMemo(()=>{const o=new THREE.Object3D();o.position.copy(RING);return o},[])
  const diamond=useMemo(()=>[[0,-.14],[.17,.02],[.11,.09],[0,.09]].map(p=>new THREE.Vector2(...p)),[])
  useGSAP(()=>{
    gsap.timeline()
      .to(world.p,{x:0,y:1.3,z:RING.z+6,duration:2.4,ease:'power2.inOut'},0)
      .to(world.l,{x:0,y:.15,z:RING.z,duration:2.4,ease:'power2.inOut'},0)
      .to(amb.current,{intensity:.18,duration:1.5},0)
      .to(spot.current,{intensity:90,duration:2},.8)
      .to(lid.current.rotation,{x:-1.9,duration:1.5,ease:'power2.inOut'},2)
      .to(ring.current.position,{y:1.15,duration:1.8,ease:'back.out(1.4)'},2.9)
      .to('.question span',{y:0,duration:1.2,stagger:.12,ease:'power3.out'},3.4)
      .to('.choices',{autoAlpha:1,duration:.8},4.4)
  })
  useGSAP(()=>{if(!yes)return
    gsap.to(world.p,{y:1.8,z:RING.z+8,duration:4,ease:'power2.inOut'})
    gsap.to(world.orbit,{k:1,duration:6})
  },{dependencies:[yes]})
  useFrame((_,d)=>{spin.current.rotation.y+=d*.6})
  return <>
    <primitive object={target}/>
    <spotLight ref={spot} target={target} position={[0,4.5,RING.z+1.5]} angle={.5} penumbra={.9} intensity={0} color="#ffd9a0"/>
    <group position={RING}>
      <mesh rotation-x={-Math.PI/2} position-y={-.52}><circleGeometry args={[7,48]}/>
        <MeshReflectorMaterial resolution={256} blur={[200,60]} mixBlur={1} mixStrength={2} mirror={.4} color="#1c0a12" roughness={.8} metalness={.5}/></mesh>
      <ContactShadows position-y={-.5} scale={5} blur={2.5} opacity={.7} resolution={256}/>
      <RoundedBox args={[1.5,.8,1.4]} radius={.12} position-y={-.1}><Velvet/></RoundedBox>
      <mesh position-y={.31} rotation-x={-Math.PI/2}><planeGeometry args={[1.2,1.1]}/><Velvet c="#e8cfae"/></mesh>
      <group ref={lid} position={[0,.32,-.7]}>
        <RoundedBox args={[1.5,.4,1.4]} radius={.12} position={[0,.2,.7]}><Velvet/></RoundedBox>
        <mesh position={[0,-.005,.7]} rotation-x={Math.PI/2}><planeGeometry args={[1.2,1.1]}/><Velvet c="#e8cfae"/></mesh>
      </group>
      <group ref={ring} position-y={-.1}>
        <group ref={spin}>
          <mesh><torusGeometry args={[.36,.045,20,64]}/><Gold/></mesh>
          <mesh position-y={.43}><cylinderGeometry args={[.11,.05,.1,6,1,true]}/><Gold/></mesh>
          <mesh position-y={.55}><latheGeometry args={[diamond,8]}/>
            <meshPhysicalMaterial transmission={.9} ior={2.4} thickness={.4} roughness={0} envMapIntensity={4} iridescence={.6} flatShading side={THREE.DoubleSide}/></mesh>
        </group>
      </group>
      {yes&&<HeartParticles/>}
    </group>
  </>
}
