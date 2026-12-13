# Domande per DeRos — informazioni da confermare per il nuovo sito

Messaggio pronto da inviare al ristorante (via email o WhatsApp).
Le risposte vanno inserite nel pannello di amministrazione (vedi la colonna "Dove va nel CMS").

---

**Oggetto:** Nuovo sito DeRos: alcune informazioni da confermare

Buongiorno,

il nuovo sito di DeRos è pronto in versione di prova (non visibile sui motori di ricerca):
https://derosmilano.vercel.app

Per pubblicarlo ci servono alcune conferme. Abbiamo usato solo le informazioni già presenti sul vostro sito
attuale: nulla è stato inventato, e dove manca un dato il sito lo lascia vuoto o lo segnala come "da confermare".

**Orari e contatti**

1. Orari di apertura: il sito attuale indica "lunedì–domenica 12:00–15:00 e 19:00–23:00", ma alcuni portali
   riportano la chiusura il lunedì. Quali sono gli orari corretti? Ci sono giorni di chiusura o ferie?
2. Indirizzo email pubblico del ristorante.
3. Indirizzo/i email a cui inviare le richieste di prenotazione e i messaggi dal sito.

**Dati legali (per l'informativa privacy e cookie)**

4. Ragione sociale, Partita IVA e sede legale.
5. Per quanto tempo conservare le richieste di prenotazione e i messaggi? (proposta: 24 mesi)

**Prenotazioni**

6. SevenRooms è il canale ufficiale per le prenotazioni? Quandoo e OpenTable sono ancora attivi?

**Menù**

7. Il menù del sito è ancora attuale? Volete mostrare i prezzi?
8. Allergeni di ciascun piatto e indicazioni (vegetariano, senza glutine, ecc.).
9. Volete pubblicare la carta dei vini? È disponibile un menù in PDF approvato da voi?
10. Quali sono i vostri piatti "signature"? (ora mostriamo il carpaccio di tonno, gli spaghetti alle vongole e la triglia in tempura)
11. Correzioni di ortografia: "iukari" e "Cruditè" sono corretti così?

**Testi e immagini**

12. Potete rileggere i testi in italiano e in inglese (o indicarci chi può farlo)?
13. Volete presentare lo chef o lo staff? Se sì, con quali informazioni?
14. Recensioni da pubblicare: solo con il permesso scritto di ogni cliente.
15. Premi o articoli di stampa (solo quelli verificabili).
16. Logo in formato vettoriale (SVG/PDF/AI) e foto originali ad alta risoluzione, con il nome del fotografo.

**Informazioni pratiche**

17. Fascia di prezzo (€€€ o €€€€).
18. Come arrivare: mezzi pubblici consigliati, parcheggi, accessibilità per persone con disabilità.

**WhatsApp**

19. Volete che i clienti possano scrivervi su WhatsApp dal sito? Se sì, qual è il numero WhatsApp (Business)
    del ristorante, e chi risponde ai messaggi?

Grazie mille!

---

## Dove va ogni risposta nel CMS (https://derosmilano.vercel.app/admin)

| Domanda     | Dove va nel CMS                                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------------------------- |
| 1           | _Opening hours_ → orari, poi spuntare **Confirmed**                                                                  |
| 2, 4, 17    | _Restaurant info_ → contatti / dati legali / fascia di prezzo, poi spuntare **Confirmed** per ciascun gruppo         |
| 3           | _Reservation settings_ → notification emails                                                                         |
| 5           | Variabile `DATA_RETENTION_MONTHS` su Vercel                                                                          |
| 6           | _Reservation settings_ → modalità e link del provider                                                                |
| 7–11        | _Menu items_ / _Menu categories_ (prezzo, allergeni, "Featured" per i signature); PDF in _Pages → menu_              |
| 12, 13      | _Pages_ e _Home page_ (togliere **Needs review** dopo l'approvazione)                                                |
| 14          | _Testimonials_ (approvare solo con permesso confermato)                                                              |
| 16          | _Media_                                                                                                              |
| 18          | _Pages → location_                                                                                                   |
| 4 (privacy) | _Pages → privacy_ e _cookies_: sostituire i segnaposto `[DA COMPLETARE]`; serve una revisione legale                 |
| 19          | _Restaurant info_ → _Address & contact_ → **WhatsApp number** (con prefisso, es. +39 …): il pulsante compare da solo |
