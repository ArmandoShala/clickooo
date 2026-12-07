'use strict';

const KEY = 'clickooo-save-v1';
const MONTH = 60; // Sekunden pro Spielmonat
const OFFLINE_CAP = 8 * 3600;
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

// ---------- Daten ----------

const PRODUCERS = [
  { id: 'kv', icon: '🧑‍🎓', brand: 'KV-Lernende/r', name: '1. Lehrjahr', cost: 15, cps: 0.1, stars: 4, n: 212,
    desc: 'Kontiert zuverlässig alles auf 6500 Büroaufwand.' },
  { id: 'makro', icon: '📊', brand: 'Excel', name: 'Makro «final_v7_NEU»', cost: 100, cps: 1, stars: 3, n: 1873,
    desc: 'Niemand weiss, wer es geschrieben hat. Niemand traut sich, es anzufassen.' },
  { id: 'kredi', icon: '🧾', brand: 'Sachbearbeiter/in', name: 'Kreditoren', cost: 1100, cps: 8, stars: 5, n: 96,
    desc: 'Scannt QR-Rechnungen schneller als du «Zahlungslauf» sagen kannst.' },
  { id: 'lohn', icon: '💶', brand: 'Lohnbuchhalter/in', name: 'mit Swissdec-Trauma', cost: 12000, cps: 47, stars: 4, n: 58,
    desc: 'Kennt alle Abzüge auswendig. Auch deine.' },
  { id: 'treu', icon: '👩‍💼', brand: 'Treuhänder/in', name: 'mit eidg. Fachausweis', cost: 130000, cps: 260, stars: 5, n: 41,
    desc: 'Verrechnet pro angefangene Viertelstunde. Diese Beschreibung kostet CHF 45.–.' },
  { id: 'erp', icon: '🖥️', brand: 'ERP-System', name: '«Rechenschieber 2000»', cost: 1.4e6, cps: 1400, stars: 2, n: 3044,
    desc: 'Einführung dauert 6 Monate. Seit 4 Jahren.' },
  { id: 'ctrl', icon: '📈', brand: 'Controller/in', name: 'PowerPoint-zertifiziert', cost: 2e7, cps: 7800, stars: 4, n: 27,
    desc: 'Macht aus deinen Zahlen Folien, die niemand liest.' },
  { id: 'wp', icon: '🔍', brand: 'Wirtschaftsprüfer/in', name: 'dipl., zugelassen', cost: 3.3e8, cps: 44000, stars: 3, n: 19,
    desc: 'Möchte «nur kurz» drei Ordner sehen. Bleibt zwei Wochen.' },
  { id: 'cfo', icon: '👔', brand: 'CFO', name: 'mit Aktienoptionen', cost: 5.1e9, cps: 260000, stars: 4, n: 8,
    desc: 'Fragt jeden Montag, ob der Abschluss schon fertig ist.' },
  { id: 'ki', icon: '🤖', brand: 'KI-Buchhaltung', name: '«KnopfGPT»', cost: 7.5e10, cps: 1.6e6, stars: 5, n: 1,
    desc: 'Drückt den Knopf selbst. Halluziniert nur gelegentlich einen Kontenrahmen.' },
];

