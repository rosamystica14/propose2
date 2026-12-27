import {StrictMode,Suspense,useState} from 'react'
import {createRoot} from 'react-dom/client'
import Experience from './Experience'
import OverlayUI from './OverlayUI'
import './styles.css'
function App(){
  const [phase,setPhase]=useState('sealed'),[picked,onPick]=useState(null)
  return <><Suspense fallback={<p className="loading">Gathering our memories...</p>}><Experience phase={phase} onPick={onPick}/>
    <OverlayUI phase={phase} setPhase={setPhase} picked={picked} onPick={onPick}/></Suspense></>
}
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>)
