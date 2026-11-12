import React,{useEffect,useState} from 'react';
import {Play,Pause,RotateCcw} from 'lucide-react';
const P={
 squat:[
 {h:[160,36],s:[160,61],e:[146,92],w:[143,117],hip:[160,112],k:[155,144],a:[155,176]},
 {h:[160,70],s:[160,92],e:[145,121],w:[140,144],hip:[160,143],k:[123,145],a:[115,177]}],
 lunge:[
 {h:[142,36],s:[142,61],e:[128,92],w:[132,121],hip:[143,112],k:[143,145],a:[143,177],k2:[184,145],a2:[186,177]},
 {h:[142,56],s:[142,81],e:[127,111],w:[135,135],hip:[145,126],k:[130,145],a:[113,177],k2:[193,161],a2:[208,177]}],
 pushup:[
 {h:[228,90],s:[203,101],e:[198,130],w:[193,175],hip:[133,100],k:[86,103],a:[40,110]},
 {h:[228,144],s:[203,149],e:[199,162],w:[194,175],hip:[133,146],k:[86,135],a:[40,120]}],
 incline:[
 {h:[225,56],s:[207,69],e:[199,100],w:[195,115],hip:[143,96],k:[92,119],a:[42,143]},
 {h:[225,108],s:[208,116],e:[200,114],w:[195,115],hip:[143,126],k:[93,137],a:[43,145]}],
 pike:[
 {h:[160,124],s:[149,109],e:[150,140],w:[150,176],hip:[107,52],k:[83,109],a:[56,177]},
 {h:[161,157],s:[155,136],e:[167,151],w:[150,176],hip:[107,65],k:[83,117],a:[56,177]}],
 pikepush:[
 {h:[160,124],s:[149,109],e:[150,140],w:[150,176],hip:[107,52],k:[83,109],a:[56,177]},
 {h:[163,164],s:[150,153],e:[174,159],w:[150,176],hip:[109,73],k:[84,119],a:[56,177]}],
 handstand:[
 {h:[160,145],s:[160,118],e:[158,147],w:[158,177],hip:[160,78],k:[160,47],a:[165,17]},
 {h:[160,146],s:[160,119],e:[157,149],w:[158,177],hip:[161,79],k:[163,49],a:[165,17]}],
 bridge:[
 {h:[78,149],s:[102,148],e:[100,173],w:[91,177],hip:[165,145],k:[202,142],a:[234,176]},
 {h:[78,149],s:[102,148],e:[100,173],w:[91,177],hip:[162,103],k:[203,137],a:[234,176]}],
 hollow:[
 {h:[63,158],s:[89,164],e:[118,157],w:[147,150],hip:[168,169],k:[206,156],a:[247,158]},
 {h:[66,148],s:[92,160],e:[110,147],w:[140,130],hip:[166,168],k:[210,142],a:[248,120]}],
 deadbug:[
 {h:[72,153],s:[99,157],e:[110,124],w:[114,94],hip:[153,166],k:[184,124],a:[218,124]},
 {h:[72,153],s:[99,157],e:[117,132],w:[158,144],hip:[153,166],k:[200,151],a:[245,137]}],
 angel:[
 {h:[72,148],s:[105,150],e:[121,128],w:[125,104],hip:[165,152],k:[206,152],a:[248,158]},
 {h:[72,148],s:[105,150],e:[136,155],w:[162,175],hip:[165,152],k:[206,152],a:[248,158]}],
 sideplank:[
 {h:[70,103],s:[95,115],e:[111,147],w:[119,173],hip:[160,113],k:[202,116],a:[253,129]},
 {h:[70,110],s:[95,126],e:[111,149],w:[119,173],hip:[160,133],k:[201,138],a:[253,149]}],
 birddog:[
 {h:[222,115],s:[192,120],e:[197,148],w:[196,175],hip:[136,115],k:[135,149],a:[140,175],w2:[254,96],a2:[83,116]},
 {h:[222,125],s:[192,127],e:[196,151],w:[196,175],hip:[136,128],k:[138,148],a:[140,175],w2:[243,125],a2:[94,148]}],

 pilatesBridgeBand:[
 {h:[78,149],s:[102,148],e:[100,173],w:[91,177],hip:[165,158],k:[202,143],a:[234,176]},
 {h:[78,149],s:[102,148],e:[100,173],w:[91,177],hip:[165,119],k:[202,136],a:[234,176]}],
 pilatesHundred:[
 {h:[60,126],s:[88,139],e:[108,158],w:[130,166],hip:[164,164],k:[198,130],a:[235,99],k2:[194,138],a2:[231,112],w2:[132,174]},
 {h:[60,126],s:[88,139],e:[108,151],w:[130,158],hip:[164,164],k:[198,130],a:[235,99],k2:[194,138],a2:[231,112],w2:[132,165]}],
 pilatesClamshellBand:[
 {h:[58,82],s:[88,99],e:[91,128],w:[108,145],hip:[154,125],k:[190,139],a:[224,158],k2:[194,153],a2:[224,160],w2:[110,151]},
 {h:[58,82],s:[88,99],e:[91,128],w:[108,145],hip:[154,125],k:[178,91],a:[224,158],k2:[194,153],a2:[224,160],w2:[110,151]}]
};
const muscleShapes={
 Petto:{x:150,y:65},Spalle:{x:136,y:62},Tricipiti:{x:130,y:95},Core:{x:150,y:98},Addome:{x:150,y:102},Obliqui:{x:137,y:107},
 Schiena:{x:150,y:85},Trapezio:{x:150,y:57},Glutei:{x:151,y:127},Quadricipiti:{x:142,y:147},Femorali:{x:163,y:148},
 'Flessori dell’anca':{x:140,y:120},'Gluteo medio':{x:140,y:127},Adduttori:{x:151,y:145},'Trasverso dell’addome':{x:151,y:105},'Rotatori esterni dell’anca':{x:165,y:125}
};
function Figure({pose}){
 const line=(a,b,id,width=11)=><line key={id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#e2e9f2" strokeWidth={width} strokeLinecap="round"/>;
 const hip=pose.hip,shoulder=pose.s,hand=pose.w,ankle=pose.a;
 return <g>{line(shoulder,hip,'torso',18)}{line(shoulder,pose.e,'upper-arm')}{line(pose.e,hand,'forearm',9)}{line(hip,pose.k,'thigh',14)}{line(pose.k,ankle,'shin',11)}
 {pose.k2&&line(hip,pose.k2,'otherthigh',11)}{pose.a2&&pose.k2&&line(pose.k2,pose.a2,'othershin',10)}
 {pose.w2&&line(shoulder,pose.w2,'otherarm',9)}{pose.a2&&!pose.k2&&line(hip,pose.a2,'otherleg',10)}
 <circle cx={pose.h[0]} cy={pose.h[1]} r="14" fill="#e2e9f2"/><circle cx={shoulder[0]} cy={shoulder[1]} r="8" fill="#a3e635"/><circle cx={hip[0]} cy={hip[1]} r="7" fill="#a3e635"/></g>;
}
export default function ExerciseVisual({exercise}){
 const [frame,setFrame]=useState(0),[playing,setPlaying]=useState(true);
 const poses=P[exercise.motion]||P.pushup;
 const labels={
  pilatesBridgeBand:['PARTENZA','PONTE'],
  pilatesHundred:['PREPARAZIONE','100 BATTITI'],
  pilatesClamshellBand:['GINOCCHIA CHIUSE','APERTURA']
 };
 const frameLabel=labels[exercise.motion]?.[frame]||(frame?'POSIZIONE 2':'POSIZIONE 1');
 useEffect(()=>{setFrame(0);setPlaying(true)},[exercise.motion]);
 useEffect(()=>{if(!playing)return;const id=setInterval(()=>setFrame(f=>1-f),1200);return()=>clearInterval(id)},[playing,exercise.motion]);
 return <div className="visual-block"><div className="mannequin-stage"><svg viewBox="0 0 320 200" role="img" aria-label={'Illustrazione schematica: '+frameLabel.toLowerCase()+' di '+exercise.name}>
 <rect x="0" y="0" width="320" height="200" fill="#112033" rx="14"/>
 <path d="M18 179 H302" stroke="#45576c" strokeWidth="2" strokeDasharray="6 6"/>
 {exercise.motion==='handstand'&&<path d="M205 6 V180" stroke="#60758b" strokeWidth="6"/>}
 {exercise.motion==='incline'&&<path d="M175 119 H268" stroke="#64788b" strokeWidth="7"/>}
 {exercise.motion==='pilatesBridgeBand'&&<path d={frame===0?'M181 150 Q194 143 208 146':'M181 130 Q194 124 208 132'} fill="none" stroke="#a3e635" strokeWidth="6" strokeLinecap="round"/>}
 {exercise.motion==='pilatesClamshellBand'&&<path d={frame===0?'M184 139 Q198 135 211 145':'M177 108 Q196 115 211 145'} fill="none" stroke="#a3e635" strokeWidth="6" strokeLinecap="round"/>}
 <Figure pose={poses[frame]}/>
 <text x="16" y="21" fontSize="11" fill="#b2c8dc">{frameLabel}</text>
 {(exercise.motion==='pilatesBridgeBand'||exercise.motion==='pilatesClamshellBand')&&<text x="238" y="21" fontSize="9" fill="#a3e635">MINIBAND</text>}
 </svg></div>
 <div className="visual-controls"><button onClick={()=>setPlaying(v=>!v)}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?'Pausa':'Riproduci'}</button><button onClick={()=>{setFrame(0);setPlaying(false)}}><RotateCcw size={15}/> Inizio</button></div>
 <p className="visual-caveat">{exercise.motion.startsWith('pilates')?'Illustrazione Pilates in due fasi. La linea verde indica il miniband negli esercizi con elastico; esegui il movimento lentamente e senza compensi.':'Animazione schematica a due pose: usala come orientamento, non come riferimento biomeccanico preciso.'}</p>
 </div>;
}
export function MusclesDiagram({exercise}){
 const primary=new Set(exercise.primary),secondary=new Set(exercise.secondary);
 return <div className="muscle-visual"><svg viewBox="0 0 300 205" role="img" aria-label="Mappa semplificata dei gruppi muscolari coinvolti">
 <g fill="#4a5c70" stroke="#687c93" strokeWidth="2"><circle cx="150" cy="25" r="16"/><rect x="128" y="45" width="44" height="70" rx="15"/><path d="M132 112 L147 112 L145 177 L129 177 Z"/><path d="M153 112 L168 112 L171 177 L155 177 Z"/><path d="M128 50 L117 52 L108 113 L123 116 L139 65 Z"/><path d="M172 50 L183 52 L192 113 L177 116 L161 65 Z"/></g>
 {Object.entries(muscleShapes).map(([name,p])=>{const active=primary.has(name)?'#a3e635':secondary.has(name)?'#fbbf24':null;return active?<circle key={name} cx={p.x} cy={p.y} r={name==='Quadricipiti'||name==='Femorali'?10:8} fill={active} fillOpacity=".88"/>:null})}
 <text x="150" y="196" textAnchor="middle" fill="#98acc1" fontSize="11">Schema muscolare indicativo</text>
 </svg><div className="muscle-legend"><span><i className="primary-dot"/> Principali</span><span><i className="secondary-dot"/> Secondari</span></div></div>;
}
