const entry=(name,category,motion,primary,secondary,steps,mistakes,easier,harder)=>({name,category,motion,primary,secondary,steps,mistakes,easier,harder});
export const exercises=[
entry('Handstand al muro','Equilibrio','handstand',['Spalle','Tricipiti'],['Core','Schiena'],['Posiziona le mani a larghezza spalle a terra vicino a una parete.','Porta i piedi al muro in modo controllato e spingi il pavimento lontano.','Mantieni addome e glutei attivi, respira e scendi con controllo.'],['Inarcare troppo la zona lombare','Scaricare peso sul collo'],['Pike hold'],['Handstand al muro più lontano dalla parete']),
entry('Pike hold','Tenuta','pike',['Spalle'],['Tricipiti','Core'],['Dalla quadrupedia solleva le anche formando una V rovesciata.','Spingi attivamente sulle mani mantenendo le braccia distese.','Tieni la testa tra le braccia senza forzare il collo.'],['Polsi non preparati','Spalle rilassate'],['Pike hold con ginocchia piegate'],['Pike hold con piedi rialzati']),
entry('Pseudo-planche push-up','Spinta','pushup',['Petto','Spalle','Tricipiti'],['Core'],['Dalla posizione di plank porta le spalle leggermente avanti rispetto ai polsi.','Piega i gomiti mantenendo il corpo in blocco.','Spingi tornando alla posizione di partenza senza perdere l’allineamento.'],['Perdere tensione addominale','Spostare troppo avanti il peso prima di essere pronti'],['Push-up classici'],['Pseudo-planche con maggiore inclinazione in avanti']),
entry('Pike push-up','Spinta','pikepush',['Spalle','Tricipiti'],['Core','Petto'],['Forma una V rovesciata con mani salde a terra.','Piega i gomiti e porta la testa in avanti verso il pavimento tra le mani.','Spingi tornando alla posizione di partenza, mantenendo le anche alte.'],['Aprire troppo i gomiti','Collassare con il collo','Scendere senza controllo'],['Pike hold e pike push-up con escursione ridotta'],['Pike push-up con piedi rialzati']),
entry('Push-up classici','Spinta','pushup',['Petto','Tricipiti'],['Spalle','Core'],['Mani circa alla larghezza delle spalle e corpo in linea.','Piega i gomiti scendendo in modo controllato.','Spingi fino a distendere le braccia senza perdere il plank.'],['Bacino che cede','Gomiti molto aperti'],['Push-up inclinati'],['Push-up con pausa in basso']),
entry('Push-up inclinati','Spinta','incline',['Petto','Tricipiti'],['Spalle','Core'],['Appoggia le mani su una superficie stabile e non scivolosa.','Mantieni il corpo in linea e avvicina il petto al supporto.','Spingi tornando in alto senza spostare il bacino.'],['Supporto instabile','Schiena inarcata'],['Push-up al muro'],['Push-up classici']),
entry('Affondi indietro','Gambe','lunge',['Quadricipiti','Glutei'],['Femorali','Core'],['Parti in piedi e fai un passo indietro.','Piega entrambe le ginocchia mantenendo il busto stabile.','Spingi sulla gamba davanti e torna in piedi; alterna il lato.'],['Ginocchio che collassa verso l’interno','Passo troppo corto'],['Affondi assistiti'],['Affondi indietro con pausa']),
entry('Affondi statici','Gambe','lunge',['Quadricipiti','Glutei'],['Femorali','Core'],['Mettiti in posizione sfalsata con i piedi ben distanziati.','Scendi piegando entrambe le gambe verticalmente.','Risali senza cambiare la posizione dei piedi; poi cambia lato.'],['Perdere equilibrio','Piede davanti troppo vicino'],['Affondi con appoggio'],['Affondi statici con pausa']),
entry('Squat a tempo','Gambe','squat',['Quadricipiti','Glutei'],['Core','Femorali'],['Piedi alla larghezza comoda e punte leggermente aperte.','Piega anche e ginocchia scendendo lentamente.','Risalì controllando ginocchia e appoggio dei piedi.'],['Talloni sollevati','Ginocchia che collassano'],['Squat a sedia'],['Squat con pausa profonda']),
entry('Glute bridge','Glutei','bridge',['Glutei'],['Femorali','Core'],['Sdraiati sulla schiena con piedi appoggiati e ginocchia piegate.','Spingi con i talloni e solleva il bacino.','Contrai i glutei in alto e scendi lentamente.'],['Inarcare la schiena','Spingere solo con la punta dei piedi'],['Glute bridge con escursione ridotta'],['Glute bridge con pausa']),
entry('Glute bridge con pausa','Glutei','bridge',['Glutei'],['Femorali','Core'],['Sdraiati con le ginocchia piegate e i piedi a terra.','Solleva il bacino contraendo i glutei.','Mantieni una pausa in alto senza inarcare la zona lombare.'],['Compensare con la schiena','Perdere la contrazione'],['Glute bridge'],['Glute bridge a una gamba']),
entry('Glute bridge a una gamba','Glutei','bridge',['Glutei','Femorali'],['Core'],['Sdraiati e mantieni un piede a terra con il ginocchio piegato.','Solleva l’altra gamba e spingi il bacino verso l’alto con il gluteo della gamba di appoggio.','Scendi lentamente, mantenendo il bacino parallelo.'],['Ruotare il bacino','Inarcare troppo la schiena'],['Glute bridge con pausa'],['Glute bridge a una gamba con pausa']),
entry('Hollow body hold','Core','hollow',['Addome'],['Flessori dell’anca'],['Sdraiati supino e porta la zona lombare a contatto con il pavimento.','Solleva leggermente spalle e gambe mantenendo l’addome attivo.','Respira senza perdere il contatto lombare.'],['Schiena che si inarca','Trattenere il respiro'],['Hollow tuck con ginocchia piegate'],['Hollow con braccia estese']),
entry('Dead bug','Core','deadbug',['Addome'],['Flessori dell’anca'],['Sdraiati supino con braccia in alto e ginocchia piegate a 90 gradi.','Allunga lentamente braccio e gamba opposti.','Torna al centro e alterna mantenendo la zona lombare stabile.'],['Inarcare la schiena','Movimenti troppo rapidi'],['Dead bug solo gambe'],['Dead bug con estensione più lunga']),
entry('Reverse snow angels','Schiena','angel',['Schiena','Spalle'],['Trapezio'],['Sdraiati a pancia in giù con il viso verso il basso.','Solleva appena le braccia e falle scorrere ad arco dai fianchi verso la testa.','Torna lentamente senza stringere il collo.'],['Iperestendere la schiena','Alzare le spalle verso le orecchie'],['Movimento più corto'],['Reverse snow angels con pausa']),
entry('Side plank','Core','sideplank',['Obliqui'],['Spalle','Glutei'],['Appoggia avambraccio e fianco del piede al pavimento.','Solleva le anche formando una linea dritta.','Mantieni la posizione respirando e ripeti dall’altro lato.'],['Bacino che cade','Spalla che collassa'],['Side plank con ginocchia a terra'],['Side plank con sollevamento della gamba']),
entry('Bird dog','Core','birddog',['Schiena','Glutei'],['Addome','Spalle'],['Mettiti in quadrupedia con mani sotto le spalle.','Allunga braccio e gamba opposti mantenendo il busto fermo.','Ritorna lentamente e cambia lato.'],['Ruotare il bacino','Inarcare la zona lombare'],['Bird dog solo braccia o gambe'],['Bird dog con pausa lunga']),

entry('Bridge con elastico','Pilates · Glutei','pilatesBridgeBand',['Glutei','Gluteo medio'],['Femorali','Adduttori','Core'],[
 "Sdraiati sulla schiena con ginocchia piegate, piedi paralleli alla larghezza del bacino e miniband appena sopra le ginocchia.",
 "Espira, attiva delicatamente l'addome e spingi attraverso i talloni per sollevare il bacino fino ad allineare spalle, anche e ginocchia.",
 "Mantieni le ginocchia in linea con i piedi, spingendo leggermente contro l'elastico; inspira e scendi lentamente senza inarcare la zona lombare."
],[
 "Spingere il bacino troppo in alto e compensare con la zona lombare",
 "Lasciare collassare le ginocchia verso l'interno",
 "Caricare il movimento sulle punte dei piedi invece che sui talloni"
],['Glute bridge senza elastico','Bridge con escursione ridotta'],['Bridge con elastico e pausa di 3 secondi','Bridge march alternato']),
entry('The Hundred','Pilates · Core','pilatesHundred',['Addome','Trasverso dell’addome'],['Flessori dell’anca','Spalle'],[
 "Sdraiati sulla schiena, porta le ginocchia in posizione tabletop (circa 90 gradi) e distendi le braccia lungo i fianchi.",
 "Espira e solleva testa e parte alta delle spalle quanto basta per guardare verso le ginocchia; se senti tensione al collo, tieni la testa appoggiata.",
 "Esegui piccoli battiti delle braccia verso l'alto e il basso. Inspira per 5 battiti ed espira per 5, mantenendo stabile il tronco e la zona lombare."
],[
 "Tirare il collo o spingere il mento verso il petto",
 "Inarcare la zona lombare mentre le gambe sono sollevate",
 "Muovere le braccia con ampiezza eccessiva o trattenere il respiro"
],['The Hundred con testa appoggiata e piedi a terra','The Hundred con una gamba in tabletop'],['The Hundred con gambe distese a 45 gradi, solo se la schiena resta stabile']),
entry('Clamshell con elastico','Pilates · Anche','pilatesClamshellBand',['Gluteo medio','Glutei'],['Rotatori esterni dell’anca','Core'],[
 "Sdraiati su un fianco con testa appoggiata, anche una sopra l'altra e ginocchia piegate. Posiziona un miniband appena sopra le ginocchia.",
 "Tieni i talloni uniti e il bacino fermo; espirando, apri lentamente il ginocchio superiore senza ruotare il busto all'indietro.",
 "Inspira e richiudi con controllo, mantenendo la tensione dell'elastico. Completa le ripetizioni e cambia fianco."
],[
 "Ruotare il bacino all'indietro per aumentare artificialmente l'ampiezza",
 "Separare i piedi durante l'apertura",
 "Usare un elastico troppo resistente e perdere il controllo"
],['Clamshell senza elastico','Clamshell con apertura ridotta'],['Clamshell con pausa di 3 secondi in apertura','Clamshell con elastico più resistente'])

];
const aliases={'pike pushup':'Pike push-up','pseudo planche push up':'Pseudo-planche push-up','hollow hold':'Hollow body hold','lunges':'Affondi indietro','push up':'Push-up classici','pike push ups':'Pike push-up'};
export const findExercise=name=>{const normalized=String(name||'').trim().toLocaleLowerCase('it').replace(/[–—_]/g,'-').replace(/\s+/g,' ');return exercises.find(e=>e.name.toLocaleLowerCase('it')===normalized)||exercises.find(e=>e.name.toLocaleLowerCase('it')===String(aliases[normalized]||'').toLocaleLowerCase('it'))||null};