// kind: 'click' multipliziert den Klickwert, 'all' die gesamte Produktion
const UPGRADES = [
  { id: 'maus', icon: '🖱️', brand: 'Ergonomische Maus', name: 'vertikal', cost: 100, kind: 'click', mult: 2, desc: 'Klickwert ×2. Die SUVA wäre stolz.' },
  { id: 'kaffee', icon: '☕', brand: 'Kaffee-Vollautomat', name: 'fürs Büro', cost: 1000, kind: 'all', mult: 1.1, desc: 'Produktion +10 %. Entkalken macht wieder niemand.' },
  { id: 'screen', icon: '🖥️', brand: 'Zweiter Bildschirm', name: '27 Zoll', cost: 5000, kind: 'click', mult: 2, desc: 'Klickwert ×2. Links Beleg, rechts Buchung.' },
  { id: 'ctrlc', icon: '⌨️', brand: 'Tastenkürzel', name: 'Ctrl+C / Ctrl+V', cost: 50000, kind: 'click', mult: 2, desc: 'Klickwert ×2. Eine Weiterbildung, die sich lohnt.' },
  { id: 'pult', icon: '🪑', brand: 'Stehpult', name: 'höhenverstellbar', cost: 500000, kind: 'all', mult: 1.15, desc: 'Produktion +15 %. Wird nach zwei Wochen nie mehr hochgefahren.' },
  { id: 'home', icon: '🏡', brand: 'Homeoffice-Tag', name: 'am Freitag', cost: 5e6, kind: 'all', mult: 1.2, desc: 'Produktion +20 %. Die Waschmaschine läuft nebenbei.' },
  { id: 'qr', icon: '📱', brand: 'QR-Rechnungs-Scanner', name: 'Pro', cost: 5e7, kind: 'click', mult: 3, desc: 'Klickwert ×3. Nie mehr 27-stellige Referenznummern abtippen.' },
  { id: 'elm', icon: '🔌', brand: 'Swissdec-Schnittstelle', name: 'ELM', cost: 1e9, kind: 'all', mult: 1.25, desc: 'Produktion +25 %. Lohnmeldungen per Knopfdruck. Passt.' },
];

// cd in Spielmonaten, secs = Belohnung in Sekunden Produktion, min = Mindestbelohnung
const ACTIONS = [
  { id: 'lohn', name: 'Lohnlauf', cycle: 'monatlich', cd: 1, secs: 40, min: 20, unlock: 0,
    desc: 'Brutto minus AHV/IV/EO (5.3 %), ALV (1.1 %), BVG und NBU. Zahltag am 25.',
    msg: 'Löhne sind raus. Netto bleibt wie immer weniger als gedacht.' },
  { id: 'monat', name: 'Monatsabschluss', cycle: 'monatlich', cd: 1, secs: 60, min: 30, unlock: 100,
    desc: 'Abgrenzungen buchen, Konten abstimmen, Durchlaufkonten auf null.',
    msg: 'Monat abgeschlossen. Bank stimmt. Fast.' },
  { id: 'mahn', name: 'Mahnlauf', cycle: 'alle 2 Monate', cd: 2, secs: 100, min: 60, unlock: 500,
    desc: 'Verzugszins 5 % (OR 104). Dritte Mahnung, danach Betreibung.',
    msg: 'Mahnungen verschickt. Der Kunde «hat die Rechnung nie erhalten».' },
  { id: 'mwst', name: 'MWST-Abrechnung', cycle: 'quartalsweise', cd: 3, secs: 240, min: 200, unlock: 2000,
    desc: 'Normalsatz 8.1 %. Einreichen innert 60 Tagen nach Quartalsende.',
    msg: 'MWST eingereicht. Die Vorsteuer hat dich gerettet.' },
  { id: 'quartal', name: 'Quartalsabschluss', cycle: 'quartalsweise', cd: 3, secs: 300, min: 250, unlock: 5000,
    desc: 'Reporting an die Geschäftsleitung, die es garantiert nicht liest.',
    msg: 'Quartal zu. Die GL will «die Zahlen nochmals anders».' },
  { id: 'halb', name: 'Halbjahresabschluss', cycle: 'halbjährlich', cd: 6, secs: 720, min: 1500, unlock: 50000,
    desc: 'Zwischenabschluss. Die Bank will ihn, sonst niemand.',
    msg: 'Halbjahr abgeschlossen. Die Bank ist zufrieden.' },
  { id: 'dreizehn', name: '13. Monatslohn', cycle: 'jährlich', cd: 12, secs: 900, min: 5000, unlock: 100000,
    desc: 'Im Dezember. Alle sind eine Woche lang nett zu dir.',
    msg: 'Dreizehnter ausbezahlt. Du bist kurz die beliebteste Person im Haus.' },
  { id: 'ausweis', name: 'Lohnausweise & AHV-Meldung', cycle: 'jährlich', cd: 12, secs: 1200, min: 8000, unlock: 200000,
    desc: 'Lohnausweis für alle, Lohnmeldung an die Ausgleichskasse bis 30. Januar.',
    msg: 'Lohnausweise verschickt. Drei kommen wegen der Spesenziffer zurück.' },
  { id: 'jahr', name: 'Jahresabschluss', cycle: 'jährlich', cd: 12, secs: 1800, min: 20000, unlock: 500000,
    desc: 'Bilanz, Erfolgsrechnung, Anhang (OR 959 ff.). Belege 10 Jahre aufbewahren (OR 958f). Gibt dauerhaft +10 % Produktion.',
    msg: 'Geschäftsjahr abgeschlossen. +10 % Produktion dank Berufserfahrung.' },
  { id: 'revision', name: 'Revision', cycle: 'jährlich', cd: 12, secs: 1500, min: 30000, unlock: 2e6,
    desc: 'Eingeschränkte Revision (OR 727a). Bitte alle Belege. Ja, alle.',
    msg: 'Revisionsbericht ohne Einschränkung. Die Differenz von 5 Rappen bleibt ungeklärt.' },
  { id: 'gv', name: 'Generalversammlung', cycle: 'jährlich', cd: 12, secs: 1500, min: 50000, unlock: 1e7,
    desc: 'Innert 6 Monaten nach Geschäftsjahresende (OR 699). Dividende minus 35 % Verrechnungssteuer.',
    msg: 'Décharge erteilt. Es gab Apéro.' },
];

