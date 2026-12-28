/* Fechas del mes con criterio (28/12/2026). Lo usa la app (index.html) y también se puede correr con node.
   Reglas, en este orden:
   1. Lo que tiene fecha fija, ya está programado o ya salió no se toca.
   2. Alternar SIEMPRE: nunca dos seguidas de la misma persona o formato (Martina, familia, carrusel…).
   3. Cada pieza sale el día de su historia (la historia del mismo tema), o lo más cerca posible.
   4. Si habla de una fecha importante, sale ese día o los días anteriores.
   5. Lo que todavía no se grabó o no se diseñó no sale en los primeros días.
   6. Repartidas en todo el mes, sin huecos largos y sin dos del mismo producto pegadas.
   El número de la pieza (el orden en que se cargó) no cuenta para nada. */
(function (raiz) {
  const VACIAS = new Set('para por con sin que los las una uno unos unas del desde hasta entre sobre este esta esto ese esa eso como cuando donde porque pero mas muy hoy tus sus mis nos les tenes tiene tienen hace hacer hacen video reel historia historias martina familia pareja mama papa seklou tecnotips casa enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre parte todo todos toda todas cada algo nada solo queres quiere dia dias mes semana cual quien quienes cuanto cuanta mira parada escena texto pantalla placa'.split(' '));
  const norma = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const raices = t => [...new Set((norma(t).match(/[a-z0-9]{3,}/g) || []).filter(w => !VACIAS.has(w)).map(w => w.slice(0, 5)))];
  const titulo = t => String(t || '').replace(/^\s*(?:C?\d{1,2})\s*[·.\-:]\s*/, '');
  const sinQuien = t => String(t || '').replace(/^\s*[^:·]{2,24}[:·]\s*/, '');
  const dNum = f => Number(String(f).slice(8, 10));
  const semana = f => { const d = new Date(f + 'T12:00:00Z').getUTCDay(); return d === 0 ? 7 : d; }; // 1 = lunes … 7 = domingo
  const diaDe = (mes, n) => mes + '-' + String(n).padStart(2, '0');
  const diasMes = mes => new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5, 7), 0)).getUTCDate();
  // Palabras de cada fecha importante, además de su propio nombre
  const PISTAS = [[/san valent/, /san valentin|enamorad|14 de febrero|pareja perfecta|dia del amor/], [/reyes/, /\breyes\b/], [/carnaval/, /carnaval/], [/mujer/, /dia de la mujer|8 ?m\b/], [/ano nuevo|propositos/, /ano nuevo|feliz 20\d\d|proposito/], [/navidad|nochebuena/, /navidad|nochebuena|papa noel/], [/madre/, /dia de la madre|para mama/], [/padre/, /dia del padre|para papa/], [/nino/, /dia del nino/], [/hot sale/, /hot sale/], [/cyber/, /cyber/], [/black friday/, /black friday/], [/otono/, /otono/], [/invierno/, /invierno/], [/primavera/, /primavera/], [/pascua|santo/, /pascua/], [/rutina/, /vuelta a la rutina|vuelta al cole|volver a entrenar/], [/pan de jamon/, /pan de jamon/], [/panadero/, /panadero/], [/agua/, /dia mundial del agua/], [/yoga/, /dia (?:internacional )?del yoga/]];
  // Momentos del mes que se leen en el título
  function momento(t, mes, D) {
    const n = norma(t); const out = [];
    if (/vol(?:ver|viste|ves|vimos) de (?:las )?vacaciones|cierre de|ultimo dia|fin de mes/.test(n)) out.push([D - 2, 3]);
    if (/arranco el lunes|arranca el lunes|los lunes|es lunes/.test(n)) for (let i = 1; i <= D; i++) if (semana(diaDe(mes, i)) === 1) out.push([i, 40]);
    if (/fin de semana|sabado|domingo/.test(n)) for (let i = 1; i <= D; i++) if (semana(diaDe(mes, i)) >= 6) out.push([i, 1.5]);
    if (/para empezar|arrancar|por que empezar|proposito/.test(n)) out.push([5, .6]);
    return out;
  }
  function azar(sem) { let s = 0; for (const c of String(sem)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // Lo que cuenta la historia, sin el formato ni las indicaciones: su línea IDEA o el principio del texto
  function ideaHist(x) { const c = String(x.copy || ''); const m = c.match(/IDEA:\s*([^\n]{4,})/); return m ? m[1] : c.replace(/^(?:HISTORIA|FORMATO|TXT|\d+(?:ra|da|ta)? historia)[^\n]*$/gim, '').slice(0, 260); }
  // Las palabras que se repiten en todo el mes (humedad, entrenar) pesan poco; las propias de un tema, mucho
  function pesos(ps, hs) { const df = {}, T = ps.length + hs.length; ps.forEach(p => new Set([...raices(titulo(p.titulo)), ...raices(p.idea)]).forEach(w => df[w] = (df[w] || 0) + 1)); hs.forEach(x => new Set([...raices(sinQuien(x.titulo)), ...raices(ideaHist(x))]).forEach(w => df[w] = (df[w] || 0) + 1)); return w => Math.max(.15, Math.log((T + 1) / (df[w] || 1)) / Math.log(T + 1)); }
  function historiaDe(p, hs, pw) {
    pw = pw || (() => .7); const a = raices(titulo(p.titulo)), b = raices(p.idea || '').filter(w => !a.includes(w)); if (!a.length) return null; let mejor = null; const su = (xs, ys) => xs.reduce((q, w) => q + (ys.includes(w) ? pw(w) : 0), 0);
    hs.forEach(x => {
      const ht = raices(sinQuien(x.titulo)), hc = raices(ideaHist(x)).filter(w => !ht.includes(w)); if (!ht.length) return;
      let v = su(a, ht) * 2.2 + su(a, hc) * 1.1 + su(b, ht) * 1 + Math.min(1.2, su(b, hc) * .4);
      const suya = p.grupo && norma(x.titulo).startsWith(norma(p.grupo).slice(0, 5)); if (x.tipo === 'grabada') v += suya ? .5 : /^\s*[^:·]{2,24}:/.test(x.titulo) ? -1.4 : 0;
      if (v >= 1.35 && (!mejor || v > mejor.v)) mejor = { v, d: dNum(x.fecha), t: x.titulo };
    });
    return mejor;
  }

  /* piezas: [{id, titulo, idea, grupo, tipo, estado, fecha, hora, fija, cliente (true si la manda el cliente)}]
     historias: [{fecha, titulo, tipo, copy, notas}] · fechas: [{f, n, nota}] · horas: {"1":[21,20],…,"7":[…]} · hoy: AAAA-MM-DD
     mover: true reordena todo el mes; false solo ubica lo que no tiene fecha */
  function planear(o) {
    const mes = o.mes, D = diasMes(mes), hoy = o.hoy || '0000-00-00'; const desde = hoy.slice(0, 7) === mes ? dNum(hoy) + 1 : hoy.slice(0, 7) > mes ? D + 1 : 1;
    if (desde > D) return { cambios: [], orden: [], cliente: [], repetidas: 0, tarde: true };
    const quieta = p => p.fija || (p.fecha && !o.mover);
    const propias = o.piezas.filter(p => !p.cliente), suyas = o.piezas.filter(p => p.cliente);
    const fij = propias.filter(p => quieta(p) && p.fecha && p.fecha.slice(0, 7) === mes).map(p => ({ p, d: dNum(p.fecha), g: p.grupo, q: 1 }));
    const lib = propias.filter(p => !quieta(p)); const hs = (o.historias || []).filter(x => String(x.fecha || '').startsWith(mes));
    const usada = new Set(); // dos piezas no se quedan con la misma historia: gana la que más se parece
    const pw = pesos(propias, hs); const cand = lib.map(p => ({ p, h: historiaDe(p, hs, pw) })).sort((a, b) => (b.h ? b.h.v : 0) - (a.h ? a.h.v : 0)); const deH = {};
    cand.forEach(({ p }) => { const h = historiaDe(p, hs.filter(x => !usada.has(x.fecha + x.titulo)), pw); if (h) { deH[p.id] = h; const x = hs.find(y => dNum(y.fecha) === h.d && y.titulo === h.t); usada.add(x.fecha + x.titulo); } });
    const N = [], dias = []; for (let d = desde; d <= D; d++) if (!fij.some(x => x.d === d) && !(o.sinDias || []).includes(semana(diaDe(mes, d)))) dias.push(d);
    lib.forEach(p => {
      const metas = [], n = norma(titulo(p.titulo) + ' ' + (p.idea || '')); const h = deH[p.id];
      if (h) metas.push([h.d, 3, 'acompaña la historia «' + h.t + '»']);
      (o.fechas || []).forEach(x => { if (!String(x.f || '').startsWith(mes)) return; const pi = PISTAS.find(z => z[0].test(norma(x.n))); if (pi && pi[1].test(n)) metas.push([Math.max(1, dNum(x.f) - 1), 9, 'por ' + x.n]); });
      if (o.mover && p.fecha && p.fecha.slice(0, 7) === mes) metas.push([dNum(p.fecha), 3, '']); // si ya tenía un día elegido, se mueve lo menos posible
      momento(titulo(p.titulo), mes, D).forEach(([d, w]) => metas.push([d, w, '']));
      const e = p.estado; const min = /^(crear|idea|)$/.test(e || '') ? 0 : e === 'produccion' ? (p.grupo === 'Carrusel' ? 6 : 14) : e === 'edicion' ? 4 : 0;
      N.push({ p, g: p.grupo, metas, h, tk: raices(titulo(p.titulo)), min: hoy.slice(0, 7) >= mes || (new Date(mes + '-01') - new Date(hoy)) / 864e5 < 12 ? sumaD(hoy, min) : '' });
    });
    function sumaD(f, k) { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); }
    if (!N.length && !suyas.some(p => !quieta(p))) return { cambios: [], orden: ver([...fij]), repetidas: 0 };
    const unGrupo = new Set([...fij.map(x => x.g), ...N.map(x => x.g)]).size < 2; // con una sola persona (Donna) no hay qué alternar
    const sobra = Math.max(0, N.length - dias.length); const n = N.length;
    // costo de una pieza en un día
    const cPieza = (x, d) => { let c = (o.prefiere || []).length && !o.prefiere.includes(semana(diaDe(mes, d))) ? 6 : 0; if (x.metas.length) { const imp = x.metas.filter(m => m[1] >= 9), fuerte = x.metas.filter(m => m[1] === 3), mn = ms => Math.min(...ms.map(([m, w]) => w * Math.pow(Math.abs(d - m), 1.25))); c += imp.length ? mn(imp) + (fuerte.length ? mn(fuerte) * .4 : 0) : mn(fuerte.length ? fuerte : x.metas); } if (x.min && diaDe(mes, d) < x.min) c += 60 + 10 * (dNum(x.min) - d > 0 && x.min.slice(0, 7) === mes ? dNum(x.min) - d : 5); return c; };
    const costo = asig => { // asig[i] = día de la pieza i
      let c = 0; const xs = fij.map(x => ({ d: x.d, g: x.g, tk: raices(titulo(x.p.titulo)), q: 1 })); asig.forEach((d, i) => { c += cPieza(N[i], d); xs.push({ d, g: N[i].g, tk: N[i].tk }); });
      xs.sort((a, b) => a.d - b.d); const T = xs.length; const paso = (D - desde + 1) / Math.max(1, T);
      for (let i = 1; i < T; i++) { const a = xs[i - 1], b = xs[i], g = b.d - a.d; if (a.g === b.g && !unGrupo && !(a.q && b.q)) c += 400; if (g === 0) c += 60; if (g > Math.max(2, Math.ceil(paso) + 1)) c += 7 * (g - Math.max(2, Math.ceil(paso) + 1)); if (g <= 2 && a.tk.some(w => b.tk.includes(w))) c += 2.5; if (i > 1 && xs[i - 2].g === b.g && a.g !== b.g && T > 6) c += .25; }
      if (T && xs[0].d - desde > 3) c += 6 * (xs[0].d - desde - 3); if (T && D - xs[T - 1].d > 3) c += 6 * (D - xs[T - 1].d - 3); return c;
    };
    let mejor = null, mejorC = Infinity;
    if (n) for (let r = 0; r < 4; r++) {
      const rnd = azar(mes + '|' + (o.cuenta || '') + '|' + r); const pool = sobra ? dias.concat(dias.slice(-sobra)) : dias.slice();
      // arranque: por el día que le toca a cada una, no por número
      const ord = N.map((x, i) => [i, x.metas.length ? x.metas.slice().sort((a, b) => b[1] - a[1])[0][0] : desde + rnd() * (D - desde)]).sort((a, b) => a[1] - b[1]); const asig = Array(n);
      ord.forEach(([i], k) => { asig[i] = pool[Math.min(pool.length - 1, Math.floor(k * pool.length / n))]; });
      let c = costo(asig), T0 = 30; const VU = 6000 + n * 400;
      for (let k = 0; k < VU; k++) {
        const t = T0 * Math.pow(.02 / T0, k / VU), i = Math.floor(rnd() * n); const ant = asig.slice();
        if (rnd() < .5 && n > 1) { let j = Math.floor(rnd() * n); if (j === i) j = (j + 1) % n; [asig[i], asig[j]] = [asig[j], asig[i]]; } else { const libres = pool.filter(d => !asig.includes(d)); if (!libres.length) continue; asig[i] = libres[Math.floor(rnd() * libres.length)]; }
        const c2 = costo(asig); if (c2 <= c || rnd() < Math.exp((c - c2) / t)) c = c2; else for (let z = 0; z < n; z++) asig[z] = ant[z];
        if (c < mejorC - 1e-9) { mejorC = c; mejor = asig.slice(); }
      }
      // repaso final: prueba todos los cambios chicos (de a dos, de a tres vecinas y a un día libre) hasta que ninguno mejora
      let a = mejor.slice(), ca = mejorC, sigue = true, vueltas = 0; const prueba = b => { const k = costo(b); if (k < ca - 1e-9) { a = b; ca = k; sigue = true; } };
      while (sigue && vueltas++ < 12) { sigue = false;
        for (let i = 0; i < n; i++) { for (let j = i + 1; j < n; j++) { const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; prueba(b); } pool.filter(d => !a.includes(d)).forEach(d => { const b = a.slice(); b[i] = d; prueba(b); }); }
        const idx = a.map((d, i) => i).sort((x, y) => a[x] - a[y]);
        for (let w = 3; w <= 4; w++) for (let k = 0; k + w <= n; k++) { const g = idx.slice(k, k + w); permuta(g.map(i => a[i])).forEach(p => { const b = a.slice(); g.forEach((i, z) => { b[i] = p[z]; }); prueba(b); }); }
      }
      if (ca < mejorC) { mejorC = ca; mejor = a; }
    }
    const pon = [...fij]; const cambios = [];
    (mejor || []).forEach((d, i) => { const x = N[i]; const m = x.metas.filter(z => z[2]).sort((a, b) => Math.abs(a[0] - d) - Math.abs(b[0] - d) || b[1] - a[1])[0]; const lejos = m ? Math.abs(m[0] - d) : 0, vale = m && lejos <= 3; pon.push({ p: x.p, d, g: x.g, por: vale ? m[2] + (lejos ? ` (${lejos === 1 ? 'un día' : lejos + ' días'} ${d < m[0] ? 'antes' : 'después'})` : '') : '' }); });
    pon.sort((a, b) => a.d - b.d);
    // Los videos que manda el cliente llenan los días sin publicación propia y, si no alcanzan, se suman a otra hora
    const S = suyas.filter(p => !quieta(p)).sort((a, b) => titulo(a.titulo) < titulo(b.titulo) ? -1 : 1), ocup = suyas.filter(quieta).map(p => ({ p, d: dNum(p.fecha), q: 1 })); const conS = [...ocup];
    if (S.length) { const libre = d => !pon.some(x => x.d === d) && !conS.some(x => x.d === d); let ds = []; const tot = []; for (let d = desde; d <= D; d++) tot.push(d); const paso = tot.length / S.length;
      S.forEach((p, i) => { const ideal = o.mover && p.fecha && p.fecha.slice(0, 7) === mes ? dNum(p.fecha) : tot[Math.min(tot.length - 1, Math.floor((i + .5) * paso))]; const q = tot.filter(d => !conS.some(x => x.d === d)).sort((a, b) => (Math.abs(a - ideal) + (libre(a) ? 0 : 1.6) + tema(p, a)) - (Math.abs(b - ideal) + (libre(b) ? 0 : 1.6) + tema(p, b)) || a - b)[0]; if (q != null) conS.push({ p, d: q }); }); }
    function tema(p, d) { const t = raices(titulo(p.titulo)); return pon.some(x => Math.abs(x.d - d) <= 1 && raices(titulo(x.p.titulo)).some(w => t.includes(w))) ? 1.5 : 0; }
    const hd = d => { const xs = ((o.horas || {})[semana(diaDe(mes, d))] || []).map(Number).filter(x => x >= 8 && x <= 22); return xs.length ? xs : [18]; }; const hh = x => String(x).padStart(2, '0') + ':00';
    const cambia = (x, hora) => { const f = diaDe(mes, x.d); const nueva = x.p.hora && !o.mover && !o.horasYa ? x.p.hora : hora; if (x.p.fecha !== f || (x.p.hora || '') !== nueva) cambios.push({ id: x.p.id, fecha: f, hora: nueva, antes: x.p.fecha || '', por: x.por || '' }); x.h = nueva; };
    pon.forEach(x => { if (!x.q || (o.horasYa && !x.p.fija)) cambia(x, hh(hd(x.d)[0])); else x.h = x.p.hora || ''; });
    conS.forEach(x => { const doble = pon.find(y => y.d === x.d); const xs = hd(x.d); const h1 = doble ? xs.find(z => Math.abs(z - parseInt(doble.h || '18', 10)) >= 5) || (parseInt(doble.h || '18', 10) >= 17 ? 12 : 20) : xs[0]; if (!x.q || (o.horasYa && !x.p.fija)) cambia(x, hh(h1)); else x.h = x.p.hora || ''; });
    return { cambios, orden: ver(pon), cliente: conS.sort((a, b) => a.d - b.d).map(x => ({ d: x.d, t: x.p.titulo, h: x.h })), repetidas: unGrupo ? 0 : repes(pon) };
  }
  function permuta(xs) { if (xs.length < 2) return [xs]; const o = []; xs.forEach((x, i) => permuta(xs.filter((_, j) => j !== i)).forEach(r => o.push([x, ...r]))); return o; }
  const repes = xs => xs.slice().sort((a, b) => a.d - b.d).filter((x, i, a) => i && a[i - 1].g === x.g).length;
  const ver = xs => xs.slice().sort((a, b) => a.d - b.d).map(x => ({ d: x.d, g: x.g, t: x.p.titulo, h: x.h || x.p.hora || '', por: x.por || (x.q ? 'fija' : ''), id: x.p.id }));
  const API = { planear, repes, raices, historiaDe, titulo };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.FechasMes = API;
})(typeof window !== 'undefined' ? window : globalThis);
