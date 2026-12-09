'use strict';

// ---------- 1990-Modus ----------
// Startet in der Saison 1990/91 mit den damaligen Ligen, Vereinen und Nationalmannschaften.
// Die Geschichte läuft mit: Premier League ab 1992, Champions League ab 1992/93,
// Pokalsieger-Pokal bis 1999, UEFA-Pokal bis 2009, Wiedervereinigung 1991, Zerfall von
// Sowjetunion, Jugoslawien und Tschechoslowakei. Die Stärkewerte sind grobe Schätzungen.

const RETRO_YEAR = 1990;

// Die heutigen Daten merken, damit man zwischen den Modi wechseln kann
const ERA_MODERN = {
  leagues: JSON.parse(JSON.stringify(LEAGUES)),
  nations: JSON.parse(JSON.stringify(NATIONS)),
  uefa: { ...CLUB_COMPS.UEFA },
  conmebol: { ...CLUB_COMPS.CONMEBOL },
  extraConmebol: EXTRA_OPPONENTS.CONMEBOL.slice(),
};

const RETRO_LEAGUES = [
  {
    id: 'bl', name: 'Bundesliga', country: 'de', cup: 'DFB-Pokal', champion: 'Deutscher Meister',
    cl: 1, el: 3, topScorer: 'Torjägerkanone', scorerBase: 22, top5: true,
    clubs: [
      ['FC Bayern München', 84], ['1. FC Köln', 80], ['SV Werder Bremen', 81], ['Eintracht Frankfurt', 80],
      ['VfB Stuttgart', 79], ['Bayer 04 Leverkusen', 79], ['1. FC Kaiserslautern', 78], ['Hamburger SV', 78],
      ['Borussia Dortmund', 77], ['Borussia Mönchengladbach', 75], ['Fortuna Düsseldorf', 73], ['Karlsruher SC', 73],
      ['1. FC Nürnberg', 73], ['VfL Bochum', 72], ['Bayer 05 Uerdingen', 71], ['SG Wattenscheid 09', 70],
      ['FC St. Pauli', 70], ['Hertha BSC', 68],
    ],
  },
  {
    id: 'bl2', name: '2. Bundesliga', country: 'de', cup: 'DFB-Pokal', champion: 'Zweitliga-Meister',
    cl: 0, el: 0, topScorer: 'Torschützenkönig der 2. Bundesliga', scorerBase: 18, top5: false,
    clubs: [
      ['FC Schalke 04', 70], ['MSV Duisburg', 68], ['Stuttgarter Kickers', 67], ['Hannover 96', 66],
      ['1. FC Saarbrücken', 66], ['FC 08 Homburg', 66], ['SV Waldhof Mannheim', 66], ['SC Freiburg', 64],
      ['Eintracht Braunschweig', 64], ['VfL Osnabrück', 63], ['SV Darmstadt 98', 63], ['SC Fortuna Köln', 63],
      ['Rot-Weiss Essen', 63], ['SV Meppen', 62], ['Alemannia Aachen', 62], ['Blau-Weiß 90 Berlin', 61],
      ['Preußen Münster', 61], ['VfB Oldenburg', 60], ['SpVgg Unterhaching', 60], ['BVL 08 Remscheid', 59],
    ],
  },
  {
    id: 'pl', name: 'First Division', country: 'en', cup: 'FA Cup', champion: 'Englischer Meister',
    cl: 1, el: 1, topScorer: 'Torschützenkönig der First Division', scorerBase: 21, top5: true,
    clubs: [
      ['FC Liverpool', 86], ['FC Arsenal', 84], ['Manchester United', 83], ['Tottenham Hotspur', 81],
      ['FC Everton', 80], ['Nottingham Forest', 80], ['Aston Villa', 79], ['Leeds United', 79],
      ['Crystal Palace', 77], ['Manchester City', 77], ['FC Chelsea', 77], ['Queens Park Rangers', 75],
      ['FC Southampton', 75], ['FC Wimbledon', 75], ['Norwich City', 74], ['Coventry City', 74],
      ['Derby County', 73], ['Sheffield United', 73], ['Luton Town', 71], ['AFC Sunderland', 71],
    ],
  },
  {
    id: 'laliga', name: 'Primera División', country: 'es', cup: 'Copa del Rey', champion: 'Spanischer Meister',
    cl: 1, el: 3, topScorer: 'Pichichi', scorerBase: 21, top5: true,
    clubs: [
      ['Real Madrid', 86], ['FC Barcelona', 86], ['Atlético Madrid', 81], ['FC Valencia', 79],
      ['Athletic Bilbao', 77], ['Real Sociedad', 77], ['FC Sevilla', 75], ['CA Osasuna', 74],
      ['Sporting Gijón', 74], ['Real Saragossa', 74], ['Real Oviedo', 73], ['Real Valladolid', 72],
      ['RCD Mallorca', 72], ['Espanyol Barcelona', 72], ['Real Betis', 72], ['CD Logroñés', 71],
      ['CD Teneriffa', 71], ['Burgos CF', 70], ['Cádiz CF', 69], ['CD Castellón', 69],
    ],
  },
  {
    id: 'seriea', name: 'Serie A', country: 'it', cup: 'Coppa Italia', champion: 'Italienischer Meister',
    cl: 1, el: 4, topScorer: 'Capocannoniere', scorerBase: 19, top5: true,
    clubs: [
      ['AC Mailand', 89], ['Inter Mailand', 87], ['SSC Neapel', 86], ['Sampdoria Genua', 86],
      ['Juventus Turin', 85], ['AS Rom', 82], ['AC Florenz', 80], ['Lazio Rom', 79],
      ['FC Turin', 79], ['CFC Genua', 78], ['Parma Calcio', 77], ['Atalanta Bergamo', 77],
      ['FC Bologna', 76], ['AS Bari', 74], ['Cagliari Calcio', 73], ['US Lecce', 72],
      ['Pisa SC', 71], ['AC Cesena', 71],
    ],
  },
  {
    id: 'ligue1', name: 'Division 1', country: 'fr', cup: 'Coupe de France', champion: 'Französischer Meister',
    cl: 1, el: 3, topScorer: 'Torschützenkönig der Division 1', scorerBase: 20, top5: true,
    clubs: [
      ['Olympique Marseille', 87], ['AS Monaco', 82], ['Girondins Bordeaux', 79], ['AJ Auxerre', 78],
      ['Paris Saint-Germain', 77], ['FC Nantes', 76], ['Montpellier HSC', 76], ['Olympique Lyon', 75],
      ['AS Saint-Étienne', 75], ['FC Sochaux', 74], ['OSC Lille', 73], ['FC Toulouse', 73],
      ['FC Metz', 73], ['OGC Nizza', 72], ['AS Cannes', 72], ['Stade Malherbe Caen', 71],
      ['Stade Brest', 71], ['SC Toulon', 70], ['AS Nancy', 70], ['Stade Rennes', 70],
    ],
  },
  {
    id: 'ered', name: 'Eredivisie', country: 'nl', cup: 'KNVB-Beker', champion: 'Niederländischer Meister',
    cl: 1, el: 2, topScorer: 'Torschützenkönig der Eredivisie', scorerBase: 22, top5: false,
    clubs: [
      ['PSV Eindhoven', 82], ['Ajax Amsterdam', 82], ['Feyenoord Rotterdam', 77], ['FC Twente', 73],
      ['Vitesse Arnheim', 73], ['FC Groningen', 72], ['FC Utrecht', 71], ['Roda JC Kerkrade', 71],
      ['Willem II Tilburg', 69], ['Sparta Rotterdam', 69], ['MVV Maastricht', 68], ['FC Den Haag', 68],
      ['RKC Waalwijk', 67], ['Fortuna Sittard', 67], ['FC Volendam', 67], ['NEC Nijmegen', 66],
      ['FC Den Bosch', 65], ['SVV Schiedam', 64],
    ],
  },
  {
    // Dritte Liga: heißt bis 2008 Regionalliga, danach 3. Liga
    id: 'rl', name: 'Regionalliga', country: 'de', cup: 'DFB-Pokal', champion: 'Regionalliga-Meister',
    cl: 0, el: 0, topScorer: 'Torschützenkönig der Regionalliga', scorerBase: 18, top5: false,
    clubs: [
      ['TSV 1860 München', 60], ['1. FSV Mainz 05', 59], ['Kickers Offenbach', 58], ['Arminia Bielefeld', 58],
      ['Wuppertaler SV', 57], ['VfL Wolfsburg', 56], ['KSV Hessen Kassel', 56], ['Rot-Weiß Oberhausen', 56],
      ['SSV Ulm 1846', 55], ['SpVgg Greuther Fürth', 55], ['SpVgg Bayreuth', 54], ['Holstein Kiel', 54],
      ['SC Paderborn 07', 54], ['FC Augsburg', 53],
    ],
  },
];

