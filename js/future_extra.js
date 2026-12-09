'use strict';

// 2100-Modus: Spielszenen und Ereignisse der Zukunft (wird als letzte Datei geladen)

const FUTURE_SCENES = { att: [], mid: [], def: [], gk: [] };
FUTURE_SCENES.att.push(q => ({
  situation: 'Du gehst im Strafraum zu Boden. Der Robo-Schiri scannt die Szene in 0,3 Sekunden …',
  options: [
    { label: 'Ehrlich aufstehen und weiterspielen', p: 0.3 + q * 0.25, kind: 'goal', okText: 'Du rappelst dich auf und schießt – Tor! Der Robo-Schiri blinkt grün.', failText: 'Der Moment ist vorbei, die Abwehr ist zurück.' },
    { label: 'Eine Schwalbe versuchen', p: 0.05, kind: 'goal', risky: true, okText: 'Unglaublich: Der Robo-Schiri hat einen Software-Fehler und gibt Elfmeter. Du verwandelst!', failText: '„SIMULATION ERKANNT“ leuchtet auf der Anzeigetafel. Gelb – und alle lachen.' },
    { label: 'Querlegen zum Mitspieler', p: 0.35 + q * 0.2, kind: 'assist', okText: 'Dein Mitspieler schiebt ein.', failText: 'Der Pass wird abgefangen.' },
  ],
}));
FUTURE_SCENES.att.push(q => ({
  situation: 'Die Hologramm-Fans auf der leeren Tribüne flackern, das Stadion tobt in voller Lautstärke. Du bist frei vor dem Tor.',
  options: [
    { label: 'Abschluss mit dem Smart-Schuh', p: 0.4 + q * 0.25, kind: 'goal', okText: 'Der Sensor im Schuh gibt den perfekten Winkel vor – Tor!', failText: 'Das Signal ist gestört, der Ball geht vorbei.' },
    { label: 'Den Torwart umkurven', p: 0.25 + q * 0.3, kind: 'goal', bonus: true, okText: 'Du lässt auch den Torwart stehen – die Hologramme jubeln in Zeitlupe!', failText: 'Der Torwart ahnt es.' },
  ],
}));
FUTURE_SCENES.mid.push(q => ({
  situation: 'Dein KI-Co-Trainer flüstert dir über den Ohrstöpsel eine Taktik zu: „Steilpass, 87 % Erfolg.“',
  options: [
    { label: 'Der KI vertrauen', p: 0.45 + q * 0.2, kind: 'assist', okText: 'Die KI hatte recht – perfekter Steilpass, Tor!', failText: 'Die KI hat den Gegner falsch berechnet. Ballverlust.' },
    { label: 'Auf dein Bauchgefühl hören', p: 0.2 + q * 0.3, kind: 'goal', risky: true, okText: 'Du schießt selbst – ein Tor, das keine KI vorhersagen konnte!', failText: 'Der Schuss geht weit drüber. Die KI piept vorwurfsvoll.' },
  ],
}));
FUTURE_SCENES.def.push(q => ({
  situation: 'Unter der Klimakuppel sind es trotzdem 38 Grad. Der gegnerische Stürmer wirkt noch frisch.',
  options: [
    { label: 'Kühlweste-Pause nutzen und dann attackieren', p: 0.5 + q * 0.25, kind: 'stop', okText: 'Abgekühlt bist du schneller – Ball erobert!', failText: 'Du kommst einen Schritt zu spät, er trifft.' },
    { label: 'Mit letzter Kraft grätschen', p: 0.35 + q * 0.3, kind: 'stop', risky: true, okText: 'Saubere Grätsche – der Robo-Schiri zeigt ein grünes Licht.', failText: 'Der Robo-Schiri erkennt das Foul sofort. Elfmeter, Tor.' },
  ],
}));
FUTURE_SCENES.gk.push(q => ({
  situation: 'Elfmeter gegen euch. Deine Torwart-Linsen zeigen dir die Lieblingsecke des Schützen aus 500 Spielen an.',
  options: [
    { label: 'Den Daten folgen', p: 0.45 + q * 0.25, kind: 'stop', okText: 'Die Daten lügen nicht – gehalten!', failText: 'Er hat seine Gewohnheit geändert. Tor.' },
    { label: 'Stehen bleiben und abwarten', p: 0.3 + q * 0.3, kind: 'stop', okText: 'Er schießt in die Mitte – du hältst!', failText: 'Er schiebt locker ins Eck.' },
  ],
}));
// Im 2100-Modus kommen die Zukunfts-Szenen in die Liste
const sceneListBase = sceneList;
sceneList = group => (isFuture() ? SCENES[group].concat(FUTURE_SCENES[group] || []) : sceneListBase(group));

EVENTS.push(
  {
    id: 'fBionik', title: 'Das Bionik-Angebot',
    cond: () => isFuture() && !S.youth && !hasFlag('bionik') && !hasFlag('bionikNein'),
    text: () => 'Eine Klinik bietet dir ein Bionik-Implantat in der Wade an: 8 % schneller. Der Verband prüft gerade, ob das erlaubt ist.',
    options: [
      { label: 'Implantat einsetzen lassen', run: () => { setFlag('bionik'); return chance(0.3) ? 'Der Verband verbietet die Implantate! Du wirst für einige Spiele gesperrt.' + mod({ injuredGames: 8, popularity: -8, devBonus: 1 }) : 'Du bist spürbar schneller. Manche Fans nennen dich jetzt „Cyborg“.' + mod({ devBonus: 2, popularity: -2 }); } },
      { label: 'Ablehnen – ich bleibe Mensch', run: () => { setFlag('bionikNein'); return 'Die Fans feiern dich als „letzten echten Fußballer“.' + mod({ popularity: 5 }); } },
    ],
  },
  {
    id: 'fHyperloop', title: 'Hyperloop-Panne',
    cond: () => isFuture() && !S.youth,
    text: () => 'Auf dem Weg zum Auswärtsspiel bleibt euer Hyperloop-Wagen im Tunnel stecken. Noch 2 Stunden bis zum Anpfiff.',
    options: [
      { label: 'Im Wagen Taktik-Hologramme studieren', run: () => 'Ihr kommt pünktlich und bestens vorbereitet an.' + mod({ form: 2, trust: 2 }) },
      { label: 'Ein Lufttaxi rufen', run: () => 'Das Lufttaxi kostet ein Vermögen, aber du bist als Erster im Stadion.' + mod({ money: -0.02, form: 1 }) },
      { label: 'Ein Nickerchen machen', run: () => 'Ausgeschlafen und entspannt – aber der Trainer findet dich zu locker.' + mod({ form: 1, trust: -2 }) },
    ],
  },
  {
    id: 'fHologramm', title: 'Hologramm-Fans',
    cond: () => isFuture() && !S.youth,
    text: () => 'Der Verein will Eintrittskarten sparen: Die Hälfte der Fans soll ab jetzt als Hologramm im Stadion sitzen.',
    options: [
      { label: 'Öffentlich für echte Fans eintreten', run: () => 'Die Ultras schreiben deinen Namen auf ein riesiges Banner.' + mod({ popularity: 6, trust: -3 }) },
      { label: 'Ist doch egal, Hauptsache laut', run: () => 'Die Hologramme sind wirklich laut. Die echten Fans sind enttäuscht.' + mod({ popularity: -3 }) },
    ],
  },
  {
    id: 'fHitze', title: 'Hitzewelle',
    cond: () => isFuture() && !S.youth,
    text: () => 'Es ist so heiß, dass das Spiel auf 23 Uhr verlegt wird. Selbst nachts sind es noch 32 Grad.',
    options: [
      { label: 'Im Kälteraum vorbereiten', run: () => 'Du gehst topfit ins Spiel.' + mod({ form: 2 }) },
      { label: 'Den Abend nutzen und früh schlafen gehen', run: () => 'Der Rhythmus ist durcheinander. Du bist nicht ganz frisch.' + mod({ form: -1 }) },
    ],
  },
  {
    id: 'fKI', title: 'Der KI-Co-Trainer',
    cond: () => isFuture() && !S.youth,
    text: () => 'Die Vereins-KI berechnet: Du solltest auf einer anderen Position spielen. Der menschliche Trainer ist skeptisch.',
    options: [
      { label: 'Der KI vertrauen', run: () => chance(0.5) ? 'Die KI lag richtig – du blühst auf!' + mod({ devBonus: 1, trust: 3 }) : 'Die KI hat sich verrechnet. Du wirkst verloren.' + mod({ form: -2, trust: -2 }) },
      { label: 'Beim Trainer bleiben', run: () => 'Der Trainer schätzt deine Treue.' + mod({ trust: 4 }) },
    ],
  },
  {
    id: 'fMond', title: 'Freundschaftsspiel auf dem Mond', weight: () => 0.5,
    cond: () => isFuture() && !S.youth && S.player.popularity >= 50 && !hasFlag('mond'),
    text: () => 'Eine Weltraumfirma lädt die größten Stars zu einem Show-Spiel in der Mondbasis ein. Bei geringer Schwerkraft fliegt der Ball 100 Meter weit.',
    options: [
      { label: 'Mitfliegen!', run: () => { setFlag('mond'); return 'Du schießt ein Tor aus 80 Metern – auf dem Mond. Das ganze Sonnensystem schaut zu.' + mod({ popularity: 10, money: 0.5, form: -1 }); } },
      { label: 'Lieber auf der Erde bleiben', run: () => { setFlag('mond'); return 'Du konzentrierst dich auf die Saison.' + mod({ form: 1 }); } },
    ],
  },
);

