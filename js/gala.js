'use strict';

// Ballon-d'Or-Gala live, Videospiel-Wertung, Weihnachten und Silvester, Medizincheck beim Wechsel

// ---------- Ballon-d'Or-Gala ----------
function makeGala(place, winner) {
  const rival = S.rival && S.rival.name;
  const stars = (S.bdStars || []).slice().sort((a, b) => (b.score || 0) - (a.score || 0)).map(s => s.name);
  const pool = [...stars, rival, randomName(), randomName()].filter((x, i, a) => x && a.indexOf(x) === i && x !== winner);
  const top = [];
  if (place === 1) top.push(S.player.name);
  else top.push(winner || pool.shift());
  while (top.length < 3) {
    if (place === top.length + 1) top.push(S.player.name);
    else top.push(pool.shift() || randomName());
  }
  // Enthüllt wird von Platz 3 bis Platz 1
  return { place, order: top.slice().reverse(), shown: 0, speech: null, done: false };
}

const GALA_SPEECHES = [
  { label: 'Der Familie danken', run: () => (life().partner ? `„Ohne ${life().partner.name} wäre ich nichts.“ ` : '„Mama, Papa – das ist für euch.“ ') + 'Im Saal werden Taschentücher gezückt.' + mod({ popularity: 3, rel: 10 }) },
  { label: 'Der Mannschaft danken', run: () => '„Fußball ist ein Mannschaftssport. Dieser Preis gehört uns allen.“ Deine Mitspieler jubeln vor den Fernsehern.' + mod({ trust: 6, popularity: 2 }) },
  { label: 'Seitenhieb gegen den Rivalen', run: () => chance(0.5)
    ? `„Ich hoffe, ${S.rival ? S.rival.name : 'mein ewiger Konkurrent'} schaut zu.“ Der Saal lacht, das Internet feiert dich.` + mod({ popularity: 5 })
    : `„Manche brauchen eben mehr Glück.“ Buhrufe im Saal – das kam arrogant rüber.` + mod({ popularity: -4 }) },
];

function galaNext() {
  const g = S.seasonEnd.gala;
  g.shown++;
  if (g.shown === 3) {
    if (g.place === 1) { queueFx('fanfare', 'confetti'); addPhoto('🏅', "Ballon-d'Or-Gala in Paris – der Sieg"); }
    else queueFx('sad');
  }
}

function renderGala(g) {
  const shown = g.order.slice(0, g.shown);
  const all = g.shown >= 3;
  const me = S.player.name;
  const list = `<ol class="gala-list">${g.order.map((n, i) => {
    const rank = 3 - i;
    return i < g.shown
      ? `<li class="${n === me ? 'me' : ''} ${rank === 1 ? 'first' : ''}"><span>Platz ${rank}</span><b>${esc(n)}${n === me ? ' (du)' : ''}</b></li>`
      : `<li class="hidden"><span>Platz ${rank}</span><b>✉️ ?</b></li>`;
  }).join('')}</ol>`;
  let action;
  if (!all) action = btn(g.shown === 0 ? 'Den ersten Umschlag öffnen' : g.shown === 1 ? 'Platz 2 enthüllen' : 'Und der Ballon d\'Or geht an …', () => { galaNext(); render(true); }, 'primary');
  else if (g.place === 1 && !g.speech) action = `<p><b>Du gehst auf die Bühne. Was sagst du in deiner Rede?</b></p><div class="choices">${GALA_SPEECHES.map((sp, i) => btn(sp.label, () => { g.speech = GALA_SPEECHES[i].run(); render(true); })).join('')}</div>`;
  else if (g.place !== 1 && !g.speech) action = `<div class="choices">${btn('Applaudieren', () => { g.speech = 'Du stehst auf und applaudierst. Fair – die Kameras fangen es ein.' + mod({ popularity: 2 }); render(true); })}${btn('Wütend die Gala verlassen', () => { g.speech = 'Du verlässt den Saal noch vor dem Dessert. Die Schlagzeilen am nächsten Morgen sind nicht nett.' + mod({ popularity: -3, form: 1 }); render(true); })}</div>`;
  else action = `<div class="result"><p>${g.speech}</p></div><div class="actions">${btn('Weiter zur Saisonbilanz', () => { g.done = true; render(); }, 'primary')}</div>`;
  return `
  <section class="card gala">
    <div class="gala-head"><small>PARIS · THÉÂTRE DU CHÂTELET</small><h2>🏅 Die Ballon-d'Or-Gala</h2>
      <p>Smoking, Blitzlichtgewitter, die Stars der Fußballwelt. ${g.place > 3 ? `Du bist nominiert und landest auf Platz ${g.place}. Jetzt werden die ersten drei enthüllt.` : 'Du bist unter den letzten drei!'}</p></div>
    ${list}
    ${all && shown[2] === me ? '<p class="gala-win">🎉 DU BIST DER BESTE FUSSBALLER DER WELT!</p>' : ''}
    ${action}
  </section>`;
}