// Nationalmannschaften 1990. from/until: erstes/letztes Turnierjahr (Sommer), successor: Nachfolgestaat
const RETRO_NATIONS = [
  { name: 'Deutschland', str: 88, conf: 'UEFA', country: 'de' },
  { name: 'Italien', str: 87, conf: 'UEFA', country: 'it' },
  { name: 'Niederlande', str: 85, conf: 'UEFA', country: 'nl' },
  { name: 'England', str: 84, conf: 'UEFA', country: 'en' },
  { name: 'Jugoslawien', str: 83, conf: 'UEFA', until: 1992, successor: 'Serbien' },
  { name: 'Sowjetunion', str: 82, conf: 'UEFA', until: 1992, successor: 'Russland' },
  { name: 'Spanien', str: 82, conf: 'UEFA', country: 'es' },
  { name: 'Belgien', str: 81, conf: 'UEFA', country: 'be' },
  { name: 'Frankreich', str: 80, conf: 'UEFA', country: 'fr' },
  { name: 'Dänemark', str: 80, conf: 'UEFA' },
  { name: 'Rumänien', str: 80, conf: 'UEFA' },
  { name: 'Tschechoslowakei', str: 80, conf: 'UEFA', until: 1994, successor: 'Tschechien' },
  { name: 'Irland', str: 79, conf: 'UEFA' },
  { name: 'Schweden', str: 79, conf: 'UEFA' },
  { name: 'Portugal', str: 78, conf: 'UEFA', country: 'pt' },
  { name: 'Bulgarien', str: 77, conf: 'UEFA' },
  { name: 'Schottland', str: 77, conf: 'UEFA', country: 'sco' },
  { name: 'Österreich', str: 76, conf: 'UEFA', country: 'at' },
  { name: 'Schweiz', str: 76, conf: 'UEFA', country: 'ch' },
  { name: 'Polen', str: 76, conf: 'UEFA' },
  { name: 'Norwegen', str: 76, conf: 'UEFA' },
  { name: 'Ungarn', str: 74, conf: 'UEFA' },
  { name: 'Griechenland', str: 72, conf: 'UEFA' },
  { name: 'Türkei', str: 71, conf: 'UEFA', country: 'tr' },
  { name: 'Albanien', str: 64, conf: 'UEFA' },
  // Nachfolgestaaten
  { name: 'Russland', str: 80, conf: 'UEFA', from: 1992 },
  { name: 'Serbien', str: 78, conf: 'UEFA', from: 1992 },
  { name: 'Kroatien', str: 80, conf: 'UEFA', from: 1994 },
  { name: 'Ukraine', str: 74, conf: 'UEFA', from: 1994 },
  { name: 'Tschechien', str: 79, conf: 'UEFA', from: 1994 },
  { name: 'Bosnien und Herzegowina', str: 68, conf: 'UEFA', from: 1996 },
  { name: 'Kosovo', str: 62, conf: 'UEFA', from: 2016 },
  // Rest der Welt
  { name: 'Brasilien', str: 86, conf: 'CONMEBOL', country: 'br' },
  { name: 'Argentinien', str: 85, conf: 'CONMEBOL', country: 'ar' },
  { name: 'Kolumbien', str: 79, conf: 'CONMEBOL' },
  { name: 'Uruguay', str: 79, conf: 'CONMEBOL' },
  { name: 'Chile', str: 76, conf: 'CONMEBOL' },
  { name: 'Paraguay', str: 74, conf: 'CONMEBOL' },
  { name: 'Ecuador', str: 70, conf: 'CONMEBOL' },
  { name: 'Kamerun', str: 78, conf: 'CAF' },
  { name: 'Nigeria', str: 76, conf: 'CAF' },
  { name: 'Marokko', str: 74, conf: 'CAF' },
  { name: 'Ägypten', str: 73, conf: 'CAF' },
  { name: 'Ghana', str: 72, conf: 'CAF' },
  { name: 'Elfenbeinküste', str: 72, conf: 'CAF' },
  { name: 'Senegal', str: 68, conf: 'CAF' },
  { name: 'Südkorea', str: 73, conf: 'AFC' },
  { name: 'Saudi-Arabien', str: 72, conf: 'AFC', country: 'sa' },
  { name: 'Iran', str: 70, conf: 'AFC' },
  { name: 'Australien', str: 70, conf: 'AFC' },
  { name: 'Japan', str: 68, conf: 'AFC' },
  { name: 'Mexiko', str: 77, conf: 'CONCACAF' },
  { name: 'USA', str: 70, conf: 'CONCACAF', country: 'us' },
  { name: 'Kanada', str: 68, conf: 'CONCACAF' },
];