// ---------- KICK-Karten im 2100-Stil ----------
function futureCard(v) {
  const sp = v.special, y = v.year || (S ? S.year : FUTURE_YEAR);
  const pos = esc(v.pos || (S && S.player ? S.player.pos : ''));
  const card = (cls, top, bot, icon = '', style = '') => `<div class="vg-card r-card f-card ${cls}"${style ? ` style="${style}"` : ''}><span class="r-l"></span>${icon ? `<span class="f-ico">${icon}</span>` : ''}<span class="r-top">${esc(top)}</span><b>${v.rating}</b><small>${pos}</small><span class="r-bot">${esc(bot)}</span></div>`;
  if (!sp) return card('f-holo', `NEURO-KICK ${y}`, 'BASISKARTE', '', '--a:#7df9ff');
  // Südamerika: eigene Karten für Copa Galáctica, Copa Cóndor, Global CL, Superliga und Copa Continental
  const won = t => S && S.titles && S.titles.includes(`${t} (${seasonLabel(y - 1)})`);
  if (sp === 'rttf' && (isGlobalYear(y - 1) || won('Global-Champions-League-Sieger'))) return card('f-planets', 'GLOBAL CL', `SIEGER ${y - 1}`, '🌍');
  if (sp === 'rttf' && won('Copa-Galáctica-Sieger')) return card('f-galaxy', 'COPA GALÁCTICA', `SIEGER ${y - 1}`, '🏆');
  if (sp === 'rttf-el' && won('Copa-Cóndor-Sieger')) return card('f-andes', 'COPA CÓNDOR', 'SIEGER', '🦅');
  if (sp === 'potm' && v.league === 'sud') return card('f-holo', 'SUPERLIGA', 'MEISTER', '🥇', '--a:#ffd200;--bg1:#0a3a1a;--bg2:#05030f');
  if (sp === 'cup' && v.league === 'sud') return card('f-chip', 'COPA CONTINENTAL', 'POKALSIEGER', '🏆', '--a:#ffd200;--g:rgba(57,255,136,.14)');
  if (sp === 'rttf') return card('f-crystal', isGlobalYear(y - 1) ? 'GLOBAL CL' : S && S.clubId && clubLeague(S.clubId).id === 'sud' ? 'COPA GALÁCTICA' : 'ULTRA CL', `SIEGER ${y - 1}`, '🏆', '--a:#0a1a6b;--b:#1f4fd1;--c:#7df9ff');
  if (sp === 'rttf-el') return card('f-glitch', S && S.clubId && clubLeague(S.clubId).id === 'sud' ? 'COPA CÓNDOR' : 'EUROPA STAR', 'SIEGER', '⭐', '--a:#ff8a00;--b:#ffd200');
  if (sp === 'rttf-ecl' && won('Weltraum-Champions-League-Sieger')) return card('f-orbit', 'WELTRAUM CL', 'SIEGER', '🪐', '--a:#ff7043;--b:#3a0b4a');
  if (sp === 'rttf-ecl') return card('f-orbit', 'ORBIT LEAGUE', 'SIEGER', '🛸', '--a:#39ff88;--b:#0b4a3a');
  if (sp === 'rttf-afc') return card('f-orbit', 'ASIEN-CUP', 'SIEGER', '🏆', '--a:#e3a21a;--b:#3a0d4a');
  if (sp === 'wm') return card('f-orbit', `WELT-CUP ${y}`, 'WELTMEISTER', '🌍', '--a:#ffd200;--b:#0a3a8a');
  if (sp === 'euro') return card('f-crystal', `EURO ${y}`, 'EUROPAMEISTER', '⭐', '--a:#001a6b;--b:#0033cc;--c:#ffd200');
  if (sp === 'cont') return card('f-crystal', String(v.contTitle || 'Turnier').replace(/-Sieger$/, '').toUpperCase(), 'TURNIERSIEGER', '🏆', '--a:#0a5a2a;--b:#0a9a4a;--c:#ffd200');
  if (sp === 'ballon') return card('f-crown', "BALLON D'OR", 'QUANTUM', '⚽');
  if (sp === 'toty') return card('f-glitch', 'TEAM DES JAHRES', `ELF ${y}`, '✦', '--a:#ff4dff;--b:#7df9ff');
  if (sp === 'potm') { const [a, b, c] = RETRO_LEAGUE_COLORS[v.league] || ['#0c5a43', '#1fa37a', '#ffffff']; return card('f-crystal', String(v.leagueName || 'LIGA').toUpperCase(), 'MEISTER', '🥇', `--a:${a};--b:${b};--c:${c}`); }
  if (sp === 'cup') return card('f-chip', String(v.leagueName || 'POKAL').toUpperCase(), 'POKALSIEGER', '🏆', '--a:#c0c8d8');
  if (sp === 'icon') return card('f-glitch', 'HALL OF FAME', 'IKONE', '👑', '--a:#ffd200;--b:#ff2d95');
  return card('f-holo', `NEURO-KICK ${y}`, 'SONDERKARTE', '', '--a:#ff4dff');
}

// ---------- Hologramm-Legenden ----------
// Legenden aus der 2100-Ruhmeshalle werden als Hologramm verewigt und trainieren neue Talente
function isHoloLegend(e) { return e && e.era === '2100' && ['G.O.A.T.', 'Legende'].includes(e.title); }
function holoLegends() { return loadHallOfFame().filter(isHoloLegend); }

// ---------- Zeitreise: als Nachfahre einer Legende aus der normalen Ruhmeshalle starten ----------
function ancestorChoices() { return loadHallOfFame().filter(e => !e.era && e.peak >= 75 && NATIONS_MODERN_HAS(e.nation)).slice(0, 8); }
function NATIONS_MODERN_HAS(n) { return ERA_MODERN.nations.some(x => x.name === n); }
function startAncestorCareer(e) {
  let slot = null;
  for (let n = 1; n <= SLOT_COUNT; n++) if (!readSlot(n, '2100')) { slot = n; break; }
  if (!slot) { toast('Alle 2100er-Spielstände sind belegt. Lösche zuerst einen.'); return; }
  pendingSlot = slot;
  const surname = e.name.trim().split(/\s+/).slice(-1)[0];
  S = { phase: 'create', era: '2100', ancestor: { name: e.name, surname, nation: e.nation, peak: e.peak, title: e.title, titles: e.titles || 0, ballon: e.ballon || 0 } };
  render();
}
function applyAncestor(a) {
  S.ancestor = a;
  // Der berühmte Name und etwas Talent werden über die Generationen weitergegeben
  const talent = clamp(Math.round((a.peak - 75) / 4), 0, 5);
  S.player.potential = clamp(S.player.potential + talent, 65, 99);
  S.scoutGuess = clamp(S.scoutGuess + talent, 60, 99);
  S.player.popularity = clamp(S.player.popularity + Math.min(25, Math.round(a.titles / 2) + a.ballon * 4), 0, 100);
}
function renderAncestorPick() {
  const list = ancestorChoices();
  if (!list.length) return '';
  return `<section class="card"><h2>🧬 Zeitreise</h2>
    <p class="muted">Starte im Jahr 2100 als Nachfahre einer Legende aus deiner normalen Ruhmeshalle. Du erbst den Nachnamen, etwas Talent und Bekanntheit.</p>
    <div class="actions">${list.map(e => btn(`${esc(e.name)}<small>${esc(e.nation)} · ${esc(e.title)} · Stärke ${e.peak} · ${e.titles || 0} Titel</small>`, () => startAncestorCareer(e))).join('')}</div></section>`;
}

