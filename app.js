// Oberfläche von «MWST Berechnungen». Kein Netzwerkzugriff; der Stand bleibt nur in diesem Browser.
{
  const $ = s => document.querySelector(s), seite = $('#seite');
  const NIV = { G: ['Grundniveau', 2, 'mit Formel als Hilfe'], M: ['Mittleres Niveau', 3, 'ohne Formel, mehr Schritte'], E: ['Erweitertes Niveau', 4, 'mehrere Schritte kombiniert'] };
  const ZIEL = 5, KEY = 'mwst-berechnungen-v1';
  const st = { niv: 'G', geloest: {} };
  let level = 0, a = null, nr = 0, fehler = 0, gezeigt = false, fertig = false, geprueft = false, hinweisAn = false;

  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && NIV[s.niv]) { st.niv = s.niv; for (const k in s.geloest) if (/^[1-8][GME]$/.test(k)) st.geloest[k] = Math.max(0, s.geloest[k] | 0); } } catch { }
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } };

  const zahlGeloest = (l, n = st.niv) => st.geloest[l + n] || 0;
  const quad = n => `<span class="quad" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="an"' : ''}></i>`).join('')}</span>`;
  const punkte = l => { const z = Math.min(ZIEL, zahlGeloest(l)); return `<span class="punkte" role="img" aria-label="${z} von ${ZIEL} Aufgaben gelöst">${[1, 2, 3, 4, 5].map(i => `<i${i <= z ? ' class="an"' : ''}></i>`).join('')}</span>`; };
  const nivWahl = eng => `<div class="niv${eng ? ' eng' : ''}" role="group" aria-label="Niveau wählen">${Object.entries(NIV).map(([k, v]) => `<button type="button" data-niv="${k}" aria-pressed="${k === st.niv}">${eng ? `<b>${k}</b>${quad(v[1])}` : `<b>${k} · ${v[0]}</b>${quad(v[1])}<br><span class="klein">${v[2]}</span>`}</button>`).join('')}</div>`;

  function start() {
    document.title = 'MWST Berechnungen';
    seite.innerHTML = `
      <div class="titel"><span class="raute gross" aria-hidden="true">%</span><small>Lernapp zum Dossier Mehrwertsteuer</small><h1>MWST Berechnungen</h1><p>Vom Kassenzettel bis zur Rückerstattung</p></div>
      <div class="zeile"><span></span><span><b>Schritt 1</b>&ensp;Niveau wählen</span></div>
      <div class="block"><b aria-hidden="true">A</b><div><h2>Auf welchem Niveau übst du?</h2>${nivWahl()}<p class="klein">Du kannst das Niveau jederzeit wechseln.</p></div></div>
      <div class="zeile stark"><span></span><span><b>Schritt 2</b>&ensp;Level wählen</span></div>
      <div class="block"><b aria-hidden="true">B</b><div><h2>Womit möchtest du beginnen?</h2><p>Die Levels bauen aufeinander auf. Alle sind offen, du darfst Levels überspringen. Für jede selbst gelöste Aufgabe gibt es eine gelbe Raute.</p>
      <ol class="levels">${LEVELS.map((l, i) => `<li><a href="#level-${i + 1}"><span class="raute" aria-hidden="true">${i + 1}</span><span><strong>${l.t}</strong><span>${l.d}</span></span>${punkte(i + 1)}</a></li>`).join('')}</ol>
      <div class="knoepfe" id="reset">${resetKnopf}</div>
      <p class="klein">Dein Stand bleibt nur in diesem Browser gespeichert, ohne Namen.</p></div></div>`;
  }
  const resetKnopf = '<button type="button" class="link" data-tu="reset" style="padding-left:0">Meinen Stand zurücksetzen</button>';

  function neueAufgabe() {
    a = Aufgaben.neu(level, st.niv, a && a.kind); nr++; fehler = 0; gezeigt = fertig = geprueft = hinweisAn = false;
  }

  const tabelle = t => `<table><thead><tr>${t.kopf.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${t.zeilen.map(z => `<tr>${z.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody>${t.fuss ? `<tfoot><tr>${t.fuss.map(x => `<td>${x}</td>`).join('')}</tr></tfoot>` : ''}</table>`;
  const feld = x => x.type === 'num'
    ? `<div class="feld" data-f="${x.id}"><label for="f-${x.id}">${x.label}</label><span class="ein"><input id="f-${x.id}" type="text" inputmode="decimal" autocomplete="off" aria-describedby="r-${x.id}"><span>${x.unit}</span></span><div class="rueck" id="r-${x.id}"></div></div>`
    : `<fieldset data-f="${x.id}" aria-describedby="r-${x.id}"><legend>${x.label}</legend><div class="opt">${x.opts.map((o, i) => `<label><input type="radio" name="f-${x.id}" value="${i}">${o}</label>`).join('')}</div><div class="rueck" id="r-${x.id}"></div></fieldset>`;

  function levelSeite() {
    const l = LEVELS[level - 1], n = NIV[st.niv];
    document.title = `Level ${level} – MWST Berechnungen`;
    seite.innerHTML = `
      <div class="lkopf"><span class="raute" aria-hidden="true">${level}</span><h1>${l.t}</h1></div>
      <p>${l.d}</p>${nivWahl(true)}
      <div class="zeile stark">${quad(n[1])}<span><b>Level ${level}</b>&ensp;${n[0]}</span><span id="stand">${punkte(level)}</span></div>
      <form class="block" id="form" novalidate><b aria-hidden="true">${String.fromCharCode(65 + (nr - 1) % 26)}</b><div>
        <h2>${a.titel}</h2><p>${a.text}</p>
        ${a.tabelle ? tabelle(a.tabelle) : ''}${a.formel ? `<div class="formel">${a.formel.join('<br>')}</div>` : ''}
        ${a.felder.map(feld).join('')}
        <p class="meldung" id="meldung" role="status"></p>
        <div class="knoepfe" id="knoepfe"></div>
        <div id="hilfe"></div>
      </div></form>
      <div class="wechsel">${level > 1 ? `<button type="button" data-geh="level-${level - 1}">Zurück zu Level ${level - 1}</button>` : '<span></span>'}<button type="button" data-geh="start">Alle Levels</button>${level < 8 ? `<button type="button" data-geh="level-${level + 1}">Weiter zu Level ${level + 1}</button>` : '<span></span>'}</div>`;
    knoepfe();
  }

  function knoepfe() {
    $('#knoepfe').innerHTML = fertig || gezeigt
      ? `<button type="button" class="haupt" data-tu="neu">Nächste Aufgabe</button>${fertig && !gezeigt ? '<button type="button" data-tu="weg">Rechenweg ansehen</button>' : ''}`
      : `<button type="submit" class="haupt">Prüfen</button>${hinweisAn ? '' : '<button type="button" data-tu="tipp">Tipp</button>'}${fehler >= 2 ? '<button type="button" data-tu="weg">Rechenweg anzeigen</button>' : ''}<button type="button" class="link" data-tu="neu">Andere Aufgabe</button>`;
  }
  function hilfe() {
    $('#hilfe').innerHTML = (hinweisAn ? `<div class="karte"><h3>Tipp</h3><p>${a.tipp}</p></div>` : '') + (gezeigt ? `<div class="karte"><h3>Rechenweg</h3><ol>${a.weg.map(x => `<li>${x}</li>`).join('')}</ol></div>` : '');
  }

  const wert = x => x.type === 'num' ? $('#f-' + x.id).value : (document.querySelector(`input[name="f-${x.id}"]:checked`) || { value: '' }).value;
  const markiere = (x, k, text) => { const el = $(`[data-f="${x.id}"]`); el.classList.remove('gut', 'falsch'); if (k) el.classList.add(k); $('#r-' + x.id).textContent = text; if (x.type === 'num') $('#f-' + x.id).setAttribute('aria-invalid', k === 'falsch'); };

  function pruefen() {
    if (fertig || gezeigt) return;
    const erg = a.felder.map(x => ({ x, ...Aufgaben.pruefe(x, wert(x)) }));
    erg.forEach(r => markiere(r.x, r.ok ? 'gut' : 'falsch', r.ok ? 'Richtig' : r.m));
    geprueft = true;
    const falsch = erg.filter(r => !r.ok && !r.leer).length, leer = erg.filter(r => r.leer).length;
    if (!falsch && !leer) {
      fertig = true;
      st.geloest[level + st.niv] = zahlGeloest(level) + 1; sichern();
      $('#stand').innerHTML = punkte(level);
      const z = zahlGeloest(level), naechstes = { G: 'M', M: 'E' }[st.niv];
      $('#meldung').textContent = z === ZIEL ? `Fünf Aufgaben gelöst! ${level < 8 ? `Du kannst zu Level ${level + 1} weitergehen` : 'Du bist beim letzten Level angekommen'}${naechstes ? ` oder Niveau ${naechstes} ausprobieren.` : ' oder weiterüben.'}` : 'Alles richtig gelöst.';
      sperren(); knoepfe(); $('[data-tu=neu]').focus();
      return;
    }
    if (falsch) { fehler++; hinweisAn = true; }
    $('#meldung').textContent = leer === erg.length ? 'Fülle zuerst die Felder aus.' : !falsch ? 'Was du ausgefüllt hast, stimmt. Ergänze noch den Rest.' : fehler >= 2 ? 'Schau dir die roten Hinweise an. Du kannst jetzt auch den Rechenweg anzeigen.' : 'Noch nicht ganz. Lies die Hinweise und versuche es nochmals.';
    knoepfe(); hilfe();
    const el = $(`[data-f="${erg.find(r => !r.ok).x.id}"] input`); el.focus({ preventScroll: true });
  }
  const sperren = () => seite.querySelectorAll('#form input').forEach(i => i.type === 'radio' ? i.disabled = true : i.readOnly = true);

  function zeigeWeg() {
    gezeigt = true;
    if (!fertig) { $('#meldung').textContent = 'Vergleiche den Rechenweg mit deinem. Löse danach eine ähnliche Aufgabe.'; sperren(); }
    knoepfe(); hilfe(); $('[data-tu=neu]').focus({ preventScroll: true });
  }

  function route(erstes) {
    const m = /^#level-([1-8])$/.exec(location.hash), l = m ? +m[1] : 0;
    if (l && l === level && a && !erstes) return;
    level = l;
    if (l) { a = null; nr = 0; neueAufgabe(); levelSeite(); } else start();
    if (!erstes) { scrollTo(0, 0); seite.focus({ preventScroll: true }); }
  }

  seite.addEventListener('submit', e => { e.preventDefault(); pruefen(); });
  seite.addEventListener('input', e => {
    const h = e.target.closest('[data-f]'); if (!h || !geprueft) return;
    markiere(a.felder.find(x => x.id === h.dataset.f), '', '');
  });
  seite.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.geh) location.hash = d.geh;
    else if (d.niv) {
      if (d.niv === st.niv) return;
      st.niv = d.niv; sichern();
      if (level) { a = null; nr = 0; neueAufgabe(); levelSeite(); } else start();
      $(`[data-niv=${st.niv}]`).focus({ preventScroll: true });
    }
    else if (d.tu === 'neu') { neueAufgabe(); levelSeite(); const i = $('#form input'); i.focus({ preventScroll: true }); $('.zeile').scrollIntoView({ block: 'nearest' }); }
    else if (d.tu === 'tipp') { hinweisAn = true; knoepfe(); hilfe(); }
    else if (d.tu === 'weg') zeigeWeg();
    else if (d.tu === 'reset') { $('#reset').innerHTML = '<span style="align-self:center">Alle gelben Rauten löschen?</span><button type="button" data-tu="resetja">Ja, löschen</button><button type="button" data-tu="resetnein">Abbrechen</button>'; $('[data-tu=resetnein]').focus(); }
    else if (d.tu === 'resetnein') { $('#reset').innerHTML = resetKnopf; $('[data-tu=reset]').focus(); }
    else if (d.tu === 'resetja') { st.geloest = {}; st.niv = 'G'; try { localStorage.removeItem(KEY); } catch { } start(); scrollTo(0, 0); }
  });
  addEventListener('hashchange', () => route(false));

  // Regeln
  const dlg = $('#regeln');
  $('#btn-regeln').addEventListener('click', () => { dlg.showModal(); dlg.scrollTop = 0; });
  $('#regeln-zu').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // Taschenrechner mit Punkt vor Strich und Klammern
  function rechne(s) {
    s = s.replace(/[\s'’]/g, '').replace(/,/g, '.').replace(/[×x]/gi, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-');
    let i = 0;
    const atom = () => {
      if (s[i] === '-') { i++; return -atom(); }
      let v;
      if (s[i] === '(') { i++; v = summe(); if (s[i] === ')') i++; else if (i < s.length) throw 0; }
      else { const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; v = +m[0]; }
      while (s[i] === '%') { i++; v /= 100; }
      return v;
    };
    const punkt = () => { let v = atom(); while (s[i] === '*' || s[i] === '/') { const o = s[i++], w = atom(); v = o === '*' ? v * w : v / w; } return v; };
    const summe = () => { let v = punkt(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], w = punkt(); v = o === '+' ? v + w : v - w; } return v; };
    const v = summe(); if (i < s.length || !isFinite(v)) throw 0; return +v.toFixed(6);
  }
  const anz = $('#anzeige'), erg = $('#ergebnis'), box = $('#rechner'); let neuBeginn = false;
  const TASTEN = ['C', '(', ')', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
  $('#tasten').innerHTML = TASTEN.map(t => `<button type="button" class="${t === '=' ? 'gl' : /[\d.]/.test(t) ? '' : 'op'}" aria-label="${({ C: 'Alles löschen', '⌫': 'Letztes Zeichen löschen', '÷': 'geteilt durch', '×': 'mal', '−': 'minus', '+': 'plus', '=': 'gleich' })[t] || t}">${t}</button>`).join('');
  const gleich = () => { if (!anz.value.trim()) return; try { erg.textContent = '= ' + rechne(anz.value); neuBeginn = true; } catch { erg.textContent = 'Eingabe prüfen'; } };
  const vorEingabe = t => { if (!neuBeginn) return; neuBeginn = false; anz.value = /^[+−\-×*÷/]$/.test(t) ? erg.textContent.slice(2) : ''; erg.textContent = ''; };
  $('#tasten').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const t = b.textContent;
    if (t === '=') return gleich();
    if (t === 'C') { anz.value = erg.textContent = ''; neuBeginn = false; return; }
    if (t === '⌫') { neuBeginn = false; erg.textContent = ''; anz.value = anz.value.slice(0, -1); return; }
    vorEingabe(t); anz.value += t; anz.scrollLeft = 9999;
  });
  anz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); gleich(); } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) vorEingabe(e.key); });
  const rechner = an => { box.hidden = !an; document.body.classList.toggle('mitrechner', an); $('#btn-rechner').setAttribute('aria-expanded', an); };
  $('#btn-rechner').addEventListener('click', () => { rechner(box.hidden); if (!box.hidden) anz.focus({ preventScroll: true }); });
  const zu = () => { rechner(false); $('#btn-rechner').focus(); };
  $('#rechner-zu').addEventListener('click', zu);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') zu(); });

  // Nur für die Vorschau als Artefakt: laufende Aufgabe über ein Update hinweg behalten.
  const hot = window.claude && window.claude.hot;
  const boot = d => {
    route(true);
    if (d && d.a && d.level === level) {
      ({ a, nr, fehler, gezeigt, fertig, hinweisAn } = d); levelSeite();
      a.felder.forEach((x, i) => { if (x.type === 'num') $('#f-' + x.id).value = d.w[i]; else { const r = document.querySelector(`input[name="f-${x.id}"][value="${+d.w[i]}"]`); if (r && d.w[i] !== '') r.checked = true; } });
      hilfe(); if (fertig || gezeigt) sperren();
    }
  };
  if (hot && hot.snapshot) hot.snapshot(() => level ? { level, a, nr, fehler, gezeigt, fertig, hinweisAn, w: a.felder.map(wert) } : {});
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