// Wiedervereinigung: Ab 1991/92 spielen Klubs aus der ehemaligen DDR mit
const RETRO_EAST = { year: 1991, bl: [['FC Hansa Rostock', 72], ['Dynamo Dresden', 70]], bl2: [['FC Carl Zeiss Jena', 64], ['Chemnitzer FC', 63]],
  rl: [['Hallescher FC', 56], ['FC Rot-Weiß Erfurt', 56], ['VfB Leipzig', 57], ['1. FC Union Berlin', 55]] };
// Neue Vereine, die im Lauf der Jahre dazukommen (Jahr, Liga, Name, Stärke)
const RETRO_NEWCOMERS = [
  [1991, 'pl', 'West Ham United', 75], [1991, 'laliga', 'Deportivo La Coruña', 74], [1991, 'ligue1', 'RC Lens', 73],
  [1992, 'pl', 'Blackburn Rovers', 75], [1992, 'ligue1', 'RC Straßburg', 72], [1993, 'pl', 'Newcastle United', 78],
  [1998, 'laliga', 'FC Villarreal', 72], [2004, 'seriea', 'Udinese Calcio', 74], [2004, 'seriea', 'Hellas Verona', 72],
  [2006, 'rl', 'FC Ingolstadt 04', 57], [2007, 'rl', 'TSG Hoffenheim', 64], [2009, 'rl', 'RB Leipzig', 64], [2009, 'rl', '1. FC Heidenheim', 56],
];
// Vereine mit reichen Geldgebern wachsen schnell
const RETRO_INVESTORS = { 'TSG Hoffenheim': 80, 'RB Leipzig': 84 };

// Titel der alten Wettbewerbe (statt „Europapokal-der-Landesmeister-Sieger“)
const COMP_TITLES = {
  'Europapokal der Landesmeister': 'Europapokalsieger der Landesmeister',
  'Europapokal der Pokalsieger': 'Europapokalsieger der Pokalsieger',
};

let eraApplied = 'now';
const ERA_ICON = { '1990': '📼', '2100': '🚀' };
const isRetro = () => !!(S && S.era === '1990');
const clone = x => JSON.parse(JSON.stringify(x));

// Tauscht Ligen und Nationen aus (die Listen bleiben dieselben Objekte, nur der Inhalt wechselt)
function applyEra(era) {
  if (era === eraApplied) return;
  eraApplied = era;
  const retro = era === '1990', future = era === '2100';
  LEAGUES.splice(0, LEAGUES.length, ...clone(retro ? RETRO_LEAGUES : future ? FUTURE_LEAGUES : ERA_MODERN.leagues));
  NATIONS.splice(0, NATIONS.length, ...clone(retro ? RETRO_NATIONS.filter(n => !n.from)
    : future ? ERA_MODERN.nations.map(n => ({ ...n, str: FUTURE_NATION_STR[n.name] || n.str })).concat(FUTURE_EXTRA_NATIONS) : ERA_MODERN.nations));
  Object.assign(CLUB_COMPS.UEFA, ERA_MODERN.uefa);
  Object.assign(CLUB_COMPS.CONMEBOL, ERA_MODERN.conmebol);
  EXTRA_OPPONENTS.CONMEBOL = ERA_MODERN.extraConmebol.slice();
  if (future) futureComps();
  delete PROMOTION.down;
}