EVENTS.push(
  {
    id: 'fHoloTraining', title: 'Training mit einem Hologramm', weight: () => 1.5,
    cond: () => isFuture() && S.player.age <= 24 && (holoLegends().some(e => e.name !== S.player.name) || S.ancestor) && (S.holoTrainings || 0) < 3,
    text: () => {
      const legs = holoLegends().filter(e => e.name !== S.player.name);
      const useAnc = S.ancestor && (!legs.length || chance(0.4));
      S.holoCoach = useAnc ? { name: S.ancestor.name, anc: true } : { name: pick(legs).name };
      return useAnc
        ? `Im Trainingszentrum flackert ein Hologramm auf: Es ist ${S.holoCoach.name} – dein Urahne aus einer anderen Zeit! „Zeig mal, ob das Talent in der Familie geblieben ist.“`
        : `Im Trainingszentrum flackert ein Hologramm auf: ${S.holoCoach.name}, eine Legende aus der Ruhmeshalle. „Ich zeige dir, wie man ein ganz Großer wird.“`;
    },
    options: [
      { label: 'Eine Extraschicht mit dem Hologramm', run: () => { S.holoTrainings = (S.holoTrainings || 0) + 1; return `${S.holoCoach.name} korrigiert jede Bewegung bis auf den Millimeter. Anstrengend, aber du wirst besser.` + mod({ devBonus: 1, form: -1 }); } },
      { label: 'Nach Geschichten von früher fragen', run: () => { S.holoTrainings = (S.holoTrainings || 0) + 1; return `${S.holoCoach.name} erzählt von großen Finals und alten Stadien${S.holoCoach.anc ? ' – und von deiner Familie' : ''}. Du gehst motiviert nach Hause.` + mod({ form: 3, popularity: 1 }); } },
      { label: '„Ich brauche keine Geister“', run: () => { S.holoTrainings = 3; return 'Das Hologramm verblasst mit einem enttäuschten Blick. Die Mitspieler finden dich arrogant.' + mod({ trust: -2 }); } },
    ],
  },
  {
    id: 'fRoboSchiri', title: 'Fehler des Robo-Schiris', weight: () => 1.2,
    cond: () => isFuture() && !S.youth,
    text: () => 'Klares Tor von dir – doch der Robo-Schiri zeigt „ABSEITS 0,4 mm“. Die Wiederholung im Stadion zeigt: Du warst nicht im Abseits. Ein Software-Update hat den Kalibrierungsfehler verursacht.',
    options: [
      { label: 'Lautstark protestieren', run: () => chance(0.35)
        ? 'Der Robo-Schiri piept – und korrigiert sich! „FEHLER ERKANNT. TOR.“ Das Stadion explodiert.' + mod({ goals: 1, popularity: 2 })
        : 'Der Robo-Schiri zeigt dir eine digitale Gelbe Karte. Der Verband prüft eine Sperre.' + mod({ form: -2, popularity: 2, trust: -1 }) },
      { label: 'Den Einspruch-Chip deines Kapitäns nutzen', run: () => chance(0.6)
        ? 'Der Einspruch wird geprüft: Menschliche Schiedsrichter im Kontrollraum geben das Tor!' + mod({ goals: 1, trust: 1 })
        : 'Der Einspruch wird abgelehnt. Der Chip ist für diese Saison verbraucht.' + mod({ trust: -1 }) },
      { label: 'Ruhig bleiben und weiterspielen', run: () => 'Du konzentrierst dich aufs Spiel. Nach dem Abpfiff entschuldigt sich der Hersteller des Robo-Schiris öffentlich bei dir.' + mod({ trust: 2, form: 1 }) },
    ],
  },
  {
    id: 'fWeltmacht', title: 'Die neuen Weltmächte', weight: () => 3,
    cond: () => isFuture() && !hasFlag('weltmacht') && S.year >= FUTURE_YEAR + 1,
    text: () => 'Die Neuro-Feeds sind voll davon: Indien und China haben riesige Fußballakademien gebaut, Nigeria und Marokko gehören zu den Favoriten. Europa ist beim Welt-Cup nicht mehr automatisch vorne.',
    options: [
      { label: 'Spannend – mehr Gegner, mehr Ruhm', run: () => { setFlag('weltmacht'); return 'Du freust dich auf neue Rivalen aus aller Welt.' + mod({ form: 1 }); } },
      { label: 'Ein Interview über die neuen Stars geben', run: () => { setFlag('weltmacht'); return 'Dein Interview geht in Mumbai, Shanghai und Lagos viral.' + mod({ popularity: 3 }); } },
    ],
  },
);
FUTURE_SCENES.att.push(q => ({
  situation: 'Der Robo-Schiri hat gerade einen klaren Elfmeter für euch übersehen. Im nächsten Angriff bist du wieder im Strafraum.',
  options: [
    { label: 'Jetzt erst recht: abziehen', p: 0.3 + q * 0.3, kind: 'goal', okText: 'Wütend und präzise – Tor! Die Fans singen gegen den Robo-Schiri an.', failText: 'Zu viel Wut im Schuss, der Ball fliegt in den Himmel.' },
    { label: 'Den Kontakt suchen, diesmal mit Sensor-Beweis', p: 0.15, kind: 'goal', risky: true, okText: 'Diesmal erkennen die Sensoren das Foul. Elfmeter – du verwandelst!', failText: 'Der Robo-Schiri bleibt stumm. Und du liegst im Gras.' },
  ],
}));

// ---------- Superliga Sudamericana und Global Champions League ----------
EVENTS.push(
  {
    id: 'fSuperliga', title: 'Südamerika greift an', weight: () => 4,
    cond: () => isFuture() && !S.youth && !hasFlag('superliga'),
    text: () => 'Die Superliga Sudamericana lockt Stars mit riesigen Gehältern: Flamengo, Boca, River und Palmeiras wollen Europa die Stirn bieten. Alle vier Jahre treffen sich die Besten beider Kontinente in der Global Champions League.',
    options: [
      { label: '„Irgendwann spiele ich auch mal in Rio“', run: () => { setFlag('superliga'); return 'Dein Berater notiert sich das. Die südamerikanischen Fans lieben dich jetzt schon.' + mod({ popularity: 2 }); } },
      { label: '„Europa bleibt die Nummer eins“', run: () => { setFlag('superliga'); return 'In Buenos Aires wird dein Interview ausgepfiffen. Dein Verein freut sich.' + mod({ trust: 2 }); } },
    ],
  },
  {
    id: 'fGlobalCL', title: 'Die Global Champions League', weight: () => 20,
    cond: () => isFuture() && !S.youth && isGlobalYear(S.year) && S.europe === 'cl' && !hasFlag(`global${S.year}`),
    text: () => {
      const conf = clubLeague(S.clubId).conf;
      if (conf === 'LUNAR') return 'Endlich ist es so weit: Alle vier Jahre dürfen die Mondklubs mitspielen! In der Global Champions League trefft ihr auf die besten Vereine aus Europa und Südamerika. Euer Raumschiff zur Erde ist schon gebucht.';
      if (conf === 'MARS') return 'Endlich ist es so weit: Die Mars-Klubs dürfen in der Global Champions League mitspielen! Euer Raumschiff ist sechs Monate unterwegs – ihr trainiert unterwegs in der Schwerelosigkeit.';
      return `In dieser Saison gibt es keine ${conf === 'CONMEBOL' ? 'Copa Galáctica' : 'Ultra Champions League'}: Die besten Klubs aus Europa, Südamerika und sogar vom Mond spielen gemeinsam die Global Champions League. Die Auslosung läuft live in allen Neuro-Feeds.`;
    },
    options: [
      { label: 'Auf einen Kracher hoffen', run: () => { setFlag(`global${S.year}`); const conf = clubLeague(S.clubId).conf; return `Ihr bekommt ${pick(conf === 'CONMEBOL' ? ['FC Bayern München', 'Real Madrid', 'Manchester City', 'Paris 2100', 'Luna City FC'] : SPACE_CONFS.includes(conf) ? ['FC Bayern München', 'Real Madrid', 'Flamengo', 'Boca Juniors'] : ['Flamengo', 'Boca Juniors', 'River Plate', 'Palmeiras', 'Luna City FC'])} in der Ligaphase. Die ganze Welt schaut zu.` + mod({ form: 2, popularity: 2 }); } },
      { label: 'Ruhig bleiben – erst kommt die Liga', run: () => { setFlag(`global${S.year}`); return 'Dein Trainer mag deine Einstellung.' + mod({ trust: 2 }); } },
    ],
  },
);

// ---------- Mondliga ----------
const onMoon = () => isFuture() && S && S.clubId && clubLeague(S.clubId).id === 'mond';
EVENTS.push(
  {
    id: 'fMondSchwerkraft', title: 'Fußball bei wenig Schwerkraft', weight: () => 3,
    cond: () => onMoon() && !S.youth,
    text: () => 'Auf dem Mond ist die Schwerkraft sechsmal kleiner. Ein normaler Schuss fliegt hier bis in die nächste Kuppel. Euer Trainer will, dass du dich daran gewöhnst.',
    options: [
      { label: 'Extra-Training mit Gewichtsweste', run: () => 'Du lernst, den Ball flach zu halten. Deine Schüsse landen jetzt wieder im Tor statt im All.' + mod({ form: 2, devBonus: 1 }) },
      { label: 'Die Schwerkraft ausnutzen: Fallrückzieher aus 5 Metern Höhe', run: () => chance(0.5) ? 'Dein Mond-Fallrückzieher geht im ganzen Sonnensystem viral!' + mod({ goals: 1, popularity: 5 }) : 'Du schwebst zu lange in der Luft und landest auf dem Rücken. Peinlich, aber nicht schlimm.' + mod({ form: -1, popularity: 1 }) },
    ],
  },
  {
    id: 'fMondHeimweh', title: 'Heimweh nach der Erde', weight: () => 1.5,
    cond: () => onMoon() && !S.youth,
    text: () => 'Von deinem Fenster aus siehst du die Erde über dem Krater aufgehen. Deine Familie fehlt dir.',
    options: [
      { label: 'Ein Holo-Gespräch mit der Familie', run: () => 'Deine Familie winkt dir aus 384.000 km Entfernung zu. Das tut gut.' + mod({ form: 1 }) },
      { label: 'Einen Heimflug buchen (teuer)', run: () => 'Ein Wochenende auf der Erde – danach bist du voller Energie.' + mod({ form: 3, money: -0.4 }) },
    ],
  },
);

