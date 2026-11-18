# CaliCoach — PWA privata per Andrea e Patti · v0.9

Web app per allenamenti di calisthenics: due profili, compilazione delle serie, storico, proposte da approvare e chat AI opzionale con Gemini.

## Già funzionante
- Profili **Andrea** e **Patti**, con programmi e diari distinti.
- Tre programmi A/B/C per ciascun profilo, con scheda A migrata dalla vecchia versione senza perdere gli aggiornamenti approvati.
- Timer recupero 60/90/120 secondi con pausa, reset e conteggio in tempo reale.
- Serie, ripetizioni e fatica percepita, storico locale e download backup JSON.
- Suggerimenti automatici di base a regole e flusso **Approva / Rifiuta**.
- Interfaccia **Coach AI** con chat e analisi post-allenamento; funziona quando si configurano su Vercel le variabili qui sotto. Ogni proposta resta in sospeso fino all'approvazione.

## Configurazione AI multi-provider (gratuita, con quote)

Il Coach usa un routing automatico. Ordine di tentativo:
1. Groq `openai/gpt-oss-120b` (modello principale, reasoning)
2. Groq `openai/gpt-oss-20b` (fallback sullo stesso account)
3. Gemini Flash-Lite configurato (`GEMINI_MODEL`, default `gemini-3.5-flash-lite`)
4. Gemini Flash-Lite di riserva (`gemini-3.1-flash-lite`)
5. OpenRouter Free Router (`openrouter/free`, opzionale)

Ogni provider viene saltato se la chiave manca, se quota esaurita o se restituisce un errore. Le risposte sono validate e le sostituzioni devono usare nomi esatti del catalogo. Groq GPT-OSS supporta output JSON strutturato; il Coach usa reasoning medio in chat e alto nell'analisi. Le richieste AI non sono illimitate: i provider gratuiti applicano quote e rate limit variabili.

### Chiavi server-side su Vercel
- `GROQ_API_KEY`: crea una chiave gratuita su https://console.groq.com/keys (necessaria per attivare GPT-OSS come principale).
- `GEMINI_API_KEY`: chiave Gemini esistente, mantenuta come backup.
- `GEMINI_MODEL` (opzionale): modello Gemini principale, default `gemini-3.5-flash-lite`.
- `GEMINI_FALLBACK_MODEL` (opzionale): modello Gemini di riserva, default `gemini-3.1-flash-lite`.
- `OPENROUTER_API_KEY` (opzionale): chiave su https://openrouter.ai/settings/keys per il fallback dinamico gratuito.
- `OPENROUTER_MODEL` (opzionale): default `openrouter/free`.

Inserisci le chiavi in Vercel → CaliCoach → Settings → Environment Variables, in Production, poi esegui un nuovo deployment. Non inserirle nel repository, in chat o in variabili `VITE_*`. Mantieni `SYNC_CODE_Andrea` e `SYNC_CODE_Patti` come passphrase separate per i due profili.

## Dati e limiti attuali
- Tutto lo storico è in `localStorage` **per browser**, non sincronizzato tra due iPhone. Utilizzare il bottone **Esporta backup JSON**. La reinstallazione o cancellazione dei dati del browser può cancellare il diario.
- Non sono ancora disponibili sincronizzazione Supabase, import backup, account, servizio offline, notifiche o chat vocale.
- Le risposte AI sono proposte da valutare; l'AI non conosce direttamente qualità dei movimenti e non sostituisce un professionista della salute.
- Un cambio di scheda approvato modifica il programma di quel profilo solo nel dispositivo corrente.

## Sviluppo
```bash
npm install
npm run dev
npm run build
```
Vercel riconosce Vite e pubblica il frontend da `dist`; i file `api/*.js` sono funzioni serverless Vercel.

## Roadmap
- Supabase: due account e sincronizzazione di dati con RLS quando il servizio sarà disponibile.
- Import da backup, cronometro recuperi, calendario, conferma individuale delle modifiche.
- Rate limiting distribuito e controlli per un eventuale rilascio pubblico.

## Note versione 0.2
Gli allenamenti già salvati prima della 0.2 sono attribuiti alla scheda A. Le schede B e C sono programmi iniziali da personalizzare, non sostituiscono la supervisione di un coach. Il timer è manuale e non manda notifiche push; su iPhone, quando l'app viene sospesa, la visualizzazione recupera il tempo corretto quando torni sulla pagina. Le bozze delle serie vengono conservate per scheda nella sessione corrente del browser.

