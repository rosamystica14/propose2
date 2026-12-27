import {useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import {useGSAP} from '@gsap/react'
import {glowTexture} from './world'

function Swarm({n,color,size,blend,k}){
  const geo=useRef(),tex=useMemo(glowTexture,[])
  const {pos,seed}=useMemo(()=>({pos:new Float32Array(n*3),seed:Array.from({length:n},(_,i)=>{
    const t=i/n*Math.PI*2,j=()=>(Math.random()-.5)*.22
    return [16*Math.sin(t)**3*.11+j(),(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.11+j(),j()*2,Math.random()]})}),[n])
  useFrame(({clock})=>{const time=clock.elapsedTime
    seed.forEach(([x,y,z,r],i)=>{const e=THREE.MathUtils.smoothstep(k.current.v*1.5-r*.5,0,1),a=(1-e)*(6+r*6),s=(1-e)*e*5
      pos[i*3]=x*e+Math.cos(a)*s;pos[i*3+1]=1.3*e+y*e+Math.sin(time*1.5+r*9)*.04;pos[i*3+2]=z*e+Math.sin(a)*s-.4*e})
    geo.current.attributes.position.needsUpdate=true})
  return <points frustumCulled={false}>
    <bufferGeometry ref={geo}><bufferAttribute attach="attributes-position" args={[pos,3]}/></bufferGeometry>
    <pointsMaterial map={tex} color={color} size={size} transparent depthWrite={false} blending={blend}/>
  </points>
}
export default function HeartParticles(){
  const k=useRef({v:0}),{size}=useThree()
  useGSAP(()=>{gsap.to(k.current,{v:1,duration:4.5,ease:'power1.inOut'})})
  return <group scale={Math.min(1,size.width/size.height*1.4)}>
    <Swarm n={900} color="#f5d08a" size={.09} blend={THREE.AdditiveBlending} k={k}/>
    <Swarm n={160} color="#c43d5c" size={.2} blend={THREE.NormalBlending} k={k}/>
  </group>
}