// ---------- Videospiel-Wertung ----------
function videoGameRating() {
  const p = S.player;
  const h = S.history[S.history.length - 1];
  const form = h && h.note !== null && h.note !== undefined ? (3 - h.note) * 1.5 : 0;
  const r = clamp(Math.round(p.rating + (p.popularity - 50) / 25 + form), 40, 99);
  const old = S.vg ? S.vg.rating : null;
  // Sonderkarte für die Erfolge der letzten Saison (inklusive Turnier im Sommer davor)
  const last = `(${seasonLabel(S.year - 1)})`;
  const ballon = S.awards.some(a => a.endsWith(last) && a.startsWith("Ballon d'Or"));
  const toty = S.awards.some(a => a.endsWith(last) && a.startsWith('Spieler der Saison'));
  const rttf = S.titles.some(t => t.endsWith(last) && isCLTitle(t));
  const el = S.titles.some(t => t.endsWith(last) && /^(Europa[- ]League|UEFA-Pokal|Europa-Star-League|Copa-Cóndor)-Sieger/.test(t));
  const ecl = S.titles.some(t => t.endsWith(last) && /^(Conference[- ]League-Sieger|Europapokalsieger der Pokalsieger|Orbit-League-Sieger|Weltraum-Champions-League-Sieger)/.test(t));
  const afc = S.titles.some(t => t.endsWith(last) && /^AFC[- ]Champions[- ]League/.test(t));
  // Turniere mit der Nationalmannschaft werden mit der Jahreszahl des Sommers gespeichert (z. B. „Weltmeister 2034“)
  const wm = S.titles.includes(`Weltmeister ${S.year}`);
  const cont = S.titles.find(t => t.endsWith(` ${S.year}`) && /^(Europameister|Copa-América-Sieger|Afrikameister|Asienmeister|Gold-Cup-Sieger) /.test(t));
  // Meister geworden: Karte im Stil der jeweiligen Liga
  const champ = LEAGUES.find(l => S.titles.some(t => t === `${l.champion} ${last}`));
  // Pokalsieger: Karte in den Landesfarben des Pokals
  const cupL = LEAGUES.find(l => S.titles.includes(`${l.cup}-Sieger ${last}`));
  const special = wm ? 'wm' : ballon ? 'ballon' : cont ? (cont.startsWith('Europameister') ? 'euro' : 'cont') : toty ? 'toty' : rttf ? 'rttf' : afc ? 'rttf-afc' : el ? 'rttf-el' : ecl ? 'rttf-ecl' : champ ? 'potm' : cupL ? 'cup' : null;
  const bonus = { wm: 3, ballon: 3, euro: 2, cont: 2, toty: 2, rttf: 2, 'rttf-afc': 2, 'rttf-el': 2, 'rttf-ecl': 1, potm: 1, cup: 1 }[special] || 0;
  S.vg = { rating: Math.min(99, r + bonus), base: r, special, contTitle: cont ? cont.replace(/ \d{4}$/, '') : null, league: champ ? champ.id : special === 'cup' ? cupL.country : null, leagueName: champ ? champ.name : special === 'cup' ? cupL.cup : null,
    year: S.year, old, reacted: false, title: `KICK ${String((S.year + 1) % 100).padStart(2, '0')}`, ...(isRetro() ? { retro: true } : {}), ...(isFuture() ? { future: true } : {}) };
  // Sonderkarten im Karten-Album sammeln
  if (special) {
    S.cardAlbum = (S.cardAlbum || []).filter(c => c.year !== S.year || c.special === 'icon');
    S.cardAlbum.push({ special, rating: S.vg.rating, year: S.year, league: S.vg.league, leagueName: S.vg.leagueName, contTitle: S.vg.contTitle, pos: S.player.pos, ...(isRetro() ? { retro: true } : {}), ...(isFuture() ? { future: true } : {}) });
  }
}

