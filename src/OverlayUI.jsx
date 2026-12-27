import {useRef,useState,useEffect} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {useGSAP} from '@gsap/react'
import {world} from './world'
import * as C from './content'
gsap.registerPlugin(ScrollTrigger,useGSAP)

const Line=({children})=><p className="mask"><span>{children}</span></p>
const close=()=>gsap.to(world.focus,{k:0,duration:.8,overwrite:true})

// generated ambient pad, so no audio file is needed
function Music(){
  const [on,set]=useState(false),a=useRef()
  const toggle=()=>{
    if(!a.current){const c=new AudioContext(),g=c.createGain();g.gain.value=0;g.connect(c.destination)
      ;[130.81,196,261.63,329.63,493.88].forEach((f,i)=>{const o=c.createOscillator(),v=c.createGain(),l=c.createOscillator(),d=c.createGain()
        o.frequency.value=f;v.gain.value=.18;l.frequency.value=.05+i*.03;d.gain.value=.12
        l.connect(d).connect(v.gain);o.connect(v).connect(g);o.start();l.start()})
      a.current={c,g}}
    const {c,g}=a.current;c.resume();g.gain.setTargetAtTime(on?0:.2,c.currentTime,.8);set(!on)
  }
  useEffect(()=>()=>{a.current?.c.close()},[])
  return <button className="music" onClick={toggle} aria-pressed={on}>{on?'Music on':'Music off'}</button>
}
export default function OverlayUI({phase,setPhase,picked,onPick}){
  const root=useRef(),yesBtn=useRef(),noBtn=useRef(),dodges=useRef(0),mag=useRef()
  const {contextSafe}=useGSAP(()=>{
    gsap.to({},{scrollTrigger:{trigger:'.story',start:'top top',end:'bottom top',scrub:1.2}})
    const proxy={t:0}
    gsap.to(proxy,{t:1,ease:'none',onUpdate:()=>{world.t=proxy.t},scrollTrigger:{trigger:'.story',start:'top top',end:'bottom top',scrub:1.2,
      onUpdate:()=>{if(world.focus.k>.99){close();onPick(null)}}}})
    gsap.utils.toArray('.story .mask span, .letter .mask span').forEach(el=>
      gsap.fromTo(el,{yPercent:105},{yPercent:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:el.parentNode,start:'top 85%',toggleActions:'play none none reverse'}}))
  },{scope:root})
  useEffect(()=>{
    document.body.style.overflow=phase==='story'?'':'hidden'
    if(phase==='story')ScrollTrigger.refresh()
  },[phase])
  useEffect(()=>{
    history.scrollRestoration='manual';scrollTo(0,0)
    const entered=()=>{world.mode='story';setPhase('story');gsap.to('.flash',{opacity:0,duration:1.4})}
    addEventListener('entered',entered);return()=>removeEventListener('entered',entered)
  },[setPhase])
  const open=contextSafe(()=>{
    window.DeviceOrientationEvent?.requestPermission?.().catch(()=>{})
    gsap.to('.open',{autoAlpha:0});dispatchEvent(new Event('open-heart'))
  })
  const more=()=>{
    ScrollTrigger.getAll().forEach(s=>s.kill());close();onPick(null)
    world.p.set(0,0,-62);world.l.set(0,0,-68);world.mode='rig';setPhase('ring')
  }
  const dodge=contextSafe(e=>{
    e.preventDefault()
    const b=noBtn.current,r=b.getBoundingClientRect(),n=++dodges.current
    const hx=r.left-gsap.getProperty(b,'x'),hy=r.top-gsap.getProperty(b,'y')
    const nx=16+Math.random()*(innerWidth-r.width-32),ny=innerHeight*(.6+Math.random()*.3)
    gsap.quickTo(b,'x',{duration:.4})(nx-hx);gsap.quickTo(b,'y',{duration:.4})(ny-hy)
    gsap.to(b,{scale:Math.max(.6,1-n*.08)});gsap.to('.grow',{scale:Math.min(1.45,1+n*.09),ease:'back.out(2)'})
  })
  const magnet=contextSafe(e=>{
    const b=yesBtn.current
    mag.current||=[gsap.quickTo(b,'x',{duration:.5}),gsap.quickTo(b,'y',{duration:.5})]
    const r=b.parentNode.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
    const near=Math.hypot(dx,dy)<170
    mag.current[0](near?dx*.25:0);mag.current[1](near?dy*.25:0)
  })
  const accept=contextSafe(()=>{
    gsap.timeline().to('.choices',{autoAlpha:0,duration:.5}).to('.question',{autoAlpha:0,y:-20},0)
      .add(()=>setPhase('yes')).fromTo('.after',{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:1.6},'+=1')
  })
  return <div ref={root} className="ui">
    <Music/><div className="flash"/>
    {phase==='sealed'&&<button className="gold open" onClick={open}>Open My Heart</button>}
    <div style={{visibility:phase==='story'?'visible':'hidden'}}>
      <section className="story">{C.story.map(t=><div className="beat" key={t}><Line>{t}</Line></div>)}</section>
      <section className="letter"><article>{C.letter.map(t=><Line key={t}>{t}</Line>)}<button className="gold" onClick={more}>One more thing...</button></article></section>
    </div>
    {picked!=null&&<div className="caption"><span>{C.captions[picked]}</span><button onClick={()=>{close();onPick(null)}}>Close</button></div>}
    {(phase==='ring'||phase==='yes')&&<div className="stage" onPointerMove={magnet}>
      <h1 className="question">{C.question.split(' ').map((w,i)=><span className="word" key={i}><span>{w}</span></span>)}</h1>
      <div className="after"><h1>{C.yes}</h1><p>{C.note}</p></div>
      <div className="choices">
        <div className="grow"><button ref={yesBtn} className="gold" onClick={accept}>YES, Forever!</button></div>
        <button ref={noBtn} className="ghost" onPointerEnter={dodge} onPointerDown={dodge} onClick={dodge}>Let me think...</button>
      </div>
    </div>}
  </div>
}