// Jedes Jahr: Namen, Europapokal-Plätze, Länder und Vereine passend zur Geschichte
function syncEra() {
  if (!S || !S.player || S.phase === 'create') { applyEra(S && S.era ? S.era : S && S.heir && S.heir.era ? S.heir.era : 'now'); return; }
  applyEra(S.era === '1990' || S.era === '2100' ? S.era : 'now');
  if (!isRetro()) return;
  const y = S.year, summer = y + 1;
  const L = id => leagueById(id);
  const modernL = id => ERA_MODERN.leagues.find(l => l.id === id);
  // Namen der Ligen
  L('pl').name = y >= 1992 ? 'Premier League' : 'First Division';
  L('pl').topScorer = `Torschützenkönig der ${L('pl').name}`;
  L('laliga').name = y >= 2016 ? 'LaLiga' : 'Primera División';
  L('ligue1').name = y >= 2002 ? 'Ligue 1' : 'Division 1';
  L('ligue1').topScorer = `Torschützenkönig der ${L('ligue1').name}`;
  // Europapokale
  const U = CLUB_COMPS.UEFA;
  U.cl = y >= 1992 ? 'Champions League' : 'Europapokal der Landesmeister';
  U.el = y >= 2009 ? 'Europa League' : 'UEFA-Pokal';
  U.ecl = y < 1999 ? 'Europapokal der Pokalsieger' : y >= 2021 ? 'Conference League' : null;
  // Plätze: anfangs nur der Meister, ab 1997 auch der Zweite, ab 1999 mehrere
  const elOld = { bl: 3, pl: y >= 1995 ? 3 : y >= 1991 ? 2 : 1, laliga: 3, seriea: 4, ligue1: 3, ered: 2, bl2: 0 };
  for (const id of Object.keys(elOld)) {
    const lg = L(id);
    if (!lg) continue;
    if (y >= 2009) { lg.cl = modernL(id).cl; lg.el = modernL(id).el; delete lg.ecl; }
    else if (y >= 1999) { lg.cl = id === 'bl2' ? 0 : 3; lg.el = elOld[id]; lg.ecl = 0; }
    else { lg.cl = id === 'bl2' ? 0 : y >= 1997 ? 2 : 1; lg.el = elOld[id]; lg.ecl = 0; }
  }
  // 1991/92: Bundesliga mit 20 Vereinen, danach steigen vier ab
  if (y === 1991) PROMOTION.down = 4; else delete PROMOTION.down;
  L('rl').name = y >= 2008 ? '3. Liga' : 'Regionalliga';
  L('rl').champion = y >= 2008 ? 'Drittliga-Meister' : 'Regionalliga-Meister';
  L('rl').topScorer = `Torschützenkönig der ${L('rl').name}`;
  eraNations(summer);
  eraEvents(y);
}

// Länder entstehen und zerfallen, Stärken nähern sich langsam der Gegenwart an
function eraNations(summer) {
  const t = clamp((summer - 1992) / 28, 0, 1);
  const list = RETRO_NATIONS.filter(n => (!n.from || summer >= n.from) && (!n.until || summer <= n.until)).map(n => {
    const m = ERA_MODERN.nations.find(x => x.name === n.name);
    return { ...n, str: m ? Math.round(n.str + (m.str - n.str) * t) : n.str, country: n.country || (m && m.country) };
  });
  NATIONS.splice(0, NATIONS.length, ...list);
  const gone = RETRO_NATIONS.find(n => n.name === S.player.nation && n.until && summer > n.until);
  if (gone) {
    const old = S.player.nation;
    S.player.nation = gone.successor;
    sendMail('Fußballverband', `Dein Land ${old} gibt es nicht mehr. Ab jetzt spielst du für ${gone.successor}.`);
    toast(`🗺️ ${old} zerfällt – du spielst jetzt für ${gone.successor}!`);
  }
  if (S.rival && RETRO_NATIONS.some(n => n.name === S.rival.nation && n.until && summer > n.until)) S.rival.nation = RETRO_NATIONS.find(n => n.name === S.rival.nation).successor;
}

// Einmalige Ereignisse der Geschichte
function eraEvents(y) {
  S.eraDone = S.eraDone || [];
  if (y >= RETRO_EAST.year && !S.eraDone.includes('east')) {
    S.eraDone.push('east');
    for (const [lg, list] of [['bl', RETRO_EAST.bl], ['bl2', RETRO_EAST.bl2], ['rl', RETRO_EAST.rl]]) for (const [n, str] of list) if (!S.clubs[n]) S.clubs[n] = { league: lg, base: str, drift: 0 };
    sendMail('Kicker', 'Deutschland ist wiedervereint! Ab dieser Saison spielen Hansa Rostock und Dynamo Dresden in der Bundesliga, Carl Zeiss Jena und der Chemnitzer FC in der 2. Liga.');
  }
  if (y >= 1992 && !S.eraDone.includes('pl')) {
    S.eraDone.push('pl');
    sendMail('Kicker', 'Neue Zeiten: In England startet die Premier League, und aus dem Europapokal der Landesmeister wird die Champions League – mit einer eigenen Hymne.');
  }
  if (y >= 1999 && !S.eraDone.includes('cwc')) { S.eraDone.push('cwc'); sendMail('Kicker', 'Der Europapokal der Pokalsieger wird abgeschafft. Die Pokalsieger spielen ab jetzt im UEFA-Pokal.'); }
  if (y >= 2009 && !S.eraDone.includes('el')) { S.eraDone.push('el'); sendMail('Kicker', 'Aus dem UEFA-Pokal wird die Europa League.'); }
  // Neue Vereine
  for (const [yr, lg, n, str] of RETRO_NEWCOMERS) {
    if (y < yr || S.clubs[n] || !leagueById(lg)) continue;
    S.clubs[n] = { league: lg, base: str, drift: 0 };
    sendMail('Kicker', `Neu dabei: ${n} spielt ab dieser Saison in der ${leagueById(lg).name}.`);
  }
  // Regeln, die sich ändern
  const news = [
    [1992, 'rueckpass', 'Neue Regel: Der Torwart darf einen Rückpass nicht mehr in die Hand nehmen.'],
    [1992, 'tv', 'Privatfernsehen zeigt jetzt die Bundesliga – es fließt viel mehr Geld in den Fußball. Die Gehälter steigen.'],
    [1994, 'dreipunkte', 'Ab jetzt gibt es für einen Sieg 3 Punkte statt 2 – erst in Italien und Frankreich, ein Jahr später auch in Deutschland und Spanien.'],
    [1996, 'bosman', 'Das Bosman-Urteil: Spieler dürfen bei Vertragsende ablösefrei wechseln, und die Ausländer-Beschränkung fällt.'],
    [1996, 'golden', 'Neue Regel: Golden Goal! In der Verlängerung entscheidet das erste Tor sofort das Spiel.'],
    [1998, 'graetsche', 'Neue Regel: Die Grätsche von hinten gibt ab sofort Rot.'],
    [2000, 'libero', 'Der Libero stirbt aus: Die Trainer spielen jetzt mit Viererkette.'],
    [2002, 'euro', 'Der Euro ist da! D-Mark, Lire, Peseten und Francs gibt es nicht mehr.'],
    [2004, 'goldenEnd', 'Das Golden Goal wird wieder abgeschafft. Ab jetzt gibt es wieder normale Verlängerung.'],
    [2008, 'dritte', 'Aus der Regionalliga wird die neue 3. Liga.'],
  ];
  for (const [yr, id, text] of news) if (y >= yr && !S.eraDone.includes(id)) { S.eraDone.push(id); if (y <= yr + 1) sendMail('Kicker', text); }
  // Der Libero wird Innenverteidiger
  if (y >= 2000 && S.player.pos === 'LIB') { S.player.pos = 'IV'; sendMail('Trainer', 'Den Libero gibt es nicht mehr. Ab sofort spielst du Innenverteidiger in der Viererkette.'); toast('🔁 Du spielst jetzt Innenverteidiger'); }
}

