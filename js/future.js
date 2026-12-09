'use strict';

// ---------- 2100-Modus ----------
// Start in der Saison 2100/01. Einige Vereine haben fusioniert, andere gibt es nicht mehr,
// dazu kommen neue Vereine. Die Wettbewerbe haben neue Namen. Stärkewerte sind ausgedacht.

const FUTURE_YEAR = 2100;

const FUTURE_LEAGUES = [
  {
    id: 'bl', name: 'Bundesliga', country: 'de', cup: 'DFB-Pokal', champion: 'Deutscher Meister',
    cl: 4, el: 2, topScorer: 'Torjägerkanone', scorerBase: 24, top5: true,
    clubs: [
      ['FC Bayern München', 91], ['Borussia Dortmund', 86], ['Rhein-Köln 04', 85], ['Energie Leipzig', 82],
      ['Eintracht Frankfurt', 81], ['VfB Stuttgart', 80], ['Ruhr 04/48', 79], ['Berlin United', 79],
      ['SC Freiburg', 77], ['Hamburger SV', 76], ['SV Werder Bremen', 75], ['Borussia Mönchengladbach', 75],
      ['FC Lausitz Energie', 74], ['VfL Wolfsburg', 74], ['1. FSV Mainz 05', 73], ['FC St. Pauli', 72],
      ['FC Augsburg', 71], ['1. FC Heidenheim', 69],
    ],
  },
  {
    id: 'bl2', name: '2. Bundesliga', country: 'de', cup: 'DFB-Pokal', champion: 'Zweitliga-Meister',
    cl: 0, el: 0, topScorer: 'Torschützenkönig der 2. Bundesliga', scorerBase: 18, top5: false,
    clubs: [
      ['Hannover 96', 67], ['Fortuna Düsseldorf', 66], ['Kiel Nordstern', 66], ['1. FC Kaiserslautern', 65],
      ['1. FC Nürnberg', 65], ['Karlsruher SC', 64], ['SC Paderborn 07', 64], ['SV Darmstadt 98', 63],
      ['Arminia Bielefeld', 63], ['1. FC Magdeburg', 63], ['Dynamo Dresden', 63], ['FC Hansa Rostock', 62],
      ['Eintracht Braunschweig', 62], ['SV Elversberg', 61], ['Preußen Münster', 61], ['SpVgg Greuther Fürth', 60],
      ['FC Ingolstadt 04', 60], ['SSV Ulm 1846', 59],
    ],
  },
  {
    id: 'pl', name: 'Premier League', country: 'en', cup: 'FA Cup', champion: 'Englischer Meister',
    cl: 5, el: 2, topScorer: 'Torschützenkönig der Premier League', scorerBase: 22, top5: true,
    clubs: [
      ['Manchester City', 89], ['FC Arsenal', 88], ['Merseyside FC', 88], ['FC Chelsea', 85],
      ['Newcastle United', 84], ['Manchester United', 83], ['London Thames FC', 81], ['Tottenham Hotspur', 81],
      ['Aston Villa', 80], ['Cambridge Quantum', 78], ['Brighton & Hove Albion', 78], ['Nottingham Forest', 76],
      ['Crystal Palace', 76], ['West Ham United', 75], ['FC Brentford', 74], ['FC Fulham', 74],
      ['Wolverhampton Wanderers', 73], ['Leeds United', 73], ['AFC Sunderland', 72], ['FC Southampton', 71],
    ],
  },
  {
    id: 'laliga', name: 'LaLiga', country: 'es', cup: 'Copa del Rey', champion: 'Spanischer Meister',
    cl: 4, el: 2, topScorer: 'Pichichi', scorerBase: 22, top5: true,
    clubs: [
      ['Real Madrid', 90], ['FC Barcelona', 89], ['Atlético Madrid', 84], ['Real Sevilla Betis', 82],
      ['Athletic Bilbao', 80], ['FC Villarreal', 79], ['Real Sociedad', 78], ['Canarias Atlántico', 77],
      ['FC Valencia', 76], ['Celta Vigo', 75], ['FC Girona', 74], ['CA Osasuna', 73],
      ['RCD Mallorca', 72], ['Rayo Vallecano', 72], ['Espanyol Barcelona', 72], ['Deportivo La Coruña', 71],
      ['Real Saragossa', 70], ['FC Elche', 69], ['UD Levante', 68], ['Real Oviedo', 68],
    ],
  },
  {
    id: 'seriea', name: 'Serie A', country: 'it', cup: 'Coppa Italia', champion: 'Italienischer Meister',
    cl: 4, el: 2, topScorer: 'Capocannoniere', scorerBase: 22, top5: true,
    clubs: [
      ['Milano FC', 89], ['SSC Neapel', 85], ['Juventus Turin', 84], ['Atalanta Bergamo', 81],
      ['AS Rom', 81], ['Lazio Rom', 78], ['FC Bologna', 78], ['AC Florenz', 77],
      ['Como 1907', 77], ['Genova 1893', 75], ['FC Turin', 74], ['Sardegna Mare', 73],
      ['Udinese Calcio', 72], ['Parma Calcio', 71], ['Venezia FC', 70], ['US Lecce', 69],
      ['Hellas Verona', 69], ['AS Bari', 68],
    ],
  },
  {
    id: 'ligue1', name: 'Ligue 1', country: 'fr', cup: 'Coupe de France', champion: 'Französischer Meister',
    cl: 3, el: 2, topScorer: 'Torschützenkönig der Ligue 1', scorerBase: 20, top5: true,
    clubs: [
      ['Paris 2100', 89], ['Olympique Marseille', 82], ['Côte d\'Azur FC', 82], ['OSC Lille', 79],
      ['Olympique Lyon', 78], ['Grand Lyon Métropole', 76], ['RC Lens', 77], ['RC Straßburg', 76],
      ['Stade Rennes', 76], ['Girondins Bordeaux', 74], ['AS Saint-Étienne', 74], ['Stade Brest', 72],
      ['FC Toulouse', 72], ['FC Nantes', 71], ['AJ Auxerre', 70], ['SCO Angers', 68],
      ['FC Metz', 67], ['Montpellier HSC', 67],
    ],
  },
  {
    id: 'ered', name: 'Eredivisie', country: 'nl', cup: 'KNVB-Beker', champion: 'Niederländischer Meister',
    cl: 2, el: 1, topScorer: 'Torschützenkönig der Eredivisie', scorerBase: 22, top5: false,
    clubs: [
      ['PSV Eindhoven', 81], ['Ajax Amsterdam', 81], ['Rotterdam United', 80], ['AZ Alkmaar', 76],
      ['FC Twente', 74], ['Almere Futura', 73], ['FC Utrecht', 72], ['NEC Nijmegen', 70],
      ['Go Ahead Eagles', 69], ['SC Heerenveen', 69], ['FC Groningen', 68], ['Vitesse Arnheim', 68],
      ['Fortuna Sittard', 66], ['PEC Zwolle', 66], ['Heracles Almelo', 65], ['NAC Breda', 65],
      ['Willem II Tilburg', 64], ['FC Den Haag', 64],
    ],
  },
  {
    // Die Superliga Sudamericana: Südamerikas Topklubs bieten Europa die Stirn
    id: 'sud', name: 'Superliga Sudamericana', country: 'br', conf: 'CONMEBOL', cup: 'Copa Continental', champion: 'Superliga-Meister',
    cl: 6, el: 4, topScorer: 'Torschützenkönig der Superliga', scorerBase: 23, top5: false,
    clubs: [
      ['Flamengo', 88], ['Palmeiras', 87], ['Boca Juniors', 86], ['River Plate', 86], ['Rio Galáctico', 84],
      ['Corinthians', 83], ['Porto Alegre Unidos', 82], ['São Paulo FC', 82], ['Atlético Mineiro', 82], ['Racing Club', 80],
      ['FC Santos', 79], ['Independiente', 78], ['Peñarol', 78], ['Club Nacional', 77], ['Colo-Colo', 77],
      ['Atlético Nacional', 76], ['LDU Quito', 75], ['Club Olimpia', 74], ['Universitario', 73], ['Bogotá Andes FC', 72],
    ],
  },
  {
    // Die Mondliga: Vereine aus den Mondstädten. Sie haben nur Liga und Pokal, spielen aber alle 4 Jahre in der Global Champions League mit
    id: 'mond', name: 'Mondliga', country: 'moon', conf: 'LUNAR', cup: 'Mond-Pokal', champion: 'Mondliga-Meister',
    cl: 3, el: 0, topScorer: 'Torschützenkönig der Mondliga', scorerBase: 27, top5: false,
    clubs: [
      ['Luna City FC', 84], ['Tranquility United', 82], ['Armstrong Athletic', 81], ['Mare Imbrium SC', 79], ['Copernicus Crater FC', 78],
      ['Apollo Kickers', 77], ['Selene Star', 76], ['Kepler Base FC', 75], ['Dark Side Rovers', 74], ['Helium-3 Miners', 73],
      ['Shackleton Ice FC', 71], ['Lunar Gateway', 70],
    ],
  },
];