## v0.3 — modalità allenamento attivo
- Seleziona A/B/C e premi **Inizia allenamento**. Il timer generale registra l'intera durata.
- Ogni serie ha input del risultato e un pulsante di conferma. Alla conferma parte automaticamente il recupero (60/90/120 secondi selezionabili).
- La sessione attiva viene conservata in localStorage per profilo, anche se si ricarica la pagina. Cambiare scheda durante una sessione è bloccato.
- **Termina e analizza** salva durata, risultati, RPE e note nello storico; avvia poi il normale flusso di analisi Gemini e approvazione delle modifiche.
- Il timer ricalcola il tempo dalla data di inizio; non offre ancora notifiche affidabili quando Safari è sospeso o lo schermo è bloccato.
- Non leggere né scrivere dati Apple Salute dall'app PWA: HealthKit richiede un'app iOS con relativa capability e autorizzazioni. Per i battiti live da Apple Watch serve integrare anche un'app watchOS o altro canale nativo supportato. Nessuna sincronizzazione Salute/Watch è attiva in questa versione.

## v0.4 — Anteprima schede, modifica manuale, reset e riscaldamento
- Ogni scheda A/B/C mostra l'elenco completo degli esercizi prima dell'avvio. **Modifica** permette di rinominare esercizi, cambiare il target testuale, riordinare, eliminare e aggiungere esercizi (fino a 30); **Salva scheda** mantiene la modifica nel browser e vale soltanto per il profilo selezionato.
- Non si possono modificare le schede mentre è attivo un allenamento per quel profilo. La sessione usa comunque una copia degli esercizi presenti al suo avvio.
- Durante la sessione, **Annulla e azzera workout** richiede conferma e cancella soltanto la sessione in corso, senza scrivere nulla nello storico.
- La nuova sezione **Riscald.** è sempre raggiungibile dalla barra inferiore (anche durante una sessione). Include una checklist di attivazione, mobilità e preparazione specifica, con azzeramento.
- Storico e schede preesistenti restano nella chiave locale `calicoach-local-v1`. Per sicurezza esportare regolarmente i dati dalla sezione Storico.

## v0.5 — Analisi AI avanzata e timer riscaldamento
- Nel workout, prima di terminare, puoi indicare la difficoltà percepita **1–10 per ogni esercizio**. Il valore viene conservato nella sessione attiva e nello storico, anche dopo aver cambiato sezione.
- Il coach Gemini riceve un **riepilogo degli ultimi 90 giorni**: fino a 12 sessioni recenti tra schede A/B/C, andamento dei singoli esercizi della scheda in esame e carico settimanale complessivo. Non vengono mescolati i profili.
- Gemini deve considerare affaticamento, recupero e sovrapposizione degli esercizi e proporre cambiamenti prudenti; le modifiche **non vengono mai applicate senza approvazione**.
- Se la difficoltà di un esercizio risulta 9–10 o vengono riferiti dolori, non si generano proposte di progressione automatica per la sessione.
- La schermata **Riscald.** ha un timer selezionabile da 5, 8 o 10 minuti, con Avvia/Pausa/Reset. Rimane montata mentre passi alle altre sezioni, così il timer continua a contare. Su iPhone non ci sono notifiche affidabili a schermo bloccato.
- Lo storico prima della v0.5 resta leggibile; per i dati vecchi il campo `difficulty` rimane assente e Gemini non deve inventarlo.

## v0.6 — Supabase senza registrazione (attivazione manuale)
Progetto Supabase indipendente: `ptlvuknbthkbknwvqroa` (Frankfurt). Tabella `public.calicoach_profiles` con RLS e accesso rimosso a `anon`/`authenticated`; solo il backend server-side Vercel usa la chiave privilegiata.

Configura su **Vercel → Project → Settings → Environment Variables**, solo in server environment (NON nomi `VITE_`):
- `SUPABASE_URL=https://ptlvuknbthkbknwvqroa.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` = legacy service_role key del progetto Supabase, segreta, reperibile dal dashboard API Keys; **NON** incollarla nel client o in chat.
- `SYNC_CODE_ANDREA` = codice casuale segreto di almeno 12 caratteri
- `SYNC_CODE_PATTI` = secondo codice casuale, distinto, di almeno 12 caratteri

Ripubblica su Vercel dopo aver configurato. L'app rimane utilizzabile offline e in locale anche se il backend di sincronizzazione non è pronto.

Nel tab **Storico**, inserisci il codice di sincronizzazione privato del profilo e premi **Controlla cloud**. Se il cloud è vuoto, scegli **Carica dati locali**; se contiene già dati, scegli consapevolmente **Scarica dati cloud** oppure **Carica dati locali** (sovrascrive i dati cloud e richiede conferma). Prima del ripristino viene esportato un backup locale. Dopo la connessione le modifiche al profilo vengono salvate automaticamente in circa 2 secondi. Ogni scrittura usa un numero di revisione: se un altro dispositivo ha scritto nel frattempo, viene bloccata e serve risolvere manualmente il conflitto.