// Pokalsieger spielen bis 1999 im Europapokal der Pokalsieger
function retroCupWinner(club) {
  if (!isRetro() || S.year >= 1999 || !CLUB_COMPS.UEFA.ecl || club !== S.clubId) return false;
  const L = clubLeague(club);
  return S.titles.includes(`${L.cup}-Sieger (${seasonLabel(S.year - 1)})`) && (S.titleLog || []).some(t => t.club === club && t.title === `${L.cup}-Sieger`);
}

// Turnierrunden wie damals: WM mit 24 bzw. 32 Teams, EM mit 8, 16 oder 24 Teams
function eraRounds(rounds, wm, summer) {
  if (!isRetro()) return rounds;
  if (wm && summer < 2026) return rounds.filter(r => r !== 'Sechzehntelfinale');
  if (!wm && summer < 1996) return rounds.filter(r => !['Achtelfinale', 'Viertelfinale'].includes(r));
  if (!wm && summer < 2016) return rounds.filter(r => r !== 'Achtelfinale');
  return rounds;
}

// ---------- Retro-Herausforderungen ----------
const RCH_KEY = 'fussballkarriere-herausforderungen-1990';
const titleIn = (club, test) => (S.titleLog || []).some(t => t.club === club && test(t.title));
// Titel in einer bestimmten Saison mit einem bestimmten Verein (z. B. CL-Sieg mit Dortmund vor 2000)
const titleWithBefore = (club, test, year) => S.history.some(h => h.club === club && !h.youth && h.year < year && S.titles.some(t => test(t) && t.endsWith(`(${seasonLabel(h.year)})`)));
const RETRO_CHALLENGES = [
  { id: 'r-fck', level: 'Einfach', name: 'Die Roten Teufel', text: 'Werde mit dem 1. FC Kaiserslautern Deutscher Meister.', nation: 'Deutschland', pos: 'ST', club: '1. FC Kaiserslautern', age: 19, rating: 66, test: () => titleAt('1. FC Kaiserslautern', 'Deutscher Meister') },
  { id: 'r-kaiser', level: 'Einfach', name: 'Der Kaiser kehrt zurück', text: 'Werde mit Deutschland vor dem Jahr 2000 Weltmeister.', nation: 'Deutschland', pos: 'ZOM', club: null, age: 17, rating: 58, test: () => S.titles.some(t => /^Weltmeister (\d{4})$/.test(t) && +t.slice(-4) < 2000) },
  { id: 'r-uerdingen', level: 'Mittel', name: 'Das Wunder von Uerdingen', text: 'Gewinne mit Bayer 05 Uerdingen den DFB-Pokal.', nation: 'Deutschland', pos: 'ZOM', club: 'Bayer 05 Uerdingen', age: 19, rating: 63, test: () => titleAt('Bayer 05 Uerdingen', 'DFB-Pokal-Sieger') },
  { id: 'r-schalke', level: 'Mittel', name: 'Königsblaue Eurofighter', text: 'Steig mit Schalke 04 aus der 2. Liga auf und gewinne den UEFA-Pokal.', nation: 'Deutschland', pos: 'IV', club: 'FC Schalke 04', age: 19, rating: 63, test: () => titleAt('FC Schalke 04', 'UEFA-Pokal-Sieger') },
  { id: 'r-cwc', level: 'Mittel', name: 'Der letzte Pokalsieger', text: 'Gewinne den Europapokal der Pokalsieger – den gibt es nur bis 1999.', nation: 'Spanien', pos: 'ST', club: null, age: 17, rating: 58, test: () => S.titles.some(t => t.startsWith('Europapokalsieger der Pokalsieger')) },
  { id: 'r-napoli', level: 'Mittel', name: 'Maradonas Erbe', text: 'Gewinne mit dem SSC Neapel den Landesmeister-Pokal oder die Champions League.', nation: 'Argentinien', pos: 'ZOM', club: 'SSC Neapel', age: 19, rating: 68, test: () => titleIn('SSC Neapel', isCLTitle) },
  { id: 'r-bvb', level: 'Mittel', name: 'Auf der Suche nach dem verlorenen Henkelpott', text: 'Gewinne mit Borussia Dortmund vor dem Jahr 2000 die Champions League.', nation: 'Deutschland', pos: 'ST', club: 'Borussia Dortmund', age: 19, rating: 66, test: () => titleWithBefore('Borussia Dortmund', isCLTitle, 2000) },
  { id: 'r-hansa', level: 'Schwer', name: 'Hansa an die Spitze', text: 'Werde mit Hansa Rostock Deutscher Meister. Du startest 1991, wenn Hansa in die Bundesliga kommt.', nation: 'Deutschland', pos: 'ST', club: 'FC Hansa Rostock', age: 19, rating: 64, year: 1991, test: () => titleAt('FC Hansa Rostock', 'Deutscher Meister') },
  { id: 'r-wimbledon', level: 'Schwer', name: 'Die Crazy Gang', text: 'Werde mit dem FC Wimbledon englischer Meister.', nation: 'England', pos: 'ST', club: 'FC Wimbledon', age: 19, rating: 64, test: () => titleAt('FC Wimbledon', 'Englischer Meister') },
  { id: 'r-sampdoria', level: 'Schwer', name: 'Wembley 1992', text: 'Gewinne mit Sampdoria Genua den Europapokal der Landesmeister – nur bis 1992 möglich, danach heißt er Champions League.', nation: 'Italien', pos: 'ST', club: 'Sampdoria Genua', age: 20, rating: 74, test: () => titleIn('Sampdoria Genua', t => t.startsWith('Europapokalsieger der Landesmeister')) },
  { id: 'r-ajax', level: 'Mittel', name: 'Die Ajax-Wunderkinder', text: 'Gewinne mit Ajax Amsterdam vor dem Jahr 2000 die Champions League – wie die jungen Wilden von 1995.', nation: 'Niederlande', pos: 'ZOM', club: 'Ajax Amsterdam', age: 18, rating: 65, test: () => titleWithBefore('Ajax Amsterdam', isCLTitle, 2000) },
  { id: 'r-feyenoord', level: 'Mittel', name: 'Hand in Hand, Kameraden', text: 'Werde mit Feyenoord Rotterdam niederländischer Meister.', nation: 'Niederlande', pos: 'ST', club: 'Feyenoord Rotterdam', age: 19, rating: 65, test: () => titleAt('Feyenoord Rotterdam', 'Niederländischer Meister') },
  { id: 'r-golden', level: 'Mittel', name: 'Der goldene Moment', text: 'Entscheide ein Halbfinale oder Finale mit einem Golden Goal (Tor oder Vorlage) – das gibt es nur von 1996 bis 2004.', nation: 'Deutschland', pos: 'ST', club: null, age: 17, rating: 58, test: () => (S.goldenGoalsMine || 0) >= 1 },
  { id: 'r-sommer', level: 'Mittel', name: 'Das Sommermärchen', text: 'Werde 2006 bei der Heim-WM mit Deutschland Weltmeister. Du startest 1998 als 17-Jähriger.', nation: 'Deutschland', pos: 'ZOM', club: null, age: 17, rating: 60, year: 1998, test: () => S.titles.includes('Weltmeister 2006') },
  { id: 'r-depor', level: 'Schwer', name: 'Super Depor', text: 'Werde mit Deportivo La Coruña spanischer Meister. Du startest 1991, wenn Depor in die Primera División kommt.', nation: 'Spanien', pos: 'ST', club: 'Deportivo La Coruña', age: 19, rating: 64, year: 1991, test: () => titleAt('Deportivo La Coruña', 'Spanischer Meister') },
  { id: 'r-blackburn', level: 'Schwer', name: 'Die Rose von Blackburn', text: 'Werde mit den Blackburn Rovers englischer Meister. Du startest 1992 in der neuen Premier League.', nation: 'England', pos: 'ST', club: 'Blackburn Rovers', age: 19, rating: 65, year: 1992, test: () => titleAt('Blackburn Rovers', 'Englischer Meister') },
  { id: 'r-libero', level: 'Schwer', name: 'Der letzte Libero', text: "Gewinne als Libero den Ballon d'Or – bevor die Position im Jahr 2000 ausstirbt.", nation: 'Deutschland', pos: 'LIB', club: null, age: 17, rating: 58, test: () => S.history.some(h => !h.youth && h.year < 2000 && S.awards.includes(`Ballon d'Or (${seasonLabel(h.year)})`)) },
  { id: 'r-loewen', level: 'Schwer', name: 'Die Löwen brüllen wieder', text: 'Steig mit 1860 München aus der Regionalliga auf und werde Deutscher Meister.', nation: 'Deutschland', pos: 'ST', club: 'TSV 1860 München', age: 19, rating: 62, test: () => titleAt('TSV 1860 München', 'Deutscher Meister') },
  { id: 'r-ussr', level: 'Schwer', name: 'Ein Land, das es nicht mehr gibt', text: 'Spiele für die Sowjetunion und werde später mit Russland Europameister.', nation: 'Sowjetunion', pos: 'ZM', club: null, age: 17, rating: 58, test: () => S.player.nation === 'Russland' && S.titles.some(t => /^Europameister \d{4}$/.test(t)) },
];
function doneRetroChallenges() { try { return JSON.parse(localStorage.getItem(RCH_KEY) || '[]').filter(id => RETRO_CHALLENGES.some(c => c.id === id)); } catch (e) { return []; } }

