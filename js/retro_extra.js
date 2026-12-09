'use strict';

// 1990-Modus: Spielszenen und Ereignisse aus der Zeit (wird als letzte Datei geladen)

const RETRO_SCENES = { att: [], mid: [], def: [], gk: [] };
// Szenen, die zur Zeit passen: in der Liste steht jeweils das letzte Jahr, in dem es sie gab
RETRO_SCENES.gk.push({ until: 1991, scene: q => ({
  situation: 'Dein Verteidiger spielt einen Rückpass zu dir. Damals darfst du den Ball noch in die Hand nehmen!',
  options: [
    { label: 'Aufnehmen und Zeit schinden', p: 0.9, kind: 'safe', okText: 'Du hältst den Ball, bis die Fans pfeifen. Wertvolle Sekunden gewonnen.', failText: 'Der Schiri pfeift Zeitspiel – indirekter Freistoß im Strafraum, und der sitzt.' },
    { label: 'Weit abschlagen', p: 0.7 + q * 0.1, kind: 'assist', okText: 'Dein Abschlag fliegt bis zum Stürmer – der trifft!', failText: 'Der Ball landet beim Gegner, der kontert und trifft.' },
  ],
}) });
RETRO_SCENES.def.push({ until: 1997, scene: q => ({
  situation: 'Ein Stürmer zieht an dir vorbei. Die Grätsche von hinten ist (noch) erlaubt …',
  options: [
    { label: 'Von hinten reingrätschen', p: 0.55 + q * 0.25, kind: 'stop', risky: true, okText: 'Harte Grätsche, Ball weg – der Schiri lässt laufen. So war Fußball damals.', failText: 'Du triffst nur den Gegner. Gelb – und er trifft per Freistoß.' },
    { label: 'Fair ablaufen', p: 0.4 + q * 0.3, kind: 'stop', okText: 'Du holst ihn ein und spitzelt den Ball weg.', failText: 'Er ist zu schnell und trifft.' },
  ],
}) });
RETRO_SCENES.def.push({ until: 1999, scene: q => ({
  situation: 'Als Libero hinter der Abwehr siehst du eine Lücke im Mittelfeld. Rückst du mit auf?',
  options: [
    { label: 'Ballführend nach vorne wie Beckenbauer', p: 0.18 + q * 0.25, kind: 'goal', bonus: true, okText: 'Du marschierst durchs Mittelfeld und schließt selbst ab – Tor!', failText: 'Ballverlust – und hinter dir ist niemand mehr.' },
    { label: 'Steilpass in die Spitze', p: 0.3 + q * 0.25, kind: 'assist', okText: 'Dein langer Pass findet den Stürmer – Tor!', failText: 'Der Pass wird abgefangen.' },
    { label: 'Hinten absichern', p: 0.75, kind: 'safe', okText: 'Du bleibst die letzte Instanz. Nichts passiert.', failText: 'Ein Konter läuft trotzdem durch.' },
  ],
}) });
RETRO_SCENES.mid.push({ until: 2005, scene: q => ({
  situation: 'Der Trainer hat dir eine Manndeckung gegen den Spielmacher des Gegners verordnet. Er geht sogar mit dir zur Bank.',
  options: [
    { label: 'Ihm auf Schritt und Tritt folgen', p: 0.5 + q * 0.25, kind: 'stop', okText: 'Er sieht kein Land gegen dich. Der Gegner findet kein Mittel.', failText: 'Ein Haken – er ist weg und trifft.' },
    { label: 'Ihn laufen lassen und selbst angreifen', p: 0.2 + q * 0.25, kind: 'goal', risky: true, okText: 'Du lässt ihn stehen und triffst selbst!', failText: 'Ohne Deckung trifft er sofort.' },
  ],
}) });
RETRO_SCENES.att.push({ until: 2005, scene: q => ({
  situation: 'Pokalspiel beim Amateurverein auf dem Ascheplatz. Der Ball springt wie verrückt.',
  options: [
    { label: 'Hoher Ball über die Unebenheiten', p: 0.3 + q * 0.25, kind: 'goal', okText: 'Der Lupfer senkt sich ins Tor – die Amateure applaudieren sogar.', failText: 'Der Ball springt dir vom Fuß, die Chance ist weg.' },
    { label: 'Flach und hart schießen', p: 0.25 + q * 0.3, kind: 'goal', risky: true, okText: 'Der Ball hoppelt am Torwart vorbei ins Netz!', failText: 'Der Ball verspringt kurz vor dem Schuss.' },
    { label: 'Querpass statt Risiko', p: 0.4 + q * 0.2, kind: 'assist', okText: 'Dein Mitspieler schiebt ein.', failText: 'Der Pass bleibt in einer Pfütze hängen.' },
  ],
}) });
RETRO_SCENES.att.push({ until: 1995, scene: q => ({
  situation: 'Der Rasen ist im Winter ein Acker, und die Stollen reichen kaum. Du bekommst den Ball vor dem Strafraum.',
  options: [
    { label: 'Mit Pike draufhalten', p: 0.22 + q * 0.3, kind: 'goal', okText: 'Mit der Pike ins Glück – der Ball zappelt im Netz!', failText: 'Der Ball fliegt in die Zuschauer.' },
    { label: 'Den Ball durchstecken', p: 0.35 + q * 0.25, kind: 'assist', okText: 'Dein Pass rutscht durch den Matsch genau zum Mitspieler – Tor!', failText: 'Der Ball bleibt im Schlamm stecken.' },
  ],
}) });

