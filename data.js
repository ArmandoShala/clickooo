'use strict';
// Inhalte von clickooo: alles, was man lesen kann. Die Spiellogik steht in game.js.

const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

// Saison nach Spielmonat (0 = Januar). mult wirkt auf die Produktion.
const SEASONS = {
  0: { id: 'retour', name: 'Retourenwelle', mult: 0.8, text: 'Die Weihnachtsgeschenke kommen zurück.' },
  6: { id: 'sommer', name: 'Sommerferien', mult: 0.9, text: 'Das halbe Büro ist im Tessin.' },
  10: { id: 'bf', name: 'Black-Friday-Wochen', mult: 1.5, text: 'Mehr Bestellungen, mehr Buchungen, mehr Kaffee.' },
  11: { id: 'xmas', name: 'Weihnachtsgeschäft', mult: 1.3, text: 'Die Pakete stapeln sich, die Belege auch.' },
};

// Schwierigkeit = Rechnungslegungsstandard. Einträge weiter unten mit «modes» gibt es nur in den genannten Standards.
//   gain       Faktor auf alles Verdiente
//   growth     Preisanstieg pro Kauf beim Personal
//   grace      wie lange eine fällige Frist offen bleibt: share des Zyklus, mindestens min Sekunden; null = unbegrenzt
//   lateFine   Verzugszins als Anteil der Belohnung, wenn die Frist abläuft (0 = die Belohnung verfällt nur)
//   fine       Faktor auf die Kosten von Fehlentscheiden
//   stoerRate  Faktor auf den Abstand zwischen Störungen
//   spesen3    Spesen haben drei Antworten: Freigeben, Kürzen, Ablehnen
//   bonus      Anteil des Kontostands, den eine beantwortete Zwischenfrage bringt
const MODES = {
  or: { name: 'Buchhaltung nach OR', level: 'Einfach', gain: 3, growth: 1.15, grace: null, lateFine: 0, fine: 0.5, stoerRate: 2, spesen3: false, bonus: 0.2,
    hint: 'Alles bringt dreimal so viel, Fristen warten geduldig.',
    desc: 'Das gesetzliche Minimum, für alle mit wenig Zeit. Alles bringt dreimal so viel, Fristen warten geduldig, Fehler kosten die Hälfte.' },
  fer: { name: 'Buchhaltung nach Swiss GAAP FER', level: 'Mittel', gain: 1, growth: 1.17, grace: { min: 45, share: 0.75 }, lateFine: 0, fine: 1, stoerRate: 1, spesen3: false, bonus: 0.1,
    hint: 'Liegen gelassene Fristen verfallen.',
    desc: 'True and fair view. Normales Tempo, zusätzliche Fristen wie die Geldflussrechnung, und wer eine fällige Frist liegen lässt, verliert die Belohnung.' },
  cfo: { name: 'Buchhaltung nach CFO', level: 'Schwer', gain: 0.6, growth: 1.19, grace: { min: 20, share: 0.4 }, lateFine: 0.2, fine: 1.5, stoerRate: 0.6, spesen3: true, bonus: 0.05,
    hint: 'Kurze Fristen, Verzugszins, Spesen mit Kleingedrucktem.',
    desc: 'Die Zahlen sind fertig, wenn der CFO es sagt. Alles bringt weniger, Fristen sind kurz und kosten Verzugszins, bei den Spesen entscheidet das Kleingedruckte, und der Chef hat kreative Ideen.' },
};

// ---------- Personal & Software ----------
// stat und rev sind die Zeilen unter den Sternen: Quote und Kundenstimme.

const PRODUCERS = [
  { id: 'kv', icon: '🧑‍🎓', brand: 'KV-Lernende/r', name: '1. Lehrjahr', cost: 22, cps: 0.1, stars: 4, n: 212,
    desc: 'Kontiert zuverlässig alles auf 6500 Verwaltungsaufwand.',
    stat: 'Kündigungsquote nach der LAP: 60 %', rev: '«Fragt viel. Lernt schnell. Isst meine Guetzli.»' },
  { id: 'makro', icon: '📊', brand: 'Excel', name: 'Makro «final_v7_NEU»', cost: 210, cps: 1, stars: 3, n: 1873,
    desc: 'Niemand weiss, wer es geschrieben hat. Niemand traut sich, es anzufassen.',
    stat: 'Absturzquote: 31 %, meist am Monatsende', rev: '«Funktioniert, solange niemand Spalte F anfasst.»' },
  { id: 'kredi', icon: '🧾', brand: 'Sachbearbeiter/in', name: 'Kreditoren', cost: 3400, cps: 8, stars: 5, n: 96,
    desc: 'Scannt QR-Rechnungen schneller als du «Zahlungslauf» sagen kannst.',
    stat: 'Rückfragen pro Rechnung: 0.4', rev: '«Zahlt pünktlich. Ausser es fehlt das Visum.»' },
  { id: 'debi', icon: '📬', brand: 'Sachbearbeiter/in', name: 'Debitoren', cost: 14000, cps: 20, stars: 4, n: 73,
    desc: 'Schreibt Mahnungen so freundlich, dass sich Kunden dafür bedanken.',
    stat: 'Zahlungseingang nach der 1. Mahnung: 71 %', rev: '«Hat mich dreimal gemahnt. Zu Recht.»' },
  { id: 'lohn', icon: '💶', brand: 'Lohnbuchhalter/in', name: 'mit Swissdec-Trauma', cost: 53000, cps: 47, stars: 4, n: 58,
    desc: 'Kennt alle Abzüge auswendig. Auch deine.',
    stat: 'Rückgabequote Lohnabrechnungen: 2 %', rev: '«Mein Lohn stimmt. Leider.»' },
  { id: 'treu', icon: '👩‍💼', brand: 'Treuhänder/in', name: 'mit eidg. Fachausweis', cost: 830000, cps: 260, stars: 5, n: 41,
    desc: 'Verrechnet pro angefangene Viertelstunde. Diese Beschreibung kostet CHF 45.–.',
    stat: 'Garantiefalldauer: bis zur nächsten Rechnung', rev: '«Teuer. Aber sie hatte recht.»' },
  { id: 'steuer', icon: '📚', brand: 'Steuerexpert/in', name: 'dipl., mit Ruling-Erfahrung', cost: 3.5e6, cps: 620, stars: 4, n: 33,
    desc: 'Antwortet auf jede Frage mit «Es kommt darauf an». Verrechnet es trotzdem.',
    stat: 'Antworten mit «kommt darauf an»: 94 %', rev: '«Hat mir 40’000 Franken gespart und 12’000 gekostet.»' },
  { id: 'erp', icon: '🖥️', brand: 'ERP-System', name: '«Rechenschieber 2000»', cost: 1.3e7, cps: 1400, stars: 2, n: 3044,
    desc: 'Einführung dauert 6 Monate. Seit 4 Jahren.',
    stat: 'Garantiefall-Quote: 100 %, offene Tickets: 214', rev: '«Seit dem Update geht der Zahlungslauf nicht mehr. 1 Stern.»' },
  { id: 'ssc', icon: '🌍', brand: 'Shared Service Center', name: 'irgendwo mit Zeitverschiebung', cost: 6e7, cps: 3400, stars: 3, n: 508,
    desc: 'Macht dasselbe wie du, nur günstiger und mit Ticketnummer.',
    stat: 'Antwortzeit: 3 Arbeitstage', rev: '«Ticket wurde geschlossen. Problem nicht.»' },
  { id: 'ctrl', icon: '📈', brand: 'Controller/in', name: 'PowerPoint-zertifiziert', cost: 2.7e8, cps: 7800, stars: 4, n: 27,
    desc: 'Macht aus deinen Zahlen Folien, die niemand liest.',
    stat: 'Folien pro Kennzahl: 7', rev: '«Schöne Charts. Was heisst das jetzt?»' },
  { id: 'wp', icon: '🔍', brand: 'Wirtschaftsprüfer/in', name: 'dipl., zugelassen', cost: 6.4e9, cps: 44000, stars: 3, n: 19,
    desc: 'Möchte «nur kurz» drei Ordner sehen. Bleibt zwei Wochen.',
    stat: 'Verweildauer im Sitzungszimmer: 14 Tage', rev: '«Hat den Fehler von 2019 gefunden. Danke auch.»' },
  { id: 'cfo', icon: '👔', brand: 'CFO', name: 'mit Aktienoptionen', cost: 1.4e11, cps: 260000, stars: 4, n: 8,
    desc: 'Fragt jeden Montag, ob der Abschluss schon fertig ist.',
    stat: 'Rückfragen am Montagmorgen: 100 %', rev: '«Wollte die Zahlen bis gestern.»' },
  { id: 'ki', icon: '🤖', brand: 'KI-Buchhaltung', name: '«KnopfGPT»', cost: 3.1e12, cps: 1.6e6, stars: 5, n: 1,
    desc: 'Drückt den Knopf selbst. Halluziniert nur gelegentlich einen Kontenrahmen.',
    stat: 'Halluzinationsquote: sinkend', rev: '«Hat ein Konto 6666 erfunden. Sonst top.»' },
];

// ---------- Zubehör ----------

const CATS = {
  buero: 'Büro', kredi: 'Kreditoren', debi: 'Debitoren', spesen: 'Spesen', lohn: 'Lohn',
  abschluss: 'Abschluss', mwst: 'Steuern', bank: 'Bank', shop: 'Onlinehandel',
};