// ---------- Eigener Bildschirm für den 1990-Modus ----------
let uiRetro = false;
function startRetroCareer() {
  let slot = 0;
  for (let n = 1; n <= SLOT_COUNT; n++) if (!readSlot(n, '1990')) { slot = n; break; }
  if (!slot) { toast('Alle 1990er-Spielstände sind belegt. Lösche zuerst einen.'); return; }
  pendingSlot = slot;
  S = { phase: 'create', era: '1990' };
  render();
}
function renderRetroHome() {
  return `
  <section class="retro-hero"><div class="tt-row"><span>P190</span><span>SPORT</span><span>15.06.90</span></div><h1>⚽ 1990-MODUS</h1>
    <p class="tt-c">Bundesliga, First Division, Serie A &amp; Co. wie damals.</p><p class="tt-g">Die Geschichte läuft mit ▶</p></section>
  ${renderSlots('1990')}
  <section class="card"><div class="actions">${btn('Neue 1990-Karriere starten', startRetroCareer, 'primary')}${btn('← Zurück zum Hauptmenü', () => { uiRetro = false; render(); })}</div></section>
  ${renderPrestige('1990')}
  ${typeof renderAlbum === 'function' ? renderAlbum() : ''}
  ${renderChallenges('1990')}
  ${renderHallOfFame('1990')}
  ${renderRecords('1990')}`;
}