// Weitere Mond-Ereignisse
EVENTS.push(
  {
    id: 'fMondSturm', title: 'Sonnensturm!', weight: () => 2,
    cond: () => onMoon() && !S.youth,
    text: () => 'Alarm in der ganzen Mondstadt: Ein Sonnensturm rast auf den Mond zu. Das Spiel wird abgesagt, alle müssen für drei Tage in den Strahlenschutz-Bunker.',
    options: [
      { label: 'Im Bunker mit der Mannschaft trainieren', run: () => 'Ihr baut aus Matratzen ein Mini-Tor und spielt Kopfballturniere. Die Mannschaft wächst zusammen.' + mod({ trust: 3, form: 1 }) },
      { label: 'Die Zeit für Taktik-Videos nutzen', run: () => 'Du schaust dir jedes Spiel eures nächsten Gegners an. Danach kennst du jeden Trick.' + mod({ devBonus: 1 }) },
      { label: 'Drei Tage durchschlafen', run: () => 'Du bist ausgeruht wie nie – aber der Trainer findet das nicht lustig.' + mod({ form: 2, trust: -2 }) },
    ],
  },
  {
    id: 'fMondSauerstoff', title: 'Sauerstoff-Alarm im Stadion', weight: () => 1.5,
    cond: () => onMoon() && !S.youth,
    text: () => 'Mitten im Spiel leuchten rote Lampen: Die Sauerstoff-Anlage unter der Stadionkuppel hat einen Fehler. Die Zuschauer werden unruhig.',
    options: [
      { label: 'Die Fans per Stadionmikro beruhigen', run: () => 'Du sprichst ruhig zu den Fans, bis die Technik den Fehler behoben hat. Alle feiern dich als Held.' + mod({ popularity: 6, trust: 2 }) },
      { label: 'Sofort in die Kabine laufen', run: () => 'Nach zehn Minuten ist alles wieder in Ordnung. Ein paar Fans haben gefilmt, wie du wegrennst …' + mod({ popularity: -3 }) },
      { label: 'Einfach weiterspielen', run: () => chance(0.5) ? 'Während alle anderen nervös sind, schießt du seelenruhig ein Tor!' + mod({ goals: 1, popularity: 2 }) : 'Der Schiri unterbricht trotzdem. Du hast umsonst weitergerannt.' + mod({ form: -1 }) },
    ],
  },
  {
    id: 'fMondTouristen', title: 'Weltraum-Touristen', weight: () => 1.5,
    cond: () => onMoon() && !S.youth,
    text: () => 'Ein Raumschiff voller Touristen von der Erde landet. Sie wollen unbedingt ein Foto mit dem bekanntesten Fußballer des Mondes.',
    options: [
      { label: 'Eine Autogrammstunde geben', run: () => 'Zwei Stunden Selfies und Autogramme. Die Touristen erzählen auf der Erde von dir.' + mod({ popularity: 5, form: -1 }) },
      { label: 'Eine bezahlte Mond-Führung anbieten', run: () => 'Du zeigst ihnen den Krater hinter dem Stadion. Das bringt richtig Credits.' + mod({ money: 0.5, popularity: 2 }) },
      { label: 'Keine Zeit – Training!', run: () => 'Du trainierst lieber. Der Trainer ist zufrieden.' + mod({ trust: 2 }) },
    ],
  },
  {
    id: 'fMondNacht', title: 'Die lange Mondnacht', weight: () => 1.5,
    cond: () => onMoon() && !S.youth,
    text: () => 'Auf dem Mond dauert eine Nacht 14 Erdtage. Es ist eiskalt und dunkel, nur das Stadion leuchtet. Viele Spieler werden müde und schlecht gelaunt.',
    options: [
      { label: 'Mit der Tageslicht-Lampe trainieren', run: () => 'Das künstliche Sonnenlicht hält dich wach und fit.' + mod({ form: 2 }) },
      { label: 'Einen Teamabend mit Erd-Filmen organisieren', run: () => 'Die ganze Mannschaft kommt. Ihr lacht, esst Popcorn und vergesst die Dunkelheit.' + mod({ trust: 3, popularity: 1 }) },
    ],
  },
  {
    id: 'fMondMeteorit', title: 'Einschlag!', weight: () => 1,
    cond: () => onMoon() && !S.youth,
    text: () => 'Ein winziger Meteorit trifft die Stadionkuppel. Es gibt einen lauten Knall, aber die Kuppel hält. Das Spiel wird unterbrochen.',
    options: [
      { label: 'Den Meteoriten-Splitter als Glücksbringer mitnehmen', run: () => 'Der Splitter liegt jetzt in deinem Spind. Seitdem triffst du irgendwie öfter.' + mod({ form: 2, goals: 1 }) },
      { label: 'Den Splitter versteigern', run: () => 'Ein Sammler von der Erde zahlt eine Menge für den „Meteoriten aus dem Stadion“.' + mod({ money: 1 }) },
      { label: 'Den Technikern bei der Reparatur helfen', run: () => chance(0.7) ? 'Du hältst die Leiter, die Techniker flicken die Kuppel. Die Fans sehen dich in der Live-Übertragung.' + mod({ popularity: 4, trust: 2 }) : 'Du rutschst von der Leiter und verstauchst dir den Knöchel.' + mod({ injuredGames: 3, popularity: 2 }) },
    ],
  },
  {
    id: 'fMondWeitschuss', title: 'Der weiteste Schuss des Sonnensystems', weight: () => 1.2,
    cond: () => onMoon() && !S.youth && !hasFlag('mondWeitschuss'),
    text: () => 'Ein Neuro-Feed-Sender will einen Rekord: den weitesten Schuss, der je in einem Stadion ein Tor getroffen hat. Bei der niedrigen Schwerkraft könnte das 200 Meter weit gehen.',
    options: [
      { label: 'Aus dem eigenen Strafraum aufs andere Tor', run: () => { setFlag('mondWeitschuss'); return chance(0.35) ? 'Der Ball fliegt und fliegt … und landet im Netz! WELTREKORD – oder besser: SONNENSYSTEM-REKORD!' + mod({ popularity: 10, goals: 1 }) : 'Der Ball fliegt über die Kuppel-Wand hinaus und kommt nie wieder. Das Video ist trotzdem lustig.' + mod({ popularity: 3 }); } },
      { label: 'Nein danke, ich mache keine Show', run: () => { setFlag('mondWeitschuss'); return 'Der Sender fragt deinen Mitspieler. Er schafft es nicht.' + mod({ trust: 1 }); } },
    ],
  },
);

// Mond- und Marsvereine machen im 2100-Modus regelmäßig ein eigenes Angebot mit Zulage
const onMars = () => isFuture() && S && S.clubId && clubLeague(S.clubId).id === 'mars';
function spaceOffer(league, offers, chosen, newOffer, bonus, tag) {
  const p = S.player;
  const list = clubsIn(league).filter(n => n !== S.clubId && !chosen.includes(n) && !offers.some(o => o.club === n) && clubStr(n) <= p.rating + 6).sort((a, b) => clubStr(b) - clubStr(a));
  const n = pick(list.slice(0, 5));
  if (!n) return;
  const o = newOffer(n);
  o.salary *= bonus; o.signing *= 1.5; o.spaceTag = tag;
  offers.push(o);
}
function moonOffer(offers, chosen, newOffer) {
  if (!isFuture() || S.youth || S.player.age < 19) return;
  if (!onMoon() && chance(0.7)) spaceOffer('mond', offers, chosen, newOffer, 1.3, '🌙 Mond-Zulage: 30 % mehr Gehalt');
  if (marsOpen() && !onMars() && chance(0.55)) spaceOffer('mars', offers, chosen, newOffer, 1.5, '🔴 Mars-Zulage: 50 % mehr Gehalt');
}