// fx: Wirkung. Zahl = Faktor auf diese Grösse, Objekt = Faktor pro Personal-ID (prod) oder Fristen-ID (act).
//   click  Klickwert          all     ganze Produktion      prod  einzelnes Personal
//   act    einzelne Frist     spesen  Spesen-Belohnung      post  Posteingang-Belohnung
//   fine   Kosten von Fehlern mg      Minispiel-Belohnung   cd    Dauer aller Fristen
//   stoer  Klicks pro Störung spRate  Abstand Spesenanträge diffRate  Abstand 5-Rappen-Differenz
const UPGRADES = [
  // Büro
  { id: 'maus', cat: 'buero', icon: '🖱️', brand: 'Ergonomische Maus', name: 'vertikal', cost: 300, fx: { click: 2 },
    desc: 'Klickwert ×2. Die SUVA wäre stolz.' },
  { id: 'stempel', cat: 'buero', icon: '✅', brand: 'Stempel «BEZAHLT»', name: 'selbstfärbend', cost: 1200, fx: { click: 1.5 },
    desc: 'Klickwert ×1.5. Nichts klingt so befriedigend.' },
  { id: 'kaffee', cat: 'buero', icon: '☕', brand: 'Kaffee-Vollautomat', name: 'fürs Büro', cost: 3000, fx: { all: 1.1 },
    desc: 'Produktion +10 %. Entkalken macht wieder niemand.' },
  { id: 'pflanze', cat: 'buero', icon: '🪴', brand: 'Büropflanze', name: 'aus Kunststoff', cost: 9000, fx: { all: 1.05 },
    desc: 'Produktion +5 %. Überlebt jeden Abschluss.' },
  { id: 'screen', cat: 'buero', icon: '🖥️', brand: 'Zweiter Bildschirm', name: '27 Zoll', cost: 15000, fx: { click: 2 },
    desc: 'Klickwert ×2. Links Beleg, rechts Buchung.' },
  { id: 'ctrlc', cat: 'buero', icon: '⌨️', brand: 'Tastenkürzel', name: 'Ctrl+C / Ctrl+V', cost: 150000, fx: { click: 2 },
    desc: 'Klickwert ×2. Eine Weiterbildung, die sich lohnt.' },
  { id: 'noise', cat: 'buero', icon: '🎧', brand: 'Noise-Cancelling-Kopfhörer', name: 'fürs Grossraumbüro', cost: 400000, fx: { stoer: 0.5 },
    desc: 'Störungen brauchen nur halb so viele Klicks. Der Chef redet trotzdem.' },
  { id: 'zehner', cat: 'buero', icon: '🔢', brand: 'Zehnerblock', name: 'extern, mit «00»-Taste', cost: 800000, fx: { click: 2 },
    desc: 'Klickwert ×2. Blind tippen wie die Profis.' },
  { id: 'pult', cat: 'buero', icon: '🪑', brand: 'Stehpult', name: 'höhenverstellbar', cost: 1.5e6, fx: { all: 1.15 },
    desc: 'Produktion +15 %. Wird nach zwei Wochen nie mehr hochgefahren.' },
  { id: 'home', cat: 'buero', icon: '🏡', brand: 'Homeoffice-Tag', name: 'am Freitag', cost: 1.5e7, fx: { all: 1.2 },
    desc: 'Produktion +20 %. Die Waschmaschine läuft nebenbei.' },

  // Kreditoren
  { id: 'ocr', cat: 'kredi', icon: '📠', brand: 'Beleg-Scanner', name: 'mit Texterkennung', cost: 6000, fx: { prod: { kredi: 2 } },
    desc: 'Sachbearbeiter/in Kreditoren ×2. Liest sogar die Handschrift vom Maler.' },
  { id: 'skonto', cat: 'kredi', icon: '⏰', brand: 'Skonto-Wecker', name: '10 Tage, 2 %', cost: 30000, fx: { act: { zahllauf: 2 } },
    desc: 'Zahlungslauf ×2. Zwei Prozent sind zwei Prozent.' },
  { id: 'match3', cat: 'kredi', icon: '🔗', brand: 'Drei-Weg-Abgleich', name: 'Bestellung, Lieferschein, Rechnung', cost: 60000, fx: { fine: 0.75 },
    desc: 'Fehlentscheide kosten 25 % weniger. Fehler fallen früher auf.' },
  { id: 'pain', cat: 'kredi', icon: '💸', brand: 'Zahlungsdatei', name: 'pain.001, der Name ist Programm', cost: 250000, fx: { act: { zahllauf: 2 } },
    desc: 'Zahlungslauf ×2. Ein Upload statt 300 Einzelzahlungen.' },
  { id: 'ebill', cat: 'kredi', icon: '📨', brand: 'eBill', name: 'für Eingangsrechnungen', cost: 1e6, fx: { prod: { kredi: 2 } },
    desc: 'Sachbearbeiter/in Kreditoren ×2. Papier war gestern.' },
  { id: 'visum', cat: 'kredi', icon: '✍️', brand: 'Digitales Visum', name: 'Freigabe per Handy', cost: 2e6, fx: { cd: 0.95 },
    desc: 'Alle Fristen 5 % schneller. Rechnungen werden freigegeben, bevor sie verjähren.' },
  { id: 'qr', cat: 'kredi', icon: '📱', brand: 'QR-Rechnungs-Scanner', name: 'Pro', cost: 1.5e8, fx: { click: 3 },
    desc: 'Klickwert ×3. Nie mehr 27-stellige Referenznummern abtippen.' },

  // Debitoren
  { id: 'mahnauto', cat: 'debi', icon: '📯', brand: 'Mahnwesen-Automat', name: 'drei Stufen', cost: 20000, fx: { act: { mahn: 2 } },
    desc: 'Mahnlauf ×2. Freundlich, bestimmt, eingeschrieben.' },
  { id: 'twint', cat: 'debi', icon: '📲', brand: 'TWINT-Abgleich', name: 'automatisch', cost: 80000, fx: { prod: { debi: 2 } },
    desc: 'Sachbearbeiter/in Debitoren ×2. Tausend Zahlungen, eine Sammelbuchung.' },
  { id: 'boni', cat: 'debi', icon: '🕵️', brand: 'Bonitätsprüfung', name: 'vor dem Rechnungskauf', cost: 120000, fx: { fine: 0.75 },
    desc: 'Fehlentscheide kosten 25 % weniger. Wer nicht zahlt, bestellt mit Vorauskasse.' },
  { id: 'qrref', cat: 'debi', icon: '🧷', brand: 'QR-Referenz-Abgleich', name: '27 Stellen, null Tippfehler', cost: 500000, fx: { prod: { debi: 2 } },
    desc: 'Sachbearbeiter/in Debitoren ×2. Zahlungen finden ihre Rechnung selbst.' },
  { id: 'inkasso', cat: 'debi', icon: '⚖️', brand: 'Inkasso-Partner', name: 'mit Betreibungsroutine', cost: 5e6, fx: { act: { mahn: 2 } },
    desc: 'Mahnlauf ×2. Wenn die dritte Mahnung nicht reicht.' },
  { id: 'raten', cat: 'debi', icon: '🧮', brand: 'Ratenzahlungs-Nebenbuch', name: 'drei Raten, null Gebühr', cost: 9e6, fx: { act: { faktura: 2 } },
    desc: 'Fakturalauf ×2. Drei Raten heisst drei Abstimmungen.' },

  // Spesen
  { id: 'spapp', cat: 'spesen', icon: '📸', brand: 'Spesen-App', name: 'Beleg fotografieren, fertig', cost: 2500, fx: { spesen: 1.5 },
    desc: 'Spesen-Belohnung ×1.5. Kevin fotografiert trotzdem den Daumen mit.' },
  { id: 'regl', cat: 'spesen', icon: '📜', brand: 'Spesenreglement', name: 'von der Steuerverwaltung genehmigt', cost: 25000, fx: { spesen: 1.5 },
    desc: 'Spesen-Belohnung ×1.5. Diskussion beendet.' },
  { id: 'km', cat: 'spesen', icon: '🚗', brand: 'Kilometer-Rechner', name: '75 Rappen, nicht mehr', cost: 70000, fx: { spesen: 1.25 },
    desc: 'Spesen-Belohnung ×1.25. Rechnet den Umweg über die Raststätte nicht mit.' },
  { id: 'karte', cat: 'spesen', icon: '💳', brand: 'Firmenkreditkarte', name: 'mit Limit', cost: 300000, fx: { spRate: 0.7 },
    desc: 'Spesenanträge kommen 30 % schneller. Ob das gut ist, entscheidest du.' },
  { id: 'pauschal', cat: 'spesen', icon: '🎩', brand: 'Pauschalspesen', name: 'fürs Kader', cost: 4e6, fx: { spesen: 1.5 },
    desc: 'Spesen-Belohnung ×1.5. Weniger Belege, mehr Neid.' },

  // Lohn
  { id: 'lohncheck', cat: 'lohn', icon: '☑️', brand: 'Lohnlauf-Checkliste', name: 'laminiert', cost: 8000, fx: { act: { lohn: 2 } },
    desc: 'Lohnlauf ×2. Punkt 1: Nicht am 26. merken, dass der 25. war.' },
  { id: 'zeit', cat: 'lohn', icon: '⏱️', brand: 'Zeiterfassungs-Terminal', name: 'mit Badge', cost: 45000, fx: { prod: { lohn: 2 } },
    desc: 'Lohnbuchhalter/in ×2. Überstunden sind jetzt amtlich.' },
  { id: 'qstrechner', cat: 'lohn', icon: '🗺️', brand: 'Quellensteuer-Tarifrechner', name: 'alle 26 Kantone', cost: 350000, fx: { act: { qst: 2 } },
    desc: 'Quellensteuer-Abrechnung ×2. Tarif A0, B2, C1 sind kein Rätsel mehr.' },
  { id: 'rueck13', cat: 'lohn', icon: '🎁', brand: 'Rückstellung 13. Monatslohn', name: 'monatlich ein Zwölftel', cost: 1.2e6, fx: { act: { dreizehn: 2 } },
    desc: '13. Monatslohn ×2. Der Dezember überrascht dich nie wieder.' },
  { id: 'lohnaus', cat: 'lohn', icon: '📄', brand: 'Lohnausweis-Generator', name: 'alle Ziffern am richtigen Ort', cost: 2.5e6, fx: { act: { ausweis: 2, uvg: 2 } },
    desc: 'Lohnausweise und UVG-Deklaration ×2.' },
  { id: 'pk', cat: 'lohn', icon: '🏦', brand: 'Pensionskassen-Schnittstelle', name: 'Mutationen online', cost: 1.8e7, fx: { act: { bvg: 2 } },
    desc: 'Pensionskassen-Beiträge ×2. Ein- und Austritte ohne Fax.' },
  { id: 'elm', cat: 'lohn', icon: '🔌', brand: 'Swissdec-Schnittstelle', name: 'ELM', cost: 3e9, fx: { all: 1.25 },
    desc: 'Produktion +25 %. Lohnmeldungen per Knopfdruck. Passt.' },

  // Abschluss
  { id: 'konten', cat: 'abschluss', icon: '🗂️', brand: 'Kontenplan KMU', name: 'laminiert, A3', cost: 5000, fx: { mg: 1.5 },
    desc: 'Minispiel-Belohnung ×1.5. Hängt neben dem Bildschirm.' },
  { id: 'abgr', cat: 'abschluss', icon: '📐', brand: 'Abgrenzungs-Vorlage', name: 'TA und TP', cost: 90000, fx: { act: { monat: 1.5, quartal: 1.5, halb: 1.5 } },
    desc: 'Monats-, Quartals- und Halbjahresabschluss ×1.5.' },
  { id: 'archiv', cat: 'abschluss', icon: '🗄️', brand: 'Belegarchiv', name: 'digital, revisionssicher', cost: 3e6, fx: { act: { revision: 2, inventur: 1.5 } },
    desc: 'Revision ×2, Inventur ×1.5. Zehn Jahre durchsuchbar, der Keller wird frei.' },
  { id: 'anlagen', cat: 'abschluss', icon: '🏗️', brand: 'Anlagenbuchhaltung', name: 'schreibt selbst ab', cost: 1.2e7, fx: { all: 1.1 },
    desc: 'Produktion +10 %. Linear, degressiv, klaglos.' },
  { id: 'fastclose', cat: 'abschluss', icon: '📅', brand: 'Fast-Close-Kalender', name: 'Abschluss am 3. Arbeitstag', cost: 7e7, fx: { cd: 0.9 },
    desc: 'Alle Fristen 10 % schneller. Schlafen kannst du im Februar.' },
  { id: 'konsol', cat: 'abschluss', icon: '🧩', brand: 'Konsolidierungs-Tool', name: 'für die Gruppe', cost: 4e8, fx: { act: { jahr: 2, ic: 2 } },
    desc: 'Jahresabschluss und Intercompany-Abstimmung ×2.' },

  // Steuern
  { id: 'mwstcode', cat: 'mwst', icon: '🏷️', brand: 'MWST-Codes', name: 'sauber hinterlegt', cost: 40000, fx: { act: { mwst: 2 } },
    desc: 'MWST-Abrechnung ×2. 8.1, 2.6, 3.8 und nie mehr 7.7.' },
  { id: 'umsatz', cat: 'mwst', icon: '➗', brand: 'Umsatzabstimmung', name: 'jährlich, wie verlangt', cost: 600000, fx: { act: { mwst: 1.5, vrg: 2 } },
    desc: 'MWST-Abrechnung ×1.5, vRG-Deklaration ×2.' },
  { id: 'frister', cat: 'mwst', icon: '⏳', brand: 'Fristerstreckung', name: 'online beantragt', cost: 2e6, fx: { act: { steuer: 2 } },
    desc: 'Steuererklärung ×2. Bis Ende September. Dann nochmals.' },
  { id: 'ruling', cat: 'mwst', icon: '🤝', brand: 'Steuerruling', name: 'vorab abgesegnet', cost: 2.5e8, fx: { prod: { steuer: 3 } },
    desc: 'Steuerexpert/in ×3. «Es kommt darauf an» gibt es jetzt schriftlich.' },

  // Bank
  { id: 'camt', cat: 'bank', icon: '🏧', brand: 'Kontoauszug-Import', name: 'camt.053', cost: 150000, fx: { mg: 1.5, act: { kk: 2 } },
    desc: 'Minispiel-Belohnung ×1.5, Kreditkarten-Abstimmung ×2. Die Bank bucht sich fast selbst.' },
  { id: 'fremd', cat: 'bank', icon: '💱', brand: 'Fremdwährungs-Bewertung', name: 'EUR zum Stichtagskurs', cost: 6e6, fx: { act: { ic: 2 } },
    desc: 'Intercompany-Abstimmung ×2. Kursdifferenzen haben jetzt ein eigenes Konto.' },
  { id: 'cash', cat: 'bank', icon: '🌊', brand: 'Cash-Pooling', name: 'alle Konten, ein Saldo', cost: 9e8, fx: { all: 1.15 },
    desc: 'Produktion +15 %. Das Geld arbeitet, du klickst.' },

  // Onlinehandel
  { id: 'retour', cat: 'shop', icon: '📦', brand: 'Retouren-Portal', name: 'Etikette zum Selberdrucken', cost: 200000, fx: { act: { retouren: 2 } },
    desc: 'Retouren-Gutschriften ×2. Zurück kommt es sowieso.' },
  { id: 'diffradar', cat: 'shop', icon: '📡', brand: 'Differenzen-Radar', name: 'piept bei 5 Rappen', cost: 2e6, fx: { diffRate: 0.7 },
    desc: 'Die 5-Rappen-Differenz taucht 30 % häufiger auf.' },
  { id: 'gutschein', cat: 'shop', icon: '🎟️', brand: 'Geschenkkarten-Nebenbuch', name: 'jede Karte einzeln', cost: 1e7, fx: { post: 1.5 },
    desc: 'Posteingang-Belohnung ×1.5. Verkauft ist noch nicht verdient.' },
  { id: 'markt', cat: 'shop', icon: '🛍️', brand: 'Marktplatz-Abrechnung', name: 'Provision automatisch', cost: 3.5e7, fx: { act: { haendler: 2 } },
    desc: 'Händlerabrechnung ×2. Über tausend Händler, eine Auszahlungsdatei.' },
  { id: 'preis', cat: 'shop', icon: '📉', brand: 'Preisentwicklungs-Chart', name: 'für alle sichtbar', cost: 5e8, fx: { all: 1.1 },
    desc: 'Produktion +10 %. Jetzt sieht jeder, dass es nie billiger war.' },
];