// Liste der möglichen Szenen: im 1990-Modus kommen die passenden Retro-Szenen dazu
let sceneList = function (group) {
  if (typeof isRetro !== 'function' || !isRetro()) return SCENES[group];
  return SCENES[group].concat((RETRO_SCENES[group] || []).filter(s => S.year <= s.until && S.year >= (s.from || 0)).map(s => s.scene));
};

// Ereignisse aus der Zeit
EVENTS.push(
  {
    id: 'rY2K', title: 'Silvester 1999', weight: () => 30,
    cond: () => isRetro() && S.year === 1999 && !hasFlag('y2k'),
    text: () => 'Das Jahrtausend geht zu Ende! Alle reden vom Millennium-Bug: Angeblich stürzen um Mitternacht alle Computer ab.',
    options: [
      { label: 'Riesige Millennium-Party', run: () => { setFlag('y2k'); return 'Ihr feiert bis zum Morgengrauen. Kein Computer ist abgestürzt – du schon fast.' + mod({ popularity: 3, form: -2 }); } },
      { label: 'Ruhig mit der Familie feiern', run: () => { setFlag('y2k'); return 'Ein schöner Abend. Um Mitternacht funktioniert sogar noch der Fernseher.' + mod({ form: 2 }); } },
      { label: 'Vorräte bunkern, man weiß ja nie', run: () => { setFlag('y2k'); return 'Du sitzt mit 40 Dosen Ravioli im Keller. Die Mitspieler lachen dich noch Wochen später aus.' + mod({ popularity: -2, money: -0.002 }); } },
    ],
  },
  {
    id: 'rHandy', title: 'Dein erstes Handy',
    cond: () => isRetro() && S.year >= 1996 && S.year <= 1999 && !hasFlag('handy'),
    text: () => 'Die Handys werden kleiner und billiger. Ein Teamkollege zeigt stolz sein neues Gerät mit dem Spiel „Snake“.',
    options: [
      { label: 'Sofort auch eins kaufen', run: () => { setFlag('handy'); return 'Du bist ab jetzt immer erreichbar – auch für deinen Berater um 3 Uhr nachts.' + mod({ money: -0.001, popularity: 1 }); } },
      { label: 'Ich bleibe bei der Telefonzelle', run: () => { setFlag('handy'); return 'Du bleibst entspannt. Der Trainer erreicht dich allerdings nie.' + mod({ form: 1, trust: -1 }); } },
    ],
  },
  {
    id: 'rSommermaerchen', title: 'Das Sommermärchen kommt', weight: () => 20,
    cond: () => isRetro() && S.year === 2005 && S.player.nation === 'Deutschland' && !S.youth && !hasFlag('wm2006'),
    text: () => 'Im nächsten Sommer findet die WM in Deutschland statt. Das ganze Land ist im Fußballfieber, überall hängen Fahnen.',
    options: [
      { label: 'Extra hart für die Heim-WM trainieren', run: () => { setFlag('wm2006'); return 'Du willst unbedingt dabei sein – und das merkt man.' + mod({ devBonus: 0.5, form: 2 }); } },
      { label: 'Werbung für die WM machen', run: () => { setFlag('wm2006'); return 'Dein Gesicht hängt auf Plakaten im ganzen Land.' + mod({ popularity: 6, money: 0.05 }); } },
    ],
  },
  {
    id: 'rEuro', title: 'Der Euro ist da', weight: () => 20,
    cond: () => isRetro() && S.year === 2002 && !hasFlag('euroCash'),
    text: () => 'Neues Geld! Statt D-Mark, Lire, Peseten oder Francs bezahlt man jetzt überall mit Euro. Ein Mitspieler rechnet noch immer alles um.',
    options: [
      { label: 'Ihm beim Umrechnen helfen', run: () => { setFlag('euroCash'); return 'Ihr lacht viel. Die Stimmung in der Kabine ist super.' + mod({ trust: 2 }); } },
      { label: 'Mit dem neuen Geld shoppen gehen', run: () => { setFlag('euroCash'); return 'Alles kommt dir plötzlich so billig vor – bis die Rechnung kommt.' + mod({ money: -0.01, popularity: 1 }); } },
    ],
  },
);