// Die Mars-Liga wird erst 2110 gegründet und kommt dann zu den Ligen dazu
const MARS_YEAR = 2110;
const MARS_LEAGUE = {
  id: 'mars', name: 'Mars-Liga', country: 'mars', conf: 'MARS', cup: 'Mars-Pokal', champion: 'Mars-Meister',
  cl: 2, el: 0, topScorer: 'Torschützenkönig der Mars-Liga', scorerBase: 25, top5: false,
  clubs: [
    ['Olympus Mons FC', 86], ['Ares City', 84], ['Valles Marineris United', 82], ['Red Dust Rovers', 80], ['Phobos FC', 79],
    ['Deimos Athletic', 77], ['Gale Crater SC', 76], ['Elysium Planitia', 75], ['Tharsis Titans', 74], ['Jezero Pioneers', 72],
  ],
};

// Fusionen, neue und verschwundene Vereine (für Texte und Wappen)
const FUTURE_MERGERS = {
  'Rio Galáctico': ['Fluminense', 'Botafogo', 'Vasco da Gama'], 'Porto Alegre Unidos': ['Grêmio Porto Alegre', 'Internacional Porto Alegre'],
  'Rhein-Köln 04': ['1. FC Köln', 'Bayer 04 Leverkusen'], 'Berlin United': ['Hertha BSC', '1. FC Union Berlin'],
  'Ruhr 04/48': ['FC Schalke 04', 'VfL Bochum'], 'Energie Leipzig': ['BSG Chemie Leipzig', '1. FC Lokomotive Leipzig'],
  'Merseyside FC': ['FC Liverpool', 'FC Everton'], 'Real Sevilla Betis': ['FC Sevilla', 'Real Betis'],
  'Milano FC': ['Inter Mailand', 'AC Mailand'], 'Genova 1893': ['CFC Genua', 'Sampdoria Genua'],
  'Côte d\'Azur FC': ['AS Monaco', 'OGC Nizza'], 'Paris 2100': ['Paris Saint-Germain', 'Paris FC'],
  'Rotterdam United': ['Feyenoord Rotterdam', 'Sparta Rotterdam', 'Excelsior Rotterdam'],
};
const FUTURE_NEW = ['Luna City FC', 'Tranquility United', 'Armstrong Athletic', 'Mare Imbrium SC', 'Copernicus Crater FC', 'Apollo Kickers', 'Selene Star', 'Kepler Base FC', 'Dark Side Rovers', 'Helium-3 Miners', 'Shackleton Ice FC', 'Lunar Gateway', 'Bogotá Andes FC', 'FC Lausitz Energie', 'Kiel Nordstern', 'London Thames FC', 'Cambridge Quantum', 'Canarias Atlántico', 'Sardegna Mare', 'Grand Lyon Métropole', 'Almere Futura'];