// ---------- Presse statt Social Media (bis 2008) ----------
// Social Media gibt es im 1990-Modus erst ab 2008, davor Zeitung, Fernsehen und Interviews
const pressEra = () => isRetro() && S.year < 2008;
const ERA_WORDS = [
  [/Eigener Podcast/g, 'Eigene Radiosendung'], [/Ein Streaming-Dienst bietet dir einen eigenen Podcast an/g, 'Ein Radiosender bietet dir eine eigene Sendung an'],
  [/Die Klickzahlen sind stark/g, 'Die Einschaltquoten sind stark'],
  [/Auf Social Media zurückschießen/g, 'In der Zeitung zurückschießen'], [/Dein Post macht/g, 'Dein Interview macht'],
  [/und auf Social Media schreiben dir fremde Leute/g, 'und fremde Leute schicken dir Liebesbriefe'],
  [/schreibt dir heimlich auf Social Media/g, 'schickt dir heimlich einen Brief'],
  [/dreht Videos für Social Media/g, 'arbeitet beim Fernsehen'],
  [/Social[- ]Media/g, 'Presse'], [/Follower/g, 'Fans'], [/geht viral/g, 'wird zum Stadtgespräch'],
  [/ein Selfie machen/g, 'ein Autogramm geben'], [/Selfies?/g, 'Autogramm'],
  [/Handys/g, 'Telefone'], [/Handy/g, 'Telefon'], [/WhatsApp/g, 'Brief'], [/Smartphone/g, 'Telefon'],
];
const eraText = s => (typeof s !== 'string' ? s : pressEra() ? ERA_WORDS.reduce((t, [a, b]) => t.replace(a, b), s) : futureText(s));

function renderPress() {
  const so = social();
  const deal = Math.round(clamp(so.followers / 1e6 * 0.15, 0, 20) * 1000) / 1000;
  return `
    <h3>📰 Presse &amp; Fernsehen · ${fmtFollowers(so.followers)} Fans</h3>
    <div class="lifeacts">
      ${actBtn('postTraining', 'Interview in der Sportzeitung', 'Sicher, bringt Fans', () => { addFollowers({ mul: 1.06, add: 300 }); return 'Ein ehrliches Interview über Training und Ziele. Die Fans schneiden den Artikel aus.' + mod({ popularity: 1 }); })}
      ${actBtn('postLuxury', 'Torwandschießen im Fernsehen', 'Viele Fans, etwas riskant', () => {
        if (chance(0.3)) { addFollowers({ mul: 0.95 }); return 'Null von sechs! Ganz Deutschland lacht am Samstagabend über dich.' + mod({ popularity: -3 }); }
        addFollowers({ mul: 1.12, add: 800 }); return 'Drei Treffer an der Torwand – das ganze Land spricht darüber!' + mod({ popularity: 3 });
      })}
      ${actBtn('postProvoke', 'Rivalen in der Boulevardzeitung provozieren', 'Sehr riskant', () => {
        if (chance(0.45)) { addFollowers({ mul: 0.88 }); return 'Die Schlagzeile geht nach hinten los: Die Zeitungen zerreißen dich.' + mod({ popularity: -8, form: -1 }); }
        addFollowers({ mul: 1.2, add: 1500 }); return 'Dein frecher Spruch steht groß auf Seite eins – die Fans lieben es.' + mod({ popularity: 4, trust: -2 });
      })}
      ${so.followers >= 1e5 ? actBtn('influencer', 'Werbespot im Fernsehen', `ca. ${money(deal)}`, () => 'Du drehst einen Werbespot für Duschgel und Schokoriegel.' + mod({ money: deal, popularity: -1 })) : ''}
    </div>`;
}

// ---------- KICK-Karten im 90er-Stil ----------
// Ligafarben für die Meister-Karte (Trikot-Muster)
const RETRO_LEAGUE_COLORS = {
  bl: ['#1b1b1b', '#dd0000', '#ffce00'], bl2: ['#3a3a3a', '#b5121b', '#ffffff'], pl: ['#1a2a6c', '#d0021b', '#ffffff'],
  laliga: ['#a50021', '#ffc400', '#ffffff'], seriea: ['#003f8a', '#009246', '#ffffff'], ligue1: ['#002395', '#ed2939', '#ffffff'],
  ered: ['#f36c21', '#21468b', '#ffffff'],
};
function retroCard(v) {
  const sp = v.special, y = v.year || (S ? S.year : 1991), yy = String(y % 100).padStart(2, '0');
  const pos = esc(v.pos || (S && S.player ? S.player.pos : ''));
  const core = `<b>${v.rating}</b><small>${pos}</small>`;
  const card = (cls, top, bot, inner = '', style = '') => `<div class="vg-card r-card ${cls}"${style ? ` style="${style}"` : ''}><span class="r-l"></span>${inner}<span class="r-top">${esc(top)}</span>${core}<span class="r-bot">${esc(bot)}</span></div>`;
  const trophy = '<span class="r-tro">🏆</span>';
  if (!sp) return `<div class="vg-card r-card r-panini r-base" style="--band:#5a6b7a"><span class="r-l"></span><span class="r-top">KICK ${yy}</span>${core}<span class="r-bot">SAISON ${yy}</span></div>`;
  if (sp === 'rttf') return y <= 1992 ? card('r-panini', `EUROPAPOKAL ${y}`, 'LANDESMEISTER', trophy, '--band:#1c2b6b') : card('r-px', 'CHAMPIONS LEAGUE', 'WINNER');
  if (sp === 'rttf-ecl') return y <= 1999 ? card('r-jer', 'EUROPAPOKAL', 'POKALSIEGER', '', '--j1:#0b3d91;--j2:#c0c0c0;--j3:#ffffff') : card('r-jer', 'CONFERENCE LEAGUE', 'SIEGER', '', '--j1:#0b3d2e;--j2:#2fe08a;--j3:#ffffff');
  if (sp === 'rttf-el') return card('r-jer', y <= 2009 ? 'UEFA-POKAL' : 'EUROPA LEAGUE', 'SIEGER', '', '--j1:#1a1a1a;--j2:#ff8a00;--j3:#ffffff');
  if (sp === 'rttf-afc') return card('r-jer', 'ASIEN-POKAL', 'SIEGER', '', '--j1:#3a0d4a;--j2:#e3a21a;--j3:#ffffff');
  if (sp === 'wm') return `<div class="vg-card r-card r-vhs"><span class="r-band"></span><span class="r-l"></span>${trophy}<span class="r-top">WM ${y} · AUFNAHME</span>${core}<span class="r-bot">WELTMEISTER</span></div>`;
  if (sp === 'euro') return card('r-panini', `EURO ${yy}`, 'EUROPAMEISTER', '<span class="r-tro">⭐</span>', '--band:#003399');
  if (sp === 'cont') return card('r-panini', String(v.contTitle || 'Turnier').replace(/-Sieger$/, '').toUpperCase(), 'TURNIERSIEGER', trophy, '--band:#0a7a3a');
  if (sp === 'ballon') return card('r-gold', 'GOLDENER BALL', "BALLON D'OR", '<span class="r-tro">⚽</span>');
  if (sp === 'toty') return card('r-px r-stars', 'TEAM DES JAHRES', 'ELF DES JAHRES');
  if (sp === 'potm') { const [a, b, c] = RETRO_LEAGUE_COLORS[v.league] || ['#0c5a43', '#1fa37a', '#ffffff']; return card('r-jer', `${String(v.leagueName || 'LIGA').toUpperCase()} ${String((y - 1) % 100).padStart(2, '0')}/${yy}`, v.league === 'seriea' ? 'SCUDETTO' : 'MEISTER', '', `--j1:${a};--j2:${b};--j3:${c}`); }
  if (sp === 'cup') return card('r-foil', `${String(v.leagueName || 'POKAL').toUpperCase()} ${y}`, 'POKALSIEGER', trophy);
  if (sp === 'icon') return card('r-neon', 'HALL OF FAME', '👑 IKONE');
  return card('r-panini', `KICK ${yy}`, 'SONDERKARTE', '', '--band:#5a6b7a');
}

