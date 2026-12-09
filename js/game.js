'use strict';

const START_YEAR = 2026;

let S = null; // Spielstand
let handlers = [];
const app = () => document.getElementById('app');

// ---------- Hilfsfunktionen ----------
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const chance = p => Math.random() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sigmoid = x => 1 / (1 + Math.exp(-x));
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.5;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt1 = n => n.toFixed(1).replace('.', ',');
const fmt2 = n => n.toFixed(2).replace('.', ',');

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function btn(label, fn, cls = '') {
  handlers.push(fn);
  return `<button class="btn ${cls}" data-h="${handlers.length - 1}">${label}</button>`;
}

// ---------- Daten-Zugriff ----------
const leagueById = id => LEAGUES.find(l => l.id === id);
const clubStr = name => clamp(Math.round(S.clubs[name].base + S.clubs[name].drift), 40, 95);
const clubLeague = name => leagueById(S.clubs[name].league);
const clubsIn = id => Object.keys(S.clubs).filter(n => S.clubs[n].league === id);
const nation = () => NATIONS.find(n => n.name === S.player.nation);
const confOf = L => L.conf || 'UEFA';
const euroName = (club = S.clubId, comp = S.europe) => !comp ? null : typeof globalCL === 'function' && globalCL(confOf(clubLeague(club)), comp) ? 'Global Champions League' : CLUB_COMPS[confOf(clubLeague(club))][comp];
// Titel internationaler Wettbewerbe einheitlich mit Bindestrichen (z. B. „Champions-League-Sieger“)
const compTitle = name => (typeof COMP_TITLES !== 'undefined' && COMP_TITLES[name]) || `${name.replace(/ /g, '-')}-Sieger`;
// Erkennt CL-Titel – auch alte Spielstände, in denen „Champions League-Sieger“ gespeichert ist
// … und im 1990-Modus den Europapokal der Landesmeister
const isCLTitle = t => /^(Champions[- ]League-Sieger|Europapokalsieger der Landesmeister|Ultra-Champions-League-Sieger|Global-Champions-League-Sieger|Copa-Galáctica-Sieger)/.test(t);
const seasonLabel = y => `${y}/${String((y + 1) % 100).padStart(2, '0')}`;

function marketValue(p = S.player) {
  const ageF = p.age <= 23 ? 1.3 : p.age <= 27 ? 1.1 : p.age <= 30 ? 0.8 : p.age <= 32 ? 0.5 : 0.25;
  return Math.min(250, 5 * Math.exp((p.rating - 70) / 5.9) * ageF) * retroMoneyScale();
}
function money(mio) {
  const old = typeof retroMoney === 'function' ? retroMoney(mio) || futureMoney(mio) : null;
  if (old) return old;
  const neg = mio < 0 ? '−' : '';
  const a = Math.abs(mio);
  if (a < 1) return `${neg}${Math.max(1, Math.round(a * 1000))} Tsd. €`;
  return `${neg}${a < 10 ? fmt1(a) : Math.round(a)} Mio. €`;
}

// Ein Superstar zieht eine schwächere Mannschaft stärker mit: bis zu 1,5-fach bei Teamstärke 74 oder weniger
// (nur wenn du besser bist als die Mannschaft, ein schwächerer Spieler zieht nicht stärker runter)
const starGap = (rating, str) => (rating - str) * (rating > str ? 1 + 0.5 * clamp((84 - str) / 10, 0, 1) : 1);
// In K.-o.-Spielen (Pokal, Europapokal) entscheidet ein Superstar bei einem kleinen Verein noch mehr
const koStar = (rating, str) => starGap(rating, str) * (rating > str ? 0.1 + 0.25 * clamp((84 - str) / 10, 0, 1) : 0.1);

// Jahresgehalt (brutto, Mio. €) je nach Stärke, Liga und Rolle
function salaryFor(rating, club, role) {
  const wage = LEAGUE_WAGE[S.clubs[club].league] || 0.5;
  const roleF = { 'Stammspieler': 1, 'Rotation': 0.8, 'Ergänzungsspieler': 0.65 }[role] || 0.8;
  return Math.max(0.03, 0.08 * Math.exp((rating - 60) / 6.5) * wage * roleF) * (S.rule === 'poor' ? 0.5 : 1) * retroMoneyScale();
}
function sponsorIncome() {
  const p = S.player;
  return clamp(Math.pow(p.popularity / 100, 2) * 0.4 * Math.exp((p.rating - 70) / 7), 0, 40);
}
function ownedCount(id) { return (S.owned && S.owned[id]) || 0; }

// Vereinslogos gibt es nur in der privaten Version (werden beim Bauen eingefügt, nicht im öffentlichen Code)
const CLUB_LOGOS = (typeof window !== 'undefined' && window.CLUB_LOGOS) || {};
// Im 1990-Modus die damaligen Wappen
const RETRO_LOGOS = (typeof window !== 'undefined' && window.RETRO_LOGOS) || {};
// Im 2100-Modus neu gezeichnete Zukunfts-Wappen (die heutigen Wappen gibt es dort nicht)
const FUTURE_LOGOS = (typeof window !== 'undefined' && window.FUTURE_LOGOS) || {};

function crest(name) {
  if (RETRO_LOGOS[name] && isRetro()) return `<img class="crest logo" src="${RETRO_LOGOS[name]}" alt="" loading="lazy">`;
  if (FUTURE_LOGOS[name] && isFuture()) return `<img class="crest logo" src="${FUTURE_LOGOS[name]}" alt="" loading="lazy">`;
  if (CLUB_LOGOS[name] && !isFuture()) return `<img class="crest logo" src="${CLUB_LOGOS[name]}" alt="" loading="lazy">`;
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  const words = name.replace(/[0-9.]/g, '').split(/\s+/).filter(w => w.length > 2 && !['FC', 'SC', 'SV', 'AC', 'AS', 'CF'].includes(w));
  const ini = (words[0] || name)[0] + ((words[1] || '')[0] || '');
  return `<span class="crest" style="background:hsl(${h} 55% 38%)">${esc(ini.toUpperCase())}</span>`;
}

// ---------- Werteänderungen ----------
const STAT_LABELS = {
  form: 'Form', trust: 'Vertrauen', popularity: 'Beliebtheit', injuryProne: 'Verletzungsrisiko',
  devBonus: 'Entwicklung', injuredGames: 'Ausfall (Spiele)', goals: 'Tore', assists: 'Vorlagen', money: 'Vermögen', rel: 'Beziehung',
};
function mod(changes) {
  const p = S.player, se = S.season;
  const parts = [];
  for (const [k, v] of Object.entries(changes)) {
    if (!v) continue;
    if (k === 'form') p.form = clamp(p.form + v, -10, 10);
    else if (k === 'trust') p.trust = clamp(p.trust + v, 0, 100);
    else if (k === 'popularity') p.popularity = clamp(p.popularity + v, 0, 100);
    else if (k === 'injuryProne') p.injuryProne = clamp(p.injuryProne + v, 0, 40);
    else if (k === 'devBonus') se.devBonus += v;
    else if (k === 'injuredGames') se.injuredGames += v;
    else if (k === 'goals') se.extraGoals += v;
    else if (k === 'assists') se.extraAssists += v;
    else if (k === 'money') S.money += v;
    else if (k === 'rel') { if (!life().partner) continue; life().partner.rel = clamp(life().partner.rel + v, 0, 100); }
    const good = k === 'injuryProne' || k === 'injuredGames' ? v < 0 : v > 0;
    const shown = k === 'devBonus' ? (v > 0 ? '▲' : '▼') : k === 'money' ? (v > 0 ? '+' : '−') + money(Math.abs(v)) : (v > 0 ? '+' : '−') + Math.abs(v);
    parts.push(`<span class="chip ${good ? 'up' : 'down'}">${STAT_LABELS[k]} ${shown}</span>`);
  }
  return parts.length ? `<div class="chips">${parts.join('')}</div>` : '';
}

function ctx() { return S.current.ctx; }
function rivalName() {
  if (!ctx().rival) {
    const others = clubsIn(S.clubs[S.clubId].league).filter(n => n !== S.clubId);
    ctx().rival = pick(others);
  }
  return ctx().rival;
}
function switchTarget() {
  if (!ctx().target) ctx().target = pick(POSITION_SWITCH[S.player.pos]);
  return ctx().target;
}

// ---------- Speichern ----------
function save() { writeSlot(S.slot || 1, S); }
function deleteSave() { clearSlot(S.slot || 1, S.era || null); }

// ---------- Neues Spiel ----------
function newGame(name, nationName, pos, number, heir = null, difficulty = 'normal') {
  let clubs = {};
  if (heir) clubs = heir.clubs;
  else for (const L of LEAGUES) for (const [n, str] of L.clubs) clubs[n] = { league: L.id, base: str, drift: 0 };
  const potential = clamp(Math.round(72 + Math.pow(Math.random(), 0.8) * 26) + (heir ? heir.talent : 0), 70, 99);
  S = {
    player: {
      name, nation: nationName, pos, number, age: 17,
      rating: randInt(48, 55), potential, form: 0, trust: 50, popularity: 20, injuryProne: 8, caps: 0, intGoals: 0,
    },
    year: START_YEAR, clubs, clubId: null, loan: null, youth: true, captainAt: null,
    lastTables: {}, phase: 'academy', current: null, season: null, seasonEnd: null, offers: null,
    history: [], titles: [], awards: [], clubsPlayed: [], peak: 0,
    scoutGuess: clamp(potential + randInt(-5, 5), 60, 99),
    money: 0.005, earned: 0, contract: { salary: 0.015, years: 1 }, owned: {},
  };
  if (heir) {
    // Die nächste Generation erbt Vermögen, Besitz, Bekanntheit und etwas Talent
    Object.assign(S, {
      year: heir.year, lastTables: heir.lastTables, money: heir.money, owned: heir.owned,
      era: heir.era, dynasty: heir.dynasty, gen: heir.gen, parentName: heir.parentName, parentLegacy: (heir.parentLegacy || []).map(x => ({ ...x, seen: false })), parentSchool: heir.parentSchool || null,
      // Herausforderungen über mehrere Generationen (z. B. „Die goldene Familie“) laufen beim Kind weiter
      ...(heir.challenge ? { challenge: heir.challenge } : {}),
    });
    S.player.popularity = clamp(20 + heir.fame, 0, 100);
    if (heir.talent >= 3) S.player.rating += 2;
  }
  S.slot = heir ? heir.slot : pendingSlot;
  S.diff = heir ? heir.diff : difficulty;
  const d = diff();
  S.player.rating += d.rating;
  S.player.potential = clamp(S.player.potential + d.potential, 65, 99);
  S.player.injuryProne = d.injury;
  S.peak = S.player.rating;
  S.academyOffers = academyOffers();
  initRival();
  initFamily(heir);
  rollRule();
}

function startHeir(child) {
  const t = totals();
  const record = {
    name: S.player.name, gen: S.gen || 1, peak: S.peak, titles: S.titles.length, games: t.games, goals: t.goals,
    ballon: S.awards.filter(a => a.startsWith("Ballon d'Or")).length, money: S.money,
  };
  const surname = S.player.name.trim().split(/\s+/).slice(-1)[0];
  const heir = {
    childName: child.name, surname, nation: S.player.nation, parentName: S.player.name, era: S.era,
    year: Math.max(S.year + 1, child.born + 17), clubs: S.clubs, lastTables: S.lastTables,
    money: S.money, owned: S.owned, dynasty: [...(S.dynasty || []), record], gen: (S.gen || 1) + 1,
    fame: clamp(Math.round((S.peak - 70) * 1.2 + S.titles.length), 0, 45),
    talent: clamp(Math.round((S.peak - 75) / 3), -2, 6),
    parentState: S, parentNumber: S.player.number, challenge: S.challenge && typeof S.challenge === 'object' ? { ...S.challenge } : null, parentSchool: S.school || S.parentSchool || null, slot: S.slot, diff: S.diff, parentLegacy: [...(S.parentLegacy || []).filter(x => x.parent !== S.player.name), ...parentLegacy()],
    family: {
      parents: [
        { role: 'Elternteil', name: S.player.name, age: S.player.age, alive: true, rel: 80 },
        ...(life().partner ? [{ role: 'Elternteil', name: life().partner.name, age: S.player.age + randInt(-3, 3), alive: true, rel: 80 }] : []),
      ],
      siblings: life().children.filter(c => c !== child).map(c => ({
        name: c.name, brother: BROTHER_NAMES.includes(c.name) || !SISTER_NAMES.includes(c.name),
        age: Math.max(S.year + 1, child.born + 17) - c.born, footballer: chance(0.3), rating: randInt(45, 56), club: null, rel: 70,
      })),
    },
  };
  S = { phase: 'create', heir };
}

function academyOffers() {
  const home = nation().country;
  const all = Object.keys(S.clubs).filter(n => clubStr(n) >= 68);
  const domestic = shuffle(all.filter(n => clubLeague(n).country === home));
  const foreign = shuffle(all.filter(n => clubLeague(n).country !== home));
  const picks = [...domestic.slice(0, home ? 2 : 0), ...foreign].slice(0, 3);
  return picks.sort((a, b) => clubStr(b) - clubStr(a));
}

// ---------- Rollen ----------
const ROLE_SHARE = { 'Stammspieler': [0.78, 0.95], 'Rotation': [0.42, 0.65], 'Ergänzungsspieler': [0.1, 0.3], 'U19': [0.75, 0.95] };
const ROLE_MIN = { 'Stammspieler': 1, 'Rotation': 0.7, 'Ergänzungsspieler': 0.45, 'U19': 1 };
function roleFor(rating, str, trust) {
  const d = rating - str + (trust - 50) / 12;
  return d >= -2 ? 'Stammspieler' : d >= -8 ? 'Rotation' : 'Ergänzungsspieler';
}

// ---------- Trainingsschwerpunkt ----------
const FOCUS = {
  balanced: { name: 'Ausgewogen', desc: 'Kein besonderer Schwerpunkt.' },
  shooting: { name: 'Abschluss', gkName: 'Reflexe', desc: 'Mehr Tore und Vorlagen.', gkDesc: 'Mehr Spiele ohne Gegentor.' },
  athletic: { name: 'Athletik', desc: 'Dein Verletzungsrisiko sinkt deutlich.' },
  technique: { name: 'Technik', desc: 'Du entwickelst dich schneller.' },
  tactics: { name: 'Taktik', desc: 'Videoanalyse mit dem Trainer: mehr Vertrauen.' },
  recovery: { name: 'Regeneration', desc: 'Bessere Form, kürzere Ausfälle.' },
};
const focusOf = () => (S.season && S.season.focus) || 'balanced';

// ---------- Privatleben ----------
const PARTNER_NAMES = ['Lena', 'Sophie', 'Mia', 'Laura', 'Emma', 'Anna', 'Lea', 'Julia', 'Clara', 'Nina', 'Jonas', 'Luca', 'Noah', 'Elias', 'Ben', 'Tim'];
const CHILD_NAMES = ['Leon', 'Mia', 'Noah', 'Emma', 'Paul', 'Lina', 'Ben', 'Ella', 'Finn', 'Mila', 'Luca', 'Sofia', 'Elias', 'Hanna', 'Matteo', 'Lia'];
const JOBS = ['studiert Medizin', 'arbeitet in der Modebranche', 'dreht Videos für Social Media', 'macht Musik', 'studiert Jura',
  'spielt Tennis auf Profi-Niveau', 'plant Häuser in einem Architekturbüro', 'schreibt für eine Zeitung', 'führt ein Restaurant', 'steht auf der Theaterbühne'];

function life() {
  if (!S.life) S.life = { partner: null, married: false, children: [], exes: 0 };
  const l = S.life;
  // Spielstände aus älteren Versionen umwandeln
  if (typeof l.partner === 'string') l.partner = { name: l.partner, rel: 60, job: pick(JOBS) };
  if (!l.children) {
    l.children = [];
    for (let i = 0; i < (l.kids || 0); i++) l.children.push({ name: pick(CHILD_NAMES), born: S.year - i });
    delete l.kids;
  }
  if (l.exes === undefined) l.exes = 0;
  return l;
}
function lifeText() {
  const l = life();
  let t = !l.partner ? 'Single' : l.married ? `Verheiratet mit ${l.partner.name}` : `In einer Beziehung mit ${l.partner.name}`;
  if (l.children.length) t += `, ${l.children.length} ${l.children.length === 1 ? 'Kind' : 'Kinder'}`;
  return t;
}
function haveChild() {
  const l = life();
  const used = l.children.map(c => c.name);
  const name = pick(CHILD_NAMES.filter(n => !used.includes(n)));
  l.children.push({ name, born: S.year + (S.phase === 'transfer' ? 1 : 0) });
  return name;
}
// Trennung; bei einer Scheidung geht ein Teil des Vermögens verloren
function breakUp() {
  const l = life();
  const name = l.partner.name;
  let text = `Du und ${name} geht ab jetzt getrennte Wege.`;
  if (l.married) {
    const loss = Math.max(0, S.money * 0.3);
    S.money -= loss;
    text = `Scheidung von ${name}. Die Anwälte und der Unterhalt kosten dich ${money(loss)}.`;
  }
  l.partner = null; l.married = false; l.exes++;
  return text;
}

// ---------- Doping ----------
function doDope() {
  const p = S.player;
  S.season.doped = true;
  S.dopeCount = (S.dopeCount || 0) + 1;
  const boost = randInt(4, 6);
  S.season.dopeBoost = boost;
  p.rating = clamp(p.rating + boost, 35, 99);
  return 'Du spürst die Wirkung sofort: mehr Kraft, mehr Ausdauer, schnellere Erholung. Aber jeder Dopingtest ist jetzt ein Risiko.'
    + mod({ form: 4, injuryProne: 3 }) + `<div class="chips"><span class="chip up">Stärke +${boost}</span></div>`;
}

// ---------- Saisonablauf ----------
const STEPS = [
  { type: 'event', label: 'August – Saisonstart' },
  { type: 'match', label: 'September – Topspiel' },
  { type: 'event', label: 'Dezember – Winterzeit' },
  { type: 'match', label: 'Februar – Pokal & Europa' },
  { type: 'event', label: 'März – Rückrunde' },
  { type: 'match', label: 'Mai – Saisonfinale' },
];