const CLAIMS = [
  { who: 'Beat · Aussendienst', text: 'Geschäftsessen mit Kunde, Beleg und Teilnehmerliste liegen bei.', amount: 84.5, ok: true, why: 'Beleg da, Kunde genannt, Betrag vernünftig.' },
  { who: 'Kevin · Verkauf', text: '«Kundenakquise» auf Mallorca, 4 Nächte all-inclusive.', amount: 1890, ok: false, why: 'Ferien sind keine notwendige Auslage (OR 327a).' },
  { who: 'Sandra · Marketing', text: 'Bahnbillett Zürich–Bern retour, 2. Klasse mit Halbtax.', amount: 51, ok: true, why: 'Günstigste zumutbare Variante. Genau so.' },
  { who: 'Reto · IT', text: 'Parkbusse während Kundentermin.', amount: 40, ok: false, why: 'Bussen sind persönlich und werden nicht erstattet.' },
  { who: 'Ursula · GL', text: 'Flug und Hotel für Messe. Abreise morgen früh, vorab nichts bewilligt.', amount: 1240, ok: false, why: 'Zu kurzfristig: Reisen brauchen eine Vorabgenehmigung.' },
  { who: 'Luca · Lernender', text: 'Mittagessen auswärts beim Kundeneinsatz, Quittung dabei.', amount: 28.5, ok: true, why: 'Auswärtige Verpflegung mit Beleg ist in Ordnung.' },
  { who: 'Kevin · Verkauf', text: 'Abendessen. Beleg «leider verloren».', amount: 312, ok: false, why: 'Kein Beleg, keine Spesen.' },
  { who: 'Beat · Aussendienst', text: '420 km mit dem Privatauto zu Kunden, Fahrtenliste liegt bei, Ansatz gemäss Reglement.', amount: 294, ok: true, why: 'Fahrtenliste vorhanden, Ansatz gemäss Reglement.' },
  { who: 'Sandra · Marketing', text: 'Diverse Spesen vom Vorjahr, heute eingereicht (14 Monate später).', amount: 640.2, ok: false, why: 'Einreichefrist gemäss Reglement längst abgelaufen.' },
  { who: 'Reto · IT', text: 'Streaming-Abo «für Recherche».', amount: 20.9, ok: false, why: 'Private Lebenshaltungskosten. Netter Versuch.' },
  { who: 'Ursula · GL', text: 'Hotelübernachtung in Genf, zweitägiger Workshop, inkl. Frühstück.', amount: 189, ok: true, why: 'Bewilligte Reise, angemessenes Hotel.' },
  { who: 'Kevin · Verkauf', text: 'Minibar und Pay-TV im Hotel.', amount: 67, ok: false, why: 'Minibar und Pay-TV sind Privatsache.' },
  { who: 'Luca · Lernender', text: 'Büromaterial bar bezahlt, Quittung liegt bei.', amount: 14.95, ok: true, why: 'Kleinbetrag mit Quittung. Vorbildlich.' },
  { who: 'Beat · Aussendienst', text: 'Business-Flug Zürich–Genf, weil «der Zug so lang geht».', amount: 640, ok: false, why: 'Reglement: Inland mit dem ÖV.' },
  { who: 'Sandra · Marketing', text: 'Kundengeschenk: Schachtel Pralinés, Beleg liegt bei.', amount: 38, ok: true, why: 'Kleines Kundengeschenk mit Beleg.' },
  { who: 'Reto · IT', text: 'Kabellose Kopfhörer «fürs Homeoffice», ohne Bewilligung gekauft.', amount: 279, ok: false, why: 'Anschaffungen brauchen eine Bewilligung vor dem Kauf.' },
  { who: 'Ursula · GL', text: 'Taxi nach Kundenanlass um 23:40 Uhr, kein ÖV mehr.', amount: 46, ok: true, why: 'Kein ÖV mehr, Taxi ist zumutbar.' },
  { who: 'Kevin · Verkauf', text: '«Geschäftsessen». Teilnehmer: Kevin. Drei Flaschen Wein.', amount: 248, ok: false, why: 'Ein Geschäftsessen braucht ein Geschäft. Und Gäste.' },
  { who: 'Beat · Aussendienst', text: 'Monatliche Handy-Pauschale gemäss Spesenreglement.', amount: 30, ok: true, why: 'Steht so im genehmigten Reglement.' },
  { who: 'Luca · Lernender', text: 'Beleg über EUR 80.–, umgerechnet zum «Gefühlskurs» 1:1.50.', amount: 120, ok: false, why: 'Umrechnung zum Tageskurs, nicht nach Gefühl.' },
  { who: 'Sandra · Marketing', text: 'Teamanlass vom letzten Freitag, vorab von der GL bewilligt, Sammelbeleg.', amount: 412, ok: true, why: 'Bewilligt und belegt.' },
  { who: 'Reto · IT', text: 'CHF 99.95 – zum dritten Mal eingereicht, gleicher Beleg.', amount: 99.95, ok: false, why: 'Doppelt (bzw. dreifach) eingereicht.' },
];

