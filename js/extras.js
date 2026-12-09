'use strict';

// Live-Finale, Saisonfinale-Drama, Torjubel, Kindheitsfreund, Tagesherausforderung,
// Schlagzeilen, Saison-Rückblick, Schnellmodus und Rekorde

const lastName = () => S.player.name.trim().split(/\s+/).slice(-1)[0].toUpperCase();

// ---------- Live-Finale ----------
function opponentStrength(name) {
  if (S.clubs[name]) return clubStr(name);
  const nat = NATIONS.find(n => n.name === name);
  if (nat) return nat.str;
  for (const list of Object.values(EXTRA_OPPONENTS)) for (const [n, s] of list) if (n === name) return s;
  return 75;
}

// Ein erreichtes Finale wird live gespielt statt ausgewürfelt
function queueLiveFinal(r, kind, title, comp, ownStr) {
  if (!r || r.reached !== 'Finale') return false;
  const opp = r.won ? r.beat : r.lostTo;
  r.won = false; r.pending = true; r.lostTo = opp;
  S.finals = S.finals || [];
  S.finals.push({ kind, title, comp, opp, ownStr, oppStr: opponentStrength(opp), us: 0, them: 0, scene: 0, log: [], current: null, done: false });
  return true;
}

const FINAL_MINUTES = [23, 58, 84];
function poisson(l) { let k = 0, p = Math.exp(-l), s = p; const u = Math.random(); while (u > s && k < 8) { k++; p *= l / k; s += p; } return k; }

// Tore der Mitspieler zwischen den Szenen
function simChunk(f, minuteFrom, minuteTo) {
  const share = (minuteTo - minuteFrom) / 90;
  const diffS = (f.ownStr - f.oppStr) / 12;
  const gUs = poisson(1.25 * Math.exp(diffS) * share), gThem = poisson(1.25 * Math.exp(-diffS) * share);
  for (let i = 0; i < gUs; i++) { f.us++; f.log.push(`${randInt(minuteFrom + 1, minuteTo - 1)}'. Tor für euch durch einen Mitspieler – ${f.us}:${f.them}!`); }
  for (let i = 0; i < gThem; i++) { f.them++; f.log.push(`${randInt(minuteFrom + 1, minuteTo - 1)}'. Gegentor durch ${f.opp} – ${f.us}:${f.them}.`); }
}

function nextFinalScene() {
  const f = S.finals[0];
  const from = f.scene === 0 ? 0 : FINAL_MINUTES[f.scene - 1];
  simChunk(f, from, FINAL_MINUTES[f.scene]);
  const sc = pick(sceneList(POSITIONS[S.player.pos].group))(quality());
  f.current = { situation: sc.situation, options: sc.options.map(o => ({ ...o, p: o.p !== undefined ? clamp(o.p - 0.05, 0.05, 0.9) : undefined })), result: null };
  applyPerks(f.current);
}

// Tore und Vorlagen im Finale zählen nachträglich zur Saison bzw. zur Nationalmannschaft
function finalStat(f, key) {
  if (key === 'goals') f.mine = (f.mine || 0) + 1;
  if (f.kind === 'nation') { if (key === 'goals') S.player.intGoals++; return; }
  const res = S.seasonEnd, h = S.history[S.history.length - 1];
  res[key]++;
  if (h) h[key]++;
}

function playFinalOption(i) {
  const f = S.finals[0], c = f.current, o = c.options[i];
  if (c.golden) { playGoldenGoal(f, o); return; }
  const q = quality();
  let text, ok;
  const minute = FINAL_MINUTES[f.scene];
  if (o.kind === 'shoot') {
    ok = chance(0.75 + q * 0.1 + (o.perk ? PERK_BONUS : 0));
    if (ok) { f.us++; text = `${goalCry()} Du verwandelst den Elfmeter ${o.label.toLowerCase()}!${celebrationText()}`; finalStat(f, 'goals'); queueFx('goal'); }
    else text = 'Der Torwart hält deinen Elfmeter!';
  } else if (o.kind === 'save') {
    ok = chance(0.3 + q * 0.15 + (o.perk ? PERK_BONUS : 0));
    if (ok) text = 'GEHALTEN! Du ahnst die Ecke!';
    else { f.them++; text = 'Der Elfmeter ist drin.'; }
  } else {
    ok = chance(o.p);
    if (o.kind === 'goal') {
      if (ok) { f.us++; finalStat(f, 'goals'); text = `${goalCry()} ${pickText(o.okText) || 'Du triffst!'}${celebrationText()}`; queueFx('goal'); }
      else text = pickText(o.failText) || 'Knapp vorbei!';
    } else if (o.kind === 'assist') {
      if (ok) { f.us++; finalStat(f, 'assists'); text = pickText(o.okText) || 'Perfekter Pass – Tor!'; queueFx('goal'); }
      else text = pickText(o.failText) || 'Der Pass kommt nicht an.';
    } else if (o.kind === 'foul') {
      text = ok ? 'Gelbe Karte, aber der Konter ist gestoppt.' : 'Rote Karte! Ihr müsst in Unterzahl weiterspielen.';
      if (!ok) f.ownStr -= 4;
      ok = false;
    } else {
      if (ok) text = pickText(o.okText) || 'Gefahr gebannt!';
      else { f.them++; text = pickText(o.failText) || 'Gegentor.'; }
    }
  }
  text += countPerk(o, ok);
  f.log.push(`${minute}'. ${o.label}: ${text.replace(/<[^>]+>/g, '')} (${f.us}:${f.them})`);
  c.result = text;
}