function startSeason() {
  const p = S.player;
  const str = clubStr(S.clubId);
  const role = S.youth ? 'U19' : roleFor(p.rating, str, p.trust);
  S.season = { role, focus: 'balanced', devBonus: 0, injuredGames: 0, extraGoals: 0, extraAssists: 0, usedEvents: [], transferBoost: 0, scenes: [], step: 0 };
  genSeasonGoals();
  S.season.flow = pickFlow();
  S.season.theme = pickTheme();
  S.eclPlayoff = null;
  S.europe = S.youth ? null : europeFor(S.clubId);
  S.phase = 'preseason';
  S.current = null;
  S.lifeMsg = null; S.peopleMsg = null; S.bizMsg = null;
  if (!S.clubsPlayed.includes(S.clubId)) S.clubsPlayed.push(S.clubId);
  if (!S.youth) { ensureTeam(); legacyArrival(); videoGameRating(); }
}

function europeFor(club) {
  const L = clubLeague(club);
  const table = S.lastTables[L.id] || clubsIn(L.id).sort((a, b) => clubStr(b) - clubStr(a));
  const idx = table.indexOf(club);
  if (idx < 0) return null;
  const C = CLUB_COMPS[confOf(L)];
  // Mondliga: international nur alle 4 Jahre in der Global Champions League
  // Mond und Mars: Global Champions League alle 4 Jahre, sonst die Weltraum-Champions-League
  if (typeof SPACE_CONFS !== 'undefined' && SPACE_CONFS.includes(confOf(L))) return isGlobalYear(S.year) ? (idx < L.cl ? 'cl' : null) : (spaceCLOpen() && spaceCLField().includes(club) ? 'ecl' : null);
  if (idx < L.cl) return 'cl';
  // 1990-Modus: Pokalsieger spielen im Europapokal der Pokalsieger
  if (retroCupWinner(club)) return 'ecl';
  if (C.el && idx < L.cl + L.el) return 'el';
  // Conference League: ein fester Platz nach den Europa-League-Plätzen, der Platz danach spielt Playoffs
  if (C.ecl && L.el > 0 && !(isRetro() && S.year < 2021)) {
    const fixed = L.cl + L.el + (L.ecl ?? 1);
    if (idx < fixed) return 'ecl';
    if (idx === fixed) {
      const won = chance(clamp(0.35 + (clubStr(club) - 70) * 0.03, 0.25, 0.8));
      S.eclPlayoff = { club, won, year: S.year };
      return won ? 'ecl' : null;
    }
  }
  return null;
}

function nextStep() {
  const se = S.season;
  if (se.step === 0) S.headline = null;
  if (se.step >= STEPS.length) { endSeason(); return; }
  const step = STEPS[se.step];
  if (step.type === 'event') setupEvent(); else setupMatch();
  S.phase = 'season';
}

// In der 3. Saison am Stück als Stammspieler mit viel Vertrauen gibt es die Kapitänsbinde fest angeboten
function captainDue() {
  if (S.youth || S.loan || S.captainAt === S.clubId || S.player.trust < 65 || !S.season || S.season.role !== 'Stammspieler') return false;
  let seasons = 0;
  for (let i = S.history.length - 1; i >= 0; i--) {
    const h = S.history[i];
    if (h.club !== S.clubId || h.youth || h.loan) break;
    seasons++;
  }
  return seasons >= 2;
}

function setupEvent() {
  if (maybeSeriousInjury()) return;
  const pool = EVENTS.filter(e => !S.season.usedEvents.includes(e.id) && (!e.cond || e.cond()));
  const total = pool.reduce((s, e) => s + eventWeight(e), 0);
  let r = Math.random() * total, ev = pool[0];
  for (const e of pool) { r -= eventWeight(e); if (r <= 0) { ev = e; break; } }
  const cap = EVENTS.find(e => e.id === 'captain');
  if (cap && !S.season.usedEvents.includes('captain') && captainDue()) ev = cap;
  S.season.usedEvents.push(ev.id);
  markSeen(ev);
  S.current = { type: 'event', id: ev.id, ctx: {}, result: null };
  S.current.text = ev.text(); // Text einmal festhalten (Zufallswerte stabil)
}

// Spielszenen je Positionsgruppe. p = Erfolgschance, q = Qualität des Spielers (0–1,2)
const SCENES = {
  att: [
    q => ({
      situation: 'Du bekommst den Ball 18 Meter vor dem Tor. Ein Verteidiger rückt heraus, links läuft ein Mitspieler frei.',
      options: [
        { label: 'Direkt abziehen', p: 0.25 + q * 0.3, kind: 'goal', okText: ['Dein Schuss aus 18 Metern schlägt flach im langen Eck ein!', 'Vollspann aus 18 Metern – der Ball schlägt unter der Latte ein!', 'Du schlenzt den Ball mit Gefühl ins lange Eck!'], failText: 'Der Schuss streicht knapp am Pfosten vorbei.' },
        { label: 'Den Mitspieler bedienen', p: 0.42 + q * 0.25, kind: 'assist', okText: ['Dein Querpass kommt perfekt – dein Mitspieler muss nur noch einschieben!', 'Uneigennützig! Du legst quer, und dein Mitspieler bedankt sich mit dem Tor.', 'Ein Blick, ein Pass, ein Tor – perfekt zusammengespielt!'], failText: 'Der Verteidiger spitzelt deinen Pass weg.' },
        { label: 'Ins Dribbling gehen', p: 0.18 + q * 0.32, kind: 'goal', bonus: true, okText: ['Du lässt zwei Verteidiger stehen, umkurvst den Torwart und schiebst ein. Was für ein Solo!', 'Übersteiger, Haken, Tor! Die Verteidiger schauen nur hinterher. Was für ein Solo!'], failText: 'Du bleibst am dritten Gegenspieler hängen.' },
      ],
    }),
    () => ({
      situation: 'Foul an dir im Strafraum – Elfmeter! Du schnappst dir den Ball. Wohin schießt du?',
      options: [
        { label: 'Links unten', kind: 'shoot', dir: 0 },
        { label: 'Frech in die Mitte', kind: 'shoot', dir: 1 },
        { label: 'Rechts oben', kind: 'shoot', dir: 2 },
      ],
    }),
    q => ({
      situation: 'Freistoß aus 20 Metern, halbrechts. Die Mauer steht, der Torwart schreit Kommandos.',
      options: [
        { label: 'Über die Mauer zirkeln', p: 0.12 + q * 0.3, kind: 'goal', bonus: true, okText: 'Der Ball fliegt über die Mauer und senkt sich unhaltbar in den Winkel!', failText: 'Der Ball streift die Latte und fliegt ins Aus.' },
        { label: 'Scharf ins Torwarteck', p: 0.18 + q * 0.25, kind: 'goal', okText: 'Hart und platziert ins Torwarteck – der Torwart kommt zu spät!', failText: 'Der Torwart ist zur Stelle und faustet den Ball weg.' },
        { label: 'Kurz ablegen', p: 0.35 + q * 0.2, kind: 'assist', okText: 'Die kurze Variante überrascht alle – dein Mitspieler hämmert den Ball ins Netz!', failText: 'Die Mauer ist schneller da und blockt den Schuss.' },
      ],
    }),
    q => ({
      situation: 'Flanke von rechts! Du stehst am langen Pfosten, der Verteidiger klebt an dir.',
      options: [
        { label: 'Volley nehmen', p: 0.15 + q * 0.3, kind: 'goal', bonus: true, okText: 'Volley aus der Luft – der Ball zappelt im Netz! Das wird das Tor des Monats.', failText: 'Du triffst den Ball nicht richtig, er fliegt hoch übers Tor.' },
        { label: 'Kopfball aufs Tor', p: 0.22 + q * 0.28, kind: 'goal', okText: ['Du steigst am höchsten und köpfst wuchtig ein!', 'Ein Kopfball wie ein Hammer – unhaltbar!', 'Du schraubst dich hoch und setzt den Ball punktgenau in den Winkel!'], failText: 'Dein Kopfball landet direkt in den Armen des Torwarts.' },
        { label: 'Quer auf den Mitspieler köpfen', p: 0.3 + q * 0.25, kind: 'assist', okText: 'Deine Kopfball-Ablage landet genau bei deinem Mitspieler – Tor!', failText: 'Der Ball springt ins Toraus.' },
      ],
    }),
  ],
  mid: [
    q => ({
      situation: 'Ballgewinn im Mittelfeld! Vor dir öffnet sich Raum für einen Konter.',
      options: [
        { label: 'Steilpass in die Spitze', p: 0.35 + q * 0.3, kind: 'assist', okText: ['Dein Steilpass schneidet die Abwehr auf – dein Stürmer vollendet eiskalt!', 'Ein Pass wie mit dem Lineal gezogen – Tor!', 'Du siehst die Lücke, die sonst niemand sieht. Dein Stürmer sagt Danke!'], failText: 'Der Pass ist einen Tick zu lang, der Torwart ist vorher da.' },
        { label: 'Selbst durchlaufen und schießen', p: 0.18 + q * 0.28, kind: 'goal', okText: 'Du sprintest übers halbe Feld und schließt selbst ab – drin!', failText: 'Dir geht die Puste aus, der Schuss ist zu schwach.' },
        { label: 'Tempo rausnehmen, Ballbesitz sichern', p: 0.85, kind: 'safe', okText: 'Clever gespielt. Ihr lasst den Ball laufen und kontrolliert das Spiel.', failText: 'Ballverlust im Mittelfeld – der Gegner kontert und trifft!' },
      ],
    }),
    q => ({
      situation: 'Ein abgewehrter Ball springt dir 25 Meter vor dem Tor vor die Füße.',
      options: [
        { label: 'Volley aus der Distanz', p: 0.1 + q * 0.28, kind: 'goal', bonus: true, okText: 'Aus 25 Metern volley – der Ball schlägt im Winkel ein! Ein Traumtor!', failText: 'Der Ball landet auf der Tribüne.' },
        { label: 'Annehmen und in die Gasse spielen', p: 0.3 + q * 0.25, kind: 'assist', okText: 'Du nimmst den Ball an und spielst einen perfekten Pass in die Gasse – Tor!', failText: 'Ein Verteidiger fängt den Pass ab.' },
        { label: 'Flanke in den Strafraum', p: 0.25 + q * 0.22, kind: 'assist', okText: 'Deine Flanke findet den Kopf deines Stürmers – Tor!', failText: 'Die Flanke ist zu weit, niemand kommt ran.' },
      ],
    }),
    q => ({
      situation: 'Freistoß aus 22 Metern, zentral. Alle schauen auf dich.',
      options: [
        { label: 'Direkt schießen', p: 0.12 + q * 0.28, kind: 'goal', bonus: true, okText: 'Der Freistoß fliegt über die Mauer und schlägt unhaltbar ein!', failText: 'Der Ball klatscht an die Mauer.' },
        { label: 'Hoch in den Strafraum flanken', p: 0.28 + q * 0.22, kind: 'assist', okText: 'Deine Freistoßflanke wird im Strafraum eingeköpft – Tor!', failText: 'Der Torwart fängt die Flanke sicher.' },
        { label: 'Einstudierte Variante spielen', p: 0.2 + q * 0.3, kind: 'assist', okText: 'Die einstudierte Variante klappt wie im Training – Tor!', failText: 'Die Variante ist durchschaubar, der Gegner klärt.' },
      ],
    }),
    q => ({
      situation: 'Der Gegner kontert mit drei gegen zwei. Du sprintest zurück.',
      options: [
        { label: 'In den Passweg grätschen', p: 0.3 + q * 0.35, kind: 'stop', risky: true, okText: 'Pass abgefangen! Du leitest sofort den nächsten Angriff ein.', failText: 'Du kommst einen Schritt zu spät – der Konter läuft und endet im Tor.' },
        { label: 'Den Ballführenden stellen', p: 0.35 + q * 0.3, kind: 'stop', okText: 'Du verzögerst lange genug – die Abwehr ist wieder sortiert.', failText: 'Der Gegner spielt den Konter sauber zu Ende – Gegentor.' },
        { label: 'Taktisches Foul', p: 0.9, kind: 'foul' },
      ],
    }),
  ],
  def: [
    q => ({
      situation: 'Der gegnerische Stürmer ist durch und läuft allein auf dich zu. Du bist der letzte Mann!',
      options: [
        { label: 'Grätsche!', p: 0.3 + q * 0.35, kind: 'stop', risky: true, okText: ['Saubere Grätsche! Du spielst den Ball und rettest in letzter Sekunde.', 'Mit vollem Risiko in den Zweikampf – und du triffst nur den Ball!', 'Eine Grätsche wie aus dem Lehrbuch. Die Kurve feiert dich.'], failText: 'Der Stürmer springt über dein Bein und trifft.' },
        { label: 'Stellung halten und abdrängen', p: 0.4 + q * 0.25, kind: 'stop', okText: 'Du drängst den Stürmer nach außen ab, sein Schuss geht ins Aus.', failText: 'Der Stürmer lässt dich mit einer Körpertäuschung stehen und trifft.' },
        { label: 'Taktisches Foul', p: 0.9, kind: 'foul' },
      ],
    }),
    q => ({
      situation: 'Ecke für euch in der Nachspielzeit! Du gehst mit nach vorne.',
      options: [
        { label: 'Kopfball aufs Tor', p: 0.18 + q * 0.25, kind: 'goal', bonus: true, okText: 'Du steigst bei der Ecke am höchsten und köpfst den Ball ins Tor!', failText: 'Dein Kopfball geht knapp über die Latte.' },
        { label: 'Ball für den Mitspieler zurücklegen', p: 0.25 + q * 0.2, kind: 'assist', okText: 'Du legst per Kopf zurück, dein Mitspieler drückt den Ball über die Linie!', failText: 'Die Ablage landet beim Gegner.' },
        { label: 'Hinten bleiben und absichern', p: 0.85, kind: 'safe', okText: 'Du sicherst hinten ab und unterbindest einen Konter im Keim.', failText: 'Der Gegner kontert über deine Seite – Gegentor!' },
      ],
    }),
    q => ({
      situation: 'Gefährliche Flanke von links, der Stürmer steigt hinter dir hoch.',
      options: [
        { label: 'Kopfball-Duell annehmen', p: 0.35 + q * 0.35, kind: 'stop', okText: 'Du gewinnst das Luftduell und köpfst den Ball weit weg!', failText: 'Der Stürmer setzt sich im Kopfballduell durch und trifft.' },
        { label: 'Den Ball ins Aus klären', p: 0.5 + q * 0.25, kind: 'stop', okText: 'Ecke statt Gefahr – das reicht. Ihr übersteht die Situation.', failText: 'Deine Abwehr landet direkt beim Gegner, der Nachschuss sitzt.' },
        { label: 'Auf Abseits spekulieren', p: 0.3 + q * 0.2, kind: 'stop', okText: 'Die Fahne geht hoch – Abseits! Genau richtig gelesen.', failText: 'Keine Fahne! Der Stürmer stand nicht im Abseits und trifft.' },
      ],
    }),
  ],
  gk: [
    () => ({
      situation: 'Elfmeter gegen euch! Der Schütze legt sich den Ball zurecht. Wohin springst du?',
      options: [
        { label: 'Links', kind: 'save', dir: 0 },
        { label: 'Mitte', kind: 'save', dir: 1 },
        { label: 'Rechts', kind: 'save', dir: 2 },
      ],
    }),
    q => ({
      situation: 'Ein Stürmer läuft allein auf dich zu!',
      options: [
        { label: 'Rauslaufen und Winkel verkürzen', p: 0.35 + q * 0.35, kind: 'stop', risky: true, okText: 'Du machst dich riesig und hältst den Ball fest!', failText: 'Der Stürmer lupft den Ball über dich ins Tor.' },
        { label: 'Auf der Linie bleiben', p: 0.28 + q * 0.3, kind: 'stop', okText: 'Reflex! Du lenkst den Schuss mit den Fingerspitzen um den Pfosten.', failText: 'Der Schuss ist zu platziert – keine Chance.' },
        { label: 'Früh abtauchen', p: 0.25 + q * 0.35, kind: 'stop', okText: 'Du spekulierst richtig und begräbst den Ball unter dir.', failText: 'Du gehst zu früh runter, der Stürmer schiebt locker ein.' },
      ],
    }),
    q => ({
      situation: 'Hohe Flanke in den Fünfmeterraum, drei Spieler rennen auf den Ball zu.',
      options: [
        { label: 'Rauskommen und fangen', p: 0.35 + q * 0.45, kind: 'stop', okText: 'Sicher gefangen – das ganze Stadion atmet auf.', failText: 'Dir rutscht der Ball durch die Hände – Gegentor!' },
        { label: 'Den Ball wegfausten', p: 0.5 + q * 0.3, kind: 'stop', okText: 'Du faustest den Ball 30 Meter weit aus der Gefahrenzone.', failText: 'Du faustest ins Leere, der Kopfball sitzt.' },
        { label: 'Auf der Linie bleiben', p: 0.3 + q * 0.3, kind: 'stop', okText: 'Der Kopfball kommt – und du reißt die Arme hoch. Gehalten!', failText: 'Der Kopfball ist unhaltbar im Winkel.' },
      ],
    }),
  ],
};

function setupMatch() {
  const p = S.player, se = S.season;
  const own = S.clubId;
  const L = clubLeague(own);
  let comp = L.name, opp;
  const matchNo = STEPS.slice(0, se.step).filter(st => st.type === 'match').length; // 0, 1, 2
  if (S.youth) {
    comp = 'U19-Liga';
    opp = pick(clubsIn(L.id).filter(n => n !== own));
  } else if (matchNo === 1 && S.europe && chance(0.65)) {
    comp = euroName();
    const pool = euroPool(own, S.europe).sort((x, y) => y.str - x.str);
    opp = pick(pool.slice(0, Math.max(3, Math.ceil(pool.length / 3)))).name;
  } else if (matchNo === 1) {
    comp = L.cup;
    opp = pick(Object.keys(S.clubs).filter(n => n !== own && clubLeague(n).country === L.country));
  } else {
    const others = clubsIn(L.id).filter(n => n !== own).sort((a, b) => clubStr(b) - clubStr(a));
    opp = pick(others.slice(0, 6));
  }
  let drama = null;
  if (matchNo === 2) {
    drama = finalDayDrama();
    if (drama) {
      comp = L.name;
      const others = clubsIn(L.id).filter(n => n !== own);
      opp = pick(others);
      S.season.drama = { type: drama.type };
    }
  }
  let rivalMatch = false;
  if (!drama && !S.youth && rivalActive() && S.rival.club !== own && clubLeague(S.rival.club).id === L.id && comp === L.name && chance(0.4)) {
    opp = S.rival.club;
    rivalMatch = true;
  }
  const home = chance(0.5);
  const minute = randInt(62, 89);
  const a = randInt(0, 2);
  const b = clamp(a + randInt(-1, 1), 0, 3);
  const wonder = !S.youth && POSITIONS[p.pos].group !== 'gk' && chance(0.03);
  const scene = (wonder ? WONDER_SCENE : pick(sceneList(POSITIONS[p.pos].group)))(quality());
  if (wonder) { S.rareSeen = (S.rareSeen || 0) + 1; }
  S.current = {
    type: 'match', ctx: {}, result: null, comp, opp, home, minute, a, b, rivalMatch,
    drama: !!drama,
    situation: sceneIntro(a, b) + (drama ? drama.text : '') + (comp === 'Champions League' ? '🎶 Die Champions-League-Hymne ist verklungen, das Flutlicht strahlt. ' : '')
      + (rivalMatch ? `Duell mit deinem Rivalen ${S.rival.name}! ` : '') + legacyOpponent(opp) + schoolMention(opp) + chantIntro() + scene.situation,
    options: scene.options.map(o => ({ ...o, p: o.p !== undefined ? clamp(o.p, 0.05, 0.92) : undefined })),
  };
  captainScene(S.current);
  lateScene(S.current);
  maybeDerby(S.current, L);
  flavorMatch(S.current, L);
  applyPerks(S.current);
  maybeHalftime(S.current);
}

