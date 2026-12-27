import {useMemo,useRef,useEffect} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {Float} from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import {world,glowTexture} from './world'

const shape=pts=>new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)))
const extrude=depth=>({depth,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelOffset:-.015,bevelSegments:3})
const canvasTex=(w,h,draw)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)
}

// linen/velvet grain with a soft vignette
const grainTexture=()=>canvasTex(512,512,(g,w,h)=>{
  g.fillStyle='#e8e8e8';g.fillRect(0,0,w,h)
  for(let i=0;i<22000;i++){
    const v=Math.random()<.5?150:255
    g.fillStyle=`rgba(${v},${v},${v},.35)`
    const across=Math.random()<.5
    g.fillRect(Math.random()*w,Math.random()*h,across?7:1,across?1:7)
  }
  const r=g.createRadialGradient(w/2,h/2,w*.2,w/2,h/2,w*.7)
  r.addColorStop(0,'#0000');r.addColorStop(1,'#0006')
  g.fillStyle=r;g.fillRect(0,0,w,h)
})

// seamless gold and ivory damask for the flap liner
const damaskTexture=()=>canvasTex(256,256,(g,w)=>{
  g.fillStyle='#c9a25c';g.fillRect(0,0,w,w)
  const oval=(x,y,a,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fill()}
  const flower=(x,y,s)=>{
    for(let i=0;i<8;i++){const a=i*Math.PI/4
      oval(x+Math.cos(a)*24*s,y+Math.sin(a)*24*s,a,20*s,8*s,'#f7ead0')}
    oval(x,y,0,11*s,11*s,'#a87b32');oval(x,y,0,5*s,5*s,'#fff6df')
  }
  flower(128,128,1.2)
  ;[[0,0],[256,0],[0,256],[256,256]].forEach(([x,y])=>flower(x,y,.8))
  ;[[128,0],[128,256],[0,128],[256,128]].forEach(([x,y])=>{
    oval(x,y,.7,26,7,'#ead3a0');oval(x,y,-.7,26,7,'#ead3a0')})
})

const shadowTexture=()=>canvasTex(128,128,g=>{
  const r=g.createRadialGradient(64,64,20,64,64,64)
  r.addColorStop(0,'#000c');r.addColorStop(1,'#0000')
  g.fillStyle=r;g.fillRect(0,0,128,128)
})

const Gold=()=><meshStandardMaterial color="#e8c47a" metalness={.92} roughness={.2}/>

// raised gold-foil line through a list of [x,y] points
function Foil({pts,z,r=.009}){
  const v=pts.map(([x,y])=>new THREE.Vector3(x,y,z))
  return <group>
    {v.slice(1).map((b,i)=><mesh key={i}><tubeGeometry args={[new THREE.LineCurve3(v[i],b),1,r,8]}/><Gold/></mesh>)}
    {v.map((p,i)=><mesh key={i} position={p}><sphereGeometry args={[r,8,8]}/><Gold/></mesh>)}
  </group>
}