// ---------- Bolzplatz, Gelb-Rot und Rückpassregel ----------
RETRO_SCENES.att.push({ until: 2008, scene: q => ({
  situation: 'Trainingsspiel auf dem Bolzplatz hinter dem Stadion: Tore aus Jacken, kein Netz, und die Schienbeinschoner stecken lose in den runtergerollten Stutzen.',
  options: [
    { label: 'Hoch über den „Torwart“ lupfen', p: 0.35 + q * 0.25, kind: 'goal', okText: 'Der Ball fliegt genau zwischen die Jacken – „War drin!“, ruft die halbe Mannschaft.', failText: '„Pfosten!“ – „Nein, drüber!“ Ohne Latte gibt es zehn Minuten Streit, und das Tor zählt nicht.' },
    { label: 'Tunnel beim Verteidiger', p: 0.25 + q * 0.3, kind: 'goal', bonus: true, okText: 'Tunnel! Alle lachen, und dein Schuss landet trotzdem zwischen den Jacken.', failText: 'Er macht die Beine zu, der Ball springt ins Gebüsch.' },
  ],
}) });
RETRO_SCENES.def.push({ until: 2008, scene: q => ({
  situation: 'Ascheplatz im Pokal. Wer hier grätscht, hat danach Schürfwunden bis zur Hüfte. Der Stürmer läuft allein auf dich zu.',
  options: [
    { label: 'Trotzdem grätschen', p: 0.5 + q * 0.25, kind: 'stop', risky: true, okText: 'Ball weg! Dein Oberschenkel sieht aus wie ein Reibeisen, aber das Spiel ist gerettet.', failText: 'Du rutschst auf der Asche weg, er trifft.' },
    { label: 'Auf den Beinen bleiben', p: 0.4 + q * 0.3, kind: 'stop', okText: 'Du stellst ihn und spitzelt den Ball weg.', failText: 'Er ist zu schnell und schiebt ein.' },
  ],
}) });
RETRO_SCENES.def.push({ from: 1991, until: 2008, scene: q => ({
  situation: 'Du hast schon Gelb. Der Gegner kontert, und du bist der letzte Mann. Seit 1991 gibt es die Gelb-Rote Karte …',
  options: [
    { label: 'Taktisches Foul – egal was kommt', p: 0.25, kind: 'card', okText: 'Der Schiri lässt Gnade walten: nur Freistoß, keine zweite Gelbe. Konter gestoppt!', failText: 'Gelb-Rot! Du musst vom Platz, und die Mannschaft spielt zu zehn weiter.' },
    { label: 'Fair hinterherlaufen', p: 0.4 + q * 0.3, kind: 'stop', okText: 'Du holst ihn noch ein und klärst sauber. Der Trainer atmet durch.', failText: 'Er ist weg und trifft – aber du stehst noch auf dem Platz.' },
  ],
}) });
RETRO_SCENES.gk.push({ from: 1992, until: 2008, scene: q => ({
  situation: 'Neue Regel seit 1992: Ein Rückpass darf nicht mehr in die Hand genommen werden. Dein Verteidiger spielt dir den Ball zu, ein Stürmer rennt auf dich zu!',
  options: [
    { label: 'Den Ball direkt weit wegdreschen', p: 0.75, kind: 'safe', okText: 'Mit dem Vollspann auf die Tribüne – nicht schön, aber sicher.', failText: 'Du triffst den Ball nicht richtig, der Stürmer schnappt ihn sich und trifft.' },
    { label: 'Ihn cool mit dem Fuß ausspielen', p: 0.35 + q * 0.3, kind: 'safe', okText: 'Kleiner Haken, der Stürmer läuft ins Leere. Die Fans jubeln über ihren mitspielenden Torwart.', failText: 'Der Stürmer spitzelt dir den Ball weg und schiebt ins leere Tor.' },
    { label: 'Aus Gewohnheit doch in die Hand nehmen', p: 0, kind: 'safe', okText: '', failText: 'Pfiff! Indirekter Freistoß im Strafraum – und der sitzt. Alte Gewohnheiten …' },
  ],
}) });