function quality() {
  const p = S.player;
  return clamp((p.rating - 50) / 40 + p.form / 40, 0, 1.2);
}

function resolveMatch(i) {
  if (chainStart(i)) return;
  const c = S.current, o = c.options[i], p = S.player;
  let us = c.a, them = c.b, text, eff;
  if (o.kind === 'shoot') {
    const keeper = randInt(0, 2);
    const scored = keeper !== o.dir ? chance(0.9 + quality() * 0.08) : chance(0.12 + quality() * 0.12 + (o.perk ? 0.15 : 0));
    if (scored) { us++; text = `${goalCry()} ${keeper === 1 ? 'Der Torwart bleibt in der Mitte stehen' : `Der Torwart springt nach ${keeper === 0 ? 'links' : 'rechts'}`} – du verwandelst eiskalt ${['links unten', 'in die Mitte', 'rechts oben'][o.dir]}.${celebrationText()} Endstand ${us}:${them}.`; eff = { form: 3, trust: 3, popularity: 4, goals: 1 }; }
    else { text = `${keeper === o.dir ? 'Der Torwart ahnt die Ecke und hält!' : 'Du schießt am Tor vorbei!'} Endstand ${us}:${them}.`; eff = { form: -2, trust: -2, popularity: -2 }; }
  } else if (o.kind === 'save') {
    const shot = randInt(0, 2);
    const saved = shot === o.dir ? chance(0.55 + quality() * 0.3 + (o.perk ? 0.1 : 0)) : chance(0.04 + quality() * 0.06 + (o.perk ? 0.05 : 0));
    if (saved) {
      text = shot === o.dir
        ? `Gehalten! Du ahnst die Ecke und parierst. Ihr bringt das ${us}:${them} über die Zeit.`
        : `Du springst in die falsche Ecke – aber der Schütze trifft nur den Pfosten! Glück gehabt, es bleibt beim ${us}:${them}.`;
      eff = { form: 3, trust: 3, popularity: 5 };
    } else {
      them++;
      text = shot === o.dir
        ? `Du bist in der richtigen Ecke, aber der Schuss ist zu scharf. Endstand ${us}:${them}.`
        : `Du springst in die falsche Ecke, der Ball schlägt ${['links', 'in der Mitte', 'rechts'][shot]} ein. Endstand ${us}:${them}.`;
      eff = { form: -1 };
    }
  } else if (o.kind === 'captain') {
    ({ us, them, text, eff } = resolveCaptain(o, us, them));
  } else if (o.kind === 'var') {
    ({ us, them, text, eff } = resolveVar(c, o, us, them));
  } else {
    const ok = c.forceFail ? false : chance(o.p);
    if (o.kind === 'goal') {
      if (ok) { us++; text = `${goalCry()} ${pickText(o.okText) || 'Du triffst!'}${o.bonus ? crowdLine() : ''}${celebrationText()} Endstand ${us}:${them}.`; eff = { form: 3, trust: 3, popularity: o.bonus ? 7 : 4, goals: 1 }; if (typeof goalOfMonth === 'function') text += goalOfMonth(o); }
      else { text = `${pickText(o.failText) || 'Knapp vorbei!'} Endstand ${us}:${them}.`; eff = { form: -1, trust: o.bonus ? -3 : -1 }; }
    } else if (o.kind === 'assist') {
      if (ok) { us++; text = `${pickText(o.okText) || 'Perfekter Pass – dein Mitspieler schiebt ein!'} Endstand ${us}:${them}.`; eff = { form: 2, trust: 4, popularity: 3, assists: 1 }; }
      else { text = `${pickText(o.failText) || 'Der Pass wird abgefangen.'} Endstand ${us}:${them}.`; eff = { form: -1 }; }
    } else if (o.kind === 'safe') {
      if (ok) { text = `${pickText(o.okText) || 'Clever gespielt. Ihr kontrolliert das Spiel.'} Endstand ${us}:${them}.`; eff = { trust: 2 }; }
      else { them++; text = `${pickText(o.failText) || 'Ballverlust – Gegentor!'} Endstand ${us}:${them}.`; eff = { form: -2, trust: -3 }; }
    } else if (o.kind === 'stop') {
      if (ok) { text = `${pickText(o.okText) || 'Ball erobert! Die Fans feiern deine Rettungstat.'} Endstand ${us}:${them}.`; eff = { form: 2, trust: 4, popularity: o.risky ? 5 : 3 }; }
      else if (o.risky && chance(0.35)) { them++; text = `Zu spät! Rote Karte und Elfmeter – ${us}:${them}. Du bist für 3 Spiele gesperrt.`; eff = { form: -3, trust: -5, injuredGames: 3 }; }
      else { them++; text = `${pickText(o.failText) || 'Nicht zu verhindern – der Ball ist drin.'} Endstand ${us}:${them}.`; eff = { form: -2, trust: -2 }; }
    } else {
      if (ok) { text = `${pickText(o.okText) || 'Gelbe Karte – aber der Konter ist gestoppt.'} Endstand ${us}:${them}.`; eff = { trust: 1 }; }
      else { text = `${pickText(o.failText) || 'Der Schiri zeigt Rot! Du fliegst vom Platz.'} Endstand ${us}:${them}.`; eff = { trust: -4, injuredGames: 2 }; }
    }
  }
  const resultWord = us > them ? 'Sieg' : us < them ? 'Niederlage' : 'Unentschieden';
  S.season.scenes.push(`${c.comp}: ${resultWord} gegen ${c.opp} (${us}:${them})`);
  c.final = c.home ? `${us}:${them}` : `${them}:${us}`;
  c.chosen = i;
  queueFx(us > c.a ? 'goal' : 'whistle');
  if (c.drama && S.season.drama) {
    const d = S.season.drama;
    d.won = us > them;
    const msg = {
      relegation: ['Klassenerhalt! Die Fans stürmen den Platz!', 'Abgestiegen. Spieler liegen weinend auf dem Rasen.'],
      promotion: ['AUFSTIEG! Die Stadt steht kopf!', 'Der Aufstieg ist verpasst. So nah dran …'],
      title: ['MEISTER! Die Schale gehört euch!', 'Die Meisterschaft ist weg – ein anderer jubelt.'],
    }[d.type];
    text += ` ${d.won ? msg[0] : msg[1]}`;
    if (d.won) { queueFx('fanfare', 'confetti'); S.player.popularity = clamp(S.player.popularity + 5, 0, 100); }
  }
  if (c.comp === 'Champions League' && us > them) S.player.popularity = clamp(S.player.popularity + 2, 0, 100);
  if (c.rivalMatch) {
    if (us > them) { S.rival.wins++; text += ` Du gewinnst das Duell gegen ${S.rival.name}!`; }
    else if (us < them) { S.rival.losses++; text += ` ${S.rival.name} grinst nach dem Spiel in die Kameras.`; }
  }
  text += afterMatch(c, us, them, o) + shirtSwap(c, us, them);
  const success = ['goal', 'assist', 'shoot'].includes(o.kind) ? us > c.a : ['stop', 'save', 'safe'].includes(o.kind) ? them === c.b : false;
  text += derbyResult(c, us, them) + countPerk(o, success);
  noteGoal(c, o, success, text);
  c.result = `<p>${text}</p>` + mod(eff);
}

// ---------- Saisonende ----------
function simLeague(id, bonusClub, bonus, starBonus = 0) {
  const clubs = clubsIn(id);
  const strs = clubs.map(clubStr);
  const min = Math.min(...strs), max = Math.max(...strs);
  const games = (clubs.length - 1) * 2;
  // In Ligen mit kleinem Stärke-Unterschied (z. B. 2. Bundesliga) zählt ein Superstar entsprechend mehr
  const spreadF = clamp(20 / Math.max(1, max - min), 1, 2);
  const rows = clubs.map((n, i) => {
    let ppg = 0.5 + ((strs[i] - min) / Math.max(1, max - min)) * 1.75 + gauss() * 0.22;
    if (n === bonusClub) ppg += bonus + starBonus * (starBonus > 0 ? spreadF : 1);
    // 1990-Modus: bis Mitte der 90er gab es 2 Punkte für einen Sieg (etwa ein Viertel der Spiele endet remis)
    const p3 = clamp(ppg, 0.3, 2.75) * games;
    return { name: n, pts: Math.round(twoPoints(leagueById(id)) ? p3 * 2 / 3 + games * 0.27 / 3 : p3), r: Math.random() };
  });
  rows.sort((a, b) => b.pts - a.pts || a.r - b.r);
  return { rows, games };
}

function knockout(ownStr, rounds, pool, k = 5, firstEasy = false) {
  // Höhere Schwierigkeit: Gegner in K.-o.-Spielen sind gefühlt stärker
  ownStr -= diff().ko || 0;
  const sorted = pool.slice().sort((a, b) => b.str - a.str);
  for (let i = 0; i < rounds.length; i++) {
    const topN = Math.max(2, Math.ceil(sorted.length * (1 - i / rounds.length)));
    const opp = pick(sorted.slice(0, topN));
    let pw = sigmoid((ownStr - opp.str) / k);
    if (i === 0 && firstEasy) pw = Math.max(pw, 0.7);
    if (!chance(pw)) return { won: false, reached: rounds[i], lostTo: opp.name, played: i + 1 };
    if (i === rounds.length - 1) return { won: true, reached: rounds[i], beat: opp.name, played: i + 1 };
  }
}