const VG_SPECIAL = {
  icon: { label: 'IKONE', text: 'Eine Legende des Fußballs.' },
  wm: { label: 'WELTMEISTER', text: 'Für den WM-Titel bekommst du die Weltmeister-Karte – mit +3 auf deine Wertung!' },
  cont: { label: 'KONTINENTALMEISTER', text: 'Für den Titel mit der Nationalmannschaft bekommst du die Kontinental-Karte – mit +2 auf deine Wertung!' },
  euro: { label: 'TURNIERSIEGER', text: 'Für den Titel mit der Nationalmannschaft bekommst du die Turnier-Karte – mit +2 auf deine Wertung!' },
  ballon: { label: "BALLON D'OR", text: "Für den Ballon d'Or bekommst du die goldene Diamant-Karte – mit +3 auf deine Wertung!" },
  toty: { label: 'TEAM DES JAHRES', text: 'Als Spieler der Saison bekommst du eine Sonderkarte im Team des Jahres – mit +2 auf deine Wertung!' },
  rttf: { label: 'WEG INS FINALE', text: 'Für den Champions-League-Sieg bekommst du eine Sonderkarte „Weg ins Finale“ – mit +2 auf deine Wertung!' },
  'rttf-afc': { label: 'WEG INS FINALE', text: 'Für den Sieg in der AFC Champions League bekommst du die Sonderkarte „Weg ins Finale“ – mit +2 auf deine Wertung!' },
  'rttf-el': { label: 'WEG INS FINALE', text: 'Für den Europa-League-Sieg bekommst du die Sonderkarte „Weg ins Finale“ der Europa League – mit +2 auf deine Wertung!' },
  'rttf-ecl': { label: 'WEG INS FINALE', text: 'Für den Conference-League-Sieg bekommst du die Sonderkarte „Weg ins Finale“ der Conference League – mit +1 auf deine Wertung!' },
  cup: { label: 'POKALSIEGER', text: 'Für den Pokalsieg bekommst du die silberne Pokalsieger-Karte – mit +1 auf deine Wertung!' },
  potm: { label: 'SPIELER DES MONATS', text: 'Für die Meisterschaft bekommst du eine Sonderkarte „Spieler des Monats“ deiner Liga – mit +1 auf deine Wertung!' },
};
// Ligen mit eigenem Kartendesign, alle anderen bekommen ein neutrales Meister-Design
const POTM_LEAGUES = ['bl', 'bl2', 'pl', 'laliga', 'seriea', 'ligue1'];
// Pokale mit eigener Schärpe in Landesfarben, alle anderen bekommen eine neutrale
const CUP_COUNTRIES = ['de', 'en', 'es', 'it', 'fr'];
const CUP_TROPHY = '<svg class="vg-cup-trophy" viewBox="0 0 40 48"><path d="M10 4h20v4h6c0 8-3 13-8 14-1 4-4 7-7 8v6h6v4H13v-4h6v-6c-3-1-6-4-7-8-5-1-8-6-8-14h6zm-2 8c1 4 2 6 4 7-1-2-1-4-1-7zm24 0h-3c0 3 0 5-1 7 2-1 3-3 4-7z"/></svg>';

// Sternenball als Wasserzeichen der Champions-League-Karte: Sterne in drei Ringen wie eine Kugel
const CL_STARBALL = [[0, 1], [0.55, 6], [0.95, 10]].flatMap(([r, n]) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2 + (r > 0.9 ? 0.3 : 0);
  const x = 50 + Math.cos(a) * r * 42, y = 50 + Math.sin(a) * r * 42 * 0.92;
  return `<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;transform:translate(-50%,-50%) scale(${(1 - r * 0.35).toFixed(2)})">★</i>`;
})).join('');