EVENTS.push(
  {
    id: 'rGelbRot', title: 'Neue Karte: Gelb-Rot', weight: () => 25,
    cond: () => isRetro() && S.year === 1991 && !S.youth && !hasFlag('gelbrot'),
    text: () => 'Ab dieser Saison gibt es die Gelb-Rote Karte: Wer zweimal Gelb sieht, muss vom Platz, ist aber nur für ein Spiel gesperrt. In der Kabine wird heftig diskutiert.',
    options: [
      { label: '„Endlich – das ist fairer“', run: () => { setFlag('gelbrot'); return 'Der Schiri-Beobachter lobt dich im Interview. Die Kollegen finden dich streberhaft.' + mod({ trust: 1, popularity: 1 }); } },
      { label: '„Jetzt muss man ja aufpassen!“', run: () => { setFlag('gelbrot'); return 'Du spielst ab jetzt einen Tick vorsichtiger.' + mod({ form: 1 }); } },
    ],
  },
  {
    id: 'rRueckpass', title: 'Die Rückpassregel', weight: () => 25,
    cond: () => isRetro() && S.year === 1992 && !S.youth && !hasFlag('rueckpass'),
    text: () => S.player.pos === 'TW'
      ? 'Nach der langweiligen WM 1990 ändert die FIFA die Regeln: Rückpässe darfst du nicht mehr in die Hand nehmen. Als Torwart musst du plötzlich mit dem Fuß spielen können!'
      : 'Nach der langweiligen WM 1990 ändert die FIFA die Regeln: Torhüter dürfen Rückpässe nicht mehr in die Hand nehmen. Zeitschinden wird schwerer.',
    options: [
      { label: 'Sich voll auf die neue Regel einstellen', run: () => { setFlag('rueckpass'); return S.player.pos === 'TW' ? 'Du kickst wochenlang mit den Feldspielern. Bald spielst du mit wie ein Libero.' + mod({ devBonus: 0.5, trust: 2 }) : 'Du jagst jeden Rückpass – und erzwingst den ersten Fehler.' + mod({ goals: 1, form: 1 }); } },
      { label: '„Das setzt sich nie durch“', run: () => { setFlag('rueckpass'); return 'Es setzt sich durch. Bis heute.' + mod({ form: -1 }); } },
    ],
  },
  {
    id: 'rStadion', title: 'Das Stadion wird umgebaut', weight: () => 3,
    cond: () => isRetro() && S.year >= 1993 && S.year <= 2000 && !S.youth && !hasFlag('stadionUmbau'),
    text: () => `${S.clubId} baut das Stadion um: Die Stehplatzkurve soll Sitzplätzen und VIP-Logen weichen. Die Fans sind stinksauer und hängen Banner auf: „Stehplätze sind Kultur!“`,
    options: [
      { label: 'Dich öffentlich auf die Seite der Fans stellen', run: () => { setFlag('stadionUmbau'); return 'Die Kurve feiert dich mit Sprechchören. Der Präsident ist weniger begeistert.' + mod({ popularity: 6, trust: -3 }); } },
      { label: 'Den Verein unterstützen – modernes Stadion, mehr Geld', run: () => { setFlag('stadionUmbau'); return 'Der Verein ist dir dankbar. Beim nächsten Spiel pfeift dich ein Teil der Kurve aus.' + mod({ trust: 4, popularity: -3 }); } },
      { label: 'Einen Kompromiss vorschlagen: Stehplätze, die man umbauen kann', run: () => chance(0.5)
        ? (setFlag('stadionUmbau'), 'Der Verein übernimmt deine Idee: Bei Ligaspielen wird gestanden, bei Europapokalspielen gesessen. Alle sind zufrieden.' + mod({ popularity: 4, trust: 3 }))
        : (setFlag('stadionUmbau'), 'Niemand hört dir richtig zu. Die Kurve wird trotzdem abgerissen.' + mod({ form: -1 })) },
    ],
  },
);