function continueFinal() {
  const f = S.finals[0];
  // Nach der live gespielten Golden-Goal-Szene geht es direkt zum Abpfiff
  if (f.goldenLive) { f.goldenLive = false; f.current = null; endFinal(f); return; }
  f.scene++;
  f.current = null;
  if (f.scene < FINAL_MINUTES.length) { nextFinalScene(); return; }
  simChunk(f, FINAL_MINUTES[FINAL_MINUTES.length - 1], 90);
  // 1990-Modus: Zwischen 1996 und 2004 entscheidet in der Verlängerung das erste Tor (Golden Goal)
  const gy = f.kind === 'nation' ? parseInt(String(f.title).slice(-4), 10) : S.year + 1;
  if (goldenGoalYear(gy)) {
    // Spannende Schlussminuten: Bei einem Tor Unterschied gleicht der Gegner oder ihr manchmal noch aus
    if (Math.abs(f.us - f.them) === 1 && chance(0.3)) {
      const weBehind = f.us < f.them;
      if (weBehind) f.us++; else f.them++;
      f.log.push(`${randInt(88, 90)}'. ${weBehind ? 'AUSGLEICH in letzter Minute' : `Ausgleich für ${f.opp} in letzter Minute`}! (${f.us}:${f.them}) Es geht in die Verlängerung.`);
    }
    if (f.us === f.them) { startGoldenGoal(f); return; }
  }
  endFinal(f);
}
// Golden Goal: eine eigene Live-Szene in der Verlängerung
function startGoldenGoal(f) {
  const q = quality();
  f.goldenLive = true;
  f.current = {
    golden: true, result: null,
    situation: 'Verlängerung! Golden Goal: Das nächste Tor beendet das Spiel sofort. In der 104. Minute bekommst du den Ball am Strafraum.',
    options: [
      { label: 'Selbst abschließen', kind: 'goal', p: clamp(0.38 + q * 0.2, 0.15, 0.75) },
      { label: 'Den freien Mitspieler bedienen', kind: 'assist', p: clamp(0.45 + q * 0.15, 0.15, 0.8) },
      { label: 'Ball sichern und aufs Elfmeterschießen hoffen', kind: 'safe' },
    ],
  };
}
function playGoldenGoal(f, o) {
  const minute = randInt(95, 118);
  let text;
  if (o.kind !== 'safe' && chance(o.p)) {
    f.us++;
    S.goldenGoalsMine = (S.goldenGoalsMine || 0) + 1;
    if (o.kind === 'goal') { finalStat(f, 'goals'); text = `${goalCry()} GOLDEN GOAL! Du triffst in der ${minute}. Minute – das Spiel ist sofort aus!${celebrationText()}`; }
    else { finalStat(f, 'assists'); text = `GOLDEN GOAL! Dein Pass in der ${minute}. Minute – dein Mitspieler trifft, das Spiel ist sofort aus!`; }
    f.log.push(`${minute}'. ⚽ GOLDEN GOAL – ${o.kind === 'goal' ? 'durch dich' : 'nach deiner Vorlage'}! (${f.us}:${f.them})`);
    queueFx('goal');
  } else {
    text = o.kind === 'safe' ? 'Du sicherst den Ball. Die Verlängerung läuft weiter …' : 'Knapp! Die Chance ist vorbei, die Verlängerung läuft weiter …';
    // Danach fällt vielleicht noch ein Golden Goal – oder es gibt Elfmeterschießen
    if (chance(0.55)) {
      const m = randInt(minute + 1, 119);
      if (chance(sigmoid((f.ownStr - f.oppStr) / 8))) { f.us++; f.log.push(`${m}'. ⚽ Golden Goal durch einen Mitspieler! (${f.us}:${f.them})`); text += ` In der ${m}. Minute trifft ein Mitspieler – Golden Goal!`; }
      else { f.them++; f.log.push(`${m}'. Golden Goal für ${f.opp}. (${f.us}:${f.them})`); text += ` In der ${m}. Minute trifft ${f.opp} – das Spiel ist aus.`; }
    }
  }
  f.golden = f.us !== f.them;
  f.current.result = text;
}
function endFinal(f) {
  f.done = true;
  if (!f.semi && (f.mine || 0) >= 3) { S.finalHattricks = (S.finalHattricks || 0) + 1; f.log.push('🎩 Hattrick im Finale!'); }
  const res = S.seasonEnd;
  if (f.semi) { semiDone(f); return; }
  if (f.kind === 'nation') bracketResult('Finale', f.us > f.them ? true : f.us < f.them ? false : null, f.us, f.them);
  if (f.us > f.them) {
    grantFinalTitle(f, `Finale gegen ${f.opp} mit ${f.us}:${f.them} gewonnen`);
    f.verdict = `🏆 ${f.title}! Ihr gewinnt das Finale ${f.us}:${f.them}${f.golden ? ' durch ein Golden Goal' : ''}!${shirtSwapFinal(f)}`;
    setHeadline(f.kind === 'nation' ? `${lastName()} MACHT ${S.player.nation.toUpperCase()} ZUM ${f.title.split(' ')[0].toUpperCase()}!` : `FINAL-HELD ${lastName()}! ${f.title.toUpperCase()}!`);
  } else if (f.us < f.them) {
    f.verdict = `Ihr verliert das Finale ${f.us}:${f.them}${f.golden ? ' durch ein Golden Goal' : ''}. Bittere Tränen.${shirtSwapFinal(f)}`;
    res.lines.push(`Finale gegen ${f.opp} mit ${f.us}:${f.them} verloren.`);
    queueFx('sad');
  } else {
    f.verdict = `${f.us}:${f.them} nach 120 Minuten – es geht ins Elfmeterschießen!`;
    S.shootouts = S.shootouts || [];
    S.shootouts.push({ kind: f.kind, title: f.title, opp: f.opp, round: 0 });
  }
}

