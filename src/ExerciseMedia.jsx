import React, {useEffect, useRef, useState} from 'react';
import {Play, Pause, RotateCcw} from 'lucide-react';
import ExerciseVisual from './ExerciseVisual.jsx';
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
  if (!exerciseMedia[exercise.name]) return <ExerciseVisual exercise={exercise}/>;
  return <AvailableMedia key={`${exercise.name}-${profile}`} exercise={exercise} profile={profile}/>;
}