La chiave di sincronizzazione viene ricordata solo nel browser del dispositivo; a una nuova sessione potrebbe essere richiesto di inserirla di nuovo. Il backup non sincronizza le sessioni workout ancora attive o la chat Gemini locale. La modalità multi-device simultanea è **limitata**: se scatta un conflitto è necessario decidere manualmente quale versione tenere. Nessuna garanzia di merge automatico. Non condividere mai `SUPABASE_SERVICE_ROLE_KEY`.

## v0.6.1 — un solo codice per profilo
Non serve più `COACH_ACCESS_CODE`: il Coach Gemini e il backup Supabase usano lo **stesso codice privato per profilo**, impostato su Vercel come `SYNC_CODE_ANDREA` o `SYNC_CODE_PATTI`. Minimo 12 caratteri, ma usare un codice **casuale e non indovinabile** (meglio 16+). Collega il profilo una sola volta tramite **Storico → Backup e sincronizzazione → Controlla cloud**: dopo un controllo riuscito il codice resta nella memoria locale del browser ed è riutilizzato automaticamente dalla chat AI. In caso di dati cancellati o cambio telefono il codice va reinserito. Su dispositivi condivisi chi ha accesso al browser può usare quel profilo. Il backend Gemini non è pubblico senza autorizzazione: verifica lo stesso segreto sul server.

## v0.7 — Dashboard Progressi
Nuova voce **Progressi** per Andrea e Patti, calcolata direttamente dallo storico locale/sincronizzato già esistente, senza nuove tabelle Supabase né campi obbligatori.
- Riepilogo allenamenti totali, ultimi 7 giorni, serie completate, durata media (solo sedute con durata misurata).
- Grafico degli ultimi 12 risultati per esercizio, scegliendo dal menu. Ogni punto è la migliore serie della seduta; hold e movimenti in secondi sono mostrati separatamente dalle ripetizioni.
- Record personali per esercizio: miglior serie e, nel dettaglio, miglior totale delle serie nello stesso allenamento.
- Calendario mensile con navigazione e dettagli selezionabili dei giorni allenati.
- Le sessioni storiche prive di durata o difficoltà vengono comunque contate; nessun dato mancante viene inventato.
- Nessuna nuova credenziale, servizio di grafici, chiave API o spesa prevista. Lo storico è separato per profilo.

## v0.8 — Libreria esercizi interattiva
- Tocca il nome di un esercizio nell'anteprima della scheda o durante il workout per aprire una guida senza interrompere la sessione.
- Nuova voce **Esercizi** nella navigazione: ricerca per nome o categoria fra 20 movimenti già presenti nei programmi.
- Ogni guida presenta un manichino vettoriale a **due pose alternate** (con Pausa/Riproduci), una mappa muscolare semplificata, istruzioni, errori comuni, regressioni e progressioni.
- Le illustrazioni sono **schematiche**, non video di biomeccanica accurata: vanno interpretate insieme alle istruzioni scritte; non sostituiscono supervisione professionale.
- Se una scheda contiene un esercizio personalizzato non ancora catalogato, l'app apre la ricerca e lo segnala, senza inventare istruzioni.
- Nessun contenuto remoto, nuova chiave, libreria esterna o modifica al database; dati locali e sincronizzazione Supabase non cambiano.


## Anatomical handstand video

Handstand al muro now uses a locally hosted H.264 clip (720×720, 24 fps, 144 frames / 6 seconds), with muted inline autoplay, loop, pause and restart. The first available anatomical model is male. The female selection and all exercises without a verified clip retain the existing schematic illustration; failed video loading also falls back to it. Reduced-motion preference disables video autoplay.

The Blender source is in the local `CaliCoach_Blender_Starter` project. The rig is a basic adaptation of the free Écorché male model and requires review for additional poses. The clip is a static isometric hold, not an entry/exit demonstration. No shorts are included. The materials match the existing muscle-map colors: primary `#a3e635`, secondary `#fbbf24`.

Only register rendered and verified files in `src/exerciseMedia.js`. Media credits and CC BY-SA 4.0 license are served at `/exercises/credits.txt` and linked in the exercise sheet. This license notice applies to the adapted visual assets.

## Libreria anatomica: primo blocco integrato
Immagini originali ottimizzate WebP con trasparenza e alternanza automatica ogni 1,9 secondi per Handstand al muro (versione corretta), Pike hold, Push-up classici, Push-up inclinati, Affondi indietro, Squat a tempo, Glute bridge, Glute bridge a una gamba. Ogni nuova scheda contiene anche tavola anatomica fronte/retro con verde CaliCoach. In assenza di immagini controllate gli altri esercizi mantengono il vecchio schema SVG: non confondere un rendering visualmente attraente con una validazione biomeccanica completa. Il modello femminile specifico è ancora in preparazione.

## Exercise illustration licensing (RepDB)