const NEWS = [
  'Heute im Angebot: Kontoabstimmung. Morgen auch.',
  'Belege bitte 10 Jahre aufbewahren (OR 958f). Auch die vom Apéro.',
  'Die Differenz beträgt 5 Rappen. Sie beträgt immer 5 Rappen.',
  'Tipp: Tippe «Differenz» ins Suchfeld. Vielleicht findest du sie ja.',
  '«Du drückst ja nur Knöpfe.» – Ja. Aber die richtigen.',
  'MWST-Normalsatz 8.1 %, reduziert 2.6 %, Beherbergung 3.8 %. Gern geschehen.',
  'Soll an Haben. Immer. Auch am Freitag um 16:55 Uhr.',
  'Spesen ohne Beleg sind wie Ferien ohne Antrag: schön, aber abgelehnt.',
];

const RANKS = [
  [0, 'Praktikantin Knopfdruck'], [1e3, 'Sachbearbeiterin Knöpfe'], [1e5, 'Senior Button Managerin'],
  [1e7, 'Head of Klicking'], [1e9, 'Chief Button Officer'], [1e12, 'Eidg. dipl. Knöpfchendrückerin'],
];

const ACHS = [
  { id: 'c1', name: 'Erster Knopf', desc: 'Einmal gedrückt.', ok: s => s.clicks >= 1 },
  { id: 'c1000', name: 'Sehnenscheidenentzündung', desc: '1’000 Knöpfe gedrückt.', ok: s => s.clicks >= 1000 },
  { id: 'deleg', name: 'Delegieren gelernt', desc: 'Erste Hilfe eingestellt.', ok: s => Object.keys(s.own).length >= 1 },
  { id: 'sp10', name: 'Spesenritterin', desc: '10 Spesen richtig beurteilt.', ok: s => s.spOk >= 10 },
  { id: 'streak', name: 'Unbestechlich', desc: '10 Spesen in Folge richtig.', ok: s => s.best >= 10 },
  { id: 'spbad', name: 'Grosszügig', desc: '5 Spesen falsch beurteilt. Die Revision möchte dich sprechen.', ok: s => s.spBad >= 5 },
  { id: 'lohn12', name: 'Zwölf Zahltage', desc: '12 Lohnläufe durchgeführt.', ok: s => (s.done.lohn || 0) >= 12 },
  { id: 'mwst4', name: 'ESTV-Liebling', desc: '4 MWST-Abrechnungen pünktlich eingereicht.', ok: s => (s.done.mwst || 0) >= 4 },
  { id: 'jahr1', name: 'Décharge erteilt', desc: 'Ersten Jahresabschluss gemacht.', ok: s => s.years >= 1 },
  { id: 'diff', name: 'Die 5 Rappen', desc: 'Eine Differenz gefunden.', ok: s => s.diffs >= 1 },
  { id: 'mio', name: 'Erste Million', desc: 'CHF 1 Mio. verbucht.', ok: s => s.total >= 1e6 },
  { id: 'mrd', name: 'Milliardenbilanz', desc: 'CHF 1 Mrd. verbucht.', ok: s => s.total >= 1e9 },
];