// Kleine Karte im Videospiel-Stil
function vgCard(v) {
  // Im 1990-Modus Karten im 90er-Stil
  if (v.retro || (v.retro === undefined && isRetro())) return retroCard(v);
  // Im 2100-Modus futuristische Karten
  if (v.future || (v.future === undefined && !v.retro && isFuture())) return futureCard(v);
  const sp = v.special;
  const cls = sp === 'cup' ? `cup cup-${CUP_COUNTRIES.includes(v.league) ? v.league : 'other'}` : sp === 'potm' ? `potm potm-${POTM_LEAGUES.includes(v.league) ? v.league : 'other'}` : sp && sp.startsWith('rttf-') ? `rttf ${sp}` : sp || 'base';
  return `<div class="vg-card ${cls}">
    ${sp === 'wm' ? '<span class="vg-wm-swirl"></span><span class="vg-wm-cup">🏆</span><span class="vg-wm-band"></span><span class="vg-wm-star">★</span><span class="vg-sparkle">✦</span><span class="vg-sparkle s2">✦</span><span class="vg-sparkle s3">✦</span>' : sp === 'euro' ? `<span class="vg-euro-ring">${Array.from({ length: 12 }, (_, i) => `<i style="transform:rotate(${i * 30}deg) translateY(-22px)">★</i>`).join('')}</span><span class="vg-euro-band"></span>` : sp === 'cont' ? '<span class="vg-cont-sun"></span><span class="vg-cont-band"></span>' : ''}
    ${sp === 'ballon' ? '<span class="vg-ballon-facets"></span><span class="vg-gem">💎</span><span class="vg-gem s2">💎</span><span class="vg-gem s3">💎</span>' : sp === 'toty' ? '<span class="vg-toty-sky"></span><span class="vg-toty-frame"></span><span class="vg-toty-xi">XI</span><span class="vg-sparkle">✦</span><span class="vg-sparkle s2">✦</span>' : sp === 'rttf' ? `<span class="vg-comp">CHAMPIONS LEAGUE</span><span class="vg-cl-streaks"></span><span class="vg-cl-starball">${CL_STARBALL}</span>`
      : sp === 'rttf-afc' ? '<span class="vg-comp">AFC CHAMPIONS LEAGUE</span><span class="vg-afc-sun"></span><span class="vg-afc-rays"></span>'
      : sp === 'rttf-el' ? '<span class="vg-comp">EUROPA LEAGUE</span><span class="vg-el-lines"></span>'
      : sp === 'rttf-ecl' ? '<span class="vg-comp">CONFERENCE LEAGUE</span><span class="vg-ecl-frame"></span><span class="vg-ecl-diamonds"></span>' : ''}
    ${sp === 'icon' ? '<span class="vg-icon-glow"></span><span class="vg-icon-crown">👑</span><span class="vg-icon-star l">✦</span><span class="vg-icon-star r">✦</span>' : ''}
    ${sp === 'cup' ? `<span class="vg-league">${esc(v.leagueName || 'Pokal')}</span>${CUP_TROPHY}<span class="vg-cup-sash"></span>` : ''}
    ${sp === 'potm' ? `<span class="vg-league">${esc(v.leagueName)}</span>${['bl', 'laliga'].includes(v.league) ? '<span class="vg-potm-pattern"></span>' : '<span class="vg-potm-shade"></span><span class="vg-potm-edge"></span>'}` : ''}
    <b>${v.rating}</b><small>${esc(v.pos || (S && S.player ? S.player.pos : ''))}</small>${sp ? `<em>${(sp === 'euro' || sp === 'cont') && v.contTitle ? esc(v.contTitle.replace(/-Sieger$/, '').toUpperCase()) : VG_SPECIAL[sp].label}</em>` : ''}</div>`;
}

function reactRating(kind) {
  const v = S.vg;
  v.reacted = true;
  if (kind === 'share') {
    addFollowers({ mul: 1.04, add: 500 });
    v.msg = 'Du postest deine Spielerkarte. Die Fans kommentieren fleißig.' + mod({ popularity: 1 });
  } else if (v.old !== null && v.rating < v.old) {
    if (chance(0.5)) { v.rating++; v.msg = 'Die Entwickler lenken ein: Mit dem nächsten Update bekommst du +1!' + mod({ popularity: 2 }); }
    else v.msg = '„Heul doch“, schreiben die Leute unter deinen Post. Die Wertung bleibt.' + mod({ popularity: -2 });
  } else v.msg = 'Du beschwerst dich – obwohl du gar nicht schlechter geworden bist. Das Internet lacht dich aus.' + mod({ popularity: -3 });
}

