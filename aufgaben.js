// Aufgaben-Generator für «MWST Berechnungen». Alle Zahlen und Regeln: Stand Dezember 2026, wie im Dossier.
const REGELN = {
  CH: { normal: 8.1, reduziert: 2.6, hotel: 3.8 },
  D: { normal: 19, reduziert: 7 },
  bagatelleD: 50,      // € pro Rechnung (Rückerstattung Deutschland)
  freigrenzeCH: 150,   // CHF pro Person (Einfuhr Schweiz)
  mindestCH: 300,      // CHF pro Geschäft inkl. MWST (Rückerstattung Schweiz)
  freigrenzeD: 300     // € pro Person auf dem Landweg (Einfuhr Deutschland)
};

const LEVELS = [
  { t: 'Begriffe und Steuersätze', d: 'Du ordnest Begriffe zu und findest den richtigen Steuersatz.' },
  { t: 'Vorwärts rechnen', d: 'Du rechnest vom Nettopreis zum Bruttopreis.' },
  { t: 'Rückwärts rechnen', d: 'Du rechnest vom Bruttopreis zurück zum Nettopreis.' },
  { t: 'Zwei Steuersätze', d: 'Du untersuchst Kassenzettel, auf denen mehrere Sätze vorkommen.' },
  { t: 'Schweiz und Deutschland', d: 'Du vergleichst Preise in beiden Ländern.' },
  { t: 'Rückerstattung aus Deutschland', d: 'Einkauf in Deutschland, Heimreise in die Schweiz: Du berechnest, wie viel MWST zurückkommt.' },
  { t: 'Lohnt sich der Einkauf?', d: 'Freigrenze, Gebühr und Wechselkurs: Du rechnest mit allen Kosten.' },
  { t: 'Umgekehrt: Einkauf in der Schweiz', d: 'Einkauf in der Schweiz, Heimreise nach Deutschland: Du rechnest in die andere Richtung.' }
];

