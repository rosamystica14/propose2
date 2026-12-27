import {useMemo} from 'react'
import {useThree} from '@react-three/fiber'
import {Float,useTexture} from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import {world,curve,glowTexture} from './world'

export default function MemoryTunnel({onPick}){
  const tex=useTexture(Array.from({length:12},(_,i)=>`./photos/${i}.jpg`),ts=>[ts].flat().forEach(t=>{t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true}))
  const {size}=useThree(),x=Math.min(2.1,.35+size.width/size.height*1.25),glow=useMemo(glowTexture,[])
  return tex.map((map,i)=>{
    const side=i%2?1:-1,z=-10-i*3.8,c=curve.getPointAt(Math.min(1,(-z-4)/58))
    const pos=[c.x+side*x,c.y+(i%3-1)*.25,z]
    const pick=e=>{e.stopPropagation();if(world.mode!=='story'||e.delta>8)return
      const ry=-side*.3,f=world.focus
      f.p.set(pos[0]+Math.sin(ry)*3.6,pos[1],z+Math.cos(ry)*3.6);f.l.set(pos[0],pos[1]-.15,z)
      gsap.to(f,{k:1,duration:1.1,ease:'power3.inOut',overwrite:true});onPick(i)}
    return <group key={i} position={pos} rotation-y={-side*.3}>
      <mesh position-z={-.2} scale={[3.6,4.4,1]}><planeGeometry/><meshBasicMaterial map={glow} color="#c7772f" transparent opacity={.5} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
      <Float speed={1.5} floatIntensity={.5} rotationIntensity={.12}>
        <group onClick={pick}>
          <mesh><boxGeometry args={[1.66,2.16,.09]}/><meshStandardMaterial color="#c9a15b" metalness={1} roughness={.42}/></mesh>
          <mesh position-z={.05}><planeGeometry args={[1.5,2]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>
        </group>
      </Float>
    </group>})
}