// ---------- Tor des Monats ----------
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
function goalOfMonth(o) {
  if (!isRetro() || S.youth || !chance(o.bonus ? 0.3 : 0.08)) return '';
  const m = randInt(0, 9), month = [7, 8, 9, 10, 11, 0, 1, 2, 3, 4][m];
  const year = S.year + (month <= 4 ? 1 : 0);
  S.awards.push(`Tor des Monats (${MONTHS[month]} ${year})`);
  const n = S.awards.filter(a => a.startsWith('Tor des Monats')).length;
  return ` 📺 Die Zuschauer der Sportschau wählen deinen Treffer zum Tor des Monats ${MONTHS[month]}! ${n > 1 ? `Schon dein ${n}. Tor des Monats.` : 'Du bekommst die Medaille.'}`;
}

// ---------- Anrufbeantworter statt Handy ----------
function answeringMachine(off) {
  if (!isRetro() || S.year >= 1998 || off.list.length < 2 || !chance(0.3)) return;
  const i = randInt(1, off.list.length - 1);
  const [lost] = off.list.splice(i, 1);
  off.msgs.push(`📞 Auf deinem Anrufbeantworter: „Hallo, hier ist ${lost.club}. Wir hätten großes Interesse an dir, bitte melde dich …“ Als du nach dem Training zurückrufst, haben sie schon einen anderen Spieler verpflichtet.`);
}