// ---------- Weltraum-Champions-League: 8 Klubs, 2 Gruppen, Halbfinale und Finale ----------
// Sie wird erst 2110 gegründet, zusammen mit der Mars-Liga
const SPACE_CL_YEAR = 2110;
const spaceCLOpen = () => isFuture() && S && S.year >= SPACE_CL_YEAR;
// Die besten 4 vom Mond und die besten 4 vom Mars (falls die Mars-Liga fehlt, die besten 8 vom Mond)
function spaceCLField(fresh = false) {
  ensureMars();
  const top = id => { const t = (!fresh && S.lastTables && S.lastTables[id]) || clubsIn(id).sort((a, b) => clubStr(b) - clubStr(a)); return t.filter(n => S.clubs[n] && S.clubs[n].league === id); };
  return marsOpen() ? top('mond').slice(0, 4).concat(top('mars').slice(0, 4)) : top('mond').slice(0, 8);
}
function spaceCLRun(club) {
  const bonus = S.season.role === 'Stammspieler' ? koStar(S.player.rating, clubStr(club)) : 0;
  const strOf = n => (n === club ? clubStr(club) + bonus - (diff().ko || 0) : clubStr(n));
  let field = spaceCLField();
  if (!field.includes(club)) field = field.slice(0, 7).concat(club);
  const others = shuffle(field.filter(n => n !== club));
  const groups = [[club, ...others.slice(0, 3)], others.slice(3, 7)];
  // Jeder gegen jeden in der Gruppe
  const tables = groups.map(g => {
    const pts = Object.fromEntries(g.map(n => [n, 0]));
    for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
      const a = g[i], b = g[j], pa = sigmoid((strOf(a) - strOf(b)) / 5);
      if (chance(0.24)) { pts[a]++; pts[b]++; } else if (chance(pa)) pts[a] += 3; else pts[b] += 3;
    }
    return g.slice().sort((a, b) => pts[b] - pts[a] || strOf(b) - strOf(a)).map(n => ({ n, p: pts[n] }));
  });
  const note = `🪐 Weltraum-CL, Gruppe A: ${tables[0].map((r, i) => `${i + 1}. ${r.n} (${r.p})`).join(', ')}`;
  const pos = tables[0].findIndex(r => r.n === club);
  if (pos > 1) return { won: false, reached: 'Gruppenphase', played: 1, matches: 3, note };
  // Halbfinale: Gruppensieger gegen Zweiten der anderen Gruppe
  const semiOpp = tables[1][pos === 0 ? 1 : 0].n;
  const otherSemi = [tables[0][pos === 0 ? 1 : 0].n, tables[1][pos === 0 ? 0 : 1].n];
  const sf = knockout(strOf(club) + (diff().ko || 0), ['Halbfinale'], [{ name: semiOpp, str: clubStr(semiOpp) }], 4.5);
  if (!sf.won) return { won: false, reached: 'Halbfinale', lostTo: semiOpp, played: 2, matches: 4, note };
  const finOpp = chance(sigmoid((clubStr(otherSemi[0]) - clubStr(otherSemi[1])) / 4.5)) ? otherSemi[0] : otherSemi[1];
  const fin = knockout(strOf(club) + (diff().ko || 0), ['Finale'], [{ name: finOpp, str: clubStr(finOpp) }], 4.5);
  return { ...fin, reached: 'Finale', played: 3, matches: 5, note: note + ` · Halbfinale gegen ${semiOpp} gewonnen` };
}

// ---------- Mars-Liga (ab 2110) ----------
const marsOpen = () => isFuture() && S && S.year >= MARS_YEAR && !!leagueById('mars');
function ensureMars() {
  if (!isFuture() || !S || !S.player || S.year < MARS_YEAR) return;
  if (!leagueById('mars')) LEAGUES.push(clone(MARS_LEAGUE));
  if (!S.clubs['Olympus Mons FC']) {
    for (const [n, str] of MARS_LEAGUE.clubs) if (!S.clubs[n]) S.clubs[n] = { league: 'mars', base: str, drift: 0 };
    sendMail('Neuro-Feed Sport', 'Historischer Tag: Auf dem Mars wurde die Mars-Liga gegründet! Zehn Vereine aus den Marsstädten spielen um den Titel. Alle vier Jahre dürfen die besten zwei in der Global Champions League mitspielen. Die Mars-Klubs zahlen riesige Zulagen, denn der Flug dauert sechs Monate.');
    toast('🔴 Die Mars-Liga ist gegründet!');
  }
}
// Nachricht, wenn die Weltraum-Champions-League startet
function spaceCLNews() {
  if (!isFuture() || !S || !S.player || S.year < SPACE_CL_YEAR || hasFlag('spaceCLNews')) return;
  setFlag('spaceCLNews');
  if (S.year <= SPACE_CL_YEAR + 1) sendMail('Neuro-Feed Sport', 'Neu ab dieser Saison: die Weltraum-Champions-League! Die besten vier Klubs vom Mond und vom Mars spielen in zwei Gruppen, danach gibt es Halbfinale und Finale. Alle vier Jahre spielt der Mond trotzdem in der Global Champions League.');
}
const syncEraBase = syncEra;
syncEra = function () { syncEraBase(); ensureMars(); spaceCLNews(); };

EVENTS.push(
  {
    id: 'fMarsStaub', title: 'Staubsturm auf dem Mars', weight: () => 2,
    cond: () => onMars() && !S.youth,
    text: () => 'Ein Staubsturm, so groß wie ein ganzer Kontinent, zieht über die Marsstadt. Wochenlang ist der Himmel dunkelrot, die Solaranlagen liefern kaum Strom. Das Stadion darf nur mit halbem Licht spielen.',
    options: [
      { label: 'Im Halbdunkel trainieren, um besser zu sehen', run: () => 'Deine Augen gewöhnen sich an das schwache Licht. Im Spiel siehst du jetzt Dinge, die andere übersehen.' + mod({ devBonus: 1, form: 1 }) },
      { label: 'Strom sparen helfen und Generatoren tragen', run: () => 'Die ganze Stadt sieht, wie du mit anpackst. Die Marsfans lieben dich.' + mod({ popularity: 6, form: -1 }) },
    ],
  },
  {
    id: 'fMarsFunk', title: '20 Minuten Verspätung', weight: () => 1.5,
    cond: () => onMars() && !S.youth,
    text: () => 'Ein Live-Interview mit einem Sender auf der Erde: Jede Frage braucht 20 Minuten bis zum Mars und deine Antwort wieder 20 Minuten zurück. Das Interview dauert den ganzen Tag.',
    options: [
      { label: 'Geduldig alle Fragen beantworten', run: () => 'Am Abend bist du müde, aber die Fans auf der Erde sind begeistert von deinen Geschichten vom Mars.' + mod({ popularity: 5, form: -1 }) },
      { label: 'Alle Antworten vorher aufnehmen', run: () => chance(0.5) ? 'Clever! Deine Antworten passen sogar zu den Fragen.' + mod({ popularity: 3 }) : 'Peinlich: Auf die Frage nach deiner Familie antwortest du „Ich liebe Marskartoffeln“.' + mod({ popularity: -2 }) },
    ],
  },
  {
    id: 'fMarsKartoffel', title: 'Die Marskartoffel-Diät', weight: () => 1.2,
    cond: () => onMars() && !S.youth,
    text: () => 'Auf dem Mars wächst fast alles im Gewächshaus. Der Ernährungsberater des Vereins will, dass alle Spieler nur noch Marskartoffeln, Algen und Insektenburger essen.',
    options: [
      { label: 'Mitmachen', run: () => 'Schmeckt komisch, aber du bist so fit wie nie.' + mod({ form: 2, injuryProne: -2 }) },
      { label: 'Heimlich Schokolade von der Erde bestellen', run: () => 'Die Lieferung kostet ein Vermögen – aber sie ist es wert.' + mod({ form: 1, money: -0.3 }) },
    ],
  },
  {
    id: 'fMarsRekord', title: 'Der erste Mars-Hattrick', weight: () => 1,
    cond: () => onMars() && !S.youth && !hasFlag('marsHattrick') && POSITIONS[S.player.pos].group === 'att',
    text: () => 'Noch nie hat jemand in der Mars-Liga einen Hattrick geschossen. Du hast heute schon zwei Tore gemacht – und es sind noch zehn Minuten.',
    options: [
      { label: 'Alles auf das dritte Tor', run: () => { setFlag('marsHattrick'); return chance(0.45) ? 'In der 89. Minute triffst du! Der erste Hattrick in der Geschichte des Mars! Dein Name steht jetzt in jedem Mars-Schulbuch.' + mod({ goals: 1, popularity: 8 }) : 'Der Ball knallt an den Pfosten. So knapp!' + mod({ form: 1 }); } },
      { label: 'Für die Mannschaft spielen', run: () => { setFlag('marsHattrick'); return 'Du legst quer, dein Mitspieler trifft. Der Trainer umarmt dich.' + mod({ trust: 3 }); } },
    ],
  },
);