function endSeason() {
  const p = S.player, se = S.season;
  const own = S.clubId, L = clubLeague(own), str = clubStr(own);
  const youth = S.youth;
  const res = { year: S.year, age: p.age, club: own, league: youth ? 'U19-Liga' : L.name, role: se.role, lines: [], titles: [], awards: [], loan: !!S.loan };

  // Spielerbonus für die Mannschaft
  const share = ROLE_SHARE[se.role];
  const roleF = se.role === 'Stammspieler' ? 1 : se.role === 'Rotation' ? 0.5 : 0.1;
  const bonus = youth ? 0 : p.form * 0.012 * roleF;
  const gap = starGap(p.rating, str);
  const starBonus = youth ? 0 : gap * 0.025 * roleF * (gap > 0 ? diff().star || 1 : 1);

  // Alle Ligen simulieren
  const tables = {};
  const teamBonus = bonus + (youth ? 0 : FLOWS[se.flow || 'normal'].bonus + (se.flowBonus || 0) + (diff().team || 0));
  for (const lg of LEAGUES) tables[lg.id] = simLeague(lg.id, own, teamBonus, starBonus);
  const myTable = tables[L.id];
  applyDrama(myTable.rows);
  const pos = myTable.rows.findIndex(r => r.name === own) + 1;

  // Einsätze
  const focus = focusOf();
  if (focus === 'recovery') se.injuredGames = Math.round(se.injuredGames * 0.6);
  const avail = Math.max(0, myTable.games - se.injuredGames);
  const trustAdj = (p.trust - 50) / 400;
  let leagueGames = youth ? randInt(20, 28) - Math.min(10, se.injuredGames) : Math.round(avail * clamp(rand(share[0], share[1]) + trustAdj, 0.03, 1));
  leagueGames = Math.max(0, leagueGames);
  const cupRes = youth ? null : cupFromScene(own, () => cupRun(own));
  const cupGames = cupRes ? Math.round(cupRes.played * (se.role === 'Ergänzungsspieler' ? 0.5 : 0.9)) : 0;
  let euroRes = null, euroGames = 0;
  if (!youth && S.europe) {
    euroRes = europeRun(own, S.europe);
    const matches = euroRes.matches ?? 8 + (euroRes.played - 1) * 2 - (euroRes.reached === 'Finale' ? 1 : 0);
    euroGames = Math.round(matches * (se.role === 'Stammspieler' ? 0.85 : se.role === 'Rotation' ? 0.55 : 0.2));
  }
  const games = leagueGames + cupGames + euroGames;
  const playStr = str + (se.role === 'Stammspieler' ? koStar(p.rating, str) : 0);
  if (cupRes) queueLiveFinal(cupRes, 'cup', `${L.cup}-Sieger`, L.cup, playStr);
  if (euroRes) queueLiveFinal(euroRes, 'euro', compTitle(euroName()), euroName(), playStr);

  // Tore, Vorlagen, Note
  const P = POSITIONS[p.pos];
  const refStr = youth ? 58 : str;
  const q = clamp(0.5 + (p.rating - 72) * 0.035 + (p.rating - refStr) * 0.02 + p.form * 0.02, 0.15, 1.8) * ROLE_MIN[se.role];
  const shootF = focus === 'shooting' ? 1.2 : 1;
  const goals = Math.max(0, Math.round(games * P.goals * q * shootF * rand(0.8, 1.2)) + se.extraGoals);
  const leagueGoals = games ? Math.round(goals * leagueGames / games) : 0;
  const assists = Math.max(0, Math.round(games * P.assists * q * (focus === 'shooting' ? 1.1 : 1) * rand(0.8, 1.2)) + se.extraAssists);
  const cleanSheets = P.group === 'gk' ? Math.round(games * clamp(0.2 + (refStr - 70) * 0.015 + (p.rating - 70) * 0.006 + (focus === 'shooting' ? 0.04 : 0), 0.08, 0.6)) : 0;
  let note = 3.6 - (p.rating - refStr) * 0.04 - (p.rating - 70) * 0.03 - p.form * 0.05;
  note -= games ? ((goals + assists) / games) * 0.6 + (cleanSheets / games) * 0.8 : 0;
  // Starke Verteidiger in starken Abwehrreihen bekommen bessere Noten (wie Torhüter für Spiele zu null)
  if (P.group === 'def' && games) note -= clamp((refStr - 70) * 0.012 + (p.rating - 70) * 0.012, 0, 0.55);
  note = clamp(note + gauss() * 0.12, 1.3, 5.0);
  if (games === 0) note = null;

  Object.assign(res, { games, goals, assists, cleanSheets, note, pos, teams: myTable.rows.length });

  // Liga
  if (youth) {
    if (chance(clamp((str - 62) / 45, 0.05, 0.5))) { res.titles.push('U19-Meister'); res.lines.push('🏆 Deine U19 wird Meister!'); }
    else res.lines.push(`Deine U19 beendet die Saison auf Platz ${randInt(2, 8)}.`);
  } else {
    res.lines.push(`${L.name}: ${own} wird ${pos}. von ${myTable.rows.length}.`);
    if (pos === 1) { res.titles.push(L.champion); res.lines.push(`🏆 ${L.champion}!`); }
    if (L.id === PROMOTION.upper && pos > myTable.rows.length - PROMOTION.count) res.lines.push('⬇️ Abstieg in die 2. Bundesliga!');
    if (L.id === PROMOTION.lower && pos <= PROMOTION.count) res.lines.push('⬆️ Aufstieg in die Bundesliga!');
    if (isRetro() && L.id === 'bl2' && pos > myTable.rows.length - 2) res.lines.push(`⬇️ Abstieg in die ${leagueById('rl').name}!`);
    if (isRetro() && L.id === 'rl' && pos <= 2) res.lines.push('⬆️ Aufstieg in die 2. Bundesliga!');
    else if (pos <= L.cl && !(typeof SPACE_CONFS !== 'undefined' && SPACE_CONFS.includes(confOf(L)) && !isGlobalYear(S.year + 1))) res.lines.push(`Qualifiziert für: ${CLUB_COMPS[confOf(L)].cl}.`);
    else if (typeof SPACE_CONFS !== 'undefined' && SPACE_CONFS.includes(confOf(L)) && !isGlobalYear(S.year + 1) && S.year + 1 >= SPACE_CL_YEAR && spaceCLField(true).includes(own)) res.lines.push('Qualifiziert für: Weltraum-Champions-League.');
    else if (CLUB_COMPS[confOf(L)].el && pos <= L.cl + L.el) res.lines.push(`Qualifiziert für: ${CLUB_COMPS[confOf(L)].el}.`);
  }
  if (cupRes) {
    if (cupRes.won) { res.titles.push(`${L.cup}-Sieger`); res.lines.push(`🏆 ${L.cup}-Sieger! Finale gegen ${cupRes.beat} gewonnen.`); }
    else if (cupRes.pending) res.lines.push(`🏟️ ${L.cup}: Ihr steht im Finale gegen ${cupRes.lostTo}! Das Finale spielst du live.`);
    else res.lines.push(`${L.cup}: Aus in der Runde „${cupRes.reached}“ gegen ${cupRes.lostTo}.`);
  }
  if (euroRes) {
    const name = euroName();
    if (euroRes.note) res.lines.push(euroRes.note);
    if (euroRes.won) { res.titles.push(compTitle(name)); res.lines.push(`🏆 ${compTitle(name)}! Finale gegen ${euroRes.beat} gewonnen.`); }
    else if (euroRes.pending) res.lines.push(`🏟️ ${name}: Ihr steht im Finale gegen ${euroRes.lostTo}! Das Finale spielst du live.`);
    else res.lines.push(`${name}: Aus in der Runde „${euroRes.reached}“${euroRes.lostTo ? ` gegen ${euroRes.lostTo}` : ''}.`);
  }
  res.cupRes = cupRes; res.euroRes = euroRes;

  // Auszeichnungen
  rivalSeason(res);
  awards(res, L, leagueGoals);

  // Dopingkontrolle
  if (se.doped) {
    const caughtP = 0.3 + 0.1 * ((S.dopeCount || 1) - 1) + (p.rating >= 85 ? 0.1 : 0) + (S.diff === 'legend' || S.diff === 'world' ? 0.1 : 0);
    if (chance(caughtP)) {
      const prison = chance(0.35);
      const years = prison ? randInt(1, 3) : (S.dopeCaught ? 4 : 2);
      S.dopeCaught = (S.dopeCaught || 0) + 1;
      if (res.titles.length || res.awards.length) res.lines.push('❌ Alle Titel und Auszeichnungen dieser Saison werden dir aberkannt.');
      res.titles = []; res.awards = [];
      const fine = Math.max(0, 0.1 + S.money * 0.2);
      S.money -= fine;
      p.rating = clamp(p.rating - (se.dopeBoost || 4), 35, 99);
      p.popularity = clamp(p.popularity - 35, 0, 100);
      p.trust = 10;
      res.lines.push(prison
        ? `🚨 Positiver Dopingtest! Die Ermittler finden bei dir verbotene Mittel. Das Gericht verurteilt dich zu ${years} ${years === 1 ? 'Jahr' : 'Jahren'} Gefängnis und ${money(fine)} Strafe.`
        : `🚨 Positiver Dopingtest! Du wirst für ${years} Jahre gesperrt und musst ${money(fine)} Strafe zahlen.`);
      S.ban = { type: prison ? 'prison' : 'ban', years };
    } else {
      res.lines.push('💉 Die Dopingkontrollen schlagen nicht an. Du bist noch mal davongekommen.');
    }
  }

  // Beziehung kühlt ohne Pflege ab
  const l = life();
  if (l.partner) {
    l.partner.rel = clamp(l.partner.rel - randInt(4, 12) - (S.ban ? 25 : 0), 0, 100);
    if (l.partner.rel < 15) res.lines.push(`💔 ${l.partner.name} hat genug und trennt sich von dir. ${breakUp()}`);
  }

  S.titles.push(...res.titles.map(t => `${t} (${seasonLabel(S.year)})`));
  S.titleLog = [...(S.titleLog || []), ...res.titles.map(t => ({ title: t, club: own }))];
  S.awards.push(...res.awards.map(a => `${a} (${seasonLabel(S.year)})`));

  // Vertrauen, Beliebtheit, Form
  if (note !== null) {
    if (note <= 2.5) p.trust = clamp(p.trust + 8, 0, 100);
    else if (note >= 3.8) p.trust = clamp(p.trust - 8, 0, 100);
    p.popularity = clamp(p.popularity + (3.2 - note) * 4 + res.titles.length * 3, 0, 100);
  }
  p.trust = Math.round(p.trust + (50 - p.trust) * 0.15 + (focus === 'tactics' ? 6 : 0));
  p.popularity = Math.round(p.popularity);

  // Entwicklung
  const before = p.rating;
  const a = p.age;
  let g = a <= 19 ? 5 : a <= 22 ? 3.5 : a <= 25 ? 1.5 : a <= 28 ? 0.5 : a <= 30 ? -0.7 : a <= 32 ? -1.8 : a <= 34 ? -3 : -4.5;
  // 2100-Modus: Das Serum bremst das Altern deutlich
  // Ab etwa 40 lässt auch das Serum spürbar nach: Mit 50 ist man eher bei 75 bis 80
  if (typeof serumOn === 'function' && serumOn() && a >= 32) g = a <= 36 ? -0.6 : a <= 39 ? -1.2 : a <= 44 ? -2.2 : -2.7;
  if (g > 0) {
    g *= diff().growth;
    const play = { 'Stammspieler': 1.25, 'Rotation': 1, 'Ergänzungsspieler': 0.55, 'U19': 1 }[se.role];
    g *= play;
    if (p.rating >= p.potential) g *= 0.15;
    else if (p.rating + g > p.potential) g = p.potential - p.rating + 0.3;
  }
  g += se.devBonus + rand(-1.2, 1.2) + (note !== null && note < 2.3 ? 0.8 : 0) + (focus === 'technique' ? 0.7 : 0);
  if (se.injuredGames > 12) g -= 1;
  p.rating = clamp(p.rating + g, 35, 99);
  S.peak = Math.max(S.peak, Math.round(p.rating));
  res.ratingBefore = Math.round(before);
  res.ratingAfter = Math.round(p.rating);
  p.form = Math.round(p.form * 0.4);
  p.injuryProne = clamp(p.injuryProne + (a >= 30 ? (typeof serumOn === 'function' && serumOn() ? 0.4 : 1.5) : -0.5) - (focus === 'athletic' ? 4 : 0), 0, 40);

  res.table = myTable.rows.map(r => ({ name: r.name, pts: r.pts }));
  res.scenes = se.scenes.slice();

  S.history.push({
    year: S.year, age: p.age, club: own, role: se.role, games, goals, assists, cleanSheets,
    note, rating: res.ratingAfter, titles: res.titles.length, youth, loan: !!S.loan,
  });

  // Tabellen merken, Auf-/Abstieg, Stärke-Schwankungen
  for (const lg of LEAGUES) S.lastTables[lg.id] = tables[lg.id].rows.map(r => r.name);
  const up = S.lastTables[PROMOTION.lower].slice(0, PROMOTION.count);
  const down = S.lastTables[PROMOTION.upper].slice(-(PROMOTION.down || PROMOTION.count));
  up.forEach(n => { S.clubs[n].league = PROMOTION.upper; });
  down.forEach(n => { S.clubs[n].league = PROMOTION.lower; });
  retroTiers();
  // Erfolg macht deinen Verein stärker: Aufstieg und Spitzenplätze bringen Geld und bessere Mitspieler
  if (!youth && !S.loan) {
    const c = S.clubs[own];
    // Ein Superstar als Stammspieler lockt Sponsoren und bessere Mitspieler an, auch ohne Spitzenplatz
    const star = se.role === 'Stammspieler' && p.rating >= str + 10;
    if (up.includes(own)) c.base += 3;
    else if (pos <= 5 || star) {
      const step = pos <= 5 ? 2 : 1;
      // In der höchsten Liga bis 88, ab 84 wird es immer schwerer (halber, ab 86 nur noch ein Viertel des Zuwachses)
      const grown = L.id === PROMOTION.lower ? Math.min(68, c.base + step)
        : Math.min(88, c.base + step * (c.base < 84 ? 1 : c.base < 86 ? 0.5 : 0.25));
      c.base = Math.max(c.base, grown);
    }
  }
  for (const n of Object.keys(S.clubs)) S.clubs[n].drift = S.clubs[n].drift * 0.6 + rand(-2.5, 2.5);

  // Nationalmannschaft / Turnier im Sommer
  res.tournament = tournament(res);

  // Finanzen: Gehalt, Prämien und Sponsoren (nach 45 % Steuern), minus Unterhalt
  const c = S.contract;
  const gross = c.salary;
  const bonusPay = (res.titles.length * 0.15 + res.awards.length * 0.1 + (res.tournament && res.tournament.won ? 0.2 : 0)) * gross;
  const sponsor = youth ? 0 : sponsorIncome();
  const upkeep = SHOP.reduce((sum, it) => sum + ownedCount(it.id) * it.price * it.upkeep, 0);
  const fund = ownedCount('fund') * rand(-0.08, 0.14);
  const agentFee = S.agent ? gross * 0.1 : 0;
  const net = (gross + bonusPay + sponsor - agentFee) * 0.55;
  S.money += net - upkeep + fund;
  S.earned += net;
  c.years -= 1;
  res.finance = { gross, bonusPay, sponsor, agentFee, net, upkeep, fund, total: net - upkeep + fund };

  // Familie, Mannschaft, Firmen, Meilensteine
  familySeason(res);
  teamSeason(res);
  if (businesses().length) res.finance.business = businessSeason(res);
  evalSeasonGoals(res);
  nationalSeason(res);
  socialSeason(res);
  const living = homeSeason(res) + petsSeason(res);
  S.money -= living;
  if (living) res.finance.living = living;
  if (S.taxRisk && chance(0.4)) {
    S.taxRisk = false;
    S.court = { charge: 'Steuerhinterziehung', severity: 2 };
    res.lines.push('🚨 Die Steuerfahndung durchsucht dein Haus! Es kommt zum Prozess.');
  }
  celebrationSeason(res);
  themeSeasonEnd(res);
  worldSeasonEvents(res);
  checkMilestones(res);
  updateChant(res);
  goalOfMonth(res);
  mailSeason(res);
  S.headline = seasonHeadline(res);
  updateRecords(res);
  if (res.titles.length || (res.awards.includes("Ballon d'Or") && !res.gala)) queueFx('fanfare', 'confetti');

  p.age++;
  S.seasonEnd = res;
  S.phase = S.finals && S.finals.length ? 'final' : S.shootouts && S.shootouts.length ? 'shootout' : 'seasonEnd';
  S.current = null;
}