// ---------- Panini-Sammelalbum (über alle 1990er-Karrieren) ----------
const ALBUM_KEY = 'fussballkarriere-album-1990';
const ALBUM_PAGES = ['bl', 'bl2', 'pl', 'laliga', 'seriea', 'ligue1', 'ered'];
function loadAlbum() { try { return JSON.parse(localStorage.getItem(ALBUM_KEY) || '{}'); } catch (e) { return {}; } }
function saveAlbum(a) { try { localStorage.setItem(ALBUM_KEY, JSON.stringify(a)); } catch (e) { /* ignorieren */ } }
function albumPages() { return ALBUM_PAGES.map(id => RETRO_LEAGUES.find(L => L.id === id)).filter(Boolean).map(L => ({ id: L.id, name: L.name, clubs: L.clubs.map(c => c[0]) })); }
function albumAll() { return [...new Set(albumPages().flatMap(p => p.clubs))]; }
function albumDone(a, page) { return page.clubs.every(c => (a[c] || 0) > 0); }
function albumDoubles(a) { return Object.values(a).reduce((s, n) => s + Math.max(0, n - 1), 0); }
// Nach jeder Saison gibt es eine Tüte Sticker, Titel bringen extra Tüten
function albumSeason(res) {
  const a = loadAlbum(), all = albumAll();
  const before = albumPages().filter(p => albumDone(a, p)).map(p => p.id);
  const n = 8 + Math.min(10, res.titles.length * 3);
  let fresh = 0;
  const got = [...Array.from({ length: n }, () => pick(all)), ...(all.includes(S.clubId) ? [S.clubId] : [])];
  for (const c of got) { if (!a[c]) fresh++; a[c] = (a[c] || 0) + 1; }
  saveAlbum(a);
  res.lines.push(`📒 Panini: ${got.length} neue Sticker, davon ${fresh} neu fürs Album (${albumAll().filter(c => a[c]).length}/${all.length}).`);
  for (const p of albumPages()) if (albumDone(a, p) && !before.includes(p.id)) { res.lines.push(`🎉 Album-Seite ${p.name} komplett!`); toast(`📒 Album-Seite ${p.name} komplett!`); }
}
const endSeasonBase = endSeason;
endSeason = function () {
  endSeasonBase();
  if (isRetro() && S && S.seasonEnd && S.seasonEnd.year === S.year && !S.seasonEnd.album) { S.seasonEnd.album = true; albumSeason(S.seasonEnd); }
};
function albumTrade() {
  const a = loadAlbum(), missing = albumAll().filter(c => !a[c]);
  if (albumDoubles(a) < 3 || !missing.length) return;
  let left = 3;
  for (const c of Object.keys(a).sort((x, y) => a[y] - a[x])) { while (left && a[c] > 1) { a[c]--; left--; } }
  const c = pick(missing); a[c] = 1;
  saveAlbum(a);
  const page = albumPages().find(p => p.clubs.includes(c));
  toast(`🔄 Getauscht! Neu im Album: ${c}${page && albumDone(a, page) ? ` – Seite ${page.name} komplett!` : ''}`);
  render();
}
function renderAlbum() {
  const a = loadAlbum(), all = albumAll(), have = all.filter(c => a[c]).length, dbl = albumDoubles(a);
  const pages = albumPages();
  const done = pages.filter(p => albumDone(a, p));
  return `<section class="card"><details><summary>📒 Panini-Album · ${have}/${all.length} Sticker${done.length ? ` · ${done.length} Seiten komplett` : ''}</summary>
    <p class="muted small">Nach jeder Saison gibt es neue Sticker, für Titel extra Tüten. Doppelte kannst du tauschen: 3 doppelte gegen einen fehlenden.${have === all.length ? ' 🏅 Album komplett – du bist Sammler-Legende!' : ''}</p>
    <ul class="facts">${pages.map(p => { const h = p.clubs.filter(c => a[c]).length; return `<li><span>${albumDone(a, p) ? '🏅' : '📄'} ${esc(p.name)}</span><b>${h}/${p.clubs.length}</b></li>`; }).join('')}</ul>
    <p class="muted small">Doppelte Sticker: ${dbl}</p>
    ${dbl >= 3 && have < all.length ? `<div class="actions">${btn('🔄 3 doppelte gegen 1 fehlenden tauschen', albumTrade)}</div>` : ''}
  </details></section>`;
}