// ---------- Zustand ----------

const fresh = () => ({
  chf: 0, total: 0, clicks: 0, own: {}, upg: {}, cd: {}, done: {}, years: 0,
  queue: [], nextClaim: 0, spOk: 0, spBad: 0, streak: 0, best: 0, diffs: 0,
  ach: {}, boostUntil: 0, start: Date.now(), last: Date.now(),
});

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && typeof raw === 'object') return Object.assign(fresh(), raw);
  } catch (e) { /* kaputter Spielstand: neu anfangen */ }
  return fresh();
}

let S = load();
let resetting = false;

function save() {
  if (resetting) return;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* Speicher voll oder gesperrt */ }
}

// ---------- Rechnen ----------

const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);

function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’'); }

function fmt(n) {
  if (n < 1000) {
    const r = (Math.round(n * 20) / 20).toFixed(2); // 5-Rappen-Rundung
    return r.endsWith('.00') ? r.slice(0, -3) + '.–' : r;
  }
  if (n < 1e6) return group(Math.floor(n)) + '.–';
  const units = [[1e18, 'Trio.'], [1e15, 'Brd.'], [1e12, 'Bio.'], [1e9, 'Mrd.'], [1e6, 'Mio.']];
  for (const [v, u] of units) if (n >= v) return (n / v).toFixed(2) + ' ' + u;
  return n.toExponential(2);
}

function upgMult(kind) {
  return UPGRADES.reduce((m, u) => (S.upg[u.id] && u.kind === kind ? m * u.mult : m), 1);
}
const boosted = () => Date.now() < S.boostUntil;
function cps() {
  const base = PRODUCERS.reduce((sum, p) => sum + (S.own[p.id] || 0) * p.cps, 0);
  return base * upgMult('all') * (1 + 0.1 * S.years) * (boosted() ? 5 : 1);
}
function perClick() { return upgMult('click') * (boosted() ? 5 : 1) + cps() * 0.02; }
function cost(p) { return Math.ceil(p.cost * Math.pow(1.15, S.own[p.id] || 0)); }
function reward(a) { return Math.max(a.min, cps() * a.secs); }
function earn(n) { S.chf += n; S.total += n; }

// ---------- Anzeige ----------

function toast(title, text, kind) {
  const t = document.createElement('div');
  t.className = 'toast' + (kind ? ' ' + kind : '');
  const b = document.createElement('b');
  b.textContent = title;
  t.append(b, text || '');
  $('toasts').append(t);
  while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
  setTimeout(() => t.remove(), 6000);
}