const Aufgaben = (() => {
  // --- Rechnen ---
  const r2 = x => Math.round((x + 1e-7) * 100) / 100;
  const r1 = x => Math.round((x + 1e-7) * 10) / 10;
  const mw = (netto, p) => r2(netto * p / 100);
  const gr = (netto, p) => r2(netto + mw(netto, p));
  const ne = (brutto, p) => r2(brutto / (1 + p / 100));
  const f = x => x.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, "'");
  const pz = p => p + ' %';
  const dez = p => String(+(p / 100).toFixed(4));
  const fak = p => String(+(1 + p / 100).toFixed(4));

  // --- Zufall ---
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[int(0, a.length - 1)];
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const some = (a, n) => mix(a).slice(0, n);
  const zehner = (a, b) => int(a / 10, b / 10) * 10;
  const krumm = (a, b) => r2(int(a * 20, b * 20) / 20);

  const rund = x => zehner(Math.ceil(x[2] / 10) * 10, Math.floor(x[3] / 10) * 10);

  // [Name, mit Artikel, Preis von, Preis bis] – Normalsatz in beiden Ländern
  const NORMAL = [['Rucksack', 'einen Rucksack', 60, 140], ['Jeans', 'eine Jeans', 50, 120], ['Kopfhörer', 'einen Kopfhörer', 50, 220],
    ['Sportschuhe', 'Sportschuhe', 60, 160], ['Velohelm', 'einen Velohelm', 50, 130], ['Pullover', 'einen Pullover', 45, 110],
    ['Skateboard', 'ein Skateboard', 60, 180], ['Winterjacke', 'eine Winterjacke', 90, 260], ['Lampe', 'eine Lampe', 45, 150], ['Fussball', 'einen Fussball', 45, 90]];
  const TEUER = [['Fernseher', 'einen Fernseher', 350, 900], ['Tablet', 'ein Tablet', 320, 700], ['Uhr', 'eine Uhr', 320, 800], ['Kamera', 'eine Kamera', 350, 900], ['Snowboard', 'ein Snowboard', 320, 600]];
  const KLEIN = [['Käse', 6, 18], ['Schokolade', 3, 12], ['Teigwaren', 2, 8], ['Honig', 6, 14], ['Buch', 12, 32], ['Äpfel', 3, 9], ['Zeitschrift', 5, 12]];
  const NORMKLEIN = [['USB-Kabel', 8, 20], ['Notizbuch', 6, 22], ['Shampoo', 4, 12], ['T-Shirt', 15, 40], ['Batterien', 6, 16], ['Trinkflasche', 12, 35]];
  const NAMEN = ['Mira', 'Jonas', 'Elif', 'Noah', 'Sara', 'Luan', 'Nina', 'Amar', 'Livia', 'Davide'];

  // --- Bausteine für Felder ---
  const num = (id, label, unit, ans, errs = [], extra = {}) => ({ id, type: 'num', label, unit, ans, errs, ...extra });
  const wahl = (id, label, opts, ans, warum) => ({ id, type: 'wahl', label, opts, ans, warum });
  const e = (v, m) => ({ v: r2(v), m });
  const andere = p => [8.1, 2.6, 3.8, 19, 7].filter(q => q !== p);

  const fMwstVor = (n, p, unit = 'CHF') => num('mwst', 'MWST-Betrag', unit, mw(n, p), [
    e(gr(n, p), 'Das ist schon der Bruttopreis. Gesucht ist nur der Steuerbetrag.'),
    ...andere(p).map(q => e(mw(n, q), `Du hast mit ${pz(q)} gerechnet. Hier gelten ${pz(p)}.`)),
    e(n * p / 1000, 'Das Komma ist verrutscht. ' + pz(p) + ' sind als Dezimalzahl ' + dez(p) + '.'),
    e(n * p / 10, 'Das Komma ist verrutscht. ' + pz(p) + ' sind als Dezimalzahl ' + dez(p) + '.')]);
  const fBrutto = (n, p, unit = 'CHF', id = 'brutto', label = 'Bruttopreis') => num(id, label, unit, gr(n, p), [
    e(mw(n, p), 'Das ist nur die MWST. Zähle sie noch zum Nettopreis dazu.'),
    e(n - mw(n, p), 'Du hast die MWST abgezogen. Der Bruttopreis ist grösser als der Nettopreis.'),
    ...andere(p).map(q => e(gr(n, q), `Du hast mit ${pz(q)} gerechnet. Hier gelten ${pz(p)}.`))]);
  const fNetto = (b, p, unit = 'CHF', label = 'Nettopreis') => num('netto', label, unit, ne(b, p), [
    e(b * (1 - p / 100), `Du hast ${pz(p)} vom Bruttopreis abgezogen. Die ${pz(p)} beziehen sich aber auf den Nettopreis: Teile durch ${fak(p)}.`),
    e(b * (1 + p / 100), 'Du hast die MWST nochmals dazugerechnet. Sie steckt im Bruttopreis schon drin.'),
    e(b - ne(b, p), 'Das ist die MWST. Gesucht ist hier der Preis ohne MWST.'),
    ...andere(p).map(q => e(ne(b, q), `Du hast mit ${pz(q)} gerechnet. Hier gelten ${pz(p)}.`))]);
  const fMwstRueck = (b, p, unit = 'CHF', label = 'MWST-Betrag', id = 'mwst') => num(id, label, unit, r2(b - ne(b, p)), [
    e(b * p / 100, `Du hast ${pz(p)} vom Bruttopreis genommen. Rechne zuerst den Nettopreis aus (÷ ${fak(p)}), dann Brutto minus Netto.`),
    e(ne(b, p), 'Das ist der Nettopreis. Gesucht ist die Differenz zum Bruttopreis.'),
    ...andere(p).map(q => e(b - ne(b, q), `Du hast mit ${pz(q)} gerechnet. Hier gelten ${pz(p)}.`))]);

  const tab = (kopf, zeilen, fuss) => ({ kopf, zeilen, fuss });
  const T = (kind, titel, text, felder, tipp, weg, extra = {}) => ({ kind, titel, text, felder, tipp, weg, ...extra });
  const wegRueck = (b, p, u) => [`${f(b)} ÷ ${fak(p)} = <b>${f(ne(b, p))} ${u}</b> netto`, `${f(b)} − ${f(ne(b, p))} = <b>${f(r2(b - ne(b, p)))} ${u}</b> MWST`];
  const fUnterschied = (a, b, unit = 'CHF', label = 'Unterschied') => num('diff', label, unit, r2(Math.abs(a - b)));
  const guenstiger = (total, ch) => wahl('wo', 'Wo ist der Einkauf günstiger?', ['in Deutschland', 'in der Schweiz'], total < ch ? 0 : 1, `Vergleiche ${f(total)} mit ${f(ch)} CHF.`);
  const vergleichspreis = total => { let c; do c = Math.round(total * (0.9 + Math.random() * 0.4)); while (Math.abs(c - total) < 3); return c; };

  // --- Level 1 ---
  const BEGR = [['Netto', 'Preis ohne MWST'], ['Brutto', 'Preis mit MWST'], ['Steuersatz', 'Prozentsatz, der auf den Nettopreis kommt'], ['MWST-Betrag', 'Betrag der Steuer in Franken']];
  const VORST = ['Vorsteuer', 'MWST, die ein Unternehmen beim Einkauf bezahlt hat und abziehen darf'];
  const SATZ_G = [['Vollkornbrot', 0], ['Äpfel', 0], ['Milch', 0], ['Mineralwasser', 0], ['Teigwaren', 0], ['Jeans', 1], ['Smartphone', 1], ['Rucksack', 1], ['Kopfhörer', 1], ['Fussball', 1]];
  const SATZ_M = [['Zeitung', 0], ['Buch', 0], ['Medikament', 0], ['Schokolade', 0], ['Hotelübernachtung mit Frühstück', 1], ['Übernachtung im Bed & Breakfast', 1], ['Haarschnitt beim Coiffeur', 2], ['Bier', 2], ['Turnschuhe', 2], ['Game für die Konsole', 2]];
  const SATZ_E = [['Medikament in der Schweiz', 1], ['Medikament in Deutschland', 3], ['Buch in Deutschland', 2], ['Buch in der Schweiz', 1], ['Bier in der Schweiz', 4], ['Bier in Deutschland', 3], ['Käse in Deutschland', 2], ['Hotelübernachtung in Deutschland', 2], ['Hotelübernachtung in der Schweiz', 0], ['Mineralwasser in Flaschen in Deutschland', 3]];
  const satzAufg = (liste, opts, titel, tipp, text = 'Welcher Steuersatz gilt in der Schweiz?') => {
    const w = some(liste, 4);
    return T('satz', titel, text, w.map((x, i) => wahl('s' + i, x[0], opts, x[1], 'Hier passt ein anderer Satz.')), tipp, w.map(x => `${x[0]}: <b>${opts[x[1]]}</b>`));
  };
  const begriffe = liste => {
    const w = some(liste, 3), o = mix(liste.map(x => x[0]));
    return T('begriff', 'Begriffe zuordnen', 'Welcher Begriff passt zur Aussage?', w.map((x, i) => wahl('b' + i, x[1], o, o.indexOf(x[0]), 'Dieser Begriff bedeutet etwas anderes.')),
      'Netto ist der Preis ohne MWST, Brutto der Preis mit MWST. Merkhilfe: <b>B</b>rutto ist der <b>b</b>reitere, also grössere Betrag.', w.map(x => `${x[1]}: <b>${x[0]}</b>`));
  };
  const L1 = {
    G: [() => begriffe(BEGR),
      () => satzAufg(SATZ_G, ['2.6 %', '8.1 %'], 'Reduzierter Satz oder Normalsatz?', 'Für Lebensmittel und andere Güter des täglichen Bedarfs gilt der reduzierte Satz von 2.6 %.'),
      () => {
        const n = zehner(20, 300), b = gr(n, 8.1), o = mix([n, mw(n, 8.1), b]).map(f);
        return T('zettel', 'Zahlen auf dem Kassenzettel', `Auf einem Kassenzettel stehen drei Beträge: <b>${o.join('</b>, <b>')}</b> CHF. Ordne sie zu.`,
          [wahl('n', 'Nettopreis', o, o.indexOf(f(n)), 'Netto heisst ohne MWST.'), wahl('m', 'MWST-Betrag', o, o.indexOf(f(mw(n, 8.1))), 'Die MWST ist nur ein kleiner Teil des Preises.'), wahl('b', 'Bruttopreis', o, o.indexOf(f(b)), 'Brutto ist der Preis, den du an der Kasse bezahlst.')],
          'Netto + MWST = Brutto. Der grösste Betrag ist also der Bruttopreis.', [`${f(n)} (netto) + ${f(mw(n, 8.1))} (MWST) = <b>${f(b)}</b> (brutto)`]);
      }],
    M: [() => begriffe([...BEGR, VORST]),
      () => satzAufg(SATZ_M, ['2.6 %', '3.8 %', '8.1 %'], 'Drei Sätze in der Schweiz', '2.6 %: Lebensmittel, Medikamente, Bücher, Zeitungen. 3.8 %: Übernachtungen. 8.1 %: alles andere, auch Alkohol und Dienstleistungen.'),
      () => {
        const n = krumm(30, 250), p = pick([8.1, 2.6]), b = gr(n, p), v = int(0, 1);
        return v ? T('luecke', 'Welcher Betrag fehlt?', `Ein Artikel kostet netto <b>${f(n)} CHF</b> und brutto <b>${f(b)} CHF</b>.`, [num('mwst', 'MWST-Betrag', 'CHF', mw(n, p), [e(n + b, 'Du hast addiert. Gesucht ist der Unterschied zwischen Brutto und Netto.')])], 'Brutto − Netto = MWST', [`${f(b)} − ${f(n)} = <b>${f(mw(n, p))} CHF</b>`])
          : T('luecke', 'Welcher Betrag fehlt?', `Ein Artikel kostet brutto <b>${f(b)} CHF</b>. Darin stecken <b>${f(mw(n, p))} CHF</b> MWST.`, [num('netto', 'Nettopreis', 'CHF', n, [e(b + mw(n, p), 'Du hast addiert. Der Nettopreis ist kleiner als der Bruttopreis.')])], 'Brutto − MWST = Netto', [`${f(b)} − ${f(mw(n, p))} = <b>${f(n)} CHF</b>`]);
      }],
    E: [() => satzAufg(SATZ_E, ['3.8 %', '2.6 %', '7 %', '19 %', '8.1 %'], 'Schweiz oder Deutschland?', 'Schweiz: 8.1 %, 3.8 % und 2.6 %. Deutschland: 19 % und 7 %. Achtung: In Deutschland gilt für Medikamente und Mineralwasser in Flaschen der Normalsatz.', 'Welcher Steuersatz gilt?'),
      () => {
        const ein = zehner(100, 300), aus = ein + zehner(80, 400), p = 8.1;
        return T('vorsteuer', 'Was schuldet die Firma dem Staat?', `Eine Schreinerei kauft Material für <b>${f(ein)} CHF</b> (netto) ein und verkauft einen Tisch für <b>${f(aus)} CHF</b> (netto). Es gelten ${pz(p)}.`,
          [num('auf', 'MWST auf dem Verkauf', 'CHF', mw(aus, p)), num('vor', 'Vorsteuer', 'CHF', mw(ein, p), [e(mw(aus, p), 'Die Vorsteuer bezieht sich auf den Einkauf, nicht auf den Verkauf.')]),
            num('schuld', 'Schuldet dem Staat', 'CHF', r2(mw(aus, p) - mw(ein, p)), [e(mw(aus, p) + mw(ein, p), 'Die Vorsteuer wird abgezogen, nicht addiert.'), e(mw(aus, p), 'Vergiss die Vorsteuer nicht: Sie darf abgezogen werden.')], { tol: .02 })],
          'Vorsteuer ist die MWST, die beim Einkauf schon bezahlt wurde. Die Firma überweist nur die Differenz.', [`Verkauf: ${f(aus)} × ${dez(p)} = <b>${f(mw(aus, p))}</b>`, `Vorsteuer: ${f(ein)} × ${dez(p)} = <b>${f(mw(ein, p))}</b>`, `${f(mw(aus, p))} − ${f(mw(ein, p))} = <b>${f(r2(mw(aus, p) - mw(ein, p)))} CHF</b>`, `Kontrolle: Der Mehrwert beträgt ${f(aus - ein)} CHF, davon ${pz(p)}.`]);
      },
      () => {
        const p = pick([8.1, 2.6, 3.8, 19, 7]), n = zehner(50, 400), u = p > 8.1 || p === 7 ? '€' : 'CHF';
        return T('satzsuche', 'Den Steuersatz finden', `Ein Preis steigt durch die MWST von <b>${f(n)} ${u}</b> auf <b>${f(gr(n, p))} ${u}</b>.`, [num('mwst', 'MWST-Betrag', u, mw(n, p)), num('satz', 'Steuersatz (eine Dezimalstelle)', '%', p, [{ v: r1(mw(n, p) / gr(n, p) * 100), m: 'Du hast durch den Bruttopreis geteilt. Der Satz bezieht sich auf den Nettopreis.' }], { tol: .051 })],
          'Teile den MWST-Betrag durch den Nettopreis und rechne in Prozent um.', [`${f(gr(n, p))} − ${f(n)} = <b>${f(mw(n, p))}</b>`, `${f(mw(n, p))} ÷ ${f(n)} = ${dez(p)} = <b>${pz(p)}</b>`]);
      }]
  };

  // --- Level 2 ---
  const wegVor = (n, p, u) => [`${f(n)} × ${dez(p)} = <b>${f(mw(n, p))} ${u}</b> MWST`, `${f(n)} + ${f(mw(n, p))} = <b>${f(gr(n, p))} ${u}</b> brutto`];
  const tippVor = p => `Nettopreis × ${dez(p)} = MWST-Betrag. Oder direkt: Nettopreis × ${fak(p)} = Bruttopreis.`;
  const L2 = {
    G: [() => {
      const x = pick(NORMAL), n = rund(x), p = 8.1;
      return T('normal', x[0], `Nettopreis: <b>${f(n)} CHF</b>. Es gilt der Normalsatz von <b>${pz(p)}</b>.`, [fMwstVor(n, p), fBrutto(n, p)], tippVor(p), wegVor(n, p, 'CHF'), { formel: [`${f(n)} × ${dez(p)} = MWST-Betrag`, `${f(n)} + MWST-Betrag = Bruttopreis`] });
    }, () => {
      const n = zehner(10, 120), p = 2.6;
      return T('reduziert', 'Lebensmittel', `Nettopreis: <b>${f(n)} CHF</b>. Es gilt der reduzierte Satz von <b>${pz(p)}</b>.`, [fMwstVor(n, p), fBrutto(n, p)], tippVor(p), wegVor(n, p, 'CHF'), { formel: [`${f(n)} × ${dez(p)} = MWST-Betrag`, `${f(n)} + MWST-Betrag = Bruttopreis`] });
    }],
    M: [() => {
      const x = pick(NORMAL), n = krumm(x[2], x[3]), ch = int(0, 1), p = ch ? 8.1 : 19, u = ch ? 'CHF' : '€';
      return T('land', x[0] + (ch ? ' in der Schweiz' : ' in Deutschland'), `Nettopreis: <b>${f(n)} ${u}</b>, Normalsatz.`, [fMwstVor(n, p, u), fBrutto(n, p, u)], `Der Normalsatz beträgt ${ch ? 'in der Schweiz' : 'in Deutschland'} ${pz(p)}. ` + tippVor(p), wegVor(n, p, u));
    }, () => {
      const x = pick(KLEIN), s = krumm(x[1], x[2]), k = int(3, 8), n = r2(s * k), p = 2.6;
      return T('menge', x[0] + ' für die Klasse', `Du kaufst <b>${k} Stück</b> zu je <b>${f(s)} CHF</b> netto. Es gilt der reduzierte Satz.`, [num('sum', 'Nettopreis zusammen', 'CHF', n), fMwstVor(n, p), fBrutto(n, p)], 'Rechne zuerst Anzahl × Stückpreis. ' + tippVor(p), [`${k} × ${f(s)} = <b>${f(n)} CHF</b> netto`, ...wegVor(n, p, 'CHF')]);
    }],
    E: [() => {
      const x = pick(NORMAL), l = zehner(80, 300), rb = pick([10, 15, 20, 25, 30]), n = r2(l * (1 - rb / 100)), p = pick([8.1, 19]), u = p === 19 ? '€' : 'CHF';
      return T('rabatt', x[0] + ' mit Rabatt', `Der Nettopreis beträgt <b>${f(l)} ${u}</b>. Darauf gibt es <b>${rb} % Rabatt</b>, erst danach kommt die MWST von ${pz(p)} dazu.`, [num('neu', 'Nettopreis nach Rabatt', u, n, [e(l * rb / 100, 'Das ist der Rabatt. Ziehe ihn noch vom Preis ab.')]), fMwstVor(n, p, u), fBrutto(n, p, u)], 'Rechne in zwei Schritten: zuerst den Rabatt abziehen, dann die MWST auf den neuen Nettopreis.', [`${f(l)} × ${dez(100 - rb)} = <b>${f(n)} ${u}</b>`, ...wegVor(n, p, u)]);
    }, () => {
      const nacht = zehner(80, 180), k = int(2, 5), n = nacht * k, p = 3.8;
      return T('hotel', 'Ferien im Berghotel', `Ein Zimmer kostet netto <b>${f(nacht)} CHF</b> pro Nacht. Eine Familie bleibt <b>${k} Nächte</b> in der Schweiz.`, [wahl('satz', 'Welcher Satz gilt?', ['2.6 %', '3.8 %', '8.1 %'], 1, 'Für Übernachtungen gibt es einen Sondersatz.'), fMwstVor(n, p), fBrutto(n, p)], 'Für Übernachtungen gilt in der Schweiz der Sondersatz von 3.8 %. Rechne zuerst alle Nächte zusammen.', [`${k} × ${f(nacht)} = ${f(n)} CHF netto, Satz <b>3.8 %</b>`, ...wegVor(n, p, 'CHF')]);
    }, () => {
      const p = pick([8.1, 19, 2.6]), n = zehner(100, 600), m = mw(n, p), u = p === 19 ? '€' : 'CHF';
      return T('ausmwst', 'Nur die MWST ist bekannt', `Auf einer Rechnung stehen <b>${f(m)} ${u}</b> MWST bei einem Satz von <b>${pz(p)}</b>. Der Rest ist unleserlich.`, [num('netto', 'Nettopreis', u, n, [e(m * p / 100, 'Du hast multipliziert. Der Nettopreis ist viel grösser als die MWST.')], { tol: .2 }), num('brutto', 'Bruttopreis', u, gr(n, p), [e(n, 'Das ist der Nettopreis. Die MWST kommt noch dazu.')], { tol: .2 })], `${pz(p)} des Nettopreises sind ${f(m)}. Teile den MWST-Betrag durch ${dez(p)}.`, [`${f(m)} ÷ ${dez(p)} = <b>${f(n)} ${u}</b> netto`, `${f(n)} + ${f(m)} = <b>${f(gr(n, p))} ${u}</b> brutto`]);
    }]
  };

  // --- Level 3 ---
  const tippR = p => `Der Bruttopreis entspricht ${fak(p)} × Nettopreis. Rechne also Bruttopreis ÷ ${fak(p)}. Die MWST ist Brutto minus Netto.`;
  const L3 = {
    G: [8.1, 2.6].map(p => () => {
      const x = pick(NORMAL), n = p === 8.1 ? rund(x) : zehner(10, 150), b = gr(n, p);
      return T('g' + p, p === 8.1 ? x[0] : 'Lebensmittel', `Bruttopreis: <b>${f(b)} CHF</b>. Darin stecken <b>${pz(p)}</b> MWST.`, [fNetto(b, p), fMwstRueck(b, p)], tippR(p), wegRueck(b, p, 'CHF'), { formel: [`${f(b)} ÷ ${fak(p)} = Nettopreis`, 'Bruttopreis − Nettopreis = MWST-Betrag'] });
    }),
    M: [() => {
      const x = pick(NORMAL), p = pick([8.1, 19]), u = p === 19 ? '€' : 'CHF', b = gr(krumm(x[2], x[3]), p);
      return T('rueck', x[0], `An der Kasse bezahlst du <b>${f(b)} ${u}</b>. Der Steuersatz beträgt ${pz(p)}.`, [fNetto(b, p, u), fMwstRueck(b, p, u)], tippR(p), wegRueck(b, p, u));
    }, () => {
      const n = zehner(50, 300), p = pick([8.1, 19]), u = p === 19 ? '€' : 'CHF', b = gr(n, p), name = pick(NAMEN);
      const o = [`Die ${pz(p)} beziehen sich auf den Nettopreis.`, 'Der Steuersatz ist falsch.', 'Die MWST muss man addieren.'], m = mix(o);
      return T('fehler', 'Wo steckt der Fehler?', `Der Bruttopreis ist ${f(b)} ${u}. ${name} sucht den Nettopreis und rechnet: ${f(b)} − ${pz(p)} von ${f(b)} = <b>${f(r2(b * (1 - p / 100)))} ${u}</b>. Das stimmt nicht.`, [wahl('grund', 'Was hat ' + name + ' übersehen?', m, m.indexOf(o[0]), 'Überlege: Wovon werden die Prozente berechnet?'), fNetto(b, p, u, 'Richtiger Nettopreis')], tippR(p), [o[0], wegRueck(b, p, u)[0]]);
    }],
    E: [() => {
      const x = pick(NORMAL), p = pick([8.1, 19]), u = p === 19 ? '€' : 'CHF', alt = zehner(80, 300), rb = pick([10, 20, 30, 40]), b = r2(alt * (1 - rb / 100));
      return T('ausverkauf', x[0] + ' im Ausverkauf', `Auf dem Preisschild stehen <b>${f(alt)} ${u}</b> inklusive ${pz(p)} MWST. Heute gibt es <b>${rb} % Rabatt</b>.`, [num('neu', 'Neuer Bruttopreis', u, b, [e(alt * rb / 100, 'Das ist der Rabatt. Ziehe ihn noch ab.')]), fNetto(b, p, u), fMwstRueck(b, p, u)], 'Rechne zuerst den neuen Bruttopreis aus, dann rückwärts. ' + tippR(p), [`${f(alt)} × ${dez(100 - rb)} = <b>${f(b)} ${u}</b> brutto`, ...wegRueck(b, p, u)]);
    }, () => {
      const p = pick([2.6, 3.8, 7]), u = p === 7 ? '€' : 'CHF', b = krumm(80, 400), wo = p === 7 ? 'Lebensmittel in Deutschland' : p === 3.8 ? 'Hotelrechnung in der Schweiz' : 'Lebensmittel in der Schweiz';
      return T('ohnesatz', wo, `Der Rechnungsbetrag inklusive MWST ist <b>${f(b)} ${u}</b>. Den Steuersatz musst du selbst wissen.`, [fNetto(b, p, u), fMwstRueck(b, p, u)], `Hier gilt der Satz von ${pz(p)}. ` + tippR(p), wegRueck(b, p, u));
    }, () => {
      const x = pick(NORMAL), s = zehner(40, 150), k = int(3, 9), b = r2(gr(s, 8.1) * k), n = s * k;
      return T('stueck', 'Bestellung für den Sportverein', `Ein Verein in der Schweiz bezahlt für <b>${k} gleiche Artikel</b> zusammen <b>${f(b)} CHF</b> inklusive 8.1 % MWST.`, [num('netto', 'Nettopreis zusammen', 'CHF', ne(b, 8.1), fNetto(b, 8.1).errs, { tol: .05 }), num('stk', 'Nettopreis pro Stück', 'CHF', s, [e(b / k, 'Das ist der Bruttopreis pro Stück.')], { tol: .02 }), num('mwst', 'MWST zusammen', 'CHF', r2(b - ne(b, 8.1)), fMwstRueck(b, 8.1).errs, { tol: .05 })], 'Rechne zuerst den ganzen Betrag zurück (÷ 1.081) und teile erst dann durch die Anzahl.', [`${f(b)} ÷ 1.081 = <b>${f(ne(b, 8.1))} CHF</b> netto`, `${f(ne(b, 8.1))} ÷ ${k} = <b>${f(s)} CHF</b> pro Stück`, `${f(b)} − ${f(ne(b, 8.1))} = <b>${f(r2(b - ne(b, 8.1)))} CHF</b> MWST`]);
    }]
  };

  // --- Level 4 ---
  const LADEN = ['Dorfladen Weinfelden', 'Quartierladen Frauenfeld', 'Seemarkt Romanshorn', 'Bahnhofshop Arbon'];
  const zettel = (kl, no) => {
    const a = kl.map(x => ({ n: x[0], b: gr(krumm(x[1], x[2]), 2.6) })), b = no.map(x => ({ n: x[0], b: gr(krumm(x[1], x[2]), 8.1) }));
    const sa = r2(a.reduce((s, x) => s + x.b, 0)), sb = r2(b.reduce((s, x) => s + x.b, 0));
    return { sa, sb, ma: r2(sa - ne(sa, 2.6)), mb: r2(sb - ne(sb, 8.1)), t: tab(['Artikel', 'Satz', 'Preis (CHF)'], mix([...a.map(x => [x.n, 'A', f(x.b)]), ...b.map(x => [x.n, 'B', f(x.b)])]), ['Total', '', f(r2(sa + sb))]) };
  };
  const fA = (s, p, id, label, tol) => ({ ...fMwstRueck(s, p, 'CHF', label, id), tol });
  const L4 = {
    G: [() => {
      const na = zehner(20, 150), nb = zehner(30, 250), a = gr(na, 2.6), b = gr(nb, 8.1), m1 = mw(na, 2.6), m2 = mw(nb, 8.1);
      return T('zwei', 'Lebensmittel und Kleider', 'Alle Preise sind inklusive MWST. Berechne die MWST für jeden Satz einzeln.', [fA(a, 2.6, 'a', 'MWST auf Lebensmitteln'), fA(b, 8.1, 'b', 'MWST auf Kleidern'), num('t', 'MWST zusammen', 'CHF', r2(m1 + m2))], 'Rechne jeden Betrag einzeln zurück: Brutto ÷ 1.026 oder Brutto ÷ 1.081. Dann Brutto minus Netto.',
        [`Lebensmittel: ${f(a)} ÷ 1.026 = ${f(na)}, MWST <b>${f(m1)}</b>`, `Kleider: ${f(b)} ÷ 1.081 = ${f(nb)}, MWST <b>${f(m2)}</b>`, `${f(m1)} + ${f(m2)} = <b>${f(r2(m1 + m2))} CHF</b>`],
        { tabelle: tab(['Ware', 'Satz', 'Preis (CHF)'], [['Lebensmittel', '2.6 %', f(a)], ['Kleider', '8.1 %', f(b)]]), formel: [`${f(a)} − (${f(a)} ÷ 1.026) = MWST auf Lebensmitteln`, `${f(b)} − (${f(b)} ÷ 1.081) = MWST auf Kleidern`] });
    }],
    M: [() => {
      const z = zettel(some(KLEIN, 2), some(NORMKLEIN, 2));
      return T('zettel', pick(LADEN), 'Satz A sind 2.6 %, Satz B sind 8.1 %. Alle Preise sind inklusive MWST.', [num('sa', 'Summe aller A-Artikel', 'CHF', z.sa), num('sb', 'Summe aller B-Artikel', 'CHF', z.sb), fA(z.sa, 2.6, 'a', 'MWST A', .021), fA(z.sb, 8.1, 'b', 'MWST B', .021), num('t', 'MWST zusammen', 'CHF', r2(z.ma + z.mb), [], { tol: .031 })], 'Zähle zuerst alle A-Artikel zusammen, dann alle B-Artikel. Rechne danach jede Summe zurück.',
        [`A: ${f(z.sa)} ÷ 1.026 = ${f(ne(z.sa, 2.6))}, MWST <b>${f(z.ma)}</b>`, `B: ${f(z.sb)} ÷ 1.081 = ${f(ne(z.sb, 8.1))}, MWST <b>${f(z.mb)}</b>`, `${f(z.ma)} + ${f(z.mb)} = <b>${f(r2(z.ma + z.mb))} CHF</b>`], { tabelle: z.t });
    }],
    E: [() => {
      const z = zettel(some(KLEIN, 3), some(NORMKLEIN, 2)), g = r2(z.sa + z.sb), m = r2(z.ma + z.mb), q = r1(m / g * 100);
      return T('anteil', pick(LADEN), 'Satz A sind 2.6 %, Satz B sind 8.1 %. Alle Preise sind inklusive MWST.', [fA(z.sa, 2.6, 'a', 'MWST A', .031), fA(z.sb, 8.1, 'b', 'MWST B', .031), num('t', 'MWST zusammen', 'CHF', m, [], { tol: .051 }), num('q', 'Anteil der MWST am Total (eine Dezimalstelle)', '%', q, [{ v: 5.4, m: 'Du hast den Durchschnitt der Sätze genommen. Teile die MWST durch das Total.' }], { tol: .11 })], 'Rechne zuerst pro Satz. Für den Anteil: MWST zusammen ÷ Total × 100.',
        [`A: ${f(z.sa)} ÷ 1.026 = ${f(ne(z.sa, 2.6))}, MWST <b>${f(z.ma)}</b>`, `B: ${f(z.sb)} ÷ 1.081 = ${f(ne(z.sb, 8.1))}, MWST <b>${f(z.mb)}</b>`, `Zusammen <b>${f(m)} CHF</b>`, `${f(m)} ÷ ${f(g)} × 100 ≈ <b>${q.toFixed(1)} %</b>`], { tabelle: z.t });
    }, () => {
      const n = [zehner(150, 500), zehner(40, 120), zehner(50, 150)], p = [3.8, 2.6, 8.1], b = n.map((x, i) => gr(x, p[i])), m = n.map((x, i) => mw(x, p[i])), t = r2(m[0] + m[1] + m[2]), w = ['Hotelübernachtungen', 'Lebensmittel', 'Skimiete'];
      return T('drei', 'Skiwochenende mit drei Sätzen', 'Alle Preise sind inklusive MWST. Finde selbst heraus, welcher Satz wo gilt.', [...w.map((x, i) => fA(b[i], p[i], 'm' + i, 'MWST: ' + x)), num('t', 'MWST zusammen', 'CHF', t, [], { tol: .021 })], 'Übernachtungen: 3.8 %. Lebensmittel: 2.6 %. Miete von Sportgeräten: Normalsatz 8.1 %.',
        [...w.map((x, i) => `${x}: ${f(b[i])} ÷ ${fak(p[i])} = ${f(n[i])}, MWST <b>${f(m[i])}</b>`), `Zusammen: <b>${f(t)} CHF</b>`], { tabelle: tab(['Ausgabe', 'Preis (CHF)'], w.map((x, i) => [x, f(b[i])])) });
    }]
  };

  // --- Level 5 ---
  const L5 = {
    G: [true, false].map(nor => () => {
      const x = pick(NORMAL), n = nor ? rund(x) : zehner(20, 150), pc = nor ? 8.1 : 2.6, pd = nor ? 19 : 7, c = gr(n, pc), d = gr(n, pd);
      return T('g' + nor, nor ? x[0] : 'Lebensmittel', `Der Preis ohne MWST ist in beiden Ländern gleich: <b>${f(n)}</b>. Wir rechnen mit 1 € = 1 CHF.`, [fBrutto(n, pc, 'CHF', 'c', 'Bruttopreis Schweiz'), fBrutto(n, pd, '€', 'd', 'Bruttopreis Deutschland'), fUnterschied(c, d)], `Schweiz: × ${fak(pc)}. Deutschland: × ${fak(pd)}.`, [`Schweiz: ${f(n)} × ${fak(pc)} = <b>${f(c)}</b>`, `Deutschland: ${f(n)} × ${fak(pd)} = <b>${f(d)}</b>`, `${f(d)} − ${f(c)} = <b>${f(r2(d - c))}</b>`],
        { tabelle: tab(['Land', 'Satz'], [['Schweiz', pz(pc)], ['Deutschland', pz(pd)]]), formel: [`${f(n)} × ${fak(pc)} = Bruttopreis Schweiz`, `${f(n)} × ${fak(pd)} = Bruttopreis Deutschland`] });
    }),
    M: [() => {
      const x = pick(NORMAL), a = krumm(x[2], x[3]), l = krumm(20, 90), c = r2(gr(a, 8.1) + gr(l, 2.6)), d = r2(gr(a, 19) + gr(l, 7));
      return T('korb', 'Gleicher Einkauf, zwei Länder', 'Die Nettopreise sind in beiden Ländern gleich. Wir rechnen mit 1 € = 1 CHF.', [num('c', 'Alles zusammen brutto, Schweiz', 'CHF', c, [], { tol: .021 }), num('d', 'Alles zusammen brutto, Deutschland', '€', d, [], { tol: .021 }), num('diff', 'Unterschied', 'CHF', r2(d - c), [], { tol: .041 })], `${x[0]}: Normalsatz (CH 8.1 %, D 19 %). Lebensmittel: reduzierter Satz (CH 2.6 %, D 7 %).`,
        [`Schweiz: ${f(gr(a, 8.1))} + ${f(gr(l, 2.6))} = <b>${f(c)}</b>`, `Deutschland: ${f(gr(a, 19))} + ${f(gr(l, 7))} = <b>${f(d)}</b>`, `Unterschied: <b>${f(r2(d - c))}</b>`], { tabelle: tab(['Ware', 'Preis netto'], [[x[0], f(a)], ['Lebensmittel', f(l)]]) });
    }, () => {
      const x = pick(NORMAL), nd = krumm(x[2], x[3]), nc = r2(nd + pick([-1, 1]) * int(3, 12)), c = gr(nc, 8.1), d = gr(nd, 19);
      return T('wer', x[0] + ': Wer verkauft günstiger?', `Im Laden in der Schweiz kostet das Produkt <b>${f(c)} CHF</b>, in Deutschland <b>${f(d)} €</b>. Beide Preise sind inklusive MWST (Normalsatz). 1 € = 1 CHF.`, [num('c', 'Nettopreis Schweiz', 'CHF', nc, fNetto(c, 8.1).errs), num('d', 'Nettopreis Deutschland', '€', nd, fNetto(d, 19).errs), wahl('w', 'Wo ist der Preis ohne MWST tiefer?', ['Schweiz', 'Deutschland'], nc < nd ? 0 : 1, 'Vergleiche die beiden Nettopreise.')], 'Schweiz: ÷ 1.081. Deutschland: ÷ 1.19.', [`${f(c)} ÷ 1.081 = <b>${f(nc)} CHF</b>`, `${f(d)} ÷ 1.19 = <b>${f(nd)} €</b>`, `Tiefer ist er in <b>${nc < nd ? 'der Schweiz' : 'Deutschland'}</b>.`]);
    }],
    E: [() => {
      const med = int(0, 1), n = med ? zehner(20, 80) : krumm(60, 120), c = gr(n, med ? 2.6 : 8.1), d = gr(n, 19), q = r1((d - c) / c * 100);
      return T('prozent', med ? 'Medikament im Vergleich' : pick(NORMAL.slice(0, 1).concat(NORMAL.slice(2, 4), [NORMAL[8]]))[0] + ' im Vergleich', `Der Nettopreis ist in beiden Ländern <b>${f(n)}</b>. ${med ? 'Achtung: In Deutschland gilt für Medikamente der Normalsatz, in der Schweiz der reduzierte Satz.' : 'Es gilt der Normalsatz.'}`, [fBrutto(n, med ? 2.6 : 8.1, 'CHF', 'c', 'Bruttopreis Schweiz'), fBrutto(n, 19, '€', 'd', 'Bruttopreis Deutschland'), num('q', 'So viel teurer ist es in Deutschland (eine Dezimalstelle)', '%', q, [{ v: r1((d - c) / d * 100), m: 'Du hast durch den deutschen Preis geteilt. Bezugsgrösse ist der Schweizer Preis.' }, { v: med ? 16.4 : 10.9, m: 'Du hast die Sätze voneinander abgezogen. Vergleiche die Bruttopreise.' }], { tol: .051 })], 'Unterschied ÷ Schweizer Preis × 100.', [`Schweiz: <b>${f(c)}</b>, Deutschland: <b>${f(d)}</b>`, `(${f(d)} − ${f(c)}) ÷ ${f(c)} × 100 ≈ <b>${q.toFixed(1)} %</b>`]);
    }, () => {
      const x = pick(NORMAL), n = krumm(x[2], x[3]), d = gr(n, 19), c = gr(n, 8.1);
      return T('umrechnen', x[0] + ': gleicher Nettopreis', `In Deutschland kostet das Produkt <b>${f(d)} €</b> inklusive MWST. Der Nettopreis ist in der Schweiz gleich hoch (1 € = 1 CHF, Normalsatz).`, [fNetto(d, 19, '€'), fBrutto(n, 8.1, 'CHF', 'c', 'Bruttopreis Schweiz'), num('diff', 'Unterschied', 'CHF', r2(d - c), [e(d * .109, 'Du kannst die Sätze nicht einfach voneinander abziehen.')])], 'Zuerst zurück zum Nettopreis (÷ 1.19), dann vorwärts mit dem Schweizer Satz (× 1.081).', [`${f(d)} ÷ 1.19 = <b>${f(n)}</b>`, `${f(n)} × 1.081 = <b>${f(c)} CHF</b>`, `${f(d)} − ${f(c)} = <b>${f(r2(d - c))}</b>`]);
    }]
  };

  // --- Level 6 ---
  const ABL = ['Ausfuhrschein an der Kasse verlangen und Preis mit deutscher MWST bezahlen', 'Ware und Ausfuhrschein am Zoll zeigen und bestätigen lassen', 'Ware in der Schweiz anmelden, falls die Freigrenze überschritten ist', 'Bestätigten Ausfuhrschein beim Händler oder bei der Refund-Stelle abgeben', 'Geld zurückerhalten'];
  const ja = ['ja', 'nein'];
  const fBag = b => wahl('bag', `Ist eine Rückerstattung möglich (Grenze ${REGELN.bagatelleD} € pro Rechnung)?`, ja, b > 50 ? 0 : 1, 'Vergleiche den Rechnungsbetrag mit 50 €.');
  const fRef = (b, p = 19, id = 'ref', label = 'Rückerstattung') => fMwstRueck(b, p, '€', label, id);
  const L6 = {
    G: [() => {
      const x = pick(NORMAL), n = zehner(Math.max(50, Math.ceil(x[2] / 10) * 10), Math.min(120, Math.floor(x[3] / 10) * 10)), b = gr(n, 19);
      return T('ref', x[0] + ' aus Konstanz', `${pick(NAMEN)} wohnt in Kreuzlingen und kauft in Konstanz ${x[1]} für <b>${f(b)} €</b> (inklusive 19 % MWST). Die deutsche MWST wird zurückerstattet.`, [fNetto(b, 19, '€'), fRef(b)], 'Zurück kommt genau die MWST, die im Preis steckt: ' + tippR(19), wegRueck(b, 19, '€'), { formel: [`${f(b)} ÷ 1.19 = Nettopreis`, 'Bruttopreis − Nettopreis = Rückerstattung'] });
    }, () => {
      const n = pick([10, 20, 30, 40, 50, 60, 70, 80, 90]), b = gr(n, 19), ok = b > 50;
      return T('bag', 'Bagatellgrenze', `Eine Rechnung aus Deutschland beträgt <b>${f(b)} €</b> (inklusive 19 % MWST).`, [fBag(b), num('ref', 'Rückerstattung', '€', ok ? r2(b - n) : 0, ok ? fRef(b).errs : [e(b - n, 'So viel MWST steckt im Preis. Die Rechnung liegt aber unter 50 €.')])], 'Nur wenn die Rechnung über 50 € liegt, gibt es Geld zurück. Sonst ist die Rückerstattung 0.', ok ? [`${f(b)} € liegt über 50 €: <b>ja</b>`, `${f(b)} − ${f(n)} = <b>${f(r2(b - n))} €</b>`] : [`${f(b)} € liegt unter 50 €: <b>nein</b>`, 'Rückerstattung: <b>0.00 €</b>']);
    }, () => {
      const q = some([1, 2, 3], 2).sort(), fe = q.map(i => { const o = mix(ABL.filter((_, j) => j !== i)); return wahl('a' + i, `Was kommt direkt nach: «${ABL[i]}»?`, o, o.indexOf(ABL[i + 1]), 'Stell dir die Reise vor: Laden, deutscher Zoll, Schweizer Zoll, Rückgabe.'); });
      return T('ablauf', 'Der Ablauf der Rückerstattung', 'Bringe die Schritte in Gedanken in die richtige Reihenfolge.', fe, 'Zeichne eine Zeitleiste: Laden → Zoll Deutschland → Zoll Schweiz → Ausfuhrschein zurückgeben → Geld erhalten.', ABL.map((s, i) => `${i + 1}. ${s}`));
    }],
    M: [() => {
      const x = pick(NORMAL), p2 = int(1, 2), b = gr(p2 === 1 ? krumm(50, 124) : krumm(130, 250), 19), n = ne(b, 19), ch = Math.ceil(b * (1 + int(5, 35) / 100)), l = 150 * p2;
      return T('fall', p2 === 1 ? x[0] + ' aus Singen' : 'Kleider für zwei', p2 === 1 ? `${pick(NAMEN)} reist allein und kauft in Singen ${x[1]} für <b>${f(b)} €</b> (Normalsatz). In der Schweiz kostet das gleiche Produkt <b>${f(ch)} CHF</b>.` : `Zwei Personen kaufen zusammen Kleider für <b>${f(b)} €</b> (Normalsatz). In der Schweiz kosten sie <b>${f(ch)} CHF</b>.`,
        [fRef(b), wahl('ein', 'Ist die Schweizer Wertfreigrenze überschritten?', ja, 1, `Die Freigrenze beträgt 150 CHF pro Person, hier also ${l} CHF.`), num('eff', 'Effektiver Preis', 'CHF', n, [e(b, 'Die Rückerstattung musst du noch abziehen.')]), num('diff', 'Ersparnis gegenüber der Schweiz', 'CHF', r2(ch - n), [e(ch - b, 'Vergleiche mit dem Preis nach der Rückerstattung.')])], `Freigrenze: 150 CHF pro Person. Rückerstattung: ${f(b)} − (${f(b)} ÷ 1.19).`,
        [`${f(b)} ÷ 1.19 = ${f(n)}, Rückerstattung <b>${f(r2(b - n))} €</b>`, `Freigrenze ${l} CHF: <b>nein</b>, nicht überschritten`, `Effektiver Preis: ${f(b)} − ${f(r2(b - n))} = <b>${f(n)} CHF</b>`, `${f(ch)} − ${f(n)} = <b>${f(r2(ch - n))} CHF</b>`]);
    }],
    E: [() => {
      const x = pick(NORMAL), b1 = gr(krumm(55, 110), 19), klein = int(0, 1), b2 = klein ? gr(krumm(20, 44), 7) : gr(krumm(52, 100), 7), r = r2(b1 - ne(b1, 19)), s = klein ? 0 : r2(b2 - ne(b2, 7)), t = r2(r + s), eff = r2(b1 + b2 - t), ch = Math.ceil((b1 + b2) * (1 + int(5, 30) / 100));
      return T('zweire', 'Zwei Rechnungen', `Zwei Personen kaufen gemeinsam in zwei Geschäften in Deutschland ein. In der Schweiz würde alles zusammen <b>${f(ch)} CHF</b> kosten. Die Wertfreigrenze (300 CHF für zwei) ist nicht überschritten.`, [fRef(b1, 19, 'r1', 'Rückerstattung ' + x[0]), num('r2', 'Rückerstattung Lebensmittel', '€', s, klein ? [e(b2 - ne(b2, 7), 'Prüfe die Bagatellgrenze: Sie gilt für jede Rechnung einzeln.')] : fRef(b2, 7).errs), num('eff', 'Effektive Kosten', 'CHF', eff, [], { tol: .021 }), num('diff', 'Ersparnis', 'CHF', r2(ch - eff), [], { tol: .021 })], 'Prüfe jede Rechnung einzeln: Liegt sie über 50 €? Lebensmittel haben in Deutschland 7 % MWST.',
        [`${x[0]}: ${f(b1)} ÷ 1.19 = ${f(ne(b1, 19))}, Rückerstattung <b>${f(r)} €</b>`, klein ? `Lebensmittel: ${f(b2)} € liegt unter 50 €, Rückerstattung <b>0.00 €</b>` : `Lebensmittel: ${f(b2)} ÷ 1.07 = ${f(ne(b2, 7))}, Rückerstattung <b>${f(s)} €</b>`, `${f(r2(b1 + b2))} − ${f(t)} = <b>${f(eff)} CHF</b>`, `${f(ch)} − ${f(eff)} = <b>${f(r2(ch - eff))} CHF</b>`], { tabelle: tab(['Rechnung', 'Satz', 'Brutto (€)'], [[x[0], '19 %', f(b1)], ['Lebensmittel', '7 %', f(b2)]]) });
    }]
  };

  // --- Level 7 ---
  const fEin = (b, p, frei, id = 'ein', label = 'Schweizer Einfuhr-MWST') => num(id, label, 'CHF', b > frei ? mw(b, p) : 0, b > frei ? [e(mw(b - frei, p), 'Du hast nur den Teil über der Freigrenze besteuert. Die MWST gilt für den ganzen Betrag.'), e(b * .19, 'Für die Einfuhr in die Schweiz gilt der Schweizer Satz.'), e(mw(ne(b, 19), p), 'Wir rechnen vereinfacht mit dem bezahlten Kaufpreis inklusive deutscher MWST.'), e(0, 'Die Freigrenze ist überschritten, also fällt MWST an.')] : [e(mw(b, p), 'Die Freigrenze ist nicht überschritten. Es fällt keine Schweizer MWST an.')]);
  const L7 = {
    G: [() => {
      const k = int(1, 4), frei = 150 * k, ueber = Math.random() < .55, b = ueber ? frei + zehner(10, 150) : frei - zehner(10, 80);
      return T('frei', 'Wertfreigrenze', `<b>${k === 1 ? 'Eine Person bringt' : k + ' Personen bringen'}</b> Kleider im Wert von <b>${f(b)} CHF</b> aus Deutschland in die Schweiz (Normalsatz 8.1 %).`, [num('frei', 'Freigrenze zusammen', 'CHF', frei, [e(k === 1 ? 300 : 150, 'Die Freigrenze gilt pro Person.')]), wahl('ue', 'Ist sie überschritten?', ja, ueber ? 0 : 1, 'Vergleiche den Warenwert mit der Freigrenze.'), fEin(b, 8.1, frei)], '150 CHF pro Person. Ist die Grenze überschritten, zahlst du 8.1 % auf den ganzen Betrag, sonst 0.',
        [`${k} × 150 = <b>${f(frei)} CHF</b>`, `${f(b)} ${ueber ? '>' : '<'} ${f(frei)}: <b>${ueber ? 'ja' : 'nein'}</b>`, ueber ? `${f(b)} × 0.081 = <b>${f(mw(b, 8.1))} CHF</b>` : 'Einfuhr-MWST: <b>0.00 CHF</b>'], { formel: ['Anzahl Personen × 150 = Freigrenze', 'Überschritten: ganzer Betrag × 0.081. Sonst: 0'] });
    }],
    M: [() => {
      const x = pick(TEUER), b = gr(zehner(x[2], x[3]), 19), n = ne(b, 19), ei = mw(b, 8.1), t = r2(n + ei), ch = vergleichspreis(t);
      return T('teuer', x[0] + ' aus Deutschland', `Eine Person kauft in Deutschland ${x[1]} für <b>${f(b)} €</b> (Normalsatz). In der Schweiz kostet das gleiche Produkt <b>${f(ch)} CHF</b>.`, [fRef(b), fEin(b, 8.1, 150), num('tot', 'Gesamtkosten', 'CHF', t, [e(n, 'Die Schweizer Einfuhr-MWST fehlt noch.'), e(b + ei, 'Die Rückerstattung musst du noch abziehen.')], { tol: .021 }), guenstiger(t, ch)], 'Kaufpreis − Rückerstattung + Schweizer MWST = Gesamtkosten. Die Schweizer MWST gilt für den ganzen Kaufpreis.',
        [`${f(b)} ÷ 1.19 = ${f(n)}, Rückerstattung <b>${f(r2(b - n))} €</b>`, `${f(b)} × 0.081 = <b>${f(ei)} CHF</b> Einfuhr-MWST`, `${f(b)} − ${f(r2(b - n))} + ${f(ei)} = <b>${f(t)} CHF</b>`, `Günstiger ist es <b>${t < ch ? 'in Deutschland' : 'in der Schweiz'}</b>.`]);
    }, () => {
      const k = int(2, 4), frei = 150 * k, b = gr(zehner(150, 420), 19), n = ne(b, 19), ei = b > frei ? mw(b, 8.1) : 0, t = r2(n + ei);
      return T('gruppe', `Kleider für ${k} Personen`, `${k} Personen kaufen zusammen Kleider für <b>${f(b)} €</b> (Normalsatz).`, [num('frei', 'Freigrenze zusammen', 'CHF', frei, [e(150, 'Die Freigrenze gilt pro Person.')]), fRef(b), fEin(b, 8.1, frei), num('tot', 'Gesamtkosten', 'CHF', t, [], { tol: .021 })], 'Prüfe zuerst die gemeinsame Freigrenze. Nur wenn sie überschritten ist, kommt die Schweizer MWST dazu.',
        [`${k} × 150 = <b>${f(frei)} CHF</b>`, `${f(b)} ÷ 1.19 = ${f(n)}, Rückerstattung <b>${f(r2(b - n))} €</b>`, ei ? `${f(b)} > ${f(frei)}: ${f(b)} × 0.081 = <b>${f(ei)} CHF</b>` : `${f(b)} < ${f(frei)}: Einfuhr-MWST <b>0.00 CHF</b>`, `${f(b)} − ${f(r2(b - n))} + ${f(ei)} = <b>${f(t)} CHF</b>`]);
    }],
    E: [() => {
      const x = pick(TEUER), b = gr(krumm(x[2], x[3]), 19), g = int(3, 9), re = r2(b - ne(b, 19)), aus = r2(re - g), ei = mw(b, 8.1), fa = pick([0, 15, 20, 30]), t = r2(b - aus + ei + fa), ch = vergleichspreis(t);
      return T('gebuehr', x[0] + ' mit Gebühr', `Eine Person kauft in Deutschland ${x[1]} für <b>${f(b)} €</b> (Normalsatz). Die Refund-Firma behält <b>${f(g)} €</b> Gebühr.${fa ? ` Die Fahrt kostet <b>${f(fa)} CHF</b>.` : ''} In der Schweiz kostet das gleiche Produkt <b>${f(ch)} CHF</b>.`, [num('aus', 'Ausbezahlte Rückerstattung', '€', aus, [e(re, 'Die Gebühr musst du noch abziehen.'), e(re + g, 'Die Gebühr wird abgezogen, nicht dazugezählt.')]), fEin(b, 8.1, 150), num('tot', 'Gesamtkosten', 'CHF', t, fa ? [e(t - fa, 'Die Fahrtkosten fehlen noch.')] : [], { tol: .021 }), guenstiger(t, ch), num('diff', 'Unterschied', 'CHF', r2(Math.abs(ch - t)), [], { tol: .021 })], 'Zeichne eine Zeitleiste und notiere bei jedem Schritt, wie viel Geld fliesst: Kauf, Rückerstattung minus Gebühr, Schweizer MWST' + (fa ? ', Fahrt.' : '.'),
        [`${f(b)} ÷ 1.19 = ${f(ne(b, 19))}, MWST ${f(re)}, minus Gebühr = <b>${f(aus)} €</b>`, `${f(b)} × 0.081 = <b>${f(ei)} CHF</b>`, `${f(b)} − ${f(aus)} + ${f(ei)}${fa ? ' + ' + f(fa) : ''} = <b>${f(t)} CHF</b>`, `Günstiger <b>${t < ch ? 'in Deutschland' : 'in der Schweiz'}</b>, Unterschied <b>${f(r2(Math.abs(ch - t)))} CHF</b>`]);
    }, () => {
      const ueber = int(0, 1), l = gr(zehner(ueber ? 170 : 80, ueber ? 260 : 130), 7), k = gr(zehner(ueber ? 110 : 60, ueber ? 180 : 120), 19), w = r2(l + k), r = r2(l - ne(l, 7) + k - ne(k, 19)), el = w > 300 ? mw(l, 2.6) : 0, ek = w > 300 ? mw(k, 8.1) : 0, t = r2(w - r + el + ek);
      return T('misch', 'Lebensmittel und Kleider zu zweit', 'Zwei Personen kaufen in zwei Geschäften in Deutschland ein. Beachte die gemeinsame Freigrenze.', [num('ref', 'Rückerstattung zusammen', '€', r, [], { tol: .021 }), num('el', 'Einfuhr-MWST Lebensmittel', 'CHF', el, w > 300 ? [e(mw(l, 8.1), 'Für Lebensmittel gilt der reduzierte Satz von 2.6 %.'), e(0, 'Die Freigrenze gilt für alles zusammen und ist überschritten.')] : [e(mw(l, 2.6), 'Prüfe die Freigrenze: 2 × 150 CHF.')]), num('ek', 'Einfuhr-MWST Kleider', 'CHF', ek, w > 300 ? [e(0, 'Die Freigrenze gilt für alles zusammen und ist überschritten.')] : [e(mw(k, 8.1), 'Prüfe die Freigrenze: 2 × 150 CHF.')]), num('tot', 'Gesamtkosten', 'CHF', t, [], { tol: .031 })], 'Zähle beide Rechnungen zusammen und vergleiche mit 300 CHF. Ist die Grenze überschritten, sind beide Einkäufe steuerpflichtig: Lebensmittel 2.6 %, Kleider 8.1 %.',
        [`Rückerstattung: ${f(r2(l - ne(l, 7)))} + ${f(r2(k - ne(k, 19)))} = <b>${f(r)} €</b>`, `Warenwert ${f(w)} ${w > 300 ? '>' : '<'} 300.00`, w > 300 ? `Lebensmittel: ${f(l)} × 0.026 = <b>${f(el)}</b>. Kleider: ${f(k)} × 0.081 = <b>${f(ek)}</b>` : 'Einfuhr-MWST: beide <b>0.00 CHF</b>', `${f(w)} − ${f(r)} + ${f(r2(el + ek))} = <b>${f(t)} CHF</b>`], { tabelle: tab(['Rechnung', 'Satz', 'Brutto (€)'], [['Lebensmittel', '7 %', f(l)], ['Kleider', '19 %', f(k)]]) });
    }, () => {
      const x = pick(NORMAL), b = gr(zehner(50, 120), 19), n = ne(b, 19), ku = int(90, 98) / 100, c = r2(n * ku), ch = vergleichspreis(c);
      return T('kurs', x[0] + ' mit Wechselkurs', `In Deutschland kostet das Produkt <b>${f(b)} €</b> (Normalsatz). Der Wechselkurs beträgt <b>1 € = ${ku.toFixed(2)} CHF</b>. Die MWST wird ohne Gebühr zurückerstattet, die Freigrenze ist nicht überschritten. In der Schweiz kostet das gleiche Produkt <b>${f(ch)} CHF</b>.`, [num('n', 'Preis nach Rückerstattung', '€', n, fNetto(b, 19, '€').errs), num('c', 'Umgerechnet', 'CHF', c, [e(n / ku, 'Du hast geteilt. Von Euro in Franken: Betrag × Kurs.'), e(b * ku, 'Rechne mit dem Preis nach der Rückerstattung.')]), guenstiger(c, ch), num('diff', 'Unterschied', 'CHF', r2(Math.abs(ch - c)))], 'Zuerst die MWST herausrechnen (÷ 1.19), dann Euro × Kurs = Franken.',
        [`${f(b)} ÷ 1.19 = <b>${f(n)} €</b>`, `${f(n)} × ${ku.toFixed(2)} = <b>${f(c)} CHF</b>`, `Günstiger <b>${c < ch ? 'in Deutschland' : 'in der Schweiz'}</b>, Unterschied <b>${f(r2(Math.abs(ch - c)))} CHF</b>`]);
    }]
  };

  // --- Level 8 ---
  const fMin = b => wahl('min', 'Ist der Mindesteinkauf von 300 CHF pro Geschäft erreicht?', ja, b >= 300 ? 0 : 1, 'Vergleiche den Kaufpreis inklusive MWST mit 300 CHF.');
  const L8 = {
    G: [() => {
      const ok = Math.random() < .7, w = pick(ok ? TEUER : NORMAL), n = rund(w), b = gr(n, 8.1), m = r2(b - n);
      return T('min', w[0] + ' aus Zürich', `Eine Touristin aus Deutschland kauft in Zürich ${w[1]} für <b>${f(b)} CHF</b> (inklusive 8.1 % MWST).`, [fMin(b), num('ref', 'Rückerstattung', 'CHF', ok ? m : 0, ok ? [...fMwstRueck(b, 8.1).errs, e(b - ne(b, 19), 'Der Einkauf ist in der Schweiz. Es gilt der Schweizer Satz.')] : [e(m, 'So viel MWST steckt im Preis. Der Mindesteinkauf ist aber nicht erreicht.')])], 'Unter 300 CHF pro Geschäft gibt es nichts zurück. Sonst: Bruttopreis ÷ 1.081 = Nettopreis, dann die Differenz.',
        ok ? [`${f(b)} liegt über 300 CHF: <b>ja</b>`, `${f(b)} ÷ 1.081 = ${f(n)}`, `${f(b)} − ${f(n)} = <b>${f(m)} CHF</b>`] : [`${f(b)} liegt unter 300 CHF: <b>nein</b>`, 'Rückerstattung: <b>0.00 CHF</b>'], { formel: ['Mindesteinkauf erreicht: Bruttopreis − (Bruttopreis ÷ 1.081)', 'Mindesteinkauf nicht erreicht: 0'] });
    }],
    M: [() => {
      const x = pick(TEUER), y = pick(NORMAL), b1 = gr(krumm(x[2], x[3]), 8.1), b2 = gr(krumm(y[2], y[3]), 8.1), m = r2(b1 - ne(b1, 8.1));
      return T('zwei', 'Einkaufstag in St. Gallen', 'Ein Tourist aus Deutschland kauft in zwei verschiedenen Geschäften ein. Alle Preise sind inklusive 8.1 % MWST.', [num('r1', 'Rückerstattung ' + x[0], 'CHF', m, fMwstRueck(b1, 8.1).errs), num('r2', 'Rückerstattung ' + y[0], 'CHF', 0, [e(b2 - ne(b2, 8.1), 'Der Mindesteinkauf von 300 CHF gilt für jedes Geschäft einzeln.')]), num('eff', 'Effektive Kosten für beides', 'CHF', r2(b1 + b2 - m), [e(ne(b1, 8.1) + ne(b2, 8.1), 'Nur für einen der beiden Einkäufe gibt es Geld zurück.')], { tol: .021 })], 'Der Mindesteinkauf beträgt 300 CHF pro Geschäft. Prüfe beide Einkäufe einzeln.',
        [`${x[0]}: ${f(b1)} ÷ 1.081 = ${f(ne(b1, 8.1))}, Rückerstattung <b>${f(m)} CHF</b>`, `${y[0]}: unter 300 CHF, Rückerstattung <b>0.00 CHF</b>`, `${f(r2(b1 + b2))} − ${f(m)} = <b>${f(r2(b1 + b2 - m))} CHF</b>`], { tabelle: tab(['Geschäft', 'Einkauf', 'Brutto (CHF)'], [['1', x[0], f(b1)], ['2', y[0], f(b2)]]) });
    }, () => {
      const x = pick(TEUER), b = gr(krumm(x[2], x[3]), 8.1), n = ne(b, 8.1), g = int(4, 12), aus = r2(b - n - g);
      return T('gebuehr', x[0] + ' mit Gebühr', `Eine Touristin aus Deutschland kauft in Luzern ${x[1]} für <b>${f(b)} CHF</b> (inklusive 8.1 % MWST). Die Refund-Firma behält <b>${f(g)} CHF</b> Gebühr.`, [fMwstRueck(b, 8.1), num('aus', 'Ausbezahlter Betrag', 'CHF', aus, [e(b - n, 'Die Gebühr musst du noch abziehen.')]), num('eff', 'Effektiver Preis', 'CHF', r2(b - aus), [e(n, 'Die Gebühr macht den Einkauf etwas teurer als den Nettopreis.')], { tol: .021 })], 'MWST herausrechnen (÷ 1.081), Gebühr abziehen, dann vom Kaufpreis abziehen.', [...wegRueck(b, 8.1, 'CHF'), `${f(r2(b - n))} − ${f(g)} = <b>${f(aus)} CHF</b> ausbezahlt`, `${f(b)} − ${f(aus)} = <b>${f(r2(b - aus))} CHF</b>`]);
    }],
    E: [() => {
      const ueber = Math.random() < .75, x = ueber ? pick(TEUER) : pick(NORMAL), b = gr(krumm(x[2], x[3]), 8.1), m = ueber ? r2(b - ne(b, 8.1)) : 0, ei = ueber ? mw(b, 19) : 0, t = r2(b - m + ei), d = vergleichspreis(t);
      return T('einfuhr', x[0] + ': zurück nach Deutschland', `Eine erwachsene Person aus Deutschland kauft in Basel ${x[1]} für <b>${f(b)} CHF</b> (inklusive 8.1 % MWST) und fährt allein mit dem Auto nach Hause. In Deutschland kostet das gleiche Produkt <b>${f(d)} €</b>. 1 € = 1 CHF.`,
        [num('ref', 'Schweizer Rückerstattung', 'CHF', m, ueber ? fMwstRueck(b, 8.1).errs : [e(b - ne(b, 8.1), 'Der Mindesteinkauf von 300 CHF ist nicht erreicht.')]), num('ein', 'Deutsche Einfuhr-MWST', '€', ei, ueber ? [e(mw(b, 8.1), 'Für die Einfuhr nach Deutschland gilt der deutsche Satz von 19 %.'), e((b - 300) * .19, 'Du hast nur den Teil über 300 € besteuert. Die MWST gilt für den ganzen Betrag.'), e(0, 'Die deutsche Freigrenze von 300 € ist überschritten.'), e(ne(b, 8.1) * .19, 'Wir rechnen vereinfacht mit dem bezahlten Kaufpreis inklusive Schweizer MWST.')] : [e(mw(b, 19), 'Die Freigrenze von 300 € ist nicht überschritten.')]), num('tot', 'Gesamtkosten', '€', t, ueber ? [e(b - m, 'Die deutsche Einfuhr-MWST fehlt noch.')] : [], { tol: .021 }), wahl('wo', 'Wo ist der Einkauf günstiger?', ['in der Schweiz', 'in Deutschland'], t < d ? 0 : 1, `Vergleiche ${f(t)} mit ${f(d)}.`), num('diff', 'Unterschied', '€', r2(Math.abs(d - t)), [], { tol: .021 })],
        'Zwei Grenzen prüfen: Rückerstattung ab 300 CHF pro Geschäft. Einfuhr nach Deutschland frei bis 300 € pro Person, darüber 19 % auf den ganzen Kaufpreis.',
        [ueber ? `${f(b)} ÷ 1.081 = ${f(ne(b, 8.1))}, Rückerstattung <b>${f(m)} CHF</b>` : 'Unter 300 CHF: Rückerstattung <b>0.00 CHF</b>', ueber ? `${f(b)} × 0.19 = <b>${f(ei)} €</b> Einfuhr-MWST` : 'Unter 300 €: Einfuhr-MWST <b>0.00 €</b>', `${f(b)} − ${f(m)} + ${f(ei)} = <b>${f(t)} €</b>`, `Günstiger <b>${t < d ? 'in der Schweiz' : 'in Deutschland'}</b>, Unterschied <b>${f(r2(Math.abs(d - t)))} €</b>`]);
    }]
  };

  const alle = [L1, L2, L3, L4, L5, L6, L7, L8];
  // Neue Aufgabe; dieselbe Aufgabenart kommt nicht zweimal hintereinander, wenn es andere gibt.
  function neu(level, niveau, letzte) {
    const g = alle[level - 1][niveau]; let t, i = 0;
    do t = pick(g)(); while (g.length > 1 && t.kind === letzte && ++i < 30);
    return t;
  }

  function zahl(s) {
    s = String(s).replace(/CHF|Fr\.?|€|EUR|%|\s|['’`]/gi, '').replace(/[.,][-–—]+$/, '').replace(/[−–]/g, '-');
    if (s.includes(',') && s.includes('.')) s = s.replace(/,/g, '');
    s = s.replace(',', '.');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  }

  // Prüft ein Feld: { ok, m }
  function pruefe(feld, wert) {
    if (feld.type === 'wahl') {
      if (wert === '' || wert == null) return { ok: false, leer: true, m: 'Wähle eine Antwort.' };
      return +wert === feld.ans ? { ok: true } : { ok: false, m: feld.warum };
    }
    if (String(wert).trim() === '') return { ok: false, leer: true, m: 'Hier fehlt noch eine Zahl.' };
    const v = zahl(wert), tol = (feld.tol || .011) + 1e-6;
    if (isNaN(v)) return { ok: false, leer: true, m: 'Schreibe nur eine Zahl, zum Beispiel 16.20.' };
    if (Math.abs(v - feld.ans) <= tol) return { ok: true };
    const t = feld.errs.find(x => Math.abs(x.v - feld.ans) > tol && Math.abs(x.v - v) <= .011);
    if (t) return { ok: false, m: t.m };
    if (Math.abs(Math.abs(v) - feld.ans) <= tol) return { ok: false, m: 'Schreibe den Betrag ohne Minuszeichen.' };
    if (feld.unit !== '%' && Math.abs(v - feld.ans) <= .06) return { ok: false, m: 'Fast! Runde genau auf den Rappen oder Cent und runde erst am Schluss.' };
    if (feld.ans && [10, 100, .1, .01].some(k => Math.abs(v - feld.ans * k) <= .011 * Math.max(1, k))) return { ok: false, m: 'Die Ziffern stimmen, aber das Komma ist verrutscht.' };
    return { ok: false, m: 'Das stimmt noch nicht.' };
  }
  return { neu, pruefe, zahl, f, alle };
})();
if (typeof module !== 'undefined') module.exports = { Aufgaben, LEVELS, REGELN };