// ---------- Fristen ----------
// cd in Spielmonaten, secs = Belohnung in Sekunden Produktion, min = Mindestbelohnung, unlock = nötiges Total

const ACTIONS = [
  { id: 'lohn', name: 'Lohnlauf', cycle: 'monatlich', cd: 1, secs: 24, min: 12, unlock: 0,
    desc: 'Brutto minus AHV/IV/EO (5.3 %), ALV (1.1 %), BVG und NBU. Zahltag am 25.',
    msg: 'Löhne sind raus. Netto bleibt wie immer weniger als gedacht.' },
  { id: 'zahllauf', name: 'Zahlungslauf Kreditoren', cycle: '14-täglich', cd: 0.5, secs: 12, min: 8, unlock: 60,
    desc: 'Fällige Rechnungen zahlen. Zwei Freigaben, ein Klick, Skonto nicht vergessen.',
    msg: 'Zahlungslauf ausgeführt. Die Bank meldet 3 Rückweisungen wegen falscher IBAN.' },
  { id: 'monat', name: 'Monatsabschluss', cycle: 'monatlich', cd: 1, secs: 36, min: 18, unlock: 300,
    desc: 'Abgrenzungen buchen, Konten abstimmen, Durchlaufkonten auf null.',
    msg: 'Monat abgeschlossen. Bank stimmt. Fast.' },
  { id: 'faktura', name: 'Fakturalauf Debitoren', cycle: 'monatlich', cd: 1, secs: 30, min: 15, unlock: 800,
    desc: 'Rechnungen raus, jede mit QR-Code, zahlbar innert 30 Tagen.',
    msg: 'Rechnungen verschickt. Die erste Reklamation kam nach vier Minuten.' },
  { id: 'mahn', name: 'Mahnlauf', cycle: 'alle 2 Monate', cd: 2, secs: 60, min: 36, unlock: 1500,
    desc: 'Verzugszins 5 % (OR 104). Dritte Mahnung, danach Betreibung.',
    msg: 'Mahnungen verschickt. Der Kunde «hat die Rechnung nie erhalten».' },
  { id: 'mwst', name: 'MWST-Abrechnung', cycle: 'quartalsweise', cd: 3, secs: 144, min: 120, unlock: 6000,
    desc: 'Normalsatz 8.1 %. Einreichen innert 60 Tagen nach Quartalsende.',
    msg: 'MWST eingereicht. Die Vorsteuer hat dich gerettet.' },
  { id: 'retouren', name: 'Retouren-Gutschriften', cycle: 'alle 2 Monate', cd: 2, secs: 70, min: 80, unlock: 9000,
    desc: 'Ware zurück, Geld zurück, Umsatz und MWST korrigieren.',
    msg: 'Gutschriften verbucht. Drei Pakete enthielten Steine statt Kopfhörer.' },
  { id: 'quartal', name: 'Quartalsabschluss', cycle: 'quartalsweise', cd: 3, secs: 180, min: 150, unlock: 15000,
    desc: 'Reporting an die Geschäftsleitung, die es garantiert nicht liest.',
    msg: 'Quartal zu. Die GL will «die Zahlen nochmals anders».' },
  { id: 'qst', name: 'Quellensteuer-Abrechnung', cycle: 'monatlich', cd: 1, secs: 40, min: 60, unlock: 20000,
    desc: 'Für Mitarbeitende ohne Niederlassungsbewilligung C. An die kantonale Steuerverwaltung.',
    msg: 'Quellensteuer abgerechnet. Jeder Kanton wollte ein anderes Formular.' },
  { id: 'kk', name: 'Kreditkarten-Abstimmung', cycle: 'monatlich', cd: 1, secs: 30, min: 40, unlock: 40000,
    desc: 'Jede Belastung braucht einen Beleg. Jede.',
    msg: 'Kreditkarten abgestimmt. Zwei Belege fehlen, beide von der GL.' },
  { id: 'vrg', name: 'vRG-Deklaration', cycle: 'quartalsweise', cd: 3, secs: 150, min: 250, unlock: 45000,
    desc: 'Vorgezogene Recyclinggebühr auf verkauften Elektrogeräten melden und abliefern.',
    msg: 'Recyclinggebühr deklariert. Jeder Toaster zählt.' },
  { id: 'bvg', name: 'Pensionskassen-Beiträge', cycle: 'quartalsweise', cd: 3, secs: 160, min: 400, unlock: 80000,
    desc: 'Quartalsrechnung der Pensionskasse. Der Arbeitgeber zahlt mindestens die Hälfte (BVG 66).',
    msg: 'BVG-Beiträge überwiesen. Die Rente dankt in 30 Jahren.' },
  { id: 'halb', name: 'Halbjahresabschluss', cycle: 'halbjährlich', cd: 6, secs: 432, min: 900, unlock: 150000,
    desc: 'Zwischenabschluss. Die Bank will ihn, sonst niemand.',
    msg: 'Halbjahr abgeschlossen. Die Bank ist zufrieden.' },
  { id: 'haendler', name: 'Händlerabrechnung Marktplatz', cycle: 'monatlich', cd: 1, secs: 45, min: 300, unlock: 250000,
    desc: 'Umsatz der Marktplatz-Händler minus Provision, Auszahlung per Banküberweisung.',
    msg: 'Händler ausbezahlt. Einer findet die Provision zu hoch. Wie jeden Monat.' },
  { id: 'dreizehn', name: '13. Monatslohn', cycle: 'jährlich', cd: 12, secs: 540, min: 3000, unlock: 300000,
    desc: 'Im Dezember. Alle sind eine Woche lang nett zu dir.',
    msg: 'Dreizehnter ausbezahlt. Du bist kurz die beliebteste Person im Haus.' },
  { id: 'uvg', name: 'UVG- und KTG-Deklaration', cycle: 'jährlich', cd: 12, secs: 500, min: 4000, unlock: 450000,
    desc: 'Definitive Lohnsummen an Unfall- und Krankentaggeldversicherung melden.',
    msg: 'Lohnsummen deklariert. Die Prämie steigt trotzdem.' },
  { id: 'ausweis', name: 'Lohnausweise & AHV-Meldung', cycle: 'jährlich', cd: 12, secs: 720, min: 4800, unlock: 600000,
    desc: 'Lohnausweis für alle, Lohnmeldung an die Ausgleichskasse bis 30. Januar.',
    msg: 'Lohnausweise verschickt. Drei kommen wegen der Spesenziffer zurück.' },
  { id: 'inventur', name: 'Inventur', cycle: 'jährlich', cd: 12, secs: 800, min: 6000, unlock: 900000,
    desc: 'Lager zählen und Bestände nachweisen (OR 958c). System: 4’112 Stück. Regal: 4’109.',
    msg: 'Inventur abgeschlossen. Drei Stück bleiben verschwunden.' },
  { id: 'jahr', name: 'Jahresabschluss', cycle: 'jährlich', cd: 12, secs: 1080, min: 12000, unlock: 1.5e6,
    desc: 'Bilanz, Erfolgsrechnung, Anhang (OR 959 ff.). Belege 10 Jahre aufbewahren (OR 958f). Gibt dauerhaft +5 % Produktion.',
    msg: 'Geschäftsjahr abgeschlossen. +5 % Produktion dank Berufserfahrung.' },
  { id: 'ic', name: 'Intercompany-Abstimmung', cycle: 'quartalsweise', cd: 3, secs: 200, min: 2000, unlock: 2e6,
    desc: 'Die Tochter in Deutschland meldet 1.2 Mio. EUR, du hast 1.1 Mio. Jemand irrt sich.',
    msg: 'Intercompany abgestimmt. Es war der Wechselkurs. Es ist immer der Wechselkurs.' },
  { id: 'budget', name: 'Budgetrunde', cycle: 'jährlich', cd: 12, secs: 700, min: 9000, unlock: 2.5e6,
    desc: 'Alle Abteilungen wollen 15 % mehr. Du hast 0 % zu verteilen.',
    msg: 'Budget verabschiedet. Niemand ist zufrieden, also ist es fair.' },
  { id: 'steuer', name: 'Steuererklärung', cycle: 'jährlich', cd: 12, secs: 900, min: 15000, unlock: 4e6,
    desc: 'Gewinn- und Kapitalsteuer der Gesellschaft. Frist je nach Kanton, verlängerbar.',
    msg: 'Steuererklärung eingereicht. Am letzten Tag der zweiten Fristerstreckung.' },
  { id: 'revision', name: 'Revision', cycle: 'jährlich', cd: 12, secs: 900, min: 18000, unlock: 6e6,
    desc: 'Eingeschränkte Revision (OR 727a). Bitte alle Belege. Ja, alle.',
    msg: 'Revisionsbericht ohne Einschränkung. Die Differenz von 5 Rappen bleibt ungeklärt.' },
  { id: 'gv', name: 'Generalversammlung', cycle: 'jährlich', cd: 12, secs: 900, min: 30000, unlock: 3e7,
    desc: 'Innert 6 Monaten nach Geschäftsjahresende (OR 699). Dividende minus 35 % Verrechnungssteuer.',
    msg: 'Décharge erteilt. Es gab Apéro.' },
  { id: 'vst', name: 'Verrechnungssteuer melden', cycle: 'jährlich', cd: 12, secs: 600, min: 25000, unlock: 4e7,
    desc: 'Formular 103, innert 30 Tagen nach Fälligkeit der Dividende. 35 % an die ESTV.',
    msg: 'Verrechnungssteuer deklariert und bezahlt. Die Aktionäre holen sie sich zurück.' },

  // Nur nach Swiss GAAP FER und nach CFO
  { id: 'gfr', name: 'Geldflussrechnung', cycle: 'halbjährlich', cd: 6, secs: 380, min: 1200, unlock: 200000, modes: ['fer', 'cfo'],
    desc: 'Betriebs-, Investitions- und Finanzierungstätigkeit (Swiss GAAP FER 4). Am Schluss muss es mit der Bank aufgehen.',
    msg: 'Geldflussrechnung steht. Die Differenz hiess «Sonstiges».' },
  { id: 'rsp', name: 'Rückstellungsspiegel', cycle: 'jährlich', cd: 12, secs: 450, min: 6000, unlock: 1e6, modes: ['fer', 'cfo'],
    desc: 'Bildung, Verwendung, Auflösung (Swiss GAAP FER 23). Garantiefälle, Retouren, Ferienguthaben.',
    msg: 'Rückstellungen gespiegelt. Die Ferienguthaben sind schon wieder gestiegen.' },
  { id: 'ekn', name: 'Eigenkapitalnachweis', cycle: 'jährlich', cd: 12, secs: 500, min: 8000, unlock: 2e6, modes: ['fer', 'cfo'],
    desc: 'Anfangsbestand, Gewinn, Dividende, Endbestand (Swiss GAAP FER 24). Klingt einfacher, als es ist.',
    msg: 'Eigenkapital nachgewiesen. Es ist noch da.' },
  { id: 'imp', name: 'Werthaltigkeitstest', cycle: 'jährlich', cd: 12, secs: 550, min: 10000, unlock: 5e6, modes: ['fer', 'cfo'],
    desc: 'Sind Lager, Software und Goodwill noch wert, was in der Bilanz steht? (Swiss GAAP FER 20)',
    msg: 'Werthaltigkeit geprüft. Das ERP wurde vorsichtshalber abgeschrieben.' },

  // Nur nach CFO
  { id: 'flash', name: 'Flash-Report', cycle: '14-täglich', cd: 0.5, secs: 14, min: 10, unlock: 500, modes: ['cfo'],
    desc: 'Umsatz, Marge, Cash. Auf einer Seite. Bis Montag, 8 Uhr.',
    msg: 'Flash-Report verschickt. Rückfrage des CFO nach 40 Sekunden.' },
  { id: 'adhoc', name: '«Kannst du kurz»-Auswertung', cycle: 'monatlich', cd: 1, secs: 35, min: 50, unlock: 8000, modes: ['cfo'],
    desc: 'Marge pro Kunde, pro Produkt, pro Wochentag. Bis in einer Stunde.',
    msg: 'Auswertung geliefert. Sie wird nie wieder angeschaut.' },
  { id: 'forecast', name: 'Rolling Forecast', cycle: 'monatlich', cd: 1, secs: 45, min: 80, unlock: 30000, modes: ['cfo'],
    desc: 'Die Prognose vom letzten Monat, mit neuen Zahlen und derselben Hoffnung.',
    msg: 'Forecast aktualisiert. Das vierte Quartal rettet wie immer alles.' },
  { id: 'vrdeck', name: 'Verwaltungsrats-Präsentation', cycle: 'quartalsweise', cd: 3, secs: 220, min: 900, unlock: 400000, modes: ['cfo'],
    desc: '40 Folien, davon 38 im Anhang. Der CFO will «mehr Story».',
    msg: 'Präsentation abgegeben. Folie 3 wird in der Sitzung trotzdem neu erfunden.' },
];

