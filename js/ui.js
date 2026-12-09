'use strict';

// Übersicht für Einsteiger: Reiter, Hilfe und Tipps

let uiTab = 'main';
let uiLastPhase = null;
let uiHelp = false;

function hubTabs() {
  return [
    ['main', S.phase === 'preseason' ? '⚽' : '✍️', S.phase === 'preseason' ? 'Saison' : 'Transfers'],
    ['life', '❤️', 'Privat'],
    ['people', '👪', 'Familie'],
    ['money', '💰', 'Geld'],
    ['career', '📋', 'Karriere'],
    ['mail', '📬', unreadMail() ? `Post (${unreadMail()})` : 'Post'],
  ];
}

// Einklappbare Karten in einem Reiter immer geöffnet anzeigen
const openAll = html => html.replace(/<details(?![^>]*\bopen\b)/g, '<details open');

function renderHub() {
  if (S.phase !== uiLastPhase) { uiTab = 'main'; uiLastPhase = S.phase; }
  const tabs = hubTabs().map(([k, icon, label]) => btn(`<span class="ti">${icon}</span>${label}`, () => { uiTab = k; render(true); }, `tab ${uiTab === k ? 'active' : ''}`)).join('');
  let content;
  if (uiTab === 'life') content = renderLife() + `<section class="card">${renderSocial()}${renderCelebration()}${renderHome()}${renderPets()}</section>`;
  else if (uiTab === 'people') content = renderPeople() + `<section class="card"><h3>Bester Freund</h3><div class="people">${renderBuddy()}</div></section>`;
  else if (uiTab === 'money') content = renderMoneyOverview() + renderBusiness() + renderShop();
  else if (uiTab === 'mail') content = renderInbox();
  else if (uiTab === 'career') content = renderPerks() + renderCareerCard() + renderRivalCard() + (typeof renderSolarCard === 'function' ? renderSolarCard() : '') + renderCardAlbum() + renderBallonRace() + renderChant() + renderTrophyCabinet() + renderAlbum() + renderShirts() + renderDiary() + (renderCareerChart() + renderHistory() || '<section class="card"><p class="muted">Dein Karriereverlauf erscheint hier nach der ersten Saison.</p></section>') + renderDreamClub() + renderShare();
  else content = S.phase === 'preseason' ? renderPreseason() : renderTransfer();
  return `<nav class="tabs" aria-label="Bereiche">${tabs}</nav>${uiTab === 'main' ? tip(S.phase) : ''}${openAll(content)}`;
}

function renderMoneyOverview() {
  const c = S.contract;
  return `
  <section class="card">
    <h2>Deine Finanzen</h2>
    <ul class="facts">
      <li><span>Vermögen</span><b class="${S.money < 0 ? 'down' : ''}">${money(S.money)}</b></li>
      <li><span>Gehalt pro Jahr (brutto)</span><b>${money(c.salary)}</b></li>
      <li><span>Marktwert</span><b>${money(marketValue())}</b></li>
      <li><span>Bisher netto verdient</span><b>${money(S.earned)}</b></li>
      ${S.agent ? '<li><span>Berater</span><b>Topberater (10 % Provision)</b></li>' : ''}
    </ul>
    <p class="muted">Vom Gehalt gehen 45 % Steuern ab. Besitz kostet jedes Jahr Unterhalt, Firmen können Gewinn oder Verlust machen.</p>
  </section>`;
}

// ---------- Tipps für die ersten Saisons ----------
const TIPS = {
  academy: 'Wähle einen Verein für deine Jugendzeit. Stärkere Vereine sind besser für den Ruf, bei schwächeren kommst du schneller zu den Profis.',
  preseason: 'Wähle einen Trainingsschwerpunkt und drücke auf „Saison starten“. Eine Saison hat 6 Stationen: 3 Entscheidungen und 3 Spielszenen. In den Reitern oben verwaltest du Privatleben, Familie und Geld.',
  event: 'Bei Entscheidungen gibt es keine perfekte Antwort. Die farbigen Kästchen danach zeigen dir, was sich verändert hat: grün ist gut, rot ist schlecht.',
  match: 'Die Prozentzahl unter jeder Option ist deine Erfolgschance. Sie steigt mit deiner Stärke und deiner Form.',
  seasonEnd: 'Hier siehst du deine Saison. Deine Stärke wächst vor allem, solange du jung bist und viel spielst.',
  transfer: 'Als junger Spieler ist Spielzeit wichtiger als Geld: Achte auf „Mehr Spielzeit“ und die Rolle „Stammspieler“. Später kannst du zu größeren Vereinen wechseln.',
};
function tipsActive() {
  return S && !S.hideTips && S.history && S.history.filter(h => !h.youth).length < 3;
}
function tip(key) {
  if (!tipsActive() || !TIPS[key]) return '';
  return `<aside class="tip"><b>💡 Tipp</b><p>${esc(TIPS[key])}</p>${btn('Tipps ausblenden', () => { S.hideTips = true; render(true); }, 'small link')}</aside>`;
}