// Nationalmannschaften 2100: viele Länder aus Afrika, Asien und Amerika sind stärker geworden
const FUTURE_NATION_STR = {
  'Deutschland': 86, 'Frankreich': 89, 'Spanien': 88, 'England': 88, 'Italien': 85, 'Portugal': 84, 'Niederlande': 85, 'Belgien': 80,
  'Kroatien': 79, 'Norwegen': 83, 'Dänemark': 81, 'Schweiz': 80, 'Österreich': 80, 'Türkei': 81, 'Polen': 78, 'Ukraine': 79,
  'Brasilien': 89, 'Argentinien': 87, 'Uruguay': 80, 'Kolumbien': 83, 'Ecuador': 82, 'Marokko': 86, 'Senegal': 84, 'Nigeria': 85,
  'Elfenbeinküste': 83, 'Ghana': 81, 'Ägypten': 80, 'Kamerun': 80, 'Japan': 86, 'Südkorea': 83, 'Iran': 77, 'Australien': 79,
  'Saudi-Arabien': 79, 'USA': 87, 'Mexiko': 81, 'Kanada': 84,
};
// Neue Weltmächte, die es 2100 im Fußball gibt
const FUTURE_EXTRA_NATIONS = [
  { name: 'Indien', str: 85, conf: 'AFC' },
  { name: 'China', str: 84, conf: 'AFC' },
  { name: 'Indonesien', str: 80, conf: 'AFC' },
];