// ---------- Spesen ----------

const CLAIMS = [
  { who: 'Beat · Aussendienst', text: 'Geschäftsessen mit Kunde, Beleg und Teilnehmerliste liegen bei.', amount: 84.5, ok: true, why: 'Beleg da, Kunde genannt, Betrag vernünftig.' },
  { who: 'Kevin · Verkauf', text: '«Kundenakquise» auf Mallorca, 4 Nächte all-inclusive.', amount: 1890, ok: false, why: 'Ferien sind keine notwendige Auslage (OR 327a).' },
  { who: 'Sandra · Marketing', text: 'Bahnbillett Zürich–Bern retour, 2. Klasse mit Halbtax.', amount: 51, ok: true, why: 'Günstigste zumutbare Variante. Genau so.' },
  { who: 'Reto · IT', text: 'Parkbusse während Kundentermin.', amount: 40, ok: false, why: 'Bussen sind persönlich und werden nicht erstattet.' },
  { who: 'Ursula · GL', text: 'Flug und Hotel für Messe. Abreise morgen früh, vorab nichts bewilligt.', amount: 1240, ok: false, why: 'Zu kurzfristig: Reisen brauchen eine Vorabgenehmigung.' },
  { who: 'Luca · Lernender', text: 'Mittagessen auswärts beim Kundeneinsatz, Quittung dabei.', amount: 28.5, ok: true, why: 'Auswärtige Verpflegung mit Beleg ist in Ordnung.' },
  { who: 'Kevin · Verkauf', text: 'Abendessen. Beleg «leider verloren».', amount: 312, ok: false, why: 'Kein Beleg, keine Spesen.' },
  { who: 'Beat · Aussendienst', text: '420 km mit dem Privatauto zu Kunden, Fahrtenliste liegt bei, 75 Rappen pro Kilometer.', amount: 315, ok: true, why: 'Fahrtenliste vorhanden, Ansatz gemäss Reglement.' },
  { who: 'Sandra · Marketing', text: 'Diverse Spesen vom Vorjahr, heute eingereicht (14 Monate später).', amount: 640.2, ok: false, why: 'Einreichefrist gemäss Reglement längst abgelaufen.' },
  { who: 'Reto · IT', text: 'Streaming-Abo «für Recherche».', amount: 20.9, ok: false, why: 'Private Lebenshaltungskosten. Netter Versuch.' },
  { who: 'Ursula · GL', text: 'Hotelübernachtung in Genf, zweitägiger Workshop, inkl. Frühstück.', amount: 189, ok: true, why: 'Bewilligte Reise, angemessenes Hotel.' },
  { who: 'Kevin · Verkauf', text: 'Minibar und Pay-TV im Hotel.', amount: 67, ok: false, why: 'Minibar und Pay-TV sind Privatsache.' },
  { who: 'Luca · Lernender', text: 'Büromaterial bar bezahlt, Quittung liegt bei.', amount: 14.95, ok: true, why: 'Kleinbetrag mit Quittung. Vorbildlich.' },
  { who: 'Beat · Aussendienst', text: 'Business-Flug Zürich–Genf, weil «der Zug so lang geht».', amount: 640, ok: false, why: 'Reglement: Inland mit dem ÖV.',
    hard: 'part', whyHard: 'Die Reise war geschäftlich. Erstattet wird, was das Zugbillett gekostet hätte.' },
  { who: 'Sandra · Marketing', text: 'Kundengeschenk: Schachtel Pralinés, Beleg liegt bei.', amount: 38, ok: true, why: 'Kleines Kundengeschenk mit Beleg.' },
  { who: 'Reto · IT', text: 'Kabellose Kopfhörer «fürs Homeoffice», ohne Bewilligung gekauft.', amount: 279, ok: false, why: 'Anschaffungen brauchen eine Bewilligung vor dem Kauf.' },
  { who: 'Ursula · GL', text: 'Taxi nach Kundenanlass um 23:40 Uhr, kein ÖV mehr.', amount: 46, ok: true, why: 'Kein ÖV mehr, Taxi ist zumutbar.' },
  { who: 'Kevin · Verkauf', text: '«Geschäftsessen». Teilnehmer: Kevin. Drei Flaschen Wein.', amount: 248, ok: false, why: 'Ein Geschäftsessen braucht ein Geschäft. Und Gäste.' },
  { who: 'Beat · Aussendienst', text: 'Monatliche Handy-Pauschale gemäss Spesenreglement.', amount: 30, ok: true, why: 'Steht so im genehmigten Reglement.' },
  { who: 'Luca · Lernender', text: 'Beleg über EUR 80.–, umgerechnet zum «Gefühlskurs» 1:1.50.', amount: 120, ok: false, why: 'Umrechnung zum Tageskurs, nicht nach Gefühl.',
    hard: 'part', whyHard: 'Der Beleg ist echt, der Kurs nicht. Erstattet wird zum Tageskurs.' },
  { who: 'Sandra · Marketing', text: 'Teamanlass vom letzten Freitag, vorab von der GL bewilligt, Sammelbeleg.', amount: 412, ok: true, why: 'Bewilligt und belegt.' },
  { who: 'Reto · IT', text: 'CHF 99.95 – zum dritten Mal eingereicht, gleicher Beleg.', amount: 99.95, ok: false, why: 'Doppelt (bzw. dreifach) eingereicht.' },
  { who: 'Nadia · Logistik', text: 'Sicherheitsschuhe fürs Lager, vorab bewilligt, Quittung dabei.', amount: 129, ok: true, why: 'Schutzausrüstung zahlt der Arbeitgeber.' },
  { who: 'Kevin · Verkauf', text: '180 km zum Kunden, abgerechnet zu CHF 1.20 pro Kilometer.', amount: 216, ok: false, why: 'Das Reglement sagt 75 Rappen, nicht 1.20.',
    hard: 'part', whyHard: 'Die Fahrt war geschäftlich. Erstattet werden 75 Rappen pro Kilometer, also CHF 135.' },
  { who: 'Reto · IT', text: 'Zugbillett Zürich–Lausanne retour. Das Reglement erlaubt 1. Klasse ab zwei Stunden Fahrt.', amount: 124, ok: true, why: 'Reglement gelesen, Reglement eingehalten.' },
  { who: 'Ursula · GL', text: 'Jahresbeitrag Golfclub, «Networking».', amount: 4800, ok: false, why: 'Freizeitclubs sind Privatsache, auch mit Visitenkarten.' },
  { who: 'Sandra · Marketing', text: 'Fachbuch «MWST in der Praxis», Quittung dabei.', amount: 89, ok: true, why: 'Fachliteratur für die Arbeit ist in Ordnung.' },
  { who: 'Luca · Lernender', text: 'Mittagessen in der Kantine, den ganzen Monat.', amount: 310, ok: false, why: 'Verpflegung am Arbeitsort ist Privatsache.' },
  { who: 'Nadia · Logistik', text: 'Zollgebühr bar an den Kurier bezahlt, Quittung liegt bei.', amount: 37.4, ok: true, why: 'Ausgelegt, belegt, erstattet.' },
  { who: 'Kevin · Verkauf', text: 'Kundengeschenk: Armbanduhr.', amount: 890, ok: false, why: 'Geschenke in dieser Grösse brauchen eine Bewilligung. Und einen Termin bei Compliance.' },
  { who: 'Ursula · GL', text: 'Flug nach Berlin in der Business Class. Economy war verfügbar.', amount: 1120, ok: false, why: 'Reglement: Kurzstrecke in Economy.',
    hard: 'part', whyHard: 'Erstattet wird der Economy-Preis. Den Aufpreis zahlt sie selbst.' },
  { who: 'Beat · Aussendienst', text: 'Parkgebühr beim Kunden, Ticket liegt bei.', amount: 12, ok: true, why: 'Parkgebühr ja, Parkbusse nein.' },
  { who: 'Sandra · Marketing', text: 'Bewirtung an der Messe, 14 Personen, keine Namen, kein Zweck.', amount: 1430, ok: false, why: 'Ohne Teilnehmer und Zweck ist es nur ein teures Abendessen.' },
  { who: 'Nadia · Logistik', text: 'Besuch im Lager Deutschland: Hotel, Beleg in Euro, zum Tageskurs umgerechnet.', amount: 142.3, ok: true, why: 'Tageskurs, Beleg, Geschäftszweck. Alles da.' },

  // Nur nach CFO: Anträge mit Kleingedrucktem. ok ist hier 'yes', 'part' (kürzen) oder 'no'.
  { who: 'Beat · Aussendienst', text: 'Geschäftsessen mit zwei Kunden für CHF 96. Auf demselben Beleg: eine Flasche Grappa «zum Mitnehmen» für CHF 38.', amount: 134, ok: 'part', modes: ['cfo'], why: 'Das Essen ja, der Grappa für zuhause nein.' },
  { who: 'Sandra · Marketing', text: 'Hotel in Zürich, CHF 245 pro Nacht. Reglement: höchstens CHF 220. Die GL hat die Ausnahme wegen der Messe vorab schriftlich bewilligt.', amount: 245, ok: 'yes', modes: ['cfo'], why: 'Über dem Ansatz, aber vorab bewilligt.' },
  { who: 'Reto · IT', text: 'Hotel in Bern, CHF 245 pro Nacht. Reglement: höchstens CHF 220. Eine Ausnahme wurde nicht beantragt.', amount: 245, ok: 'part', modes: ['cfo'], why: 'Erstattet wird der Reglementsansatz von CHF 220. Den Rest trägt er selbst.' },
  { who: 'Kevin · Verkauf', text: 'Bahnbillett 2. Klasse zum Kunden nach St. Gallen, Beleg dabei.', amount: 46, ok: 'yes', modes: ['cfo'], why: 'Auch Kevin reicht manchmal korrekt ein.' },
  { who: 'Ursula · GL', text: 'Geschäftsessen mit drei Kunden, vier Personen, CHF 520. Reglement: höchstens CHF 80 pro Person.', amount: 520, ok: 'part', modes: ['cfo'], why: 'Vier mal CHF 80 sind CHF 320. Der Rest ist ihr Vergnügen.' },
  { who: 'Luca · Lernender', text: 'Beleg vom 3. März, eingereicht am 28. Mai. Reglement: Einreichen innert 60 Tagen.', amount: 58, ok: 'no', modes: ['cfo'], why: '86 Tage sind mehr als 60.' },
  { who: 'Nadia · Logistik', text: 'Beleg vom 3. März, eingereicht am 28. April. Reglement: Einreichen innert 60 Tagen.', amount: 58, ok: 'yes', modes: ['cfo'], why: '56 Tage. Knapp, aber fristgerecht.' },
  { who: 'Beat · Aussendienst', text: '312 km zum Kunden und zurück, 75 Rappen pro Kilometer, Fahrtenliste dabei. Abgerechnet: CHF 264.', amount: 264, ok: 'part', modes: ['cfo'], why: 'Nachrechnen: 312 mal 0.75 sind CHF 234, nicht 264.' },
  { who: 'Sandra · Marketing', text: '160 km zum Kunden und zurück, 75 Rappen pro Kilometer, Fahrtenliste dabei. Abgerechnet: CHF 120.', amount: 120, ok: 'yes', modes: ['cfo'], why: 'Nachgerechnet, stimmt.' },
  { who: 'Reto · IT', text: 'Zugbillett 1. Klasse Zürich–Olten. Reglement: 1. Klasse erst ab zwei Stunden Fahrt.', amount: 38, ok: 'part', modes: ['cfo'], why: 'Zürich–Olten dauert eine halbe Stunde. Erstattet wird die 2. Klasse.' },
  { who: 'Kevin · Verkauf', text: 'Kundenessen für CHF 140, Teilnehmer notiert. Als Beleg liegt nur der Zettel vom Kartenterminal bei.', amount: 140, ok: 'no', modes: ['cfo'], why: 'Der Kartenbeleg zeigt nur den Betrag. Es braucht die detaillierte Quittung.' },
  { who: 'Ursula · GL', text: 'Flug nach London in Economy, sechs Wochen vorab bewilligt. Auf dem Beleg auch: ein Parfum aus dem Bordverkauf für CHF 89.', amount: 412, ok: 'part', modes: ['cfo'], why: 'Der Flug ja, das Parfum nein.' },
  { who: 'Nadia · Logistik', text: 'Mittagessen auswärts für CHF 34, Beleg liegt bei. Reglement: Pauschale CHF 30 ohne Beleg oder effektive Kosten mit Beleg.', amount: 34, ok: 'yes', modes: ['cfo'], why: 'Mit Beleg gelten die effektiven Kosten.' },
  { who: 'Luca · Lernender', text: 'Mittagessen auswärts für CHF 34, kein Beleg. Reglement: Pauschale CHF 30 ohne Beleg oder effektive Kosten mit Beleg.', amount: 34, ok: 'part', modes: ['cfo'], why: 'Ohne Beleg gibt es die Pauschale von CHF 30.' },
  { who: 'Reto · IT', text: 'Zwei Hotelrechnungen für denselben Aufenthalt: eine vom Hotel, eine vom Buchungsportal.', amount: 378, ok: 'part', modes: ['cfo'], why: 'Ein Aufenthalt, eine Erstattung.' },
];