function renderGameRating() {
  const v = S.vg;
  if (!v || v.year !== S.year) return '';
  const d = v.old === null ? null : v.rating - v.old;
  return `
  <section class="card vgame">
    <div class="vg-row">${vgCard(v)}
      <div><b>🎮 ${esc(v.title)}: ${v.special ? 'deine Sonderkarte' : 'deine neue Wertung'}</b>
        ${v.special ? `<p class="vg-special">${VG_SPECIAL[v.special].text}</p>` : ''}
        <p>${d === null ? `Du bist zum ersten Mal im Videospiel – mit einer Wertung von ${v.rating}!` : d > 0 ? `${v.old} → ${v.rating} – ein Upgrade um ${d}!` : d < 0 ? `${v.old} → ${v.rating} – abgewertet um ${-d}.` : `Unverändert bei ${v.rating}.`}</p></div></div>
    ${v.reacted ? `<div class="result"><p>${v.msg}</p></div>` : `<div class="choices">${btn('Freuen und teilen', () => { reactRating('share'); render(true); })}${btn('Öffentlich beschweren', () => { reactRating('complain'); render(true); })}</div>`}
  </section>`;
}

// ---------- Weihnachten und Silvester ----------
const inDecember = () => S.season && S.season.step === 2;
const HOLIDAY_EVENTS = [
  {
    id: 'xmasFamily', title: 'Weihnachten',
    cond: () => inDecember(), weight: () => 5,
    text: () => 'Weihnachten steht vor der Tür. Du hast drei freie Tage – aber der Fitnesstrainer gibt dir einen Plan mit, „damit du nicht aus dem Leim gehst“.',
    options: [
      { label: 'Ab nach Hause zur Familie', run: () => { addPhoto('🎄', 'Weihnachten zu Hause'); return 'Omas Plätzchen, alte Freunde, dein Kinderzimmer. Du kommst mit vollem Herzen – und zwei Kilo mehr – zurück.' + mod({ form: 1, injuryProne: -1, rel: 5 }); } },
      { label: 'Durchtrainieren', run: () => 'Während alle Gans essen, läufst du durch den Schnee. Der Trainer ist beeindruckt.' + mod({ devBonus: 0.6, trust: 2, form: -1 }) },
      { label: 'Kurzurlaub in der Sonne', run: () => 'Strand statt Schnee. Die Fotos gefallen nicht allen Fans.' + mod({ form: 2, popularity: -1, money: -0.02 }) },
    ],
  },
  {
    id: 'xmasGifts', title: 'Geschenke für die Mannschaft',
    cond: () => inDecember() && !S.youth, weight: () => 4,
    text: () => 'Bei der Weihnachtsfeier der Mannschaft ist es Tradition, dass die Großverdiener Geschenke mitbringen.',
    options: [
      { label: 'Für alle teure Kopfhörer', run: () => 'Die Kabine liebt dich. Sogar der Zeugwart hat Tränen in den Augen.' + mod({ trust: 4, money: -Math.min(0.08, Math.max(0.01, S.money * 0.02)) }) },
      { label: 'Selbstgemachte Fotokalender', run: () => 'Zwölf Monate mit deinem Gesicht. Die Mitspieler lachen sich schlapp – und hängen ihn trotzdem auf.' + mod({ trust: 2, popularity: 1 }) },
      { label: 'Nichts mitbringen', run: () => 'Du bist der Einzige mit leeren Händen. Peinlich.' + mod({ trust: -3 }) },
    ],
  },
  {
    id: 'boxingDay', title: 'Boxing Day',
    cond: () => inDecember() && !S.youth && clubLeague(S.clubId).id === 'pl', weight: () => 6,
    text: () => 'In England ruht der Ball an Weihnachten nicht: Am 26. Dezember ist Boxing Day, das Stadion ist voll mit Fans in Weihnachtspullis. Deine Familie feiert ohne dich.',
    options: [
      { label: 'Mit Weihnachtsmütze aufwärmen', run: () => 'Die Fans singen „Jingle Bells“ mit deinem Namen. Du schießt die Mannschaft warm.' + mod({ popularity: 4, form: 1 }) },
      { label: 'Videoanruf mit der Familie in der Kabine', run: () => 'Ein kurzer Anruf, ein paar Tränen – dann bist du voll da.' + mod({ form: 2, rel: 5 }) },
    ],
  },
  {
    id: 'newYear', title: 'Silvester',
    cond: () => inDecember(), weight: () => 4,
    text: () => 'Silvester! Ein Mitspieler lädt zur Party auf seine Yacht ein, deine Familie zum Raclette – und am 2. Januar ist schon wieder Training.',
    options: [
      { label: 'Yacht-Party', run: () => chance(0.6)
        ? 'Feuerwerk über dem Meer, die beste Nacht des Jahres!' + mod({ popularity: 2, trust: 1 })
        : 'Ein Video von dir mit Wunderkerze und Sonnenbrille um 4 Uhr morgens geht viral.' + mod({ popularity: -2, form: -2, trust: -2 }) },
      { label: 'Raclette mit der Familie', run: () => 'Gemütlich, lecker, um halb eins im Bett. Perfekt.' + mod({ form: 1, rel: 5 }) },
      { label: 'Gute Vorsätze schreiben und früh schlafen', run: () => '„Mehr Tore, weniger Handy.“ Du startest topfit ins neue Jahr.' + mod({ form: 2, devBonus: 0.3 }) },
    ],
  },
];
EVENTS.push(...HOLIDAY_EVENTS);