const isFuture = () => !!(S && S.era === '2100');

// Wettbewerbe mit Zukunftsnamen
function futureComps() {
  Object.assign(CLUB_COMPS.UEFA, { cl: 'Ultra Champions League', el: 'Europa Star League', ecl: 'Orbit League' });
  // Südamerikas eigene Wettbewerbe für die Superliga
  Object.assign(CLUB_COMPS.CONMEBOL, { cl: 'Copa Galáctica', el: 'Copa Cóndor', clMin: 76, elMin: 70, elMax: 82 });
  // Die Mondliga hat keinen eigenen internationalen Wettbewerb, nur alle 4 Jahre die Global Champions League
  // Mond und Mars: alle 4 Jahre Global Champions League, sonst die kleine Weltraum-Champions-League (zählt wie die Orbit League)
  CLUB_COMPS.LUNAR = { cl: 'Global Champions League', el: null, ecl: 'Weltraum-Champions-League', clMin: 76, elMin: 0, elMax: 0, eclMin: 0, eclMax: 99 };
  CLUB_COMPS.MARS = { cl: 'Global Champions League', el: null, ecl: 'Weltraum-Champions-League', clMin: 76, elMin: 0, elMax: 0, eclMin: 0, eclMax: 99 };
  EXTRA_OPPONENTS.CONMEBOL = [['Cerro Porteño', 76], ['Independiente del Valle', 78], ['Bolívar', 72], ['Barcelona SC', 74], ['Sporting Cristal', 72], ['Deportivo Cali', 71]];
}
// Alle 4 Jahre spielen Europa, Südamerika und der Mond statt ihrer Champions Leagues eine gemeinsame Global Champions League
const GLOBAL_CONFS = ['UEFA', 'CONMEBOL', 'LUNAR', 'MARS'];
// Ligen ohne eigenen Europapokal: Sie spielen nur alle 4 Jahre in der Global Champions League
const SPACE_CONFS = ['LUNAR', 'MARS'];
const isGlobalYear = y => isFuture() && (y - FUTURE_YEAR) % 4 === 3;
const globalCL = (conf, comp, y = S.year) => comp === 'cl' && GLOBAL_CONFS.includes(conf) && isGlobalYear(y);

// Geld in Euro-Credits
function futureMoney(mio) {
  if (!isFuture()) return null;
  const neg = mio < 0 ? '−' : '', a = Math.abs(mio);
  if (a < 1) return `${neg}${Math.max(1, Math.round(a * 1000))} Tsd. Credits`;
  return `${neg}${a < 10 ? fmt1(a) : Math.round(a)} Mio. Credits`;
}

// Neuro-Feed statt Social Media
const FUTURE_WORDS = [
  [/Social[- ]Media/g, 'Neuro-Feed'], [/Handys/g, 'Neuro-Links'], [/Handy/g, 'Neuro-Link'], [/Smartphone/g, 'Neuro-Link'],
  [/Podcast/g, 'Holo-Cast'], [/Streaming-Dienst/g, 'Holo-Sender'], [/WhatsApp/g, 'Gedankennachricht'],
];
const futureText = s => (typeof s === 'string' && isFuture() ? FUTURE_WORDS.reduce((t, [a, b]) => t.replace(a, b), s) : s);