// ---------- Regeln und Geld der Zeit ----------
// 2-Punkte-Regel: Ab wann gibt es 3 Punkte für einen Sieg? (Saisonbeginn)
const THREE_POINTS = { en: 1981, it: 1994, fr: 1994, de: 1995, es: 1995, nl: 1995 };
const twoPoints = L => isRetro() && S.year < (THREE_POINTS[L.country] || 1995);
// Gehälter und Ablösen waren 1990 viel niedriger und steigen bis 2020 auf heutiges Niveau
const retroMoneyScale = () => (isRetro() ? clamp(0.3 + (S.year - 1990) * 0.0235, 0.3, 1) : 1);
// Ausländer-Beschränkung bis zum Bosman-Urteil
const foreignLimit = () => isRetro() && S.year < 1996;
const preBosman = () => isRetro() && S.year < 1996;
// Golden Goal zwischen 1996 und 2004
const goldenGoalYear = y => isRetro() && y >= 1996 && y <= 2004;
// Ballon d'Or bis 1995 nur für Europäer
const ballonEuropeOnly = () => isRetro() && S.year < 1995 && nation() && nation().conf !== 'UEFA';

// Landeswährungen vor dem Euro (England bleibt beim Pfund)
const CURRENCIES = { nl: ['Gulden', 2.20371], de: ['DM', 1.95583], it: ['Lire', 1936.27], es: ['Peseten', 166.386], fr: ['Francs', 6.55957], en: ['£', 0.68] };
function retroMoney(mio) {
  if (!isRetro() || !S.player) return null;
  const c = S.clubId && S.clubs[S.clubId] ? clubLeague(S.clubId).country : nation() && nation().country;
  const cur = CURRENCIES[c];
  if (!cur || (c !== 'en' && S.year >= 2002)) return null;
  const v = mio * cur[1], neg = v < 0 ? '−' : '', a = Math.abs(v);
  if (a >= 1000) return `${neg}${fmt1(a / 1000)} Mrd. ${cur[0]}`;
  if (a < 1) return `${neg}${Math.max(1, Math.round(a * 1000))} Tsd. ${cur[0]}`;
  return `${neg}${a < 10 ? fmt1(a) : Math.round(a)} Mio. ${cur[0]}`;
}

// Gastgeber der Turniere (Heimvorteil)
const HOSTS = {
  wm: { 1994: ['USA'], 1998: ['Frankreich'], 2002: ['Japan', 'Südkorea'], 2006: ['Deutschland'], 2014: ['Brasilien'], 2018: ['Russland'] },
  em: { 1992: ['Schweden'], 1996: ['England'], 2000: ['Belgien', 'Niederlande'], 2004: ['Portugal'], 2008: ['Österreich', 'Schweiz'], 2012: ['Polen', 'Ukraine'], 2016: ['Frankreich'], 2024: ['Deutschland'] },
};
const isHost = (wm, summer, name) => isRetro() && ((HOSTS[wm ? 'wm' : 'em'][summer]) || []).includes(name);

// Dritte Liga: Auf- und Abstieg zwischen 2. Bundesliga und Regionalliga, Größe der 2. Liga wie damals
function retroTiers() {
  if (!isRetro() || !S.lastTables.rl || !S.lastTables.bl2) return;
  const y = S.year, target = y <= 1993 ? 24 : y <= 1999 ? 20 : 18;
  const size = clubsIn('bl2').length;
  const downN = clamp(2 + Math.max(0, size - target), 2, 6), upN = Math.max(2, target - size + 2);
  const down = S.lastTables.bl2.filter(n => S.clubs[n] && S.clubs[n].league === 'bl2').slice(-downN);
  const up = S.lastTables.rl.filter(n => S.clubs[n] && S.clubs[n].league === 'rl').slice(0, Math.min(upN, downN + 2));
  down.forEach(n => { S.clubs[n].league = 'rl'; });
  up.forEach(n => { S.clubs[n].league = 'bl2'; });
  // Vereine mit Geldgeber wachsen schnell
  for (const [n, max] of Object.entries(RETRO_INVESTORS)) if (S.clubs[n]) S.clubs[n].base = Math.min(max, S.clubs[n].base + 2.5);
}
// Gehaltsniveau der dritten Liga
LEAGUE_WAGE.rl = 0.25;
// Der Libero: nur im 1990-Modus bis 2000
POSITIONS.LIB = { name: 'Libero', group: 'def', goals: 0.07, assists: 0.08, retro: true };
POSITION_SWITCH.LIB = ['IV', 'ZDM'];