function cupRun(club) {
  const L = clubLeague(club);
  const pool = Object.keys(S.clubs).filter(n => n !== club && clubLeague(n).country === L.country).map(n => ({ name: n, str: clubStr(n) }));
  return knockout(clubStr(club) + (S.season.role === 'Stammspieler' ? koStar(S.player.rating, clubStr(club)) : 0),
    ['1. Runde', '2. Runde', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'], pool, 4.5, true);
}

// Mögliche Gegner im internationalen Wettbewerb des eigenen Kontinentalverbands
function euroPool(club, comp) {
  const L = clubLeague(club), conf = confOf(L), C = CLUB_COMPS[conf];
  const min = comp === 'cl' ? C.clMin : comp === 'ecl' ? C.eclMin : C.elMin, maxS = comp === 'cl' ? 99 : comp === 'ecl' ? C.eclMax : C.elMax;
  // In Europa trifft man keine Klubs aus der eigenen Liga; anderswo gibt es zu wenige spielbare Ligen dafür
  // Global Champions League (2100-Modus): Klubs aus Europa und Südamerika gemeinsam
  // Weltraum-Champions-League: Gegner von Mond und Mars
  const confs = typeof globalCL === 'function' && globalCL(conf, comp) ? GLOBAL_CONFS
    : comp === 'ecl' && typeof SPACE_CONFS !== 'undefined' && SPACE_CONFS.includes(conf) ? SPACE_CONFS : [conf];
  const pool = Object.keys(S.clubs).filter(n => n !== club && confs.includes(confOf(clubLeague(n)))
    && (conf !== 'UEFA' || S.clubs[n].league !== L.id) && clubStr(n) >= min && clubStr(n) <= maxS)
    .map(n => ({ name: n, str: clubStr(n) }));
  for (const cf of confs) for (const [n, str] of EXTRA_OPPONENTS[cf] || []) if (comp === 'cl' || str <= maxS) pool.push({ name: n, str });
  return pool;
}

function europeRun(club, comp) {
  if (comp === 'ecl' && typeof SPACE_CONFS !== 'undefined' && SPACE_CONFS.includes(confOf(clubLeague(club)))) return spaceCLRun(club);
  const pool = euroPool(club, comp);
  const avg = pool.reduce((s, x) => s + x.str, 0) / Math.max(1, pool.length);
  const bonus = S.season.role === 'Stammspieler' ? koStar(S.player.rating, clubStr(club)) : 0;
  const ownStr = clubStr(club) + bonus;
  // Ligaphase: Weiterkommen hängt von der Stärke ab
  const passLeague = sigmoid((ownStr - (avg - 3)) / 3.5);
  if (!chance(passLeague)) return { won: false, reached: comp === 'cl' && confOf(clubLeague(club)) === 'UEFA' ? 'Ligaphase' : 'Gruppenphase', played: 1 };
  const direct = chance(sigmoid((ownStr - (avg + 3)) / 3));
  const rounds = direct ? ['Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'] : ['K.-o.-Playoffs', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'];
  const r = knockout(ownStr, rounds, pool, 4.5);
  r.played += 1;
  return r;
}

function awards(res, L, leagueGoals) {
  const p = S.player;
  if (S.youth || res.games < 10) return;
  const grp = POSITIONS[p.pos].group;
  const stamm = res.role === 'Stammspieler';
  // Torschützenkönig
  if (leagueGoals >= L.scorerBase + randInt(-4, 5)) { res.awards.push(L.topScorer); res.lines.push(`👟 ${L.topScorer} mit ${leagueGoals} Ligatoren!`); }
  // Goldener Schuh
  if ((L.top5 && leagueGoals >= 31 + randInt(0, 5)) || (!L.top5 && leagueGoals >= 40)) { res.awards.push('Goldener Schuh'); res.lines.push('👟 Goldener Schuh als bester Torjäger Europas!'); }
  // Golden Boy
  if (p.age <= 20 && p.rating >= 77 && stamm && chance(0.6)) { res.awards.push('Golden Boy'); res.lines.push('⭐ Golden Boy – bester junger Spieler Europas!'); }
  // Jaschin-Trophäe
  if (grp === 'gk' && p.rating >= 86 && stamm && chance(0.5)) { res.awards.push('Jaschin-Trophäe'); res.lines.push('🧤 Jaschin-Trophäe als bester Torwart der Welt!'); }
  // Spieler der Saison
  if (res.note !== null && res.note <= 2.2 && stamm && chance(0.5)) { res.awards.push(`Spieler der Saison (${L.name})`); res.lines.push(`⭐ Spieler der Saison in der ${L.name}!`); }
  // Ballon d'Or
  // Leistung der Saison (gleiche Größenordnung wie bei den anderen Weltstars)
  let perf = grp === 'att' ? Math.min(4.5, (res.goals + res.assists * 0.5) / 10)
    : grp === 'mid' ? Math.min(4.5, (res.goals + res.assists) / 8)
      : clamp((3 - (res.note || 4)) * 2.2, 0, 4);
  let score = p.rating + p.form * 0.2 + perf + (grp === 'def' ? -1.5 : grp === 'gk' ? -3 : 0);
  const uefa = confOf(L) === 'UEFA' || (typeof globalCL === 'function' && globalCL(confOf(L), 'cl'));
  if (res.euroRes && res.euroRes.won && S.europe === 'cl') score += uefa ? 3 : 1.5;
  else if (res.euroRes && S.europe === 'cl' && uefa && ['Halbfinale', 'Finale'].includes(res.euroRes.reached)) score += 1.5;
  if (res.titles.includes(L.champion)) score += 1.5;
  if (!stamm) score -= 6;
  // Junge Überflieger begeistern die Wähler: Bonus bis 21 Jahre
  if (p.age <= 21 && stamm) score += 4;
  score -= diff().ballon || 0;
  // Wähler-Müdigkeit: Wer schon mehrere Jahre hintereinander gewonnen hat, bekommt etwas weniger Stimmen
  let streak = 0;
  for (let y = S.year - 1; S.awards.includes(`Ballon d'Or (${seasonLabel(y)})`); y--) streak++;
  score -= Math.min(3.6, streak * 1.2);
  res.bdScore = score;
  const rivalScore = rivalBallonScore();
  // Die größten Stars der Welt kämpfen mit um den Ballon d'Or
  const top = ballonContest();
  const euroOnly = ballonEuropeOnly();
  const wins = !euroOnly && (score >= 101 && chance(0.85) || score >= 99 && chance(0.45)) && score > top.score;
  if (euroOnly && score >= 99) res.lines.push("🌍 Den Ballon d'Or dürfen bis 1995 nur Europäer gewinnen – sonst hättest du gute Chancen gehabt.");
  let place = null, winner = null;
  if (wins && rivalScore > score) {
    S.rival.ballon++;
    place = 2; winner = S.rival.name;
    res.lines.push(`😤 Der Ballon d'Or geht an deinen Rivalen ${S.rival.name}. Du wirst Zweiter!`);
  } else if (wins) { place = 1; res.awards.push("Ballon d'Or"); res.lines.push("🏅 BALLON D'OR! Du bist der beste Fußballer der Welt!"); }
  else {
    if (rivalScore >= 97.5 && rivalScore > top.score && chance(0.5)) { S.rival.ballon++; winner = S.rival.name; res.lines.push(`😤 Dein Rivale ${S.rival.name} gewinnt den Ballon d'Or.`); }
    else { top.ballon++; winner = top.name; res.lines.push(`Der Ballon d'Or geht an ${top.name} (${top.nation}, ${top.club}).`); }
    if (score >= 95.5) { place = clamp(Math.round(2 + (101 - score) * 1.5 + rand(0, 2)), 2, 20); res.lines.push(`Ballon d'Or: Platz ${place}.`); }
  }
  // Nominiert: die Gala wird live gezeigt
  if (place) res.gala = makeGala(place, winner);
}

function tournament(res) {
  const summer = S.year + 1;
  if (summer % 2 !== 0) return null;
  const nat = nation();
  const wm = summer % 4 === 2;
  const name = wm ? (isFuture() ? 'Welt-Cup' : 'Weltmeisterschaft') : CONTINENTAL[nat.conf].name;
  const title = wm ? 'Weltmeister' : CONTINENTAL[nat.conf].title;
  const p = S.player;
  const out = { name, summer, lines: [] };
  if (S.natRetired) { out.lines.push(`Du bist aus der Nationalmannschaft zurückgetreten und schaust die ${name} vor dem Fernseher.`); out.nominated = false; return out; }
  if (p.age < 18 || S.youth || S.fugitive || p.rating < nat.str - 8 || (res.games < 8 && p.rating < nat.str)) {
    out.lines.push(`Du wirst für die ${name} ${summer} nicht nominiert.`);
    out.nominated = false;
    return out;
  }
  out.nominated = true;
  let starter = p.rating >= nat.str - 2;
  if (starter && rivalActive() && S.rival.nation === nat.name && S.rival.pos === p.pos && S.rival.rating > p.rating + 1) {
    starter = false;
    out.lines.push(`🆚 Dein Rivale ${S.rival.name} bekommt den Stammplatz auf deiner Position.`);
  }
  out.lines.push(`Du stehst im Kader von ${nat.name} für die ${name} ${summer}${starter ? ' – als Stammspieler!' : '.'}`);
  if (wm && !chance(clamp(sigmoid((nat.str - 72) / 3), 0.1, 0.99))) {
    out.lines.push(`${nat.name} verpasst leider die Qualifikation.`);
    return out;
  }
  const pool = NATIONS.filter(n => n.name !== nat.name && (wm || n.conf === nat.conf)).map(n => ({ name: n.name, str: n.str }));
  const rounds = eraRounds(wm ? ['Gruppenphase', 'Sechzehntelfinale', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'] : ['Gruppenphase', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'], wm, summer);
  // Ein Superstar zieht ein kleineres Land stärker mit als eine Topnation (Uruguay mit einem 99er: etwa 86)
  const starPull = 0.15 + 0.15 * clamp((86 - nat.str) / 6, 0, 1);
  const host = isHost(wm, summer, nat.name);
  if (host) out.lines.push(`🏠 Heimturnier! ${nat.name} ist Gastgeber – das ganze Land steht hinter euch.`);
  // 1990-Modus: Besonderheiten der WM 1994 in den USA
  const extra = typeof wm94 === 'function' ? wm94(out, wm, summer) : 0;
  const ownStr = nat.str + (starter ? (p.rating - nat.str) * starPull : 0) + (host ? 3 : 0) + extra;
  // Turnierbaum: Gruppenphase und frühe K.-o.-Runden werden simuliert, Halbfinale und Finale live gespielt
  const br = simTournament(ownStr, nat.name, pool, rounds);
  out.bracket = br;
  const played = 3 + br.ko.filter(m => !m.live).length;
  const games = starter ? played : randInt(1, played);
  if (!S.firstCapAge && games) S.firstCapAge = p.age;
  const rate = POSITIONS[p.pos].goals * clamp((p.rating - 60) / 25, 0.2, 1.4);
  const goals = Math.round(games * rate * rand(0.6, 1.3));
  p.caps += games; p.intGoals += goals;
  out.lines.push(`Du machst ${games} Spiele${goals ? ` und schießt ${goals} Tor${goals > 1 ? 'e' : ''}` : ''}.`);
  out.lines.push(`Gruppenphase: Platz ${br.group.pos} mit ${br.group.rows.find(r => r.me).pts} Punkten.`);
  const semi = br.ko.find(m => m.live);
  if (semi) {
    queueNationSemi(semi, title, summer, name, ownStr);
    out.lines.push(`🏟️ ${nat.name} steht im Halbfinale gegen ${semi.opp}! Halbfinale und Finale spielst du live.`);
  } else {
    const last = br.ko[br.ko.length - 1];
    out.lines.push(last ? `Aus in der Runde „${last.round}“ gegen ${last.opp} (${last.us}:${last.them}${last.pens ? ', im Elfmeterschießen' : ''}).` : `Aus in der Gruppenphase.`);
  }
  return out;
}

// ---------- Transfers ----------
function openTransfer() {
  const p = S.player, res = S.seasonEnd;
  const msgs = [];
  if (S.ban) { S.phase = 'banned'; return; }
  const maxAge = typeof maxPlayAge === 'function' ? maxPlayAge() : 41;
  if (p.age >= maxAge) { retire(`Mit ${maxAge} Jahren ist Schluss – ${maxAge > 41 ? 'selbst das Serum hilft jetzt nicht mehr' : 'dein Körper macht nicht mehr mit'}.`); return; }
  if (S.lastDance) { S.lastDance = false; retire('Nach deinem Comeback ist endgültig Schluss – diesmal für immer.'); return; }
  if (S.loan) {
    msgs.push(`Deine Leihe ist beendet. Du kehrst zu ${S.loan.parent} zurück.`);
    S.clubId = S.loan.parent;
    S.loan = null;
  }
  if (S.youth) {
    S.youth = false;
    S.contract = { salary: salaryFor(p.rating, S.clubId, 'Ergänzungsspieler'), years: 3 };
    msgs.push(`Du wirst in den Profikader von ${S.clubId} befördert und bekommst deinen ersten Profivertrag: ${money(S.contract.salary)} pro Jahr, 3 Jahre.`);
  }
  const str = clubStr(S.clubId);
  const released = S.forceRelease || (!res.loan && p.rating < str - 14 && p.age >= 19);
  if (S.forceRelease) msgs.push('Nach deiner Sperre will dich dein alter Verein nicht mehr. Du musst dir einen neuen Klub suchen.');
  S.forceRelease = false;
  if (released && !msgs.length) msgs.push(`${S.clubId} verlängert deinen Vertrag nicht. Du musst dir einen neuen Verein suchen.`);

  const perf = res.note === null ? 0 : (3.2 - res.note);
  const hi = p.rating + 3 + (perf > 0.6 ? 3 : 0) + (p.popularity > 70 ? 2 : 0) - (diff().transfer || 0);
  const lo = p.rating - (released ? 22 : 12);
  const cands = Object.keys(S.clubs).filter(n => n !== S.clubId && clubStr(n) >= lo && clubStr(n) <= hi
    && (!S.fugitive || clubLeague(n).country !== nation().country)
    // 1990-Modus: Vor dem Bosman-Urteil durften Vereine nur wenige Ausländer einsetzen
    && (!foreignLimit() || clubLeague(n).country === nation().country || chance(0.4)))
    .sort((a, b) => clubStr(b) - clubStr(a));
  let k = randInt(1, 3) + (perf > 0.5 ? 1 : 0) + (S.season.transferBoost || 0) + (S.agent ? 1 : 0) + (S.agentPush || 0) - (p.age >= 33 ? 1 : 0);
  if (released) k = Math.max(k, 2);
  const chosen = [];
  const top = cands.slice(0, Math.max(6, Math.ceil(cands.length / 3)));
  for (const n of shuffle(top)) { if (chosen.length >= k) break; chosen.push(n); }
  // Vor dem Bosman-Urteil kostete ein Spieler auch bei auslaufendem Vertrag Ablöse
  const expired = S.contract.years <= 0 && !preBosman();
  const newOffer = n => {
    const sal = salaryFor(p.rating, n, roleFor(p.rating, clubStr(n), 45)) * rand(1, 1.3) * (S.agent ? 1.15 : 1);
    return {
      club: n, loan: false, salary: sal, years: p.age >= 31 ? randInt(1, 2) : randInt(2, 5),
      // Ablösefrei bei auslaufendem Vertrag – dafür gibt es ein höheres Handgeld
      fee: expired || released ? 0 : marketValue() * rand(0.9, 1.5),
      signing: sal * (expired || released ? 0.8 : 0.25),
    };
  };
  const offers = chosen.map(newOffer);

  // Lukratives Angebot aus Saudi-Arabien für etablierte Spieler
  if (S.clubs[S.clubId].league !== 'sa' && p.age >= 27 && p.rating >= 76 && chance(0.35)) {
    const sa = shuffle(clubsIn('sa').sort((a, b) => clubStr(b) - clubStr(a)).slice(0, 5)).find(n => !chosen.includes(n));
    if (sa) { const o = newOffer(sa); o.salary *= 1.4; o.signing *= 2; offers.push(o); }
  }

  // 2100-Modus: Mondvereine melden sich extra (sonst gehen sie zwischen den großen Klubs unter)
  if (typeof moonOffer === 'function') moonOffer(offers, chosen, newOffer);

  // Leihangebote für junge Ergänzungsspieler
  const wasBench = res.role === 'Ergänzungsspieler' || (res.role === 'Rotation' && res.games < 18) || res.role === 'U19';
  if (!released && p.age <= 22 && wasBench) {
    const loanCands = shuffle(Object.keys(S.clubs).filter(n => n !== S.clubId && clubStr(n) >= p.rating - 7 && clubStr(n) <= p.rating + 1));
    loanCands.slice(0, randInt(1, 2)).forEach(n => offers.push({ club: n, loan: true, fee: 0, salary: 0, years: 1, signing: 0 }));
  }
  // Junge Spieler finden immer einen kleineren Verein
  if (released && !offers.length && p.age < 30) {
    const weakest = Object.keys(S.clubs).filter(n => n !== S.clubId).sort((a, b) => clubStr(a) - clubStr(b)).slice(0, 12);
    shuffle(weakest).slice(0, 2).forEach(n => offers.push(newOffer(n)));
  }
  S.agentPush = 0;
  dreamOffer(offers, newOffer, p);
  if (hasFlag('superOffer')) superOffer(offers, newOffer);
  offers.sort((a, b) => clubStr(b.club) - clubStr(a.club));
  if (released && !offers.length) {
    retire('Kein Verein will dich mehr verpflichten. Du beendest deine Karriere.');
    return;
  }
  // Verrückte Regel: kein freiwilliger Wechsel mehr
  const blocked = !released && ruleBlocksMove();
  if (blocked) { offers.length = 0; msgs.push(`${activeRule().icon} ${activeRule().name}: Du darfst den Verein nicht wechseln.`); }
  const stayRole = roleFor(p.rating, str, p.trust);
  const extension = !released && expired
    ? { salary: salaryFor(p.rating, S.clubId, stayRole) * rand(0.95, 1.15), years: p.age >= 31 ? randInt(1, 2) : randInt(2, 4) }
    : null;
  // Ein weiterer Interessent, den nur ein Topberater an Land zieht
  const spareClub = top.find(n => !chosen.includes(n) && !offers.some(o => o.club === n));
  const spare = spareClub && !blocked ? newOffer(spareClub) : null;
  S.offers = { list: offers, released, msgs, extension, raiseTried: false, spare };
  if (!blocked && typeof answeringMachine === 'function') answeringMachine(S.offers);
  if (!blocked) maybeDeadline(S.offers, newOffer);
  S.lifeMsg = null; S.peopleMsg = null; S.bizMsg = null;
  S.phase = 'transfer';
}

function acceptOffer(o) {
  if (o && medicalCheck(o)) return;
  recordDecision(o);
  if (o && !o.loan && o.club !== S.clubId) chantTransfer(S.clubId, o.club);
  if (o && !o.loan && o.club !== S.clubId) derbyTraitor(S.clubId, o.club);
  if (o && !o.loan && o.club !== S.clubId && S.offers && !S.offers.released) S.ruleMoves = (S.ruleMoves || 0) + 1;
  if (o) {
    if (o.loan) S.loan = { parent: S.clubId };
    else {
      S.contract = { salary: o.salary, years: o.years };
      S.money += o.signing * 0.55;
      S.earned += o.signing * 0.55;
    }
    if (o.fee >= 30) setHeadline(`MEGA-TRANSFER! ${lastName()} WECHSELT FÜR ${money(o.fee).toUpperCase()} ZU ${o.club.toUpperCase()}`);
    else if (o.club === S.dreamClub) setHeadline(`TRAUM ERFÜLLT! ${lastName()} UNTERSCHREIBT BEI ${o.club.toUpperCase()}`);
    else if (!o.loan) setHeadline(`${lastName()} WECHSELT ZU ${o.club.toUpperCase()}`);
    S.clubId = o.club;
    S.player.trust = 45;
    if (!o.loan && (S.player.trust < 35 || (S.offers && S.offers.released))) setFlag('exClub', { club: S.clubId });
    if (o.club === S.dreamClub) { S.player.popularity = clamp(S.player.popularity + 5, 0, 100); S.player.form = clamp(S.player.form + 3, -10, 10); toast(`⭐ Traum erfüllt: Du spielst für ${o.club}!`); queueFx('fanfare', 'confetti'); }
  } else if (S.offers.extension) {
    S.contract = { ...S.offers.extension };
  }
  S.offers = null;
  S.year++;
  startSeason();
}

function hireAgent() {
  const o = S.offers;
  S.agent = true;
  o.list.forEach(of => { if (!of.loan) { of.salary *= 1.15; of.signing *= 1.15; } });
  if (o.extension) o.extension.salary *= 1.15;
  if (o.spare) { o.spare.salary *= 1.15; o.spare.signing *= 1.15; o.list.push(o.spare); o.spare = null; }
  o.list.sort((a, b) => clubStr(b.club) - clubStr(a.club));
  o.msgs.push('Dein neuer Topberater verhandelt ab sofort für dich: bessere Gehälter und mehr Angebote, dafür 10 % Provision.');
}

function demandRaise() {
  const p = S.player, o = S.offers;
  o.raiseTried = true;
  const target = salaryFor(p.rating, S.clubId, roleFor(p.rating, clubStr(S.clubId), p.trust));
  if (chance(clamp((p.trust - 30) / 60 + (p.popularity - 50) / 200, 0.1, 0.9))) {
    S.contract = { salary: target, years: Math.max(S.contract.years, 3) };
    o.msgs.push(`Der Verein gibt nach: Dein neues Gehalt beträgt ${money(target)} pro Jahr, Vertrag bis ${S.year + 1 + S.contract.years}.`);
  } else {
    p.trust = clamp(p.trust - 10, 0, 100);
    o.msgs.push('Der Verein lehnt ab und findet deine Forderung unverschämt. Das Vertrauen sinkt.');
  }
}

function buy(item) {
  S.money -= item.price;
  S.owned[item.id] = ownedCount(item.id) + 1;
  S.player.popularity = clamp(S.player.popularity + item.pop, 0, 100);
}
function sellFund() {
  S.owned.fund = ownedCount('fund') - 1;
  S.money += 1;
}

const BAN_CHOICES = {
  prison: [
    { label: 'Jeden Tag im Gefängnishof trainieren', loss: 2.5, text: 'Liegestütze, Sprints, Kraftübungen. Du hältst dich so gut es geht fit.' },
    { label: 'Ein Buch über dein Leben schreiben', loss: 4, text: 'Dein Buch wird ein Bestseller.', book: true },
    { label: 'Die Zeit einfach absitzen', loss: 4.5, text: 'Die Tage ziehen sich endlos. Dein Körper baut ab.' },
  ],
  ban: [
    { label: 'Alleine mit einem Personal Trainer weiterarbeiten', loss: 2, text: 'Du trainierst jeden Tag, als würdest du morgen wieder spielen.', cost: 0.1 },
    { label: 'Ein Buch über dein Leben schreiben', loss: 3.5, text: 'Dein Buch wird ein Bestseller.', book: true },
    { label: 'Urlaub machen und abschalten', loss: 4, text: 'Strand, Sonne, keine Fußballschuhe.' },
  ],
};

const CELLMATES = [
  { who: 'ein ehemaliger Profiboxer', choice: { label: 'Mit dem Ex-Boxer trainieren', loss: 1.5, text: 'Der Ex-Boxer macht dich härter als jeder Fitnesstrainer.' } },
  { who: 'ein verurteilter Bankmanager', choice: { label: 'Finanztipps vom Bankmanager holen', loss: 4, text: 'Seine Tipps sind überraschend gut.', money: 0.3 } },
  { who: 'ein bekannter Rapper', choice: { label: 'Mit dem Rapper einen Song aufnehmen', loss: 4, text: 'Euer Knast-Song geht auf Platz 1 der Charts!', pop: 15 } },
  { who: 'ein alter Fußballtrainer', choice: { label: 'Taktik lernen beim alten Trainer', loss: 3, text: 'Du verstehst das Spiel jetzt viel besser.', trust: 15 } },
];

function banAppeal() {
  const b = S.ban;
  const cost = 0.1 + Math.max(0, S.money) * 0.05;
  S.money -= cost;
  b.appealed = true;
  if (chance(0.35)) {
    b.years--;
    b.msg = b.years <= 0
      ? `Die Berufung hat Erfolg! Das Urteil wird aufgehoben. Die Anwälte kosten ${money(cost)}.`
      : `Die Berufung hat teilweise Erfolg: ein Jahr weniger. Die Anwälte kosten ${money(cost)}.`;
  } else b.msg = `Die Berufung wird abgelehnt. Die Anwälte kosten trotzdem ${money(cost)}.`;
}

function banEscape() {
  const b = S.ban;
  b.escaped = true;
  if (chance(0.12)) {
    S.fugitive = true;
    S.player.popularity = clamp(S.player.popularity - 15, 0, 100);
    b.years = 0;
    b.msg = `Du kletterst nachts über die Mauer und fliehst ins Ausland! In ${S.player.nation} wirst du ab jetzt gesucht – dort und in der Nationalmannschaft kannst du nie wieder spielen.`;
  } else {
    b.years += 2;
    S.player.popularity = clamp(S.player.popularity - 5, 0, 100);
    b.msg = 'Die Wärter erwischen dich am Zaun. Zwei Jahre zusätzlich!';
  }
}

function serveBan(choice) {
  const p = S.player, b = S.ban;
  const upkeep = SHOP.reduce((sum, it) => sum + ownedCount(it.id) * it.price * it.upkeep, 0);
  for (let i = 0; i < b.years; i++) {
    S.history.push({
      year: S.year + 1 + i, age: p.age, club: b.type === 'prison' ? 'Gefängnis' : 'Dopingsperre', role: '—',
      games: 0, goals: 0, assists: 0, cleanSheets: 0, note: null, rating: Math.round(p.rating), titles: 0, youth: false, loan: false, banned: true,
    });
    p.age++;
    p.rating = clamp(p.rating - choice.loss - (p.age >= 30 ? 1.5 : 0), 35, 99);
    S.money -= upkeep + (choice.cost || 0);
  }
  S.year += b.years;
  if (choice.book) { S.money += 0.2 + p.popularity / 100; p.popularity = clamp(p.popularity + 10, 0, 100); }
  if (choice.money) S.money += choice.money * b.years;
  if (choice.pop) p.popularity = clamp(p.popularity + choice.pop, 0, 100);
  S.banResult = b.years ? `${choice.text} Nach ${b.years} ${b.years === 1 ? 'Jahr' : 'Jahren'} bist du wieder frei.` : 'Du bist frei!';
  S.ban = null;
  S.loan = null;
  S.forceRelease = true;
  S.contract = { salary: S.contract.salary, years: 0 };
  p.trust = 40 + (choice.trust || 0);
  p.form = 0;
  openTransfer();
  if (S.offers) S.offers.msgs.unshift(S.banResult);
}

function retire(reason) {
  S.phase = 'retired';
  S.retireReason = reason;
  S.retireAge = S.player.age;
  S.offers = null;
  awardIconCard();
  updateRecords(null);
  saveHallOfFame();
}

// ---------- Rendering ----------
function render(keepScroll = false) {
  handlers = [];
  syncEra();
  if (S) { uiPage = null; startMsg = ''; }
  const root = app();
  let html = '';
  if (uiHelp) html = renderHelp();
  else if (!S) html = uiRetro ? renderRetroHome() : uiFuture ? renderFutureHome() : uiPage ? renderStartPage(uiPage) : renderStart();
  else if (S.phase === 'create') html = renderCreate();
  else if (S.phase === 'academy') html = renderAcademy();
  else if (['coachOffers', 'coach', 'coachEnd'].includes(S.phase)) html = renderCoach();
  else if (S.phase === 'owner') html = renderOwner();
  else {
    html = renderPlayerCard();
    if (S.phase === 'preseason' || S.phase === 'transfer') html += renderHub();
    else if (S.phase === 'season') html += tip(S.current.type) + (S.current.type === 'event' ? renderEvent() : S.current.type === 'rehab' ? renderRehab() : renderMatch());
    else if (S.phase === 'seasonEnd') html += tip('seasonEnd') + renderSeasonEnd();
    else if (S.phase === 'banned') html += renderBanned();
    else if (S.phase === 'shootout') html += renderShootout();
    else if (S.phase === 'final') html += renderFinal();
    else if (S.phase === 'retired') html = renderRetired();
  }
  root.innerHTML = html;
  const mb = document.getElementById('home-btn');
  if (mb) mb.hidden = !S;
  if (S && S.phase !== 'create' && !uiHelp) save();
  if (!keepScroll) window.scrollTo({ top: 0 });
  // Während der Gala nichts verraten: Erfolge erst nach der Enthüllung prüfen
  const galaPending = S && S.phase === 'seasonEnd' && S.seasonEnd && S.seasonEnd.gala && !S.seasonEnd.gala.done;
  if (S && S.player && S.phase !== 'create' && !galaPending) { checkAchievements(); checkDaily(); checkChallenge(); checkLongGoals(); }
  if (S && S.phase === 'seasonEnd' && S.seasonEnd && !S.seasonEnd.animated && !(S.seasonEnd.gala && !S.seasonEnd.gala.done)) {
    S.seasonEnd.animated = true;
    animateRecap();
    if (!prefs().noRecap) openRecap();
  }
  flushFx();
  maybeWalkout();
  updateHumpty();
}

// Hauptmenü: Zeitalter, Spielstände und Kacheln, die eigene Seiten öffnen
let uiPage = null;
let startMsg = '';
function startModern() {
  migrateRetroSlots();
  for (let n = 1; n <= SLOT_COUNT; n++) {
    if (!readSlot(n)) { pendingSlot = n; startMsg = ''; S = { phase: 'create' }; render(); return; }
  }
  startMsg = 'Alle Spielstände sind belegt. Tippe bei einem Spielstand auf „Neu“, um ihn zu ersetzen.';
  render(true);
}
const openDetails = html => html.replace(/<details(?![^>]*open)/g, '<details open');
function startTiles() {
  // Herausforderungen aller drei Modi zusammen
  const doneCh = doneChallenges().length + doneRetroChallenges().length + doneFutureChallenges().length;
  const allCh = CHALLENGES.length + RETRO_CHALLENGES.length + FUTURE_CHALLENGES.length;
  const hof = recoverHallOfFame().filter(e => !e.era).length;
  const rec = loadRecords(null); seedRecordsFromHof(rec, null);
  const recN = RECORDS.filter(([k]) => rec[k]).length;
  checkCollection();
  const col = loadCollection().goals.length;
  const ach = unlockedAchievements().length;
  const chip = prestigeOn() ? (prestigeChip() || '').replace(/<[^>]+>/g, '').trim() : '';
  const t = [
    ['daily', '🎯', 'Tages-Challenge', 'heute neu'],
    ['challenges', '🏅', 'Heraus&shy;forderungen', `${doneCh}/${allCh}`],
    ['random', '🎲', 'Zufalls-Karriere', 'sofort los'],
    ['hof', '🏛️', 'Ruhmeshalle', hof ? `${hof}` : 'leer'],
    ['records', '📖', 'Rekorde', recN ? `${recN}` : 'leer'],
    ['collection', '🎴', 'Sammlung', `${col}/${COLLECTION_GOALS.length}`],
    ['achievements', '🏆', 'Erfolge', `${ach}/${ACHIEVEMENTS.length}`],
  ];
  if (prestigeOn()) t.push(['prestige', '💎', 'Prestige', chip || 'keine Stufe']);
  if (rulesOn()) t.push(['rules', '🃏', 'Verrückte Regeln', `${masteredRules().length}/${CRAZY_RULES.length}`]);
  t.push(['help', '❓', 'Hilfe', 'So geht’s']);
  return t.map(([id, icon, name, sub]) => btn(`<i>${icon}</i><b>${name}</b><em>${esc(sub)}</em>`, () => {
    if (id === 'random') { if (startRandomCareer()) render(); return; }
    uiPage = id; render();
  }, 'tile')).join('');
}
function renderStart() {
  return `
  <section class="card start-new">
    <h2>Neue Karriere</h2>
    ${btn('<span class="nb-ball">⚽</span><span class="nb-txt"><span class="nb-title">HEUTE</span><span class="nb-sub">Echte Vereine aus ganz Europa – vom Talent zur Legende</span></span>', startModern, 'now-btn')}
    ${btn('<span class="fb-title">🚀 2100-MODUS</span><span class="fb-sub">Fusionen, Robo-Schiri, Hologramm-Fans – mit eigener Ruhmeshalle, Herausforderungen und Rekordbuch</span>', () => { uiFuture = true; render(); }, 'future-btn')}
    ${btn('<span class="tt-row"><span>P190</span><span>SPORT</span><span>15.06.90</span></span><span class="tt-bar">⚽ 1990-MODUS</span><span class="tt-c">Ligen, Vereine und Turniere</span><span class="tt-g">von damals ........ 190 ▶</span>', () => { uiRetro = true; render(); }, 'retro-btn')}
    ${startMsg ? `<p class="note">${esc(startMsg)}</p>` : ''}
  </section>
  ${renderSlots()}
  <section class="card"><div class="tiles">${startTiles()}</div></section>`;
}
function renderStartPage(id) {
  const back = `<section class="card"><div class="actions">${btn('← Zurück zum Hauptmenü', () => { uiPage = null; render(); })}</div></section>`;
  const empty = (h, t) => `<section class="card"><h2>${h}</h2><p class="muted">${t}</p></section>`;
  let body = '';
  if (id === 'daily') body = renderDailyCard();
  else if (id === 'challenges') body = renderChallenges() + renderChallenges('1990') + renderChallenges('2100');
  else if (id === 'hof') body = renderHallOfFame() || empty('🏛️ Ruhmeshalle', 'Noch keine beendete Karriere. Wenn du eine Karriere beendest, landet dein Spieler hier.');
  else if (id === 'records') body = renderRecords() || empty('📖 Rekordbuch', 'Noch keine Rekorde. Beende eine Karriere, um die ersten Rekorde aufzustellen.');
  else if (id === 'collection') body = renderCollection();
  else if (id === 'achievements') body = renderAchievements();
  else if (id === 'prestige') body = renderPrestige();
  else if (id === 'rules') body = renderRules();
  else if (id === 'help') body = `
  <section class="card howto">
    <h2>So funktioniert's</h2>
    <ol class="steps">
      <li><b>Spieler erstellen</b><span>Name, Land und Position wählen.</span></li>
      <li><b>Entscheiden und spielen</b><span>Jede Saison triffst du Entscheidungen und spielst Schlüsselszenen.</span></li>
      <li><b>Karriere machen</b><span>Wechsle zu großen Vereinen, gewinne Titel, verdiene Geld und lebe dein Leben.</span></li>
    </ol>
    <div class="actions">${btn('Ausführliche Hilfe', () => { uiHelp = true; render(); })}</div>
  </section>`;
  return openDetails(body) + back;
}

function renderCreate() {
  const h = S.heir, dl0 = S.daily;
  const chal = typeof S.challenge === 'string' ? findChallenge(S.challenge) : null;
  const dl = dl0 || (chal ? { nation: chal.nation, pos: chal.pos, goal: { text: chal.text }, club: chal.club || 'einem Verein deiner Wahl' } : null);
  const anc = S.ancestor;
  const natOpts = NATIONS.map(n => `<option${n.name === (h ? h.nation : dl ? dl.nation : anc ? anc.nation : 'Deutschland') ? ' selected' : ''}>${esc(n.name)}</option>`).join('');
  const posOpts = Object.entries(POSITIONS).filter(([, v]) => !v.retro || (S.era || (h && h.era)) === '1990').map(([k, v]) => `<option value="${k}"${k === ((dl && dl.pos) || 'ST') ? ' selected' : ''}>${v.name}</option>`).join('');
  return `
  <section class="card">
    <h2>${h ? 'Die nächste Generation' : dl ? '🎯 Herausforderung des Tages' : 'Dein Spieler'}</h2>
    ${dl ? `<p><b>Ziel: ${esc(dl.goal.text.replace(/\.$/, ""))}.</b> ${dl.pos ? 'Nationalität und Position sind vorgegeben' : 'Die Nationalität ist vorgegeben, die Position wählst du selbst'}, du startest in der Jugend von ${esc(dl.club)}.</p>` : ''}
    ${h ? `<p>Du spielst jetzt als Kind von ${esc(h.parentName)}. Es ist das Jahr ${h.year}, du bist 17 und hast das Talent geerbt${h.talent > 0 ? ' – die Scouts sind begeistert' : ''}. Dazu erbst du ${money(h.money)} und den berühmten Nachnamen.</p>` : ''}
    <label>Name<input id="f-name" maxlength="30" placeholder="z. B. Max Müller" value="${h ? esc(`${h.childName} ${h.surname}`) : anc ? esc(` ${anc.surname}`) : ''}"></label>${anc ? `<p class="note">🧬 Zeitreise: Du bist ein Nachfahre von <b>${esc(anc.name)}</b> (${esc(anc.title)}, Stärke ${anc.peak}). Gib vor dem Nachnamen deinen Vornamen ein.</p>` : ''}
    <label>Nationalität<select id="f-nation"${dl ? ' disabled' : ''}>${natOpts}</select></label>
    <label>Position<select id="f-pos"${dl && dl.pos ? ' disabled' : ''}>${posOpts}</select></label>
    <label>Rückennummer<input id="f-num" type="number" min="1" max="99" value="${h && h.parentNumber ? h.parentNumber : randInt(7, 30)}"></label>${h && h.parentNumber ? `<p class="muted">Vorschlag: die #${h.parentNumber} von ${esc(h.parentName)}.</p>` : ''}
    ${h || dl ? '' : `<label>Startszenario<select id="f-origin">${Object.entries(ORIGINS).map(([k, o]) => `<option value="${k}">${o.name} – ${o.desc}</option>`).join('')}</select></label>`}
    ${S.era === '2100' && !h ? '<p class="note">🚀 2100-Modus: Du startest in der Saison 2100/01 – mit Fusionen, neuen Vereinen und Zukunfts-Wettbewerben.</p>' : ''}
    ${S.era === '1990' && !h ? '<p class="note">📼 1990-Modus: Du startest in der Saison 1990/91 mit den Ligen, Vereinen und Nationalmannschaften von damals.</p>' : ''}
    ${h ? '' : `<label>Schwierigkeit<select id="f-diff">${Object.entries(DIFFICULTY).map(([k, d]) => `<option value="${k}"${k === 'normal' ? ' selected' : ''}>${d.name} – ${d.desc}</option>`).join('')}</select></label>`}
    ${rulesOn() && !dl ? '<p class="note">🃏 Verrückte Regeln sind an: Deine Karriere bekommt eine zufällige Regel.</p>' : ''}
    <p class="err" id="f-err"></p>
    <div class="actions">
      ${btn('Los geht\'s', () => {
        const name = document.getElementById('f-name').value.trim();
        const num = parseInt(document.getElementById('f-num').value, 10);
        if (!name) { document.getElementById('f-err').textContent = 'Bitte gib einen Namen ein.'; return; }
        if (!(num >= 1 && num <= 99)) { document.getElementById('f-err').textContent = 'Die Rückennummer muss zwischen 1 und 99 liegen.'; return; }
        const fd = document.getElementById('f-diff');
        const daily = dl;
        const chalId = chal ? chal.id : null;
        const fo = document.getElementById('f-origin');
        const era = h ? (h.era || 'now') : S.era || 'now';
        applyEra(era);
        newGame(name, daily ? daily.nation : document.getElementById('f-nation').value, (daily && daily.pos) || document.getElementById('f-pos').value, num, S.heir || null, fd ? fd.value : 'normal');
        if (era === '1990' && !h) { S.era = '1990'; S.year = RETRO_YEAR; }
        if (era === '2100' && !h) { S.era = '2100'; S.year = FUTURE_YEAR; }
        if (anc) applyAncestor(anc);
        if (dl0 && !chalId) applyDaily(dl0);
        if (chalId) applyChallenge(chalId);
        if (dl0 || chalId) S.rule = null;
        if (fo && fo.value !== 'academy') applyOrigin(fo.value);
        render();
      }, 'primary')}
      ${btn('Zurück', () => { S = h ? h.parentState : null; render(); })}
    </div>
  </section>`;
}

function renderAcademy() {
  const p = S.player;
  const stars = Math.round((S.scoutGuess - 65) / 7);
  const cards = S.academyOffers.map(n => `
    <div class="offer">
      ${crest(n)}
      <div class="offer-info"><strong>${esc(n)}</strong><small>${esc(clubLeague(n).name)} · Stärke ${clubStr(n)}</small></div>
      ${btn('Unterschreiben', () => { S.clubId = n; startSeason(); render(); }, 'primary small')}
    </div>`).join('');
  return `
  <section class="card">
    <h2>Willkommen, ${esc(p.name)}!</h2>
    <p>Du bist 17 Jahre alt, ${esc(POSITIONS[p.pos].name)} aus ${esc(p.nation)} mit der Nummer ${p.number}. Deine aktuelle Stärke: <b>${Math.round(p.rating)}</b>.</p>
    <p>Die Scouts schätzen dein Talent auf <span class="stars">${'★'.repeat(clamp(stars, 1, 5))}${'☆'.repeat(5 - clamp(stars, 1, 5))}</span>.</p>
    ${tip('academy')}
    ${ruleNote()}
    <p>Drei Nachwuchsleistungszentren wollen dich für ihre U19 verpflichten:</p>
    <div class="offers">${cards}</div>
  </section>`;
}

function bar(label, v, max, cls = '', hint = '') {
  const pct = clamp((v / max) * 100, 0, 100);
  return `<div class="bar ${cls}"${hint ? ` title="${esc(hint)}"` : ''}><span>${label}</span><div class="track"><div class="fill" style="width:${pct}%"></div></div></div>`;
}

function renderPlayerCard() {
  const p = S.player;
  const r = Math.round(p.rating);
  const club = S.clubId;
  const L = club ? clubLeague(club) : null;
  return `
  <section class="player${prestigeClass()}">
    <div class="rating ${r > 87 ? 'diamond' : r >= 85 ? 'gold' : r >= 75 ? 'silver' : 'bronze'}"><b>${r}</b><small>${p.pos}</small></div>
    <div class="pinfo">
      <h2>${esc(p.name)} <span class="num">#${p.number}</span>${prestigeChip()}</h2>
      <p>${p.age} Jahre · ${esc(p.nation)} · ${esc(POSITIONS[p.pos].name)}</p>
      ${club ? `<p class="clubline">${crest(club)} ${esc(club)}${S.loan ? ' <em>(Leihe)</em>' : ''} · ${S.youth ? 'U19' : esc(L.name)}</p>` : ''}
      <p class="mv">Saison ${seasonLabel(S.year)}${S.season && S.season.role && S.phase !== 'transfer' ? ` · <span class="rolechip">${esc(S.season.role)}</span>` : ''}${S.gen > 1 ? ` · Generation ${S.gen}` : ''}${S.youth ? '' : ` · ${renderPhaseTag()}`}</p>
    </div>
    <div class="wallet">
      <div><span>Vermögen</span><b class="${S.money < 0 ? 'down' : ''}">${money(S.money)}</b></div>
      <div><span>Gehalt</span><b>${money(S.contract.salary)}/Jahr</b></div>
      <div><span>Vertrag</span><b>${S.contract.years > 0 ? `bis ${S.year + S.contract.years + (S.phase === 'transfer' || S.phase === 'seasonEnd' ? 1 : 0)}` : 'läuft aus'}</b></div>
    </div>
    <div class="bars">
      ${bar('Form', p.form + 10, 20, 'form', 'Wie gut du gerade drauf bist')}
      ${bar('Vertrauen', p.trust, 100, '', 'Wie sehr der Trainer auf dich setzt')}
      ${bar('Beliebtheit', p.popularity, 100, '', 'Wie sehr dich Fans und Medien mögen')}
    </div>
  </section>`;
}

function renderPreseason() {
  const se = S.season, own = S.clubId, L = clubLeague(own);
  const table = clubsIn(L.id).sort((a, b) => clubStr(b) - clubStr(a));
  const exp = table.indexOf(own) + 1;
  const comps = S.youth ? ['U19-Liga'] : [L.name, L.cup, euroName()].filter(Boolean);
  const roleText = {
    'Stammspieler': 'Der Trainer plant fest mit dir – du bist Stammspieler!',
    'Rotation': 'Du bist Rotationsspieler und musst dich im Training beweisen.',
    'Ergänzungsspieler': 'Du bist nur Ergänzungsspieler. Nutze jede Chance!',
    'U19': 'Du spielst in der U19 und willst dich für die Profis empfehlen.',
  }[se.role];
  return `
  ${renderHeadline()}
  ${S.eclPlayoff && S.eclPlayoff.club === S.clubId && S.eclPlayoff.year === S.year ? `<section class="card"><p>${S.eclPlayoff.won
    ? `🟢 <b>Conference-League-Playoffs gewonnen!</b> ${esc(S.clubId)} setzt sich in Hin- und Rückspiel durch und spielt diese Saison in der Conference League.`
    : `❌ <b>Conference-League-Playoffs verloren.</b> ${esc(S.clubId)} scheidet in der Qualifikation aus – diese Saison kein Europapokal.`}</p></section>` : ''}
  ${renderGameRating()}
  <section class="card">
    <h2>Saisonvorschau ${seasonLabel(S.year)}</h2>
    ${renderTheme()}
    ${renderWorldNews()}
    <p>${roleText}</p>
    <ul class="facts">
      <li><span>Rolle</span><b>${se.role}</b></li>
      <li><span>Vereinsstärke</span><b>${clubStr(own)}</b></li>
      ${S.youth ? '' : `<li><span>Erwartete Platzierung</span><b>${exp}. Platz</b></li>`}
      <li><span>Wettbewerbe</span><b>${comps.map(esc).join(', ')}</b></li>
    </ul>
    ${se.goals && se.goals.length ? `<h3>Deine Saisonziele</h3>${renderGoalList(se.goals)}<p class="muted small">Für jedes erreichte Ziel gibt es Beliebtheit, Vertrauen und eine Prämie.</p>` : ''}
    <h3>Trainingsschwerpunkt</h3>
    <div class="focus">${Object.entries(FOCUS).map(([k, f]) => {
      const gk = S.player.pos === 'TW';
      return btn(`${esc(gk && f.gkName ? f.gkName : f.name)}<small>${esc(gk && f.gkDesc ? f.gkDesc : f.desc)}</small>`,
        () => { se.focus = k; render(); }, focusOf() === k ? 'chosen-focus' : '');
    }).join('')}</div>
    ${S.daily ? `<p class="note">🎯 Tagesziel: ${esc(S.daily.text)}${S.daily.done ? ' – ✅ geschafft!' : ''}</p>` : ''}
    ${ruleNote()}
    ${S.challenge && S.challenge.text ? `<p class="note">🎯 Herausforderung: ${esc(S.challenge.text)}${S.challenge.done ? ' – ✅ geschafft!' : ''}</p>` : ''}
    <div class="actions">${btn('Saison starten', () => {
      if (focusOf() === 'recovery') S.player.form = clamp(S.player.form + 2, -10, 10);
      nextStep(); render();
    }, 'primary')}
    ${btn('⏩ Automatisch spielen<small>Ganze Saison ohne Entscheidungen</small>', () => { autoSeason(); render(); })}</div>
  </section>`;
}

function stepHeader() {
  const se = S.season;
  const dots = STEPS.map((s, i) => `<span class="dot ${i < se.step ? 'done' : i === se.step ? 'now' : ''}"></span>`).join('');
  return renderFlow() + `<div class="stephead"><span>${STEPS[se.step].label}</span><span class="dots">${dots}</span></div>`;
}

function continueBtn() {
  return btn('Weiter', () => { S.season.step++; S.current = null; nextStep(); render(); }, 'primary');
}

function renderEvent() {
  const c = S.current;
  const ev = EVENTS.find(e => e.id === c.id);
  const opts = c.result ? '' : ev.options.map((o, i) => btn(esc(eraText(o.label)), () => {
    c.result = eraText(o.run());
    c.chosen = i;
    render();
  })).join('');
  return `
  <section class="card">
    ${stepHeader()}
    <h2>${esc(eraText(ev.title))}</h2>
    <p>${esc(eraText(c.text))}</p>
    ${c.result ? `<div class="result"><p class="chosen">Deine Entscheidung: ${esc(eraText(ev.options[c.chosen].label))}</p><div>${c.result}</div></div><div class="actions">${continueBtn()}</div>` : `<div class="choices">${opts}</div>`}
  </section>`;
}

function renderMatch() {
  const c = S.current;
  if (c.halftime && !c.halftime.text) return renderHalftime(c);
  const homeName = c.home ? S.clubId : c.opp, awayName = c.home ? c.opp : S.clubId;
  const score = c.final || (c.home ? `${c.a}:${c.b}` : `${c.b}:${c.a}`);
  const opts = c.result ? '' : c.options.map((o, i) => btn(`${esc(o.label)}${o.p !== undefined ? `<small>${Math.round(o.p * 100)} % Erfolg</small>` : ''}${o.remembered ? `<small>⚠️ ${esc(o.remembered)} kennt diesen Trick</small>` : ''}${o.perk ? `<small>⭐ ${esc(o.perk)}</small>` : ''}`, () => {
    resolveMatch(i);
    render();
  })).join('');
  return `
  <section class="card">
    ${stepHeader()}
    <div class="scoreboard">
      <div class="comp">${esc(c.comp)}</div>
      ${c.style ? `<div class="oppstyle">Spielstil des Gegners: <b>${esc(c.style)}</b></div>` : ''}
      <div class="teams">
        <div class="team">${crest(homeName)}<span>${esc(homeName)}</span></div>
        <div class="score">${score}<small>${c.result ? 'Abpfiff' : c.minute + '. Minute'}</small></div>
        <div class="team">${crest(awayName)}<span>${esc(awayName)}</span></div>
      </div>
    </div>
    ${c.halftime && !c.result ? `<div class="halftime-res"><p>🗣️ ${esc(c.halftime.text)}</p>${c.halftime.chips || ''}</div>` : ''}
    <p class="situation">${esc(c.situation)}</p>
    ${c.styleTip && !c.result ? `<p class="muted small">💡 ${esc(c.styleTip)}</p>` : ''}
    ${c.result ? `<div class="result"><p class="chosen">Deine Entscheidung: ${esc(c.options[c.chosen].label)}</p>${c.result}</div><div class="actions">${continueBtn()}</div>` : `<div class="choices">${opts}</div>`}
  </section>`;
}

function renderSeasonEnd() {
  const r = S.seasonEnd;
  if (r.gala && !r.gala.done) return renderGala(r.gala);
  const diff = r.ratingAfter - r.ratingBefore;
  const gk = S.player.pos === 'TW' || r.cleanSheets > 0;
  const table = r.role === 'U19' ? '' : `
    <details class="table"><summary>Abschlusstabelle ${esc(r.league)}</summary>
      <ol>${r.table.map(t => `<li class="${t.name === r.club ? 'me' : ''}">${crest(t.name)}<span>${esc(t.name)}</span><b>${t.pts}</b></li>`).join('')}</ol>
    </details>`;
  const t = r.tournament;
  const key = /^(🏆|🏅|👟|⭐|⬆️|⬇️|🚨|❌|😤|💔|🕊️|🧤|💉)/u;
  const highlights = r.lines.filter((l, i) => i === 0 || key.test(l));
  const others = r.lines.filter((l, i) => !(i === 0 || key.test(l)));
  return `
  ${renderHeadline()}
  <section class="card recap">
    <h2>Saisonbilanz ${seasonLabel(r.year)}</h2>
    <div class="stats">
      <div><b data-count="${r.games}">${r.games}</b><span>Spiele</span></div>
      <div><b data-count="${r.goals}">${r.goals}</b><span>Tore</span></div>
      <div><b data-count="${r.assists}">${r.assists}</b><span>Vorlagen</span></div>
      ${gk ? `<div><b>${r.cleanSheets}</b><span>Zu null</span></div>` : ''}
      <div><b>${r.note === null ? '–' : fmt2(r.note)}</b><span>Ø Note</span></div>
      <div><b>${r.ratingAfter}</b><span>Stärke <em class="${diff >= 0 ? 'up' : 'down'}">${diff >= 0 ? '+' : ''}${diff}</em></span></div>
    </div>
    ${r.goalResults ? `<h3>Saisonziele</h3>${renderGoalList(r.goalResults, r.goalResults)}` : ''}
    <h3>Das Wichtigste</h3>
    <ul class="lines big">${highlights.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    ${r.milestones && r.milestones.length ? `<ul class="lines big">${r.milestones.map(m => `<li>🎖️ ${esc(m)}</li>`).join('')}</ul>` : ''}
    ${t ? `<h3>Sommer ${t.summer}: ${esc(t.name)}</h3><ul class="lines">${t.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>${renderBracket(t.bracket)}` : ''}
    ${renderGoalVote(r)}
    <p class="moneyline">💰 Vermögen jetzt: <b>${money(S.money)}</b>${r.finance ? ` (${r.finance.total >= 0 ? '+' : ''}${money(r.finance.total)} diese Saison)` : ''}</p>
    <details class="more"><summary>Alle Details anzeigen</summary>
      ${others.length ? `<h3>Weitere Nachrichten</h3><ul class="lines">${others.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
      ${r.scenes.length ? `<h3>Deine Schlüsselszenen</h3><ul class="lines">${r.scenes.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      ${table}
      ${renderFinance(r.finance)}
    </details>
    <div class="actions">${btn('▶ Rückblick ansehen', () => openRecap())}
      ${btn(prefs().noRecap ? 'Rückblick automatisch zeigen' : 'Rückblick nicht automatisch zeigen', () => { setPref('noRecap', !prefs().noRecap); render(true); }, 'small link')}</div>
    <div class="actions">${btn('Weiter zum Transferfenster', () => { openTransfer(); render(); }, 'primary')}</div>
  </section>`;
}

function renderTransfer() {
  const o = S.offers, p = S.player;
  const rank = { 'Stammspieler': 3, 'Rotation': 2, 'Ergänzungsspieler': 1 };
  const curStr = clubStr(S.clubId);
  const curRole = roleFor(p.rating, curStr, p.trust);
  const list = o.list.map(of => {
    const str = clubStr(of.club);
    const role = roleFor(p.rating, str, 45);
    const tags = [];
    if (of.superclub) tags.push(['good', '✨ Das Angebot deines Lebens']);
    if (of.spaceTag) tags.push(['good', of.spaceTag]);
    if (of.dream) tags.push(['good', '⭐ Traumverein!']);
    if (of.loan) tags.push(['good', '🔁 Leihe: Spielpraxis sammeln']);
    if (of.medNote) tags.push(['bad', '🩺 Nach Medizincheck nachverhandelt']);
    if (!o.released && rank[role] > rank[curRole]) tags.push(['good', '⏱️ Mehr Spielzeit']);
    if (!o.released && rank[role] < rank[curRole]) tags.push(['bad', '⚠️ Weniger Spielzeit']);
    if (str >= curStr + 3) tags.push(['good', '📈 Stärkerer Verein']);
    if (str <= curStr - 3) tags.push(['bad', '📉 Schwächerer Verein']);
    if (!of.loan && of.salary > S.contract.salary * 1.1) tags.push(['good', '💶 Mehr Gehalt']);
    return `
    <div class="offer">
      ${crest(of.club)}
      <div class="offer-info"><strong>${esc(of.club)}</strong>
        <small>${esc(clubLeague(of.club).name)} · Stärke ${str} · Rolle: ${role}</small>
        ${tags.length ? `<div class="tags">${tags.map(([c, t]) => `<span class="tag ${c}">${t}</span>`).join('')}</div>` : ''}
        ${of.loan ? '<small>Leihe für 1 Saison · dein Gehalt bleibt gleich</small>'
          : `<small><b>${money(of.salary)}/Jahr</b> · ${of.years} ${of.years === 1 ? 'Jahr' : 'Jahre'} · Handgeld ${money(of.signing)}</small>
             <small>${of.fee ? `Ablöse: ${money(of.fee)}` : 'Ablösefrei'}</small>`}
      </div>
      ${btn(of.loan ? 'Leihe annehmen' : 'Wechseln', () => acceptOffer(of) || render(), 'primary small')}
    </div>`;
  }).join('');
  const stayRole = roleFor(p.rating, clubStr(S.clubId), p.trust);
  const c = S.contract, ext = o.extension;
  let stay = '';
  if (!o.released) {
    stay = ext
      ? btn(`Vertrag bei ${esc(S.clubId)} verlängern<small>${money(ext.salary)}/Jahr · ${ext.years} ${ext.years === 1 ? 'Jahr' : 'Jahre'} · Rolle: ${stayRole}</small>`, () => acceptOffer(null) || render(), 'primary')
      : btn(`Bei ${esc(S.clubId)} bleiben<small>Rolle: ${stayRole} · Vertrag noch ${c.years} ${c.years === 1 ? 'Jahr' : 'Jahre'}</small>`, () => acceptOffer(null) || render(), 'primary');
  }
  const fair = salaryFor(p.rating, S.clubId, stayRole);
  const raise = !o.released && !ext && !o.raiseTried && fair > c.salary * 1.35
    ? btn(`Gehaltserhöhung fordern<small>ca. ${money(fair)}/Jahr</small>`, () => { demandRaise(); render(); })
    : '';
  const agentBtn = S.agent
    ? btn('Berater entlassen<small>keine Provision mehr</small>', () => { S.agent = false; o.msgs.push('Du trennst dich von deinem Berater.'); render(); }, 'small')
    : btn('Topberater engagieren<small>+15 % Gehalt, mehr Angebote · 10 % Provision</small>', () => { hireAgent(); render(); });
  return `
  ${renderDeadline()}
  <section class="card">
    <h2>Transferfenster – Sommer ${S.year + 1}</h2>
    ${o.msgs.map(m => `<p class="note">${esc(m)}</p>`).join('')}
    ${stay ? `<h3>1. Bei deinem Verein bleiben</h3><div class="choices">${stay}</div>` : ''}
    <h3>${stay ? '2. ' : ''}Oder wechseln</h3>
    ${o.list.length ? `<div class="offers">${list}</div>` : '<p class="muted">Diesmal gibt es keine Angebote für dich.</p>'}
    <details class="more"><summary>Weitere Optionen</summary>
      <div class="lifeacts">
        ${raise}
        ${agentBtn}
        ${p.caps > 0 && p.age >= 29 && !S.natRetired ? btn('Rücktritt aus der Nationalmannschaft<small>Mehr Ruhe, keine Länderspiele mehr</small>', () => { S.natRetired = true; S.player.injuryProne = clamp(S.player.injuryProne - 3, 0, 40); o.msgs.push(`Du erklärst nach ${p.caps} Länderspielen deinen Rücktritt aus der Nationalmannschaft. Standing Ovations beim Abschiedsspiel!`); render(); }) : ''}
        ${p.age >= 33 ? btn('Karriere beenden<small>Schuhe an den Nagel hängen</small>', () => { retire('Du hast dich entschieden, deine Karriere zu beenden.'); render(); }, 'danger') : ''}
      </div>
    </details>
  </section>`;
}

function renderBanned() {
  const b = S.ban;
  const prison = b.type === 'prison';
  if (prison && b.cellmate === undefined) b.cellmate = randInt(0, CELLMATES.length - 1);
  const mate = prison ? CELLMATES[b.cellmate] : null;
  const choices = [...BAN_CHOICES[b.type], ...(mate ? [mate.choice] : [])];
  const appealCost = 0.1 + Math.max(0, S.money) * 0.05;
  const free = b.years <= 0;
  return `
  <section class="card banned">
    <h2>${prison ? 'Hinter Gittern' : 'Gesperrt'}</h2>
    <p>${free ? 'Du bist frei!' : prison
    ? `Du musst ${b.years} ${b.years === 1 ? 'Jahr' : 'Jahre'} ins Gefängnis. Deine Karriere steht still, dein Vertrag ist aufgelöst.`
    : `Du darfst ${b.years} ${b.years === 1 ? 'Jahr' : 'Jahre'} lang kein Pflichtspiel bestreiten. Dein Vertrag ist aufgelöst.`}</p>
    ${mate && !free ? `<p>Dein Zellengenosse ist ${esc(mate.who)}.</p>` : ''}
    ${b.msg ? `<div class="result"><p>${esc(b.msg)}</p></div>` : ''}
    ${free ? `<div class="actions">${btn('In die Freiheit', () => { serveBan({ text: '', loss: 0 }); render(); }, 'primary')}</div>` : `
    <div class="lifeacts">
      ${b.appealed ? '' : btn(`${prison ? 'Berufung einlegen' : 'Einspruch beim Sportgericht'}<small>Anwälte: ${money(appealCost)} · Chance 35 %</small>`, () => { banAppeal(); render(true); }, 'small')}
      ${prison && !b.escaped ? btn('Ausbruch versuchen<small>Sehr riskant!</small>', () => { banEscape(); render(true); }, 'small risky') : ''}
    </div>
    <p>Wie nutzt du die Zeit?</p>
    <div class="choices">${choices.map(c => btn(esc(c.label), () => { serveBan(c); render(); })).join('')}</div>`}
  </section>`;
}

// Aktionen, die jeweils einmal pro Saison möglich sind
const actUsed = k => !!(S.season && S.season.acts && S.season.acts[k]);
function useAct(k) { S.season.acts = S.season.acts || {}; S.season.acts[k] = true; }
function lifeAction(k, fn) {
  return () => { useAct(k); S.lifeMsg = fn(); S.peopleMsg = null; render(true); };
}
function actBtn(k, label, sub, fn, extraCls = '') {
  const used = actUsed(k);
  return btn(`${label}<small>${used ? 'diese Saison schon gemacht' : sub}</small>`, used ? () => {} : lifeAction(k, fn), used ? `small disabled ${extraCls}` : `small ${extraCls}`);
}

function renderLife() {
  const l = life(), p = S.player;
  const pre = S.phase === 'preseason';
  let rel = '';
  if (l.partner) {
    const pa = l.partner;
    const dateCost = Math.max(0.002, S.money * 0.01), giftCost = Math.max(0.01, S.money * 0.04);
    rel = `
      <div class="partner">
        <div><strong>${esc(pa.name)}</strong><small>${esc(pa.job)} · ${l.married ? 'verheiratet' : 'Beziehung'}</small></div>
        ${bar('Beziehung', pa.rel, 100)}
      </div>
      <div class="lifeacts">
        ${actBtn('date', 'Date ausgehen', money(dateCost), () => 'Ein schöner Abend zu zweit.' + mod({ rel: randInt(8, 15), money: -dateCost, form: 1 }))}
        ${actBtn('gift', 'Teures Geschenk', money(giftCost), () => `${pa.name} freut sich riesig.` + mod({ rel: randInt(14, 20), money: -giftCost }))}
        ${l.married ? '' : actBtn('propose', 'Heiratsantrag', `Chance ca. ${Math.round(clamp(pa.rel / 110, 0.05, 0.9) * 100)} %`, () => {
          if (chance(clamp(pa.rel / 110, 0.05, 0.9))) { l.married = true; addPhoto('💍', `Hochzeit mit ${pa.name}`); return `${pa.name} sagt JA! 💍 Ihr seid jetzt verheiratet.` + mod({ rel: 15, popularity: 4, money: -Math.max(0.02, Math.min(1, S.money * 0.05)) }); }
          return `${pa.name} ist noch nicht so weit. Die Stimmung ist gedrückt.` + mod({ rel: -15 });
        })}
        ${l.children.length < 6 ? actBtn('family', 'Familie planen', pa.rel >= 40 ? 'Kinderwunsch' : 'Beziehung zu schwach', () => {
          if (pa.rel < 40) return `${pa.name} findet, dass eure Beziehung dafür noch nicht stabil genug ist.` + mod({ rel: -5 });
          if (chance(0.65)) { const c = haveChild(); return `👶 Ihr bekommt ein Baby! Ihr nennt es ${c}.` + mod({ rel: 10, popularity: 3, form: 1 }); }
          return 'Es klappt diesmal noch nicht. Vielleicht nächste Saison.' + mod({});
        }) : ''}
        ${btn(`${l.married ? 'Scheidung einreichen' : 'Schluss machen'}<small>${l.married ? 'kostet 30 % Vermögen' : 'Beziehung beenden'}</small>`, () => { S.lifeMsg = breakUp(); render(true); }, 'small danger')}
      </div>`;
  } else {
    const cands = l.candidates || [];
    rel = `
      <p class="muted">Du bist Single.${l.exes ? ` Ex-Partner: ${l.exes}.` : ''}</p>
      ${cands.length ? `<div class="offers">${cands.map((c, i) => `
        <div class="offer"><div class="offer-info"><strong>${esc(c.name)}, ${c.age}</strong><small>${esc(c.job)} · Chemie ${'♥'.repeat(c.chem)}${'♡'.repeat(5 - c.chem)}</small></div>
        ${btn('Ansprechen', () => {
          l.candidates.splice(i, 1);
          const pChance = clamp(0.2 + c.chem * 0.1 + p.popularity / 250 + (S.money > 1 ? 0.08 : 0), 0.1, 0.9);
          if (chance(pChance)) { l.partner = { name: c.name, rel: 45 + c.chem * 6, job: c.job }; l.candidates = []; S.lifeMsg = `${c.name} sagt Ja! Ihr seid jetzt ein Paar. ❤️` + mod({ form: 2 }); }
          else S.lifeMsg = `${c.name} hat kein Interesse. Autsch.` + mod({ form: -1 });
          render(true);
        }, 'small')}</div>`).join('')}</div>` : ''}
      <div class="lifeacts">
        ${actBtn('search', 'Auf Partnersuche gehen', 'Leute kennenlernen', () => {
          l.candidates = Array.from({ length: 3 }, () => ({ name: pick(PARTNER_NAMES), age: clamp(p.age + randInt(-3, 3), 18, 60), job: pick(JOBS), chem: randInt(1, 5) }));
          return 'Du triffst ein paar interessante Menschen. Wen sprichst du an?';
        })}
      </div>`;
  }
  const vacCost = Math.max(0.003, S.money * 0.03);
  const kids = l.children.length ? `<p class="muted">Kinder: ${l.children.map(c => `${esc(c.name)} (${Math.max(0, S.year - c.born)} J.)`).join(', ')}</p>` : '';
  return `
  <section class="card">
    <details${S.lifeMsg ? ' open' : ''}><summary>Privatleben &amp; Aktivitäten · ${esc(lifeText())}</summary>
      ${S.lifeMsg ? `<div class="result">${S.lifeMsg}</div>` : ''}
      <h3>Beziehung</h3>
      ${rel}
      ${kids}
      <h3>Aktivitäten</h3>
      <div class="lifeacts">
        ${actBtn('vacation', 'Urlaub machen', money(vacCost), () => 'Sonne tanken und abschalten.' + mod({ form: 3, injuryProne: -2, rel: 8, money: -vacCost }))}
        ${actBtn('party', 'Party-Nacht', 'Beliebtheit, aber riskant', () => chance(0.8)
          ? 'Legendäre Nacht! Die Fotos gehen viral.' + mod({ popularity: 4, form: -2, rel: -5 })
          : 'Die Party endet mit einer Schlägerei. Der Verein ist stinksauer.' + mod({ popularity: -3, trust: -8, form: -2, rel: -10 }))}
        ${pre && !S.youth ? actBtn('doping', '💉 Dubiosen Arzt besuchen', 'Stärke +4 bis +6 · Risiko: Sperre oder Gefängnis', () => doDope(), 'risky') : ''}
      </div>
    </details>
  </section>`;
}

function renderFinance(f) {
  if (!f) return '';
  const row = (label, v, cls = '') => `<li><span>${label}</span><b class="${cls}">${v < 0 ? '' : '+'}${money(v)}</b></li>`;
  return `
    <h3>Finanzen</h3>
    <ul class="facts money">
      <li><span>Gehalt (brutto)</span><b>${money(f.gross)}</b></li>
      ${f.bonusPay ? `<li><span>Titel- und Erfolgsprämien (brutto)</span><b>${money(f.bonusPay)}</b></li>` : ''}
      ${f.sponsor >= 0.001 ? `<li><span>Werbeverträge (brutto)</span><b>${money(f.sponsor)}</b></li>` : ''}
      ${f.agentFee ? `<li><span>Beraterprovision (10 %)</span><b class="down">−${money(f.agentFee)}</b></li>` : ''}
      ${row('Nach Steuern (45 %)', f.net, 'up')}
      ${f.upkeep ? row('Unterhalt für Besitz', -f.upkeep, 'down') : ''}
      ${f.fund ? row('Rendite Fonds', f.fund, f.fund >= 0 ? 'up' : 'down') : ''}
      ${f.business !== undefined ? row('Gewinn deiner Firmen', f.business, f.business >= 0 ? 'up' : 'down') : ''}
      ${f.living ? row('Miete und Haustiere', -f.living, 'down') : ''}
      <li class="sum"><span>Vermögen jetzt</span><b>${money(S.money)}</b></li>
    </ul>`;
}

function renderShop() {
  const groups = {};
  for (const it of SHOP) (groups[it.cat] = groups[it.cat] || []).push(it);
  const owned = SHOP.filter(it => ownedCount(it.id)).map(it => `${esc(it.name)}${ownedCount(it.id) > 1 ? ` ×${ownedCount(it.id)}` : ''}`);
  const items = Object.entries(groups).map(([cat, list]) => `
    <div class="shopcat"><h4>${esc(cat)}</h4>
      ${list.map(it => {
        const have = ownedCount(it.id);
        const can = S.money >= it.price && (it.repeat || !have);
        const extra = it.id === 'fund' && have ? btn('Verkaufen', () => { sellFund(); render(true); }, 'small') : '';
        return `<div class="shopitem"><div><strong>${esc(it.name)}</strong><small>${money(it.price)}${it.upkeep ? ` · Unterhalt ${money(it.price * it.upkeep)}/Jahr` : ''}${it.pop ? ` · Beliebtheit +${it.pop}` : ''}${it.id === 'fund' ? ' · Rendite schwankt jedes Jahr' : ''}</small></div>
          <div class="shopbtns">${!it.repeat && have ? '<span class="owned">Gekauft</span>' : btn('Kaufen', () => { if (can) { buy(it); render(true); } }, can ? 'small' : 'small disabled')}${extra}</div></div>`;
      }).join('')}
    </div>`).join('');
  return `
  <section class="card">
    <details><summary>Vermögen &amp; Besitz · ${money(S.money)}</summary>
      <p class="muted">${owned.length ? `Dein Besitz: ${owned.join(', ')}.` : 'Du besitzt noch nichts Besonderes.'} Insgesamt hast du bisher ${money(S.earned)} netto verdient.</p>
      <div class="shop">${items}</div>
    </details>
  </section>`;
}

function totals() {
  const pro = S.history.filter(h => !h.youth && !h.banned);
  return {
    seasons: pro.length,
    games: pro.reduce((s, h) => s + h.games, 0),
    // Karrieretore: Vereinstore plus Tore für die Nationalmannschaft (auch in WM- und EM-Finals)
    goals: pro.reduce((s, h) => s + h.goals, 0) + (S.player.intGoals || 0),
    clubGoals: pro.reduce((s, h) => s + h.goals, 0),
    intGoals: S.player.intGoals || 0,
    assists: pro.reduce((s, h) => s + h.assists, 0),
  };
}

function renderHistory() {
  if (!S.history.length) return '';
  const rows = S.history.map(h => `
    <tr><td>${seasonLabel(h.year)}</td><td>${h.age}</td><td class="club">${esc(h.club)}${h.loan ? ' (L)' : ''}${h.youth ? ' (U19)' : ''}</td>
    <td>${h.games}</td><td>${h.goals}</td><td>${h.assists}</td><td>${h.note === null ? '–' : fmt2(h.note)}</td><td>${h.rating}</td><td>${h.titles ? '🏆'.repeat(Math.min(h.titles, 4)) : ''}</td></tr>`).join('');
  const t = totals();
  return `
  <section class="card">
    <details${S.phase === 'retired' ? ' open' : ''}><summary>Karriereverlauf (${t.games} Spiele, ${t.goals} Tore${t.intGoals ? `, davon ${t.intGoals} für ${esc(S.player.nation)}` : ''}, ${t.assists} Vorlagen)</summary>
      <div class="scroll"><table>
        <thead><tr><th>Saison</th><th>Alter</th><th>Verein</th><th>Sp</th><th>T</th><th>V</th><th>Note</th><th>Stä</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      ${S.titles.length ? `<h3>Titel (${S.titles.length})</h3>${titleLines(S.titles, '🏆')}` : ''}
      ${S.awards.length ? `<h3>Auszeichnungen (${S.awards.length})</h3>${titleLines(S.awards, '⭐')}` : ''}
      ${S.milestones && S.milestones.length ? `<h3>Meilensteine (${S.milestones.length})</h3><ul class="lines">${S.milestones.map(m => `<li>🎖️ ${esc(m.text)} (${seasonLabel(m.year)})</li>`).join('')}</ul>` : ''}
    </details>
  </section>`;
}

function legacyScore() {
  const t = totals();
  const bd = S.awards.filter(a => a.startsWith("Ballon d'Or")).length;
  return Math.round(S.peak * 1.2 + S.titles.length * 3 + S.awards.length * 4 + bd * 15 + t.goals * 0.05 + S.player.caps * 0.1
    + (S.coachDone ? S.coachDone.titles.length * 2 : 0) + (S.ownerDone ? S.ownerDone.titles.length : 0));
}
function legacy() {
  const score = legacyScore();
  // G.O.A.T. nur mit allem: viele Ballon d'Ors, Champions League und Weltmeister
  const bd = S.awards.filter(a => a.startsWith("Ballon d'Or")).length;
  const goat = bd >= 5 && S.titles.some(isCLTitle) && S.titles.some(t => t.startsWith('Weltmeister'));
  if (score >= 400 && goat) return ['🐐', 'G.O.A.T.', 'Du bist einer der größten Spieler aller Zeiten.'];
  if (score >= 270) return ['🏛️', 'Legende', 'Dein Name steht für immer in den Geschichtsbüchern des Fußballs.'];
  if (score >= 200) return ['👑', 'Weltstar', 'Deine Karriere wird noch Jahrzehnte später erzählt.'];
  if (score >= 145) return ['⭐', 'Nationalheld', 'Du hast Fußballgeschichte in deinem Land geschrieben.'];
  if (score >= 110) return ['💪', 'Solider Profi', 'Eine starke Karriere, auf die du stolz sein kannst.'];
  return ['🙂', 'Wandervogel', 'Nicht jeder wird ein Superstar – aber du hast deinen Traum gelebt.'];
}

const AFTER_CAREER = {
  coach: {
    label: 'Trainer werden', run: () => {
      const club = pick(S.clubsPlayed);
      return S.titles.length >= 8
        ? `Du machst deinen Trainerschein und übernimmst später ${club}. In deiner dritten Saison holst du als Trainer die Meisterschaft!`
        : chance(0.5)
          ? `Du wirst Jugendtrainer bei ${club} und bringst drei Spieler in die Nationalmannschaft.`
          : `Du trainierst ein paar Jahre ${club}, wirst aber nach einer Negativserie entlassen. Heute bist du Co-Trainer und glücklich damit.`;
    },
  },
  tv: {
    label: 'TV-Experte werden', run: () => S.player.popularity >= 60
      ? 'Du wirst das Gesicht der Samstagabend-Show. Deine Analysen gehen regelmäßig viral.'
      : 'Du kommentierst Spiele im Pay-TV. Nicht jeder mag deine Sprüche, aber die Quote stimmt.',
  },
  director: {
    label: 'Sportdirektor werden', run: () => chance(0.55)
      ? `Als Sportdirektor bei ${pick(S.clubsPlayed)} findest du ein Supertalent für 2 Mio. € und verkaufst es später für 80 Mio. €.`
      : `Als Sportdirektor bei ${pick(S.clubsPlayed)} verpflichtest du einige Flops. Nach zwei Jahren ist Schluss.`,
  },
  beach: {
    label: 'Ruhestand genießen', run: () => S.money >= 20
      ? 'Du lebst in deiner Villa am Meer, spielst Golf und besuchst ab und zu deinen alten Verein.'
      : S.money >= 1
        ? 'Du ziehst zurück in deine Heimatstadt, eröffnest ein Café und spielst in der Altherrenmannschaft.'
        : 'Das Geld ist knapp. Du nimmst einen Job als Fußballlehrer an einer Schule an – und merkst, dass dir das richtig Spaß macht.',
  },
};

function renderAfterCareer() {
  if (S.after) return `<section class="card"><h2>Nach der Karriere</h2><p>${esc(S.after)}</p></section>`;
  return `
  <section class="card">
    <h2>Wie geht es weiter?</h2>
    <p>Die Schuhe hängen am Nagel. Was machst du jetzt?</p>
    <div class="choices">${Object.entries(AFTER_CAREER).map(([k, a]) => btn(esc(a.label), () => {
      if (k === 'coach') { startCoach(); render(); return; }
      S.after = a.run(); saveHallOfFame(); render();
    })).join('')}</div>
  </section>`;
}

function renderDynasty() {
  const l = life();
  const t = totals();
  const me = { name: S.player.name, gen: S.gen || 1, peak: S.peak, titles: S.titles.length, games: t.games, goals: t.goals, ballon: S.awards.filter(a => a.startsWith("Ballon d'Or")).length };
  const all = [...(S.dynasty || []), me];
  const table = all.length > 1 ? `
    <div class="scroll"><table>
      <thead><tr><th>Gen.</th><th>Name</th><th>Spiele</th><th>Tore</th><th>Titel</th><th>Beste Stärke</th></tr></thead>
      <tbody>${all.map(d => `<tr><td>${d.gen}</td><td class="club">${esc(d.name)}${d.ballon ? ` · ${d.ballon}× Ballon d'Or` : ''}</td><td>${d.games}</td><td>${d.goals}</td><td>${d.titles}</td><td>${d.peak}</td></tr>`).join('')}</tbody>
    </table></div>` : '';
  const kids = l.children.length
    ? `<p>Führe die Familiendynastie fort und spiele als dein Kind weiter. Es erbt dein Vermögen (${money(S.money)}), deinen Besitz und einen Teil deines Talents.</p>
       <div class="choices">${l.children.map(c => btn(`Als ${esc(c.name)} weiterspielen<small>geboren ${c.born}</small>`, () => { startHeir(c); render(); })).join('')}</div>`
    : '<p class="muted">Du hast keine Kinder, die deine Karriere fortsetzen könnten.</p>';
  return `
  <section class="card">
    <h2>Familiendynastie</h2>
    ${table}
    ${kids}
  </section>`;
}

function renderRetired() {
  const p = S.player, t = totals();
  const [icon, title, text] = legacy();
  return `
  <section class="hero small">
    <div class="ball">${icon}</div>
    <h1>${esc(title)}</h1>
    <p class="lead">${esc(p.name)} beendet die Karriere mit ${S.retireAge || p.age} Jahren. ${esc(S.retireReason || '')}</p>
    <p>${esc(text)}</p>
  </section>
  ${renderFarewell()}
  ${renderAfterCareer()}
  ${renderComeback()}
  ${renderSchool()}
  ${renderDoc()}
  ${renderCareerCard()}
  ${renderCardAlbum()}
  ${renderDreamTeam()}
  ${renderTrophyCabinet()}
  ${renderChant()}
  ${renderLegends()}
  ${renderWhatIf()}
  ${renderAlbum()}
  ${renderShirts()}
  ${renderDiary()}
  ${S.after && !S.ownerDone ? renderClubPurchase() : ''}
  ${renderCoachHistory()}
  ${renderDynasty()}
  <section class="card">
    <div class="stats">
      <div><b>${t.seasons}</b><span>Profisaisons</span></div>
      <div><b>${t.games}</b><span>Spiele</span></div>
      <div><b>${t.goals}</b><span>Tore</span></div>
      <div><b>${t.assists}</b><span>Vorlagen</span></div>
      <div><b>${S.peak}</b><span>Höchste Stärke</span></div>
      <div><b>${p.caps}</b><span>Länderspiele</span></div>
      <div><b>${p.intGoals || 0}</b><span>davon Länderspieltore</span></div>
      <div><b>${money(S.money)}</b><span>Vermögen</span></div>
      <div><b>${money(S.earned)}</b><span>Netto verdient</span></div>
    </div>
    <p>Vereine: ${S.clubsPlayed.map(esc).join(' → ')}</p>
    <p>Privat: ${esc(lifeText())}</p>
    ${S.dopeCaught ? `<p class="down">Dopingsünder: ${S.dopeCaught}× erwischt.</p>` : ''}
    <div class="actions">${btn('Neue Karriere starten', () => { pendingSlot = S.slot || 1; deleteSave(); S = { phase: 'create' }; render(); }, 'primary')}</div>
  </section>
  ${renderCareerChart()}
  ${renderShare()}
  ${renderHistory()}`;
}

// Zurück zum Hauptmenü – die laufende Karriere bleibt im Spielstand gespeichert
function goHome() {
  if (!S) return;
  if (S.phase !== 'create') save();
  if (typeof closeRecap === 'function' && document.querySelector('.recap-overlay')) closeRecap();
  document.querySelectorAll('.card-overlay').forEach(e => e.remove());
  S = null;
  uiHelp = false;
  render();
}

// ---------- Start ----------
function init() {
  const mb = document.getElementById('home-btn');
  if (mb) mb.addEventListener('click', goHome);
  const setb = document.getElementById('settings-btn');
  if (setb) setb.addEventListener('click', openSettings);
  const hb = document.getElementById('help-btn');
  if (hb) hb.addEventListener('click', toggleHelp);
  const tb = document.getElementById('theme-btn');
  if (tb) tb.addEventListener('click', toggleTheme);
  const sb = document.getElementById('sound-btn');
  if (sb) sb.addEventListener('click', toggleSound);
  applyTheme();
  app().addEventListener('click', e => {
    const row = e.target.closest('.hof-row');
    if (row) {
      const d = row.nextElementSibling;
      d.hidden = !d.hidden;
      row.classList.toggle('open', !d.hidden);
      return;
    }
    const b = e.target.closest('[data-h]');
    if (!b) return;
    const fn = handlers[+b.dataset.h];
    if (fn) fn();
  });
  render();
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init);
else setTimeout(init);