// ---------- Wende-Geschichte 1990/91: Deutschland wächst zusammen ----------
const EAST_CLUBS = () => [...RETRO_EAST.bl, ...RETRO_EAST.bl2, ...RETRO_EAST.rl].map(c => c[0]);
const atEastClub = () => S && S.clubId && EAST_CLUBS().includes(S.clubId);
const germanClub = () => S && S.clubId && clubLeague(S.clubId).country === 'de';
EVENTS.push(
  {
    id: 'rWendeTransfer', title: 'Ein Neuer aus dem Osten', weight: () => 6,
    cond: () => isRetro() && S.year === 1990 && germanClub() && !hasFlag('wendeTransfer'),
    text: () => 'Die Mauer ist gefallen. Dein Verein holt einen jungen Spieler aus der DDR-Oberliga, der auf deiner Position spielt. Er kennt niemanden in der Stadt und spricht im Training kaum ein Wort.',
    options: [
      { label: 'Ihn herzlich aufnehmen und die Stadt zeigen', run: () => { setFlag('wendeTransfer'); return 'Ihr werdet beste Freunde. Er zeigt dir Tricks, die man im Osten gelernt hat.' + mod({ trust: 3, devBonus: 0.5, popularity: 2 }); } },
      { label: 'Ihn als Konkurrenten sehen', run: () => { setFlag('wendeTransfer'); return 'Ihr kämpft im Training um jeden Ball. Das macht euch beide besser, aber die Stimmung ist frostig.' + mod({ form: 2, trust: -1 }); } },
      { label: 'Ihm bei Wohnung und Papieren helfen', run: () => { setFlag('wendeTransfer'); return 'Ohne dich hätte er nie eine Wohnung gefunden. Die Zeitung schreibt über deine Hilfe.' + mod({ popularity: 4 }); } },
    ],
  },
  {
    id: 'rEinheit', title: 'Tag der Deutschen Einheit', weight: () => 20,
    cond: () => isRetro() && S.year === 1990 && (germanClub() || S.player.nation === 'Deutschland') && !hasFlag('einheit'),
    text: () => '3. Oktober 1990: Deutschland ist wiedervereint. Im Stadion schwenken Fans aus Ost und West zusammen ihre Fahnen. Viele weinen vor Freude.',
    options: [
      { label: 'Eine Ehrenrunde mit den Fans drehen', run: () => { setFlag('einheit'); return 'Das Bild von dir mit einer schwarz-rot-goldenen Fahne ist am nächsten Tag in allen Zeitungen.' + mod({ popularity: 6, form: 1 }); } },
      { label: 'Freikarten für Fans aus dem Osten spenden', run: () => { setFlag('einheit'); return 'Hunderte Fans aus Sachsen und Thüringen sehen zum ersten Mal ein Bundesligaspiel. Sie werden dich nie vergessen.' + mod({ popularity: 8, money: -0.02 }); } },
    ],
  },
  {
    id: 'rDDRAbschied', title: 'Das letzte Spiel der DDR', weight: () => 8,
    cond: () => isRetro() && S.year === 1990 && S.player.nation === 'Deutschland' && !hasFlag('ddrAbschied'),
    text: () => 'Im September 1990 bestreitet die DDR-Auswahl ihr allerletztes Länderspiel. Bald gibt es nur noch eine deutsche Nationalmannschaft – und damit viele neue Konkurrenten um deinen Platz.',
    options: [
      { label: 'Das Spiel im Fernsehen anschauen', run: () => { setFlag('ddrAbschied'); return 'Die DDR gewinnt ihr letztes Spiel. Du merkst: Da kommen richtig gute Spieler dazu.' + mod({ form: 1 }); } },
      { label: 'Noch härter trainieren – der Kampf um den Platz beginnt', run: () => { setFlag('ddrAbschied'); return 'Du bleibst jeden Tag länger auf dem Platz.' + mod({ devBonus: 0.8, form: -1 }); } },
    ],
  },
  {
    id: 'rOstAuswaerts', title: 'Auswärts im Osten', weight: () => 2,
    cond: () => isRetro() && S.year >= 1991 && S.year <= 1994 && !S.youth && !atEastClub() && ['bl', 'bl2'].includes(clubLeague(S.clubId).id)
      && EAST_CLUBS().some(n => S.clubs[n] && S.clubs[n].league === clubLeague(S.clubId).id),
    text: () => {
      const opp = EAST_CLUBS().filter(n => S.clubs[n] && S.clubs[n].league === clubLeague(S.clubId).id);
      S.season.eastOpp = pick(opp);
      return `Auswärtsspiel bei ${S.season.eastOpp}. Das Stadion ist alt, die Kabinen sind kalt und die Duschen tröpfeln – aber die Stimmung ist unglaublich. Die Fans haben jahrelang auf Bundesliga-Fußball gewartet.`;
    },
    options: [
      { label: 'Die Stimmung genießen', run: () => `Du spielst befreit auf. Nach dem Spiel applaudieren dir sogar die Fans von ${S.season.eastOpp}.` + mod({ form: 2, popularity: 2 }) },
      { label: 'Sich über die Kabine beschweren', run: () => 'Die Zeitung im Osten druckt deine Beschwerde. Beim nächsten Besuch wirst du ausgepfiffen.' + mod({ popularity: -4 }) },
      { label: 'Nach dem Spiel Autogramme geben', run: () => 'Eine Stunde lang schreibst du Autogramme. Viele Kinder sehen zum ersten Mal einen Bundesliga-Profi.' + mod({ popularity: 5, form: -1 }) },
    ],
  },
  {
    id: 'rOstGeld', title: 'Geldsorgen im Osten', weight: () => 3,
    cond: () => isRetro() && S.year >= 1991 && S.year <= 1997 && !S.youth && atEastClub() && !hasFlag(`ostGeld${S.year}`),
    text: () => `${S.clubId} hat kaum Geld. Die alten Betriebe, die den Verein früher bezahlt haben, gibt es nicht mehr. Ein Sponsor aus dem Westen will helfen – aber nur, wenn die besten Spieler auf einen Teil ihres Gehalts verzichten.`,
    options: [
      { label: 'Auf Gehalt verzichten – für den Verein', run: () => { setFlag(`ostGeld${S.year}`); return 'Die Fans feiern dich als einen von ihnen. Der Verein ist gerettet.' + mod({ money: -0.1, popularity: 8, trust: 4 }); } },
      { label: 'Ablehnen – ich habe einen Vertrag', run: () => { setFlag(`ostGeld${S.year}`); return 'Der Sponsor springt ab. Der Verein muss zwei Spieler verkaufen.' + mod({ trust: -4, popularity: -3 }); } },
    ],
  },
);

