import type { RichBlock } from './lexical'

/**
 * DRAFT privacy and cookie notices describing what this website actually does.
 * They must be reviewed by the restaurant's legal adviser and completed with the
 * data controller's details (marked [DA COMPLETARE] / [TO BE COMPLETED]).
 */
export const PRIVACY: Record<'it' | 'en', { title: string; intro: string; body: RichBlock[] }> = {
  it: {
    title: 'Informativa privacy',
    intro:
      'Bozza in attesa di revisione legale. Come trattiamo i dati personali raccolti tramite questo sito.',
    body: [
      { h2: 'Titolare del trattamento' },
      '[DA COMPLETARE: ragione sociale, sede legale, P.IVA ed email di contatto del titolare.] Ristorante DeRos, Via Romagnosi 4, 20121 Milano.',
      { h2: 'Quali dati trattiamo' },
      {
        ul: [
          'Richieste di prenotazione: nome, email, telefono, data, orario preferito, numero di ospiti ed eventuali note (ad esempio allergie).',
          'Messaggi inviati dal modulo contatti: nome, email, telefono (facoltativo), oggetto e messaggio.',
          'Dati tecnici: per proteggere i moduli da abusi conserviamo per breve tempo un codice cifrato (hash) derivato dall’indirizzo IP, che non consente di risalire all’indirizzo.',
        ],
      },
      { h2: 'Finalità e base giuridica' },
      'Usiamo questi dati solo per rispondere alla tua richiesta e gestire la prenotazione (misure precontrattuali richieste dall’interessato, art. 6.1.b GDPR) e per la sicurezza del sito (legittimo interesse, art. 6.1.f GDPR). Le informazioni su allergie che scegli di comunicarci sono trattate solo per preparare il tuo pasto in sicurezza, sulla base del tuo consenso esplicito.',
      { h2: 'Conservazione' },
      'Le richieste di prenotazione e i messaggi sono cancellati automaticamente dopo [DA CONFERMARE: 24 mesi]. I dati tecnici anti-abuso sono cancellati entro pochi giorni.',
      { h2: 'Destinatari' },
      'I dati sono trattati dal personale del ristorante e da fornitori che agiscono come responsabili del trattamento: hosting del sito (Vercel), database (Neon) ed invio email (Resend). Le prenotazioni online effettuate tramite SevenRooms sono trattate da SevenRooms secondo la propria informativa. La mappa di Google viene caricata solo se clicchi su «Mostra la mappa». Se scegli di scriverci su WhatsApp, la conversazione è trattata anche da WhatsApp (Meta) secondo la propria informativa.',
      { h2: 'I tuoi diritti' },
      'Puoi chiedere in qualsiasi momento l’accesso, la rettifica, la cancellazione, la limitazione o la portabilità dei tuoi dati e opporti al trattamento, scrivendo a [DA COMPLETARE: email]. Hai inoltre il diritto di proporre reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it).',
    ],
  },
  en: {
    title: 'Privacy notice',
    intro:
      'Draft awaiting legal review. How we process the personal data collected through this website.',
    body: [
      { h2: 'Data controller' },
      '[TO BE COMPLETED: company name, registered office, VAT number and contact email of the data controller.] DeRos restaurant, Via Romagnosi 4, 20121 Milan, Italy.',
      { h2: 'What data we process' },
      {
        ul: [
          'Reservation requests: name, email, phone, date, preferred time, number of guests and any notes (for example allergies).',
          'Messages sent through the contact form: name, email, phone (optional), subject and message.',
          'Technical data: to protect the forms from abuse we briefly keep a one-way hash derived from your IP address, which cannot be turned back into the address.',
        ],
      },
      { h2: 'Purposes and legal basis' },
      'We use this data only to answer your request and manage your reservation (steps taken at your request before a contract, Art. 6(1)(b) GDPR) and to keep the website secure (legitimate interest, Art. 6(1)(f) GDPR). Allergy information you choose to share is used only to prepare your meal safely, based on your explicit consent.',
      { h2: 'Retention' },
      'Reservation requests and messages are deleted automatically after [TO BE CONFIRMED: 24 months]. Anti-abuse technical data is deleted within a few days.',
      { h2: 'Recipients' },
      'Data is processed by the restaurant staff and by providers acting as data processors: website hosting (Vercel), database (Neon) and email delivery (Resend). Online bookings made through SevenRooms are processed by SevenRooms under its own privacy notice. The Google map loads only if you click “Show the map”. If you choose to message us on WhatsApp, the conversation is also processed by WhatsApp (Meta) under its own privacy notice.',
      { h2: 'Your rights' },
      'You can ask at any time to access, correct, delete, restrict or port your data, and object to its processing, by writing to [TO BE COMPLETED: email]. You also have the right to lodge a complaint with the Italian data protection authority (www.garanteprivacy.it).',
    ],
  },
}

export const COOKIES: Record<'it' | 'en', { title: string; intro: string; body: RichBlock[] }> = {
  it: {
    title: 'Cookie policy',
    intro: 'Bozza in attesa di revisione legale.',
    body: [
      { h2: 'Cookie usati da questo sito' },
      'Questo sito non installa cookie di profilazione né strumenti di statistica, e non installa cookie sul dispositivo dei visitatori. Per questo non è necessario un banner per il consenso.',
      'L’unico cookie tecnico serve all’area riservata allo staff del ristorante (accesso al sistema di gestione dei contenuti) e viene impostato solo a chi effettua l’accesso.',
      { h2: 'Contenuti di terze parti' },
      {
        ul: [
          'Google Maps: la mappa viene caricata solo dopo un tuo clic su «Mostra la mappa». Da quel momento Google può ricevere il tuo indirizzo IP e impostare cookie secondo la propria informativa.',
          'SevenRooms: il pulsante di prenotazione online apre il sito di SevenRooms, che applica la propria cookie policy.',
          'WhatsApp: il pulsante WhatsApp apre WhatsApp (Meta) solo dopo un tuo clic; il sito non carica alcuno script di WhatsApp.',
        ],
      },
      'Se in futuro verranno aggiunti strumenti di statistica o marketing, questa pagina sarà aggiornata e ti verrà chiesto il consenso prima di attivarli.',
    ],
  },
  en: {
    title: 'Cookie policy',
    intro: 'Draft awaiting legal review.',
    body: [
      { h2: 'Cookies used by this website' },
      'This website uses no profiling or analytics cookies and sets no cookies on visitors’ devices, so no consent banner is needed.',
      'The only technical cookie is used by the restaurant staff’s private area (sign-in to the content management system) and is set only for people who sign in.',
      { h2: 'Third-party content' },
      {
        ul: [
          'Google Maps: the map loads only after you click “Show the map”. From then on Google may receive your IP address and set cookies under its own policy.',
          'SevenRooms: the online booking button opens the SevenRooms website, which applies its own cookie policy.',
          'WhatsApp: the WhatsApp button opens WhatsApp (Meta) only after you click it; the site loads no WhatsApp script.',
        ],
      },
      'If analytics or marketing tools are added in future, this page will be updated and your consent will be requested before they are enabled.',
    ],
  },
}
