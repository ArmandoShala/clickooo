'use strict';
// Spiellogik von clickooo. Texte, Preise und Fragen stehen in data.js.

const KEY = 'clickooo-save-v1';
const MONTH = 60; // Sekunden pro Spielmonat
const OFFLINE_CAP = 8 * 3600;
const GAME_CD = 180; // Sekunden zwischen zwei Runden desselben Minispiels

// ---------- Zustand ----------

const fresh = () => ({
  chf: 0, total: 0, clicks: 0, own: {}, upg: {}, cd: {}, done: {}, years: 0,
  queue: [], nextClaim: 0, spOk: 0, spBad: 0, streak: 0, best: 0, diffs: 0,
  events: [], nextEvent: 0, evOk: 0, evBad: 0, stoer: null, nextStoer: 0, stoerFixed: 0,
  mg: {}, mgWins: 0, mgPerfect: {}, bfDone: 0, friday: false, night: false,
  ach: {}, boostUntil: 0, dev: false, start: Date.now(), last: Date.now(),
  mode: null, due: {}, missed: 0, partOk: 0, ferYears: 0, cfoYears: 0, asked: 0, nextAsk: 0, pending: 0, awayMin: 0, fraud: 0, duped: 0,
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
const ui = { frist: 'alle', upg: 'alle' };

function save() {
  if (resetting) return;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* Speicher voll oder gesperrt */ }
}

// Schwierigkeit: der gewählte Standard, und was es darin gibt
const modeId = () => (MODES[S.mode] ? S.mode : 'fer');
const mode = () => MODES[modeId()];
const active = x => !x.modes || x.modes.includes(modeId());

// Zählhilfen, auch für die Erfolge in data.js
const count = {
  hires: s => Object.values(s.own).reduce((a, b) => a + b, 0),
  upgs: s => UPGRADES.filter(u => s.upg[u.id]).length,
  catDone: (s, cat) => UPGRADES.filter(u => u.cat === cat).every(u => s.upg[u.id]),
  fristen: s => Object.values(s.done).reduce((a, b) => a + b, 0),
  achs: s => ACHS.filter(a => s.ach[a.id]).length,
};

// ---------- Wirkung des Zubehörs ----------

let M;

function recalc() {
  M = { click: 1, all: 1, spesen: 1, post: 1, fine: 1, mg: 1, cd: 1, stoer: 1, spRate: 1, diffRate: 1, prod: {}, act: {} };
  for (const u of UPGRADES) {
    if (!S.upg[u.id]) continue;
    for (const [key, val] of Object.entries(u.fx)) {
      if (typeof val === 'number') M[key] *= val;
      else for (const [id, mult] of Object.entries(val)) M[key][id] = (M[key][id] || 1) * mult;
    }
  }
}

// ---------- Rechnen ----------

const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Zieht einen Eintrag, den es im gewählten Standard gibt. Standard-eigene kommen mit Anteil «own» zusätzlich dran.
function draw(list, own) {
  const all = list.map((x, i) => (active(x) ? i : -1)).filter(i => i >= 0);
  const special = all.filter(i => list[i].modes);
  return pick(special.length && Math.random() < own ? special : all);
}

function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’'); }
function amt(n) { const [a, b] = n.toFixed(2).split('.'); return group(a) + '.' + b; }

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

function clock(ms) {
  const s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

const monthIndex = () => Math.floor((Date.now() - S.start) / 1000 / MONTH);
const season = () => SEASONS[monthIndex() % 12] || null;
const boosted = () => Date.now() < S.boostUntil;

function unitCps(p) { return p.cps * (M.prod[p.id] || 1) * M.all * (1 + 0.05 * S.years) * mode().gain; }
function baseCps() { return PRODUCERS.reduce((sum, p) => sum + (S.own[p.id] || 0) * unitCps(p), 0); }
function cps() {
  const s = season();
  return baseCps() * (S.stoer ? 0 : 1) * (boosted() ? 3 : 1) * (s ? s.mult : 1);
}
function perClick() { return M.click * mode().gain * (boosted() ? 3 : 1) + cps() * 0.01; }
function cost(p, n = S.own[p.id] || 0) { return Math.ceil(p.cost * Math.pow(mode().growth, n)); }
function payout(item, mult) { return Math.max(item.min * mode().gain, cps() * item.secs) * mult; }
function actReward(a) { return payout(a, M.act[a.id] || 1); }
function cooldown(a) { return a.cd * MONTH * 1000 * M.cd; }
function fineMult() { return M.fine * mode().fine; }
// So lange bleibt eine fällige Frist offen (ms); 0 heisst: sie wartet unbegrenzt
function grace(a) {
  const g = mode().grace;
  return g ? Math.max(g.min, a.cd * MONTH * g.share) * 1000 : 0;
}
function earn(n) { S.chf += n; S.total += n; }
function level() { return 1 + Math.floor(count.achs(S) / 3); }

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

// Das eine Fenster für Minispiele, Standardwahl und Zwischenfragen. Ohne «closable» fehlt das Kreuz.
function openModal(title, closable) {
  $('modal-title').textContent = title;
  $('modal-close').hidden = !closable;
  $('modal').hidden = false;
}

function chips(boxId, options, key) {
  $(boxId).replaceChildren(...options.map(([id, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = label;
    b.setAttribute('aria-pressed', ui[key] === id);
    b.addEventListener('click', () => { ui[key] = id; chips(boxId, options, key); render(); });
    return b;
  }));
}

function producerTile(p) {
  const t = document.createElement('article');
  t.className = 'tile';
  t.innerHTML = `
    <div class="tile-img">${p.icon}<span class="tile-count" hidden></span></div>
    <p class="price">CHF <span class="p"></span></p>
    <p class="tile-name"><b>${p.brand}</b> ${p.name}</p>
    <p class="tile-desc">${p.desc}</p>
    <p class="stars"><i>${'★'.repeat(p.stars)}${'☆'.repeat(5 - p.stars)}</i> ${p.n}</p>
    <p class="review">${p.rev}</p>
    <p class="stat">${p.stat}</p>
    <svg class="spark" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
      <polyline fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" points=""/>
    </svg>
    <p class="spark-label"></p>
    <p class="stock"></p>
    <button class="buy" type="button">Einstellen</button>`;
  t.querySelector('.buy').addEventListener('click', () => buyProducer(p));
  return t;
}

// Preisentwicklung: die letzten zehn Preise dieses Postens
function spark(t, p, n) {
  const vals = [];
  for (let k = Math.max(0, n - 9); k <= n; k++) vals.push(cost(p, k));
  if (vals.length === 1) vals.push(vals[0]);
  const lo = vals[0];
  const hi = vals[vals.length - 1];
  const pts = vals.map((v, i) => {
    const x = i / (vals.length - 1) * 100;
    const y = 22 - (hi > lo ? (v - lo) / (hi - lo) : 0.5) * 20;
    return x.toFixed(1) + ',' + y.toFixed(1);
  });
  t.querySelector('.spark polyline').setAttribute('points', pts.join(' '));
  const pct = Math.round((cost(p, n) / p.cost - 1) * 100);
  t.querySelector('.spark-label').textContent = n
    ? `Preisentwicklung: +${group(pct)} % seit dem ersten Kauf`
    : 'Preisentwicklung: stabil. Noch.';
}

// Gekauftes bleibt im Regal stehen, ausgegraut und mit Haken
function upgradeTile(u) {
  const owned = !!S.upg[u.id];
  const t = document.createElement('article');
  t.className = 'tile' + (owned ? ' owned' : '');
  t.dataset.id = u.id;
  t.innerHTML = `
    <div class="tile-img"><span class="tile-icon">${u.icon}</span>${owned ? '<span class="tile-count">✓ Gekauft</span>' : ''}</div>
    <p class="price">CHF ${fmt(u.cost)}</p>
    <p class="cat">${CATS[u.cat]}</p>
    <p class="tile-name"><b>${u.brand}</b> ${u.name}</p>
    <p class="tile-desc">${u.desc}</p>
    <button class="buy" type="button"${owned ? ' disabled' : ''}>${owned ? 'Im Einsatz' : 'In den Warenkorb'}</button>`;
  if (!owned) t.querySelector('.buy').addEventListener('click', () => buyUpgrade(u));
  return t;
}

function buildProducers() {
  $('producers').replaceChildren(...PRODUCERS.map(producerTile));
}

// Offenes zuerst, Gekauftes dahinter, beides nach Preis
function buildUpgrades() {
  const list = UPGRADES.slice().sort((a, b) => (!!S.upg[a.id] - !!S.upg[b.id]) || a.cost - b.cost);
  $('upgrades').replaceChildren(...list.map(upgradeTile));
}

function buildActions() {
  $('actions').replaceChildren(...ACTIONS.map(a => {
    const c = document.createElement('article');
    c.className = 'action';
    const every = a.cd >= 1 ? a.cd + ' Min.' : a.cd * 60 + ' Sek.';
    c.innerHTML = `
      <h3>${a.name}</h3><span class="cycle">${a.cycle} · alle ${every}</span>
      <p>${a.desc}</p>
      <div class="bar"><i></i></div>
      <p class="deadline" hidden></p>
      <button class="buy" type="button"></button>`;
    c.querySelector('button').addEventListener('click', () => doAction(a));
    return c;
  }));
}

const VERDICT = { yes: 'Freigeben', part: 'Kürzen', no: 'Ablehnen' };

// Richtige Antwort auf einen Antrag. Steht «Kürzen» nicht zur Wahl, zählt ein Kürzungsfall als Ablehnung.
function claimAnswer(c) {
  const three = mode().spesen3;
  const a = typeof c.ok === 'string' ? c.ok : (three && c.hard) || (c.ok ? 'yes' : 'no');
  return a === 'part' && !three ? 'no' : a;
}

function renderClaims() {
  const box = $('claims');
  const badge = $('spesen-badge');
  const three = mode().spesen3;
  badge.hidden = !S.queue.length;
  badge.textContent = S.queue.length;
  $('spesen-sub').textContent = three
    ? 'Freigeben, kürzen oder ablehnen – das Kleingedruckte entscheidet'
    : 'Freigeben oder ablehnen – wie es das Spesenreglement will';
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
      <div class="claim-btns"></div>
    </div>
    ${S.queue.length > 1 ? `<p class="claim-more">+ ${S.queue.length - 1} weitere im Posteingang</p>` : ''}`;
  box.querySelector('.claim-who').textContent = c.who;
  box.querySelector('.claim-text').textContent = c.text;
  for (const v of three ? ['yes', 'part', 'no'] : ['yes', 'no']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = v === 'yes' ? 'btn-yes' : 'btn-no';
    b.textContent = VERDICT[v];
    b.addEventListener('click', () => judge(v));
    box.querySelector('.claim-btns').append(b);
  }
}

function renderAchs() {
  // Frisch Freigeschaltetes zuoberst, dann Erreichtes, dann Offenes
  const rank = a => (freshAchs.has(a.id) ? 0 : S.ach[a.id] ? 1 : 2);
  $('achs').innerHTML = ACHS.slice().sort((a, b) => rank(a) - rank(b)).map(a =>
    `<li class="${S.ach[a.id] ? 'got' : ''}${freshAchs.has(a.id) ? ' fresh' : ''}"><b>${S.ach[a.id] ? '✓ ' : ''}${a.name}</b>${a.desc}</li>`).join('');
  $('ach-count').textContent = `Level ${level()} · ${count.achs(S)} von ${ACHS.length} freigeschaltet`;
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
  $('st-level').textContent = level();
  $('st-missed').textContent = S.missed;
  $('st-fraud').textContent = `${S.fraud} / ${S.duped}`;
  $('rank').textContent = RANKS.filter(r => S.total >= r[0]).pop()[1];
  const std = mode();
  document.body.dataset.mode = S.mode || '';
  $('mode-level').textContent = S.mode ? std.level : 'Noch offen';
  $('mode-name').textContent = S.mode ? std.name : 'Standard wählen';
  $('frist-sub').textContent = !std.grace ? 'Fristen warten, bis du Zeit hast'
    : std.lateFine ? 'wer Fälliges liegen lässt, zahlt eine Busse' : 'wer Fälliges liegen lässt, verliert die Belohnung';

  const months = monthIndex();
  $('cal').textContent = `${MONTHS[months % 12]}, Jahr ${Math.floor(months / 12) + 1}`;

  const s = season();
  const seasonBox = $('season');
  seasonBox.hidden = !s;
  if (s) {
    const pct = Math.round(Math.abs(s.mult - 1) * 100);
    seasonBox.textContent = `${s.name}: Produktion ${s.mult > 1 ? '+' : '−'}${pct} %. ${s.text}`;
    seasonBox.classList.toggle('down', s.mult < 1);
  }

  const boost = $('boost');
  boost.hidden = !boosted();
  if (boosted()) boost.textContent = `Differenz gefunden! Alles ×3 für ${Math.ceil((S.boostUntil - now) / 1000)} s`;

  PRODUCERS.forEach((p, i) => {
    const t = $('producers').children[i];
    const n = S.own[p.id] || 0;
    t.hidden = !(i === 0 || n > 0 || S.own[PRODUCERS[i - 1].id] > 0 || S.total >= p.cost);
    if (t.hidden) return;
    t.querySelector('.p').textContent = fmt(cost(p));
    t.querySelector('.buy').disabled = S.chf < cost(p);
    t.querySelector('.stock').textContent = `+${fmt(unitCps(p))} CHF/s pro Stück`;
    if (t.dataset.n !== String(n)) {
      t.dataset.n = n;
      const badge = t.querySelector('.tile-count');
      badge.hidden = !n;
      badge.textContent = n + ' im Team';
      spark(t, p, n);
    }
  });

  let shown = 0;
  for (const t of $('upgrades').children) {
    const u = UPGRADES.find(x => x.id === t.dataset.id);
    const owned = !!S.upg[u.id];
    const match = ui.upg === 'alle' || (ui.upg === 'gekauft' ? owned : u.cat === ui.upg);
    t.hidden = !match || (!owned && S.total < u.cost / 4);
    if (t.hidden) continue;
    shown++;
    if (!owned) t.querySelector('.buy').disabled = S.chf < u.cost;
  }
  const upgEmpty = $('upg-empty');
  upgEmpty.hidden = shown > 0;
  if (!shown) {
    upgEmpty.textContent = ui.upg === 'gekauft'
      ? 'Noch nichts gekauft. Der Warenkorb wartet.'
      : 'Hier gibt es gerade nichts Neues. Verbuche mehr, dann füllt sich das Regal.';
  }
  const bought = count.upgs(S);
  $('upg-count').textContent = bought === UPGRADES.length
    ? `Ausverkauft: alle ${bought} gekauft` : `${bought} von ${UPGRADES.length} gekauft`;

  let due = 0;
  ACTIONS.forEach((a, i) => {
    const c = $('actions').children[i];
    const locked = !active(a) || S.total < a.unlock;
    const left = (S.cd[a.id] || 0) - now;
    const ready = left <= 0;
    if (!locked && ready) due++;
    c.hidden = locked || (ui.frist === 'faellig' && !ready);
    if (c.hidden) return;
    // Läuft die Frist ab, zeigt der Balken die verbleibende Zeit statt des Cooldowns
    const g = ready ? grace(a) : 0;
    const remain = g ? Math.max(0, g - (now - (S.due[a.id] || now))) : 0;
    c.classList.toggle('ready', ready);
    c.classList.toggle('urgent', g > 0 && remain < g / 3);
    const btn = c.querySelector('button');
    btn.disabled = !ready;
    btn.textContent = ready ? `Erledigen · +CHF ${fmt(actReward(a))}` : `Fällig in ${clock(left)}`;
    c.querySelector('.bar i').style.width = (ready ? (g ? remain / g * 100 : 100) : 100 - left / cooldown(a) * 100) + '%';
    const dl = c.querySelector('.deadline');
    dl.hidden = !g;
    if (g) dl.textContent = `${std.lateFine ? 'Busse' : 'Verfällt'} in ${clock(remain)}`;
  });
  const fristBadge = $('fristen-badge');
  fristBadge.hidden = !due;
  fristBadge.textContent = due;
  $('frist-empty').hidden = !(ui.frist === 'faellig' && due === 0);
}

// ---------- Kaufen und Erledigen ----------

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
  recalc();
  toast(u.brand + ' angeschafft', u.desc);
  buildUpgrades();
  render();
}

function doAction(a) {
  const now = Date.now();
  if (!active(a) || (S.cd[a.id] || 0) > now || S.total < a.unlock) return;
  const r = actReward(a);
  earn(r);
  S.cd[a.id] = now + cooldown(a);
  delete S.due[a.id];
  S.done[a.id] = (S.done[a.id] || 0) + 1;
  if (a.id === 'jahr') {
    S.years++;
    if (S.mode === 'fer') S.ferYears++;
    if (S.mode === 'cfo') S.cfoYears++;
  }
  const s = season();
  if (s && s.id === 'bf') S.bfDone++;
  toast(`${a.name}: +CHF ${fmt(r)}`, a.msg, 'good');
  render();
}

// choice ist 'yes', 'part' oder 'no'. Mit drei Antworten gibt es fürs Richtige die Hälfte mehr.
function judge(choice) {
  const c = CLAIMS[S.queue.shift()];
  if (!c) return;
  const std = mode();
  const right = claimAnswer(c);
  const why = (std.spesen3 && c.whyHard) || c.why;
  if (choice === right) {
    const r = Math.max(10 * std.gain, cps() * 12) * (1 + Math.min(S.streak, 10) * 0.1) * M.spesen * (std.spesen3 ? 1.5 : 1);
    earn(r);
    S.spOk++;
    if (right === 'part') S.partOk++;
    S.streak++;
    S.best = Math.max(S.best, S.streak);
    if (c.fraud) S.fraud++;
    toast(`${c.fraud ? 'Betrug aufgedeckt' : 'Richtig entschieden'}: +CHF ${fmt(r)}`, why, 'good');
  } else {
    const fine = Math.min(S.chf, Math.max(5 * std.gain, cps() * 30) * fineMult());
    S.chf -= fine;
    S.spBad++;
    if (c.fraud && choice === 'yes') S.duped++;
    S.streak = 0;
    toast(`${c.fraud && choice === 'yes' ? 'Reingefallen' : 'Falsch'}, richtig wäre «${VERDICT[right]}»: −CHF ${fmt(fine)}`, why, 'bad');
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
    toast('Differenz gefunden!', 'Es war ein Zahlendreher. Alles ×3 für 30 Sekunden.', 'good');
    render();
  });
  document.body.append(b);
  setTimeout(() => b.remove(), 12000);
}

// ---------- Posteingang: Entscheide und Störungen ----------

function renderEvents() {
  const box = $('events');
  const badge = $('events-badge');
  const open = S.events.length;
  badge.hidden = !open;
  badge.textContent = open;
  box.replaceChildren();

  const ev = EVENTS[S.events[0]];
  if (ev) {
    const d = document.createElement('div');
    d.className = 'claim';
    d.innerHTML = `
      <div><span class="claim-who"></span><p class="claim-text"></p></div>
      <div class="claim-btns">
        <button type="button" class="btn-no"></button>
        <button type="button" class="btn-no"></button>
      </div>`;
    d.querySelector('.claim-who').textContent = ev.who;
    d.querySelector('.claim-text').textContent = ev.text;
    const [y, n] = d.querySelectorAll('button');
    y.textContent = ev.yes;
    n.textContent = ev.no;
    y.addEventListener('click', () => decide(true));
    n.addEventListener('click', () => decide(false));
    box.append(d);
    if (S.events.length > 1) {
      const more = document.createElement('p');
      more.className = 'claim-more';
      more.textContent = `+ ${S.events.length - 1} weitere im Posteingang`;
      box.append(more);
    }
  } else {
    S.events = [];
  }

  if (!box.children.length) {
    box.innerHTML = '<p class="empty">Posteingang leer. Verdächtig.</p>';
  }
}

function decide(yes) {
  const ev = EVENTS[S.events.shift()];
  if (!ev) return;
  if (yes === ev.ok) {
    const r = Math.max(15 * mode().gain, cps() * 15) * M.post;
    earn(r);
    S.evOk++;
    if (ev.fraud) S.fraud++;
    toast(`${ev.fraud ? 'Betrug aufgedeckt' : 'Richtig entschieden'}: +CHF ${fmt(r)}`, ev.why, 'good');
  } else {
    const fine = Math.min(S.chf, Math.max(10 * mode().gain, cps() * 40) * fineMult());
    S.chf -= fine;
    S.evBad++;
    if (ev.fraud) S.duped++;
    toast(`${ev.fraud ? 'Reingefallen' : 'Das war teuer'}: −CHF ${fmt(fine)}`, ev.why, 'bad');
  }
  renderEvents();
  render();
}

function startStoer() {
  const i = Math.floor(Math.random() * STOER.length);
  const n = Math.max(1, Math.ceil(STOER[i].clicks * M.stoer));
  S.stoer = { i, left: n, of: n };
  renderStoer();
  render();
  $('stoer-btn').focus();
}

// Eine Störung legt alles still: nichts wird verbucht, kein anderer Knopf lässt sich drücken.
// Die Seite dahinter wird grau und gesperrt (inert), bis die Störung weggeklickt ist.
function renderStoer() {
  const st = S.stoer && STOER[S.stoer.i];
  if (!st) S.stoer = null;
  $('stoer').hidden = !st;
  document.body.classList.toggle('down', !!st);
  for (const el of document.querySelectorAll('.top, .strip, main, .foot, #modal')) el.inert = !!st;
  if (!st) return;
  const of = S.stoer.of || st.clicks;
  $('stoer-title').textContent = st.title;
  $('stoer-text').textContent = st.text;
  $('stoer-btn').textContent = `${st.btn} (noch ${S.stoer.left}×)`;
  $('stoer-bar').style.width = (1 - S.stoer.left / of) * 100 + '%';
}

function fixStoer() {
  if (!S.stoer) return;
  S.stoer.left--;
  if (S.stoer.left <= 0) {
    const st = STOER[S.stoer.i];
    S.stoer = null;
    S.stoerFixed++;
    S.nextStoer = Date.now() + rand(120, 240) * 1000 * mode().stoerRate;
    toast(`${st.title} behoben`, 'Alles läuft wieder. Weiterdrücken.', 'good');
  }
  renderStoer();
  render();
}

// ---------- Minispiele ----------
// Jede Runde liefert { q: Frage, opts: Antworten, right: Index der richtigen }.

function swapDigits(n) {
  const s = n.toFixed(2).split('');
  const spots = [];
  for (let i = 0; i < s.length - 1; i++) {
    if (s[i] !== '.' && s[i + 1] !== '.' && s[i] !== s[i + 1] && !(i === 0 && s[i + 1] === '0')) spots.push(i);
  }
  if (!spots.length) return n + 10;
  const i = pick(spots);
  [s[i], s[i + 1]] = [s[i + 1], s[i]];
  return parseFloat(s.join(''));
}

// Schweizer IBAN mit gültiger Prüfziffer; flaw baut einen sichtbaren Fehler ein
function makeIban(flaw) {
  const digits = n => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
  const bban = digits(17);
  const check = String(98n - BigInt(bban + '121700') % 97n).padStart(2, '0');
  let s = 'CH' + check + bban;
  if (flaw === 0) s = s.slice(0, -1); // eine Stelle zu wenig
  if (flaw === 1) s = pick(['CN', 'GH', 'CK']) + s.slice(2); // falsches Land
  if (flaw === 2) s = s.slice(0, 9) + 'O' + s.slice(10); // Buchstabe O statt Ziffer
  if (flaw === 3) s += digits(1); // eine Stelle zu viel
  return s.replace(/(.{4})/g, '$1 ').trim();
}

const ROUNDS = {
  abst() {
    const rows = Array.from({ length: 5 }, () => Math.round(rand(100, 9999) * 20) / 20);
    const bad = Math.floor(Math.random() * rows.length);
    return {
      q: 'Welche Zeile stimmt nicht überein?',
      opts: rows.map((a, i) => `Bank ${amt(a)}  ·  Buchhaltung ${amt(i === bad ? swapDigits(a) : a)}`),
      right: bad,
    };
  },

  soll() {
    const [name, kind] = pick(ACCOUNTS);
    const up = kind === 'U' || kind === 'E' ? true : Math.random() < 0.5;
    const soll = (kind === 'A' || kind === 'U') === up;
    return {
      q: `«${name}» nimmt ${up ? 'zu' : 'ab'}. Auf welcher Seite buchst du?`,
      opts: ['Soll', 'Haben'],
      right: soll ? 0 : 1,
    };
  },

  match() {
    const [item, price] = pick(ARTIKEL);
    const qty = 5 + Math.floor(Math.random() * 12) * 5;
    let delivered = qty;
    let billed = qty;
    let billedPrice = price;
    const ok = Math.random() < 0.45;
    if (!ok) {
      const flaw = Math.floor(Math.random() * 3);
      if (flaw === 0) delivered = qty - pick([1, 2, 3]);
      if (flaw === 1) billed = qty + pick([1, 5, 10]);
      if (flaw === 2) billedPrice = price + pick([0.5, 1, 5]);
    }
    return {
      q: `${item}\nBestellung: ${qty} Stück à CHF ${amt(price)}\nLieferschein: ${delivered} Stück\nRechnung: ${billed} Stück à CHF ${amt(billedPrice)}`,
      opts: ['Zahlen', 'Sperren und nachfragen'],
      right: ok ? 0 : 1,
    };
  },

  iban() {
    const bad = Math.floor(Math.random() * 4);
    const flaw = Math.floor(Math.random() * 4);
    return {
      q: 'Welche IBAN ist ungültig?',
      opts: Array.from({ length: 4 }, (_, i) => makeIban(i === bad ? flaw : -1)),
      right: bad,
    };
  },

  mwst() {
    const net = pick([50, 80, 120, 200, 250, 400, 500, 1200]);
    const [rate, label] = pick(VAT);
    const right = net * (1 + rate / 100);
    const opts = shuffle([right, net * (1 + (rate === 8.1 ? 7.7 : rate + 0.5) / 100), net + rate]);
    return {
      q: `Netto CHF ${amt(net)} zu ${rate} % (${label}). Wie viel ist das brutto?`,
      opts: opts.map(v => 'CHF ' + amt(v)),
      right: opts.indexOf(right),
    };
  },

  konto() {
    const [text, nr] = pick(BELEGE);
    const others = shuffle(Object.keys(KONTEN).filter(k => k !== String(nr))).slice(0, 2);
    const opts = shuffle([String(nr), ...others]);
    return {
      q: `Beleg: «${text}». Auf welches Konto gehört das?`,
      opts: opts.map(k => `${k} ${KONTEN[k]}`),
      right: opts.indexOf(String(nr)),
    };
  },

  fraud() {
    const [text, bad] = pick(FAELLE);
    return { q: text, opts: ['Sauber', 'Betrug!'], right: bad ? 1 : 0 };
  },

  lohn() {
    const gross = pick([4500, 5200, 6000, 6800, 7500, 8200]);
    const [name, rate] = pick(LOHNABZUEGE);
    const right = gross * rate / 100;
    const opts = shuffle([right, right * 2, gross * (rate + 1) / 100]);
    return {
      q: `Bruttolohn CHF ${amt(gross)}. Wie hoch ist der Arbeitnehmerabzug ${name} (${rate} %)?`,
      opts: opts.map(v => 'CHF ' + amt(v)),
      right: opts.indexOf(right),
    };
  },

  recht() {
    const [q, right, ...wrong] = pick(QUIZ);
    const opts = shuffle([right, ...wrong]);
    return { q, opts, right: opts.indexOf(right) };
  },
};

let game = null;

function buildGames() {
  $('games').replaceChildren(...GAMES.map(g => {
    const c = document.createElement('article');
    c.className = 'action';
    c.innerHTML = `
      <h3>${g.name}</h3><span class="cycle">${g.rounds} Runden · alle ${GAME_CD / 60} Min.</span>
      <p>${g.desc}</p>
      <button class="buy" type="button"></button>`;
    c.querySelector('button').addEventListener('click', () => playGame(g));
    return c;
  }));
}

function renderGames() {
  const now = Date.now();
  let shown = 0;
  GAMES.forEach((g, i) => {
    const c = $('games').children[i];
    c.hidden = S.total < g.unlock;
    if (c.hidden) return;
    shown++;
    const left = (S.mg[g.id] || 0) - now;
    c.classList.toggle('ready', left <= 0);
    const btn = c.querySelector('button');
    btn.disabled = left > 0;
    btn.textContent = left > 0 ? `Wieder in ${clock(left)}` : `Spielen · bis +CHF ${fmt(payout(g, M.mg))}`;
  });
  $('games-hint').hidden = shown > 0;
}

function playGame(g) {
  if (game || (S.mg[g.id] || 0) > Date.now()) return;
  S.mg[g.id] = Date.now() + GAME_CD * 1000;
  startGame(g, 0);
}

// stake > 0: es geht um den Ertrag aus der Abwesenheit, das Fenster lässt sich nicht schliessen
function startGame(g, stake) {
  game = { g, stake, round: 0, score: 0, tick: null, wait: null };
  openModal(g.name, !stake);
  nextRound();
}

// ---------- Ertrag aus der Abwesenheit ----------
// Was das Team in der Abwesenheit erwirtschaftet hat, liegt in S.pending und muss zuerst verbucht
// werden: mit einem zufälligen Minispiel. Gewonnen gibt es alles, sonst nur den Anteil MODES.bonus.

const needed = g => Math.ceil(g.rounds * 2 / 3);

function offerOffline() {
  if (!(S.pending > 0) || !S.mode || game || !$('modal').hidden) return;
  const g = pick(GAMES);
  const pct = Math.round(mode().bonus * 100);
  const body = $('modal-body');
  body.innerHTML = `
    <p class="mg-q">Dein Team hat ${group(S.awayMin)} Min. ohne dich weitergearbeitet und CHF ${fmt(S.pending)} erwirtschaftet (max. 8 Stunden, Arbeitsgesetz).</p>
    <p class="mode-intro">Nur ist nichts davon verbucht. Gewinnst du «${g.name}» mit mindestens ${needed(g)} von ${g.rounds} richtigen Antworten, gehört dir alles. Sonst bleiben ${pct} %, der Rest geht als «ungeklärte Differenz» verloren.</p>
    <div class="mg-opts"><button type="button" class="buy">Verbuchen: ${g.name} starten</button></div>`;
  body.querySelector('button').addEventListener('click', () => startGame(g, S.pending));
  openModal('Willkommen zurück', false);
}

function settleOffline(g, score, stake) {
  const won = score >= needed(g);
  const r = won ? stake : stake * mode().bonus;
  S.pending = 0;
  earn(r);
  if (won) toast(`Alles verbucht: +CHF ${fmt(r)}`, `${g.name}: ${score} von ${g.rounds} richtig. Das Team ist stolz auf dich.`, 'good');
  else toast(`Nur teilweise verbucht: +CHF ${fmt(r)}`, `${g.name}: ${score} von ${g.rounds} richtig. Es bleiben ${Math.round(mode().bonus * 100)} %, der Rest ist ungeklärte Differenz.`, 'bad');
  render();
}

function nextRound() {
  const g = game.g;
  if (game.round >= g.rounds) return endGame();
  game.round++;
  const r = ROUNDS[g.id]();
  const body = $('modal-body');
  body.innerHTML = `
    <p class="mg-meta">Runde ${game.round} von ${g.rounds} · ${game.score} richtig</p>
    <p class="mg-q"></p>
    <div class="bar"><i style="width:100%"></i></div>
    <div class="mg-opts"></div>`;
  body.querySelector('.mg-q').textContent = r.q;
  const opts = body.querySelector('.mg-opts');
  r.opts.forEach((label, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'buy';
    b.textContent = label;
    b.addEventListener('click', () => answer(i === r.right, b, opts.children[r.right]));
    opts.append(b);
  });
  const end = Date.now() + g.time * 1000;
  game.tick = setInterval(() => {
    const left = end - Date.now();
    body.querySelector('.bar i').style.width = Math.max(0, left / (g.time * 10)) + '%';
    if (left <= 0) answer(false, null, opts.children[r.right]);
  }, 100);
}

function answer(ok, btn, rightBtn) {
  clearInterval(game.tick);
  if (ok) game.score++;
  for (const b of rightBtn.parentNode.children) b.disabled = true;
  rightBtn.classList.add('mg-right');
  if (btn && !ok) btn.classList.add('mg-wrong');
  game.wait = setTimeout(nextRound, 900);
}

function endGame() {
  const { g, score, stake } = game;
  closeGame();
  if (stake) return settleOffline(g, score, stake);
  if (!score) {
    toast(`${g.name}: 0 von ${g.rounds}`, 'Vielleicht doch den Taschenrechner nehmen.', 'bad');
    return;
  }
  const perfect = score === g.rounds;
  const r = payout(g, M.mg) * score / g.rounds;
  earn(r);
  if (perfect) {
    S.mgWins++;
    S.mgPerfect[g.id] = 1;
  }
  toast(`${g.name}: ${score} von ${g.rounds} richtig`, `+CHF ${fmt(r)}${perfect ? ' · Fehlerfrei!' : ''}`, 'good');
  render();
}

function closeGame() {
  if (!game) return;
  clearInterval(game.tick);
  clearTimeout(game.wait);
  game = null;
  $('modal').hidden = true;
}

// ---------- Fristen mit Ablauf ----------
// Je nach Standard bleibt eine fällige Frist nur eine Weile offen. Die Uhr steht still,
// solange niemand am Platz ist: Tab im Hintergrund, Fenster offen oder länger keine Eingabe.

const IDLE = 60; // Sekunden ohne Eingabe, bis die Uhr anhält
const BACK = 15; // so viele Sekunden bleiben nach der Rückkehr mindestens
let lastInput = Date.now();

function checkDeadlines(now, dt) {
  const away = document.hidden || dt > 5000 || !$('modal').hidden || !!S.stoer || now - lastInput > IDLE * 1000;
  for (const a of ACTIONS) {
    const g = grace(a);
    if (!g || !active(a) || S.total < a.unlock || (S.cd[a.id] || 0) > now) { delete S.due[a.id]; continue; }
    if (!S.due[a.id]) S.due[a.id] = now;
    else if (away) S.due[a.id] = Math.max(S.due[a.id] + dt, now - g + BACK * 1000);
    else if (now - S.due[a.id] > g) miss(a, now);
  }
}

function miss(a, now) {
  const late = mode().lateFine;
  const fine = Math.min(S.chf, actReward(a) * late * M.fine);
  S.cd[a.id] = now + cooldown(a);
  delete S.due[a.id];
  S.missed++;
  S.chf -= fine;
  if (late) toast(`Frist verpasst: ${a.name}`, `Busse: −CHF ${fmt(fine)}. Der CFO hat es gesehen.`, 'bad');
  else toast(`Frist verfallen: ${a.name}`, 'Die Belohnung ist weg. Nächstes Mal früher.', 'bad');
}

// ---------- Schwierigkeit wählen ----------

function chooseMode() {
  if (game || ask) return;
  const body = $('modal-body');
  body.innerHTML = `
    <p class="mode-intro">Der Standard bestimmt, wie streng es zugeht. Du kannst ihn jederzeit wechseln, der Spielstand bleibt.
      Fristen laufen nur, solange du am Platz bist.</p>
    <div class="mode-list"></div>`;
  for (const [id, m] of Object.entries(MODES)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mode-card';
    b.setAttribute('aria-pressed', S.mode === id);
    b.innerHTML = `<span class="mode-level">${m.level}</span><b>${m.name}</b><span>${m.desc}</span>`;
    b.addEventListener('click', () => setMode(id));
    body.querySelector('.mode-list').append(b);
  }
  openModal('Wie wird hier gebucht?', !!S.mode);
}

function setMode(id) {
  const changed = S.mode !== id;
  S.mode = id;
  $('modal').hidden = true;
  setTimeout(offerOffline, 0);
  if (!changed) return;
  S.due = {};
  S.queue = [];
  S.events = [];
  for (const t of $('producers').children) delete t.dataset.n; // Preisentwicklung neu zeichnen
  renderClaims();
  renderEvents();
  render();
  renderGames();
  save();
  toast(MODES[id].name, MODES[id].hint);
}

// Ohne gewählten Standard bleibt die Auswahl offen, und eine Zwischenfrage will eine Antwort
function closeModal() {
  if (game) { if (!game.stake) closeGame(); }
  else if (S.mode && !ask && !(S.pending > 0)) $('modal').hidden = true;
}

// ---------- Zwischenfragen ----------
// Ab und zu steht jemand am Pult und fragt, was die Buchhaltung eigentlich macht. Beide Antworten
// sind richtig; fürs Antworten gibt es je nach Standard einen Anteil des Kontostands.

let ask = null;

function askQuestion() {
  if (game || S.stoer || !$('modal').hidden) return false;
  ask = pick(FRAGEN);
  const body = $('modal-body');
  body.innerHTML = '<p class="mg-meta"></p><p class="mg-q"></p><div class="mg-opts"></div>';
  body.querySelector('.mg-meta').textContent = ask.who;
  body.querySelector('.mg-q').textContent = ask.q;
  for (const text of ask.a) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'buy';
    b.textContent = text;
    b.addEventListener('click', answerQuestion);
    body.querySelector('.mg-opts').append(b);
  }
  openModal('Hast du kurz?', false);
  return true;
}

function answerQuestion() {
  if (!ask) return;
  ask = null;
  $('modal').hidden = true;
  const share = mode().bonus;
  const r = S.chf * share;
  earn(r);
  S.asked++;
  toast(`Geduldsprämie: +CHF ${fmt(r)}`, `${Math.round(share * 100)} % vom Kontostand. ${pick(GEDULD)}`, 'good');
  render();
}

// ---------- Entwicklermodus ----------
// «devmode» ins Suchfeld tippen schaltet das Panel ein und aus.

const CHEATS = [
  ['+ CHF 1’000', () => earn(1e3)],
  ['+ CHF 1 Mio.', () => earn(1e6)],
  ['Geld ×10', () => earn(Math.max(100, S.chf * 9))],
  ['Alles freischalten', () => { S.total = Math.max(S.total, 1e13); }],
  ['Fristen & Minispiele bereit', () => { S.cd = {}; S.mg = {}; }],
  ['Fristen laufen gleich ab', () => { for (const a of ACTIONS) if (S.due[a.id]) S.due[a.id] = Date.now() - grace(a) + 5000; }],
  ['Spesenantrag', () => { S.queue.push(draw(CLAIMS, 0.25)); renderClaims(); }],
  ['Entscheid', () => { S.events.push(draw(EVENTS, 0.1)); renderEvents(); }],
  ['Störung', startStoer],
  ['Zwischenfrage', askQuestion],
  ['5-Rappen-Differenz', spawnDiff],
  ['+1 Geschäftsjahr', () => { S.years++; }],
  ['Nächster Monat', () => { S.start -= MONTH * 1000; }],
];

function renderDev() {
  const old = $('dev');
  if (old) old.remove();
  if (!S.dev) return;
  const p = document.createElement('div');
  p.id = 'dev';
  p.className = 'dev';
  const h = document.createElement('b');
  h.textContent = 'Entwicklermodus';
  p.append(h);
  for (const [label, fn] of CHEATS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => { fn(); render(); renderGames(); });
    p.append(b);
  }
  const off = document.createElement('button');
  off.type = 'button';
  off.className = 'dev-off';
  off.textContent = 'Ausschalten';
  off.addEventListener('click', () => { S.dev = false; renderDev(); });
  p.append(off);
  document.body.append(p);
}

// ---------- Takt ----------

let nextDiff = Date.now() + rand(90, 180) * 1000;

function tick() {
  const now = Date.now();
  const dt = Math.max(0, now - S.last);
  earn(cps() * dt / 1000);
  S.last = now;
  checkDeadlines(now, dt);

  if (S.total >= 150 && now >= S.nextClaim) {
    if (S.queue.length < 5) {
      S.queue.push(draw(CLAIMS, 0.25));
      renderClaims();
    }
    S.nextClaim = now + rand(20, 40) * 1000 * M.spRate;
  }
  if (S.total >= 600 && now >= S.nextEvent) {
    if (S.events.length < 3) {
      S.events.push(draw(EVENTS, 0.1));
      renderEvents();
    }
    S.nextEvent = now + rand(45, 90) * 1000;
  }
  // Störungen kommen nur, wenn jemand am Platz ist und kein Fenster offen ist. Die nächste plant fixStoer.
  if (S.total >= 3000 && !S.stoer && now >= S.nextStoer) {
    if (!S.nextStoer) S.nextStoer = now + rand(120, 240) * 1000 * mode().stoerRate;
    else if (!document.hidden && now - lastInput < IDLE * 1000 && $('modal').hidden) startStoer();
  }
  // Zwischenfragen kommen nur, wenn gerade jemand am Platz ist und kein anderes Fenster offen ist
  if (S.mode && S.total >= 500 && now >= S.nextAsk) {
    if (!S.nextAsk) S.nextAsk = now + rand(60, 120) * 1000;
    else if (!document.hidden && now - lastInput < IDLE * 1000 && askQuestion()) S.nextAsk = now + rand(240, 480) * 1000;
  }
  if (now >= nextDiff) {
    spawnDiff();
    nextDiff = now + rand(90, 180) * 1000 * M.diffRate;
  }
  render();
  renderGames();
}

function checkAchs() {
  let changed = false;
  for (const a of ACHS) {
    if (!S.ach[a.id] && a.ok(S)) {
      S.ach[a.id] = 1;
      changed = true;
      cheer(a);
    }
  }
  if (changed) {
    confetti();
    renderAchs();
  }
}

// Erfolg feiern: Banner oben in der Mitte, Konfetti, und der Eintrag leuchtet in der Liste
const freshAchs = new Set();

function cheer(a) {
  let box = $('cheers');
  if (!box) {
    box = document.createElement('div');
    box.id = 'cheers';
    box.className = 'cheers';
    box.setAttribute('aria-live', 'polite');
    document.body.append(box);
  }
  const c = document.createElement('div');
  c.className = 'cheer';
  c.innerHTML = '<span class="cheer-cup">🏆</span><div><small>Erfolg freigeschaltet</small><b></b><p></p></div>';
  c.querySelector('b').textContent = a.name;
  c.querySelector('p').textContent = a.desc;
  box.append(c);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => c.remove(), 6000);
  freshAchs.add(a.id);
  setTimeout(() => { freshAchs.delete(a.id); renderAchs(); }, 20000);
}

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#d5001c', '#f4c430', '#0a7d33', '#111', '#2b6cb0'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.className = 'confetti';
    p.style.left = rand(0, 100) + 'vw';
    p.style.background = pick(colors);
    p.style.animationDelay = rand(0, 0.6) + 's';
    p.style.animationDuration = rand(1.8, 3.2) + 's';
    p.style.setProperty('--drift', rand(-120, 120) + 'px');
    document.body.append(p);
    setTimeout(() => p.remove(), 4000);
  }
}

function news() {
  $('news').textContent = pick(NEWS);
}

// ---------- Start ----------

function onKnopf(e) {
  const v = perClick();
  earn(v);
  S.clicks++;
  const d = new Date();
  const mins = d.getHours() * 60 + d.getMinutes();
  if (d.getDay() === 5 && mins >= 16 * 60 + 55) S.friday = true;
  if (d.getHours() >= 23 || d.getHours() < 6) S.night = true;
  const r = e.currentTarget.getBoundingClientRect();
  fly(e.clientX || r.left + r.width / 2, (e.clientY || r.top) - 20, '+' + fmt(v));
  render();
}

function onSearch(e) {
  const code = e.target.value.trim().toLowerCase();
  if (code === 'differenz') {
    e.target.value = '';
    spawnDiff();
  } else if (code === 'devmode') {
    e.target.value = '';
    S.dev = !S.dev;
    renderDev();
    toast('Entwicklermodus ' + (S.dev ? 'ein' : 'aus'), S.dev ? 'Die Revision schaut gerade weg.' : 'Alles wieder ordnungsgemäss.');
  }
}

function start() {
  if (!MODES[S.mode]) S.mode = null;
  S.due = {}; // Fristen laufen bei jedem Laden neu an
  recalc();

  const away = Math.min(OFFLINE_CAP, Math.max(0, (Date.now() - S.last) / 1000));
  S.last = Date.now();
  if (away > 60) S.stoer = null; // in der Abwesenheit gibt es keine Störung
  if (away > 60 && baseCps() > 0) {
    S.boostUntil = 0;
    // Nicht gutschreiben, sondern zurücklegen: verbucht wird erst nach einem Minispiel (offerOffline)
    S.pending += baseCps() * away;
    S.awayMin = Math.round(away / 60);
  }

  buildProducers();
  buildUpgrades();
  buildActions();
  buildGames();
  chips('frist-chips', [['alle', 'Alle'], ['faellig', 'Nur fällige']], 'frist');
  chips('upg-chips', [['alle', 'Alle'], ...Object.entries(CATS), ['gekauft', 'Gekauft']], 'upg');
  renderClaims();
  renderEvents();
  renderGames();
  renderDev();
  renderAchs();
  news();
  render();
  if (!S.mode) chooseMode();
  else offerOffline();

  $('knopf').addEventListener('click', onKnopf);
  $('search').addEventListener('input', onSearch);
  $('search').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.target.value = '';
    toast('Hier wird nicht gesucht!', 'Du bist hier, um Knöpfe zu drücken. Die Differenz findet sich auch so nicht.', 'bad');
  });
  $('mode-btn').addEventListener('click', chooseMode);
  $('stoer-btn').addEventListener('click', fixStoer);
  renderStoer();
  $('modal-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { lastInput = Date.now(); }, true);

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