// ---------- Holo-Trainingshalle: einmal pro Saison gegen eine Legende antreten ----------
const HOLO_DEFAULTS = [
  { name: 'Holo-Stürmer X1', peak: 90, title: 'Trainingsprogramm' },
  { name: 'Holo-Spielmacher Z7', peak: 93, title: 'Trainingsprogramm' },
  { name: 'Holo-Abwehrmauer V9', peak: 96, title: 'Trainingsprogramm' },
];
let holoMsg = '';
function holoOpponents() {
  const hof = (typeof recoverHallOfFame === 'function' ? recoverHallOfFame() : []).filter(e => e.name !== S.player.name && e.peak)
    .sort((a, b) => b.peak - a.peak).slice(0, 5)
    .map(e => ({ name: e.name, peak: e.peak, title: `${e.era ? `${ERA_ICON[e.era] || ''} ` : ''}${e.title || 'Ruhmeshalle'}` }));
  return hof.length >= 3 ? hof : hof.concat(HOLO_DEFAULTS.slice(0, 3 - hof.length));
}
function holoDuel(o) {
  const p = S.player;
  S.season.holoDone = true;
  S.holoDuels = S.holoDuels || { w: 0, l: 0 };
  const win = chance(sigmoid((p.rating - o.peak + 6) / 4));
  if (win) {
    S.holoDuels.w++;
    holoMsg = `<p>🏆 Du schlägst das Hologramm von <b>${esc(o.name)}</b> im Eins-gegen-eins! Die Legende nickt dir zu: „Nicht schlecht, Kleiner.“</p>` + mod({ devBonus: 1.2, form: 2, popularity: 1 });
  } else {
    S.holoDuels.l++;
    holoMsg = `<p>Das Hologramm von <b>${esc(o.name)}</b> ist zu stark und lässt dich alt aussehen. Aber du lernst viel dabei.</p>` + mod({ devBonus: 0.6 });
  }
  render(true);
}
function renderHoloHall() {
  if (!isFuture() || S.youth) return '';
  const d = S.holoDuels || { w: 0, l: 0 };
  if (holoMsg) { const m = holoMsg; holoMsg = ''; return `<section class="card holo-hall"><h2>🌀 Holo-Trainingshalle</h2>${m}<p class="muted small">Deine Bilanz gegen Hologramme: ${d.w} Siege, ${d.l} Niederlagen.</p></section>`; }
  if (S.season.holoDone) return '';
  const list = holoOpponents();
  return `<section class="card holo-hall">
    <h2>🌀 Holo-Trainingshalle</h2>
    <p>Wähle eine Legende als Hologramm und tritt im Eins-gegen-eins an. Ein Sieg bringt mehr Entwicklung – aber auch eine Niederlage macht dich besser. Einmal pro Saison.</p>
    <div class="choices">${list.map(o => btn(`${esc(o.name)}<small>${esc(o.title)} · Stärke ${o.peak} · Siegchance ${Math.round(sigmoid((S.player.rating - o.peak + 6) / 4) * 100)} %</small>`, () => holoDuel(o))).join('')}</div>
    ${d.w + d.l ? `<p class="muted small">Bilanz: ${d.w} Siege, ${d.l} Niederlagen.</p>` : ''}
  </section>`;
}

// ---------- Langlebigkeits-Serum: mit 32 die Chance, bis 50 zu spielen ----------
const serumOn = () => isFuture() && hasFlag('serum');
const maxPlayAge = () => (serumOn() ? 51 : 41);
// Das Angebot kommt als eigene Karte vor der Saison, damit „Automatisch spielen“ nicht für dich entscheidet
const serumOffer = () => isFuture() && S && S.player && !S.youth && S.player.age >= 32 && S.player.age <= 35 && !hasFlag('serum') && !hasFlag('serumAbgelehnt');
let serumMsg = '';
function renderSerumCard() {
  if (serumMsg) { const m = serumMsg; serumMsg = ''; return `<section class="card future-serum"><h2>💉 Langlebigkeits-Serum</h2>${m}</section>`; }
  if (!serumOffer()) return '';
  return `<section class="card future-serum">
    <h2>💉 Das Langlebigkeits-Serum</h2>
    <p>Ein Biotech-Labor bietet dir ein neues Serum an. Es verlangsamt das Altern deiner Muskeln und Gelenke. Mit dem Serum kannst du <b>bis 50 Profi bleiben</b>. Es ist erlaubt, kostet aber 12 Mio. Credits – und niemand weiß genau, was in 20 Jahren passiert.</p>
    <div class="choices">
      ${btn('Serum nehmen<small>Bis 50 spielen, Stärke sinkt viel langsamer</small>', () => { setFlag('serum'); serumMsg = '<p>Die Spritze piekst kurz. Schon nach ein paar Wochen fühlst du dich wie mit 26. Du kannst jetzt bis 50 spielen!</p>' + mod({ money: -12, form: 3, popularity: 3 }); render(true); }, 'primary')}
      ${btn('Ablehnen<small>Ich altere wie ein Mensch</small>', () => { setFlag('serumAbgelehnt'); serumMsg = '<p>Die Fans respektieren deine Entscheidung. Ein Fußballer, der in Würde altert.</p>' + mod({ popularity: 4, trust: 2 }); render(true); })}
    </div>
    <p class="muted small">Du kannst dich bis zu deinem 35. Geburtstag entscheiden.</p>
  </section>`;
}
const renderPreseasonBase = renderPreseason;
renderPreseason = function () { return renderSerumCard() + renderHoloHall() + renderPreseasonBase(); };