function finishFinal() {
  S.finals.shift();
  if (S.finals.length) { nextFinalScene(); return; }
  S.phase = S.shootouts && S.shootouts.length ? 'shootout' : 'seasonEnd';
}

function renderFinal() {
  const f = S.finals[0];
  if (!f.current && !f.done) nextFinalScene();
  const isCL = f.comp === 'Champions League';
  const home = f.kind === 'nation' ? S.player.nation : S.clubId;
  const crestOf = n => (S.clubs[n] ? crest(n) : '⚽');
  const intro = f.scene === 0 && !f.current.result
    ? `<p class="anthem">${isCL ? '🎶 Die Champions-League-Hymne erklingt. Flutlicht, 70.000 Fans, die ganze Welt schaut zu.' : `🏟️ Finale! Das Stadion ist ausverkauft, die Spannung ist kaum auszuhalten.`}</p>` : '';
  return `
  <section class="card final">
    <div class="scoreboard">
      <div class="comp">${esc(f.comp)} · Finale · LIVE</div>
      <div class="teams">
        <div class="team">${crestOf(home)}<span>${esc(home)}</span></div>
        <div class="score">${f.us}:${f.them}<small>${f.done ? 'Abpfiff' : f.current && f.current.golden ? 'Verlängerung' : `${FINAL_MINUTES[f.scene]}. Minute`}</small></div>
        <div class="team">${crestOf(f.opp)}<span>${esc(f.opp)}</span></div>
      </div>
    </div>
    ${intro}
    ${f.log.length ? `<ul class="ticker">${f.log.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
    ${f.done
      ? `<div class="result"><p><b>${esc(f.verdict)}</b></p></div><div class="actions">${btn('Weiter', () => { finishFinal(); render(); }, 'primary')}</div>`
      : f.current.result
        ? `<div class="result"><p>${f.current.result}</p></div><div class="actions">${btn(f.scene < FINAL_MINUTES.length - 1 ? 'Weiterspielen' : 'Zum Abpfiff', () => { continueFinal(); render(); }, 'primary')}</div>`
        : `<p class="situation">${f.current.golden ? '⚡ ' : `Szene ${f.scene + 1} von ${FINAL_MINUTES.length}: `}${esc(f.current.situation)}</p>
           <div class="choices">${f.current.options.map((o, i) => btn(`${esc(o.label)}${o.p !== undefined ? `<small>${Math.round(o.p * 100)} % Erfolg</small>` : ''}`, () => { playFinalOption(i); render(true); })).join('')}</div>`}
  </section>`;
}

// ---------- Drama am letzten Spieltag ----------
function finalDayDrama() {
  if (S.youth) return null;
  const L = clubLeague(S.clubId);
  const n = clubsIn(L.id).length;
  const rank = clubsIn(L.id).sort((a, b) => clubStr(b) - clubStr(a)).indexOf(S.clubId) + 1;
  const r = rank + randInt(-2, 2);
  if (L.id === PROMOTION.upper && r >= n - PROMOTION.count) return { type: 'relegation', text: '🔥 Abstiegskampf am letzten Spieltag! Nur ein Sieg rettet euch vor dem Abstieg. ' };
  if (L.id === PROMOTION.lower && r <= PROMOTION.count + 1) return { type: 'promotion', text: '🔥 Aufstiegsdrama am letzten Spieltag! Mit einem Sieg seid ihr in der Bundesliga. ' };
  if (r <= 2) return { type: 'title', text: '🔥 Meisterschaftsfinale am letzten Spieltag! Gewinnt ihr, seid ihr Meister. ' };
  return null;
}

// Ergebnis des letzten Spieltags in der Tabelle umsetzen
function applyDrama(rows) {
  const d = S.season.drama;
  if (!d || d.won === undefined) return;
  const n = rows.length;
  const idx = rows.findIndex(r => r.name === S.clubId);
  let target = idx;
  if (d.type === 'relegation') target = d.won ? Math.min(idx, n - PROMOTION.count - 1) : Math.max(idx, n - PROMOTION.count);
  if (d.type === 'promotion') target = d.won ? Math.min(idx, PROMOTION.count - 1) : Math.max(idx, PROMOTION.count);
  if (d.type === 'title') target = d.won ? 0 : Math.max(idx, 1);
  if (target === idx) return;
  const [row] = rows.splice(idx, 1);
  rows.splice(target, 0, row);
  rows.forEach((r, i) => { if (i < n - 1 && rows[i + 1].pts > r.pts) rows[i + 1].pts = r.pts; });
  if (target < idx) row.pts = Math.max(row.pts, (rows[target + 1] || row).pts + 1);
}

// ---------- Torjubel ----------
const CELEBRATIONS = {
  slide: 'Kniesliding zur Eckfahne',
  salto: 'Salto mit Schraube',
  heart: 'Herz mit den Händen',
  sleep: 'Schlaf-Pose am Boden',
  phone: 'Telefon-Jubel',
  archer: 'Bogenschütze',
  silence: 'Finger auf den Lippen',
  dance: 'Tanz an der Eckfahne',
};
function celebrationText() {
  if (!S.celebration) return '';
  S.celebFame = (S.celebFame || 0) + 1;
  return ` Du jubelst mit deinem ${CELEBRATIONS[S.celebration]}!`;
}
function celebrationSeason(res) {
  if (!S.celebration) return;
  const f = (S.celebFame || 0) + Math.round(res.goals / 3);
  S.celebFame = f;
  if (f >= 15 && !S.celebKult) {
    S.celebKult = true;
    S.player.popularity = clamp(S.player.popularity + 6, 0, 100);
    res.lines.push(`⭐ Dein Jubel „${CELEBRATIONS[S.celebration]}“ wird Kult! Kinder auf allen Bolzplätzen machen ihn nach.`);
  }
}
function renderCelebration() {
  return `
    <h3>🎉 Torjubel${S.celebration ? ` · ${esc(CELEBRATIONS[S.celebration])}${S.celebKult ? ' (Kult!)' : ''}` : ''}</h3>
    <div class="lifeacts">${Object.entries(CELEBRATIONS).map(([k, v]) => btn(esc(v), () => {
      if (S.celebration !== k) { S.celebration = k; S.celebFame = 0; S.celebKult = false; }
      S.lifeMsg = `Dein neuer Torjubel: ${v}. Je öfter du triffst, desto bekannter wird er.`;
      render(true);
    }, S.celebration === k ? 'small chosen-focus' : 'small')).join('')}</div>`;
}

// ---------- Bester Freund aus der Kindheit ----------
const BUDDY_NAMES = ['Kevin', 'Dennis', 'Marvin', 'Jana', 'Selin', 'Tom', 'Murat', 'Lea'];
function buddy() {
  if (!S.buddy) S.buddy = { name: pick(BUDDY_NAMES), rel: 75, type: chance(0.5) ? 'loyal' : 'trouble', job: false };
  return S.buddy;
}
function renderBuddy() {
  const b = buddy();
  return `
    <div class="person">
      <div><strong>${esc(b.name)}</strong><small>Bester Freund aus der Kindheit · ${b.type === 'loyal' ? 'hält dich auf dem Boden' : 'zieht dich gern in Abenteuer'}${b.job ? ' · arbeitet für dich' : ''}</small>${bar('Freundschaft', b.rel, 100)}</div>
      <div class="lifeacts">
        ${pBtn('buddyMeet', 'Treffen wie früher', 'Bolzplatz und Pizza', () => `Ihr redet über alte Zeiten. ${b.name} kennt dich besser als jeder andere.` + mod({ form: 2 }) + relChip(b, 12))}
        ${b.job ? '' : pBtn('buddyJob', 'Job anbieten', `als Fahrer oder Assistent · ${money(0.04)}/Jahr`, () => { b.job = true; return `${b.name} arbeitet jetzt für dich und ist immer an deiner Seite.` + mod({ money: -0.04, form: 1 }) + relChip(b, 20); })}
      </div>
    </div>`;
}

// ---------- Tagesherausforderung ----------
const DAILY_KEY = 'fussballkarriere-tageschallenge';
function dateKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function seeded(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
const DAILY_GOALS = [
  { id: 'title23', text: 'Gewinne bis zum Alter von 23 einen Titel', test: () => S.titles.length > 0 && S.player.age <= 24 },
  { id: 'goals150', text: 'Schieße in deiner Karriere 150 Tore', test: () => totals().goals >= 150 },
  { id: 'caps30', text: 'Bestreite 30 Länderspiele', test: () => S.player.caps >= 30 },
  { id: 'rating88', text: 'Erreiche Stärke 88', test: () => S.peak >= 88 },
  { id: 'cl', text: 'Gewinne die Champions League', test: () => S.titles.some(isCLTitle) },
  { id: 'money50', text: 'Besitze 50 Mio. €', test: () => S.money >= 50 },
  { id: 'clubs4', text: 'Spiele für 4 verschiedene Vereine und gewinne einen Titel', test: () => S.clubsPlayed.length >= 4 && S.titles.length > 0 },
];
function dailyChallenge() {
  const key = dateKey();
  const rnd = seeded(key);
  const pickR = arr => arr[Math.floor(rnd() * arr.length)];
  const nat = pickR(NATIONS.filter(n => n.str >= 72));
  const pos = pickR(Object.keys(POSITIONS).filter(k => !POSITIONS[k].retro));
  const allClubs = LEAGUES.flatMap(L => L.clubs.filter(([, s]) => s >= 60 && s <= 72).map(([n]) => n));
  return { date: key, nation: nat.name, pos, club: pickR(allClubs), goal: pickR(DAILY_GOALS) };
}
function dailyDone() { try { return (JSON.parse(localStorage.getItem(DAILY_KEY) || '{}'))[dateKey()]; } catch (e) { return false; } }
function startDaily() {
  const d = dailyChallenge();
  S = { phase: 'create', daily: d };
}
function applyDaily(daily) {
  S.daily = { date: daily.date, goalId: daily.goal.id, text: daily.goal.text, done: false };
  S.academyOffers = [daily.club];
}
function checkDaily() {
  if (!S || !S.daily || S.daily.done) return;
  const g = DAILY_GOALS.find(x => x.id === S.daily.goalId);
  if (!g || !g.test()) return;
  S.daily.done = true;
  try {
    const all = JSON.parse(localStorage.getItem(DAILY_KEY) || '{}');
    all[S.daily.date] = true;
    localStorage.setItem(DAILY_KEY, JSON.stringify(all));
  } catch (e) { /* ignorieren */ }
  toast(`🎯 Tagesherausforderung geschafft: ${S.daily.text}!`);
  queueFx('fanfare', 'confetti');
}
function renderDailyCard() {
  const d = dailyChallenge();
  return `
  <section class="card daily">
    <h2>🎯 Herausforderung des Tages</h2>
    <p><b>${esc(d.goal.text)}</b></p>
    <p class="muted">Start: ${esc(POSITIONS[d.pos].name)} aus ${esc(d.nation)} in der Jugend von ${esc(d.club)}. Jeden Tag gibt es eine neue Herausforderung.</p>
    ${dailyDone() ? '<p class="up">✅ Heute schon geschafft!</p>' : ''}
    <div class="actions">${btn('Herausforderung starten', () => { pendingSlot = SLOT_COUNT; startDaily(); render(); }, 'primary')}</div>
    <p class="muted small">Die Herausforderung nutzt Spielstand ${SLOT_COUNT}.</p>
  </section>`;
}

// ---------- Schlagzeilen ----------
function setHeadline(text) { S.headline = text; }
function seasonHeadline(res) {
  const ln = lastName();
  const L = clubLeague(res.club);
  if (res.lines.some(l => l.startsWith('🚨 Positiver Dopingtest'))) return `DOPING-SKANDAL! ${ln} ERWISCHT`;
  if (res.awards.includes("Ballon d'Or")) return `${ln} IST DER BESTE FUSSBALLER DER WELT!`;
  if (res.titles.includes(L.champion)) return `${ln} & CO. SIND ${L.champion.toUpperCase()}!`;
  if (res.titles.length) return `TITEL-JUBEL! ${ln} HOLT ${res.titles[0].toUpperCase()}`;
  if (res.lines.some(l => l.startsWith('⬇️'))) return `ABSTIEG! ${res.club.toUpperCase()} IN TRÄNEN`;
  if (res.lines.some(l => l.startsWith('⬆️'))) return `AUFSTIEG! ${res.club.toUpperCase()} FEIERT DIE GANZE NACHT`;
  if (res.goals >= 25) return `${ln} TRIFFT UND TRIFFT – ${res.goals} SAISONTORE!`;
  if (res.note !== null && res.note >= 3.9) return `KRISE! WAS IST NUR MIT ${ln} LOS?`;
  if (res.ratingAfter - res.ratingBefore >= 5) return `SHOOTINGSTAR ${ln}! DIE GANZE LIGA STAUNT`;
  return null;
}
function renderHeadline() {
  if (!S.headline) return '';
  return `<aside class="newspaper"><div class="paper">SPORT-EXPRESS · ${seasonLabel(S.year)}</div><div class="headline">${esc(S.headline)}</div></aside>`;
}

// ---------- Saison-Rückblick (Animation) ----------
function animateRecap() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const dec = el.dataset.dec ? parseInt(el.dataset.dec, 10) : 0;
    const start = performance.now();
    const fmt = v => (dec ? v.toFixed(dec).replace('.', ',') : String(Math.round(v)));
    (function step(t) {
      const k = Math.min(1, (t - start) / 1100);
      el.textContent = fmt(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(target);
    })(start);
  });
  document.querySelectorAll('.recap li, .recap .stats > div').forEach((el, i) => { el.style.animationDelay = `${0.08 * i}s`; el.classList.add('pop'); });
}

// ---------- Schnellmodus ----------
function autoSeason() {
  if (focusOf() === 'recovery') S.player.form = clamp(S.player.form + 2, -10, 10);
  nextStep();
  let guard = 0;
  while (S.phase === 'season' && guard++ < 50) {
    const c = S.current;
    if (c.type === 'event') {
      const ev = EVENTS.find(e => e.id === c.id);
      const i = randInt(0, ev.options.length - 1);
      c.result = ev.options[i].run(); c.chosen = i;
      S.season.autoLog = S.season.autoLog || [];
      S.season.autoLog.push(`${ev.title}: ${ev.options[i].label}`);
    } else if (c.type === 'rehab') {
      while (!c.result) rehabStep(REHAB_CHOICES[1]);
    } else if (!c.result) {
      let best = 0;
      c.options.forEach((o, i) => { if ((o.p || 0.33) > (c.options[best].p || 0.33)) best = i; });
      resolveMatch(best);
    }
    S.season.step++; S.current = null; nextStep();
  }
}

// ---------- Rekorde über alle Karrieren ----------
const REC_KEY = 'fussballkarriere-rekorde';
const RECORDS = [
  ['goalsSeason', 'Meiste Tore in einer Saison', v => `${v} Tore`],
  ['assistsSeason', 'Meiste Vorlagen in einer Saison', v => `${v} Vorlagen`],
  ['cleanSheets', 'Meiste Spiele zu null in einer Saison', v => `${v}× zu null`],
  ['goalsCareer', 'Meiste Karrieretore', v => `${v} Tore`],
  ['assistsCareer', 'Meiste Karrierevorlagen', v => `${v} Vorlagen`],
  ['games', 'Meiste Pflichtspiele', v => `${v} Spiele`],
  ['titles', 'Meiste Titel', v => `${v} Titel`],
  ['cl', 'Meiste Champions-League-Siege', v => `${v}×`],
  ['ballon', "Meiste Ballon d'Ors", v => `${v}×`],
  ['youngBallon', "Jüngster Ballon-d'Or-Sieger", v => `${v} Jahre`, true],
  ['peak', 'Höchste Stärke', v => `${v}`],
  ['caps', 'Meiste Länderspiele', v => `${v} Spiele`],
  ['intGoals', 'Meiste Länderspieltore', v => `${v} Tore`],
  ['derbyWins', 'Meiste Derbysiege', v => `${v} Siege`],
  ['finalHattricks', 'Meiste Finale mit Hattrick', v => `${v}×`],
  ['totm', 'Meiste Tore des Monats', v => `${v}×`],
  ['money', 'Größtes Vermögen', v => money(v)],
  ['followers', 'Meiste Follower', v => fmtFollowers(v)],
  ['seasons', 'Längste Karriere', v => `${v} Profisaisons`],
];
// Der 1990-Modus hat ein eigenes Rekordbuch
const recKey = era => (era ? `${REC_KEY}-${era}` : REC_KEY);
function loadRecords(era = null) { try { return JSON.parse(localStorage.getItem(recKey(era)) || '{}'); } catch (e) { return {}; } }
function saveRecords(rec, era = null) { try { localStorage.setItem(recKey(era), JSON.stringify(rec)); } catch (e) { /* ignorieren */ } }
// Trägt Werte ein, die einen Rekord brechen. Gibt den Namen eines gebrochenen fremden Rekords zurück.
function offerRecords(rec, vals, who) {
  let broken = null;
  for (const [k, label, , lower] of RECORDS) {
    const v = vals[k];
    if (v === undefined || !v) continue;
    const old = rec[k];
    if (!old || (lower ? v < old.v : v > old.v)) {
      if (old && old.who.split(' (')[0] !== who.split(' (')[0]) broken = label;
      rec[k] = { v, who };
    }
  }
  return broken;
}
const clCount = titles => (titles || []).filter(isCLTitle).length;
function updateRecords(res) {
  const era = S.era || null;
  const rec = loadRecords(era);
  const t = totals();
  const h = res ? S.history[S.history.length - 1] : null;
  const vals = {
    goalsSeason: res ? res.goals : 0, goalsCareer: t.goals, assistsCareer: t.assists, games: t.games, titles: S.titles.length, peak: S.peak, caps: S.player.caps,
    intGoals: S.player.intGoals || 0, cl: clCount(S.titles), derbyWins: S.derbyStats ? S.derbyStats.w : 0, finalHattricks: S.finalHattricks || 0,
    money: S.money, ballon: S.awards.filter(a => a.startsWith("Ballon d'Or")).length,
    followers: S.social ? S.social.followers : 0, seasons: t.seasons,
    totm: S.awards.filter(a => a.startsWith('Tor des Monats')).length,
  };
  if (h && !h.youth) { vals.assistsSeason = h.assists; vals.cleanSheets = h.cleanSheets || 0; }
  if (res && res.awards.includes("Ballon d'Or")) vals.youngBallon = res.age;
  const broken = offerRecords(rec, vals, `${S.player.name} (${seasonLabel(S.year)})`);
  saveRecords(rec, era);
  if (broken) toast(`📈 Neuer Rekord: ${broken}!`);
}
// Alte Karrieren aus der Ruhmeshalle nachtragen (die Rekordliste gibt es noch nicht so lange)
function seedRecordsFromHof(rec, era = null) {
  if (typeof loadHallOfFame !== 'function') return;
  for (const e of loadHallOfFame().filter(x => (x.era || null) === era)) {
    offerRecords(rec, {
      goalsCareer: e.goals, assistsCareer: e.assists, games: e.games, titles: e.titles, peak: e.peak, caps: e.caps, intGoals: e.intGoals,
      cl: clCount(e.titleList), ballon: e.ballon, money: e.money, derbyWins: e.derbyWins, finalHattricks: e.finalHattricks,
    }, e.name);
  }
}
function renderRecords(era = null) {
  const rec = loadRecords(era);
  seedRecordsFromHof(rec, era);
  saveRecords(rec, era);
  const rows = RECORDS.filter(([k]) => rec[k]);
  if (!rows.length) return era ? `<section class="card"><details><summary>📖 Rekordbuch ${era} · noch keine Rekorde</summary></details></section>` : '';
  return `
  <section class="card">
    <details><summary>📖 Rekordbuch${era ? ` ${era}` : ''} · ${rows.length} Rekorde</summary>
      <p class="muted small">Deine Bestwerte über alle ${era ? `${era}er-` : ''}Karrieren. Wer knackt den Rekord?</p>
      <ul class="facts">${rows.map(([k, label, f]) => `<li><span>${esc(era === '1990' && k === 'followers' ? 'Größte Fangemeinde' : label)}</span><b>${esc(f(rec[k].v))}<small class="sub">${esc(rec[k].who)}</small></b></li>`).join('')}</ul>
    </details>
  </section>`;
}

// ---------- Saison-Rückblick im Video-Stil ----------
const RECAP_MS = 3400;
let recap = null;

function recapSlides() {
  const r = S.seasonEnd;
  const gk = S.player.pos === 'TW';
  const diff = r.ratingAfter - r.ratingBefore;
  const slides = [];
  slides.push({
    cls: 'intro',
    html: `<div class="rc-kicker">Saison-Rückblick</div><div class="rc-big">${seasonLabel(r.year)}</div>
      <div class="rc-club">${crest(r.club)}<span>${esc(r.club)}</span></div><div class="rc-sub">${esc(r.league)} · ${esc(r.role)}</div>`,
  });
  slides.push({
    cls: 'stats',
    html: `<div class="rc-kicker">Deine Zahlen</div>
      <div class="rc-stats">
        <div><b data-rc="${r.games}">0</b><span>Spiele</span></div>
        <div><b data-rc="${r.goals}">0</b><span>Tore</span></div>
        <div><b data-rc="${gk ? r.cleanSheets : r.assists}">0</b><span>${gk ? 'Zu null' : 'Vorlagen'}</span></div>
      </div>
      ${r.note !== null ? `<div class="rc-sub">Durchschnittsnote ${fmt2(r.note)}</div>` : ''}`,
  });
  const moments = [...(r.scenes || []), ...(r.milestones || []).map(m => `🎖️ ${m}`)].slice(0, 4);
  if (moments.length) {
    slides.push({
      cls: 'moments',
      html: `<div class="rc-kicker">Deine Momente</div><ul class="rc-list">${moments.map(m => `<li>${esc(m)}</li>`).join('')}</ul>`,
    });
  }
  if (r.role !== 'U19') {
    const drama = S.season && S.season.drama && S.season.drama.won !== undefined
      ? `<div class="rc-sub">${S.season.drama.won ? '🔥 Am letzten Spieltag hast du alles entschieden!' : '💔 Der letzte Spieltag ging leider schief.'}</div>` : '';
    slides.push({
      cls: 'table',
      html: `<div class="rc-kicker">${esc(r.league)}</div><div class="rc-big">Platz ${r.pos}</div><div class="rc-sub">von ${r.teams} Mannschaften</div>${drama}`,
    });
  }
  const trophies = [...r.titles.map(t => `🏆 ${t}`), ...r.awards.map(a => `⭐ ${a}`)];
  slides.push(trophies.length
    ? { cls: 'trophy', fx: ['fanfare', 'confetti'], html: `<div class="rc-kicker">Titel & Auszeichnungen</div><ul class="rc-list big">${trophies.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` }
    : { cls: 'trophy', html: `<div class="rc-kicker">Titel</div><div class="rc-big small">Diesmal kein Pokal</div><div class="rc-sub">Nächste Saison greifst du wieder an!</div>` });
  if (S.headline) {
    slides.push({ cls: 'news', html: `<div class="newspaper rc-paper"><div class="paper">SPORT-EXPRESS · ${seasonLabel(r.year)}</div><div class="headline">${esc(S.headline)}</div></div>` });
  }
  slides.push({
    cls: 'outro',
    html: `<div class="rc-kicker">Deine Stärke</div>
      <div class="rc-rating"><span>${r.ratingBefore}</span><i>→</i><b>${r.ratingAfter}</b></div>
      <div class="rc-sub ${diff >= 0 ? 'up' : 'down'}">${diff > 0 ? `+${diff} – du wirst immer besser!` : diff < 0 ? `${diff} – du musst wieder angreifen.` : 'Gleich geblieben.'}</div>`,
  });
  return slides;
}

function openRecap() {
  closeRecap();
  const slides = recapSlides();
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div');
  el.className = 'recap-overlay';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Saison-Rückblick');
  el.innerHTML = `
    <div class="rc-bars">${slides.map(() => '<span><i></i></span>').join('')}</div>
    <button class="rc-close" type="button" aria-label="Rückblick schließen">✕</button>
    <div class="rc-stage"></div>
    <div class="rc-nav"><button class="rc-prev" type="button" aria-label="Zurück">‹</button><button class="rc-pause" type="button">${reduced ? '▶' : '❚❚'}</button><button class="rc-next" type="button" aria-label="Weiter">›</button></div>`;
  document.body.appendChild(el);
  recap = { el, slides, i: -1, timer: null, paused: reduced };
  el.querySelector('.rc-close').addEventListener('click', closeRecap);
  el.querySelector('.rc-next').addEventListener('click', () => showSlide(recap.i + 1));
  el.querySelector('.rc-prev').addEventListener('click', () => showSlide(Math.max(0, recap.i - 1)));
  el.querySelector('.rc-pause').addEventListener('click', togglePause);
  el.querySelector('.rc-stage').addEventListener('click', e => {
    const rect = e.currentTarget.getBoundingClientRect();
    showSlide(e.clientX < rect.left + rect.width / 3 ? Math.max(0, recap.i - 1) : recap.i + 1);
  });
  document.addEventListener('keydown', recapKeys);
  showSlide(0);
}

function recapKeys(e) {
  if (!recap) return;
  if (e.key === 'Escape') closeRecap();
  else if (e.key === 'ArrowRight') showSlide(recap.i + 1);
  else if (e.key === 'ArrowLeft') showSlide(Math.max(0, recap.i - 1));
}

function showSlide(i) {
  if (!recap) return;
  if (i >= recap.slides.length) { closeRecap(); return; }
  clearTimeout(recap.timer);
  recap.i = i;
  const s = recap.slides[i];
  const stage = recap.el.querySelector('.rc-stage');
  stage.innerHTML = `<div class="rc-slide rcs-${s.cls}">${s.html}</div>`;
  recap.el.querySelectorAll('.rc-bars span').forEach((b, k) => {
    b.className = k < i ? 'done' : k === i ? (recap.paused ? 'now paused' : 'now') : '';
    b.style.setProperty('--dur', `${RECAP_MS}ms`);
  });
  stage.querySelectorAll('[data-rc]').forEach(n => {
    const target = parseInt(n.dataset.rc, 10);
    if (recap.paused) { n.textContent = target; return; }
    const start = performance.now();
    (function step(t) {
      const k = Math.min(1, (t - start) / 1200);
      n.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && recap) requestAnimationFrame(step);
    })(start);
  });
  if (s.fx) { queueFx(...s.fx); flushFx(); } else playSound(i === 0 ? 'whistle' : 'chime');
  if (!recap.paused) recap.timer = setTimeout(() => showSlide(i + 1), RECAP_MS);
}

function togglePause() {
  if (!recap) return;
  recap.paused = !recap.paused;
  recap.el.querySelector('.rc-pause').textContent = recap.paused ? '▶' : '❚❚';
  showSlide(recap.i);
}

function closeRecap() {
  if (!recap) return;
  clearTimeout(recap.timer);
  recap.el.remove();
  document.removeEventListener('keydown', recapKeys);
  recap = null;
}

// ---------- Easter Egg: Humpty Dumpty in der Saison 2036/37 ----------
const HUMPTY_SVG = `<svg viewBox="0 0 64 72" width="64" height="72" aria-hidden="true">
  <rect x="2" y="44" width="60" height="26" rx="2" fill="#b5523b"/>
  <g stroke="#7d3424" stroke-width="1.4">
    <line x1="2" y1="52.5" x2="62" y2="52.5"/><line x1="2" y1="61" x2="62" y2="61"/>
    <line x1="16" y1="44" x2="16" y2="52.5"/><line x1="36" y1="44" x2="36" y2="52.5"/><line x1="54" y1="44" x2="54" y2="52.5"/>
    <line x1="8" y1="52.5" x2="8" y2="61"/><line x1="26" y1="52.5" x2="26" y2="61"/><line x1="46" y1="52.5" x2="46" y2="61"/>
    <line x1="16" y1="61" x2="16" y2="70"/><line x1="36" y1="61" x2="36" y2="70"/><line x1="54" y1="61" x2="54" y2="70"/>
  </g>
  <g class="hd-egg">
    <path d="M25 42 q-1 9 -3 12" stroke="#2a3d8f" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M39 42 q1 9 3 12" stroke="#2a3d8f" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="21" cy="56" rx="4" ry="2.4" fill="#222"/><ellipse cx="43" cy="56" rx="4" ry="2.4" fill="#222"/>
    <ellipse cx="32" cy="26" rx="15" ry="19" fill="#fbf3dc" stroke="#d9c79a" stroke-width="1.2"/>
    <path d="M17.6 31 Q32 35 46.4 31 L46 35 Q32 39 18 35 Z" fill="#2a3d8f"/>
    <path d="M28 33 l-5 -3 v6 z M36 33 l5 -3 v6 z" fill="#d6332b"/><circle cx="32" cy="33" r="1.8" fill="#d6332b"/>
    <path d="M18 30 q-6 4 -5 10" stroke="#fbf3dc" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M46 30 q6 4 5 10" stroke="#fbf3dc" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="27" cy="20" rx="2" ry="2.6" fill="#222"/><ellipse cx="37" cy="20" rx="2" ry="2.6" fill="#222"/>
    <circle cx="27.6" cy="19.2" r=".7" fill="#fff"/><circle cx="37.6" cy="19.2" r=".7" fill="#fff"/>
    <path d="M24 15.5 q3 -2 5 0 M35 15.5 q3 -2 5 0" stroke="#7a5a2a" stroke-width="1" fill="none"/>
    <path d="M26 25.5 q6 5 12 0" stroke="#222" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="23" cy="24" r="1.8" fill="#f2a7a0" opacity=".7"/><circle cx="41" cy="24" r="1.8" fill="#f2a7a0" opacity=".7"/>
  </g>
  <g class="hd-broken">
    <ellipse cx="32" cy="64" rx="13" ry="4.5" fill="#ffd23f"/><ellipse cx="32" cy="63.5" rx="5" ry="2.6" fill="#f5a300"/>
    <path d="M14 66 q1 -9 8 -10 l-2 4 3 1 -2 4 3 1 z" fill="#fbf3dc" stroke="#d9c79a" stroke-width="1"/>
    <path d="M50 66 q-1 -9 -8 -10 l2 4 -3 1 2 4 -3 1 z" fill="#fbf3dc" stroke="#d9c79a" stroke-width="1"/>
  </g>
</svg>`;

// Sitzt nur in der Saison 2036/37 unten rechts; antippen lässt ihn von der Mauer fallen
function updateHumpty() {
  let el = document.getElementById('humpty');
  const show = !!(S && S.player && S.year === 2036 && S.phase !== 'create');
  if (!show) { if (el) el.remove(); return; }
  if (el) return;
  el = document.createElement('button');
  el.id = 'humpty';
  el.type = 'button';
  el.title = 'Humpty Dumpty sat on a wall …';
  el.setAttribute('aria-label', 'Humpty Dumpty');
  el.innerHTML = HUMPTY_SVG;
  el.addEventListener('click', () => {
    if (el.classList.contains('falling') || el.classList.contains('broken')) return;
    el.classList.add('falling');
    setTimeout(() => { el.classList.remove('falling'); el.classList.add('broken'); }, 700);
    setTimeout(() => el.classList.remove('broken'), 3200);
  });
  document.body.append(el);
}
