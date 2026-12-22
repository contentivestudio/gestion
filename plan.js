/* Plan de contenidos del mes (versión web del plan que se armaba en Canva).
   Lo usan el panel del cliente (/gestion/clientes/) y la vista previa de Contentive (/gestion/ver/).
   Los videos se ven con el reproductor de Drive: cualquier peso, sin copias.
   PLAN.html(d, {modo}) · d = { cli, mes:'AAAA-MM', nom, pz:[{id,t,f,h,tp,r,c,ht,v,im:[],po,st}], hs:[{f,t,tp,s,g,v}] } · modo: 'cliente' (aprueba) | 'previa' (solo mira) */
(function () {
  'use strict';
  const MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const TIPO = { reel: 'Reel', video_ia: 'Video', video_cliente: 'Video', youtube: 'Video', carrusel: 'Carrusel', post: 'Posteo', banner: 'Banner', ml: 'Arte de Mercado Libre' };
  const RED = { ig: 'Instagram', tt: 'TikTok', yt: 'YouTube', fb: 'Facebook' };
  const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const idOk = s => /^[\w-]{20,80}$/.test(String(s || '')) ? String(s) : '';
  const mini = (id, w) => idOk(id) ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 720) : '';
  const fOk = f => /^\d{4}-\d{2}-\d{2}$/.test(f || '');
  const D = f => new Date(f + 'T12:00:00');
  const dm = f => fOk(f) ? f.slice(8) + '/' + f.slice(5, 7) : '';
  const largo = f => fOk(f) ? DIA[D(f).getDay()] + ' ' + (+f.slice(8)) + ' de ' + MES[+f.slice(5, 7) - 1].toLowerCase() : 'Fecha a definir';
  const n1 = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const etiq = (c, t) => { const x = String(t || '').trim().split(/\s+/)[0]; return x && !String(c || '').includes(x) ? t : ''; };
  const mesN = m => /^\d{4}-\d{2}$/.test(m || '') ? MES[+m.slice(5) - 1] + ' ' + m.slice(0, 4) : '';
  const lunes = f => { const x = D(f), k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); return x; };
  const iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  const tapa = p => idOk(p.po) || idOk(p.v) || idOk((p.im || [])[0]);
  const vid = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';

  const CSS = `
.plan{--y:#FFC705;--k:#141414;--n:#011C25;--w:#fff;font:400 16px/1.55 "Google Sans Flex","Figtree",system-ui,sans-serif;color:var(--k);background:var(--w);border-radius:28px;overflow:hidden;text-align:left;container-type:inline-size}
.plan *{box-sizing:border-box}.plan section{padding:clamp(40px,7cqw,88px) clamp(18px,6cqw,76px)}.plan p{margin:0}
.plan h1,.plan h2{font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.005em;line-height:1;margin:0;color:inherit}
.plan h2{font-size:clamp(38px,6.4cqw,72px)}.plan h2+.sub{margin-top:14px}.plan .sub{max-width:52ch;font-size:17px;opacity:.86}
.plan .k{background:var(--k);color:var(--w)}.plan .n{background:var(--n);color:var(--w)}.plan .y{background:var(--y);color:var(--k)}
/* portada */
.plan .por{display:grid;grid-template-columns:minmax(0,38fr) minmax(0,62fr);padding:0!important;min-height:min(560px,78vh)}
.plan .por .fo{position:relative;background:var(--n);overflow:hidden;min-height:300px}.plan .por .fo{display:flex;gap:4px}.plan .por .fo img{flex:1 1 0;min-width:0;height:100%;object-fit:cover;object-position:50% 28%;position:relative}.plan .por .fo>span{position:absolute;inset:0;display:flex;gap:4px}
.plan .por .tx{display:flex;flex-direction:column;justify-content:center;padding:clamp(28px,6cqw,72px);position:relative}
.plan .por h1{font-size:clamp(54px,11cqw,132px);line-height:.95}
.plan .por .ci{align-self:flex-start;background:var(--k);color:var(--w);font-weight:500;font-size:clamp(16px,2cqw,22px);padding:12px 24px;margin:26px 0 0 calc(-1*clamp(28px,6cqw,72px));padding-left:clamp(28px,6cqw,72px)}
.plan .lo{width:128px;height:auto;margin-top:44px;filter:brightness(0)}
/* resumen */
.plan .res{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:36px;align-items:center}
.plan .cua{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:14px}
.plan .cua div{border-radius:22px;background:var(--k);padding:24px}.plan .cua b{display:block;font:400 60px/1 Anton,Impact,sans-serif;color:var(--y)}.plan .cua span{display:block;color:var(--w);font-size:17px;margin-top:8px}
/* teléfono */
.plan .tel{background:#050505;border-radius:44px;padding:11px;box-shadow:0 30px 60px -20px rgba(0,0,0,.45);width:100%;max-width:320px;position:relative}
.plan .tel>div{border-radius:34px;overflow:hidden;background:#000;position:relative}
/* feed */
.plan .fee{display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);gap:clamp(24px,5cqw,64px);align-items:center}
.plan .tels{display:flex;gap:18px;flex-wrap:wrap}.plan .tels .tel{width:300px;max-width:100%}
.plan .gri{background:#fff!important;display:grid;grid-template-columns:repeat(3,1fr);gap:2px;padding:46px 0 34px;align-content:start;min-height:470px}
.plan .gri a{position:relative;aspect-ratio:3/4;background:#dfe3e6;display:block;overflow:hidden}.plan .gri img{position:relative;z-index:1;width:100%;height:100%;object-fit:cover;display:block}
.plan .gri svg{position:absolute;z-index:2;right:5px;top:5px;width:18px;height:18px;fill:#fff;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}
.plan .gri a>span{position:absolute;inset:0;display:grid;place-items:center;padding:6px;text-align:center;font-size:11px;line-height:1.25;color:#33424a}
/* calendario */
.plan .cal{background:#fff;color:var(--k);border-radius:24px;padding:clamp(12px,2.4cqw,26px);margin-top:32px}
.plan .cal .g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.plan .cal em{font-style:normal;font-weight:500;font-size:14px;text-align:center;color:#56636a;padding:4px 0 8px;overflow:hidden}
.plan .cal .d{min-height:clamp(54px,8.6cqw,96px);border-radius:12px;background:#F1F2F3;padding:7px 8px;font-size:14px;display:flex;flex-direction:column;gap:5px;color:inherit;text-decoration:none;min-width:0}.plan .cal .d.v{background:none}
.plan .cal .d b{font-weight:500}.plan .cal .d.si{background:var(--y)}.plan .cal .d.si:hover{outline:2px solid var(--k)}
.plan .cal .d i{font-style:normal;font-size:12.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.plan .cal .o{width:11px;height:11px;border-radius:50%;background:var(--n);margin-top:auto}
.plan .ley{display:flex;gap:22px;flex-wrap:wrap;margin-top:18px;font-size:16px}.plan .ley span{display:flex;align-items:center;gap:9px}.plan .ley i{width:16px;height:16px;border-radius:5px;background:var(--y)}.plan .ley i.h{border-radius:50%;background:#fff}
/* piezas */
.plan .sem{display:inline-block;background:var(--k);color:var(--w);font-weight:500;padding:9px 18px;border-radius:99px;margin:56px 0 22px;font-size:16px}
.plan .pz{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:clamp(24px,5cqw,64px);align-items:center;position:relative;padding:clamp(20px,3.4cqw,40px);border-radius:32px;background:#F1F2F3;margin-bottom:22px;scroll-margin-top:20px}
.plan .pz .no{position:absolute;left:-6px;top:-10px;z-index:2;min-width:52px;height:52px;padding:0 10px;border-radius:26px;display:grid;place-items:center;background:var(--y);color:var(--k);font:400 24px/1 Anton,Impact,sans-serif}
.plan .pz .fe{display:inline-block;background:#fff;border-radius:99px;padding:9px 18px;font-weight:500}.plan .pz h3{font-family:inherit;font-size:clamp(21px,2.6cqw,28px);line-height:1.22;font-weight:700;margin:18px 0 6px;letter-spacing:0;color:inherit;text-wrap:balance}
.plan .pz .me{color:#4d5a61;font-size:15.5px}.plan .pz .co{margin-top:18px;background:#fff;border-radius:20px;padding:18px 20px;white-space:pre-line;overflow-wrap:anywhere;font-size:16px}.plan .pz .co small{display:block;margin-top:12px;font-size:15px;color:#33424a}
.plan .vis{aspect-ratio:9/16}.plan .vis img,.plan .vis iframe{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover;display:block}
.plan .vis button.pl{position:absolute;inset:0;width:100%;height:100%;border:0;background:linear-gradient(180deg,transparent 55%,rgba(0,0,0,.5));cursor:pointer;display:grid;place-items:center;padding:0}
.plan .vis .pl span{width:78px;height:78px;border-radius:50%;background:var(--y);display:grid;place-items:center;box-shadow:0 10px 30px rgba(0,0,0,.4);transition:transform .18s}.plan .vis .pl:hover span{transform:scale(1.07)}.plan .vis .pl svg{width:36px;height:36px;fill:var(--k)}
.plan .car{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;aspect-ratio:4/5;background:#fff!important;scrollbar-width:none}.plan .car img{flex:0 0 100%;width:100%;height:100%;object-fit:contain;scroll-snap-align:center;background:#fff}
.plan .pts{display:flex;justify-content:center;gap:8px;margin-top:12px;font-size:14.5px;color:#4d5a61}
.plan .bo{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;align-items:center}
.plan .b{border:0;border-radius:99px;min-height:48px;padding:0 24px;font:500 16px/1 inherit;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;background:#fff;color:var(--k);text-decoration:none;display:inline-flex;align-items:center}
.plan .b.pr{background:var(--k);color:var(--w)}.plan .b:hover{filter:brightness(.94)}.plan .b.pr:hover{filter:none;background:#000}.plan .b:focus-visible,.plan button:focus-visible,.plan a:focus-visible{outline:3px solid var(--y);outline-offset:3px}.plan .b[disabled]{opacity:.5;cursor:default}
.plan .es{display:inline-flex;align-items:center;gap:9px;font-weight:600;border-radius:99px;padding:12px 20px;background:#D9F2C9;color:#1D4A0C}.plan .es.ca{background:#FFE0D6;color:#6B2413}
/* historias */
.plan .his{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(168px,46%),1fr));gap:20px 16px;margin-top:34px}
.plan .hi .im{aspect-ratio:9/16;border-radius:18px;overflow:hidden;background:#DDE1E3;position:relative}.plan .hi img,.plan .hi iframe{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border:0}
.plan .hi .pl span{width:52px!important;height:52px!important}.plan .hi .pl svg{width:24px!important;height:24px!important}.plan .hi .pl{position:absolute;inset:0;width:100%;height:100%;border:0;background:none;cursor:pointer;display:grid;place-items:center}.plan .hi .pl span{border-radius:50%;background:var(--y);display:grid;place-items:center}
.plan .hi b{display:block;margin-top:10px;font-size:15.5px;line-height:1.3}.plan .hi p{font-size:14.5px;color:#4d5a61;line-height:1.4}
/* cierre */
.plan .fin{text-align:center}.plan .fin h2{font-size:clamp(56px,12cqw,150px)}.plan .fin .sub{margin:20px auto 0}.plan .fin .bo{justify-content:center;margin-top:28px}
.plan .avi{background:var(--y);color:var(--k);padding:14px 20px;text-align:center;font-weight:500}
@container (max-width:760px){.plan .por{grid-template-columns:minmax(0,1fr);min-height:0}.plan .por .fo{min-height:62cqw}.plan .res,.plan .fee,.plan .pz{grid-template-columns:minmax(0,1fr)}.plan .tel{margin:0 auto}.plan .pz .no{left:12px}.plan .cal .d{min-height:46px;padding:5px;align-items:center}.plan .cal .d i{display:none}.plan .cal em{font-size:12px}.plan .bo .b{flex:1;justify-content:center;padding:0 14px}.plan .fee .tx{order:-1}}
@media (prefers-reduced-motion:reduce){.plan *{transition:none!important}}`;

  function estilos() {
    if (document.getElementById('plan-css')) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Google+Sans+Flex:wght@400;500;600;700&display=swap'; document.head.appendChild(l);
    const s = document.createElement('style'); s.id = 'plan-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const boton = (id, t) => `<button type="button" class="pl" data-pl-ver="${idOk(id)}" aria-label="Ver ${h(t)}"><span>${vid}</span></button>`;
  const img = (id, w, alt) => id ? `<img src="${mini(id, w)}" alt="${h(alt || '')}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '';

  function estado(p, modo) {
    if (p.st === 'ok') return '<span class="es">✓ Aprobada</span>';
    if (p.st === 'ca') return '<span class="es ca">Recibimos tu pedido. La estamos corrigiendo.</span>';
    if (modo !== 'cliente') return '';
    return `<button type="button" class="b pr" data-pl-ok="${h(p.id)}">Aprobar</button><button type="button" class="b" data-pl-ca="${h(p.id)}">Pedir un cambio</button>`;
  }
  function pieza(p, i, modo) {
    const red = (p.r || []).map(x => RED[x]).filter(Boolean).join(', '), im = (p.im || []).map(idOk).filter(Boolean), v = idOk(p.v);
    const visual = v ? `<div class="tel"><div class="vis">${img(tapa(p), 720, p.t)}${boton(v, p.t)}</div></div>`
      : im.length ? `<div><div class="tel"><div class="car" tabindex="0" aria-label="Imágenes de ${h(p.t)}">${im.map((x, k) => img(x, 900, p.t + ', imagen ' + (k + 1))).join('')}</div></div>${im.length > 1 ? `<div class="pts">${im.length} imágenes. Desliza para verlas.</div>` : ''}</div>` : '<div class="tel"><div class="vis"></div></div>';
    return `<article class="pz" id="plz-${h(p.id)}"><span class="no">${i + 1}</span>${visual}<div><span class="fe">${h(largo(p.f))}${/^\d{1,2}:\d{2}/.test(p.h || '') ? ', ' + h(p.h) + ' h' : ''}</span><h3>${h(String(p.t || '').replace(/^\s*[A-Z]?\d+\s*·\s*/, ''))}</h3><p class="me">${h(TIPO[p.tp] || 'Pieza')}${red ? ' para ' + h(red) : ''}</p>
      ${p.c || p.ht ? `<div class="co">${h(p.c || '')}${etiq(p.c, p.ht) ? `<small>${h(p.ht)}</small>` : ''}</div>` : ''}<div class="bo" data-pl-bo="${h(p.id)}">${estado(p, modo)}</div></div></article>`;
  }
  function calendario(d) {
    const m = d.mes; if (!/^\d{4}-\d{2}$/.test(m)) return '';
    const y = +m.slice(0, 4), mm = +m.slice(5), tot = new Date(y, mm, 0).getDate(), off = (new Date(y, mm - 1, 1).getDay() + 6) % 7; let c = '';
    for (let i = 0; i < off; i++) c += '<span class="d v"></span>';
    for (let i = 1; i <= tot; i++) { const f = m + '-' + String(i).padStart(2, '0'), ps = d.pz.filter(p => p.f === f), hs = (d.hs || []).some(x => x.f === f);
      c += ps.length ? `<a class="d si" href="#" data-pl-ir="${h(ps[0].id)}"><b>${i}</b>${ps.map(p => `<i>${h(TIPO[p.tp] || 'Pieza')}</i>`).join('')}${hs ? '<span class="o" title="Historia"></span>' : ''}</a>` : `<span class="d"><b>${i}</b>${hs ? '<span class="o" title="Historia"></span>' : ''}</span>`; }
    return `<section class="n"><h2>Calendario</h2><div class="cal"><div class="g">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(x => `<em>${x}</em>`).join('')}${c}</div></div><div class="ley"><span><i></i>Publicaciones</span>${(d.hs || []).length ? '<span><i class="h"></i>Historias</span>' : ''}</div></section>`;
  }
  function html(d, o) {
    estilos(); o = o || {}; const modo = o.modo || 'previa', pz = (d.pz || []).slice().sort((a, b) => ((a.f || '9') + (a.h || '')) < ((b.f || '9') + (b.h || '')) ? -1 : 1), hs = (d.hs || []).slice().sort((a, b) => a.f < b.f ? -1 : 1); d = Object.assign({}, d, { pz, hs });
    const cnt = {}; pz.forEach(p => { const t = ['reel', 'video_ia', 'youtube', 'video_cliente'].includes(p.tp) ? 'v' : p.tp === 'carrusel' ? 'c' : 'o'; cnt[t] = (cnt[t] || 0) + 1; });
    const cua = [[cnt.v, 'video', 'videos'], [cnt.c, 'carrusel', 'carruseles'], [cnt.o, 'diseño', 'diseños'], [hs.length, 'historia', 'historias']].filter(x => x[0]);
    const feed = pz.slice().reverse(), tels = []; for (let i = 0; i < feed.length && tels.length < 3; i += 9) tels.push(feed.slice(i, i + 9));
    const con = pz.filter(p => fOk(p.f)), port = [...new Set(pz.map(tapa).filter(Boolean))], tit = d.nom || mesN(d.mes).toLowerCase();
    let sem = ''; const lis = pz.map((p, i) => { let s = ''; if (fOk(p.f)) { const a = lunes(p.f), b = new Date(a); b.setDate(b.getDate() + 6); const k = iso(a); if (k !== sem) { sem = k; s = `<div><span class="sem">Semana del ${a.getDate()}/${a.getMonth() + 1} al ${b.getDate()}/${b.getMonth() + 1}</span></div>`; } } return s + pieza(p, i, modo); }).join('');
    const pend = pz.filter(p => !p.st).length;
    return `<div class="plan" data-plan="${h(modo)}">${o.aviso ? `<div class="avi">${h(o.aviso)}</div>` : ''}
    <section class="por"><div class="fo"><span>${(port.length > 2 ? [port[port.length >> 1], port[port.length - 1], port[1]] : port.slice(0, 1)).map(x => img(x, 720)).join('')}</span></div><div class="tx"><h1>Plan de<br>contenidos</h1><span class="ci">${h(d.cli)}, ${h(tit)}</span><img class="lo" src="/gestion/logo.png" alt="Contentive Studio"></div></section>
    <section class="y res"><h2>Contenido<br>del mes</h2><div class="cua">${cua.map(x => `<div><b>${x[0]}</b><span>${x[0] === 1 ? x[1] : x[2]}</span></div>`).join('')}</div></section>
    <section class="fee"><div class="tels">${tels.map(t => `<div class="tel"><div class="gri">${t.map(p => `<a href="#" data-pl-ir="${h(p.id)}" aria-label="${h(p.t)}"><span>${h(String(p.t || '').replace(/^\s*[A-Z]?\d+\s*·\s*/, ''))}</span>${img(tapa(p), 360)}${idOk(p.v) ? vid : ''}</a>`).join('')}</div></div>`).join('')}</div><div class="tx"><h2>Vista<br>del feed</h2><p class="sub">${con.length > 1 ? `Así se va a ver el perfil con las publicaciones del ${dm(con[0].f)} al ${dm(con[con.length - 1].f)}. ` : ''}Toca una para ir directo a ella.</p></div></section>
    ${calendario(d)}
    <section><h2>Publicaciones</h2>${modo === 'cliente' ? '<p class="sub">Mira cada una con su texto y su fecha. Si está bien, apruébala. Si quieres cambiar algo, cuéntanos qué.</p>' : ''}${lis}</section>
    ${hs.length ? `<section class="y"><h2>Historias</h2><p class="sub">Acompañan las publicaciones durante el mes.</p><div class="his">${hs.map(x => `<div class="hi"><div class="im">${img(idOk(x.g), 480, x.t)}${x.v ? boton(x.g, x.t) : ''}</div><b>${h(dm(x.f))} ${h(x.t || 'Historia')}</b>${x.s ? `<p>${h(x.s)}</p>` : ''}</div>`).join('')}</div></section>` : ''}
    <section class="k fin"><h2>¡Gracias!</h2>${modo === 'cliente' ? `<p class="sub" data-pl-res>${pend ? 'Con tu aprobación empezamos a programar las publicaciones.' : 'Ya nos respondiste todo. Nos ocupamos del resto.'}</p>${pend ? `<div class="bo" data-pl-fin><button type="button" class="b" style="background:var(--y)" data-pl-todo>Aprobar ${pend === 1 ? 'la publicación' : 'las ' + pend + ' publicaciones'}</button></div>` : ''}` : ''}</section></div>`;
  }
  /* Eventos del plan: el que lo muestra dice qué pasa al aprobar */
  function eventos(el, cb) {
    cb = cb || {};
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-pl-ver],[data-pl-ir],[data-pl-ok],[data-pl-ca],[data-pl-todo]'); if (!t || !el.contains(t)) return; const x = t.dataset;
      if (x.plVer !== undefined) { const id = idOk(x.plVer); if (!id) return; el.querySelectorAll('iframe[data-pl-f]').forEach(f => { const c = f.parentNode; f.remove(); const b = c.querySelector('.pl'); if (b) b.hidden = false; }); const f = document.createElement('iframe'); f.dataset.plF = '1'; f.src = 'https://drive.google.com/file/d/' + id + '/preview'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true; f.title = 'Video'; t.parentNode.appendChild(f); return; }
      if (x.plIr !== undefined) { e.preventDefault(); const d = document.getElementById('plz-' + x.plIr); if (d) d.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
      if (x.plOk !== undefined && cb.ok) return cb.ok(x.plOk, t);
      if (x.plCa !== undefined && cb.cambio) return cb.cambio(x.plCa, t);
      if (x.plTodo !== undefined && cb.todo) return cb.todo(t);
    });
  }
  function marca(el, id, st) { const b = el.querySelector('[data-pl-bo="' + CSS_esc(id) + '"]'); if (b) b.innerHTML = estado({ id, st }, 'cliente'); }
  const CSS_esc = s => window.CSS && window.CSS.escape ? window.CSS.escape(s) : String(s).replace(/["\\]/g, '');
  window.PLAN = { html, eventos, marca, estilos };
})();
