import React,{useEffect,useRef,useState} from 'react';
import{Clock3,Pause,Play,RotateCcw}from'lucide-react';
export default function RestTimer(){
 const [duration,setDuration]=useState(90),[left,setLeft]=useState(90),[endAt,setEndAt]=useState(null),[finished,setFinished]=useState(false);
 const alerted=useRef(false);
 useEffect(()=>{if(endAt===null)return;const tick=()=>{const n=Math.max(0,Math.ceil((endAt-Date.now())/1000));setLeft(n);if(n===0){setEndAt(null);setFinished(true);if(!alerted.current){alerted.current=true;try{navigator.vibrate?.(150)}catch{}}}};tick();const id=setInterval(tick,250);return()=>clearInterval(id)},[endAt]);
 const start=()=>{alerted.current=false;setFinished(false);setEndAt(Date.now()+(left||duration)*1000)};
 const pause=()=>{setLeft(Math.max(0,Math.ceil((endAt-Date.now())/1000)));setEndAt(null)};
 const reset=()=>{setEndAt(null);setLeft(duration);setFinished(false)};
 const select=n=>{setEndAt(null);setDuration(n);setLeft(n);setFinished(false)};
 const time=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
 return <section className="panel timer-panel"><div className="timer-heading"><h3><Clock3 size={18}/> Timer recupero</h3><span>{finished?'Finito':endAt!==null?'In corso':'Pronto'}</span></div><div className="timer-options">{[60,90,120].map(n=><button type="button" key={n} className={duration===n?'selected':''} onClick={()=>select(n)}>{n}s</button>)}</div><div className="timer-clock" role="timer">{time}</div><div className="timer-actions"><button className="primary" onClick={endAt===null?start:pause}>{endAt===null?<Play size={18}/>:<Pause size={18}/>} {endAt===null?'Avvia':'Pausa'}</button><button onClick={reset}><RotateCcw size={18}/> Reset</button></div><p>Il timer rimane attivo mentre cambi sezione, ma iOS può sospenderlo se chiudi l'app.</p></section>
}