// ---------- WM 1994 in den USA ----------
// Hitze-Spiele zur Mittagszeit: Wer sich vorbereitet hat, ist im Vorteil
function wm94(out, wm, summer) {
  if (!isRetro() || !wm || summer !== 1994) return 0;
  out.lines.push('🇺🇸 WM 1994 in den USA: Viele Spiele beginnen um 12 Uhr mittags, damit Europa abends zuschauen kann – bei bis zu 40 Grad in Dallas und Orlando.');
  if (hasFlag('hitze94')) { out.lines.push('🌡️ Dein Hitzetraining zahlt sich aus: Während andere in der Mittagssonne einbrechen, läufst du bis zur letzten Minute.'); return 1.5; }
  if (hasFlag('hitze94nein')) { out.lines.push('🥵 Die Hitze macht dir zu schaffen. Nach 60 Minuten brennen deine Beine.'); return -1; }
  return 0;
}
EVENTS.push(
  {
    id: 'rWM94Hitze', title: 'Vorbereitung auf die Hitze-WM', weight: () => 15,
    cond: () => isRetro() && S.year === 1993 && !S.youth && S.player.caps > 0 && !hasFlag('hitze94') && !hasFlag('hitze94nein'),
    text: () => 'Im Sommer ist die WM in den USA. Die Ärzte warnen: Viele Spiele finden mittags bei über 35 Grad statt. Dein Nationaltrainer schlägt ein spezielles Hitzetraining vor.',
    options: [
      { label: 'Im Trainingsanzug in der Sauna laufen', run: () => { setFlag('hitze94'); return 'Es ist die Hölle – aber dein Körper gewöhnt sich an die Hitze.' + mod({ form: -1, devBonus: 0.3 }); } },
      { label: 'Ein Trainingslager in Florida buchen', run: () => { setFlag('hitze94'); return 'Zwei Wochen Sonne, Hitze und Training. Du kommst braun gebrannt und topfit zurück.' + mod({ money: -0.05, form: 2 }); } },
      { label: '„Hitze? Das schaffe ich schon“', run: () => { setFlag('hitze94nein'); return 'Du trainierst ganz normal weiter. Mal sehen, ob das gut geht …' + mod({ form: 1 }); } },
    ],
  },
  {
    id: 'rWM94Soccer', title: 'Amerika entdeckt „Soccer“', weight: () => 3,
    cond: () => isRetro() && S.year >= 1994 && S.year <= 1995 && !S.youth && S.player.popularity >= 45 && !hasFlag('soccerUSA'),
    text: () => 'Nach der WM ist Fußball in den USA plötzlich beliebt. 1996 soll dort eine neue Profiliga starten. Ein Sportartikel-Hersteller will, dass du auf einer Werbetour durch Amerika „Soccer“ erklärst.',
    options: [
      { label: 'Die Werbetour machen', run: () => { setFlag('soccerUSA'); return 'Du zeigst in Talkshows, wie man einen Ball jongliert. Die Amerikaner sind begeistert.' + mod({ money: 0.1, popularity: 4, form: -1 }); } },
      { label: 'Lieber Urlaub machen', run: () => { setFlag('soccerUSA'); return 'Du erholst dich am See. Perfekt für die neue Saison.' + mod({ form: 2 }); } },
    ],
  },
);