// ---------- Posteingang ----------
// ok: true = der linke Knopf (yes) ist richtig

const EVENTS = [
  { who: 'E-Mail · «CEO»', text: '«Bin im Meeting. Bitte sofort CHF 48’000 nach Zypern überweisen. Vertraulich!»', yes: 'Überweisen', no: 'Ignorieren, IT melden', ok: false, why: 'CEO-Fraud. Der echte Chef schreibt nie so höflich.' },
  { who: 'E-Mail · Lieferant', text: '«Wir haben eine neue IBAN. Bitte ab sofort nur noch dorthin zahlen.»', yes: 'IBAN ändern', no: 'Telefonisch rückfragen', ok: false, why: 'Stammdaten nie per E-Mail ändern. Rückruf auf die bekannte Nummer.' },
  { who: 'Kreditoren', text: 'Rechnung über CHF 12’400, die MWST-Nummer des Lieferanten fehlt.', yes: 'Vorsteuer abziehen', no: 'Korrekte Rechnung verlangen', ok: false, why: 'Ohne sauberen Beleg ist der Vorsteuerabzug bei der nächsten Kontrolle weg.' },
  { who: 'Kreditoren', text: 'Lieferant schickt eine «2. Mahnung». Die Rechnung ist seit drei Wochen bezahlt.', yes: 'Nochmals zahlen', no: 'Zahlungsnachweis schicken', ok: false, why: 'Doppelt zahlen ist grosszügig, aber falsch.' },
  { who: 'Kreditoren', text: '2 % Skonto bei Zahlung innert 10 Tagen. Liquidität ist vorhanden.', yes: 'Skonto nutzen', no: '30 Tage ausreizen', ok: true, why: '2 % für 20 Tage früher zahlen ist ein hervorragender Zins.' },
  { who: 'Revisionsstelle', text: 'Die Revisorin verlangt einen Beleg von vor sieben Jahren.', yes: 'Aus dem Archiv holen', no: '«Den gibt es nicht mehr»', ok: true, why: 'Aufbewahrungspflicht 10 Jahre (OR 958f).' },
  { who: 'Kunde', text: '«Machen wir es ohne Mehrwertsteuer? So unter Freunden.»', yes: 'Klar, ohne', no: 'Mit MWST fakturieren', ok: false, why: 'Das wäre Steuerhinterziehung, keine Freundschaft.' },
  { who: 'Kevin · Verkauf', text: 'Möchte einen Lohnvorschuss bar aus der Kasse. «Quittung braucht es nicht.»', yes: 'Auszahlen', no: 'Nur mit Quittung und Bewilligung', ok: false, why: 'Kein Kassenausgang ohne Beleg.' },
  { who: 'Ursula · GL', text: 'Die Familienferien sollen als «Strategie-Retreat» verbucht werden.', yes: 'Verbuchen', no: 'Als Privatbezug buchen', ok: false, why: 'Private Kosten gehören aufs Privatkonto.' },
  { who: 'Kreditoren', text: 'QR-Rechnung des Vermieters, fällig heute, Betrag stimmt mit dem Mietvertrag überein.', yes: 'Zahlen', no: 'Liegen lassen', ok: true, why: 'Geprüft, fällig, bezahlt. So einfach kann es sein.' },
  { who: 'Luca · Lernender', text: 'Fragt, ob er die Kasse zählen und das Ergebnis gleich selbst visieren darf.', yes: 'Ja, spart Zeit', no: 'Vier-Augen-Prinzip', ok: false, why: 'Zählen und Visieren macht nie dieselbe Person.' },
  { who: 'Ausgleichskasse', text: 'Akontorechnung AHV. Der Betrag passt zur gemeldeten Lohnsumme.', yes: 'Zahlen', no: 'Einsprache erheben', ok: true, why: 'Stimmt, also zahlen. Verzugszinsen sind teurer.' },
  { who: 'Verkauf', text: 'Neukunde bestellt für CHF 80’000 auf Rechnung. Der Betreibungsauszug zeigt sechs Einträge.', yes: 'Auf Rechnung liefern', no: 'Vorauskasse verlangen', ok: false, why: 'Sechs Betreibungen sind kein gutes Omen.' },
  { who: 'Bank', text: 'Der Zahlungslauf wartet auf die zweite Freigabe. Die Kollegin ist in den Ferien, ihr Passwort klebt am Bildschirm.', yes: 'Ihr Login benutzen', no: 'Stellvertretung anfragen', ok: false, why: 'Kollektivunterschrift heisst zwei Personen, nicht zwei Passwörter.' },
  { who: 'Kundendienst', text: 'Ein Kunde will die Rückerstattung auf ein anderes Konto als das, von dem er bezahlt hat.', yes: 'Dorthin überweisen', no: 'Nur aufs Ursprungskonto', ok: false, why: 'Geld geht dahin zurück, wo es herkam. Alles andere riecht nach Geldwäscherei.' },
  { who: 'Marktplatz', text: 'Ein Händler möchte seine Auszahlung diesen Monat bar am Empfang abholen.', yes: 'Bar auszahlen', no: 'Nur per Überweisung', ok: false, why: 'Auszahlungen gehen per Bank auf das hinterlegte Konto.' },
  { who: 'Lager', text: 'Inventurdifferenz: drei Spielkonsolen fehlen. Vorschlag des Lagerleiters: «Ausbuchen und gut ist.»', yes: 'Ausbuchen', no: 'Erst abklären', ok: false, why: 'Erst die Ursache suchen, dann buchen. Konsolen verdunsten nicht.' },
  { who: 'Einkauf', text: 'Der Lieferant gibt 5 % Rabatt, wenn die Rechnung aufs alte Jahr zurückdatiert wird.', yes: 'Machen wir', no: 'Datum bleibt korrekt', ok: false, why: 'Rückdatieren ist kein Rabatt, sondern ein Problem.' },
  { who: 'Marketing', text: 'Der 20-%-Gutscheincode soll als «Marketingaufwand» gebucht werden statt als Erlösminderung.', yes: 'Marketingaufwand', no: 'Erlösminderung', ok: false, why: 'Rabatte mindern den Erlös und damit auch die MWST.' },
  { who: 'Verkauf', text: 'Geschenkkarte über CHF 100 verkauft. Sofort als Umsatz buchen?', yes: 'Umsatz buchen', no: 'Als Verpflichtung buchen', ok: false, why: 'Umsatz ist es erst bei der Einlösung. Bis dahin schuldest du dem Kunden etwas.' },
  { who: 'Steuerverwaltung', text: 'Ankündigung einer MWST-Kontrolle in drei Wochen. Unterlagen der letzten fünf Jahre bereitstellen.', yes: 'Bereitstellen', no: 'Ferien eingeben', ok: true, why: 'Kooperieren. Die Ferien brauchst du danach.' },
  { who: 'HR', text: 'Neue Mitarbeiterin mit Aufenthaltsbewilligung B fängt an. Lohn wie bei allen anderen abrechnen?', yes: 'Wie alle anderen', no: 'Quellensteuer abziehen', ok: false, why: 'Ohne Niederlassungsbewilligung C wird in der Regel an der Quelle besteuert.' },
  { who: 'Zoll', text: 'Importlieferung aus Deutschland. Auf der Veranlagungsverfügung steht die Einfuhrsteuer.', yes: 'Als Vorsteuer abziehen', no: 'Als Aufwand buchen', ok: true, why: 'Die Einfuhrsteuer ist als Vorsteuer abziehbar.' },
  { who: 'Geschäftsleitung', text: 'Der Bonus wird im Januar ausbezahlt, verdient wurde er im alten Jahr.', yes: 'Im alten Jahr abgrenzen', no: 'Erst im Januar buchen', ok: true, why: 'Aufwand gehört in die Periode, in der er verursacht wurde.' },
  { who: 'Kollege', text: '«Kannst du mir kurz dein Login geben? Meins ist gesperrt.»', yes: 'Klar, hier', no: 'An die IT verweisen', ok: false, why: 'Dein Login, deine Buchungen, deine Verantwortung.' },
  { who: 'Kreditoren', text: 'Rechnung über CHF 380 für einen «Eintrag ins Firmenverzeichnis». Niemand hat das bestellt.', yes: 'Zahlen', no: 'Nicht zahlen', ok: false, why: 'Adressbuchschwindel. Ein Klassiker.' },
  { who: 'Debitoren', text: 'Ein Kunde hat 5 Rappen zu wenig bezahlt.', yes: 'Ausbuchen', no: 'Mahnen', ok: true, why: 'Die Mahnung kostet mehr als 5 Rappen. Kleindifferenz ausbuchen.' },

  // Nur nach CFO: der Chef hat Ideen
  { who: 'CFO', text: '«Buch die Januar-Umsätze noch in den Dezember. Wir brauchen die Zahl.»', yes: 'Umbuchen', no: 'Periodengerecht lassen', ok: false, modes: ['cfo'], why: 'Umsatz gehört in die Periode der Leistung. Auch wenn der Bonus daran hängt.' },
  { who: 'CFO', text: '«Lös die Garantierückstellung auf, dann stimmt das EBIT.»', yes: 'Auflösen', no: 'Nur wenn der Grund wegfällt', ok: false, modes: ['cfo'], why: 'Rückstellungen sind kein Sparschwein fürs Ergebnis.' },
  { who: 'CFO', text: '«Die Werbekampagne aktivieren wir. Ist ja eine Investition in die Marke.»', yes: 'Aktivieren', no: 'Als Aufwand buchen', ok: false, modes: ['cfo'], why: 'Werbung ist Aufwand. Die Marke freut sich trotzdem.' },
  { who: 'CFO', text: '«Das Lager bewerten wir dieses Jahr etwas optimistischer.»', yes: 'Aufwerten', no: 'Beim Niederstwert bleiben', ok: false, modes: ['cfo'], why: 'Vorräte höchstens zu Anschaffungskosten, bei tieferem Marktwert darunter (OR 960c).' },
  { who: 'CFO', text: '«Das Darlehen an mich muss die Revisionsstelle ja nicht unbedingt sehen.»', yes: 'Weglassen', no: 'Offenlegen', ok: false, modes: ['cfo'], why: 'Forderungen gegenüber Organen werden gesondert ausgewiesen (OR 959a).' },
  { who: 'CFO', text: '«Ich brauche die Abschlusszahlen bis heute Abend. Vorläufig reicht.»', yes: 'Liefern, als vorläufig markiert', no: 'Verweigern', ok: true, modes: ['cfo'], why: 'Vorläufig ist in Ordnung, solange es draufsteht.' },
];