export default function EnvelopeScene(){
  const root=useRef(),flap=useRef(),card=useRef(),seal=useRef(),band=useRef(),dust=useRef(),burst=useRef({k:0})
  const {size}=useThree(),scale=Math.min(1,size.width/size.height*1.4)

  const geo=useMemo(()=>{
    const grain=grainTexture()
    grain.repeat.set(1/3.2,1/2.1);grain.offset.set(.5,.5)
    const damask=damaskTexture()
    damask.wrapS=damask.wrapT=THREE.RepeatWrapping
    damask.repeat.set(1.5,1.5);damask.colorSpace=THREE.SRGBColorSpace

    const wax=new THREE.Shape()
    for(let i=0;i<=72;i++){
      const a=i/72*Math.PI*2,r=.31+.018*Math.sin(5*a)+.012*Math.sin(9*a+1)
      wax[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)
    }
    const heart=new THREE.Shape()
    heart.moveTo(0,-.12)
    heart.bezierCurveTo(-.2,.01,-.14,.15,0,.06)
    heart.bezierCurveTo(.14,.15,.2,.01,0,-.12)

    return {
      back:shape([[-1.6,-1.05],[1.6,-1.05],[1.6,1.05],[-1.6,1.05]]),
      front:shape([[-1.6,-1.05],[1.6,-1.05],[1.6,1.05],[0,-.15],[-1.6,1.05]]),
      flap:shape([[-1.6,0],[1.6,0],[0,-1.25]]),
      liner:shape([[-1.52,-.03],[1.52,-.03],[0,-1.19]]),
      wax,heart,grain,damask,shadow:shadowTexture(),
      dust:new Float32Array(600).map(()=>(Math.random()-.5)*3),tex:glowTexture()
    }
  },[])

  const label=useMemo(()=>{
    const t=canvasTex(600,380,g=>{
      g.fillStyle='#f9e5cc';g.fillRect(0,0,600,380)
      g.strokeStyle='#b8893f';g.lineWidth=4;g.strokeRect(20,20,560,340)
      g.fillStyle='#4a1526';g.font='italic 70px Cormorant Garamond, serif'
      g.textAlign='center';g.fillText('For you, my love',300,210)
    })
    t.colorSpace=THREE.SRGBColorSpace;return t
  },[])

  const velvet=<meshPhysicalMaterial color="#4d0b1a" roughness={.78} metalness={.08}
    map={geo.grain} roughnessMap={geo.grain} bumpMap={geo.grain} bumpScale={.015}
    sheen={.7} sheenRoughness={.5} sheenColor="#b83a58"/>

  useEffect(()=>{
    let ctx=gsap.context(()=>{})
    const open=()=>ctx.add(()=>{
      gsap.timeline()
        .to(seal.current.scale,{x:0,y:0,z:0,duration:.6,ease:'back.in(2)'})
        .to(burst.current,{k:1,duration:1.4,ease:'power2.out'},.3)
        .to(flap.current.rotation,{x:-Math.PI,duration:1.2,ease:'power2.inOut'},.6)
        .set(flap.current.position,{z:-.06},1.7)
        .to(card.current.position,{y:1.5,duration:1.2,ease:'power3.out'},1.8)
        .to(card.current.position,{z:.6,duration:.6},3)
        .to(world.p,{y:1.5,z:1,duration:1.4,ease:'power3.in'},2.9)
        .to(world.l,{y:1.5,duration:1},2.9)
        .to('.flash',{opacity:1,duration:.5},3.8)
        .add(()=>{root.current.visible=false;world.p.set(0,0,-4);world.l.set(0,0,-10)},4.3)
        .add(()=>dispatchEvent(new Event('entered')),4.35)
    })
    addEventListener('open-heart',open,{once:true})
    return()=>{removeEventListener('open-heart',open);ctx.revert()}
  },[])

  useFrame(()=>{
    if(root.current){root.current.rotation.y=world.par.x*.25;root.current.rotation.x=-world.par.y*.18}
    const k=burst.current.k
    dust.current.scale.setScalar(.1+k*1.4);dust.current.material.opacity=k?1-k:0
    // ribbon slips away before the flap lifts
    const fade=Math.max(0,1-k*2)
    band.current.visible=fade>0
    band.current.position.y=-.18-(1-fade)*.5
    band.current.children.forEach(m=>{m.material.opacity=fade})
  })

  return <group ref={root} scale={scale}>
    <spotLight position={[1,3,5]} intensity={45} angle={.6} penumbra={1} color="#ffd9a0"/>
    <directionalLight position={[-3,2,3]} intensity={.8} color="#ffe3b0"/>
    <pointLight position={[1.9,1.2,-.5]} intensity={4} distance={5} color="#ffb56b"/>
    <Float speed={2} floatIntensity={.4} rotationIntensity={.15}>
      <mesh position-z={-.08}><extrudeGeometry args={[geo.back,extrude(.02)]}/>{velvet}</mesh>
      <mesh ref={card}><planeGeometry args={[2.8,1.77]}/><meshBasicMaterial map={label}/></mesh>

      <mesh position-z={.04}><extrudeGeometry args={[geo.front,extrude(.01)]}/>{velvet}</mesh>
      <Foil z={.068} pts={[[-1.53,.98],[-1.53,-.98],[1.53,-.98],[1.53,.98]]}/>
      {[-1,1].map(s=><group key={s}>
        <Foil z={.069} r={.007} pts={[[1.46*s,-.91],[1.02*s,-.91],[1.46*s,-.52],[1.46*s,-.91]]}/>
        <Foil z={.069} r={.005} pts={[[1.4*s,-.85],[1.18*s,-.85],[1.4*s,-.66],[1.4*s,-.85]]}/>
        <mesh position={[1.32*s,-.79,.07]}><sphereGeometry args={[.022,12,12]}/><Gold/></mesh>
      </group>)}

      <group ref={flap} position={[0,1.05,.07]}>
        <mesh position-z={.015}><extrudeGeometry args={[geo.flap,extrude(.01)]}/>{velvet}</mesh>
        <mesh position-z={-.002}><shapeGeometry args={[geo.liner]}/>
          <meshStandardMaterial map={geo.damask} metalness={.35} roughness={.4} side={THREE.BackSide}/></mesh>
        <Foil z={.044} pts={[[-1.48,-.05],[0,-1.19],[1.48,-.05],[-1.48,-.05]]}/>
      </group>

      <group ref={band} position={[0,-.18,.118]}>
        <mesh><boxGeometry args={[3.26,.3,.008]}/>
          <meshPhysicalMaterial color="#c9a064" metalness={.5} roughness={.34} sheen={1} sheenColor="#fff0cf" transparent/></mesh>
        {[-.13,.13].map(y=><mesh key={y} position={[0,y,.006]}><boxGeometry args={[3.26,.012,.004]}/>
          <meshStandardMaterial color="#5a1a3a" metalness={.6} roughness={.3} transparent/></mesh>)}
      </group>

      <group ref={seal} position={[0,-.18,.14]}>
        <mesh position={[.025,-.035,-.014]}><planeGeometry args={[.9,.9]}/>
          <meshBasicMaterial map={geo.shadow} transparent depthWrite={false}/></mesh>
        <mesh><extrudeGeometry args={[geo.wax,{depth:.04,bevelThickness:.022,bevelSize:.022,bevelSegments:4}]}/>
          <meshStandardMaterial color="#b8802b" metalness={.45} roughness={.32}/></mesh>
        <mesh position-z={.064}><torusGeometry args={[.215,.022,12,64]}/>
          <meshStandardMaterial color="#c5933a" metalness={.45} roughness={.32}/></mesh>
        <mesh position-z={.072}><extrudeGeometry args={[geo.heart,{depth:.025,bevelThickness:.018,bevelSize:.012,bevelSegments:4}]}/>
          <meshStandardMaterial color="#dcae55" metalness={.7} roughness={.22}/></mesh>
      </group>

      <points ref={dust} position={[0,-.18,.2]}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[geo.dust,3]}/></bufferGeometry>
        <pointsMaterial map={geo.tex} color="#f5d08a" size={.12} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending}/>
      </points>
    </Float>
  </group>
}