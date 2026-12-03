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
  if (sp === 'rttf') return card('f-crystal', 'ULTRA CL', `SIEGER ${y}`, '🏆', '--a:#0a1a6b;--b:#1f4fd1;--c:#7df9ff');
  if (sp === 'rttf-el') return card('f-glitch', 'EUROPA STAR', 'SIEGER', '⭐', '--a:#ff8a00;--b:#ffd200');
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