const STOER = [
  { title: 'Papierstau', text: 'Der Drucker frisst gerade den Kontoauszug.', btn: 'Papier herausziehen', clicks: 6 },
  { title: 'Excel reagiert nicht', text: 'Die Datei «Abschluss_final_final2.xlsx» wurde nicht gespeichert.', btn: 'Warten und hoffen', clicks: 5 },
  { title: 'E-Banking gesperrt', text: 'Dreimal falsches Passwort. Der Kartenleser liegt irgendwo.', btn: 'Schublade durchsuchen', clicks: 8 },
  { title: 'Chef am Pult', text: 'Er erzählt vom Wochenende im Tessin. Ausführlich.', btn: '«Mhm.»', clicks: 7 },
  { title: 'ERP-Update', text: 'Bitte warten … 3 % … Das Fenster nicht schliessen.', btn: 'Hotline anrufen', clicks: 10 },
  { title: 'Kaffeemaschine leer', text: 'Niemand fühlt sich zuständig.', btn: 'Bohnen nachfüllen', clicks: 4 },
  { title: 'Videocall', text: 'Das «kurze Alignment» dauert schon 50 Minuten.', btn: 'Stumm schalten und nicken', clicks: 6 },
  { title: 'Retourenflut', text: 'Vierhundert Gutschriften warten auf Freigabe.', btn: 'Gutschrift freigeben', clicks: 12 },
  { title: 'Passwort abgelaufen', text: 'Mindestens 14 Zeichen, ein Sonderzeichen, keines der letzten 24.', btn: 'Neues Passwort erfinden', clicks: 5 },
  { title: 'Feueralarm (Übung)', text: 'Alle raus. Der Zahlungslauf läuft noch.', btn: 'Sammelplatz suchen', clicks: 6 },
  { title: 'Zügeltag', text: 'Das Team zieht ein Stockwerk höher. Dein Bildschirm ist in einer Kiste.', btn: 'Kisten öffnen', clicks: 9 },
];

// ---------- Minispiele ----------
// Die Runden baut game.js (ROUNDS), hier stehen Texte, Tempo und Fragen.

const GAMES = [
  { id: 'abst', name: 'Kontoabstimmung', desc: 'Bank gegen Buchhaltung: Finde die Zeile mit dem Zahlendreher.',
    rounds: 3, time: 12, secs: 120, min: 60, unlock: 300 },
  { id: 'soll', name: 'Soll oder Haben?', desc: 'Sechs Buchungen, sechs Sekunden pro Stück. Aktiven links, Passiven rechts.',
    rounds: 6, time: 6, secs: 120, min: 60, unlock: 1500 },
  { id: 'match', name: 'Drei-Weg-Abgleich', desc: 'Bestellung, Lieferschein, Rechnung. Passt alles zusammen?',
    rounds: 5, time: 9, secs: 140, min: 80, unlock: 2500 },
  { id: 'iban', name: 'Zahlungslauf-Kontrolle', desc: 'Vier IBAN, eine ist falsch. Finde sie, bevor das Geld weg ist.',
    rounds: 4, time: 12, secs: 130, min: 70, unlock: 4000 },
  { id: 'mwst', name: 'MWST im Kopf', desc: 'Brutto aus Netto, ohne Taschenrechner. Achtung, alte Sätze lauern.',
    rounds: 4, time: 12, secs: 150, min: 80, unlock: 6000 },
  { id: 'konto', name: 'Belege kontieren', desc: 'Welches Konto? Kontenrahmen KMU, ohne Spicken.',
    rounds: 5, time: 8, secs: 130, min: 70, unlock: 12000 },
  { id: 'lohn', name: 'Lohnabzüge', desc: 'Brutto rein, Abzüge raus. Wie viel geht an die Sozialversicherungen?',
    rounds: 4, time: 12, secs: 150, min: 90, unlock: 30000 },
  { id: 'recht', name: 'Paragrafenreiter', desc: 'Fristen, Sätze und Schwellen aus OR, MWSTG und Co.',
    rounds: 5, time: 10, secs: 160, min: 100, unlock: 80000 },
];

// Kontoart: A = Aktiven, P = Passiven, U = Aufwand, E = Ertrag
const ACCOUNTS = [
  ['Bank', 'A'], ['Kasse', 'A'], ['Debitoren', 'A'], ['Warenvorrat', 'A'], ['Fahrzeuge', 'A'], ['Mobiliar', 'A'],
  ['Kreditoren', 'P'], ['Bankdarlehen', 'P'], ['Eigenkapital', 'P'], ['Hypothek', 'P'],
  ['Lohnaufwand', 'U'], ['Mietaufwand', 'U'], ['Büroaufwand', 'U'],
  ['Warenertrag', 'E'], ['Dienstleistungsertrag', 'E'],
];

const VAT = [[8.1, 'Normalsatz'], [2.6, 'reduzierter Satz'], [3.8, 'Beherbergung']];
const LOHNABZUEGE = [['AHV/IV/EO', 5.3], ['ALV', 1.1]];

const ARTIKEL = [
  ['Kopfhörer', 79.9], ['USB-C-Kabel', 12.5], ['Bürostuhl', 249], ['Monitor 27 Zoll', 329],
  ['Kaffeebohnen 1 kg', 18.9], ['Laptop-Tasche', 45], ['Tintenpatrone', 32.4], ['Spielkonsole', 449],
];

// Kontenrahmen KMU (Auszug)
const KONTEN = {
  1000: 'Kasse', 1020: 'Bank', 1100: 'Forderungen aus Lieferungen und Leistungen', 1200: 'Handelswaren',
  1500: 'Maschinen und Apparate', 1510: 'Mobiliar und Einrichtungen', 2000: 'Verbindlichkeiten aus Lieferungen und Leistungen',
  3200: 'Handelserlöse', 4200: 'Handelswarenaufwand', 5000: 'Lohnaufwand', 5700: 'Sozialversicherungsaufwand',
  5800: 'Übriger Personalaufwand', 6000: 'Raumaufwand', 6100: 'Unterhalt, Reparaturen, Ersatz',
  6200: 'Fahrzeug- und Transportaufwand', 6300: 'Sachversicherungen, Abgaben, Gebühren',
  6400: 'Energie- und Entsorgungsaufwand', 6500: 'Verwaltungsaufwand', 6570: 'Informatikaufwand',
  6600: 'Werbeaufwand', 6800: 'Abschreibungen', 6900: 'Finanzaufwand', 8900: 'Direkte Steuern',
};