function fly(x, y, text) {
  const f = document.createElement('span');
  f.className = 'fly';
  f.textContent = text;
  f.style.left = x + 'px';
  f.style.top = y + 'px';
  document.body.append(f);
  setTimeout(() => f.remove(), 900);
}

function tile(item, isProducer) {
  const t = document.createElement('article');
  t.className = 'tile';
  t.dataset.id = item.id;
  const extra = isProducer
    ? `<p class="stars"><i>${'★'.repeat(item.stars)}${'☆'.repeat(5 - item.stars)}</i> ${item.n}</p>
       <p class="stock">+${fmt(item.cps)} CHF/s pro Stück</p>` : '';
  t.innerHTML = `
    <div class="tile-img">${item.icon}${isProducer ? '<span class="tile-count" hidden></span>' : ''}</div>
    <p class="price">CHF <span class="p"></span></p>
    <p class="tile-name"><b>${item.brand}</b> ${item.name}</p>
    <p class="tile-desc">${item.desc}</p>
    ${extra}
    <button class="buy" type="button">${isProducer ? 'Einstellen' : 'In den Warenkorb'}</button>`;
  t.querySelector('.buy').addEventListener('click', () => (isProducer ? buyProducer(item) : buyUpgrade(item)));
  return t;
}

function buildProducers() {
  $('producers').replaceChildren(...PRODUCERS.map(p => tile(p, true)));
}

function buildUpgrades() {
  const open = UPGRADES.filter(u => !S.upg[u.id]);
  if (!open.length) {
    $('upgrades').outerHTML = '<p class="empty" id="upgrades">Ausverkauft. Du besitzt jetzt alles, was ein Büro braucht.</p>';
    return;
  }
  $('upgrades').replaceChildren(...open.map(u => tile(u, false)));
}

function buildActions() {
  $('actions').replaceChildren(...ACTIONS.map(a => {
    const c = document.createElement('article');
    c.className = 'action';
    c.innerHTML = `
      <h3>${a.name}</h3><span class="cycle">${a.cycle} · alle ${a.cd} Min.</span>
      <p>${a.desc}</p>
      <div class="bar"><i></i></div>
      <button class="buy" type="button"></button>`;
    c.querySelector('button').addEventListener('click', () => doAction(a));
    return c;
  }));
}

function renderClaims() {
  const box = $('claims');
  const badge = $('spesen-badge');
  badge.hidden = !S.queue.length;
  badge.textContent = S.queue.length;
  const c = CLAIMS[S.queue[0]];
  if (!c) {
    S.queue = [];
    box.innerHTML = '<p class="empty">Keine offenen Spesenanträge. Geniess die Ruhe, sie hält nicht lange.</p>';
    return;
  }
  box.innerHTML = `
    <div class="claim">
      <div><span class="claim-who"></span><p class="claim-text"></p></div>
      <div class="claim-amount">CHF ${fmt(c.amount)}</div>
      <div class="claim-btns">
        <button type="button" class="btn-yes">Freigeben</button>
        <button type="button" class="btn-no">Ablehnen</button>
      </div>
    </div>
    ${S.queue.length > 1 ? `<p class="claim-more">+ ${S.queue.length - 1} weitere im Posteingang</p>` : ''}`;
  box.querySelector('.claim-who').textContent = c.who;
  box.querySelector('.claim-text').textContent = c.text;
  box.querySelector('.btn-yes').addEventListener('click', () => judge(true));
  box.querySelector('.btn-no').addEventListener('click', () => judge(false));
}

function renderAchs() {
  $('achs').innerHTML = ACHS.map(a =>
    `<li class="${S.ach[a.id] ? 'got' : ''}"><b>${S.ach[a.id] ? '✓ ' : ''}${a.name}</b>${a.desc}</li>`).join('');
  $('ach-count').textContent = `${ACHS.filter(a => S.ach[a.id]).length} von ${ACHS.length} freigeschaltet`;
}

