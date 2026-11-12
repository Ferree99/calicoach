import React, {useEffect, useRef, useState} from 'react';
import {Play, Pause, RotateCcw} from 'lucide-react';
import ExerciseVisual from './ExerciseVisual.jsx';
import {illustrationFor} from './approvedIllustrations.js';
import {repdbExercise} from './repdbExercises.js';
import {exerciseMedia, getExerciseMedia} from './exerciseMedia.js';

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}


function RepDBIllustration({exercise}){
 const item=repdbExercise(exercise.name);
 const reduced=useReducedMotion();
 const [step,setStep]=useState(0);
 const [playing,setPlaying]=useState(!reduced&&item.images.length>1);
 useEffect(()=>setPlaying(!reduced&&item.images.length>1),[reduced,item.images.length]);
 useEffect(()=>{if(!playing||item.images.length<2)return;const id=setInterval(()=>setStep(n=>(n+1)%item.images.length),1900);return()=>clearInterval(id)},[playing,item.images.length]);
 return <div className="visual-block repdb-block">
    <div className="repdb-stage">
      <img key={item.images[step]} src={item.images[step]} alt={exercise.name+': '+(item.images.length===1?'posizione illustrata':step===0?'posizione iniziale':'posizione finale')} draggable="false" loading="eager"/>
    </div>
    {item.images.length>1&&<><div className="approved-pagination" aria-hidden="true"><i className={step===0?'active':''}/><i className={step===1?'active':''}/></div><div className="visual-controls"><button type="button" onClick={()=>setPlaying(p=>!p)}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?'Pausa':'Riproduci'}</button><button type="button" onClick={()=>{setStep(0);setPlaying(false)}}><RotateCcw size={15}/> Dall’inizio</button></div></>}
    <p className="visual-caveat">{item.note|| (item.hold?'Posizione di tenuta: mantienila con controllo e senza trattenere il respiro.':'Due pose indicative: segui i passaggi descritti sotto per eseguire il movimento.')}</p>
    <p className="repdb-attribution">Illustrazioni: <a href="https://repdb.co/" target="_blank" rel="noopener noreferrer">RepDB</a></p>
  </div>
}

function ApprovedHandstand({profile}){
 const reduced=useReducedMotion();
 const [step,setStep]=useState(0);
 const [playing,setPlaying]=useState(!reduced);
 useEffect(()=>setPlaying(!reduced),[reduced]);
 useEffect(()=>{if(!playing)return;const id=setInterval(()=>setStep(n=>(n+1)%2),1900);return()=>clearInterval(id)},[playing]);
 const images=['/exercises/handstand-wall/approved-phase-1.webp','/exercises/handstand-wall/approved-phase-2.webp'];
 return <div className="visual-block approved-handstand">
   <div className="approved-stage" aria-label="Dimostrazione in due fasi della verticale al muro">
     {images.map((src,i)=><img key={src} src={src} alt={i===0?'Fase 1: entrata controllata verso la verticale al muro':'Fase 2: verticale al muro con braccia estese e piedi appoggiati'} className={step===i?'visible':''} aria-hidden={step!==i} draggable="false"/>)}
     <span className="approved-label">{step===0?'FASE 1 · ENTRATA':'FASE 2 · TENUTA'}</span>
   </div>
   <div className="approved-pagination" aria-hidden="true"><i className={step===0?'active':''}/><i className={step===1?'active':''}/></div>
   <div className="visual-controls"><button type="button" onClick={()=>setPlaying(p=>!p)}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?'Pausa':'Riproduci'}</button><button type="button" onClick={()=>{setStep(0);setPlaying(false)}}><RotateCcw size={15}/> Dall’inizio</button></div>
   <p className="visual-caveat">Due fasi illustrate, non un video continuo. Mantieni spalle attive e addome contratto; prepara la verticale in sicurezza.</p>
   {profile==='Patti'&&<p className="visual-caveat">La versione con manichino femminile non è ancora disponibile; questa illustrazione mostra il modello maschile.</p>}
 </div>;
}