// ---------- Hilfe ----------
const HELP = [
  ['🎯 Ziel', 'Werde vom 17-jährigen Talent zur Legende. Sammle Tore, Titel und Auszeichnungen – oder genieße einfach das Leben als Profi.'],
  ['📅 So läuft eine Saison', 'Vor der Saison wählst du einen Trainingsschwerpunkt. Dann kommen 6 Stationen: abwechselnd eine Entscheidung und eine Spielszene. Danach siehst du deine Saisonbilanz und kommst ins Transferfenster.'],
  ['⭐ Stärke', 'Die große Zahl auf deiner Karte (bis 99). Sie steigt, wenn du jung bist, viel spielst und gut trainierst. Ab etwa 30 Jahren sinkt sie langsam.'],
  ['📈 Form', 'Wie gut du gerade drauf bist. Gute Form bringt mehr Tore und bessere Chancen in Spielszenen.'],
  ['🤝 Vertrauen', 'Wie sehr der Trainer auf dich setzt. Mit viel Vertrauen spielst du öfter.'],
  ['📣 Beliebtheit', 'Wie sehr dich Fans und Medien mögen. Bringt Werbeverträge und bessere Angebote.'],
  ['🧑‍💼 Rollen', 'Stammspieler spielen fast immer, Rotationsspieler manchmal, Ergänzungsspieler selten. Die Rolle hängt von deiner Stärke im Vergleich zum Verein ab.'],
  ['✍️ Transfers', 'Nach jeder Saison bekommst du Angebote. Du kannst bleiben, wechseln oder dich ausleihen lassen. Läuft dein Vertrag aus, wechselst du ablösefrei.'],
  ['💰 Geld', 'Du verdienst Gehalt, Prämien und Werbegeld. Im Reiter „Geld“ kaufst du Autos, Häuser oder gründest Firmen.'],
  ['❤️ Privatleben', 'Im Reiter „Privat“ findest du Partner, machst Dates, heiratest und bekommst Kinder. Ohne Pflege kühlt die Beziehung ab.'],
  ['⚠️ Risiken', 'Partys, Casino und vor allem Doping können deine Karriere zerstören. Doping bringt sofort Stärke, aber wer erwischt wird, wird gesperrt oder muss ins Gefängnis.'],
  ['🎯 Saisonziele', 'Vor jeder Saison bekommst du zwei Ziele. Erreichst du sie, gibt es Beliebtheit, Vertrauen und eine Geldprämie.'],
  ['⭐ Traumverein', 'Im Reiter „Karriere“ wählst du deinen Traumverein. Je näher deine Stärke an seiner liegt, desto eher kommt ein Angebot.'],
  ['📱 Social Media', 'Im Reiter „Privat“ postest du Videos und sammelst Follower. Provokante Posts bringen viele Follower – oder einen Shitstorm.'],
  ['🏅 Erfolge', 'Erfolge wie „Weltmeister“ oder „Milliardär“ bleiben über alle Karrieren gespeichert. Du findest sie im Hauptmenü unter der Kachel „Erfolge“.'],
  ['⭐ Spezialfähigkeiten', 'Gelingen dir bestimmte Aktionen oft (Freistöße, Kopfbälle, Elfmeter …), schaltest du eine Spezialfähigkeit frei. Sie macht diese Aktionen leichter. Übersicht im Reiter „Karriere“.'],
  ['🔥 Derbys', 'Gegen den Erzrivalen deines Vereins steht mehr auf dem Spiel: Ein Sieg bringt viel Beliebtheit, eine Niederlage tut weh.'],
  ['📬 Post', 'Nach jeder Saison bekommst du Briefe von Fans, Familie, Berater oder Rivale. Auf viele kannst du antworten.'],
  ['🚀 Startszenarien', 'Beim Erstellen wählst du, wie deine Karriere beginnt: Akademie-Talent, Straßenfußballer, Spätstarter, Kind einer Legende oder Wunderkind.'],
  ['🎲 Zufallskarriere & Herausforderungen', 'Im Hauptmenü startest du über die Kacheln eine komplett zufällige Karriere oder fertige Herausforderungen wie „Werde mit dem HSV Meister“ – für alle drei Modi.'],
  ['📈 Saisonverlauf', 'Jede Saison kann ruhig, ein Höhenflug, eine Krise oder chaotisch verlaufen. Ab der Winterpause siehst du, wie es läuft.'],
  ['🧭 Spielstil der Gegner', 'Jeder Verein spielt anders: Pressing, Mauertaktik, Ballbesitz, Konter oder körperbetont. Das verändert deine Erfolgschancen.'],
  ['🧤 Alte Bekannte', 'Gegen manche Vereine triffst du immer wieder auf denselben Gegenspieler – und der merkt sich, was du letztes Mal gemacht hast.'],
  ['📌 Saison-Themen', 'Manche Saisons haben ein Thema, zum Beispiel WM-Jahr, Vertragsjahr, Neuanfang, Comeback oder Abschiedstour – mit passenden Ereignissen.'],
  ['📖 Geschichten', 'Manche Entscheidungen haben Folgen, die erst Jahre später kommen. Ein alter Kritiker, ein Schützling oder ein Video von früher kann wieder auftauchen.'],
  ['🌍 Fußballwelt', 'Jede Saison passiert etwas in der Welt: Investoren, Pleiten, neue Regeln. Vereine werden dadurch stärker oder schwächer.'],
  ['✨ Seltene Momente', 'Ganz selten passiert etwas Besonderes – ein Anruf von einem Weltklub, ein Treffen mit deinem Idol oder ein Traumtor von der Mittellinie.'],
  ['🏟️ Finals', 'Erreichst du ein Finale, spielst du es live: drei Szenen mit Spielstand und Ticker. Bei Unentschieden gibt es Elfmeterschießen.'],
  ['🔥 Letzter Spieltag', 'Im Abstiegskampf, Aufstiegsrennen oder Titelkampf entscheidet deine letzte Spielszene über die Tabelle.'],
  ['🎉 Torjubel', 'Im Reiter „Privat“ wählst du deinen Torjubel. Triffst du oft, wird er Kult.'],
  ['⏩ Schnellmodus', 'Vor der Saison kannst du die ganze Saison automatisch spielen lassen. Finals spielst du trotzdem selbst.'],
  ['🎯 Tagesherausforderung', 'Jeden Tag gibt es auf dem Startbildschirm eine neue Herausforderung mit festem Startspieler und Ziel.'],
  ['🆚 Rivale fürs Leben', 'Jede Karriere hat einen Rivalen aus deinem Jahrgang. Im Reiter „Karriere“ vergleicht eine Karte eure Stärke, Tore, Titel und Duelle. Euer Verhältnis kann von Erzfeinden bis zu Freunden wachsen.'],
  ['📼 1990-Modus', 'Du startest 1990 mit den Vereinen von damals. Die Geschichte läuft mit: Wiedervereinigung, Rückpassregel 1992, WM 1994 in der Hitze der USA, Bosman-Urteil, Euro und mehr. Dazu gibt es ein Panini-Album und eigene Herausforderungen.'],
  ['🚀 2100-Modus', 'Fußball in der Zukunft: fusionierte Vereine, Robo-Schiri, Hologramm-Fans und neue Wettbewerbe wie die Ultra Champions League. Südamerika hat eine Superliga, und alle vier Jahre spielen die Besten in der Global Champions League.'],
  ['🌙 Mondliga', 'Im 2100-Modus gibt es eine Liga auf dem Mond mit 12 Vereinen. Sie hat nur Liga und Mond-Pokal. Mondvereine machen dir oft Angebote mit 30 % Mond-Zulage.'],
  ['🔴 Mars-Liga', 'Ab 2110 wird auf dem Mars eine Liga gegründet. Marsvereine zahlen sogar 50 % Mars-Zulage.'],
  ['🪐 Weltraum-Champions-League', 'Ab 2110 spielen die besten vier Klubs vom Mond und vom Mars in zwei Gruppen, danach Halbfinale und Finale. Sie zählt so viel wie die Orbit League. Treffen Mond und Mars aufeinander, gibt es das Weltraum-Derby. Jedes vierte Jahr spielen Mond und Mars stattdessen in der Global Champions League.'],
  ['💉 Langlebigkeits-Serum', 'Im 2100-Modus bekommst du ab 32 vor der Saison das Angebot. Es kostet 12 Mio. Credits, dafür kannst du bis 50 spielen und baust langsamer ab. Du kannst dich bis 35 entscheiden.'],
  ['🌀 Holo-Trainingshalle', 'Im 2100-Modus kannst du vor jeder Saison einmal gegen das Hologramm einer Legende aus deiner Ruhmeshalle antreten. Ein Sieg bringt mehr Entwicklung, aber auch eine Niederlage macht dich besser.'],
  ['🏁 Karriereende', 'Ab 33 kannst du aufhören, mit 41 ist Schluss. Danach wirst du Trainer, kaufst einen Verein oder spielst als dein Kind weiter.'],
];
function renderHelp() {
  return `
  <section class="card help">
    <h2>So funktioniert's</h2>
    <div class="helpgrid">${HELP.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div>
    <div class="actions">${btn('Zurück zum Spiel', () => { uiHelp = false; render(); }, 'primary')}</div>
  </section>`;
}
function toggleHelp() { uiHelp = !uiHelp; render(); }