// ---------- 2100-Trophäen: Hologramm (A), Chrom & Neon (B) und Kristall (C) ----------
const F_TROPHY_STYLES = {
  A: { name: 'Hologramm', defs: id => `<linearGradient id="m${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7df9ff" stop-opacity=".95"/><stop offset=".55" stop-color="#7a5cff" stop-opacity=".75"/><stop offset="1" stop-color="#ff4dff" stop-opacity=".85"/></linearGradient>
     <pattern id="s${id}" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" opacity=".22"/></pattern>
     <filter id="g${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    edge: '#c8fbff', scan: true, pad: '#7df9ff' },
  B: { name: 'Chrom & Neon', defs: id => `<linearGradient id="m${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#b9c3d1"/><stop offset=".55" stop-color="#6c7788"/><stop offset="1" stop-color="#e3e8ef"/></linearGradient>
     <filter id="g${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    edge: '#ff2d95', scan: false, pad: '#ff2d95' },
  C: { name: 'Kristall', defs: id => `<linearGradient id="m${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".35" stop-color="#bfe9ff" stop-opacity=".8"/><stop offset=".7" stop-color="#8fb8ff" stop-opacity=".75"/><stop offset="1" stop-color="#e2c8ff" stop-opacity=".9"/></linearGradient>
     <linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".3" stop-color="#ffe14a"/><stop offset=".6" stop-color="#4dffb0"/><stop offset="1" stop-color="#6b8bff"/></linearGradient>
     <filter id="g${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    edge: '#ffffff', scan: false, facet: true, pad: '#9fd8ff' },
};
// Form-Pfade (viewBox 64). Alle schweben über einer leuchtenden Plattform.
const F_TROPHY_PAD = c => `<ellipse cx="32" cy="58" rx="15" ry="3.2" fill="${c}" opacity=".35"/><ellipse cx="32" cy="58" rx="9" ry="1.8" fill="${c}" opacity=".8"/><path d="M24 57 L28 51 H36 L40 57" fill="${c}" opacity=".12"/>`;
const F_TROPHY_SHAPES = {
  ultra: ['Ultra Champions League', m => `<path d="M19 11 C2 7 2 36 25 32 M45 11 C62 7 62 36 39 32" fill="none" stroke="${m}" stroke-width="4.5" stroke-linecap="round"/><path d="M18 7 H46 C46 25 40 36 32 38 C24 36 18 25 18 7 Z" fill="${m}"/><path d="M29 38 L30 46 H34 L35 38" fill="${m}"/><ellipse cx="32" cy="7" rx="14" ry="2.3" fill="#fff" opacity=".7"/>`],
  global: ['Global Champions League', m => `<circle cx="32" cy="24" r="15" fill="${m}"/><path d="M17 24 H47 M32 9 C24 16 24 32 32 39 M32 9 C40 16 40 32 32 39 M19 17 C27 20 37 20 45 17 M19 31 C27 28 37 28 45 31" fill="none" stroke="#fff" stroke-width="1" opacity=".55"/><ellipse cx="32" cy="24" rx="25" ry="7" transform="rotate(-18 32 24)" fill="none" stroke="EDGE" stroke-width="2"/><path d="M29 39 L30 47 H34 L35 39" fill="${m}"/>`],
  star: ['Europa Star League', m => `<path d="M32 4 L37.5 17 L51 18 L40.5 27 L44 40 L32 33 L20 40 L23.5 27 L13 18 L26.5 17 Z" fill="${m}"/><path d="M32 4 L32 33 M13 18 L40.5 27 M51 18 L23.5 27" stroke="#fff" stroke-width=".8" opacity=".5"/><rect x="30.5" y="37" width="3" height="10" fill="${m}"/>`],
  orbit: ['Orbit League', m => `<circle cx="32" cy="24" r="9" fill="${m}"/><ellipse cx="32" cy="24" rx="20" ry="8" fill="none" stroke="${m}" stroke-width="3.5"/><ellipse cx="32" cy="24" rx="20" ry="8" transform="rotate(60 32 24)" fill="none" stroke="EDGE" stroke-width="1.4"/><circle cx="50" cy="20" r="2.6" fill="EDGE"/><rect x="30.5" y="33" width="3" height="14" fill="${m}"/>`],
  galactica: ['Copa Galáctica', m => `<path d="M17 7 H47 C47 26 40 37 32 39 C24 37 17 26 17 7 Z" fill="${m}"/><path d="M32 20 C36 18 39 22 36 26 C32 31 25 27 26 21 C27 14 37 12 41 18 M32 20 C28 22 29 25 32 24" fill="none" stroke="#fff" stroke-width="1.5" opacity=".85"/><path d="M29 39 L30 47 H34 L35 39" fill="${m}"/><ellipse cx="32" cy="7" rx="15" ry="2.3" fill="#fff" opacity=".6"/>`],
  condor: ['Copa Cóndor', m => `<path d="M24 8 H40 C40 24 37 34 32 37 C27 34 24 24 24 8 Z" fill="${m}"/><path d="M24 14 C16 9 8 12 3 9 C8 18 15 22 25 22 M40 14 C48 9 56 12 61 9 C56 18 49 22 39 22" fill="${m}"/><path d="M29 37 L30 47 H34 L35 37" fill="${m}"/>`],
  meister: ['Meisterschaft', m => `<path d="M32 4 L51 15 V37 L32 48 L13 37 V15 Z" fill="${m}"/><path d="M32 12 L44 19 V33 L32 40 L20 33 V19 Z" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/><path d="M32 19 L38 22.5 V29.5 L32 33 L26 29.5 V22.5 Z" fill="EDGE" opacity=".8"/>`],
  pokal: ['Nationaler Pokal', m => `<path d="M24 6 H40 V36 C40 40 24 40 24 36 Z" fill="${m}"/><rect x="24" y="17" width="16" height="3.5" fill="EDGE" opacity=".9"/><rect x="24" y="25" width="16" height="1.5" fill="EDGE" opacity=".6"/><ellipse cx="32" cy="6" rx="8" ry="2" fill="#fff" opacity=".7"/><path d="M24 12 C17 12 17 24 24 25 M40 12 C47 12 47 24 40 25" fill="none" stroke="${m}" stroke-width="2.5"/><rect x="30" y="38" width="4" height="9" fill="${m}"/>`],
  wm: ['Weltmeister', m => `<path d="M25 47 C25 38 20 32 21 25 C22 20 27 22 32 22 C37 22 42 20 43 25 C44 32 39 38 39 47 Z" fill="${m}"/><circle cx="32" cy="14" r="10" fill="EDGE" opacity=".85"/><path d="M22 14 H42 M32 4 C27 9 27 19 32 24 M32 4 C37 9 37 19 32 24" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M27 44 C31 37 24 31 29 26 M37 44 C33 37 40 31 35 26" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/>`],
  ballon: ["Ballon d'Or", m => `<circle cx="32" cy="23" r="16" fill="${m}"/><path d="M32 15 L39 20 L36.5 28 H27.5 L25 20 Z" fill="#fff" opacity=".45"/><ellipse cx="32" cy="23" rx="24" ry="5" fill="none" stroke="EDGE" stroke-width="1.8"/><path d="M28 39 L30 47 H34 L36 39" fill="${m}"/>`],
  boot: ['Torjäger', m => `<path d="M9 40 L11 22 C11 17 15 14 20 14 H28 C30 21 35 26 44 28 C52 30 57 34 57 40 V43 H9 Z" fill="${m}"/><path d="M8 43 H58 V46 H8 Z" fill="EDGE"/><path d="M12 46 L16 54 M22 46 L25 55 M36 46 L38 55 M48 46 L51 54" stroke="EDGE" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><path d="M30 22 L34 19 M33 25 L37 22" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`],
  mond: ['Mondliga-Meister', m => `<path d="M38 5 A19 19 0 1 0 50 36 A15 15 0 1 1 38 5 Z" fill="${m}"/><circle cx="24" cy="20" r="2.5" fill="#fff" opacity=".35"/><circle cx="20" cy="30" r="1.6" fill="#fff" opacity=".35"/><circle cx="28" cy="35" r="2" fill="#fff" opacity=".35"/><circle cx="45" cy="12" r="1.3" fill="EDGE"/><circle cx="52" cy="22" r=".9" fill="EDGE"/><rect x="30" y="41" width="4" height="6" fill="${m}"/>`],
  mondpokal: ['Mond-Pokal', m => `<path d="M20 9 H44 C44 26 39 35 32 37 C25 35 20 26 20 9 Z" fill="${m}"/><circle cx="27" cy="18" r="2.6" fill="none" stroke="#fff" opacity=".5"/><circle cx="36" cy="24" r="3.4" fill="none" stroke="#fff" opacity=".5"/><circle cx="31" cy="30" r="1.6" fill="none" stroke="#fff" opacity=".5"/><ellipse cx="32" cy="9" rx="12" ry="2.2" fill="#fff" opacity=".6"/><path d="M20 13 C13 13 13 24 22 25 M44 13 C51 13 51 24 42 25" fill="none" stroke="${m}" stroke-width="2.5"/><path d="M29 37 L30 47 H34 L35 37" fill="${m}"/>`],
};
F_TROPHY_SHAPES.spacecl = ['Weltraum-Champions-League', m => `<path d="M21 20 H43 C43 33 38 40 32 41 C26 40 21 33 21 20 Z" fill="${m}"/><path d="M21 24 C14 24 14 33 22 34 M43 24 C50 24 50 33 42 34" fill="none" stroke="${m}" stroke-width="2.5"/><circle cx="32" cy="11" r="7" fill="${m}"/><ellipse cx="32" cy="11" rx="13" ry="3.5" transform="rotate(-15 32 11)" fill="none" stroke="EDGE" stroke-width="1.8"/><circle cx="46" cy="4" r="1.6" fill="EDGE"/><path d="M29 41 L30 47 H34 L35 41" fill="${m}"/>`];
// Kontinentaltitel (EM, Copa América, Afrika-Cup …): schlanker Pokal mit Sternenband und Stern obendrauf
F_TROPHY_SHAPES.cont = ['Kontinentaltitel', m => `<path d="M32 2 L34.2 7.2 L39.8 7.6 L35.5 11.2 L36.9 16.6 L32 13.7 L27.1 16.6 L28.5 11.2 L24.2 7.6 L29.8 7.2 Z" fill="EDGE"/><path d="M22 18 H42 L40 24 C40 33 37 39 32 41 C27 39 24 33 24 24 Z" fill="${m}"/><path d="M24 23 C17 23 17 32 25 33 M40 23 C47 23 47 32 39 33" fill="none" stroke="${m}" stroke-width="2.4"/><path d="M26 27 h1.6 M31.2 27 h1.6 M36.4 27 h1.6" stroke="EDGE" stroke-width="2.4" stroke-linecap="round"/><path d="M29.5 41 L30.5 47 H33.5 L34.5 41" fill="${m}"/>`];
// Welcher Pokal welchen Stil bekommt: jeder Stil kommt mindestens 4-mal vor
const F_TROPHY_STYLE_OF = { cont: 'C', spacecl: 'B', ultra: 'A', orbit: 'A', meister: 'A', boot: 'A', mondpokal: 'A', star: 'B', condor: 'B', pokal: 'B', ballon: 'B', global: 'C', galactica: 'C', wm: 'C', mond: 'C' };
function futureTrophyShape(name) {
  if (/^Ultra-Champions/.test(name)) return 'ultra';
  if (/^Global-Champions/.test(name)) return 'global';
  if (/^Europa-Star/.test(name)) return 'star';
  if (/^Weltraum-Champions/.test(name)) return 'spacecl';
  if (/^Orbit/.test(name)) return 'orbit';
  if (/^Copa-Galáctica/.test(name)) return 'galactica';
  if (/^Copa-Cóndor/.test(name)) return 'condor';
  if (/^Mondliga-Meister/.test(name)) return 'mond';
  if (/^Mond-Pokal/.test(name)) return 'mondpokal';
  if (/^(Weltmeister|Klub-WM)/.test(name)) return 'wm';
  if (/^(Europameister|Copa-América|Afrikameister|Asienmeister|Gold-Cup|CONCACAF-Meister)/.test(name)) return 'cont';
  if (/^Ballon d'Or/.test(name)) return 'ballon';
  if (/Schuh|Torschützenkönig|Torjäger|Pichichi|Capocannoniere|Boot/i.test(name)) return 'boot';
  if (/Meister$/.test(name)) return 'meister';
  if (/-Sieger$/.test(name)) return 'pokal';
  return null;
}
function futureTrophySVG(shape, cls) {
  const style = F_TROPHY_STYLE_OF[shape], st = F_TROPHY_STYLES[style], id = `ft${style}`, m = `url(#m${id})`;
  const body = F_TROPHY_SHAPES[shape][1](m).replace(/EDGE/g, st.edge);
  const glow = `<g filter="url(#g${id})" stroke="${st.edge}" stroke-width="${style === 'B' ? 1.1 : 0.7}" stroke-opacity="${style === 'C' ? 0.9 : 1}">${body}</g>`;
  const scan = st.scan ? `<g opacity=".9" style="mix-blend-mode:overlay">${body.split(m).join(`url(#s${id})`)}</g>` : '';
  const facet = st.facet ? `<path d="M47 6 L48.4 10.6 L53 12 L48.4 13.4 L47 18 L45.6 13.4 L41 12 L45.6 10.6 Z" fill="url(#r${id})"/><path d="M15 34 L15.8 36.2 L18 37 L15.8 37.8 L15 40 L14.2 37.8 L12 37 L14.2 36.2 Z" fill="#fff" opacity=".9"/>` : '';
  return `<svg class="${cls} ft-svg" viewBox="0 0 64 64" aria-hidden="true"><defs>${st.defs(id)}</defs>${F_TROPHY_PAD(st.pad)}${glow}${scan}${facet}</svg>`;
}
const trophyIconBase = trophyIcon;
trophyIcon = function (name, cls = 'ti-svg') {
  const shape = isFuture() ? futureTrophyShape(name) : null;
  return shape ? futureTrophySVG(shape, cls) : trophyIconBase(name, cls);
};

// ---------- Weltraum-Derby: Mond gegen Mars ----------
const planetOf = n => (S.clubs[n] ? ({ mond: 'Mond', mars: 'Mars' })[clubLeague(n).id] || 'Erde' : 'Erde');
const flavorMatchBase = flavorMatch;
flavorMatch = function (c, L) {
  flavorMatchBase(c, L);
  if (!isFuture() || S.youth || !SPACE_CONFS.includes(L.conf) || !marsOpen() || c.comp !== euroName() || !chance(0.6)) return;
  const other = L.id === 'mond' ? 'mars' : 'mond';
  const opp = pick(clubsIn(other).sort((a, b) => clubStr(b) - clubStr(a)).slice(0, 4));
  if (!opp) return;
  c.opp = opp;
  c.spaceDerby = true;
  c.situation = `🌍 WELTRAUM-DERBY! ${L.id === 'mond' ? 'Mond gegen Mars' : 'Mars gegen Mond'} – das größte Duell des Sonnensystems. Die Fans auf dem Mars sehen jede Szene mit 12 Minuten Verspätung, trotzdem singen alle mit. ` + c.situation;
};
const derbyResultBase = derbyResult;
derbyResult = function (c, us, them) {
  let text = derbyResultBase(c, us, them);
  if (!c.spaceDerby) return text;
  S.spaceDerby = S.spaceDerby || { w: 0, d: 0, l: 0 };
  const p = S.player;
  if (us > them) { S.spaceDerby.w++; p.popularity = clamp(p.popularity + 4, 0, 100); text += ` 🌍 Weltraum-Derby gewonnen! Auf deinem Planeten wird die ganze Nacht gefeiert.`; queueFx('fanfare'); }
  else if (us < them) { S.spaceDerby.l++; p.popularity = clamp(p.popularity - 2, 0, 100); text += ` 🌍 Weltraum-Derby verloren. Die Fans vom anderen Planeten schicken hämische Funksprüche.`; }
  else { S.spaceDerby.d++; text += ' 🌍 Unentschieden im Weltraum-Derby.'; }
  return text;
};

// ---------- Erfolge für Mond, Mars und Serum ----------
ACHIEVEMENTS.push(
  { id: 'planets', name: 'Auf allen Planeten', desc: 'Spiele in einer Karriere auf der Erde, auf dem Mond und auf dem Mars.',
    test: () => { const w = new Set(S.history.filter(h => !h.youth && !h.banned && S.clubs[h.club]).map(h => planetOf(h.club))); return w.has('Erde') && w.has('Mond') && w.has('Mars'); } },
  { id: 'mondking', name: 'Mondkönig', desc: 'Werde Mondliga-Meister.', test: () => S.titles.some(t => t.startsWith('Mondliga-Meister')) },
  { id: 'marsking', name: 'Herrscher des roten Planeten', desc: 'Werde Mars-Meister.', test: () => S.titles.some(t => t.startsWith('Mars-Meister')) },
  { id: 'spacecl', name: 'Weltraum-Sieger', desc: 'Gewinne die Weltraum-Champions-League.', test: () => S.titles.some(t => t.startsWith('Weltraum-Champions-League-Sieger')) },
  { id: 'spacederby', name: 'Weltraum-Derbykönig', desc: 'Gewinne 3 Weltraum-Derbys zwischen Mond und Mars.', test: () => !!S.spaceDerby && S.spaceDerby.w >= 3 },
  { id: 'goal50', name: 'Tor mit 50', desc: 'Schieße mit 50 Jahren noch ein Tor (geht nur mit dem Serum).', test: () => S.history.some(h => !h.youth && h.age >= 50 && h.goals >= 1) },
  { id: 'holo10', name: 'Hologramm-Jäger', desc: 'Gewinne 10 Duelle in der Holo-Trainingshalle.', test: () => !!S.holoDuels && S.holoDuels.w >= 10 },
);

// ---------- Mein Sonnensystem: Flugroute (Karte) und Reise-Logbuch ----------
const SOLAR_POS = { Erde: [70, 112, 34, 'e', '🌍'], Mond: [165, 52, 16, 'm', '🌙'], Mars: [268, 120, 24, 'r', '🔴'] };
// Kurzer Titelname für das Logbuch
const shortTitle = t => t.replace(/ \(.*\)$/, '').replace(/-Sieger$/, '').replace(/-Champions-League$/, ' CL').replace(/-League$/, ' League').replace(/^Europa-Star /, 'Europa Star ');
function solarStations() {
  const list = [];
  for (const h of S.history.filter(x => !x.youth && !x.banned && S.clubs[x.club])) {
    const titles = S.titles.filter(t => t.endsWith(`(${seasonLabel(h.year)})`) && (S.titleLog || []).some(l => l.club === h.club && t.startsWith(l.title)));
    const last = list[list.length - 1];
    if (last && last.club === h.club) { last.seasons++; last.titles.push(...titles); continue; }
    list.push({ year: h.year, club: h.club, planet: planetOf(h.club), seasons: 1, titles });
  }
  return list;
}
function renderSolarCard() {
  if (!isFuture() || !S.history) return '';
  const st = solarStations();
  if (!st.length) return '';
  const per = {};
  for (const s of st) { const p = per[s.planet] = per[s.planet] || { seasons: 0, titles: 0 }; p.seasons += s.seasons; p.titles += s.titles.length; }
  // Reihenfolge der besuchten Planeten für die Flugbahn
  const order = st.map(s => s.planet).filter((p, i, a) => i === 0 || a[i - 1] !== p);
  const path = order.slice(1).map((to, i) => {
    const [x1, y1] = SOLAR_POS[order[i]], [x2, y2] = SOLAR_POS[to];
    const bend = 38 + (i % 2) * 18;
    return `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - bend} ${x2} ${y2}" fill="none" stroke="#7df9ff" stroke-width="2.5" stroke-dasharray="6 5" filter="url(#sgl)"/>`;
  }).join('');
  const now = order[order.length - 1];
  const planets = Object.entries(SOLAR_POS).map(([name, [x, y, r, g]]) => {
    const p = per[name];
    const labelY = name === 'Mond' ? y + r + 18 : y + r + 20;
    return `<g opacity="${p ? 1 : 0.3}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#s${g})"/>
      <text x="${x}" y="${labelY}" fill="#fff" font-weight="700" font-size="13" text-anchor="middle">${name}</text>
      <text x="${x}" y="${labelY + 13}" fill="#9ab" font-size="10.5" text-anchor="middle">${p ? `${p.seasons} ${p.seasons === 1 ? 'Saison' : 'Saisons'} · ${p.titles} ${p.titles === 1 ? 'Titel' : 'Titel'}` : 'noch nicht besucht'}</text></g>`;
  }).join('');
  const [rx, ry, rr] = SOLAR_POS[now];
  const svg = `<svg viewBox="0 0 330 186" class="solar-map" role="img" aria-label="Karte deiner Reise durchs Sonnensystem">
    <defs><radialGradient id="se" cx=".35" cy=".3"><stop offset="0" stop-color="#7ec8ff"/><stop offset=".5" stop-color="#2f7de1"/><stop offset="1" stop-color="#0b3a8a"/></radialGradient>
    <radialGradient id="sm" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#c9ccd4"/><stop offset="1" stop-color="#6c707c"/></radialGradient>
    <radialGradient id="sr" cx=".35" cy=".3"><stop offset="0" stop-color="#ffb38a"/><stop offset=".5" stop-color="#e2542a"/><stop offset="1" stop-color="#7a1f0b"/></radialGradient>
    <filter id="sgl"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    ${path}${planets}<text x="${rx + rr - 4}" y="${ry - rr + 2}" font-size="16">🚀</text></svg>`;
  const shown = st.slice(-8);
  const log = shown.map(s => {
    const cnt = {};
    s.titles.map(shortTitle).forEach(t => { cnt[t] = (cnt[t] || 0) + 1; });
    const ts = Object.entries(cnt).map(([t, n]) => (n > 1 ? `${n}× ${t}` : t));
    return `<li><i>${SOLAR_POS[s.planet][4]}</i><b>${s.year}</b><span>${esc(s.club)}</span><small>${s.planet}${ts.length ? ` · 🏆 ${esc(ts.slice(0, 2).join(', '))}${ts.length > 2 ? ` +${ts.length - 2}` : ''}` : ''}</small></li>`;
  }).join('');
  const worlds = Object.keys(per).length;
  return `<section class="card solar-card"><div class="solar-stars"></div>
    <h2>MEIN SONNENSYSTEM</h2>${svg}
    <ul class="solar-log">${st.length > shown.length ? '<li class="more">…</li>' : ''}${log}</ul>
    <p class="solar-foot"><span class="solar-badge">${worlds} von 3 Welten</span> ${order.length - 1} ${order.length - 1 === 1 ? 'Planetenwechsel' : 'Planetenwechsel'}</p>
  </section>`;
}