function ApprovedSprite({exercise,profile}){
 const item=illustrationFor(exercise.name);
 const reduced=useReducedMotion();
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(!reduced);
 useEffect(()=>setPlaying(!reduced),[reduced]);
 useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setStep(n=>1-n),1900);return()=>clearInterval(timer)},[playing]);
 return <div className="visual-block approved-sprite">
   <div className="sprite-stage" style={{aspectRatio:item.ratio,backgroundImage:`url("${item.motion}")`,backgroundPosition:step===0?'center top':'center bottom'}} role="img" aria-label={exercise.name+': '+(step===0?'prima':'seconda')+' posizione'}/>
   <div className="approved-pagination" aria-hidden="true"><i className={step===0?'active':''}/><i className={step===1?'active':''}/></div>
   <div className="visual-controls"><button type="button" onClick={()=>setPlaying(p=>!p)}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?'Pausa':'Riproduci'}</button><button type="button" onClick={()=>{setStep(0);setPlaying(false)}}><RotateCcw size={15}/> Dall’inizio</button></div>
   <p className="visual-caveat">{item.note|| (item.staticHold?'Due viste indicative della stessa tenuta isometrica.':'Due posizioni illustrative alternate automaticamente; non sono una ripresa del movimento continuo.')}{profile==='Patti'&&item.slug?' Il modello femminile dedicato non è ancora disponibile.':''}</p>
 </div>;
}

function AnatomyVideo({exercise, media, variant, onError}) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const video = ref.current;
    video.muted = true;
    video.defaultMuted = true;
    if (reduced) video.pause();
    else video.play().catch(() => setPlaying(false));
  }, [reduced]);
  const toggle = () => {
    const video = ref.current;
    if (video.paused) video.play().catch(() => setPlaying(false));
    else video.pause();
  };
  const restart = () => {
    ref.current.currentTime = 0;
    ref.current.play().catch(() => setPlaying(false));
  };
  return <>
    <div className="anatomy-stage">
      <video ref={ref} src={media.src} poster={media.poster} autoPlay={!reduced} muted loop playsInline preload="metadata"
        aria-label={`${exercise.name}: modello anatomico ${variant === 'male' ? 'maschile' : 'femminile'}, ${media.label.toLowerCase()}`}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={onError}/>
      <span className="anatomy-badge">{media.label} · {media.duration} s</span>
    </div>
    <div className="visual-controls">
      <button type="button" onClick={toggle}>{playing ? <Pause size={15}/> : <Play size={15}/>} {playing ? 'Pausa' : 'Riproduci'}</button>
      <button type="button" onClick={restart}><RotateCcw size={15}/> Ricomincia</button>
    </div>
    <p className="visual-caveat">Tenuta statica al muro. Il video mostra la posizione mantenuta, senza entrata o uscita.</p>
    <details className="anatomy-credits"><summary>Crediti del modello</summary>
      <p>Écorché, da BodyParts3D e Z-Anatomy. Adattamento e render CaliCoach, licenza CC BY-SA 4.0. <a href={media.credits} target="_blank" rel="noreferrer">Attribuzioni e licenza</a></p>
    </details>
  </>;
}

function AvailableMedia({exercise, profile}) {
  const [variant, setVariant] = useState(profile === 'Patti' ? 'female' : 'male');
  const [failedSrc, setFailedSrc] = useState(null);
  const media = getExerciseMedia(exercise.name, variant);
  const available = media && failedSrc !== media.src;
  return <div className="visual-block anatomy-block">
    <div className="anatomy-toolbar"><span>Visualizzazione</span><div className="anatomy-variants" role="group" aria-label="Modello anatomico">
      {['male', 'female'].map(value => <button type="button" key={value} aria-pressed={variant === value} onClick={() => setVariant(value)}>{value === 'male' ? 'Uomo' : 'Donna'}</button>)}
    </div></div>
    {available ? <AnatomyVideo key={media.src} exercise={exercise} media={media} variant={variant} onError={() => setFailedSrc(media.src)}/> : <>
      <p className="anatomy-unavailable" role="status">{media ? 'Il video non è disponibile al momento. Puoi consultare lo schema qui sotto.' : `Il video del modello ${variant === 'female' ? 'donna' : 'uomo'} non è ancora disponibile. Puoi consultare lo schema o selezionare ${variant === 'female' ? 'Uomo' : 'Donna'}.`}</p>
      <ExerciseVisual exercise={exercise}/>
    </>}
  </div>;
}

export default function ExerciseMedia({exercise, profile}) {
  if(repdbExercise(exercise.name))return <RepDBIllustration key={exercise.name} exercise={exercise}/>;
  if(exercise.name==='Handstand al muro')return <ApprovedHandstand profile={profile}/>;
  if(illustrationFor(exercise.name))return <ApprovedSprite key={exercise.name} exercise={exercise} profile={profile}/>;
  if (!exerciseMedia[exercise.name]) return <ExerciseVisual exercise={exercise}/>;
  return <AvailableMedia key={`${exercise.name}-${profile}`} exercise={exercise} profile={profile}/>;
}
