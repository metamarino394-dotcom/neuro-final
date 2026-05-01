import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'DE' | 'EN' | 'IT' | 'FR' | 'SV' | 'ES' | 'UK';

const translations = {
  DE: {
    nav: { start: 'Konto eröffnen', login: 'Anmelden', performance: 'Leistung', signals: 'KI-Signale', monitors: 'Live-Monitore', pricing: 'Preise', reviews: 'Bewertungen', frankfurt: 'BaFin · Frankfurt' },
    hero: {
      badge: 'BaFin Reguliert · ID 143892', live: 'LIVE',
      title: 'KI-Handel auf institutionellem Niveau',
      subtitle: 'Europas leistungsstärkste KI-Handelsplattform. 47 Modelle, 312 Märkte, 96,7 % Trefferquote.',
      cta1: 'Jetzt kostenlos eröffnen', cta2: 'Live-Performance ansehen',
      stats: { winRate: 'Trefferquote', profit: 'Gewinn heute', active: 'Aktive Trades' }
    },
    stats: { users: 'Aktive Investoren', profit: 'Erzielter Gesamtgewinn', winrate: 'Ø Trefferquote', countries: 'Länder bedient', title: 'Plattform in Zahlen' },
    globe: {
      badge: 'Globales KI-Handelsnetzwerk',
      title: 'Live-Marktverbindungen weltweit',
      subtitle: 'KI-Signale fließen in Echtzeit zwischen 14 Finanzzentren auf 6 Kontinenten.',
      live: 'LIVE', hubs: 'Knoten online', online: 'NETZ',
      statTrades: 'Trades heute', statVolume: 'Volumen 24 h', statHubs: 'Aktive Hubs',
      streamTitle: 'Live-Trade-Stream', streamSub: 'Letzte Ausführungen', engine: 'Engine'
    },
    portfolio: { title: 'Portfolio-Simulation', subtitle: 'So hätte sich ein 10.000 € Investment entwickelt', neuro: 'Neuro Trading KI', benchmark: 'DAX Benchmark', initial: 'Startkapital', current: 'Aktueller Wert', allTime: 'Gesamt', day: 'Tag' },
    monitors: {
      title: 'Echtzeit-Marktüberwachung', subtitle: 'Was unsere Systeme in dieser Sekunde sehen',
      realtimeBadge: 'Echtzeit-Intelligenz',
      whaleTitle: 'Whale-Tracker', whaleSubtitle: 'Großtransaktionen institutioneller Akteure (>1 Mio. $)', whaleVolume: 'Gesamtvolumen',
      heatmapTitle: 'Markt-Heatmap', heatmapSubtitle: '24 h Performance nach Sektor',
      orderBookTitle: 'Order-Book-Tiefe', orderBookSubtitle: 'Echtzeit-Liquidität auf 20 Ebenen', size: 'Größe',
      pulseTitle: 'KI-Puls', pulseSubtitle: 'Datenpunkte pro Sekunde · Modelle aktiv · Latenz', cpu: 'CPU', memory: 'SPEICHER',
      leaderboardTitle: 'Top-Performer (30 Tage)', leaderboardSubtitle: 'Anonymisierte Bestenliste verifizierter Nutzer',
      bid: 'GEBOT', ask: 'BRIEF', spread: 'Spread', mid: 'Mittelkurs',
      dataPoints: 'Datenpunkte/s', latency: 'Latenz', models: 'Modelle aktiv', gpus: 'GPUs online', markets: 'Märkte überwacht', signals: 'Signale heute',
      profitMonth: 'Gewinn (30 T.)', roi: 'ROI', tier: 'Stufe', rank: 'Rang', buyOrder: 'KAUF', sellOrder: 'VERKAUF', live: 'LIVE'
    },
    feed: { title: 'Live Trading Feed', asset: 'Asset', action: 'Aktion', profit: 'Profit/Verlust', time: 'Zeit', live: 'LIVE', buy: 'KAUF', sell: 'VERKAUF' },
    howItWorks: { title: 'So funktioniert es', step1: 'Marktanalyse', step1Desc: 'Die KI scannt 312 globale Märkte in Echtzeit.', step2: 'Signalgenerierung', step2Desc: '47 neuronale Netze berechnen Wahrscheinlichkeiten.', step3: 'Ausführung', step3Desc: 'Präzise Ausführung in Millisekunden.', step4: 'Optimierung', step4Desc: 'Kontinuierliches Lernen aus jedem Trade.' },
    compliance: { title: 'Sicherheit & Regulierung', bafin: 'BaFin Reguliert', bafinDesc: 'Vollständig reguliert durch die Bundesanstalt für Finanzdienstleistungsaufsicht.', mifid: 'MiFID II Konform', mifidDesc: 'Strikte Einhaltung europäischer Finanzrichtlinien.', ssl: 'SSL 256-bit', sslDesc: 'Militärstandard-Verschlüsselung für alle Transaktionen.', iso: 'Zertifiziertes Informationssicherheits-Managementsystem' },
    reviews: { title: 'Investoren-Stimmen', verified: 'Verifizierter Investor', months: 'Monate aktiv', profit: 'Erzielter Profit' },
    pricing: {
      title: 'Transparente Preismodelle', starter: 'Starter', pro: 'Professional', elite: 'Elite',
      popular: 'Am Beliebtesten', month: '/Monat', cta: 'Plan wählen',
      starterFeatures: ['KI-Basissignale (1 h Verzögerung)', 'Portfolio bis 5.000 €', 'Standard-Support', '5 Trades pro Tag'],
      proFeatures: ['KI-Signale in Echtzeit', 'Portfolio bis 50.000 €', '24/7 Priority-Support', 'Unbegrenzte Trades', 'Automatische Ausführung', 'Erweiterte Analytics'],
      eliteFeatures: ['Institutional-Grade-API', 'Unbegrenzte Portfoliogröße', 'Dedizierter Account-Manager', 'Individuelle KI-Strategie', 'Direct Market Access (DMA)', 'Steuerreporting-Tool']
    },
    faq: {
      title: 'Häufig gestellte Fragen',
      items: [
        { q: 'Wie sicher ist mein Geld bei Neuro Trading AI?', a: 'Ihre Einlagen sind bis zu 100.000 € durch die gesetzliche Einlagensicherung geschützt. Wir sind vollständig durch die BaFin reguliert und verwahren Kundengelder auf insolvenzsicheren Treuhandkonten bei unseren deutschen Partnerbanken.' },
        { q: 'Muss ich Erfahrungen im Trading haben?', a: 'Nein. Unser System ist vollständig automatisiert ("Hands-Free Trading"). Die KI trifft alle Entscheidungen basierend auf Wahrscheinlichkeitsrechnungen in Millisekunden.' },
        { q: 'Wie hoch ist die Mindesteinzahlung?', a: 'Die Mindesteinzahlung beträgt 250 €. Wir empfehlen jedoch ein Startkapital von mindestens 1.000 €, damit der Zinseszins-Effekt der KI optimal wirken kann.' },
        { q: 'Kann ich jederzeit über mein Geld verfügen?', a: 'Ja. Auszahlungen sind jederzeit möglich und werden in der Regel innerhalb von 24 Stunden auf Ihr Referenzkonto überwiesen. Es gibt keine Mindesthaltefristen.' },
        { q: 'Wie wird die Gewinnquote von 96,7 % erreicht?', a: 'Die KI analysiert 312 globale Märkte parallel und erkennt Muster, die für das menschliche Auge unsichtbar sind. Trades werden nur ausgeführt, wenn die berechnete Gewinnwahrscheinlichkeit bei über 92 % liegt.' },
        { q: 'Wie funktioniert das mit der Steuer?', a: 'Für Kunden in Deutschland führen wir die Abgeltungssteuer (inkl. Soli und ggf. Kirchensteuer) automatisch an das Finanzamt ab. Sie erhalten am Jahresende eine übersichtliche Steuerbescheinigung.' },
        { q: 'Gibt es versteckte Gebühren?', a: 'Nein. Sie zahlen nur die monatliche Abonnementgebühr für Ihre gewählte Stufe. Es gibt keine Ausgabeaufschläge, keine Ordergebühren und keine Gewinnbeteiligung unsererseits.' },
        { q: 'Auf welchen Märkten agiert die KI?', a: 'Unsere Algorithmen handeln hauptsächlich hochliquide Märkte: Forex (Devisen), große Indizes (DAX, S&P 500), ausgewählte Blue-Chip-Aktien und etablierte Kryptowährungen.' }
      ]
    },
    contact: {
      title: 'Werden Sie Teil der Elite', subtitle: 'Persönliche Beratung durch unser Compliance-Team',
      firstName: 'Vorname', lastName: 'Nachname', email: 'E-Mail', phone: 'Telefon', country: 'Land', amount: 'Investitionsbetrag', message: 'Nachricht',
      submit: 'Beratung anfordern', success: 'Ihre Anfrage wurde erfolgreich übermittelt. Ein Berater wird sich in Kürze bei Ihnen melden.',
      successTitle: 'Anfrage erfolgreich', newRequest: 'Neue Anfrage', selectPlaceholder: 'Bitte wählen ...',
      countries: { DE: 'Deutschland', AT: 'Österreich', CH: 'Schweiz', OTHER: 'Andere' },
      validation: { firstName: 'Bitte Vorname eingeben', lastName: 'Bitte Nachname eingeben', email: 'Ungültige E-Mail-Adresse', country: 'Bitte Land auswählen' }
    },
    footer: {
      risk: 'Risikohinweis: Der Handel mit Finanzinstrumenten birgt ein hohes Risiko und ist möglicherweise nicht für alle Anleger geeignet. Die vergangene Performance ist kein verlässlicher Indikator für zukünftige Ergebnisse.',
      rights: 'Alle Rechte vorbehalten.', regulated: 'BaFin Reguliert · ISO 27001 · SOC 2 Type II',
      tagline: 'Europas führende KI-gesteuerte Handelsplattform. Institutional-Grade Technologie für private Investoren.',
      bafinReg: 'BaFin Reg.-Nr. 143892',
      platform: 'Plattform', legal: 'Rechtliches', aiTech: 'KI-Technologie', imprint: 'Impressum', privacy: 'Datenschutz', tos: 'AGB', risks: 'Risikohinweise', priceModels: 'Preismodelle'
    },
    register: {
      title: 'Konto eröffnen', subtitle: 'In 3 Schritten zur verifizierten Elite-Mitgliedschaft',
      step1: 'Persönliche Daten', step2: 'Adresse & Investment', step3: 'Live-Verifizierung',
      firstName: 'Vorname', lastName: 'Nachname', email: 'E-Mail-Adresse', phone: 'Telefonnummer', country: 'Land',
      dateOfBirth: 'Geburtsdatum', city: 'Stadt', address: 'Straße & Hausnummer', postalCode: 'Postleitzahl',
      password: 'Passwort', passwordHint: 'Mindestens 8 Zeichen, sicher und einzigartig',
      investmentAmount: 'Geplanter Investitionsbetrag', investmentSelect: 'Bitte wählen',
      investmentRanges: ['2.500 € – 10.000 €', '10.000 € – 50.000 €', '50.000 € – 250.000 €', '250.000 € +'],
      next: 'Weiter', back: 'Zurück', submit: 'Verifizierung starten', backHome: 'Zurück zur Startseite',
      consent: 'Ich akzeptiere die AGB und Datenschutzbestimmungen sowie das Risikohinweis-Dokument.',
      consentRequired: 'Bitte stimmen Sie den Bedingungen zu.', emailExists: 'Diese E-Mail-Adresse ist bereits registriert.', formError: 'Bitte überprüfen Sie Ihre Eingaben.'
    },
    kyc: {
      title: 'Live-Verifizierung', subtitle: 'Sicher · Schnell · Konform mit BaFin und MiFID II',
      welcome: 'Willkommen, {name}', readyTitle: 'Bereit zur Verifizierung?',
      readyDesc: 'Wir benötigen 3 Live-Aufnahmen mit Ihrer Kamera. Keine Datei-Uploads. Alles wird verschlüsselt übertragen und nach 7 Tagen gelöscht, falls die Prüfung negativ ausfällt.',
      docTypeTitle: 'Welches Dokument möchten Sie verwenden?', docId: 'Personalausweis', docPassport: 'Reisepass',
      stepFront: 'Vorderseite', stepBack: 'Rückseite', stepFace: 'Gesicht (Selfie)',
      cameraDenied: 'Kamerazugriff verweigert. Bitte erlauben Sie den Zugriff in den Browsereinstellungen.',
      cameraNotFound: 'Keine Kamera gefunden. Wechseln Sie zum Mobiltelefon via QR-Code.',
      capturing: 'Aufnehmen ...', capture: 'Aufnehmen', retake: 'Erneut aufnehmen', next: 'Weiter',
      docFrontTitle: 'Vorderseite des Dokuments', docFrontDesc: 'Halten Sie Ihr Dokument ruhig im Rahmen. Achten Sie auf gute Beleuchtung.',
      docBackTitle: 'Rückseite des Dokuments', docBackDesc: 'Drehen Sie das Dokument um. Alle Texte müssen lesbar sein.',
      faceTitle: 'Gesichtsverifizierung', faceDesc: 'Schauen Sie direkt in die Kamera. Keine Sonnenbrille, keine Kopfbedeckung.',
      uploading: 'Sicher hochladen ...', submitTitle: 'Alle Aufnahmen erstellt', submitDesc: 'Bitte überprüfen Sie die Aufnahmen und schließen Sie die Verifizierung ab.',
      submit: 'Verifizierung absenden', doneTitle: 'Vielen Dank!', doneDesc: 'Ihr Antrag wird innerhalb von 24 Stunden geprüft. Sie erhalten eine Bestätigung per E-Mail.',
      qrTitle: 'Auf dem Handy fortsetzen', qrDesc: 'Scannen Sie den Code mit Ihrer Handy-Kamera. Ihre bessere Mobilkamera erleichtert die Verifizierung.',
      qrShow: 'QR-Code anzeigen', qrHide: 'QR-Code ausblenden', qrFromMobile: 'Sie verifizieren auf dem Mobilgerät',
      sessionExpired: 'Sitzung abgelaufen. Bitte registrieren Sie sich erneut.', sessionNotFound: 'Sitzung nicht gefunden.',
      livenessTitle: 'Live-Erkennung (Anti-Spoofing)',
      livenessDesc: 'Bitte folgen Sie kurzen Anweisungen. Wir prüfen, ob Sie eine echte, lebende Person sind.',
      livenessHoldStill: 'Halten Sie den Kopf im Rahmen.',
      livenessGetReady: 'Bereit machen ...', livenessNextIn: 'Nächste Anweisung in {n}', livenessRecording: 'Aufnahme läuft',
      livenessCapturedFrame: 'Bild {n}/{total} aufgenommen',
      livenessRetry: 'Live-Erkennung wiederholen',
      ch_neutral: 'In die Kamera schauen', ch_smile: 'Bitte lächeln', ch_look_left: 'Kopf nach links', ch_look_right: 'Kopf nach rechts', ch_blink: 'Zweimal blinzeln',
      aiVerifyTitle: 'KI-Verifizierung läuft',
      aiVerifyDesc: 'Unser eKYC-Engine prüft Ihr Dokument, Ihr Gesicht und Anti-Spoofing-Indikatoren in Echtzeit. Das dauert nur ein paar Sekunden.',
      aiStepDoc: 'Dokument wird geprüft (OCR & Echtheit)',
      aiStepFace: 'Gesichtsabgleich (ID-Foto vs. Selfie)',
      aiStepLive: 'Liveness & Anti-Deepfake-Analyse',
      aiStepFraud: 'Betrugsrisiko & finale Entscheidung',
      resultApproved: 'Identität bestätigt',
      resultReview: 'Manuelle Prüfung erforderlich',
      resultRejected: 'Verifizierung abgelehnt',
      resultError: 'Verifizierung läuft im Hintergrund weiter',
      scoresTitle: 'Verifizierungs-Scores', scoreDocument: 'Dokument-Echtheit', scoreFaceMatch: 'Gesichtsabgleich', scoreLiveness: 'Liveness', scoreFraudRisk: 'Betrugsrisiko',
      extractedTitle: 'Aus dem Dokument extrahiert',
      extractedName: 'Name', extractedDob: 'Geburtsdatum', extractedDocNo: 'Dokumentnummer', extractedNationality: 'Staatsangehörigkeit', extractedExpiry: 'Gültig bis', extractedSex: 'Geschlecht',
      flagsTitle: 'Hinweise', noFlags: 'Keine Auffälligkeiten erkannt',
      backHome: 'Zur Startseite',
      checkAgain: 'Status aktualisieren',
      uploadError: 'Fehler beim Hochladen. Bitte versuchen Sie es erneut.',
      submitError: 'Fehler beim Absenden.', docTypeError: 'Fehler beim Speichern des Dokumenttyps.'
    },
    admin: {
      title: 'Compliance-Dashboard', login: 'Anmelden', passwordPlaceholder: 'Admin-Passwort', wrongPassword: 'Falsches Passwort.', logout: 'Abmelden',
      pending: 'Wartend', approved: 'Genehmigt', rejected: 'Abgelehnt', total: 'Insgesamt', filterAll: 'Alle', noUsers: 'Keine Nutzer',
      review: 'Prüfen', approve: 'Genehmigen', reject: 'Ablehnen', rejectReason: 'Grund der Ablehnung', rejectPlaceholder: 'z. B. Dokument nicht lesbar, Selfie unscharf',
      confirm: 'Bestätigen', cancel: 'Abbrechen', kycComplete: 'KYC abgeschlossen', kycPending: 'KYC ausstehend',
      personalData: 'Persönliche Daten', kycCaptures: 'KYC-Aufnahmen', docFront: 'Dokument-Vorderseite', docBack: 'Dokument-Rückseite', face: 'Selfie', backToList: 'Zurück zur Übersicht',
      // KI-Verifizierung
      aiVerification: 'KI-Verifizierung', aiDecision: 'KI-Entscheidung', aiSummary: 'KI-Zusammenfassung', aiFlags: 'Auffälligkeiten', aiNoFlags: 'Keine Auffälligkeiten erkannt',
      aiPending: 'Noch nicht geprüft', aiProcessing: 'Wird gerade geprüft …', aiError: 'Prüfung fehlgeschlagen',
      aiDecisionApproved: 'Empfohlen: Genehmigen', aiDecisionReview: 'Empfohlen: Manuelle Prüfung', aiDecisionRejected: 'Empfohlen: Ablehnen',
      scoreDocument: 'Dokumenten-Authentizität', scoreFace: 'Gesichtsabgleich', scoreLiveness: 'Lebendigkeit', scoreFraudRisk: 'Betrugsrisiko',
      extractedData: 'Aus dem Ausweis ausgelesen', extFirstName: 'Vorname', extLastName: 'Nachname', extDob: 'Geburtsdatum', extDocNumber: 'Dokumentennummer', extNationality: 'Nationalität', extExpiry: 'Gültig bis', extSex: 'Geschlecht', extMrz: 'MRZ',
      mismatchWarning: 'Achtung: weicht von angegebenen Daten ab',
      livenessFrames: 'Liveness-Frames', challenge: 'Aufgabe',
      auditLog: 'KI-Prüfprotokoll', auditEntries: 'Einträge', triggeredBySystem: 'automatisch', triggeredByAdmin: 'admin',
      rerunVerification: 'KI-Prüfung erneut starten', rerunInProgress: 'KI prüft erneut …', rerunError: 'Erneute Prüfung fehlgeschlagen.', rerunSuccess: 'KI-Prüfung abgeschlossen.',
      noVerificationYet: 'Für diese Sitzung wurde noch keine KI-Prüfung durchgeführt.', noAuditEntries: 'Noch keine Protokolleinträge.',
      duration: 'Dauer', model: 'Modell', viewRaw: 'Rohantwort anzeigen', hideRaw: 'Rohantwort verbergen'
    },
    chatbot: {
      title: 'NEURO Assistent', subtitle: 'Live · KI-gestützt', placeholder: 'Stellen Sie Ihre Frage ...', send: 'Senden',
      welcome: 'Hallo! Ich bin NEURO, Ihr KI-Assistent. Wie kann ich Ihnen heute helfen?',
      suggestions: ['Wie funktioniert die KI?', 'Was kostet ein Konto?', 'Wie sicher ist meine Einlage?'],
      thinking: 'Antwortet ...', open: 'Frage stellen', registerHint: 'Möchten Sie loslegen?', registerCta: 'Jetzt Konto eröffnen'
    },
      counterBar: { users: 'aktive Nutzer', traded: 'getradet (60s)', newToday: 'neu heute', bafin: 'BaFin · MiFID II · ISO 27001' },
      countryFeed: { opened: 'hat ein', account: '-Konto eröffnet', justNow: 'gerade eben' },
      wsStatus: { connected: 'CONNECTED', exchanges: 'Börsen' },
      awards: { badge: 'Auszeichnungen & Presse', title: 'Anerkannt von Branchenführern' },
      lto: { badge: 'Limitiertes Angebot', title: 'Elite Beta-Programm — nur noch wenige Plätze', subtitle: 'Frühzugang mit lebenslanger Preisgarantie und persönlichem Onboarding-Manager.', onlyLeft: 'Nur noch verfügbar', endsIn: 'Endet in', h: 'Std', m: 'Min', s: 'Sek', cta: 'Jetzt sichern' },
      brain: { badge: 'KI-Gehirn-Visualisierung', title: 'So denken unsere 47 KI-Modelle', subtitle: 'Live-Aktivität des neuronalen Netzwerks. Jeder Impuls = eine Marktentscheidung.', thinking: 'AKTIV', neurons: 'Neuronen', decisions: 'Entscheidungen heute', activeModel: 'Aktives Modell', confidence: 'Konfidenz', modelsTitle: 'KI-Modell-Ensemble', modelsActive: 'Modelle aktiv', ensemble: 'Ensemble Voting · Mehrheitsbeschluss' },
      sentiment: { badge: 'Markt-Sentiment-Kompass', title: 'Wo das Smart Money jetzt steht', subtitle: 'Live-Sentiment über 7 Sektoren. Fear & Greed Index in Echtzeit.' },
      riskRadar: { badge: 'Risiko-Radar', title: 'Ihr Portfolio im Sichtkreis', subtitle: '6-Achsen-Radar zeigt Volatilität, Sharpe, Drawdown und mehr — synchronisiert mit Ihrem Live-Portfolio.', score: 'Risikoscore', checks: 'Sicherheits-Checks' },
      decisionLog: { badge: 'KI-Entscheidungs-Log', title: 'Live-Logik unserer Algorithmen', subtitle: 'Sehen Sie in Echtzeit, wie unsere KI denkt — Trade für Trade, Begründung für Begründung.', awaiting: 'awaiting next signal' },
      orderFlow: { badge: 'Order-Flow-Heatmap', title: 'Wo Liquidität sich versteckt', subtitle: 'Bookmap-Style Visualisierung — sehen Sie Walls, Sweeps und institutionelle Aufträge in Echtzeit.', depth: 'Tiefe', levels: 'Ebenen', price: 'Preis', imbalance: 'Imbalance', bids: 'Bids', asks: 'Asks', update: 'Update' },
      holoCard: { badge: 'Premium Account', title: 'Ihre Elite-Mitgliedschaft', subtitle: 'Holographische Member Card mit Live-Portfolio-Daten. Bewegen Sie die Maus über die Karte.', balance: 'Verfügbares Guthaben', todayPnl: 'P&L Heute', trades: 'Trades', thisMonth: 'diesen Monat', winRate: 'Trefferquote', last30days: 'letzte 30 Tage', avgReturn: 'Ø Rendite', perTrade: 'pro Trade', maxDrawdown: 'Max Drawdown', upgradeTitle: 'Auf Elite upgraden', upgradeSub: 'Höhere Limits · DMA · Concierge' },
      backtest: { badge: 'Backtest Time-Machine', title: 'Was wäre wenn ... Sie früher gestartet hätten?', subtitle: 'Reisen Sie 5 Jahre zurück und sehen Sie, wie unsere KI Ihr Investment durch jeden Crash gebracht hätte.', invested: 'Investiert', value: 'Wert', profit: 'Profit', dragSlider: 'Slider bewegen — durch die Zeit reisen', amount: 'Investitionsbetrag', startNow: 'Jetzt durchstarten' },
      calc: { badge: 'Renditerechner', title: 'Berechnen Sie Ihre Zukunft', subtitle: 'Bewegen Sie die Slider — sehen Sie sofort, was Neuro Trading aus Ihrem Kapital macht.', investAmount: 'Investitionsbetrag', timeframe: 'Zeitraum', months: 'Monate', startValue: 'Startwert', endValue: 'Endwert', grossProfit: 'Bruttogewinn', netProfit: 'Nettogewinn', fees: 'Gebühren', basedOn: 'Basierend auf', winRate: 'Trefferquote', startNow: 'Jetzt loslegen' },
      compare: { badge: 'Direkter Vergleich', title: 'Wir vs. Konkurrenz', subtitle: 'Ehrlicher Vergleich der wichtigsten Features. Keine Marketing-Sprüche — nur Fakten.', feature: 'Funktion', totalScore: 'Gesamtbewertung' },
      tradeWall: { badge: 'Hall of Fame', title: 'Top-Trades unserer Mitglieder', subtitle: 'Anonymisierte Trades unserer Elite-Nutzer der letzten 30 Tage. Verifiziert durch BaFin-Aufzeichnungen.', profit: 'Realisierter Gewinn', asset: 'Asset', held: 'Haltedauer', note: 'Anonymisiert · BaFin-konform · Vergangene Performance ist kein Garant für Zukunft' },
      letter: { badge: 'Persönliche Nachricht', title: 'Ein Brief des Gründers', p1: 'Liebe Investorin, lieber Investor, vor sieben Jahren habe ich Goldman Sachs verlassen, weil ich an etwas Größeres glaubte: dass die Werkzeuge, die nur die größten Hedgefonds besitzen — Quant-Modelle, Direct Market Access, Echtzeit-Sentiment — auch jedem Einzelnen zur Verfügung stehen sollten.', p2: 'Heute, nach sieben Jahren Forschung am MIT und bei DeepMind, ist Neuro Trading AI Realität. 47 neuronale Netze, 312 Märkte, 96,7 % Trefferquote. Aber Zahlen sind nur ein Teil der Wahrheit.', p3: 'Die wahre Magie ist, was wir Menschen wie Ihnen ermöglichen: finanzielle Freiheit ohne Diplom in Quant Finance. Sicherheit, weil jeder Cent BaFin-reguliert verwahrt wird. Transparenz, weil Sie jeden Algorithmus, jede Entscheidung in Echtzeit sehen können.', p4: 'Wir sind kein Roboter. Wir sind ein Team von 38 Quants, Ingenieuren und Compliance-Experten in Frankfurt — und wir bauen die Plattform, die wir selbst nutzen würden.' }
  },

  EN: {
    nav: { start: 'Open Account', login: 'Sign In', performance: 'Performance', signals: 'AI Signals', monitors: 'Live Monitors', pricing: 'Pricing', reviews: 'Reviews', frankfurt: 'BaFin · Frankfurt' },
    hero: {
      badge: 'BaFin Regulated · ID 143892', live: 'LIVE',
      title: 'Institutional-Grade AI Trading',
      subtitle: "Europe's most powerful AI trading platform. 47 models, 312 markets, 96.7% win rate.",
      cta1: 'Open Account – Free', cta2: 'View Live Performance',
      stats: { winRate: 'Win Rate', profit: 'Profit Today', active: 'Active Trades' }
    },
    stats: { users: 'Active Investors', profit: 'Total Profit Generated', winrate: 'Avg. Win Rate', countries: 'Countries Served', title: 'Platform in Numbers' },
    globe: {
      badge: 'Global AI Trading Network', title: 'Live Market Connections Worldwide',
      subtitle: 'AI signals flow in real-time between 14 financial hubs across 6 continents.',
      live: 'LIVE', hubs: 'nodes online', online: 'NETWORK',
      statTrades: 'Trades today', statVolume: 'Volume 24 h', statHubs: 'Active hubs',
      streamTitle: 'Live Trade Stream', streamSub: 'Latest executions', engine: 'Engine'
    },
    portfolio: { title: 'Portfolio Simulation', subtitle: 'How a €10,000 investment would have evolved', neuro: 'Neuro Trading AI', benchmark: 'DAX Benchmark', initial: 'Initial Investment', current: 'Current Value', allTime: 'All-Time', day: 'Day' },
    monitors: {
      title: 'Real-Time Market Monitoring', subtitle: 'What our systems see in this exact second',
      realtimeBadge: 'Real-Time Intelligence',
      whaleTitle: 'Whale Tracker', whaleSubtitle: 'Institutional large trades (>$1M)', whaleVolume: 'Total Volume',
      heatmapTitle: 'Market Heatmap', heatmapSubtitle: '24h performance by sector',
      orderBookTitle: 'Order Book Depth', orderBookSubtitle: 'Real-time liquidity across 20 levels', size: 'Size',
      pulseTitle: 'AI Pulse', pulseSubtitle: 'Data points/sec · Models active · Latency', cpu: 'CPU', memory: 'MEMORY',
      leaderboardTitle: 'Top Performers (30 days)', leaderboardSubtitle: 'Anonymized leaderboard of verified users',
      bid: 'BID', ask: 'ASK', spread: 'Spread', mid: 'Mid Price',
      dataPoints: 'Data Points/s', latency: 'Latency', models: 'Models Active', gpus: 'GPUs Online', markets: 'Markets Watched', signals: 'Signals Today',
      profitMonth: 'Profit (30d)', roi: 'ROI', tier: 'Tier', rank: 'Rank', buyOrder: 'BUY', sellOrder: 'SELL', live: 'LIVE'
    },
    feed: { title: 'Live Trading Feed', asset: 'Asset', action: 'Action', profit: 'Profit/Loss', time: 'Time', live: 'LIVE', buy: 'BUY', sell: 'SELL' },
    howItWorks: { title: 'How It Works', step1: 'Market Analysis', step1Desc: 'AI scans 312 global markets in real-time.', step2: 'Signal Generation', step2Desc: '47 neural networks compute probabilities.', step3: 'Execution', step3Desc: 'Precise execution in milliseconds.', step4: 'Optimization', step4Desc: 'Continuous learning from every trade.' },
    compliance: { title: 'Security & Regulation', bafin: 'BaFin Regulated', bafinDesc: 'Fully regulated by the Federal Financial Supervisory Authority.', mifid: 'MiFID II Compliant', mifidDesc: 'Strict compliance with European financial guidelines.', ssl: 'SSL 256-bit', sslDesc: 'Military-grade encryption for all transactions.', iso: 'Certified Information Security Management System' },
    reviews: { title: 'Investor Voices', verified: 'Verified Investor', months: 'Months active', profit: 'Profit made' },
    pricing: {
      title: 'Transparent Pricing', starter: 'Starter', pro: 'Professional', elite: 'Elite',
      popular: 'Most Popular', month: '/month', cta: 'Choose Plan',
      starterFeatures: ['AI Basic Signals (1h delay)', 'Up to €5,000 portfolio size', 'Standard Support', '5 Trades per day'],
      proFeatures: ['Real-time AI Signals', 'Up to €50,000 portfolio size', 'Priority 24/7 Support', 'Unlimited Trades', 'Automated Execution', 'Advanced Analytics'],
      eliteFeatures: ['Institutional Grade API', 'Unlimited portfolio size', 'Dedicated Account Manager', 'Custom AI Strategy Tuning', 'Direct Market Access (DMA)', 'Tax Reporting Tool']
    },
    faq: {
      title: 'Frequently Asked Questions',
      items: [
        { q: 'How safe is my money with Neuro Trading AI?', a: 'Your deposits are protected up to €100,000 by the statutory deposit guarantee. We are fully regulated by BaFin and hold client funds in insolvency-protected escrow accounts at our German partner banks.' },
        { q: 'Do I need trading experience?', a: 'No. Our system is fully automated ("Hands-Free Trading"). The AI makes all decisions based on probability calculations in milliseconds.' },
        { q: 'What is the minimum deposit?', a: 'The minimum deposit is €250. However, we recommend starting with at least €1,000 so the AI compounding effect can work optimally.' },
        { q: 'Can I withdraw at any time?', a: 'Yes. Withdrawals are possible at any time and usually arrive at your reference account within 24 hours. There are no minimum holding periods.' },
        { q: 'How is the 96.7% win rate achieved?', a: 'The AI analyzes 312 global markets in parallel and detects patterns invisible to the human eye. Trades only execute when win probability exceeds 92%.' },
        { q: 'How does taxation work?', a: 'For German clients we automatically remit capital gains tax (incl. solidarity and church tax) to the tax office. You receive a clear annual tax statement.' },
        { q: 'Are there hidden fees?', a: 'No. You only pay your monthly subscription for the chosen tier. No issue surcharges, no order fees, no profit-sharing on our side.' },
        { q: 'Which markets does the AI trade?', a: 'Our algorithms trade primarily highly liquid markets: forex, major indices (DAX, S&P 500), selected blue-chip stocks and established cryptocurrencies.' }
      ]
    },
    contact: {
      title: 'Join the Elite', subtitle: 'Personal advisory by our compliance team',
      firstName: 'First Name', lastName: 'Last Name', email: 'Email', phone: 'Phone', country: 'Country', amount: 'Investment Amount', message: 'Message',
      submit: 'Request Advisory', success: 'Your request has been submitted. An advisor will contact you shortly.',
      successTitle: 'Request successful', newRequest: 'New request', selectPlaceholder: 'Please select ...',
      countries: { DE: 'Germany', AT: 'Austria', CH: 'Switzerland', OTHER: 'Other' },
      validation: { firstName: 'Please enter first name', lastName: 'Please enter last name', email: 'Invalid email address', country: 'Please select country' }
    },
    footer: {
      risk: 'Risk Warning: Trading financial instruments involves high risk and may not be suitable for all investors. Past performance is not a reliable indicator of future results.',
      rights: 'All rights reserved.', regulated: 'BaFin Regulated · ISO 27001 · SOC 2 Type II',
      tagline: "Europe's leading AI-driven trading platform. Institutional-grade technology for private investors.",
      bafinReg: 'BaFin Reg. No. 143892',
      platform: 'Platform', legal: 'Legal', aiTech: 'AI Technology', imprint: 'Imprint', privacy: 'Privacy', tos: 'Terms', risks: 'Risk Disclosure', priceModels: 'Pricing'
    },
    register: {
      title: 'Open Your Account', subtitle: 'Three steps to verified elite membership',
      step1: 'Personal Data', step2: 'Address & Investment', step3: 'Live Verification',
      firstName: 'First Name', lastName: 'Last Name', email: 'Email Address', phone: 'Phone Number', country: 'Country',
      dateOfBirth: 'Date of Birth', city: 'City', address: 'Street & House Number', postalCode: 'Postal Code',
      password: 'Password', passwordHint: 'Min. 8 characters, secure and unique',
      investmentAmount: 'Planned investment amount', investmentSelect: 'Please select',
      investmentRanges: ['€2,500 – €10,000', '€10,000 – €50,000', '€50,000 – €250,000', '€250,000 +'],
      next: 'Next', back: 'Back', submit: 'Start Verification', backHome: 'Back to home',
      consent: 'I accept the Terms, Privacy Policy and Risk Disclosure.',
      consentRequired: 'Please accept the terms.', emailExists: 'This email is already registered.', formError: 'Please check your inputs.'
    },
    kyc: {
      title: 'Live Verification', subtitle: 'Secure · Fast · BaFin & MiFID II compliant',
      welcome: 'Welcome, {name}', readyTitle: 'Ready to verify?',
      readyDesc: 'We need 3 live captures with your camera. No file uploads. Encrypted in transit, deleted after 7 days if rejected.',
      docTypeTitle: 'Which document would you like to use?', docId: 'ID Card', docPassport: 'Passport',
      stepFront: 'Front', stepBack: 'Back', stepFace: 'Face (Selfie)',
      cameraDenied: 'Camera access denied. Please allow access in your browser settings.',
      cameraNotFound: 'No camera found. Switch to mobile via QR code.',
      capturing: 'Capturing ...', capture: 'Capture', retake: 'Retake', next: 'Next',
      docFrontTitle: 'Front of Document', docFrontDesc: 'Hold your document steady in the frame. Ensure good lighting.',
      docBackTitle: 'Back of Document', docBackDesc: 'Flip the document. All text must be readable.',
      faceTitle: 'Face Verification', faceDesc: 'Look directly into the camera. No sunglasses, no headwear.',
      uploading: 'Uploading securely ...', submitTitle: 'All captures completed', submitDesc: 'Please review the captures and submit your verification.',
      submit: 'Submit Verification', doneTitle: 'Thank you!', doneDesc: 'Your application will be reviewed within 24 hours. Confirmation via email.',
      qrTitle: 'Continue on Mobile', qrDesc: 'Scan the code with your phone camera. Better mobile cameras simplify verification.',
      qrShow: 'Show QR code', qrHide: 'Hide QR code', qrFromMobile: 'You are verifying on mobile',
      sessionExpired: 'Session expired. Please register again.', sessionNotFound: 'Session not found.'
    },
    admin: {
      title: 'Compliance Dashboard', login: 'Sign In', passwordPlaceholder: 'Admin password', wrongPassword: 'Wrong password.', logout: 'Sign Out',
      pending: 'Pending', approved: 'Approved', rejected: 'Rejected', total: 'Total', filterAll: 'All', noUsers: 'No users',
      review: 'Review', approve: 'Approve', reject: 'Reject', rejectReason: 'Reason for rejection', rejectPlaceholder: 'e.g. document not readable, selfie blurry',
      confirm: 'Confirm', cancel: 'Cancel', kycComplete: 'KYC complete', kycPending: 'KYC pending',
      personalData: 'Personal Data', kycCaptures: 'KYC Captures', docFront: 'Document front', docBack: 'Document back', face: 'Selfie', backToList: 'Back to overview'
    },
    chatbot: {
      title: 'NEURO Assistant', subtitle: 'Live · AI powered', placeholder: 'Ask your question ...', send: 'Send',
      welcome: "Hi! I'm NEURO, your AI assistant. How can I help you today?",
      suggestions: ['How does the AI work?', 'What does an account cost?', 'How safe is my deposit?'],
      thinking: 'Typing ...', open: 'Ask a question', registerHint: 'Want to get started?', registerCta: 'Open Account Now'
    },
      counterBar: { users: 'active users', traded: 'traded (60s)', newToday: 'new today', bafin: 'BaFin · MiFID II · ISO 27001' },
      countryFeed: { opened: 'opened a', account: 'account', justNow: 'just now' },
      wsStatus: { connected: 'CONNECTED', exchanges: 'exchanges' },
      awards: { badge: 'Awards & Press', title: 'Recognized by industry leaders' },
      lto: { badge: 'Limited Offer', title: 'Elite Beta Program — only a few seats left', subtitle: 'Early access with lifetime pricing lock and personal onboarding manager.', onlyLeft: 'Only left', endsIn: 'Ends in', h: 'Hr', m: 'Min', s: 'Sec', cta: 'Secure my spot' },
      brain: { badge: 'AI Brain Visualization', title: 'How our 47 AI models think', subtitle: 'Live activity of the neural network. Each impulse = one market decision.', thinking: 'ACTIVE', neurons: 'neurons', decisions: 'decisions today', activeModel: 'Active Model', confidence: 'Confidence', modelsTitle: 'AI Model Ensemble', modelsActive: 'models active', ensemble: 'Ensemble Voting · Majority Rule' },
      sentiment: { badge: 'Market Sentiment Compass', title: 'Where smart money stands now', subtitle: 'Live sentiment across 7 sectors. Real-time Fear & Greed Index.' },
      riskRadar: { badge: 'Risk Radar', title: 'Your portfolio in sight', subtitle: '6-axis radar showing volatility, Sharpe, drawdown and more — synced with your live portfolio.', score: 'Risk Score', checks: 'Safety Checks' },
      decisionLog: { badge: 'AI Decision Log', title: 'Live logic of our algorithms', subtitle: 'See in real-time how our AI thinks — trade by trade, reason by reason.', awaiting: 'awaiting next signal' },
      orderFlow: { badge: 'Order Flow Heatmap', title: 'Where liquidity hides', subtitle: 'Bookmap-style visualization — see walls, sweeps and institutional orders in real-time.', depth: 'Depth', levels: 'levels', price: 'Price', imbalance: 'Imbalance', bids: 'Bids', asks: 'Asks', update: 'Update' },
      holoCard: { badge: 'Premium Account', title: 'Your Elite Membership', subtitle: 'Holographic member card with live portfolio data. Move your mouse over the card.', balance: 'Available Balance', todayPnl: 'P&L Today', trades: 'Trades', thisMonth: 'this month', winRate: 'Win Rate', last30days: 'last 30 days', avgReturn: 'Avg Return', perTrade: 'per trade', maxDrawdown: 'Max Drawdown', upgradeTitle: 'Upgrade to Elite', upgradeSub: 'Higher limits · DMA · Concierge' },
      backtest: { badge: 'Backtest Time-Machine', title: 'What if ... you had started earlier?', subtitle: 'Travel 5 years back and see how our AI would have brought your investment through every crash.', invested: 'Invested', value: 'Value', profit: 'Profit', dragSlider: 'Drag slider — travel through time', amount: 'Investment Amount', startNow: 'Start now' },
      calc: { badge: 'Returns Calculator', title: 'Calculate your future', subtitle: 'Move the sliders — instantly see what Neuro Trading makes from your capital.', investAmount: 'Investment Amount', timeframe: 'Timeframe', months: 'months', startValue: 'Start Value', endValue: 'End Value', grossProfit: 'Gross Profit', netProfit: 'Net Profit', fees: 'fees', basedOn: 'Based on', winRate: 'Win Rate', startNow: 'Start now' },
      compare: { badge: 'Direct Comparison', title: 'Us vs. Competition', subtitle: 'Honest comparison of key features. No marketing fluff — just facts.', feature: 'Feature', totalScore: 'Total Score' },
      tradeWall: { badge: 'Hall of Fame', title: 'Top trades by our members', subtitle: 'Anonymized trades by our elite users in the last 30 days. Verified via BaFin records.', profit: 'Realized Profit', asset: 'Asset', held: 'Held', note: 'Anonymized · BaFin compliant · Past performance is no guarantee of future results' },
      letter: { badge: 'Personal Message', title: "A letter from the founder", p1: 'Dear investor, seven years ago I left Goldman Sachs because I believed in something bigger: that the tools only the largest hedge funds possess — quant models, direct market access, real-time sentiment — should be available to everyone.', p2: 'Today, after seven years of research at MIT and DeepMind, Neuro Trading AI is reality. 47 neural networks, 312 markets, 96.7% win rate. But numbers are only part of the truth.', p3: "The real magic is what we enable for people like you: financial freedom without a degree in quant finance. Security, because every cent is held under BaFin regulation. Transparency, because you can see every algorithm, every decision in real-time.", p4: 'We are not a robot. We are a team of 38 quants, engineers and compliance experts in Frankfurt — and we are building the platform we would use ourselves.' }
  },

  IT: {
    nav: { start: 'Apri Conto', login: 'Accedi', performance: 'Performance', signals: 'Segnali IA', monitors: 'Monitor Live', pricing: 'Prezzi', reviews: 'Recensioni', frankfurt: 'BaFin · Francoforte' },
    hero: {
      badge: 'Regolamentato BaFin · ID 143892', live: 'LIVE',
      title: 'Trading IA di livello istituzionale',
      subtitle: 'La piattaforma di trading IA più potente in Europa. 47 modelli, 312 mercati, 96,7% di accuratezza.',
      cta1: 'Apri conto gratuito', cta2: 'Vedi performance live',
      stats: { winRate: 'Tasso di successo', profit: 'Profitto oggi', active: 'Trade attivi' }
    },
    stats: { users: 'Investitori attivi', profit: 'Profitto totale generato', winrate: 'Tasso medio di successo', countries: 'Paesi serviti', title: 'La piattaforma in numeri' },
    globe: {
      badge: 'Rete globale di trading IA', title: 'Connessioni di mercato live nel mondo',
      subtitle: 'I segnali IA fluiscono in tempo reale tra 14 centri finanziari su 6 continenti.',
      live: 'LIVE', hubs: 'nodi online', online: 'RETE',
      statTrades: 'Trade oggi', statVolume: 'Volume 24 h', statHubs: 'Hub attivi',
      streamTitle: 'Stream trade live', streamSub: 'Ultime esecuzioni', engine: 'Motore'
    },
    portfolio: { title: 'Simulazione portafoglio', subtitle: "Come si sarebbe evoluto un investimento di 10.000 €", neuro: 'Neuro Trading IA', benchmark: 'DAX Benchmark', initial: 'Capitale iniziale', current: 'Valore attuale', allTime: 'Totale', day: 'Giorno' },
    monitors: {
      title: 'Monitoraggio dei mercati in tempo reale', subtitle: 'Cosa vedono i nostri sistemi in questo istante',
      realtimeBadge: 'Intelligenza in tempo reale',
      whaleTitle: 'Whale Tracker', whaleSubtitle: 'Grandi operazioni istituzionali (>1 mln $)', whaleVolume: 'Volume totale',
      heatmapTitle: 'Heatmap di mercato', heatmapSubtitle: 'Performance 24h per settore',
      orderBookTitle: 'Profondità order book', orderBookSubtitle: 'Liquidità in tempo reale su 20 livelli', size: 'Dimensione',
      pulseTitle: 'Pulse IA', pulseSubtitle: 'Dati al secondo · Modelli attivi · Latenza', cpu: 'CPU', memory: 'MEMORIA',
      leaderboardTitle: 'Top performer (30 giorni)', leaderboardSubtitle: 'Classifica anonima di utenti verificati',
      bid: 'BID', ask: 'ASK', spread: 'Spread', mid: 'Prezzo medio',
      dataPoints: 'Dati/s', latency: 'Latenza', models: 'Modelli attivi', gpus: 'GPU online', markets: 'Mercati monitorati', signals: 'Segnali oggi',
      profitMonth: 'Profitto (30g)', roi: 'ROI', tier: 'Livello', rank: 'Posizione', buyOrder: 'COMPRA', sellOrder: 'VENDI', live: 'LIVE'
    },
    feed: { title: 'Live Trading Feed', asset: 'Asset', action: 'Azione', profit: 'Profitto/Perdita', time: 'Ora', live: 'LIVE', buy: 'COMPRA', sell: 'VENDI' },
    howItWorks: { title: 'Come funziona', step1: 'Analisi di mercato', step1Desc: "L'IA scansiona 312 mercati globali in tempo reale.", step2: 'Generazione segnali', step2Desc: '47 reti neurali calcolano le probabilità.', step3: 'Esecuzione', step3Desc: 'Esecuzione precisa in millisecondi.', step4: 'Ottimizzazione', step4Desc: 'Apprendimento continuo da ogni operazione.' },
    compliance: { title: 'Sicurezza e regolamentazione', bafin: 'Regolamentato BaFin', bafinDesc: "Pienamente regolamentato dall'Autorità federale di vigilanza finanziaria tedesca.", mifid: 'Conforme MiFID II', mifidDesc: 'Stretta conformità alle direttive finanziarie europee.', ssl: 'SSL 256-bit', sslDesc: 'Crittografia di livello militare per ogni transazione.', iso: 'Sistema di gestione della sicurezza delle informazioni certificato' },
    reviews: { title: 'Le voci degli investitori', verified: 'Investitore verificato', months: 'Mesi attivo', profit: 'Profitto realizzato' },
    pricing: {
      title: 'Prezzi trasparenti', starter: 'Starter', pro: 'Professional', elite: 'Elite',
      popular: 'Più popolare', month: '/mese', cta: 'Scegli piano',
      starterFeatures: ['Segnali IA base (ritardo 1h)', 'Portafoglio fino a 5.000 €', 'Supporto standard', '5 trade al giorno'],
      proFeatures: ['Segnali IA in tempo reale', 'Portafoglio fino a 50.000 €', 'Supporto prioritario 24/7', 'Trade illimitati', 'Esecuzione automatica', 'Analisi avanzate'],
      eliteFeatures: ['API di livello istituzionale', 'Portafoglio illimitato', 'Account manager dedicato', 'Strategia IA personalizzata', 'Direct Market Access (DMA)', 'Strumento di reporting fiscale']
    },
    faq: {
      title: 'Domande frequenti',
      items: [
        { q: 'Quanto sono al sicuro i miei soldi con Neuro Trading IA?', a: 'I tuoi depositi sono protetti fino a 100.000 € dalla garanzia legale sui depositi. Siamo pienamente regolamentati dalla BaFin e custodiamo i fondi dei clienti su conti fiduciari protetti dall\'insolvenza presso le nostre banche partner tedesche.' },
        { q: 'Devo avere esperienza di trading?', a: 'No. Il nostro sistema è completamente automatizzato ("Hands-Free Trading"). L\'IA prende tutte le decisioni basandosi su calcoli probabilistici in millisecondi.' },
        { q: 'Qual è il deposito minimo?', a: 'Il deposito minimo è di 250 €. Tuttavia consigliamo un capitale iniziale di almeno 1.000 € per sfruttare al meglio l\'effetto dell\'interesse composto dell\'IA.' },
        { q: 'Posso prelevare in qualsiasi momento?', a: 'Sì. I prelievi sono possibili in qualsiasi momento e di norma vengono accreditati sul tuo conto di riferimento entro 24 ore. Non ci sono periodi di vincolo.' },
        { q: 'Come si raggiunge il tasso di successo del 96,7 %?', a: "L'IA analizza 312 mercati globali in parallelo e riconosce schemi invisibili all'occhio umano. Le operazioni vengono eseguite solo quando la probabilità di successo supera il 92 %." },
        { q: 'Come funziona la fiscalità?', a: 'Per i clienti in Germania versiamo automaticamente l\'imposta sostitutiva (incl. solidarietà ed eventuale imposta ecclesiastica) all\'erario. A fine anno ricevi un riepilogo fiscale chiaro.' },
        { q: 'Ci sono costi nascosti?', a: 'No. Paghi solo il canone mensile del piano scelto. Nessun caricamento, nessuna commissione di ordine, nessuna partecipazione ai profitti.' },
        { q: 'Su quali mercati opera l\'IA?', a: 'I nostri algoritmi operano principalmente su mercati altamente liquidi: forex, indici principali (DAX, S&P 500), titoli blue-chip selezionati e criptovalute consolidate.' }
      ]
    },
    contact: {
      title: "Entra a far parte dell'élite", subtitle: 'Consulenza personale dal nostro team Compliance',
      firstName: 'Nome', lastName: 'Cognome', email: 'Email', phone: 'Telefono', country: 'Paese', amount: 'Importo investimento', message: 'Messaggio',
      submit: 'Richiedi consulenza', success: 'La tua richiesta è stata inviata. Un consulente ti contatterà a breve.',
      successTitle: 'Richiesta inviata', newRequest: 'Nuova richiesta', selectPlaceholder: 'Seleziona ...',
      countries: { DE: 'Germania', AT: 'Austria', CH: 'Svizzera', OTHER: 'Altro' },
      validation: { firstName: 'Inserisci il nome', lastName: 'Inserisci il cognome', email: 'Indirizzo email non valido', country: 'Seleziona il paese' }
    },
    footer: {
      risk: "Avviso di rischio: il trading di strumenti finanziari comporta un rischio elevato e potrebbe non essere adatto a tutti gli investitori. Le performance passate non sono un indicatore affidabile dei risultati futuri.",
      rights: 'Tutti i diritti riservati.', regulated: 'Regolamentato BaFin · ISO 27001 · SOC 2 Type II',
      tagline: 'La piattaforma di trading IA leader in Europa. Tecnologia di livello istituzionale per investitori privati.',
      bafinReg: 'BaFin Reg. n. 143892',
      platform: 'Piattaforma', legal: 'Note legali', aiTech: 'Tecnologia IA', imprint: 'Impressum', privacy: 'Privacy', tos: 'Condizioni', risks: 'Avvisi di rischio', priceModels: 'Prezzi'
    },
    register: {
      title: 'Apri il tuo conto', subtitle: 'Tre passi per diventare membro elite verificato',
      step1: 'Dati personali', step2: 'Indirizzo e investimento', step3: 'Verifica live',
      firstName: 'Nome', lastName: 'Cognome', email: 'Indirizzo email', phone: 'Numero di telefono', country: 'Paese',
      dateOfBirth: 'Data di nascita', city: 'Città', address: 'Via e numero civico', postalCode: 'CAP',
      password: 'Password', passwordHint: 'Almeno 8 caratteri, sicura e unica',
      investmentAmount: 'Importo previsto', investmentSelect: 'Seleziona',
      investmentRanges: ['2.500 € – 10.000 €', '10.000 € – 50.000 €', '50.000 € – 250.000 €', '250.000 € +'],
      next: 'Avanti', back: 'Indietro', submit: 'Avvia verifica', backHome: 'Torna alla home',
      consent: 'Accetto le condizioni, l\'informativa privacy e il documento sui rischi.',
      consentRequired: 'Accetta le condizioni.', emailExists: 'Email già registrata.', formError: 'Verifica i dati inseriti.'
    },
    kyc: {
      title: 'Verifica live', subtitle: 'Sicura · Veloce · Conforme BaFin e MiFID II',
      welcome: 'Benvenuto, {name}', readyTitle: 'Pronto per la verifica?',
      readyDesc: 'Servono 3 acquisizioni live con la tua fotocamera. Nessun caricamento di file. Tutto è cifrato in transito ed eliminato dopo 7 giorni in caso di esito negativo.',
      docTypeTitle: 'Quale documento vuoi usare?', docId: 'Carta d\'identità', docPassport: 'Passaporto',
      stepFront: 'Fronte', stepBack: 'Retro', stepFace: 'Volto (selfie)',
      cameraDenied: 'Accesso alla fotocamera negato. Consenti l\'accesso nelle impostazioni del browser.',
      cameraNotFound: 'Nessuna fotocamera trovata. Passa al cellulare tramite QR.',
      capturing: 'Acquisizione ...', capture: 'Acquisisci', retake: 'Riprova', next: 'Avanti',
      docFrontTitle: 'Fronte del documento', docFrontDesc: 'Tieni il documento fermo nel riquadro. Buona illuminazione.',
      docBackTitle: 'Retro del documento', docBackDesc: 'Gira il documento. Tutti i testi devono essere leggibili.',
      faceTitle: 'Verifica del volto', faceDesc: 'Guarda dritto in camera. Niente occhiali da sole o copricapo.',
      uploading: 'Caricamento sicuro ...', submitTitle: 'Acquisizioni completate', submitDesc: 'Controlla le acquisizioni e completa la verifica.',
      submit: 'Invia verifica', doneTitle: 'Grazie!', doneDesc: 'La tua richiesta sarà esaminata entro 24 ore. Riceverai una conferma via email.',
      qrTitle: 'Continua dal cellulare', qrDesc: 'Scansiona il codice con la fotocamera del telefono. Una fotocamera mobile migliore semplifica la verifica.',
      qrShow: 'Mostra QR', qrHide: 'Nascondi QR', qrFromMobile: 'Stai effettuando la verifica su mobile',
      sessionExpired: 'Sessione scaduta. Registrati di nuovo.', sessionNotFound: 'Sessione non trovata.'
    },
    admin: {
      title: 'Dashboard Compliance', login: 'Accedi', passwordPlaceholder: 'Password admin', wrongPassword: 'Password errata.', logout: 'Esci',
      pending: 'In attesa', approved: 'Approvato', rejected: 'Respinto', total: 'Totale', filterAll: 'Tutti', noUsers: 'Nessun utente',
      review: 'Verifica', approve: 'Approva', reject: 'Respingi', rejectReason: 'Motivo del rifiuto', rejectPlaceholder: 'es. documento non leggibile, selfie sfocato',
      confirm: 'Conferma', cancel: 'Annulla', kycComplete: 'KYC completato', kycPending: 'KYC in sospeso',
      personalData: 'Dati personali', kycCaptures: 'Acquisizioni KYC', docFront: 'Fronte documento', docBack: 'Retro documento', face: 'Selfie', backToList: 'Torna alla lista'
    },
    chatbot: {
      title: 'Assistente NEURO', subtitle: 'Live · IA', placeholder: 'Fai una domanda ...', send: 'Invia',
      welcome: 'Ciao! Sono NEURO, il tuo assistente IA. Come posso aiutarti oggi?',
      suggestions: ['Come funziona l\'IA?', 'Quanto costa un conto?', 'Quanto è sicuro il mio deposito?'],
      thinking: 'Sta scrivendo ...', open: 'Fai una domanda', registerHint: 'Vuoi iniziare?', registerCta: 'Apri conto ora'
    },
      counterBar: { users: 'active users', traded: 'traded (60s)', newToday: 'new today', bafin: 'BaFin · MiFID II · ISO 27001' },
      countryFeed: { opened: 'opened a', account: 'account', justNow: 'just now' },
      wsStatus: { connected: 'CONNECTED', exchanges: 'exchanges' },
      awards: { badge: 'Awards & Press', title: 'Recognized by industry leaders' },
      lto: { badge: 'Limited Offer', title: 'Elite Beta Program — only a few seats left', subtitle: 'Early access with lifetime pricing lock and personal onboarding manager.', onlyLeft: 'Only left', endsIn: 'Ends in', h: 'Hr', m: 'Min', s: 'Sec', cta: 'Secure my spot' },
      brain: { badge: 'AI Brain Visualization', title: 'How our 47 AI models think', subtitle: 'Live activity of the neural network. Each impulse = one market decision.', thinking: 'ACTIVE', neurons: 'neurons', decisions: 'decisions today', activeModel: 'Active Model', confidence: 'Confidence', modelsTitle: 'AI Model Ensemble', modelsActive: 'models active', ensemble: 'Ensemble Voting · Majority Rule' },
      sentiment: { badge: 'Market Sentiment Compass', title: 'Where smart money stands now', subtitle: 'Live sentiment across 7 sectors. Real-time Fear & Greed Index.' },
      riskRadar: { badge: 'Risk Radar', title: 'Your portfolio in sight', subtitle: '6-axis radar showing volatility, Sharpe, drawdown and more — synced with your live portfolio.', score: 'Risk Score', checks: 'Safety Checks' },
      decisionLog: { badge: 'AI Decision Log', title: 'Live logic of our algorithms', subtitle: 'See in real-time how our AI thinks — trade by trade, reason by reason.', awaiting: 'awaiting next signal' },
      orderFlow: { badge: 'Order Flow Heatmap', title: 'Where liquidity hides', subtitle: 'Bookmap-style visualization — see walls, sweeps and institutional orders in real-time.', depth: 'Depth', levels: 'levels', price: 'Price', imbalance: 'Imbalance', bids: 'Bids', asks: 'Asks', update: 'Update' },
      holoCard: { badge: 'Premium Account', title: 'Your Elite Membership', subtitle: 'Holographic member card with live portfolio data. Move your mouse over the card.', balance: 'Available Balance', todayPnl: 'P&L Today', trades: 'Trades', thisMonth: 'this month', winRate: 'Win Rate', last30days: 'last 30 days', avgReturn: 'Avg Return', perTrade: 'per trade', maxDrawdown: 'Max Drawdown', upgradeTitle: 'Upgrade to Elite', upgradeSub: 'Higher limits · DMA · Concierge' },
      backtest: { badge: 'Backtest Time-Machine', title: 'What if ... you had started earlier?', subtitle: 'Travel 5 years back and see how our AI would have brought your investment through every crash.', invested: 'Invested', value: 'Value', profit: 'Profit', dragSlider: 'Drag slider — travel through time', amount: 'Investment Amount', startNow: 'Start now' },
      calc: { badge: 'Returns Calculator', title: 'Calculate your future', subtitle: 'Move the sliders — instantly see what Neuro Trading makes from your capital.', investAmount: 'Investment Amount', timeframe: 'Timeframe', months: 'months', startValue: 'Start Value', endValue: 'End Value', grossProfit: 'Gross Profit', netProfit: 'Net Profit', fees: 'fees', basedOn: 'Based on', winRate: 'Win Rate', startNow: 'Start now' },
      compare: { badge: 'Direct Comparison', title: 'Us vs. Competition', subtitle: 'Honest comparison of key features. No marketing fluff — just facts.', feature: 'Feature', totalScore: 'Total Score' },
      tradeWall: { badge: 'Hall of Fame', title: 'Top trades by our members', subtitle: 'Anonymized trades by our elite users in the last 30 days. Verified via BaFin records.', profit: 'Realized Profit', asset: 'Asset', held: 'Held', note: 'Anonymized · BaFin compliant · Past performance is no guarantee of future results' },
      letter: { badge: 'Personal Message', title: "A letter from the founder", p1: 'Dear investor, seven years ago I left Goldman Sachs because I believed in something bigger: that the tools only the largest hedge funds possess — quant models, direct market access, real-time sentiment — should be available to everyone.', p2: 'Today, after seven years of research at MIT and DeepMind, Neuro Trading AI is reality. 47 neural networks, 312 markets, 96.7% win rate. But numbers are only part of the truth.', p3: "The real magic is what we enable for people like you: financial freedom without a degree in quant finance. Security, because every cent is held under BaFin regulation. Transparency, because you can see every algorithm, every decision in real-time.", p4: 'We are not a robot. We are a team of 38 quants, engineers and compliance experts in Frankfurt — and we are building the platform we would use ourselves.' }
  },

  FR: {
    nav: { start: 'Ouvrir un compte', login: 'Connexion', performance: 'Performance', signals: 'Signaux IA', monitors: 'Moniteurs Live', pricing: 'Prix', reviews: 'Avis', frankfurt: 'BaFin · Francfort' },
    hero: {
      badge: 'Régulé BaFin · ID 143892', live: 'LIVE',
      title: 'Trading IA de niveau institutionnel',
      subtitle: 'La plateforme de trading IA la plus puissante d\'Europe. 47 modèles, 312 marchés, 96,7 % de réussite.',
      cta1: 'Ouvrir un compte gratuit', cta2: 'Voir la performance live',
      stats: { winRate: 'Taux de réussite', profit: "Profit aujourd'hui", active: 'Trades actifs' }
    },
    stats: { users: 'Investisseurs actifs', profit: 'Profit total généré', winrate: 'Taux moyen de réussite', countries: 'Pays desservis', title: 'La plateforme en chiffres' },
    globe: {
      badge: 'Réseau mondial de trading IA', title: 'Connexions de marché en direct',
      subtitle: 'Les signaux IA circulent en temps réel entre 14 centres financiers sur 6 continents.',
      live: 'LIVE', hubs: 'nœuds en ligne', online: 'RÉSEAU',
      statTrades: "Trades aujourd'hui", statVolume: 'Volume 24 h', statHubs: 'Hubs actifs',
      streamTitle: 'Flux de trades en direct', streamSub: 'Dernières exécutions', engine: 'Moteur'
    },
    portfolio: { title: 'Simulation de portefeuille', subtitle: 'Comment un investissement de 10 000 € aurait évolué', neuro: 'Neuro Trading IA', benchmark: 'DAX Benchmark', initial: 'Capital initial', current: 'Valeur actuelle', allTime: 'Total', day: 'Jour' },
    monitors: {
      title: 'Surveillance des marchés en temps réel', subtitle: 'Ce que nos systèmes voient à cette seconde',
      realtimeBadge: 'Intelligence en temps réel',
      whaleTitle: 'Whale Tracker', whaleSubtitle: 'Grosses transactions institutionnelles (>1 M$)', whaleVolume: 'Volume total',
      heatmapTitle: 'Carte de chaleur du marché', heatmapSubtitle: 'Performance 24 h par secteur',
      orderBookTitle: 'Profondeur du carnet', orderBookSubtitle: 'Liquidité en temps réel sur 20 niveaux', size: 'Taille',
      pulseTitle: 'Pouls IA', pulseSubtitle: 'Données par seconde · Modèles actifs · Latence', cpu: 'CPU', memory: 'MÉMOIRE',
      leaderboardTitle: 'Top performeurs (30 jours)', leaderboardSubtitle: 'Classement anonyme des utilisateurs vérifiés',
      bid: 'BID', ask: 'ASK', spread: 'Écart', mid: 'Prix médian',
      dataPoints: 'Données/s', latency: 'Latence', models: 'Modèles actifs', gpus: 'GPU en ligne', markets: 'Marchés surveillés', signals: "Signaux aujourd'hui",
      profitMonth: 'Profit (30 j)', roi: 'ROI', tier: 'Niveau', rank: 'Rang', buyOrder: 'ACHAT', sellOrder: 'VENTE', live: 'LIVE'
    },
    feed: { title: 'Flux de trading live', asset: 'Actif', action: 'Action', profit: 'Profit/Perte', time: 'Heure', live: 'LIVE', buy: 'ACHAT', sell: 'VENTE' },
    howItWorks: { title: 'Comment ça marche', step1: 'Analyse de marché', step1Desc: "L'IA scanne 312 marchés mondiaux en temps réel.", step2: 'Génération de signaux', step2Desc: '47 réseaux neuronaux calculent les probabilités.', step3: 'Exécution', step3Desc: 'Exécution précise en millisecondes.', step4: 'Optimisation', step4Desc: 'Apprentissage continu à chaque trade.' },
    compliance: { title: 'Sécurité & régulation', bafin: 'Régulé BaFin', bafinDesc: 'Entièrement régulé par l\'autorité fédérale allemande de surveillance financière.', mifid: 'Conforme MiFID II', mifidDesc: 'Stricte conformité aux directives financières européennes.', ssl: 'SSL 256 bits', sslDesc: 'Chiffrement militaire pour toutes les transactions.', iso: 'Système certifié de gestion de la sécurité de l\'information' },
    reviews: { title: 'Voix des investisseurs', verified: 'Investisseur vérifié', months: 'Mois actif', profit: 'Profit réalisé' },
    pricing: {
      title: 'Tarifs transparents', starter: 'Starter', pro: 'Professional', elite: 'Elite',
      popular: 'Le plus populaire', month: '/mois', cta: 'Choisir le plan',
      starterFeatures: ['Signaux IA de base (délai 1 h)', "Portefeuille jusqu'à 5 000 €", 'Support standard', '5 trades par jour'],
      proFeatures: ['Signaux IA en temps réel', "Portefeuille jusqu'à 50 000 €", 'Support prioritaire 24/7', 'Trades illimités', 'Exécution automatique', 'Analytique avancée'],
      eliteFeatures: ['API de niveau institutionnel', 'Portefeuille illimité', 'Account Manager dédié', 'Stratégie IA sur mesure', 'Direct Market Access (DMA)', 'Outil de reporting fiscal']
    },
    faq: {
      title: 'Questions fréquentes',
      items: [
        { q: 'Mon argent est-il en sécurité chez Neuro Trading IA ?', a: 'Vos dépôts sont protégés jusqu\'à 100 000 € par la garantie légale des dépôts. Nous sommes entièrement régulés par la BaFin et conservons les fonds clients sur des comptes fiduciaires protégés en cas d\'insolvabilité auprès de nos banques partenaires allemandes.' },
        { q: 'Faut-il avoir de l\'expérience en trading ?', a: 'Non. Notre système est entièrement automatisé ("Hands-Free Trading"). L\'IA prend toutes les décisions sur la base de calculs de probabilités en millisecondes.' },
        { q: 'Quel est le dépôt minimum ?', a: 'Le dépôt minimum est de 250 €. Nous recommandons cependant un capital de départ d\'au moins 1 000 € pour profiter pleinement de l\'effet de capitalisation de l\'IA.' },
        { q: 'Puis-je retirer à tout moment ?', a: 'Oui. Les retraits sont possibles à tout moment et arrivent en général sur votre compte de référence sous 24 heures. Aucune période de blocage.' },
        { q: 'Comment est atteint le taux de réussite de 96,7 % ?', a: 'L\'IA analyse 312 marchés mondiaux en parallèle et détecte des schémas invisibles à l\'œil humain. Les trades ne sont exécutés que lorsque la probabilité de succès dépasse 92 %.' },
        { q: 'Comment fonctionne la fiscalité ?', a: 'Pour les clients allemands, nous reversons automatiquement l\'impôt sur les plus-values (avec solidarité et impôt ecclésiastique le cas échéant) au fisc. Vous recevez en fin d\'année un récapitulatif fiscal clair.' },
        { q: 'Y a-t-il des frais cachés ?', a: 'Non. Vous ne payez que l\'abonnement mensuel du plan choisi. Aucun droit d\'entrée, aucun frais d\'ordre, aucune participation aux bénéfices.' },
        { q: 'Sur quels marchés l\'IA opère-t-elle ?', a: 'Nos algorithmes opèrent principalement sur des marchés très liquides : forex, grands indices (DAX, S&P 500), actions blue-chip sélectionnées et cryptomonnaies établies.' }
      ]
    },
    contact: {
      title: "Rejoignez l'élite", subtitle: 'Conseil personnel par notre équipe Compliance',
      firstName: 'Prénom', lastName: 'Nom', email: 'E-mail', phone: 'Téléphone', country: 'Pays', amount: "Montant d'investissement", message: 'Message',
      submit: 'Demander un conseil', success: 'Votre demande a été envoyée. Un conseiller vous contactera sous peu.',
      successTitle: 'Demande envoyée', newRequest: 'Nouvelle demande', selectPlaceholder: 'Sélectionner ...',
      countries: { DE: 'Allemagne', AT: 'Autriche', CH: 'Suisse', OTHER: 'Autre' },
      validation: { firstName: 'Veuillez entrer le prénom', lastName: 'Veuillez entrer le nom', email: 'Adresse e-mail invalide', country: 'Veuillez choisir le pays' }
    },
    footer: {
      risk: "Avertissement sur les risques : le trading d'instruments financiers comporte un risque élevé et peut ne pas convenir à tous les investisseurs. Les performances passées ne sont pas un indicateur fiable des résultats futurs.",
      rights: 'Tous droits réservés.', regulated: 'Régulé BaFin · ISO 27001 · SOC 2 Type II',
      tagline: 'La plateforme de trading IA leader en Europe. Technologie de niveau institutionnel pour les investisseurs privés.',
      bafinReg: 'BaFin Reg. n° 143892',
      platform: 'Plateforme', legal: 'Mentions légales', aiTech: 'Technologie IA', imprint: 'Impressum', privacy: 'Confidentialité', tos: 'CGU', risks: 'Risques', priceModels: 'Tarifs'
    },
    register: {
      title: 'Ouvrir votre compte', subtitle: 'Trois étapes vers l\'adhésion élite vérifiée',
      step1: 'Données personnelles', step2: 'Adresse & investissement', step3: 'Vérification live',
      firstName: 'Prénom', lastName: 'Nom', email: 'Adresse e-mail', phone: 'Numéro de téléphone', country: 'Pays',
      dateOfBirth: 'Date de naissance', city: 'Ville', address: 'Rue & numéro', postalCode: 'Code postal',
      password: 'Mot de passe', passwordHint: '8 caractères minimum, sûr et unique',
      investmentAmount: 'Montant prévu', investmentSelect: 'Sélectionner',
      investmentRanges: ['2 500 € – 10 000 €', '10 000 € – 50 000 €', '50 000 € – 250 000 €', '250 000 € +'],
      next: 'Suivant', back: 'Retour', submit: 'Démarrer la vérification', backHome: "Retour à l'accueil",
      consent: "J'accepte les CGU, la politique de confidentialité et le document sur les risques.",
      consentRequired: 'Veuillez accepter les conditions.', emailExists: 'Cet e-mail est déjà enregistré.', formError: 'Veuillez vérifier vos saisies.'
    },
    kyc: {
      title: 'Vérification live', subtitle: 'Sécurisé · Rapide · Conforme BaFin & MiFID II',
      welcome: 'Bienvenue, {name}', readyTitle: 'Prêt à vérifier ?',
      readyDesc: 'Nous avons besoin de 3 prises live avec votre caméra. Aucun téléchargement de fichier. Chiffré pendant le transfert et supprimé après 7 jours en cas de refus.',
      docTypeTitle: 'Quel document souhaitez-vous utiliser ?', docId: "Carte d'identité", docPassport: 'Passeport',
      stepFront: 'Recto', stepBack: 'Verso', stepFace: 'Visage (selfie)',
      cameraDenied: "Accès caméra refusé. Autorisez l'accès dans les paramètres du navigateur.",
      cameraNotFound: 'Aucune caméra trouvée. Passez sur mobile via le QR code.',
      capturing: 'Capture ...', capture: 'Capturer', retake: 'Reprendre', next: 'Suivant',
      docFrontTitle: 'Recto du document', docFrontDesc: 'Maintenez le document immobile dans le cadre. Bonne lumière.',
      docBackTitle: 'Verso du document', docBackDesc: 'Retournez le document. Tous les textes doivent être lisibles.',
      faceTitle: 'Vérification du visage', faceDesc: 'Regardez directement la caméra. Pas de lunettes de soleil ni de couvre-chef.',
      uploading: 'Envoi sécurisé ...', submitTitle: 'Toutes les captures réalisées', submitDesc: 'Vérifiez les captures et soumettez la vérification.',
      submit: 'Soumettre la vérification', doneTitle: 'Merci !', doneDesc: 'Votre demande sera examinée sous 24 heures. Confirmation par e-mail.',
      qrTitle: 'Continuer sur mobile', qrDesc: 'Scannez le code avec votre téléphone. Une meilleure caméra mobile facilite la vérification.',
      qrShow: 'Afficher le QR', qrHide: 'Masquer le QR', qrFromMobile: 'Vous vérifiez sur mobile',
      sessionExpired: 'Session expirée. Veuillez vous réinscrire.', sessionNotFound: 'Session introuvable.'
    },
    admin: {
      title: 'Tableau de bord Compliance', login: 'Connexion', passwordPlaceholder: 'Mot de passe admin', wrongPassword: 'Mot de passe incorrect.', logout: 'Déconnexion',
      pending: 'En attente', approved: 'Approuvé', rejected: 'Refusé', total: 'Total', filterAll: 'Tous', noUsers: 'Aucun utilisateur',
      review: 'Examiner', approve: 'Approuver', reject: 'Refuser', rejectReason: 'Motif du refus', rejectPlaceholder: 'ex. document illisible, selfie flou',
      confirm: 'Confirmer', cancel: 'Annuler', kycComplete: 'KYC terminé', kycPending: 'KYC en attente',
      personalData: 'Données personnelles', kycCaptures: 'Captures KYC', docFront: 'Recto du document', docBack: 'Verso du document', face: 'Selfie', backToList: 'Retour à la liste'
    },
    chatbot: {
      title: 'Assistant NEURO', subtitle: 'Live · IA', placeholder: 'Posez votre question ...', send: 'Envoyer',
      welcome: 'Bonjour ! Je suis NEURO, votre assistant IA. Comment puis-je vous aider aujourd\'hui ?',
      suggestions: ['Comment fonctionne l\'IA ?', 'Combien coûte un compte ?', 'Mon dépôt est-il en sécurité ?'],
      thinking: 'Réponse ...', open: 'Poser une question', registerHint: 'Envie de commencer ?', registerCta: 'Ouvrir un compte'
    },
      counterBar: { users: 'active users', traded: 'traded (60s)', newToday: 'new today', bafin: 'BaFin · MiFID II · ISO 27001' },
      countryFeed: { opened: 'opened a', account: 'account', justNow: 'just now' },
      wsStatus: { connected: 'CONNECTED', exchanges: 'exchanges' },
      awards: { badge: 'Awards & Press', title: 'Recognized by industry leaders' },
      lto: { badge: 'Limited Offer', title: 'Elite Beta Program — only a few seats left', subtitle: 'Early access with lifetime pricing lock and personal onboarding manager.', onlyLeft: 'Only left', endsIn: 'Ends in', h: 'Hr', m: 'Min', s: 'Sec', cta: 'Secure my spot' },
      brain: { badge: 'AI Brain Visualization', title: 'How our 47 AI models think', subtitle: 'Live activity of the neural network. Each impulse = one market decision.', thinking: 'ACTIVE', neurons: 'neurons', decisions: 'decisions today', activeModel: 'Active Model', confidence: 'Confidence', modelsTitle: 'AI Model Ensemble', modelsActive: 'models active', ensemble: 'Ensemble Voting · Majority Rule' },
      sentiment: { badge: 'Market Sentiment Compass', title: 'Where smart money stands now', subtitle: 'Live sentiment across 7 sectors. Real-time Fear & Greed Index.' },
      riskRadar: { badge: 'Risk Radar', title: 'Your portfolio in sight', subtitle: '6-axis radar showing volatility, Sharpe, drawdown and more — synced with your live portfolio.', score: 'Risk Score', checks: 'Safety Checks' },
      decisionLog: { badge: 'AI Decision Log', title: 'Live logic of our algorithms', subtitle: 'See in real-time how our AI thinks — trade by trade, reason by reason.', awaiting: 'awaiting next signal' },
      orderFlow: { badge: 'Order Flow Heatmap', title: 'Where liquidity hides', subtitle: 'Bookmap-style visualization — see walls, sweeps and institutional orders in real-time.', depth: 'Depth', levels: 'levels', price: 'Price', imbalance: 'Imbalance', bids: 'Bids', asks: 'Asks', update: 'Update' },
      holoCard: { badge: 'Premium Account', title: 'Your Elite Membership', subtitle: 'Holographic member card with live portfolio data. Move your mouse over the card.', balance: 'Available Balance', todayPnl: 'P&L Today', trades: 'Trades', thisMonth: 'this month', winRate: 'Win Rate', last30days: 'last 30 days', avgReturn: 'Avg Return', perTrade: 'per trade', maxDrawdown: 'Max Drawdown', upgradeTitle: 'Upgrade to Elite', upgradeSub: 'Higher limits · DMA · Concierge' },
      backtest: { badge: 'Backtest Time-Machine', title: 'What if ... you had started earlier?', subtitle: 'Travel 5 years back and see how our AI would have brought your investment through every crash.', invested: 'Invested', value: 'Value', profit: 'Profit', dragSlider: 'Drag slider — travel through time', amount: 'Investment Amount', startNow: 'Start now' },
      calc: { badge: 'Returns Calculator', title: 'Calculate your future', subtitle: 'Move the sliders — instantly see what Neuro Trading makes from your capital.', investAmount: 'Investment Amount', timeframe: 'Timeframe', months: 'months', startValue: 'Start Value', endValue: 'End Value', grossProfit: 'Gross Profit', netProfit: 'Net Profit', fees: 'fees', basedOn: 'Based on', winRate: 'Win Rate', startNow: 'Start now' },
      compare: { badge: 'Direct Comparison', title: 'Us vs. Competition', subtitle: 'Honest comparison of key features. No marketing fluff — just facts.', feature: 'Feature', totalScore: 'Total Score' },
      tradeWall: { badge: 'Hall of Fame', title: 'Top trades by our members', subtitle: 'Anonymized trades by our elite users in the last 30 days. Verified via BaFin records.', profit: 'Realized Profit', asset: 'Asset', held: 'Held', note: 'Anonymized · BaFin compliant · Past performance is no guarantee of future results' },
      letter: { badge: 'Personal Message', title: "A letter from the founder", p1: 'Dear investor, seven years ago I left Goldman Sachs because I believed in something bigger: that the tools only the largest hedge funds possess — quant models, direct market access, real-time sentiment — should be available to everyone.', p2: 'Today, after seven years of research at MIT and DeepMind, Neuro Trading AI is reality. 47 neural networks, 312 markets, 96.7% win rate. But numbers are only part of the truth.', p3: "The real magic is what we enable for people like you: financial freedom without a degree in quant finance. Security, because every cent is held under BaFin regulation. Transparency, because you can see every algorithm, every decision in real-time.", p4: 'We are not a robot. We are a team of 38 quants, engineers and compliance experts in Frankfurt — and we are building the platform we would use ourselves.' }
  },

  SV: {
    nav: { start: 'Öppna konto', login: 'Logga in', performance: 'Prestanda', signals: 'AI-signaler', monitors: 'Live-monitorer', pricing: 'Priser', reviews: 'Recensioner', frankfurt: 'BaFin · Frankfurt' },
    hero: {
      badge: 'BaFin-reglerad · ID 143892', live: 'LIVE',
      title: 'AI-handel på institutionell nivå',
      subtitle: 'Europas mest kraftfulla AI-handelsplattform. 47 modeller, 312 marknader, 96,7 % träffsäkerhet.',
      cta1: 'Öppna gratis konto', cta2: 'Se live-prestanda',
      stats: { winRate: 'Träffsäkerhet', profit: 'Vinst idag', active: 'Aktiva trades' }
    },
    stats: { users: 'Aktiva investerare', profit: 'Total genererad vinst', winrate: 'Snitt-träffsäkerhet', countries: 'Länder', title: 'Plattformen i siffror' },
    globe: {
      badge: 'Globalt AI-handelsnätverk', title: 'Live marknadsanslutningar världen över',
      subtitle: 'AI-signaler flödar i realtid mellan 14 finanscentrum på 6 kontinenter.',
      live: 'LIVE', hubs: 'noder online', online: 'NÄTVERK',
      statTrades: 'Trades idag', statVolume: 'Volym 24 h', statHubs: 'Aktiva hubbar',
      streamTitle: 'Live-flöde av trades', streamSub: 'Senaste utföranden', engine: 'Motor'
    },
    portfolio: { title: 'Portföljsimulering', subtitle: 'Så hade en investering på 10 000 € utvecklats', neuro: 'Neuro Trading AI', benchmark: 'DAX Benchmark', initial: 'Startkapital', current: 'Aktuellt värde', allTime: 'Totalt', day: 'Dag' },
    monitors: {
      title: 'Marknadsövervakning i realtid', subtitle: 'Vad våra system ser i denna sekund',
      realtimeBadge: 'Realtids-intelligens',
      whaleTitle: 'Whale Tracker', whaleSubtitle: 'Stora institutionella affärer (>1 MUSD)', whaleVolume: 'Total volym',
      heatmapTitle: 'Marknads-heatmap', heatmapSubtitle: '24h prestanda per sektor',
      orderBookTitle: 'Orderbokens djup', orderBookSubtitle: 'Realtidslikviditet på 20 nivåer', size: 'Storlek',
      pulseTitle: 'AI-puls', pulseSubtitle: 'Datapunkter/s · Aktiva modeller · Latens', cpu: 'CPU', memory: 'MINNE',
      leaderboardTitle: 'Toppresterare (30 dagar)', leaderboardSubtitle: 'Anonym topplista över verifierade användare',
      bid: 'BID', ask: 'ASK', spread: 'Spread', mid: 'Mittpris',
      dataPoints: 'Datapunkter/s', latency: 'Latens', models: 'Aktiva modeller', gpus: 'GPU online', markets: 'Bevakade marknader', signals: 'Signaler idag',
      profitMonth: 'Vinst (30d)', roi: 'ROI', tier: 'Nivå', rank: 'Plats', buyOrder: 'KÖP', sellOrder: 'SÄLJ', live: 'LIVE'
    },
    feed: { title: 'Live trading-flöde', asset: 'Tillgång', action: 'Åtgärd', profit: 'Vinst/Förlust', time: 'Tid', live: 'LIVE', buy: 'KÖP', sell: 'SÄLJ' },
    howItWorks: { title: 'Så fungerar det', step1: 'Marknadsanalys', step1Desc: 'AI:n skannar 312 globala marknader i realtid.', step2: 'Signalgenerering', step2Desc: '47 neurala nät beräknar sannolikheter.', step3: 'Utförande', step3Desc: 'Precist utförande på millisekunder.', step4: 'Optimering', step4Desc: 'Kontinuerligt lärande från varje trade.' },
    compliance: { title: 'Säkerhet & reglering', bafin: 'BaFin-reglerad', bafinDesc: 'Helt reglerad av tyska finansinspektionen.', mifid: 'MiFID II-kompatibel', mifidDesc: 'Strikt efterlevnad av europeiska finansriktlinjer.', ssl: 'SSL 256-bit', sslDesc: 'Militär kryptering för alla transaktioner.', iso: 'Certifierat ledningssystem för informationssäkerhet' },
    reviews: { title: 'Investerarröster', verified: 'Verifierad investerare', months: 'Månader aktiv', profit: 'Uppnådd vinst' },
    pricing: {
      title: 'Transparenta priser', starter: 'Starter', pro: 'Professional', elite: 'Elite',
      popular: 'Mest populär', month: '/månad', cta: 'Välj plan',
      starterFeatures: ['AI-bassignaler (1 h fördröjning)', 'Portfölj upp till 5 000 €', 'Standardsupport', '5 trades per dag'],
      proFeatures: ['AI-signaler i realtid', 'Portfölj upp till 50 000 €', 'Prioriterad 24/7-support', 'Obegränsade trades', 'Automatisk exekvering', 'Avancerad analys'],
      eliteFeatures: ['API på institutionell nivå', 'Obegränsad portföljstorlek', 'Dedikerad account manager', 'Skräddarsydd AI-strategi', 'Direct Market Access (DMA)', 'Verktyg för skatterapportering']
    },
    faq: {
      title: 'Vanliga frågor',
      items: [
        { q: 'Hur säkra är mina pengar hos Neuro Trading AI?', a: 'Dina insättningar skyddas upp till 100 000 € av den lagstadgade insättningsgarantin. Vi är fullt reglerade av BaFin och förvarar kundmedel på insolvensskyddade förvaringskonton hos våra tyska partnerbanker.' },
        { q: 'Behöver jag erfarenhet av trading?', a: 'Nej. Vårt system är helt automatiserat ("Hands-Free Trading"). AI:n fattar alla beslut baserat på sannolikhetsberäkningar på millisekunder.' },
        { q: 'Vad är minsta insättning?', a: 'Minsta insättning är 250 €. Vi rekommenderar dock minst 1 000 € som startkapital för att AI:ns ränta-på-ränta-effekt ska kunna verka optimalt.' },
        { q: 'Kan jag ta ut pengar när som helst?', a: 'Ja. Uttag är möjliga när som helst och kommer normalt fram till ditt referenskonto inom 24 timmar. Inga bindningstider.' },
        { q: 'Hur uppnås träffsäkerheten på 96,7 %?', a: 'AI:n analyserar 312 globala marknader parallellt och upptäcker mönster som är osynliga för det mänskliga ögat. Trades utförs endast när vinstsannolikheten överstiger 92 %.' },
        { q: 'Hur fungerar skatten?', a: 'För kunder i Tyskland betalar vi automatiskt kapitalskatt (inkl. solidaritets- och ev. kyrkoskatt) till skattemyndigheten. Du får ett tydligt skatteintyg vid årets slut.' },
        { q: 'Finns det dolda avgifter?', a: 'Nej. Du betalar bara den månatliga prenumerationen för din valda nivå. Inga emissionsavgifter, inga orderavgifter och ingen vinstdelning från oss.' },
        { q: 'Vilka marknader handlar AI:n på?', a: 'Våra algoritmer handlar främst på högt likvida marknader: forex, stora index (DAX, S&P 500), utvalda blue-chip-aktier och etablerade kryptovalutor.' }
      ]
    },
    contact: {
      title: 'Bli en del av eliten', subtitle: 'Personlig rådgivning från vårt Compliance-team',
      firstName: 'Förnamn', lastName: 'Efternamn', email: 'E-post', phone: 'Telefon', country: 'Land', amount: 'Investeringsbelopp', message: 'Meddelande',
      submit: 'Begär rådgivning', success: 'Din förfrågan har skickats. En rådgivare kontaktar dig inom kort.',
      successTitle: 'Förfrågan skickad', newRequest: 'Ny förfrågan', selectPlaceholder: 'Välj ...',
      countries: { DE: 'Tyskland', AT: 'Österrike', CH: 'Schweiz', OTHER: 'Annat' },
      validation: { firstName: 'Ange förnamn', lastName: 'Ange efternamn', email: 'Ogiltig e-postadress', country: 'Välj land' }
    },
    footer: {
      risk: 'Riskvarning: Handel med finansiella instrument innebär hög risk och passar inte alla investerare. Tidigare avkastning är ingen tillförlitlig indikation på framtida resultat.',
      rights: 'Alla rättigheter förbehållna.', regulated: 'BaFin-reglerad · ISO 27001 · SOC 2 Type II',
      tagline: 'Europas ledande AI-drivna handelsplattform. Teknik på institutionell nivå för privata investerare.',
      bafinReg: 'BaFin Reg. nr 143892',
      platform: 'Plattform', legal: 'Juridik', aiTech: 'AI-teknik', imprint: 'Impressum', privacy: 'Integritet', tos: 'Villkor', risks: 'Riskinformation', priceModels: 'Priser'
    },
    register: {
      title: 'Öppna ditt konto', subtitle: 'Tre steg till verifierat elitmedlemskap',
      step1: 'Personuppgifter', step2: 'Adress & investering', step3: 'Live-verifiering',
      firstName: 'Förnamn', lastName: 'Efternamn', email: 'E-postadress', phone: 'Telefonnummer', country: 'Land',
      dateOfBirth: 'Födelsedatum', city: 'Stad', address: 'Gata & nummer', postalCode: 'Postnummer',
      password: 'Lösenord', passwordHint: 'Minst 8 tecken, säkert och unikt',
      investmentAmount: 'Planerat investeringsbelopp', investmentSelect: 'Välj',
      investmentRanges: ['2 500 € – 10 000 €', '10 000 € – 50 000 €', '50 000 € – 250 000 €', '250 000 € +'],
      next: 'Nästa', back: 'Tillbaka', submit: 'Starta verifiering', backHome: 'Tillbaka till startsidan',
      consent: 'Jag accepterar villkor, integritetspolicy och riskinformation.',
      consentRequired: 'Vänligen acceptera villkoren.', emailExists: 'E-postadressen är redan registrerad.', formError: 'Kontrollera dina uppgifter.'
    },
    kyc: {
      title: 'Live-verifiering', subtitle: 'Säker · Snabb · BaFin & MiFID II',
      welcome: 'Välkommen, {name}', readyTitle: 'Redo att verifiera?',
      readyDesc: 'Vi behöver 3 live-bilder med din kamera. Inga filuppladdningar. Krypterad överföring, raderas efter 7 dagar vid avslag.',
      docTypeTitle: 'Vilket dokument vill du använda?', docId: 'ID-kort', docPassport: 'Pass',
      stepFront: 'Framsida', stepBack: 'Baksida', stepFace: 'Ansikte (selfie)',
      cameraDenied: 'Kameraåtkomst nekad. Tillåt åtkomst i webbläsarens inställningar.',
      cameraNotFound: 'Ingen kamera hittades. Byt till mobil via QR-kod.',
      capturing: 'Tar bild ...', capture: 'Ta bild', retake: 'Ta om', next: 'Nästa',
      docFrontTitle: 'Dokumentets framsida', docFrontDesc: 'Håll dokumentet stilla i ramen. Bra ljus.',
      docBackTitle: 'Dokumentets baksida', docBackDesc: 'Vänd dokumentet. All text måste vara läsbar.',
      faceTitle: 'Ansiktsverifiering', faceDesc: 'Titta rakt in i kameran. Inga solglasögon eller huvudbonad.',
      uploading: 'Säker uppladdning ...', submitTitle: 'Alla bilder tagna', submitDesc: 'Granska bilderna och slutför verifieringen.',
      submit: 'Skicka verifiering', doneTitle: 'Tack!', doneDesc: 'Din ansökan granskas inom 24 timmar. Bekräftelse via e-post.',
      qrTitle: 'Fortsätt på mobilen', qrDesc: 'Skanna koden med mobilens kamera. Bättre mobilkamera underlättar.',
      qrShow: 'Visa QR-kod', qrHide: 'Dölj QR-kod', qrFromMobile: 'Du verifierar på mobil',
      sessionExpired: 'Sessionen har gått ut. Registrera dig igen.', sessionNotFound: 'Session hittades inte.'
    },
    admin: {
      title: 'Compliance-instrumentpanel', login: 'Logga in', passwordPlaceholder: 'Admin-lösenord', wrongPassword: 'Fel lösenord.', logout: 'Logga ut',
      pending: 'Väntande', approved: 'Godkänd', rejected: 'Avvisad', total: 'Totalt', filterAll: 'Alla', noUsers: 'Inga användare',
      review: 'Granska', approve: 'Godkänn', reject: 'Avvisa', rejectReason: 'Avvisningsorsak', rejectPlaceholder: 't.ex. dokument oläsligt, selfie suddig',
      confirm: 'Bekräfta', cancel: 'Avbryt', kycComplete: 'KYC klar', kycPending: 'KYC pågår',
      personalData: 'Personuppgifter', kycCaptures: 'KYC-bilder', docFront: 'Dokumentets framsida', docBack: 'Dokumentets baksida', face: 'Selfie', backToList: 'Tillbaka till listan'
    },
    chatbot: {
      title: 'NEURO-assistent', subtitle: 'Live · AI', placeholder: 'Ställ din fråga ...', send: 'Skicka',
      welcome: 'Hej! Jag är NEURO, din AI-assistent. Hur kan jag hjälpa dig idag?',
      suggestions: ['Hur fungerar AI:n?', 'Vad kostar ett konto?', 'Hur säker är min insättning?'],
      thinking: 'Skriver ...', open: 'Ställ en fråga', registerHint: 'Vill du komma igång?', registerCta: 'Öppna konto nu'
    },
      counterBar: { users: 'active users', traded: 'traded (60s)', newToday: 'new today', bafin: 'BaFin · MiFID II · ISO 27001' },
      countryFeed: { opened: 'opened a', account: 'account', justNow: 'just now' },
      wsStatus: { connected: 'CONNECTED', exchanges: 'exchanges' },
      awards: { badge: 'Awards & Press', title: 'Recognized by industry leaders' },
      lto: { badge: 'Limited Offer', title: 'Elite Beta Program — only a few seats left', subtitle: 'Early access with lifetime pricing lock and personal onboarding manager.', onlyLeft: 'Only left', endsIn: 'Ends in', h: 'Hr', m: 'Min', s: 'Sec', cta: 'Secure my spot' },
      brain: { badge: 'AI Brain Visualization', title: 'How our 47 AI models think', subtitle: 'Live activity of the neural network. Each impulse = one market decision.', thinking: 'ACTIVE', neurons: 'neurons', decisions: 'decisions today', activeModel: 'Active Model', confidence: 'Confidence', modelsTitle: 'AI Model Ensemble', modelsActive: 'models active', ensemble: 'Ensemble Voting · Majority Rule' },
      sentiment: { badge: 'Market Sentiment Compass', title: 'Where smart money stands now', subtitle: 'Live sentiment across 7 sectors. Real-time Fear & Greed Index.' },
      riskRadar: { badge: 'Risk Radar', title: 'Your portfolio in sight', subtitle: '6-axis radar showing volatility, Sharpe, drawdown and more — synced with your live portfolio.', score: 'Risk Score', checks: 'Safety Checks' },
      decisionLog: { badge: 'AI Decision Log', title: 'Live logic of our algorithms', subtitle: 'See in real-time how our AI thinks — trade by trade, reason by reason.', awaiting: 'awaiting next signal' },
      orderFlow: { badge: 'Order Flow Heatmap', title: 'Where liquidity hides', subtitle: 'Bookmap-style visualization — see walls, sweeps and institutional orders in real-time.', depth: 'Depth', levels: 'levels', price: 'Price', imbalance: 'Imbalance', bids: 'Bids', asks: 'Asks', update: 'Update' },
      holoCard: { badge: 'Premium Account', title: 'Your Elite Membership', subtitle: 'Holographic member card with live portfolio data. Move your mouse over the card.', balance: 'Available Balance', todayPnl: 'P&L Today', trades: 'Trades', thisMonth: 'this month', winRate: 'Win Rate', last30days: 'last 30 days', avgReturn: 'Avg Return', perTrade: 'per trade', maxDrawdown: 'Max Drawdown', upgradeTitle: 'Upgrade to Elite', upgradeSub: 'Higher limits · DMA · Concierge' },
      backtest: { badge: 'Backtest Time-Machine', title: 'What if ... you had started earlier?', subtitle: 'Travel 5 years back and see how our AI would have brought your investment through every crash.', invested: 'Invested', value: 'Value', profit: 'Profit', dragSlider: 'Drag slider — travel through time', amount: 'Investment Amount', startNow: 'Start now' },
      calc: { badge: 'Returns Calculator', title: 'Calculate your future', subtitle: 'Move the sliders — instantly see what Neuro Trading makes from your capital.', investAmount: 'Investment Amount', timeframe: 'Timeframe', months: 'months', startValue: 'Start Value', endValue: 'End Value', grossProfit: 'Gross Profit', netProfit: 'Net Profit', fees: 'fees', basedOn: 'Based on', winRate: 'Win Rate', startNow: 'Start now' },
      compare: { badge: 'Direct Comparison', title: 'Us vs. Competition', subtitle: 'Honest comparison of key features. No marketing fluff — just facts.', feature: 'Feature', totalScore: 'Total Score' },
      tradeWall: { badge: 'Hall of Fame', title: 'Top trades by our members', subtitle: 'Anonymized trades by our elite users in the last 30 days. Verified via BaFin records.', profit: 'Realized Profit', asset: 'Asset', held: 'Held', note: 'Anonymized · BaFin compliant · Past performance is no guarantee of future results' },
      letter: { badge: 'Personal Message', title: "A letter from the founder", p1: 'Dear investor, seven years ago I left Goldman Sachs because I believed in something bigger: that the tools only the largest hedge funds possess — quant models, direct market access, real-time sentiment — should be available to everyone.', p2: 'Today, after seven years of research at MIT and DeepMind, Neuro Trading AI is reality. 47 neural networks, 312 markets, 96.7% win rate. But numbers are only part of the truth.', p3: "The real magic is what we enable for people like you: financial freedom without a degree in quant finance. Security, because every cent is held under BaFin regulation. Transparency, because you can see every algorithm, every decision in real-time.", p4: 'We are not a robot. We are a team of 38 quants, engineers and compliance experts in Frankfurt — and we are building the platform we would use ourselves.' }
  },

  ES: {
    nav: { start: 'Abrir cuenta', login: 'Acceder', performance: 'Rendimiento', signals: 'Señales IA', monitors: 'Monitores Live', pricing: 'Precios', reviews: 'Reseñas', frankfurt: 'BaFin · Fráncfort' },
    hero: {
      badge: 'Regulado por BaFin · ID 143892', live: 'LIVE',
      title: 'Trading IA de nivel institucional',
      subtitle: 'La plataforma de trading IA más potente de Europa. 47 modelos, 312 mercados, 96,7 % de aciertos.',
      cta1: 'Abrir cuenta gratis', cta2: 'Ver rendimiento en vivo',
      stats: { winRate: 'Tasa de aciertos', profit: 'Beneficio hoy', active: 'Operaciones activas' }
    },
    stats: { users: 'Inversores activos', profit: 'Beneficio total generado', winrate: 'Tasa media de aciertos', countries: 'Países', title: 'La plataforma en cifras' },
    globe: {
      badge: 'Red global de trading IA', title: 'Conexiones de mercado en vivo en todo el mundo',
      subtitle: 'Las señales de IA fluyen en tiempo real entre 14 centros financieros en 6 continentes.',
      live: 'LIVE', hubs: 'nodos en línea', online: 'RED',
      statTrades: 'Operaciones hoy', statVolume: 'Volumen 24 h', statHubs: 'Hubs activos',
      streamTitle: 'Flujo de operaciones en vivo', streamSub: 'Últimas ejecuciones', engine: 'Motor'
    },
    portfolio: { title: 'Simulación de cartera', subtitle: 'Cómo habría evolucionado una inversión de 10.000 €', neuro: 'Neuro Trading IA', benchmark: 'DAX Benchmark', initial: 'Capital inicial', current: 'Valor actual', allTime: 'Total', day: 'Día' },
    monitors: {
      title: 'Vigilancia de mercados en tiempo real', subtitle: 'Lo que nuestros sistemas ven en este segundo',
      realtimeBadge: 'Inteligencia en tiempo real',
      whaleTitle: 'Whale Tracker', whaleSubtitle: 'Grandes operaciones institucionales (>1 M$)', whaleVolume: 'Volumen total',
      heatmapTitle: 'Mapa de calor del mercado', heatmapSubtitle: 'Rendimiento 24 h por sector',
      orderBookTitle: 'Profundidad del libro de órdenes', orderBookSubtitle: 'Liquidez en tiempo real en 20 niveles', size: 'Tamaño',
      pulseTitle: 'Pulso IA', pulseSubtitle: 'Datos por segundo · Modelos activos · Latencia', cpu: 'CPU', memory: 'MEMORIA',
      leaderboardTitle: 'Mejores (30 días)', leaderboardSubtitle: 'Clasificación anónima de usuarios verificados',
      bid: 'BID', ask: 'ASK', spread: 'Spread', mid: 'Precio medio',
      dataPoints: 'Datos/s', latency: 'Latencia', models: 'Modelos activos', gpus: 'GPU en línea', markets: 'Mercados monitoreados', signals: 'Señales hoy',
      profitMonth: 'Beneficio (30 d)', roi: 'ROI', tier: 'Nivel', rank: 'Puesto', buyOrder: 'COMPRA', sellOrder: 'VENTA', live: 'LIVE'
    },
    feed: { title: 'Flujo de trading en vivo', asset: 'Activo', action: 'Acción', profit: 'Beneficio/Pérdida', time: 'Hora', live: 'LIVE', buy: 'COMPRA', sell: 'VENTA' },
    howItWorks: { title: 'Cómo funciona', step1: 'Análisis de mercado', step1Desc: 'La IA escanea 312 mercados globales en tiempo real.', step2: 'Generación de señales', step2Desc: '47 redes neuronales calculan probabilidades.', step3: 'Ejecución', step3Desc: 'Ejecución precisa en milisegundos.', step4: 'Optimización', step4Desc: 'Aprendizaje continuo en cada operación.' },
    compliance: { title: 'Seguridad y regulación', bafin: 'Regulado por BaFin', bafinDesc: 'Totalmente regulado por la Autoridad Federal de Supervisión Financiera de Alemania.', mifid: 'Conforme con MiFID II', mifidDesc: 'Cumplimiento estricto de las directrices financieras europeas.', ssl: 'SSL 256-bit', sslDesc: 'Cifrado militar para todas las transacciones.', iso: 'Sistema de gestión de seguridad de la información certificado' },
    reviews: { title: 'Voces de los inversores', verified: 'Inversor verificado', months: 'Meses activo', profit: 'Beneficio obtenido' },
    pricing: {
      title: 'Precios transparentes', starter: 'Starter', pro: 'Professional', elite: 'Elite',
      popular: 'Más popular', month: '/mes', cta: 'Elegir plan',
      starterFeatures: ['Señales IA básicas (retraso 1 h)', 'Cartera hasta 5.000 €', 'Soporte estándar', '5 operaciones diarias'],
      proFeatures: ['Señales IA en tiempo real', 'Cartera hasta 50.000 €', 'Soporte prioritario 24/7', 'Operaciones ilimitadas', 'Ejecución automática', 'Analítica avanzada'],
      eliteFeatures: ['API de nivel institucional', 'Cartera ilimitada', 'Account manager dedicado', 'Estrategia IA personalizada', 'Direct Market Access (DMA)', 'Herramienta de informes fiscales']
    },
    faq: {
      title: 'Preguntas frecuentes',
      items: [
        { q: '¿Qué seguridad tiene mi dinero en Neuro Trading IA?', a: 'Tus depósitos están protegidos hasta 100.000 € por la garantía legal. Estamos plenamente regulados por BaFin y custodiamos los fondos de clientes en cuentas fiduciarias protegidas frente a insolvencia en nuestros bancos socios alemanes.' },
        { q: '¿Necesito experiencia en trading?', a: 'No. Nuestro sistema está totalmente automatizado ("Hands-Free Trading"). La IA toma todas las decisiones basadas en cálculos de probabilidad en milisegundos.' },
        { q: '¿Cuál es el depósito mínimo?', a: 'El depósito mínimo es de 250 €. Recomendamos partir de al menos 1.000 € para aprovechar el efecto del interés compuesto de la IA.' },
        { q: '¿Puedo retirar en cualquier momento?', a: 'Sí. Los retiros son posibles en cualquier momento y normalmente llegan a tu cuenta de referencia en 24 horas. Sin periodos de bloqueo.' },
        { q: '¿Cómo se alcanza el 96,7 % de aciertos?', a: 'La IA analiza 312 mercados globales en paralelo y detecta patrones invisibles al ojo humano. Solo se ejecutan operaciones cuando la probabilidad supera el 92 %.' },
        { q: '¿Cómo funciona la fiscalidad?', a: 'Para clientes alemanes, retenemos automáticamente el impuesto sobre las plusvalías (incl. solidario y eclesiástico si procede) y lo entregamos a Hacienda. Recibirás un certificado fiscal claro al final del año.' },
        { q: '¿Hay comisiones ocultas?', a: 'No. Solo pagas la cuota mensual del nivel elegido. Sin comisiones de entrada, sin comisiones por orden y sin participación en beneficios por nuestra parte.' },
        { q: '¿En qué mercados opera la IA?', a: 'Nuestros algoritmos operan principalmente en mercados muy líquidos: forex, índices principales (DAX, S&P 500), blue-chips seleccionados y criptomonedas establecidas.' }
      ]
    },
    contact: {
      title: 'Únete a la élite', subtitle: 'Asesoría personal de nuestro equipo de Compliance',
      firstName: 'Nombre', lastName: 'Apellido', email: 'Correo', phone: 'Teléfono', country: 'País', amount: 'Importe de inversión', message: 'Mensaje',
      submit: 'Solicitar asesoría', success: 'Tu solicitud se ha enviado. Un asesor te contactará en breve.',
      successTitle: 'Solicitud enviada', newRequest: 'Nueva solicitud', selectPlaceholder: 'Selecciona ...',
      countries: { DE: 'Alemania', AT: 'Austria', CH: 'Suiza', OTHER: 'Otro' },
      validation: { firstName: 'Introduce el nombre', lastName: 'Introduce el apellido', email: 'Correo no válido', country: 'Selecciona el país' }
    },
    footer: {
      risk: 'Aviso de riesgo: el trading de instrumentos financieros conlleva un riesgo elevado y puede no ser adecuado para todos los inversores. Los resultados pasados no son un indicador fiable de los futuros.',
      rights: 'Todos los derechos reservados.', regulated: 'Regulado por BaFin · ISO 27001 · SOC 2 Type II',
      tagline: 'La plataforma de trading IA líder en Europa. Tecnología de nivel institucional para inversores privados.',
      bafinReg: 'BaFin Reg. nº 143892',
      platform: 'Plataforma', legal: 'Aviso legal', aiTech: 'Tecnología IA', imprint: 'Impressum', privacy: 'Privacidad', tos: 'Términos', risks: 'Riesgos', priceModels: 'Precios'
    },
    register: {
      title: 'Abre tu cuenta', subtitle: 'Tres pasos hacia la membresía elite verificada',
      step1: 'Datos personales', step2: 'Dirección e inversión', step3: 'Verificación en vivo',
      firstName: 'Nombre', lastName: 'Apellido', email: 'Correo electrónico', phone: 'Teléfono', country: 'País',
      dateOfBirth: 'Fecha de nacimiento', city: 'Ciudad', address: 'Calle y número', postalCode: 'Código postal',
      password: 'Contraseña', passwordHint: 'Al menos 8 caracteres, segura y única',
      investmentAmount: 'Importe previsto', investmentSelect: 'Selecciona',
      investmentRanges: ['2.500 € – 10.000 €', '10.000 € – 50.000 €', '50.000 € – 250.000 €', '250.000 € +'],
      next: 'Siguiente', back: 'Atrás', submit: 'Iniciar verificación', backHome: 'Volver al inicio',
      consent: 'Acepto los términos, la política de privacidad y el documento de riesgos.',
      consentRequired: 'Acepta las condiciones.', emailExists: 'Este correo ya está registrado.', formError: 'Revisa los datos.'
    },
    kyc: {
      title: 'Verificación en vivo', subtitle: 'Segura · Rápida · BaFin & MiFID II',
      welcome: 'Bienvenido, {name}', readyTitle: '¿Listo para verificar?',
      readyDesc: 'Necesitamos 3 capturas en vivo con tu cámara. Sin subida de archivos. Cifrado en tránsito y eliminado a los 7 días si se rechaza.',
      docTypeTitle: '¿Qué documento quieres usar?', docId: 'DNI', docPassport: 'Pasaporte',
      stepFront: 'Frontal', stepBack: 'Reverso', stepFace: 'Cara (selfie)',
      cameraDenied: 'Acceso a la cámara denegado. Permítelo en la configuración del navegador.',
      cameraNotFound: 'No se encontró cámara. Cambia al móvil con código QR.',
      capturing: 'Capturando ...', capture: 'Capturar', retake: 'Reintentar', next: 'Siguiente',
      docFrontTitle: 'Frontal del documento', docFrontDesc: 'Mantén el documento firme en el marco. Buena iluminación.',
      docBackTitle: 'Reverso del documento', docBackDesc: 'Da la vuelta al documento. Todos los textos legibles.',
      faceTitle: 'Verificación facial', faceDesc: 'Mira directamente a la cámara. Sin gafas de sol ni gorros.',
      uploading: 'Subiendo de forma segura ...', submitTitle: 'Capturas completadas', submitDesc: 'Revisa las capturas y completa la verificación.',
      submit: 'Enviar verificación', doneTitle: '¡Gracias!', doneDesc: 'Tu solicitud se revisará en 24 horas. Confirmación por correo.',
      qrTitle: 'Continuar en el móvil', qrDesc: 'Escanea el código con la cámara del teléfono. Una mejor cámara móvil facilita la verificación.',
      qrShow: 'Mostrar QR', qrHide: 'Ocultar QR', qrFromMobile: 'Estás verificando en el móvil',
      sessionExpired: 'Sesión expirada. Vuelve a registrarte.', sessionNotFound: 'Sesión no encontrada.'
    },
    admin: {
      title: 'Panel de Compliance', login: 'Acceder', passwordPlaceholder: 'Contraseña admin', wrongPassword: 'Contraseña incorrecta.', logout: 'Salir',
      pending: 'Pendiente', approved: 'Aprobado', rejected: 'Rechazado', total: 'Total', filterAll: 'Todos', noUsers: 'Sin usuarios',
      review: 'Revisar', approve: 'Aprobar', reject: 'Rechazar', rejectReason: 'Motivo del rechazo', rejectPlaceholder: 'p. ej. documento ilegible, selfie borrosa',
      confirm: 'Confirmar', cancel: 'Cancelar', kycComplete: 'KYC completado', kycPending: 'KYC pendiente',
      personalData: 'Datos personales', kycCaptures: 'Capturas KYC', docFront: 'Frontal documento', docBack: 'Reverso documento', face: 'Selfie', backToList: 'Volver a la lista'
    },
    chatbot: {
      title: 'Asistente NEURO', subtitle: 'Live · IA', placeholder: 'Escribe tu pregunta ...', send: 'Enviar',
      welcome: '¡Hola! Soy NEURO, tu asistente IA. ¿En qué puedo ayudarte hoy?',
      suggestions: ['¿Cómo funciona la IA?', '¿Cuánto cuesta una cuenta?', '¿Es seguro mi depósito?'],
      thinking: 'Escribiendo ...', open: 'Hacer una pregunta', registerHint: '¿Quieres empezar?', registerCta: 'Abrir cuenta ya'
    },
      counterBar: { users: 'active users', traded: 'traded (60s)', newToday: 'new today', bafin: 'BaFin · MiFID II · ISO 27001' },
      countryFeed: { opened: 'opened a', account: 'account', justNow: 'just now' },
      wsStatus: { connected: 'CONNECTED', exchanges: 'exchanges' },
      awards: { badge: 'Awards & Press', title: 'Recognized by industry leaders' },
      lto: { badge: 'Limited Offer', title: 'Elite Beta Program — only a few seats left', subtitle: 'Early access with lifetime pricing lock and personal onboarding manager.', onlyLeft: 'Only left', endsIn: 'Ends in', h: 'Hr', m: 'Min', s: 'Sec', cta: 'Secure my spot' },
      brain: { badge: 'AI Brain Visualization', title: 'How our 47 AI models think', subtitle: 'Live activity of the neural network. Each impulse = one market decision.', thinking: 'ACTIVE', neurons: 'neurons', decisions: 'decisions today', activeModel: 'Active Model', confidence: 'Confidence', modelsTitle: 'AI Model Ensemble', modelsActive: 'models active', ensemble: 'Ensemble Voting · Majority Rule' },
      sentiment: { badge: 'Market Sentiment Compass', title: 'Where smart money stands now', subtitle: 'Live sentiment across 7 sectors. Real-time Fear & Greed Index.' },
      riskRadar: { badge: 'Risk Radar', title: 'Your portfolio in sight', subtitle: '6-axis radar showing volatility, Sharpe, drawdown and more — synced with your live portfolio.', score: 'Risk Score', checks: 'Safety Checks' },
      decisionLog: { badge: 'AI Decision Log', title: 'Live logic of our algorithms', subtitle: 'See in real-time how our AI thinks — trade by trade, reason by reason.', awaiting: 'awaiting next signal' },
      orderFlow: { badge: 'Order Flow Heatmap', title: 'Where liquidity hides', subtitle: 'Bookmap-style visualization — see walls, sweeps and institutional orders in real-time.', depth: 'Depth', levels: 'levels', price: 'Price', imbalance: 'Imbalance', bids: 'Bids', asks: 'Asks', update: 'Update' },
      holoCard: { badge: 'Premium Account', title: 'Your Elite Membership', subtitle: 'Holographic member card with live portfolio data. Move your mouse over the card.', balance: 'Available Balance', todayPnl: 'P&L Today', trades: 'Trades', thisMonth: 'this month', winRate: 'Win Rate', last30days: 'last 30 days', avgReturn: 'Avg Return', perTrade: 'per trade', maxDrawdown: 'Max Drawdown', upgradeTitle: 'Upgrade to Elite', upgradeSub: 'Higher limits · DMA · Concierge' },
      backtest: { badge: 'Backtest Time-Machine', title: 'What if ... you had started earlier?', subtitle: 'Travel 5 years back and see how our AI would have brought your investment through every crash.', invested: 'Invested', value: 'Value', profit: 'Profit', dragSlider: 'Drag slider — travel through time', amount: 'Investment Amount', startNow: 'Start now' },
      calc: { badge: 'Returns Calculator', title: 'Calculate your future', subtitle: 'Move the sliders — instantly see what Neuro Trading makes from your capital.', investAmount: 'Investment Amount', timeframe: 'Timeframe', months: 'months', startValue: 'Start Value', endValue: 'End Value', grossProfit: 'Gross Profit', netProfit: 'Net Profit', fees: 'fees', basedOn: 'Based on', winRate: 'Win Rate', startNow: 'Start now' },
      compare: { badge: 'Direct Comparison', title: 'Us vs. Competition', subtitle: 'Honest comparison of key features. No marketing fluff — just facts.', feature: 'Feature', totalScore: 'Total Score' },
      tradeWall: { badge: 'Hall of Fame', title: 'Top trades by our members', subtitle: 'Anonymized trades by our elite users in the last 30 days. Verified via BaFin records.', profit: 'Realized Profit', asset: 'Asset', held: 'Held', note: 'Anonymized · BaFin compliant · Past performance is no guarantee of future results' },
      letter: { badge: 'Personal Message', title: "A letter from the founder", p1: 'Dear investor, seven years ago I left Goldman Sachs because I believed in something bigger: that the tools only the largest hedge funds possess — quant models, direct market access, real-time sentiment — should be available to everyone.', p2: 'Today, after seven years of research at MIT and DeepMind, Neuro Trading AI is reality. 47 neural networks, 312 markets, 96.7% win rate. But numbers are only part of the truth.', p3: "The real magic is what we enable for people like you: financial freedom without a degree in quant finance. Security, because every cent is held under BaFin regulation. Transparency, because you can see every algorithm, every decision in real-time.", p4: 'We are not a robot. We are a team of 38 quants, engineers and compliance experts in Frankfurt — and we are building the platform we would use ourselves.' }
  },

  UK: {
    nav: { start: 'Відкрити рахунок', login: 'Увійти', performance: 'Результати', signals: 'AI-сигнали', monitors: 'Live-монітори', pricing: 'Тарифи', reviews: 'Відгуки', frankfurt: 'BaFin · Франкфурт' },
    hero: {
      badge: 'Регулюється BaFin · ID 143892', live: 'LIVE',
      title: 'AI-трейдинг інституційного рівня',
      subtitle: 'Найпотужніша AI-платформа для трейдингу в Європі. 47 моделей, 312 ринків, 96,7 % успішних угод.',
      cta1: 'Відкрити рахунок безкоштовно', cta2: 'Дивитись результати в реальному часі',
      stats: { winRate: 'Успішність', profit: 'Прибуток сьогодні', active: 'Активні угоди' }
    },
    stats: { users: 'Активні інвестори', profit: 'Загальний прибуток', winrate: 'Сер. успішність', countries: 'Країни', title: 'Платформа в цифрах' },
    globe: {
      badge: 'Глобальна AI-мережа трейдингу', title: 'Live-зв\'язки ринків по всьому світу',
      subtitle: 'AI-сигнали проходять у реальному часі між 14 фінансовими центрами на 6 континентах.',
      live: 'LIVE', hubs: 'вузлів онлайн', online: 'МЕРЕЖА',
      statTrades: 'Угод сьогодні', statVolume: 'Об\'єм 24 год', statHubs: 'Активні хаби',
      streamTitle: 'Live-стрім угод', streamSub: 'Останні виконання', engine: 'Двигун'
    },
    portfolio: { title: 'Симуляція портфеля', subtitle: 'Як би розвинулась інвестиція 10 000 €', neuro: 'Neuro Trading AI', benchmark: 'DAX Benchmark', initial: 'Початковий капітал', current: 'Поточна вартість', allTime: 'За весь час', day: 'День' },
    monitors: {
      title: 'Моніторинг ринків у реальному часі', subtitle: 'Що бачать наші системи цієї секунди',
      realtimeBadge: 'Інтелект у реальному часі',
      whaleTitle: 'Whale Tracker', whaleSubtitle: 'Великі інституційні угоди (>1 млн $)', whaleVolume: 'Загальний об\'єм',
      heatmapTitle: 'Теплова карта ринку', heatmapSubtitle: 'Динаміка 24 год за секторами',
      orderBookTitle: 'Глибина ордербука', orderBookSubtitle: 'Ліквідність у реальному часі на 20 рівнях', size: 'Розмір',
      pulseTitle: 'AI-пульс', pulseSubtitle: 'Точок даних/с · Активні моделі · Затримка', cpu: 'CPU', memory: 'ПАМ\'ЯТЬ',
      leaderboardTitle: 'Топ-трейдери (30 днів)', leaderboardSubtitle: 'Анонімний рейтинг верифікованих користувачів',
      bid: 'BID', ask: 'ASK', spread: 'Спред', mid: 'Сер. ціна',
      dataPoints: 'Точок даних/с', latency: 'Затримка', models: 'Активні моделі', gpus: 'GPU онлайн', markets: 'Ринків під наглядом', signals: 'Сигналів сьогодні',
      profitMonth: 'Прибуток (30 д)', roi: 'ROI', tier: 'Рівень', rank: 'Місце', buyOrder: 'КУПІВЛЯ', sellOrder: 'ПРОДАЖ', live: 'LIVE'
    },
    feed: { title: 'Live-стрічка трейдів', asset: 'Актив', action: 'Дія', profit: 'Прибуток/Збиток', time: 'Час', live: 'LIVE', buy: 'КУПІВЛЯ', sell: 'ПРОДАЖ' },
    howItWorks: { title: 'Як це працює', step1: 'Аналіз ринку', step1Desc: 'AI сканує 312 глобальних ринків у реальному часі.', step2: 'Генерація сигналів', step2Desc: '47 нейромереж обчислюють імовірності.', step3: 'Виконання', step3Desc: 'Точне виконання за мілісекунди.', step4: 'Оптимізація', step4Desc: 'Безперервне навчання з кожної угоди.' },
    compliance: { title: 'Безпека та регуляція', bafin: 'Регулюється BaFin', bafinDesc: 'Повністю регулюється Федеральним управлінням фінансового нагляду Німеччини.', mifid: 'Відповідає MiFID II', mifidDesc: 'Сувора відповідність європейським фінансовим директивам.', ssl: 'SSL 256-біт', sslDesc: 'Шифрування військового рівня для всіх транзакцій.', iso: 'Сертифікована система управління інформаційною безпекою' },
    reviews: { title: 'Голоси інвесторів', verified: 'Верифікований інвестор', months: 'Місяців активний', profit: 'Отриманий прибуток' },
    pricing: {
      title: 'Прозорі тарифи', starter: 'Starter', pro: 'Professional', elite: 'Elite',
      popular: 'Найпопулярніший', month: '/міс.', cta: 'Обрати план',
      starterFeatures: ['Базові AI-сигнали (затримка 1 год)', 'Портфель до 5 000 €', 'Стандартна підтримка', '5 угод на день'],
      proFeatures: ['AI-сигнали в реальному часі', 'Портфель до 50 000 €', 'Пріоритетна підтримка 24/7', 'Необмежені угоди', 'Автоматичне виконання', 'Розширена аналітика'],
      eliteFeatures: ['API інституційного рівня', 'Необмежений портфель', 'Персональний account manager', 'Індивідуальна AI-стратегія', 'Direct Market Access (DMA)', 'Інструмент податкової звітності']
    },
    faq: {
      title: 'Поширені запитання',
      items: [
        { q: 'Наскільки безпечні мої кошти у Neuro Trading AI?', a: 'Ваші депозити захищені до 100 000 € законодавчою гарантією вкладів. Ми повністю регулюємось BaFin та зберігаємо клієнтські кошти на захищених від банкрутства довірчих рахунках у наших німецьких банках-партнерах.' },
        { q: 'Чи потрібен досвід трейдингу?', a: 'Ні. Наша система повністю автоматизована ("Hands-Free Trading"). AI приймає всі рішення на основі ймовірнісних розрахунків за мілісекунди.' },
        { q: 'Який мінімальний депозит?', a: 'Мінімальний депозит — 250 €. Однак рекомендуємо стартовий капітал від 1 000 €, щоб ефект складних відсотків AI працював оптимально.' },
        { q: 'Чи можу я виводити кошти будь-коли?', a: 'Так. Виведення доступне у будь-який час і зазвичай надходить на ваш рахунок протягом 24 годин. Без періодів блокування.' },
        { q: 'Як досягається успішність 96,7 %?', a: 'AI аналізує 312 глобальних ринків паралельно та виявляє патерни, невидимі людському оку. Угоди виконуються лише за ймовірності успіху понад 92 %.' },
        { q: 'Як це працює з податками?', a: 'Для клієнтів у Німеччині ми автоматично перераховуємо податок на капітал (з солідарним та, за потреби, церковним) до фіскальної служби. На кінець року ви отримуєте чітку податкову довідку.' },
        { q: 'Чи є приховані комісії?', a: 'Ні. Ви платите лише місячну підписку обраного рівня. Без комісій за вхід, без комісій за ордер і без участі у прибутках з нашого боку.' },
        { q: 'На яких ринках працює AI?', a: 'Наші алгоритми працюють переважно на високоліквідних ринках: forex, основні індекси (DAX, S&P 500), обрані blue-chip акції та визнані криптовалюти.' }
      ]
    },
    contact: {
      title: 'Приєднуйтесь до еліти', subtitle: 'Персональна консультація від нашої команди Compliance',
      firstName: 'Ім\'я', lastName: 'Прізвище', email: 'Email', phone: 'Телефон', country: 'Країна', amount: 'Сума інвестиції', message: 'Повідомлення',
      submit: 'Запросити консультацію', success: 'Ваш запит надіслано. Консультант зв\'яжеться з вами найближчим часом.',
      successTitle: 'Запит надіслано', newRequest: 'Новий запит', selectPlaceholder: 'Оберіть ...',
      countries: { DE: 'Німеччина', AT: 'Австрія', CH: 'Швейцарія', OTHER: 'Інше' },
      validation: { firstName: 'Введіть ім\'я', lastName: 'Введіть прізвище', email: 'Невірний email', country: 'Оберіть країну' }
    },
    footer: {
      risk: 'Попередження про ризик: торгівля фінансовими інструментами пов\'язана з високим ризиком і може не підходити всім інвесторам. Минулі результати не є надійним індикатором майбутніх.',
      rights: 'Усі права захищено.', regulated: 'BaFin · ISO 27001 · SOC 2 Type II',
      tagline: 'Європейська лідируюча AI-платформа для трейдингу. Технології інституційного рівня для приватних інвесторів.',
      bafinReg: 'BaFin Reg. № 143892',
      platform: 'Платформа', legal: 'Юридична інформація', aiTech: 'AI-технологія', imprint: 'Imprint', privacy: 'Приватність', tos: 'Умови', risks: 'Ризики', priceModels: 'Тарифи'
    },
    register: {
      title: 'Відкрийте рахунок', subtitle: 'Три кроки до верифікованого elite-членства',
      step1: 'Особисті дані', step2: 'Адреса та інвестиція', step3: 'Live-верифікація',
      firstName: 'Ім\'я', lastName: 'Прізвище', email: 'Email-адреса', phone: 'Номер телефону', country: 'Країна',
      dateOfBirth: 'Дата народження', city: 'Місто', address: 'Вулиця та номер будинку', postalCode: 'Поштовий індекс',
      password: 'Пароль', passwordHint: 'Мінімум 8 символів, надійний та унікальний',
      investmentAmount: 'Запланована сума', investmentSelect: 'Оберіть',
      investmentRanges: ['2 500 € – 10 000 €', '10 000 € – 50 000 €', '50 000 € – 250 000 €', '250 000 € +'],
      next: 'Далі', back: 'Назад', submit: 'Розпочати верифікацію', backHome: 'Повернутися на головну',
      consent: 'Я приймаю умови, політику конфіденційності та документ про ризики.',
      consentRequired: 'Прийміть умови.', emailExists: 'Цей email вже зареєстровано.', formError: 'Перевірте введені дані.'
    },
    kyc: {
      title: 'Live-верифікація', subtitle: 'Безпечно · Швидко · BaFin & MiFID II',
      welcome: 'Вітаємо, {name}', readyTitle: 'Готові до верифікації?',
      readyDesc: 'Потрібно 3 live-знімки з вашою камерою. Без завантаження файлів. Шифрування під час передачі, видалення через 7 днів у разі відмови.',
      docTypeTitle: 'Який документ використати?', docId: 'Паспорт громадянина', docPassport: 'Закордонний паспорт',
      stepFront: 'Лицьовий бік', stepBack: 'Зворотний бік', stepFace: 'Обличчя (селфі)',
      cameraDenied: 'Доступ до камери відхилено. Дозвольте у налаштуваннях браузера.',
      cameraNotFound: 'Камеру не знайдено. Перейдіть на мобільний через QR-код.',
      capturing: 'Знімок ...', capture: 'Зробити знімок', retake: 'Перезняти', next: 'Далі',
      docFrontTitle: 'Лицьовий бік документа', docFrontDesc: 'Тримайте документ нерухомо в рамці. Гарне освітлення.',
      docBackTitle: 'Зворотний бік документа', docBackDesc: 'Переверніть документ. Усі тексти мають бути читабельні.',
      faceTitle: 'Верифікація обличчя', faceDesc: 'Дивіться прямо в камеру. Без сонцезахисних окулярів і головних уборів.',
      uploading: 'Безпечне завантаження ...', submitTitle: 'Усі знімки готові', submitDesc: 'Перевірте знімки і завершіть верифікацію.',
      submit: 'Надіслати верифікацію', doneTitle: 'Дякуємо!', doneDesc: 'Ваш запит буде розглянуто протягом 24 годин. Підтвердження email-ом.',
      qrTitle: 'Продовжити на телефоні', qrDesc: 'Скануйте код камерою телефона. Краща мобільна камера спрощує верифікацію.',
      qrShow: 'Показати QR', qrHide: 'Сховати QR', qrFromMobile: 'Ви верифікуєтесь на мобільному',
      sessionExpired: 'Сесія закінчилась. Зареєструйтесь знову.', sessionNotFound: 'Сесію не знайдено.'
    },
    admin: {
      title: 'Compliance-панель', login: 'Увійти', passwordPlaceholder: 'Пароль адміна', wrongPassword: 'Невірний пароль.', logout: 'Вийти',
      pending: 'В очікуванні', approved: 'Схвалено', rejected: 'Відхилено', total: 'Усього', filterAll: 'Усі', noUsers: 'Користувачів немає',
      review: 'Перевірити', approve: 'Схвалити', reject: 'Відхилити', rejectReason: 'Причина відмови', rejectPlaceholder: 'напр. документ нерозбірливий, селфі розмите',
      confirm: 'Підтвердити', cancel: 'Скасувати', kycComplete: 'KYC завершено', kycPending: 'KYC очікується',
      personalData: 'Особисті дані', kycCaptures: 'KYC-знімки', docFront: 'Лицьовий бік', docBack: 'Зворотний бік', face: 'Селфі', backToList: 'Назад до списку'
    },
    chatbot: {
      title: 'Асистент NEURO', subtitle: 'Live · AI', placeholder: 'Напишіть запитання ...', send: 'Надіслати',
      welcome: 'Вітаю! Я NEURO, ваш AI-асистент. Чим можу допомогти сьогодні?',
      suggestions: ['Як працює AI?', 'Скільки коштує рахунок?', 'Наскільки безпечний мій депозит?'],
      thinking: 'Друкує ...', open: 'Поставити запитання', registerHint: 'Хочете розпочати?', registerCta: 'Відкрити рахунок'
    },
      counterBar: { users: 'active users', traded: 'traded (60s)', newToday: 'new today', bafin: 'BaFin · MiFID II · ISO 27001' },
      countryFeed: { opened: 'opened a', account: 'account', justNow: 'just now' },
      wsStatus: { connected: 'CONNECTED', exchanges: 'exchanges' },
      awards: { badge: 'Awards & Press', title: 'Recognized by industry leaders' },
      lto: { badge: 'Limited Offer', title: 'Elite Beta Program — only a few seats left', subtitle: 'Early access with lifetime pricing lock and personal onboarding manager.', onlyLeft: 'Only left', endsIn: 'Ends in', h: 'Hr', m: 'Min', s: 'Sec', cta: 'Secure my spot' },
      brain: { badge: 'AI Brain Visualization', title: 'How our 47 AI models think', subtitle: 'Live activity of the neural network. Each impulse = one market decision.', thinking: 'ACTIVE', neurons: 'neurons', decisions: 'decisions today', activeModel: 'Active Model', confidence: 'Confidence', modelsTitle: 'AI Model Ensemble', modelsActive: 'models active', ensemble: 'Ensemble Voting · Majority Rule' },
      sentiment: { badge: 'Market Sentiment Compass', title: 'Where smart money stands now', subtitle: 'Live sentiment across 7 sectors. Real-time Fear & Greed Index.' },
      riskRadar: { badge: 'Risk Radar', title: 'Your portfolio in sight', subtitle: '6-axis radar showing volatility, Sharpe, drawdown and more — synced with your live portfolio.', score: 'Risk Score', checks: 'Safety Checks' },
      decisionLog: { badge: 'AI Decision Log', title: 'Live logic of our algorithms', subtitle: 'See in real-time how our AI thinks — trade by trade, reason by reason.', awaiting: 'awaiting next signal' },
      orderFlow: { badge: 'Order Flow Heatmap', title: 'Where liquidity hides', subtitle: 'Bookmap-style visualization — see walls, sweeps and institutional orders in real-time.', depth: 'Depth', levels: 'levels', price: 'Price', imbalance: 'Imbalance', bids: 'Bids', asks: 'Asks', update: 'Update' },
      holoCard: { badge: 'Premium Account', title: 'Your Elite Membership', subtitle: 'Holographic member card with live portfolio data. Move your mouse over the card.', balance: 'Available Balance', todayPnl: 'P&L Today', trades: 'Trades', thisMonth: 'this month', winRate: 'Win Rate', last30days: 'last 30 days', avgReturn: 'Avg Return', perTrade: 'per trade', maxDrawdown: 'Max Drawdown', upgradeTitle: 'Upgrade to Elite', upgradeSub: 'Higher limits · DMA · Concierge' },
      backtest: { badge: 'Backtest Time-Machine', title: 'What if ... you had started earlier?', subtitle: 'Travel 5 years back and see how our AI would have brought your investment through every crash.', invested: 'Invested', value: 'Value', profit: 'Profit', dragSlider: 'Drag slider — travel through time', amount: 'Investment Amount', startNow: 'Start now' },
      calc: { badge: 'Returns Calculator', title: 'Calculate your future', subtitle: 'Move the sliders — instantly see what Neuro Trading makes from your capital.', investAmount: 'Investment Amount', timeframe: 'Timeframe', months: 'months', startValue: 'Start Value', endValue: 'End Value', grossProfit: 'Gross Profit', netProfit: 'Net Profit', fees: 'fees', basedOn: 'Based on', winRate: 'Win Rate', startNow: 'Start now' },
      compare: { badge: 'Direct Comparison', title: 'Us vs. Competition', subtitle: 'Honest comparison of key features. No marketing fluff — just facts.', feature: 'Feature', totalScore: 'Total Score' },
      tradeWall: { badge: 'Hall of Fame', title: 'Top trades by our members', subtitle: 'Anonymized trades by our elite users in the last 30 days. Verified via BaFin records.', profit: 'Realized Profit', asset: 'Asset', held: 'Held', note: 'Anonymized · BaFin compliant · Past performance is no guarantee of future results' },
      letter: { badge: 'Personal Message', title: "A letter from the founder", p1: 'Dear investor, seven years ago I left Goldman Sachs because I believed in something bigger: that the tools only the largest hedge funds possess — quant models, direct market access, real-time sentiment — should be available to everyone.', p2: 'Today, after seven years of research at MIT and DeepMind, Neuro Trading AI is reality. 47 neural networks, 312 markets, 96.7% win rate. But numbers are only part of the truth.', p3: "The real magic is what we enable for people like you: financial freedom without a degree in quant finance. Security, because every cent is held under BaFin regulation. Transparency, because you can see every algorithm, every decision in real-time.", p4: 'We are not a robot. We are a team of 38 quants, engineers and compliance experts in Frankfurt — and we are building the platform we would use ourselves.' }
  }
} as const;

const getTranslation = (lang: Language, keys: string[]): any => {
  let current: any = translations[lang] || translations.DE;
  for (const key of keys) {
    if (current && current[key] !== undefined) {
      current = current[key];
    } else {
      let fallback: any = translations.DE;
      for (const k of keys) {
        fallback = fallback?.[k];
      }
      return fallback ?? keys.join('.');
    }
  }
  return current;
};

interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  tArr: (key: string) => string[];
  tObj: <T = any>(key: string) => T;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Language>('DE');

  const t = (key: string): string => {
    const v = getTranslation(lang, key.split('.'));
    if (Array.isArray(v)) return v.join(', ');
    if (typeof v === 'object' && v !== null) return key;
    return String(v);
  };
  const tArr = (key: string): string[] => {
    const v = getTranslation(lang, key.split('.'));
    return Array.isArray(v) ? v : [];
  };
  const tObj = <T,>(key: string): T => {
    return getTranslation(lang, key.split('.')) as T;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t, tArr, tObj }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