const BELEGE = [
  ['Miete Büro Januar', 6000], ['Stromrechnung', 6400], ['Druckerpapier und Toner', 6500],
  ['Lizenz Buchhaltungssoftware', 6570], ['Stelleninserat', 5800], ['Plakatkampagne', 6600],
  ['Löhne Dezember', 5000], ['AHV-Beiträge Arbeitgeber', 5700], ['Wareneinkauf Kopfhörer', 4200],
  ['Verkauf im Onlineshop', 3200], ['Diesel für den Lieferwagen', 6200], ['Prämie Betriebshaftpflicht', 6300],
  ['Abschreibung Lagerregale', 6800], ['Bankspesen und Zinsen', 6900], ['Kauf Gabelstapler', 1500],
  ['Neue Bürostühle', 1510], ['Reparatur Kaffeemaschine', 6100], ['Rechnung Gewinnsteuer', 8900],
];

// [Frage, richtig, falsch, falsch]
const QUIZ = [
  ['Wie lange müssen Geschäftsbücher und Belege aufbewahrt werden? (OR 958f)', '10 Jahre', '5 Jahre', '7 Jahre'],
  ['Innert welcher Frist nach Quartalsende ist die MWST-Abrechnung einzureichen?', '60 Tage', '30 Tage', '90 Tage'],
  ['Wann muss die ordentliche Generalversammlung stattfinden? (OR 699)', 'Innert 6 Monaten nach Geschäftsjahresende', 'Innert 3 Monaten', 'Innert 12 Monaten'],
  ['Wie hoch ist der Verzugszins ohne andere Abrede? (OR 104)', '5 %', '3 %', '8.1 %'],
  ['Wie hoch ist die Verrechnungssteuer auf Dividenden?', '35 %', '25 %', '15 %'],
  ['Ab welchem Jahresumsatz wird ein Unternehmen MWST-pflichtig? (MWSTG 10)', 'CHF 100’000', 'CHF 50’000', 'CHF 500’000'],
  ['Wie hoch ist das Mindestkapital einer AG? (OR 621)', 'CHF 100’000', 'CHF 20’000', 'CHF 250’000'],
  ['Wie hoch ist das Stammkapital einer GmbH mindestens? (OR 773)', 'CHF 20’000', 'CHF 10’000', 'CHF 50’000'],
  ['Wie viele Wochen Ferien gibt es mindestens ab 20 Jahren? (OR 329a)', '4 Wochen', '5 Wochen', '3 Wochen'],
  ['Wie lange darf die Probezeit höchstens dauern? (OR 335b)', '3 Monate', '1 Monat', '6 Monate'],
  ['Kündigungsfrist im ersten Dienstjahr nach der Probezeit? (OR 335c)', '1 Monat', '2 Monate', '3 Monate'],
  ['Wie lange ist die allgemeine Verjährungsfrist für Forderungen? (OR 127)', '10 Jahre', '5 Jahre', '20 Jahre'],
  ['Ab welchem Umsatz muss ein Einzelunternehmen doppelt Buch führen? (OR 957)', 'CHF 500’000', 'CHF 100’000', 'CHF 1 Mio.'],
  ['Wie hoch ist der Arbeitnehmeranteil AHV/IV/EO?', '5.3 %', '10.6 %', '4.35 %'],
  ['Bis zu welchem Jahreslohn werden ALV-Beiträge erhoben (Stand 2026)?', 'CHF 148’200', 'CHF 126’000', 'CHF 250’000'],
  ['Kilometeransatz fürs Privatauto auf Geschäftsfahrt (Steuerjahr 2026)?', '75 Rappen', '70 Rappen', '1 Franken'],
  ['Bis zu wie vielen Vollzeitstellen ist ein Verzicht auf die Revision möglich? (OR 727a)', '10', '50', '250'],
  ['Wie hoch ist der reduzierte MWST-Satz, etwa auf Lebensmitteln?', '2.6 %', '2.5 %', '3.8 %'],
];

// ---------- Zwischenfragen ----------
// Ab und zu steht jemand am Pult und will wissen, was die Buchhaltung eigentlich macht.
// Beide Antworten (a) sind richtig. Fürs Antworten gibt es einen Anteil des Kontostands (MODES.bonus).

const FRAGEN = [
  { who: 'Kevin · Verkauf', q: '«Was macht ihr eigentlich ausser dem Monatsabschluss?»',
    a: ['Den nächsten Monatsabschluss.', 'Deine Spesen. Dreimal, bis sie stimmen.'] },
  { who: 'Sandra · Marketing', q: '«Ihr drückt doch den ganzen Tag nur Knöpfe, oder?»',
    a: ['Ja. Aber die richtigen.', 'Genau. Einer davon zahlt deinen Lohn.'] },
  { who: 'Reto · IT', q: '«Macht das nicht längst alles das System?»',
    a: ['Doch. Und wir machen das System wieder ganz.', 'Klar. Wir sagen ihm nur jeden Tag, was es falsch gemacht hat.'] },
  { who: 'Luca · Lernender', q: '«Warum dauert ein Monatsabschluss eigentlich einen ganzen Monat?»',
    a: ['Weil der Monat so lange dauert.', 'Tut er nicht. Wir warten auf eure Belege.'] },
  { who: 'Ursula · GL', q: '«Kann man die Zahlen nicht einfach etwas schöner machen?»',
    a: ['Schöner ja. Richtiger nein.', 'Gern. In welcher Schriftart?'] },
  { who: 'Beat · Aussendienst', q: '«Wozu braucht ihr eigentlich jeden einzelnen Beleg?»',
    a: ['Wir sammeln sie. Deiner fehlt uns noch.', 'Für die Revision. Und fürs Gefühl.'] },
  { who: 'Nadia · Logistik', q: '«Bei euch ist doch nur Ende Monat Stress, oder?»',
    a: ['Ja. Und Anfang Monat. Und dazwischen.', 'Nur an Tagen, die auf «-tag» enden.'] },
  { who: 'Kevin · Verkauf', q: '«Excel kann doch jeder. Was ist daran ein Beruf?»',
    a: ['Stimmt. Zeig mir kurz deinen SVERWEIS.', 'Öffnen kann es jeder. Schliessen ohne Fehlermeldung ist der Beruf.'] },
  { who: 'Luca · Lernender', q: '«Was passiert eigentlich, wenn ihr mal einen Tag fehlt?»',
    a: ['Nichts. Bis zum 25.', 'Am ersten Tag nichts. Am zweiten ruft die Bank an.'] },
  { who: 'Sandra · Marketing', q: '«Soll und Haben, ist das nicht einfach Plus und Minus?»',
    a: ['Fast. Nur andersherum. Manchmal.', 'Ja. So wie ein Logo einfach ein Bild ist.'] },
  { who: 'Reto · IT', q: '«Warum sucht ihr stundenlang nach 5 Rappen?»',
    a: ['Weil sie sich nie allein verstecken.', 'Aus Prinzip. Und weil sie meistens 5’000 Franken mitbringen.'] },
  { who: 'Ursula · GL', q: '«Könnt ihr den Jahresabschluss nicht einfach früher machen?»',
    a: ['Gern. Wann ist das Jahr denn fertig?', 'Klar. Den vom letzten Jahr hätte ich schon da.'] },
  { who: 'Beat · Aussendienst', q: '«Habt ihr in der Buchhaltung eigentlich auch Kundenkontakt?»',
    a: ['Ja. Mit denen, die nicht zahlen.', 'Täglich. Wir nennen sie Debitoren.'] },
  { who: 'Nadia · Logistik', q: '«Zählt ihr eigentlich den ganzen Tag Geld?»',
    a: ['Nein. Wir zählen, wohin es gegangen ist.', 'Schön wärs. Wir zählen Belege.'] },
  { who: 'Luca · Lernender', q: '«Wieso ist es bei euch immer so ruhig?»',
    a: ['Wir rechnen. Innerlich ist es laut.', 'Das ist keine Ruhe. Das ist Konzentration auf Zeile 4’112.'] },
  { who: 'Kevin · Verkauf', q: '«Ohne uns im Verkauf hättet ihr ja gar nichts zu buchen, oder?»',
    a: ['Stimmt. Und ohne uns wüsstest du nicht, ob es sich gelohnt hat.', 'Richtig. Danke auch für die Gutschriften.'] },
  { who: 'Sandra · Marketing', q: '«Braucht es euch überhaupt noch, jetzt wo es KI gibt?»',
    a: ['Frag die KI, wer ihre Rechnung bezahlt.', 'Ja. Jemand muss der KI erklären, was ein Beleg von Kevin ist.'] },
  { who: 'Der CEO · im Lift', q: '«Und, was läuft so in der Buchhaltung?»',
    a: ['Alles. Darum hören Sie nichts von uns.', 'Der Zahlungslauf. Bitte nicht anstupsen.'] },
  { who: 'Reto · IT', q: '«Warum müsst ihr alles zehn Jahre aufbewahren?»',
    a: ['Das Gesetz will es so (OR 958f). Wir hätten auch gern mehr Platz.', 'Sammlerstücke. Der Beleg von 2017 ist heute schon etwas wert.'] },
  { who: 'Ursula · GL', q: '«Die Buchhaltung ist doch eigentlich nur eine Kostenstelle, oder?»',
    a: ['Ja. Die einzige, die alle anderen kennt.', 'Stimmt. Und zwar die, die Ihren Bonus ausrechnet.'] },
  { who: 'Beat · Aussendienst', q: '«Warum bekomme ich meine Spesen nicht sofort?»',
    a: ['Weil «sofort» kein Zahlungslauf ist.', 'Bekommst du. Sofort nach dem Beleg.'] },
  { who: 'Nadia · Logistik', q: '«Könnt ihr nicht einfach runden?»',
    a: ['Können schon. Dürfen nicht.', 'Tun wir. Auf 5 Rappen. Mehr Abenteuer ist nicht drin.'] },
  { who: 'Luca · Lernender', q: '«Was ist eigentlich das Spannendste an eurem Job?»',
    a: ['Wenn die Bilanz aufgeht. Beim ersten Versuch.', 'Der Moment, bevor man auf «Zahlungslauf ausführen» klickt.'] },
  { who: 'Kevin · Verkauf', q: '«Ab dem 10. habt ihr doch nichts mehr zu tun, oder?»',
    a: ['Doch. Wir warten auf deine Belege vom letzten Monat.', 'Ab dem 10. beginnt der Lohnlauf. Den Lohnlauf magst du.'] },
  { who: 'Luca · Lernender', q: '«Ist ein Zahlendreher wirklich so schlimm?»',
    a: ['Frag den Lieferanten, der 9’100 statt 1’900 bekommen hat.', 'Kommt darauf an, ob es dein Lohn ist.'] },
  { who: 'Sandra · Marketing', q: '«Wieso sagt ihr eigentlich zu allem zuerst Nein?»',
    a: ['Stimmt nicht. Manchmal sagen wir «Beleg?».', 'Nein.'] },
  { who: 'Reto · IT', q: '«Was macht ihr, wenn das ERP mal einen Tag nicht läuft?»',
    a: ['Dasselbe wie sonst. Nur auf Papier und mit mehr Kaffee.', 'Wir schauen dich an.'] },
  { who: 'Ursula · GL', q: '«Wofür braucht ihr vier Augen? Zwei sehen doch auch alles.»',
    a: ['Zwei sehen den Betrag. Die anderen zwei die IBAN.', 'Ein Paar schaut hin, das andere schaut dem ersten zu.'] },
  { who: 'Beat · Aussendienst', q: '«Ist bei euch am Freitagnachmittag überhaupt noch jemand da?»',
    a: ['Ja. Der Zahlungslauf geht nicht von allein ins Wochenende.', 'Immer. Jemand muss um 16:55 deine Spesen entgegennehmen.'] },
  { who: 'Nadia · Logistik', q: '«Merkt eigentlich jemand, wenn ihr einen Fehler macht?»',
    a: ['Ja. Wir. Meistens nachts um drei.', 'Die Revision. Zuverlässig ein Jahr später.'] },
];