// ---------- Zukunfts-Herausforderungen ----------
const FCH_KEY = 'fussballkarriere-herausforderungen-2100';
const FUTURE_CHALLENGES = [
  { id: 'f-global', level: 'Mittel', name: 'Herr der Welt', text: 'Gewinne die Global Champions League.', nation: 'Brasilien', pos: 'ST', club: 'Flamengo', age: 19, rating: 68, test: () => S.titles.some(t => t.startsWith('Global-Champions-League-Sieger')) },
  { id: 'f-superliga', level: 'Einfach', name: 'Die Stirn bieten', text: 'Werde mit Boca Juniors Superliga-Meister.', nation: 'Argentinien', pos: 'ZOM', club: 'Boca Juniors', age: 19, rating: 68, test: () => titleAt('Boca Juniors', 'Superliga-Meister') },
  { id: 'f-mond', level: 'Einfach', name: 'Der Mann im Mond', text: 'Werde mit Luna City FC Mondliga-Meister.', nation: 'USA', pos: 'ST', club: 'Luna City FC', age: 19, rating: 68, test: () => titleAt('Luna City FC', 'Mondliga-Meister') },
  { id: 'f-krater', level: 'Mittel', name: 'Kraterkönige', text: 'Gewinne mit den Helium-3 Miners den Mond-Pokal.', nation: 'Kanada', pos: 'ZOM', club: 'Helium-3 Miners', age: 19, rating: 65, test: () => titleAt('Helium-3 Miners', 'Mond-Pokal-Sieger') },
  { id: 'f-mondwelt', level: 'Schwer', name: 'Vom Mond an die Spitze der Welt', text: 'Gewinne mit einem Verein der Mondliga die Global Champions League.', nation: 'Japan', pos: 'FL', club: 'Apollo Kickers', age: 19, rating: 66,
    test: () => (S.titleLog || []).some(t => S.clubs[t.club] && clubLeague(t.club).id === 'mond' && /^Global-Champions-League-Sieger/.test(t.title)) },
  { id: 'f-serum', level: 'Mittel', name: 'Ewig jung', text: 'Bestreite mit 50 Jahren noch mindestens 10 Pflichtspiele.', nation: 'Brasilien', pos: 'ZM', club: null, age: 17, rating: 58, test: () => S.history.some(h => !h.youth && h.age >= 50 && h.games >= 10) },
  { id: 'f-marspokal', level: 'Einfach', name: 'Roter Staub, goldener Pokal', text: 'Gewinne mit den Red Dust Rovers den Mars-Pokal.', nation: 'Australien', pos: 'ST', club: 'Red Dust Rovers', age: 19, rating: 70, year: 2110, test: () => titleAt('Red Dust Rovers', 'Mars-Pokal-Sieger') },
  { id: 'f-marsmeister', level: 'Mittel', name: 'Der Kriegsgott', text: 'Werde mit Ares City Mars-Meister.', nation: 'Griechenland', pos: 'ZOM', club: 'Ares City', age: 19, rating: 69, year: 2110, test: () => titleAt('Ares City', 'Mars-Meister') },
  { id: 'f-jezero', level: 'Schwer', name: 'Pioniere des Weltraums', text: 'Gewinne mit den Jezero Pioneers, dem schwächsten Mars-Verein, die Weltraum-Champions-League.', nation: 'Indien', pos: 'FL', club: 'Jezero Pioneers', age: 19, rating: 67, year: 2110, test: () => titleAt('Jezero Pioneers', 'Weltraum-Champions-League-Sieger') },
  { id: 'f-dreiwelten', level: 'Mittel', name: 'Drei Welten', text: 'Spiele in einer Karriere in Europa, in der Superliga Sudamericana und in der Mondliga.', nation: 'Argentinien', pos: 'ST', club: null, age: 17, rating: 58,
    test: () => { const c = new Set(S.history.filter(h => !h.youth && !h.banned && S.clubs[h.club]).map(h => confOf(clubLeague(h.club)))); return c.has('UEFA') && c.has('CONMEBOL') && c.has('LUNAR'); } },
  { id: 'f-rk04', level: 'Einfach', name: 'Die Rhein-Fusion', text: 'Werde mit Rhein-Köln 04 Deutscher Meister.', nation: 'Deutschland', pos: 'ST', club: 'Rhein-Köln 04', age: 19, rating: 68, test: () => titleAt('Rhein-Köln 04', 'Deutscher Meister') },
  { id: 'f-energie', level: 'Mittel', name: 'Volle Energie', text: 'Gewinne mit Energie Leipzig die Ultra Champions League.', nation: 'Deutschland', pos: 'ZOM', club: 'Energie Leipzig', age: 19, rating: 67, test: () => titleIn('Energie Leipzig', isCLTitle) },
  { id: 'f-lausitz', level: 'Schwer', name: 'Strom aus der Lausitz', text: 'Werde mit dem FC Lausitz Energie Deutscher Meister.', nation: 'Deutschland', pos: 'ST', club: 'FC Lausitz Energie', age: 19, rating: 65, test: () => titleAt('FC Lausitz Energie', 'Deutscher Meister') },
  { id: 'f-merseyside', level: 'Einfach', name: 'Eine Stadt, ein Verein', text: 'Werde mit Merseyside FC englischer Meister.', nation: 'England', pos: 'FL', club: 'Merseyside FC', age: 19, rating: 68, test: () => titleAt('Merseyside FC', 'Englischer Meister') },
  { id: 'f-quantum', level: 'Schwer', name: 'Quantensprung', text: 'Gewinne mit Cambridge Quantum die Ultra Champions League.', nation: 'England', pos: 'ZOM', club: 'Cambridge Quantum', age: 19, rating: 66, test: () => titleIn('Cambridge Quantum', isCLTitle) },
  { id: 'f-milano', level: 'Mittel', name: 'Milano unita', text: 'Gewinne mit Milano FC das Triple aus Meisterschaft, Coppa Italia und Ultra Champions League.', nation: 'Italien', pos: 'ST', club: 'Milano FC', age: 19, rating: 68, test: () => hasTriple() && S.clubsPlayed.includes('Milano FC') },
  { id: 'f-almere', level: 'Mittel', name: 'Die Stadt der Zukunft', text: 'Werde mit Almere Futura niederländischer Meister.', nation: 'Niederlande', pos: 'FL', club: 'Almere Futura', age: 19, rating: 64, test: () => titleAt('Almere Futura', 'Niederländischer Meister') },
  { id: 'f-cyborg', level: 'Schwer', name: 'Ganz ohne Chip', text: "Gewinne den Ballon d'Or, ohne jemals ein Bionik-Implantat zu nehmen.", nation: 'USA', pos: 'ST', club: null, age: 17, rating: 58, test: () => !hasFlag('bionik') && S.awards.some(a => a.startsWith("Ballon d'Or")) },
  { id: 'f-indien', level: 'Schwer', name: 'Die neue Weltmacht', text: 'Werde mit Indien Weltmeister.', nation: 'Indien', pos: 'ST', club: null, age: 17, rating: 58, test: () => S.titles.some(t => t.startsWith('Weltmeister')) },
  { id: 'f-china', level: 'Mittel', name: 'Der Drache erwacht', text: 'Werde mit China Asienmeister und spiele in einer der großen Ligen Europas.', nation: 'China', pos: 'ZOM', club: null, age: 17, rating: 58, test: () => S.titles.some(t => t.startsWith('Asienmeister')) && S.clubsPlayed.some(c => { const cl = S.clubs[c]; return cl && ['bl', 'pl', 'laliga', 'seriea', 'ligue1'].includes(cl.league); }) },
  { id: 'f-afrika', level: 'Mittel', name: 'Afrikas Jahrhundert', text: 'Werde mit Nigeria Weltmeister.', nation: 'Nigeria', pos: 'ST', club: null, age: 17, rating: 58, test: () => S.titles.some(t => t.startsWith('Weltmeister')) },
];
function doneFutureChallenges() { try { return JSON.parse(localStorage.getItem(FCH_KEY) || '[]').filter(id => FUTURE_CHALLENGES.some(c => c.id === id)); } catch (e) { return []; } }

// ---------- Eigener Bildschirm ----------
let uiFuture = false;
function startFutureCareer() {
  let slot = 0;
  for (let n = 1; n <= SLOT_COUNT; n++) if (!readSlot(n, '2100')) { slot = n; break; }
  if (!slot) { toast('Alle 2100er-Spielstände sind belegt. Lösche zuerst einen.'); return; }
  pendingSlot = slot;
  S = { phase: 'create', era: '2100' };
  render();
}
function renderFutureHome() {
  return `
  <section class="future-hero"><span class="fh-orb" aria-hidden="true"></span><span class="fh-tag">SAISON 2100/01</span><h1>2100</h1>
    <p>Willkommen in der Zukunft. Fusionen, Robo-Schiri, Ultra Champions League und Welt-Cup.</p></section>
  ${renderSlots('2100')}
  <section class="card"><div class="actions">${btn('Neue 2100-Karriere starten', startFutureCareer, 'primary')}${btn('← Zurück zum Hauptmenü', () => { uiFuture = false; render(); })}</div></section>
  ${renderAncestorPick()}
  ${renderPrestige('2100')}
  ${renderChallenges('2100')}
  ${renderHallOfFame('2100')}
  ${renderRecords('2100')}`;
}