function clock(ms) {
  const s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function render() {
  const now = Date.now();
  $('chf').textContent = $('chf-top').textContent = fmt(S.chf);
  $('cps').textContent = fmt(cps());
  $('per-click').textContent = fmt(perClick());
  $('st-clicks').textContent = group(S.clicks);
  $('st-total').textContent = 'CHF ' + fmt(S.total);
  $('st-years').textContent = S.years;
  $('st-spesen').textContent = `${S.spOk} / ${S.spBad}`;
  $('rank').textContent = RANKS.filter(r => S.total >= r[0]).pop()[1];

  const months = Math.floor((now - S.start) / 1000 / MONTH);
  $('cal').textContent = `${MONTHS[months % 12]}, Jahr ${Math.floor(months / 12) + 1}`;

  const boost = $('boost');
  boost.hidden = !boosted();
  if (boosted()) boost.textContent = `Differenz gefunden! Alles ×5 für ${Math.ceil((S.boostUntil - now) / 1000)} s`;

  PRODUCERS.forEach((p, i) => {
    const t = $('producers').children[i];
    const n = S.own[p.id] || 0;
    t.hidden = !(i === 0 || n > 0 || S.own[PRODUCERS[i - 1].id] > 0 || S.total >= p.cost);
    t.querySelector('.p').textContent = fmt(cost(p));
    t.querySelector('.buy').disabled = S.chf < cost(p);
    const badge = t.querySelector('.tile-count');
    badge.hidden = !n;
    badge.textContent = n + ' im Team';
  });

  for (const t of $('upgrades').children) {
    const u = UPGRADES.find(x => x.id === t.dataset.id);
    if (!u) continue;
    t.hidden = S.total < u.cost / 4;
    t.querySelector('.p').textContent = fmt(u.cost);
    t.querySelector('.buy').disabled = S.chf < u.cost;
  }

  ACTIONS.forEach((a, i) => {
    const c = $('actions').children[i];
    c.hidden = S.total < a.unlock;
    const left = (S.cd[a.id] || 0) - now;
    const ready = left <= 0;
    c.classList.toggle('ready', ready);
    const btn = c.querySelector('button');
    btn.disabled = !ready;
    btn.textContent = ready ? `Erledigen · +CHF ${fmt(reward(a))}` : `Fällig in ${clock(left)}`;
    c.querySelector('.bar i').style.width = (ready ? 100 : 100 - left / (a.cd * MONTH * 10)) + '%';
  });
}

// ---------- Aktionen ----------

function buyProducer(p) {
  const c = cost(p);
  if (S.chf < c) return;
  S.chf -= c;
  S.own[p.id] = (S.own[p.id] || 0) + 1;
  render();
}

function buyUpgrade(u) {
  if (S.chf < u.cost || S.upg[u.id]) return;
  S.chf -= u.cost;
  S.upg[u.id] = 1;
  toast(u.brand + ' angeschafft', u.desc);
  buildUpgrades();
  render();
}

function doAction(a) {
  const now = Date.now();
  if ((S.cd[a.id] || 0) > now || S.total < a.unlock) return;
  const r = reward(a);
  earn(r);
  S.cd[a.id] = now + a.cd * MONTH * 1000;
  S.done[a.id] = (S.done[a.id] || 0) + 1;
  if (a.id === 'jahr') S.years++;
  toast(`${a.name}: +CHF ${fmt(r)}`, a.msg, 'good');
  render();
}

function judge(approve) {
  const c = CLAIMS[S.queue.shift()];
  if (!c) return;
  if (approve === c.ok) {
    const r = Math.max(10, cps() * 20) * (1 + Math.min(S.streak, 10) * 0.1);
    earn(r);
    S.spOk++;
    S.streak++;
    S.best = Math.max(S.best, S.streak);
    toast(`Richtig entschieden: +CHF ${fmt(r)}`, c.why, 'good');
  } else {
    const fine = Math.min(S.chf, Math.max(5, cps() * 30));
    S.chf -= fine;
    S.spBad++;
    S.streak = 0;
    toast(`Falsch entschieden: −CHF ${fmt(fine)}`, c.why, 'bad');
  }
  renderClaims();
  render();
}

function spawnDiff() {
  if (document.querySelector('.diff')) return;
  const b = document.createElement('button');
  b.className = 'diff';
  b.type = 'button';
  b.innerHTML = '5 Rp.<br>Differenz';
  b.style.left = rand(10, Math.max(20, innerWidth - 90)) + 'px';
  b.style.top = rand(140, Math.max(160, innerHeight - 100)) + 'px';
  b.addEventListener('click', () => {
    b.remove();
    S.diffs++;
    S.boostUntil = Date.now() + 30000;
    toast('Differenz gefunden!', 'Es war ein Zahlendreher. Alles ×5 für 30 Sekunden.', 'good');
    render();
  });
  document.body.append(b);
  setTimeout(() => b.remove(), 12000);
}

// ---------- Takt ----------

let nextDiff = Date.now() + rand(60, 120) * 1000;

function tick() {
  const now = Date.now();
  earn(cps() * Math.max(0, now - S.last) / 1000);
  S.last = now;

  if (S.total >= 50 && now >= S.nextClaim) {
    if (S.queue.length < 5) {
      S.queue.push(Math.floor(Math.random() * CLAIMS.length));
      renderClaims();
    }
    S.nextClaim = now + rand(20, 40) * 1000;
  }
  if (now >= nextDiff) {
    spawnDiff();
    nextDiff = now + rand(60, 120) * 1000;
  }
  render();
}

function checkAchs() {
  let changed = false;
  for (const a of ACHS) {
    if (!S.ach[a.id] && a.ok(S)) {
      S.ach[a.id] = 1;
      changed = true;
      toast('Erfolg: ' + a.name, a.desc);
    }
  }
  if (changed) renderAchs();
}

function news() {
  $('news').textContent = NEWS[Math.floor(Math.random() * NEWS.length)];
}

// ---------- Start ----------

function start() {
  const away = Math.min(OFFLINE_CAP, Math.max(0, (Date.now() - S.last) / 1000));
  S.last = Date.now();
  if (away > 60 && cps() > 0) {
    S.boostUntil = 0;
    const got = cps() * away;
    earn(got);
    toast(`Willkommen zurück: +CHF ${fmt(got)}`,
      `Dein Team hat ${Math.round(away / 60)} Min. weitergearbeitet (max. 8 Stunden, Arbeitsgesetz).`);
  }

  buildProducers();
  buildUpgrades();
  buildActions();
  renderClaims();
  renderAchs();
  news();
  render();

  $('knopf').addEventListener('click', e => {
    const v = perClick();
    earn(v);
    S.clicks++;
    const r = e.currentTarget.getBoundingClientRect();
    fly(e.clientX || r.left + r.width / 2, (e.clientY || r.top) - 20, '+' + fmt(v));
    render();
  });

  $('search').addEventListener('input', e => {
    if (e.target.value.trim().toLowerCase() === 'differenz') {
      e.target.value = '';
      spawnDiff();
    }
  });

  $('btn-export').addEventListener('click', () => {
    save();
    prompt('Spielstand kopieren:', btoa(unescape(encodeURIComponent(JSON.stringify(S)))));
  });
  $('btn-import').addEventListener('click', () => {
    const raw = prompt('Spielstand einfügen:');
    if (!raw) return;
    try {
      const data = JSON.parse(decodeURIComponent(escape(atob(raw.trim()))));
      if (!data || typeof data !== 'object' || typeof data.total !== 'number') throw new Error('Format');
      resetting = true;
      localStorage.setItem(KEY, JSON.stringify(data));
      location.reload();
    } catch (err) {
      toast('Import fehlgeschlagen', 'Das ist kein gültiger Spielstand.', 'bad');
    }
  });
  $('btn-reset').addEventListener('click', () => {
    if (!confirm('Wirklich alles löschen? Das ist wie ein Konkurs, nur schneller.')) return;
    resetting = true;
    localStorage.removeItem(KEY);
    location.reload();
  });

  setInterval(tick, 100);
  setInterval(checkAchs, 1000);
  setInterval(save, 5000);
  setInterval(news, 15000);
  addEventListener('beforeunload', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
}

start();