CaliCoach incorporates 25 original flat exercise WebP illustrations from the **RepDB free-tier exercise dataset**.

**Exercise data by [RepDB (repdb.co)](https://repdb.co/).**

Source: https://github.com/RepDB/exercise-dataset
License: https://github.com/RepDB/exercise-dataset/blob/main/LICENSE-DATA.md

These images are included for **in-app use only**, with required attribution. They may not be redistributed, repackaged, or exposed as a standalone dataset/API, and may not be used as generative-AI inputs. Images remain the property of their respective rights holders. The public/exercises/repdb directory is shipped as part of the app, not a separate asset distribution.

The free dataset currently provides static WebP frames, not a 3D animation nor an anatomical 3D muscle map; for holds it offers a single frame. CaliCoach shows its existing explanatory muscle-group names instead.

Exact matches are used when possible. The Pike hold image depicts a related downward-dog hold; Affondi statici uses the isometric split-squat hold as a positioning reference; Squat a tempo uses pause squat to illustrate positions. Handstand al muro and Reverse snow angels retain original CaliCoach representations because no exact RepDB free image was found.


## v0.9 — sostituzioni reali del Coach e libreria Pilates
- Il Coach riceve il catalogo effettivo della libreria e può proporre sostituzioni soltanto con nomi di esercizi già disponibili e spiegabili nell'app.
- Ogni modifica distingue esercizio precedente, nuovo esercizio e prescrizione. Il nome non viene più scritto nel campo serie/target.
- **Approva proposte** sostituisce davvero la riga della scheda (nome + target); rifiutare lascia il programma invariato. Le proposte mostrano un collegamento per aprire prima la guida del nuovo esercizio.
- Aggiunti **Bridge con elastico**, **The Hundred** e **Clamshell con elastico** con istruzioni, muscoli, errori comuni, regressioni e progressioni.
- Le tre nuove guide hanno illustrazioni vettoriali specifiche a due fasi; il verde indica il miniband.
- Le schede locali e i dati ripristinati dal cloud migrano automaticamente le vecchie proposte che erano state salvate per errore come testo nel target (Bridge con elastico, The Hundred, Clamshell con elastico), assegnando una prescrizione iniziale prudente. Sono schemi didattici, non riprese video né una validazione biomeccanica individuale.
- Le proposte AI restano subordinate all'approvazione e non modificano lo storico degli allenamenti già registrati.


## v1.0 — progressioni coordinate, schede esercizio e recuperi automatici
- Le sostituzioni approvate dal Coach si propagano alle schede A/B/C dello stesso profilo: Andrea e Patti restano completamente separati. Le progressioni con lo stesso esercizio aggiornano anche le altre schede quando condividono la stessa prescrizione.
- Anche le sostituzioni manuali dal tasto Modifica della scheda si propagano alle altre schede dello stesso profilo quando l'ordine delle righe consente di riconoscere senza ambiguità gli esercizi sostituiti; i target già impostati restano distinti. Le modifiche di target si propagano alle righe con la stessa prescrizione.
- Le guide degli esercizi ora concentrano illustrazione, muscoli coinvolti e istruzioni in un'unica sezione. Sotto appare l'andamento basato sullo storico reale: grafico, ultimo risultato, record e nota sulla tendenza. Rimossi errori comuni e varianti dalla vista principale.
- Bridge con elastico e Clamshell con elastico usano le illustrazioni RepDB specifiche. The Hundred e Reverse snow angels, non presenti con una grafica adeguata nel catalogo gratuito, hanno ora illustrazioni vettoriali originali in due fasi, nello stile flat delle altre immagini dell'app.
- Il recupero parte automaticamente dopo ogni serie completata e usa una durata suggerita per tipologia di esercizio. I controlli manuali 60/90/120 secondi restano disponibili; «Azzera» ripristina il calcolo automatico. Il pannello flottante non è stato modificato.
- Aggiunto spazio inferiore alla sessione per rendere sempre raggiungibile «Termina e analizza» sopra il timer flottante.
- Il Coach ritenta automaticamente gli errori temporanei Gemini 5xx e conserva il messaggio fallito, con pulsante «Riprova». Un 503 del provider esterno può comunque persistere finché Google non ripristina il servizio.

## Test del Coach

- `npm run test:coach`: test offline con provider mockati, inclusi fallback, JSON, autorizzazione e filtro modifiche. Eseguito automaticamente prima del build.
- `npm run eval:coach`: 12 scenari live su Andrea/Patti. Richiede `COACH_EVAL_ANDREA_CODE` e/o `COACH_EVAL_PATTI_CODE` (codici di sincronizzazione già esistenti) e usa l'endpoint production. I test non applicano modifiche alle schede; consumano quota AI. Il risultato è un test comportamentale, non una validazione medica.