// Zweite Zeile der Meldung nach einer beantworteten Zwischenfrage
const GEDULD = [
  'Weil du freundlich geblieben bist.',
  'Fürs Zuhören, Erklären und Nichtseufzen.',
  'Weil du nicht mit den Augen gerollt hast. Sichtbar zumindest.',
  'Aufklärungsarbeit gehört auch verbucht.',
];

// ---------- Drumherum ----------

const NEWS = [
  'Heute im Angebot: Kontoabstimmung. Morgen auch.',
  'Belege bitte 10 Jahre aufbewahren (OR 958f). Auch die vom Apéro.',
  'Die Differenz beträgt 5 Rappen. Sie beträgt immer 5 Rappen.',
  'Tipp: Tippe «Differenz» ins Suchfeld. Vielleicht findest du sie ja.',
  '«Du drückst ja nur Knöpfe.» – Ja. Aber die richtigen.',
  'MWST-Normalsatz 8.1 %, reduziert 2.6 %, Beherbergung 3.8 %. Gern geschehen.',
  'Soll an Haben. Immer. Auch am Freitag um 16:55 Uhr.',
  'Spesen ohne Beleg sind wie Ferien ohne Antrag: schön, aber abgelehnt.',
  'Rückgabequote dieser Buchhaltung: 0 %. Garantiefalldauer: bis zum nächsten Abschluss.',
  'Preisentwicklung: Alles wird teurer. Auch deine Lernenden.',
  'Black-Friday-Wochen im November: mehr Umsatz, mehr Buchungen, mehr Kaffee.',
  'Bewerten darf nur, wer gekauft hat. Über den Abschluss meckern nur, wer mitgeholfen hat.',
  'Grosse Onlinehändler verschicken bis zu 90’000 Pakete am Tag. Jedes ist eine Buchung.',
  'Kilometeransatz 2026: 75 Rappen. Kevin rechnet trotzdem mit 1.20.',
  'ALV-Beiträge nur bis CHF 148’200 Jahreslohn. Betrifft dich eher nicht.',
  'Im Januar kommen die Weihnachtsgeschenke zurück. Und mit ihnen die Gutschriften.',
  'Drei Raten ohne Gebühr heisst für dich: drei Zahlungseingänge zum Abstimmen.',
  'Nach OR reicht das Minimum. Nach Swiss GAAP FER zählt das Bild. Nach CFO zählt das EBIT.',
  'Swiss GAAP FER heisst «true and fair view». Der CFO liest nur «view».',
  'Häufigste Frage an die Buchhaltung: «Was macht ihr eigentlich?» Zweithäufigste: «Wo bleibt mein Geld?»',
];

const RANKS = [
  [0, 'Praktikantin Knopfdruck'], [1e3, 'Sachbearbeiterin Knöpfe'], [1e5, 'Senior Button Managerin'],
  [1e7, 'Head of Klicking'], [1e9, 'Chief Button Officer'], [1e12, 'Eidg. dipl. Knöpfchendrückerin'],
  [1e14, 'Ehrenpräsidentin der Knopfdruck-Kammer'],
];

// ---------- Erfolge ----------
// ok bekommt den Spielstand. Die Zählhilfen (count) stehen in game.js.

const ACHS = [
  { id: 'c1', name: 'Erster Knopf', desc: 'Einmal gedrückt.', ok: s => s.clicks >= 1 },
  { id: 'c1000', name: 'Sehnenscheidenentzündung', desc: '1’000 Knöpfe gedrückt.', ok: s => s.clicks >= 1000 },
  { id: 'c10k', name: 'Karpaltunnel', desc: '10’000 Knöpfe gedrückt. Die SUVA schickt eine Broschüre.', ok: s => s.clicks >= 10000 },
  { id: 'deleg', name: 'Delegieren gelernt', desc: 'Erste Hilfe eingestellt.', ok: s => count.hires(s) >= 1 },
  { id: 'hire25', name: 'Kleines Team', desc: '25 Mal Personal oder Software eingestellt.', ok: s => count.hires(s) >= 25 },
  { id: 'hire100', name: 'Grossraumbüro', desc: '100 Mal eingestellt. Jemand muss die Pflanzen giessen.', ok: s => count.hires(s) >= 100 },
  { id: 'allprod', name: 'Vollbesetzung', desc: 'Von allem mindestens eines im Team.', ok: s => PRODUCERS.every(p => s.own[p.id] > 0) },
  { id: 'upg10', name: 'Stammkundin', desc: '10 Stück Zubehör gekauft.', ok: s => count.upgs(s) >= 10 },
  { id: 'upgall', name: 'Ausverkauft', desc: 'Sämtliches Zubehör gekauft.', ok: s => count.upgs(s) >= UPGRADES.length },
  { id: 'catkredi', name: 'Kreditoren-Königin', desc: 'Alles Zubehör für die Kreditoren gekauft.', ok: s => count.catDone(s, 'kredi') },
  { id: 'catdebi', name: 'Debitoren-Dompteurin', desc: 'Alles Zubehör für die Debitoren gekauft.', ok: s => count.catDone(s, 'debi') },
  { id: 'catspesen', name: 'Spesen-Sheriff', desc: 'Alles Zubehör für die Spesen gekauft.', ok: s => count.catDone(s, 'spesen') },
  { id: 'catlohn', name: 'Payroll-Päpstin', desc: 'Alles Zubehör für den Lohn gekauft.', ok: s => count.catDone(s, 'lohn') },
  { id: 'sp10', name: 'Spesenritterin', desc: '10 Spesen richtig beurteilt.', ok: s => s.spOk >= 10 },
  { id: 'sp50', name: 'Beleg-Detektivin', desc: '50 Spesen richtig beurteilt.', ok: s => s.spOk >= 50 },
  { id: 'streak', name: 'Unbestechlich', desc: '10 Spesen in Folge richtig.', ok: s => s.best >= 10 },
  { id: 'streak25', name: 'Weisse Weste', desc: '25 Spesen in Folge richtig.', ok: s => s.best >= 25 },
  { id: 'spbad', name: 'Grosszügig', desc: '5 Spesen falsch beurteilt. Die Revision möchte dich sprechen.', ok: s => s.spBad >= 5 },
  { id: 'ev10', name: 'Compliance Officer', desc: '10 Entscheide im Posteingang richtig gefällt.', ok: s => s.evOk >= 10 },
  { id: 'ev50', name: 'Hausjuristin', desc: '50 Entscheide im Posteingang richtig gefällt.', ok: s => s.evOk >= 50 },
  { id: 'stoer5', name: 'Facility Management', desc: '5 Störungen behoben. Steht nicht im Stellenbeschrieb.', ok: s => s.stoerFixed >= 5 },
  { id: 'stoer25', name: 'Hauswartin ehrenhalber', desc: '25 Störungen behoben.', ok: s => s.stoerFixed >= 25 },
  { id: 'lohn12', name: 'Zwölf Zahltage', desc: '12 Lohnläufe durchgeführt.', ok: s => (s.done.lohn || 0) >= 12 },
  { id: 'zahl50', name: 'Zahlungslauf-Routine', desc: '50 Zahlungsläufe ausgeführt.', ok: s => (s.done.zahllauf || 0) >= 50 },
  { id: 'mwst4', name: 'ESTV-Liebling', desc: '4 MWST-Abrechnungen pünktlich eingereicht.', ok: s => (s.done.mwst || 0) >= 4 },
  { id: 'frist100', name: 'Termintreu', desc: '100 Fristen erledigt.', ok: s => count.fristen(s) >= 100 },
  { id: 'frist1000', name: 'Fristenkalender in Person', desc: '1’000 Fristen erledigt.', ok: s => count.fristen(s) >= 1000 },
  { id: 'bf', name: 'Black-Friday-Überlebende', desc: '10 Fristen während der Black-Friday-Wochen erledigt.', ok: s => s.bfDone >= 10 },
  { id: 'jahr1', name: 'Décharge erteilt', desc: 'Ersten Jahresabschluss gemacht.', ok: s => s.years >= 1 },
  { id: 'jahr5', name: 'Fünfjahresplan', desc: '5 Geschäftsjahre abgeschlossen.', ok: s => s.years >= 5 },
  { id: 'jahr10', name: 'Aufbewahrungsfrist erreicht', desc: '10 Geschäftsjahre. Die Belege vom ersten Jahr dürften jetzt weg. Theoretisch.', ok: s => s.years >= 10 },
  { id: 'jahr25', name: 'Firmenjubiläum', desc: '25 Geschäftsjahre abgeschlossen. Es gibt Kuchen.', ok: s => s.years >= 25 },
  { id: 'diff', name: 'Die 5 Rappen', desc: 'Eine Differenz gefunden.', ok: s => s.diffs >= 1 },
  { id: 'diff10', name: 'Rappenspalterin', desc: '10 Differenzen gefunden.', ok: s => s.diffs >= 10 },
  { id: 'mg5', name: 'Fehlerfrei', desc: '5 Minispiele ohne Fehler abgeschlossen.', ok: s => s.mgWins >= 5 },
  { id: 'mg25', name: 'Kopfrechnerin', desc: '25 Minispiele ohne Fehler abgeschlossen.', ok: s => s.mgWins >= 25 },
  { id: 'mgall', name: 'Allrounderin', desc: 'Jedes Minispiel einmal fehlerfrei gespielt.', ok: s => GAMES.every(g => s.mgPerfect[g.id]) },
  { id: 'friday', name: 'Freitag, 16:55', desc: 'An einem Freitag nach 16:55 Uhr den Knopf gedrückt. Soll an Haben.', ok: s => s.friday },
  { id: 'night', name: 'Überstunden', desc: 'Zwischen 23 und 6 Uhr den Knopf gedrückt. Nachtarbeit wäre bewilligungspflichtig (ArG 17).', ok: s => s.night },
  { id: 'mio', name: 'Erste Million', desc: 'CHF 1 Mio. verbucht.', ok: s => s.total >= 1e6 },
  { id: 'mrd', name: 'Milliardenbilanz', desc: 'CHF 1 Mrd. verbucht.', ok: s => s.total >= 1e9 },
  { id: 'umsatz', name: 'Ein Jahr Onlinehandel', desc: 'CHF 3.76 Mrd. verbucht. So viel setzt ein grosser Schweizer Onlinehändler im Jahr um.', ok: s => s.total >= 3.76e9 },
  { id: 'bio', name: 'Billionenbilanz', desc: 'CHF 1 Bio. verbucht. Die Nationalbank ruft an.', ok: s => s.total >= 1e12 },
  { id: 'ferjahr', name: 'True and fair view', desc: 'Einen Jahresabschluss nach Swiss GAAP FER gemacht.', ok: s => s.ferYears >= 1 },
  { id: 'cfojahr', name: 'Bilanz nach CFO', desc: 'Einen Jahresabschluss im schwersten Standard überlebt.', ok: s => s.cfoYears >= 1 },
  { id: 'part10', name: 'Rotstift', desc: '10 Spesenanträge korrekt gekürzt.', ok: s => s.partOk >= 10 },
  { id: 'missed10', name: 'Fristerstreckung abgelehnt', desc: '10 Fristen verpasst. Der Kalender war da, du nicht.', ok: s => s.missed >= 10 },
  { id: 'frage1', name: 'Hast du kurz?', desc: 'Die erste Zwischenfrage freundlich beantwortet.', ok: s => s.asked >= 1 },
  { id: 'frage25', name: 'Auskunftsbüro', desc: '25 Zwischenfragen beantwortet, ohne mit den Augen zu rollen.', ok: s => s.asked >= 25 },
];
