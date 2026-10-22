# CaliCoach — PWA MVP 0.1

Applicazione personale per Andrea e Patti, con due profili, schede di calisthenics, registrazione delle serie, cronologia delle sessioni e proposte di progressione da approvare o rifiutare.

## Avvio locale
- Installa Node.js 20+.
- Esegui `npm install` e `npm run dev`.
- Apri l'indirizzo locale mostrato da Vite.

## Pubblicazione iniziale
Importa il repository privato in Vercel come progetto Vite, usando build `npm run build` e output `dist`. Non richiede chiavi API e non genera chiamate AI. Il manifest offre una modalità di aggiunta alla schermata Home; caching offline completo e push notification non sono ancora implementati.

## Funzionalità effettive
- Profili Andrea e Patti nello stesso browser.
- Schede iniziali distinte, modificabili tramite proposte approvate.
- Compilazione di 3 serie per esercizio, fatica da 1 a 10 e note.
- Storico separato salvato in localStorage.
- Analisi basilare **a regole, non AI**, che propone alcuni incrementi conservativi e li applica solo dopo approvazione.

## Limitazioni importanti
- Non c'è ancora una chat AI attiva: è volutamente disabilitata in attesa di un backend con autenticazione e rate limiting. Non inserire una chiave Gemini nel codice frontend.
- I dati restano solo nel singolo browser: non sono sincronizzati fra dispositivi; cancellare i dati del browser li elimina.
- Non ci sono account né un database cloud.
- Le proposte basate su poche misurazioni non valutano direttamente la tecnica; quando viene segnalato dolore non vengono proposti incrementi.
- La PWA non è ancora offline-first. Non è pronta per un uso pubblico o commerciale.

## Prossimi passaggi
1. Autenticazione privata dei due utenti e database Supabase con policy RLS.
2. Backend autenticato e limitato nel consumo API, con chiave Gemini server-side e nessun servizio a pagamento attivato.
3. Chat AI con JSON strutturato, proposte versionate e approvazione individuale.
4. Service worker PWA e backup/esportazione dei dati.
