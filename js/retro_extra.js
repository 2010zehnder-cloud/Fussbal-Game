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
  return SCENES[group].concat((RETRO_SCENES[group] || []).filter(s => S.year <= s.until).map(s => s.scene));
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