// ---------- Medizincheck beim Wechsel ----------
function medicalCheck(o) {
  if (o.loan || o.medDone || S.youth) return false;
  const big = o.fee >= 15 || clubStr(o.club) >= 82;
  if (!big) return false;
  o.medDone = true;
  const p = S.player;
  const risk = 0.05 + p.injuryProne / 160 + (p.age >= 30 ? 0.06 : 0);
  if (!chance(risk)) return false;
  const part = pick(['am Knie', 'am Sprunggelenk', 'am Rücken', 'im Oberschenkel', 'an der Leiste']);
  const offers = S.offers;
  if (chance(0.45)) {
    offers.list = offers.list.filter(x => x !== o);
    offers.msgs.unshift(`🩺 Medizincheck bei ${o.club}: auffälliger Befund ${part}. ${o.club} zieht das Angebot zurück. Wähle ein anderes Angebot.`);
    setHeadline(`GEPLATZT! ${lastName()}-WECHSEL SCHEITERT AM MEDIZINCHECK`);
  } else {
    o.salary *= 0.75; o.signing *= 0.5; o.years = Math.min(o.years, 2); o.medNote = true;
    offers.msgs.unshift(`🩺 Medizincheck bei ${o.club}: kleiner Befund ${part}. ${o.club} will dich trotzdem – aber nur noch für ${money(o.salary)} pro Jahr und höchstens 2 Jahre. Tippe erneut auf „Wechseln“, wenn du einverstanden bist.`);
  }
  return true;
}

// ---------- Karten-Album und Ikonen-Karte ----------
// Echte Legenden bekommen zum Karriereende eine Ikonen-Karte mit ihrer besten Wertung
function awardIconCard() {
  if (!S.player || (S.cardAlbum || []).some(c => c.special === 'icon')) return;
  if (!['G.O.A.T.', 'Legende'].includes(legacy()[1])) return;
  S.cardAlbum = [...(S.cardAlbum || []), { special: 'icon', rating: S.peak, year: S.year, pos: S.player.pos, ...(isRetro() ? { retro: true } : {}), ...(isFuture() ? { future: true } : {}) }];
  toast(isFuture() ? '🃏 Ikonen-Karte! Und du wirst als Hologramm verewigt – künftige Talente trainieren mit dir.' : '🃏 Du bekommst eine Ikonen-Karte!');
}

function cardAlbumGrid(list) {
  return `<div class="card-album">${list.map(c => `<div class="ca-item">${vgCard(c)}<small>${c.special === 'icon' ? 'Karriereende' : seasonLabel(c.year)}</small></div>`).join('')}</div>`;
}

function renderCardAlbum() {
  const list = S.cardAlbum || [];
  if (!list.length) return '';
  return `
  <section class="card">
    <details${S.phase === 'retired' ? ' open' : ''}><summary>🎴 Karten-Album · ${list.length} ${list.length === 1 ? 'Sonderkarte' : 'Sonderkarten'}</summary>
      ${cardAlbumGrid(list)}
    </details>
  </section>`;
}
