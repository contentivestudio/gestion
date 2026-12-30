/* Plan de contenidos del mes: la versión web del plan que se armaba en Canva, con sus mismas páginas y su misma letra.
   Lo usan el panel del cliente (/gestion/clientes/) y la vista previa de Contentive (/gestion/ver/).
   Los videos se ven con el reproductor de Drive: cualquier peso, sin copias.
   PLAN.html(d, {modo}) · d = { cli, mes:'AAAA-MM', nom, pz:[{id,t,f,h,tp,r,c,ht,v,im:[],po,st}], hs:[{f,t,tp,s,g,v}] } · modo: 'cliente' (aprueba) | 'previa' (solo mira)
   Fotos, logos y colores de cada cuenta: carpeta /gestion/plan/ y la lista CUENTAS de acá abajo. */
(function () {
  'use strict';
  const DIR = '/gestion/plan/';
  // k: nombre de sus archivos (k-portada.jpg, k-mes.jpg, k-semana.jpg, k-logo.png) · b: botón y su círculo · tb: letra del botón · p: puntos del calendario (posteos, historias) · se: tiene foto de semana
  const CUENTAS = [
    [/seklou/i, { k: 'seklou', b: ['#1793D0', '#1168A9'], tb: '#fff', p: ['#1BA4E0', '#1273BA'], se: 1 }],
    [/tecno\s*tips/i, { k: 'tecnotips', b: ['#1793D0', '#1168A9'], tb: '#fff', p: ['#1BA4E0', '#1273BA'], se: 1 }],
    [/donna/i, { k: 'donna', b: ['#F2DFD0', '#B85C0C'], tb: '#1E1E1E', p: ['#E0A36C', '#B85C0C'] }]
  ];
  const OTRA = { k: '', b: ['#1E1E1E', '#4A4D52'], tb: '#fff', p: ['#A3A8B0', '#1E1E1E'] };
  const cuenta = n => (CUENTAS.find(x => x[0].test(n || '')) || [0, OTRA])[1];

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
  const etiq = (c, t) => { const x = String(t || '').trim().split(/\s+/)[0]; return x && !String(c || '').includes(x) ? t : ''; };
  const mesN = m => /^\d{4}-\d{2}$/.test(m || '') ? MES[+m.slice(5) - 1] + ' ' + m.slice(0, 4) : '';
  const lunes = f => { const x = D(f), k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); return x; };
  const iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  const tapa = p => idOk(p.po) || idOk(p.v) || idOk((p.im || [])[0]);
  const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  const redes = ps => [...new Set(ps.flatMap(p => p.r || []))].map(x => RED[x]).filter(Boolean);
  const titulo = t => String(t || '').replace(/^\s*[A-Z]?\d+\s*·\s*/, '').replace(/^UGC Story \d+\s*·\s*/i, '');
  const sticker = s => String(s || '').replace(/\s*\((?=[^)]*\bella\b)[^)]*\)/gi, '').trim().replace(/^[^:]{0,60}:$/, ''); // sin las notas internas ni los que quedaron vacíos
  const alCliente = p => !['ml', 'banner'].includes(p.tp); // lo que va al feed
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.1c0-.9 1-1.5 1.8-1l10.2 6.5c.7.5.7 1.5 0 2L9.300 19.900c-.8.5-1.800-.1-1.800-1z"/></svg>';
  const CHECK = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M36.500 16.500A17 17 0 1 1 28.500 5.300"/><path d="M12.500 19.500l6.500 6.500L34 10"/></svg>';
  const linea = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const BARRA = `<div class="ba" aria-hidden="true">${['<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', '<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M12 8.500v7M8.500 12h7"/>', '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M4 9h16M10.500 12.200v4.600l4-2.300z"/>', '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.6-4 3.600-6 7.500-6s6.900 2 7.500 6"/>'].map(linea).join('')}</div>`;
  const LADO = `<div class="la" aria-hidden="true">${['<path d="M12 20S4 15 4 9.200A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.200C20 15 12 20 12 20z"/>', '<path d="M12 4a8 8 0 1 1-4 15l-4 1 1.200-3.800A8 8 0 0 1 12 4z"/>', '<path d="M20.500 4L3.500 9.500l7 3.500 3.500 7z"/><path d="M20.500 4l-10 9"/>'].map(linea).join('')}</div>`;

  /* Líneas de contorno: una curva que se transforma en otra */
  function contorno(a, b, n, W, H, cl) {
    let s = ''; for (let i = 0; i < n; i++) { const t = i / (n - 1), q = a.map((v, k) => (v + (b[k] - v) * Math.pow(t, .92)).toFixed(1)); s += `<path d="M${q[0]} ${q[1]}C${q.slice(2, 8).join(' ')} ${q.slice(8, 14).join(' ')} ${q.slice(14).join(' ')}"/>`; }
    return `<svg class="${cl}" viewBox="0 0 ${W} ${H}" fill="none" stroke="#1E1E1E" stroke-width="1.100" aria-hidden="true">${s}</svg>`;
  }
  const RIZO_A = contorno([4, -6, 16, 62, -22, 96, 24, 152, 62, 214, 122, 214, 188, 244, 258, 276, 300, 300, 372, 336], [226, -6, 240, 20, 262, 46, 284, 70, 306, 94, 326, 104, 340, 124, 350, 138, 360, 152, 372, 164], 15, 366, 330, 'ra');
  const RIZO_B = contorno([-6, 6, 66, 18, 74, 116, 112, 172, 158, 238, 318, 232, 326, 380, 332, 470, 296, 540, 262, 610], [-6, 300, 60, 292, 118, 308, 146, 356, 176, 410, 158, 470, 112, 512, 80, 542, 34, 560, -6, 566], 14, 334, 560, 'rb');

  const CSS = `
@font-face{font-family:"League Gothic";src:url(${DIR}league-gothic.woff2) format("woff2");font-display:swap}
@font-face{font-family:PlanPop;font-weight:400;src:url(${DIR}poppins-400.woff2) format("woff2");font-display:swap}
@font-face{font-family:PlanPop;font-weight:500;src:url(${DIR}poppins-500.woff2) format("woff2");font-display:swap}
@font-face{font-family:PlanPop;font-weight:600;src:url(${DIR}poppins-600.woff2) format("woff2");font-display:swap}
.plan{--k:#1E1E1E;--gr:#EDEEEF;font:400 clamp(15px,1.38cqw,19px)/1.62 PlanPop,Poppins,system-ui,sans-serif;letter-spacing:-.018em;color:var(--k);text-align:left;container-type:inline-size;color-scheme:light}
.plan *{box-sizing:border-box}.plan p,.plan h1,.plan h2,.plan h3{margin:0}
.plan .pa{position:relative;background:#fff;min-height:56.250cqw;margin:0 0 1.200cqw;overflow:hidden;border-radius:clamp(6px,.6cqw,10px);isolation:isolate}.plan .pa:last-child{margin-bottom:0}
.plan h1,.plan h2,.plan h3,.plan .lg{font-family:"League Gothic",Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:-.012em;line-height:.86;color:inherit;-webkit-text-stroke:.02em currentColor;text-wrap:balance}
.plan h2{font-size:11.200cqw}.plan img{display:block}
.plan .ct{position:absolute;right:4.300cqw;top:5cqw;width:8.300cqw;height:auto;z-index:3}
.plan .ra{position:absolute;right:0;top:0;width:19cqw;z-index:0}.plan .rb{position:absolute;left:0;bottom:0;width:17cqw;z-index:-1}
.plan .os{background:var(--k);color:#fff}
/* portada */
.plan .por .fo{position:absolute;left:2.400cqw;top:2.500cqw;width:36.500cqw;bottom:3.500cqw;background:#D4D5D7;overflow:hidden}.plan .por .fo img{width:100%;height:100%;object-fit:cover}
.plan .por .bn{position:absolute;left:0;bottom:0;width:42.100cqw;height:3.500cqw;background:var(--k)}
.plan .por .tx{position:absolute;left:38.900cqw;right:0;top:12.900cqw}.plan .por h1{font-size:14.600cqw;line-height:.83;padding-left:5.800cqw}
.plan .por .ci{display:inline-block;background:var(--k);color:#fff;font-size:min(2.450cqw,calc(96cqw/var(--l)));white-space:nowrap;line-height:1.2;letter-spacing:-.045em;padding:.6cqw 4.200cqw .65cqw 6.100cqw;margin-top:1.500cqw}
.plan .por .lo{position:absolute;right:3.600cqw;bottom:2.600cqw;display:flex;align-items:center;gap:1.500cqw}.plan .por .lo img{height:auto;width:8.300cqw}.plan .por .lo img+img{width:12cqw}
/* contenido mensual */
.plan .men{display:flex;flex-direction:column}.plan .men .ar{display:grid;grid-template-columns:31cqw minmax(0,1fr);gap:1.600cqw;padding:8.700cqw 5.600cqw 3.800cqw 7cqw;flex:1;align-items:start}
.plan .men h2{font-size:10.300cqw;line-height:.8;padding-top:.5cqw}.plan .men ul{list-style:none;margin:.9cqw 0 0;padding:0;display:grid;gap:2cqw;justify-items:start;padding-right:0}
.plan .men li{display:grid;grid-template-columns:3.800cqw 1fr;gap:1.400cqw;align-items:center;border:max(2px,.2cqw) solid var(--k);border-radius:2.600cqw;padding:1.150cqw 2.200cqw 1.150cqw 1.500cqw;font-weight:600;font-size:max(15px,1.72cqw);line-height:1.24;letter-spacing:-.01em;max-width:52cqw}.plan .men li svg{width:100%}
.plan .men .ti{height:26.600cqw;display:flex;gap:.3cqw;background:#D4D5D7;overflow:hidden}.plan .men .ti img{flex:1 1 0;min-width:0;width:100%;height:100%;object-fit:cover}.plan .men .ct{top:2.900cqw}
/* teléfono */
.plan .tf{container-type:inline-size;position:relative;z-index:1}.plan .tf:before,.plan .tf:after{content:"";position:absolute;background:#0A0A0A;width:4.600%;border-radius:2px}
.plan .tf:before{left:-1.800%;top:16.500%;height:4.200%;box-shadow:0 6.100cqw 0 0 #0A0A0A}.plan .tf:after{right:-2.200%;top:12.200%;height:6%}
.plan .tf .ma{position:relative;z-index:1;background:#0A0A0A;border-radius:14cqw;padding:3.200cqw}.plan .tf .pt{border-radius:11cqw;overflow:hidden;background:#fff;position:relative}
.plan .vis{position:relative;aspect-ratio:9/16;background:#D4D5D7;overflow:hidden}.plan .vis>img,.plan .vis iframe{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover}.plan .vis iframe{z-index:4;background:#000}
.plan .tf .ba{display:flex;justify-content:space-between;padding:5.600cqw 7cqw 7.600cqw;color:#1E1E1E;background:#F8F8F8}.plan .tf .ba svg{width:7.400cqw;height:7.400cqw}
.plan .tf .la{position:absolute;right:3.600cqw;bottom:14cqw;display:grid;gap:7cqw;color:#fff;z-index:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}.plan .tf .la svg{width:7cqw;height:7cqw}
.plan .tf .pie{position:absolute;left:6cqw;bottom:9cqw;display:grid;grid-template-columns:9.500cqw auto;column-gap:3cqw;row-gap:1.600cqw;align-items:center;z-index:1}.plan .tf .pie i{display:block;background:rgba(255,255,255,.72);border-radius:9px;height:3cqw;width:34cqw}.plan .tf .pie i:first-child{grid-row:span 2;width:9.500cqw;height:9.500cqw;border-radius:50%;background:var(--p1)}.plan .tf .pie i:last-child{width:15cqw;height:2cqw}
.plan .pl{position:absolute;inset:0;width:100%;height:100%;border:0;background:none;cursor:pointer;display:grid;place-items:center;padding:0;z-index:2;color:var(--b2)}.plan .pl span{width:22%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.9);display:grid;place-items:center;transition:transform .2s,background .2s}.plan .pl:hover span{transform:scale(1.08);background:#fff}.plan .pl svg{width:46%;fill:currentColor}
/* vista del feed */
.plan .fee .so{position:absolute;left:48cqw;top:4cqw;bottom:-4cqw;width:30cqw;filter:blur(1.600cqw);z-index:-1}.plan .fee .so i{display:block;height:100%;background:linear-gradient(90deg,rgba(0,0,0,.5),rgba(0,0,0,.14) 42%,transparent 88%);clip-path:polygon(0 0,100% 74%,100% 100%,0 100%)}
.plan .fee .tf{position:absolute;left:11.300cqw;top:2.200cqw;width:39.800cqw}.plan .fee .ma{padding:4.600cqw;border-radius:16cqw;background:#0A0A0A;box-shadow:inset 0 0 0 .7cqw #4b4d50}.plan .fee .pt{border-radius:11.500cqw;min-height:158cqw;padding-top:14cqw}
.plan .fee .mu{position:absolute;left:50%;top:-1px;transform:translateX(-50%);width:42cqw;height:8.200cqw;background:#0A0A0A;border-radius:0 0 5cqw 5cqw;z-index:2}
.plan .gri{display:grid;grid-template-columns:repeat(3,1fr);gap:.5cqw;padding:0 .6cqw}.plan .gri a{position:relative;aspect-ratio:4/5;background:#E6E7E9;display:block;overflow:hidden;color:var(--k);text-decoration:none}.plan .gri a>img{position:relative;z-index:1;width:100%;height:100%;object-fit:cover;transition:transform .35s}.plan .gri a:hover>img{transform:scale(1.04)}
.plan .gri a>span{position:absolute;inset:0;display:grid;place-items:center;padding:1.500cqw;text-align:center;font-size:3.200cqw;line-height:1.25}.plan .gri a>svg{position:absolute;z-index:2;right:1.800cqw;top:1.800cqw;width:5.400cqw;fill:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55))}
.plan .fee h2{position:absolute;left:53.400cqw;top:16.400cqw;font-size:10.300cqw;white-space:nowrap}.plan .fee .fr{position:absolute;left:49.900cqw;right:0;top:28.100cqw;background:var(--gr);padding:1.900cqw 5cqw 1.900cqw 4.300cqw;font-size:max(15px,1.5cqw);line-height:1.5;letter-spacing:.045em;z-index:0}
/* calendario */
.plan .cal:before,.plan .cal:after{content:"";position:absolute;border-radius:50%;background:#F2F3F5;z-index:-1}.plan .cal:before{width:27cqw;height:27cqw;left:-10.500cqw;top:-15cqw}.plan .cal:after{width:62cqw;height:62cqw;right:-17cqw;top:14cqw}
.plan .cal{display:grid;grid-template-columns:36.200cqw minmax(0,1fr);align-items:center;padding:6cqw 4.300cqw 6cqw 0}.plan .cal .ley{padding-left:10.200cqw;display:grid;gap:2.200cqw}.plan .cal .ley span{display:flex;align-items:center;gap:1.600cqw;font-size:6.500cqw}.plan .cal .ley i{width:2.900cqw;height:2.900cqw;border-radius:50%;flex:none}
.plan .hoj{background:#fff;color:var(--k);padding:1.100cqw .8cqw .9cqw}.plan .hoj>b{display:block;font-weight:400;font-size:max(15px,1.75cqw);line-height:1.2;padding:.2cqw .6cqw 1.100cqw}
.plan .gc{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-left:1px solid #C5CAD5;border-top:1px solid #C5CAD5}.plan .gc em{font-style:normal;background:var(--p2);color:#fff;text-align:center;font-size:max(11px,.92cqw);line-height:1;padding:.5cqw 0;overflow:hidden}
.plan .gc .d{position:relative;min-height:5.900cqw;border-right:1px solid #C5CAD5;border-bottom:1px solid #C5CAD5;font-size:max(11px,.92cqw);line-height:1;padding:.45cqw;color:#4C515A;text-decoration:none;display:block}.plan .gc .d.fu{background:#E4E5E7;color:#979BA3}
.plan .gc .d u{position:absolute;right:1.250cqw;bottom:1.200cqw;display:flex}.plan .gc .d u i{width:2.450cqw;height:2.450cqw;border-radius:50%;transition:transform .2s}.plan .gc .d u i+i{margin-left:-.9cqw}.plan .gc a.d:hover{background:#F4F6F9}.plan .gc a.d:hover u i{transform:scale(1.12)}
.plan .p1{background:var(--p1)}.plan .p2{background:var(--p2)}
/* semana */
.plan .sem{min-height:25cqw;display:grid;grid-template-columns:38.800cqw minmax(0,1fr)}.plan .sem .fo{background:#D4D5D7;overflow:hidden;position:relative}.plan .sem .fo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.plan .sem .tx{align-self:center;margin-left:-2.200cqw;padding:3cqw 0;position:relative}.plan .sem h2{font-size:14.500cqw}.plan .sem .rd{display:flex;align-items:center;gap:1cqw;margin-top:1.500cqw}.plan .sem .rd img{width:4.600cqw;height:4.600cqw}.plan .sem .rd img[src$="ig.png"]{width:4.450cqw;height:4.450cqw}.plan .sem .rd span{margin-left:1cqw;font-size:max(15px,1.5cqw)}
/* piezas */
.plan .pz{scroll-margin-top:16px}.plan .vid{display:grid;grid-template-columns:47.200cqw minmax(0,1fr);align-items:center}
.plan .pz .iz{position:relative;height:100%;display:flex;align-items:flex-start;padding:4.100cqw 0 4.100cqw 18.400cqw}.plan .pz .iz:before{content:"";position:absolute;left:12.100cqw;top:2cqw;bottom:2cqw;width:23.500cqw;background:#D4D5D7;z-index:-2}
.plan .pz .iz .tf{width:24.700cqw}.plan .pz .nu{position:absolute;left:-3cqw;top:0;width:5cqw;height:5cqw;border-radius:50%;background:var(--k);color:#fff;display:grid;place-items:center;font-size:2.700cqw;line-height:1;z-index:3;-webkit-text-stroke:0}
.plan .pz .di{position:absolute;left:100%;top:6.800%;margin-left:-3cqw;background:#E0E1E3;border-radius:0 99px 99px 0;padding:.95cqw 2.200cqw .95cqw 9.600cqw;font-weight:600;font-size:2.050cqw;line-height:1.35;white-space:nowrap;z-index:0}
.plan .pz .de{padding:12.500cqw 5.500cqw 4cqw 0}.plan .pz h3{font-size:7.300cqw}.plan .pz .ti2{font-weight:600;margin-top:1.800cqw;line-height:1.35}.plan .pz .me{color:#5A5E66;font-size:.92em}
.plan .pz .co{margin-top:1.200cqw;white-space:pre-line;overflow-wrap:anywhere}.plan .pz .co small{display:block;margin-top:1em;font-size:1em}
.plan .bo{display:flex;gap:clamp(8px,.9cqw,12px);flex-wrap:wrap;align-items:center;margin-top:clamp(20px,2.200cqw,32px)}.plan .bo>div{display:contents}
.plan .b{border:2px solid var(--k);border-radius:99px;min-height:clamp(46px,3.900cqw,54px);padding:0 clamp(20px,2cqw,30px);font-family:inherit;font-size:clamp(15px,1.35cqw,18px);letter-spacing:-.018em;font-weight:600;cursor:pointer;background:#fff;color:var(--k);display:inline-flex;align-items:center;justify-content:center;transition:background .18s,color .18s,transform .18s}.plan .b:hover{background:#F1F2F4}.plan .b:active{transform:scale(.98)}.plan .b.pr{background:var(--k);color:#fff}.plan .b.pr:hover{background:#000}.plan .b[disabled]{opacity:.55;cursor:default}
.plan .ve{border:0;border-radius:99px;background:var(--b1);color:var(--tb);font-family:inherit;font-weight:600;letter-spacing:-.018em;font-size:clamp(17px,1.72cqw,22px);line-height:1;padding:0 clamp(54px,5.200cqw,70px) 0 clamp(22px,2.100cqw,30px);height:clamp(44px,3.900cqw,52px);position:relative;cursor:pointer;margin-right:clamp(6px,1cqw,12px)}.plan .ve span{position:absolute;right:-8px;top:50%;width:clamp(50px,4.700cqw,62px);aspect-ratio:1;margin-top:calc(clamp(50px,4.700cqw,62px)/-2);border-radius:50%;background:var(--b2);display:grid;place-items:center;transition:transform .2s}.plan .ve:hover span{transform:scale(1.07)}.plan .ve svg{width:52%;fill:#fff}
.plan .es{display:inline-flex;align-items:center;font-weight:600;border-radius:99px;padding:.62em 1.300em;background:#E1F3D8;color:#1D4A0C}.plan .es.ca{background:#FCE6DC;color:#6B2413}
.plan button:focus-visible,.plan a:focus-visible{outline:3px solid var(--p2);outline-offset:3px}
/* carruseles y diseños */
.plan .carp{padding:7.900cqw 6.900cqw 4.500cqw}.plan .carp h3{font-size:8.400cqw;padding-right:12cqw}.plan .car{display:flex;gap:1.300cqw;margin-top:3cqw}.plan .car button{flex:1 1 0;min-width:0;max-width:26cqw;border:0;background:none;padding:0;cursor:zoom-in;color:inherit;font:inherit}
.plan .car .im{display:block;min-height:10cqw;border-radius:.9cqw;overflow:hidden;background:#E6E7E9;box-shadow:0 .6cqw 1.600cqw -.6cqw rgba(0,0,0,.35);transition:transform .25s}.plan .car .im img{width:100%;height:auto}.plan .car button:hover .im{transform:translateY(-.4cqw)}
.plan .car .n{display:grid;place-items:center;width:2.400cqw;height:2.400cqw;border-radius:50%;background:var(--k);color:#fff;font-weight:600;font-size:1.100cqw;line-height:1;margin:1cqw auto 0}
.plan .carp .de{padding:2.400cqw 0 0 10cqw;max-width:72cqw}.plan .carp .ti2{margin-top:0}.plan .carp.uno{display:grid;grid-template-columns:47.200cqw minmax(0,1fr);padding:0;align-items:center}.plan .carp.uno .iz{align-items:center;padding:4cqw 0 4cqw 16cqw}.plan .carp.uno .di{z-index:-1}.plan .carp.uno .iz>button{position:relative;display:block;width:28cqw;border:0;padding:0;margin:0;font:inherit;letter-spacing:inherit;color:inherit;background:none;cursor:zoom-in;z-index:1}.plan .carp.uno .iz>button img{width:100%;height:auto;box-shadow:0 1.200cqw 2.600cqw -1cqw rgba(0,0,0,.4)}.plan .carp.uno .de{padding:9cqw 5.500cqw 4cqw 0;max-width:none}.plan .carp.uno h3{font-size:7.300cqw;padding-right:0}.plan .carp.uno .ti2{margin-top:1.800cqw}
/* historias */
.plan .hin{display:grid;place-items:center;text-align:center;align-content:center;min-height:30cqw;background:#17191E;padding:4cqw 8cqw}.plan .hin h2{font-size:14.500cqw}.plan .hin p{max-width:62cqw;margin-top:1.600cqw}
.plan .his{padding:7.900cqw 6.900cqw 4.500cqw}.plan .his h2{font-size:8.400cqw;padding-right:12cqw}.plan .his .rb{width:10.500cqw}.plan .fil{display:flex;justify-content:center;gap:1.900cqw;margin-top:3.400cqw}.plan .hi{width:12.600cqw;min-width:0}.plan .hi .vis{border-radius:.8cqw}.plan .hi .pl span{width:34%}.plan .hi .vis{position:relative}.plan .hi .vis em{position:absolute;left:.7cqw;top:.7cqw;z-index:3;font-style:normal;font-weight:600;font-size:max(11.500px,.95cqw);line-height:1;padding:.5cqw .8cqw;border-radius:99px;background:rgba(15,16,20,.72);color:#fff;pointer-events:none}
.plan .hi p{margin-top:.9cqw;font-size:max(12.500px,1.02cqw);line-height:1.4}.plan .hi p b{font-weight:600}
/* cierre */
.plan .fin{display:grid;align-content:center;justify-items:center;text-align:center;padding:5cqw}.plan .fin h2{font-size:17cqw;line-height:.81}.plan .fin p{margin-top:2.200cqw;max-width:44ch}.plan .fin .ct{position:static;margin-bottom:2.600cqw}.plan .fin .bo{justify-content:center;margin-top:1.800cqw}.plan .ab{display:inline-block;transform:translateY(-.155em)}
.plan .avi{text-align:center;padding:0 16px 14px;font-weight:500;color:#4C515A}
@container (max-width:760px){
.plan .pa{min-height:0;margin-bottom:12px}.plan h2{font-size:19cqw}.plan .ct{display:none}.plan .ra{width:34cqw}.plan .rb{width:38cqw;opacity:.5}
.plan .por{padding-bottom:7cqw}.plan .por .fo{position:relative;left:0;top:0;margin:5cqw 0 0 5cqw;width:64cqw;height:86cqw;bottom:auto}.plan .por .bn{bottom:auto;top:88cqw;width:74cqw;height:6cqw}.plan .por .tx{position:static;margin-top:13cqw}.plan .por h1{font-size:27cqw;padding-left:5cqw}.plan .por .ci{font-size:min(4.900cqw,calc(166cqw/var(--l)));padding:1.800cqw 5cqw;margin-top:4cqw}.plan .por .lo{position:static;margin:8cqw 5cqw 0;gap:5cqw}.plan .por .lo img{width:24cqw}.plan .por .lo img+img{width:32cqw}
.plan .men .ar{grid-template-columns:minmax(0,1fr);gap:6cqw;padding:10cqw 5cqw 9cqw}.plan .men h2{font-size:22cqw;line-height:.85;padding:0}.plan .men ul{gap:3cqw;margin:0;justify-items:stretch}.plan .men li{max-width:none;grid-template-columns:30px 1fr;gap:12px;border-radius:20px;padding:12px 16px 12px 14px}.plan .men .ti{height:52cqw}
.plan .fee{padding-top:10cqw}.plan .fee h2{position:static;padding:0 5cqw;font-size:19cqw}.plan .fee .fr{position:static;margin:5cqw 0 0;padding:4cqw 5cqw;letter-spacing:0}.plan .fee .tf{position:relative;left:auto;top:auto;width:78cqw;margin:8cqw auto -21cqw}.plan .fee .so{display:none}
.plan .cal{grid-template-columns:minmax(0,1fr);gap:7cqw;padding:12cqw 3.500cqw 9cqw}.plan .cal .ley{padding-left:20cqw;gap:3cqw}.plan .cal .ley span{font-size:12cqw;gap:3.500cqw}.plan .cal .ley i{width:5.500cqw;height:5.500cqw}.plan .cal:before{width:44cqw;height:44cqw;left:-24cqw;top:-20cqw}.plan .cal:after{width:110cqw;height:110cqw;right:-50cqw;top:60cqw}.plan .hoj{padding:12px 6px 6px}.plan .hoj>b{padding:0 6px 10px;font-size:18px}.plan .gc em{padding:6px 0;font-size:11px}.plan .gc .d{min-height:13cqw;padding:4px}.plan .gc .d u{right:1.200cqw;bottom:1.200cqw}.plan .gc .d u i{width:4.800cqw;height:4.800cqw}.plan .gc .d u i+i{margin-left:-1.900cqw}
.plan .sem{min-height:50cqw}.plan .sem h2{font-size:20cqw}.plan .sem .tx{margin-left:-3cqw}.plan .sem .rd{gap:2cqw;margin-top:3cqw;flex-wrap:wrap}.plan .sem .rd img{width:9.500cqw!important;height:9.500cqw!important}.plan .sem .rd span{margin-left:5cqw;flex:1 0 100%}
.plan .vid,.plan .carp.uno{grid-template-columns:minmax(0,1fr)}.plan .pz .iz{padding:9cqw 0 7cqw 11cqw}.plan .pz .iz:before{left:0;top:0;bottom:12cqw;width:38cqw}.plan .pz .iz .tf{width:62cqw}.plan .pz .nu{width:13cqw;height:13cqw;font-size:7cqw;left:-6cqw;top:-2cqw}.plan .pz .di{font-size:max(16px,4.400cqw);padding:2cqw 4cqw 2cqw 6.500cqw;margin-left:-3cqw}
.plan .pz .de,.plan .carp.uno .de{padding:0 5cqw 9cqw}.plan .pz h3,.plan .carp.uno h3{font-size:16cqw}.plan .pz .ti2,.plan .carp.uno .ti2{margin-top:3.500cqw}.plan .pz .co{margin-top:3cqw}.plan .bo .b{flex:1 1 40%;padding:0 12px}.plan .ve{flex:0 0 auto;margin-right:40%}
.plan .carp{padding:10cqw 0 9cqw}.plan .carp h3{font-size:15cqw;padding:0 5cqw}.plan .car{gap:3cqw;margin-top:6cqw;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 5cqw 3cqw;scrollbar-width:none}.plan .car button{flex:0 0 58cqw;max-width:none;scroll-snap-align:center}.plan .car .im{border-radius:2.500cqw}.plan .car .n{width:7cqw;height:7cqw;font-size:3.400cqw;margin-top:3cqw}.plan .carp .de{padding:4cqw 5cqw 0;max-width:none}.plan .carp.uno{padding:0}.plan .carp.uno .iz{padding:9cqw 0 7cqw 11cqw}.plan .carp.uno .iz>button{width:70cqw}
.plan .hin{min-height:52cqw;padding:8cqw 6cqw}.plan .hin h2{font-size:27cqw}.plan .hin p{max-width:none;margin-top:4cqw}.plan .his{padding:10cqw 5cqw 9cqw}.plan .his h2{font-size:12.400cqw;padding:0;white-space:nowrap}.plan .his .rb,.plan .carp .rb{display:none}.plan .fil{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6cqw 4cqw;margin-top:6cqw}.plan .hi{width:auto}.plan .hi .vis{border-radius:2.500cqw}.plan .hi .vis em{left:2cqw;top:2cqw;padding:1.400cqw 2.400cqw;font-size:12.500px}.plan .hi p{margin-top:2cqw;font-size:14px}
.plan .fin{padding:22cqw 5cqw}.plan .fin h2{font-size:34cqw}.plan .fin .ct{display:block;width:26cqw;margin-bottom:8cqw}.plan .fin p{margin-top:6cqw}.plan .fin .bo{margin-top:5cqw}}
@media (prefers-reduced-motion:reduce){.plan *{transition:none!important}}
/* ver en grande */
.plan-g{position:fixed;inset:0;z-index:9999;background:rgba(12,13,16,.96);display:grid;grid-template-rows:auto minmax(0,1fr);font:500 16px/1.4 PlanPop,Poppins,system-ui,sans-serif;color:#fff}.plan-g header{display:flex;align-items:center;justify-content:space-between;padding:12px 16px}.plan-g button{border:0;border-radius:99px;background:rgba(255,255,255,.14);color:#fff;font:inherit;min-height:46px;padding:0 20px;cursor:pointer}.plan-g button:hover{background:rgba(255,255,255,.26)}.plan-g button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.plan-g .r{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;min-height:0}.plan-g .r>div{flex:0 0 100%;scroll-snap-align:center;display:grid;place-items:center;padding:0 12px 20px;min-width:0;min-height:0}.plan-g .r img{max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;min-height:0}.plan-g .r iframe{border:0;border-radius:14px;background:#000;height:100%;aspect-ratio:9/16;max-width:100%}
.plan-g nav{position:absolute;inset:auto 0 28px;display:flex;justify-content:center;gap:10px;pointer-events:none}.plan-g nav button{pointer-events:auto;background:rgba(20,21,25,.86)}`;

  function estilos() { if (document.getElementById('plan-css')) return; const s = document.createElement('style'); s.id = 'plan-css'; s.textContent = CSS; document.head.appendChild(s); }
  const img = (id, w, alt) => idOk(id) ? `<img src="${mini(id, w)}" alt="${h(alt || '')}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '';
  const foto = (c, n) => `<img src="${DIR}${c.k}-${n}.jpg" alt="" ${n === 'portada' ? '' : 'loading="lazy"'}>`;
  const CT = `<img class="ct" src="${DIR}contentive.png" alt="Contentive Studio" loading="lazy">`;

  function estado(p, modo) {
    if (p.st === 'ok') return '<span class="es">Aprobada ✓</span>';
    if (p.st === 'ca') return '<span class="es ca">Recibimos tu pedido. La estamos corrigiendo.</span>';
    if (modo !== 'cliente') return '';
    return `<button type="button" class="b pr" data-pl-ok="${h(p.id)}">Aprobar</button><button type="button" class="b" data-pl-ca="${h(p.id)}">Pedir un cambio</button>`;
  }
  const texto = (p, h3) => { const red = redes([p]), hh = /^\d{1,2}:\d{2}/.test(p.h || '') ? ', ' + p.h + ' h' : ''; return `${h3}<p class="ti2">${h(titulo(p.t))}</p><p class="me">${h(TIPO[p.tp] || 'Pieza')}${red.length ? ' para ' + h(lista(red)) : ''}${fOk(p.f) ? '. ' + h(DIA[D(p.f).getDay()]) + '&nbsp;' + (+p.f.slice(8)) + h(hh) : ''}</p>${p.c || p.ht ? `<div class="co">${h(p.c || '')}${etiq(p.c, p.ht) ? `<small>${h(p.ht)}</small>` : ''}</div>` : ''}`; };
  function pieza(p, i, modo) {
    const im = (p.im || []).map(idOk).filter(Boolean), v = idOk(p.v), nu = `<span class="nu lg">${i + 1}</span>`, fe = fOk(p.f) ? `<span class="di">${h(dm(p.f))}</span>` : '', id = `id="plz-${h(p.id)}"`, bo = `<div data-pl-bo="${h(p.id)}">${estado(p, modo)}</div>`;
    if (!v && im.length > 1) return `<article class="pa pz carp" ${id}>${RIZO_B}${CT}<h3>${h([dm(p.f), TIPO[p.tp] || 'Carrusel'].filter(Boolean).join(' · '))}</h3><div class="car">${im.map((x, k) => `<button type="button" data-pl-gr="${k}" aria-label="Ver en grande la imagen ${k + 1}"><span class="im">${img(x, 720, titulo(p.t) + ', imagen ' + (k + 1))}</span><span class="n">${k + 1}</span></button>`).join('')}</div><div class="de">${texto(p, '')}<div class="bo">${bo}</div></div></article>`;
    if (!v && im.length && ['banner', 'ml', 'post'].includes(p.tp)) return `<article class="pa pz carp uno" ${id}>${CT}<div class="iz"><button type="button" class="car" data-pl-gr="0" aria-label="Ver en grande">${nu}${img(im[0], 1000, titulo(p.t))}${fe}</button></div><div class="de">${texto(p, '<h3>Descripción</h3>')}<div class="bo">${bo}</div></div></article>`;
    const ver = v ? `<button type="button" class="ve" data-pl-ver="${v}">Ver video<span>${PLAY}</span></button>` : '';
    return `<article class="pa pz vid" ${id}>${CT}<div class="iz"><div class="tf">${nu}<div class="ma"><div class="pt"><div class="vis">${img(tapa(p), 720, titulo(p.t))}${LADO}<div class="pie" aria-hidden="true"><i></i><i></i><i></i></div>${v ? `<button type="button" class="pl" data-pl-ver="${v}" aria-label="Ver ${h(titulo(p.t))}"><span>${PLAY}</span></button>` : ''}</div>${BARRA}</div></div>${fe}</div></div><div class="de">${texto(p, '<h3>Descripción</h3>')}<div class="bo">${ver}${bo}</div></div></article>`;
  }
  function calendario(d) {
    const m = d.mes; if (!/^\d{4}-\d{2}$/.test(m)) return '';
    const y = +m.slice(0, 4), mm = +m.slice(5), a = lunes(m + '-01'), fin = new Date(y, mm, 0, 12); let c = '', hay = false;
    for (const x = new Date(a); x <= fin || x.getDay() !== 1; x.setDate(x.getDate() + 1)) {
      const f = iso(x); if (f.slice(0, 7) !== m) { c += `<span class="d fu">${x.getDate()}</span>`; continue; }
      const ps = d.pz.filter(p => p.f === f), hs = (d.hs || []).some(q => q.f === f), pt = ps.length || hs ? `<u>${ps.map(() => '<i class="p1"></i>').join('')}${hs ? '<i class="p2"></i>' : ''}</u>` : ''; hay = hay || hs;
      c += ps.length ? `<a class="d" href="#" data-pl-ir="${h(ps[0].id)}" title="${h(ps.map(p => titulo(p.t)).join(' / '))}">${x.getDate()}${pt}</a>` : `<span class="d">${x.getDate()}${pt}</span>`;
    }
    return `<section class="pa os cal"><div class="ley"><span class="lg"><i class="p1"></i>Posteos</span>${hay ? '<span class="lg"><i class="p2"></i>Historias</span>' : ''}</div><div class="hoj"><b>${h(mesN(m))}</b><div class="gc">${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map(x => `<em><span aria-hidden="true">${x.slice(0, 3)}</span></em>`).join('')}${c}</div></div></section>`;
  }
  function historias(hs) {
    // cada parte es una imagen; las de una misma historia van seguidas y no se cortan entre páginas. Hasta 6 por página, repartidas parejo
    const peso = xs => xs.reduce((n, x) => n + x.length, 0), w = []; let k = '';
    hs.forEach(x => { const s = fOk(x.f) ? iso(lunes(x.f)) : '-', t = x.gs.map((z, n) => Object.assign({}, x, { g: z[0], v: z[1], n, t0: x.t })); if (s !== k) { k = s; w.push([]); } for (let i = 0; i < t.length; i += 6) w[w.length - 1].push(t.slice(i, i + 6)); });
    const g = w.flatMap(x => { const o = [[]]; let q = Math.ceil(peso(x) / 6), falta = peso(x); x.forEach(t => { let u = o[o.length - 1]; const meta = Math.ceil(falta / q); if (u.length && (peso(u) + t.length > 6 || (q > 1 && peso(u) + t.length > meta))) { falta -= peso(u); q = Math.max(1, q - 1); u = []; o.push(u); } u.push(t); }); return o; });
    // semanas cortas seguidas van juntas en la misma página
    const j = []; g.forEach(x => { const u = j[j.length - 1]; if (u && peso(u) + peso(x) <= 6 && x[0][0].f) u.push(...x); else j.push(x.slice()); });
    return `<section class="pa hin os"><h2>Historias</h2><p>Acompañan las publicaciones durante el mes. La música se suma directo en Instagram al publicarlas.</p></section>` + j.map(x => x.flat()).map(x => { const a = dm(x[0].f), b = dm(x[x.length - 1].f); return `<section class="pa his">${RIZO_B}${CT}<h2>Historias${a ? ' · ' + a + (a !== b ? ' al ' + b : '') : ''}</h2><div class="fil">${x.map(q => { const id = idOk(q.g); return `<div class="hi"><div class="vis">${img(id, 480, q.t)}<button type="button" class="pl" data-pl-hi="${id}" data-pl-gs="${h(q.gs.map(z => z[0] + '|' + (z[1] ? 1 : 0)).join(','))}" data-v="${q.v ? 1 : ''}" aria-label="Ver ${h(q.t || 'historia')}${q.gs.length > 1 ? ', parte ' + (q.n + 1) + ' de ' + q.gs.length : ''}">${q.v ? `<span>${PLAY}</span>` : ''}</button>${q.gs.length > 1 ? `<em>${q.n + 1} de ${q.gs.length}</em>` : ''}</div><p>${q.n ? '' : `<b>${h(dm(q.f))}</b> ${h(titulo(q.t))}${sticker(q.s) ? `<br>${h(sticker(q.s))}` : ''}`}</p></div>`; }).join('')}</div></section>`; }).join('');
  }
  function html(d, o) {
    estilos(); o = o || {}; const modo = o.modo || 'previa', pz = (d.pz || []).slice().sort((a, b) => ((a.f || '9') + (a.h || '')) < ((b.f || '9') + (b.h || '')) ? -1 : 1), hs = (d.hs || []).map((x, i) => Object.assign({}, x, { gs: (x.gs || [[x.g, x.v]]).filter(z => idOk(z[0])), i })).filter(x => x.gs.length).sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : a.i - b.i), c = cuenta(d.cli); d = Object.assign({}, d, { pz, hs });
    const cnt = [0, 0, 0]; pz.forEach(p => { cnt[['reel', 'video_ia', 'youtube', 'video_cliente'].includes(p.tp) ? 0 : p.tp === 'carrusel' ? 1 : 2]++; });
    const que = lista([[cnt[0], 'video', 'videos'], [cnt[1], 'carrusel', 'carruseles'], [cnt[2], 'diseño', 'diseños']].filter(x => x[0]).map(x => x[0] + ' ' + (x[0] === 1 ? x[1] : x[2]))), rr = redes(pz), dh = new Set(hs.map(x => x.f)).size;
    const port = [...new Set(pz.map(tapa).filter(Boolean))], tit = d.nom ? d.nom.charAt(0).toUpperCase() + d.nom.slice(1) : mesN(d.mes);
    const fe = pz.filter(alCliente), pags = []; for (let i = 0; i < fe.length; i += 9) pags.push(fe.slice(i, i + 9));
    const sems = [...new Set(pz.filter(p => fOk(p.f)).map(p => iso(lunes(p.f))))], conSem = sems.length > 1 && pz.length >= sems.length * 2; let sem = '';
    const lis = pz.map((p, i) => { let s = ''; if (conSem && fOk(p.f)) { const k = iso(lunes(p.f)); if (k !== sem) { sem = k; const xs = pz.filter(q => fOk(q.f) && iso(lunes(q.f)) === k), a = dm(xs[0].f), b = dm(xs[xs.length - 1].f), r = [...new Set(xs.flatMap(q => q.r || []))]; s = `<section class="pa sem"><div class="fo">${c.k ? foto(c, c.se ? 'semana' : 'mes') : img(tapa(xs[0]), 1000)}</div><div class="tx"><h2>Semana ${sems.indexOf(k) + 1}</h2><div class="rd">${['ig', 'tt'].filter(x => r.includes(x)).map(x => `<img src="${DIR}red-${x}.png" alt="${RED[x]}" loading="lazy">`).join('')}<span>${a === b ? a : 'Del ' + a + ' al ' + b}</span></div></div></section>`; } } return s + pieza(p, i, modo); }).join('');
    const pend = pz.filter(p => !p.st).length, un = cnt[0] && !cnt[1] && !cnt[2] ? ['el video', 'los ' + pend + ' videos'] : ['la publicación', 'las ' + pend + ' publicaciones'];
    return `<div class="plan" data-plan="${h(modo)}" style="--b1:${c.b[0]};--b2:${c.b[1]};--tb:${c.tb};--p1:${c.p[0]};--p2:${c.p[1]}">${o.aviso ? `<div class="avi">${h(o.aviso)}</div>` : ''}
    <section class="pa por">${RIZO_A}<div class="fo">${c.k ? foto(c, 'portada') : img(port[0], 1200)}</div><div class="bn"></div><div class="tx"><h1>Plan de<br>contenidos</h1><span class="ci" style="--l:${(d.cli + ' - ' + tit).length}">${h(d.cli)}${tit ? ' - ' + h(tit) : ''}</span></div><div class="lo"><img src="${DIR}contentive.png" alt="Contentive Studio">${c.k ? `<img src="${DIR}${c.k}-logo.png" alt="${h(d.cli)}">` : ''}</div></section>
    <section class="pa men">${CT}<div class="ar"><h2>Contenido<br>${d.mes ? 'mensual' : 'del plan'}</h2><ul><li>${CHECK}<span>Publicaciones: ${h(que)}${rr.length ? ' para ' + h(lista(rr)) : ''}.</span></li>${hs.length ? `<li>${CHECK}<span>Historias: ${hs.length}${dh > 1 ? ', en ' + dh + ' días del mes' : ''}.</span></li>` : ''}</ul></div><div class="ti">${c.k ? foto(c, 'mes') : port.slice(0, 6).map(x => img(x, 720)).join('')}</div></section>
    ${pags.map(t => { const n = t.filter(p => fOk(p.f)), hue = (3 - t.length % 3) % 3; return `<section class="pa fee"><div class="so"><i></i></div><h2>Vista del feed</h2><p class="fr">${n.length > 1 ? `Del ${dm(n[0].f)} al ${dm(n[n.length - 1].f)}. ` : ''}Así se va a ver el perfil. Toca una publicación para ir directo a ella.</p><div class="tf"><div class="ma"><div class="pt"><div class="mu"></div><div class="gri">${'<i></i>'.repeat(hue)}${t.slice().reverse().map(p => `<a href="#" data-pl-ir="${h(p.id)}" aria-label="${h(titulo(p.t))}"><span>${h(titulo(p.t))}</span>${img(tapa(p), 480)}${idOk(p.v) ? PLAY : ''}</a>`).join('')}</div></div></div></div>${CT}</section>`; }).join('')}
    ${calendario(d)}${lis}${hs.length ? historias(hs) : ''}
    <section class="pa fin">${RIZO_A}${RIZO_B}${CT}<h2><span class="ab">¡</span>Muchas<br>gracias!</h2>${modo === 'cliente' ? `<p data-pl-res>${pend ? 'Con tu aprobación empezamos a programar las publicaciones.' : 'Ya nos respondiste todo. Nos ocupamos del resto.'}</p>${pend ? `<div class="bo" data-pl-fin><button type="button" class="b pr" data-pl-todo>Aprobar ${pend === 1 ? un[0] : un[1]}</button></div>` : ''}` : ''}</section></div>`;
  }
  /* Ver en grande: imágenes de un carrusel, un diseño o una historia */
  function grande(xs, i) {
    const o = document.createElement('div'); o.className = 'plan-g'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Ver en grande');
    o.innerHTML = `<header><span></span><button type="button" data-x>Cerrar</button></header><div class="r">${xs.map(x => `<div>${x.v ? `<iframe src="https://drive.google.com/file/d/${x.id}/preview" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe>` : `<img src="${mini(x.id, 1600)}" alt="${h(x.t || '')}" referrerpolicy="no-referrer">`}</div>`).join('')}</div>${xs.length > 1 ? '<nav><button type="button" data-a>Anterior</button><button type="button" data-s>Siguiente</button></nav>' : ''}`;
    const antes = document.activeElement, r = o.querySelector('.r'), n = () => Math.round(r.scrollLeft / Math.max(1, r.clientWidth)), pinta = () => { o.querySelector('header span').textContent = xs.length > 1 ? (n() + 1) + ' de ' + xs.length : ''; }, va = k => r.scrollTo({ left: Math.max(0, Math.min(xs.length - 1, k)) * r.clientWidth, behavior: 'smooth' });
    const cierra = () => { o.remove(); document.removeEventListener('keydown', tecla, true); if (antes && antes.focus) antes.focus({ preventScroll: true }); }, tecla = e => { if (e.key === 'Escape') { e.stopPropagation(); cierra(); } else if (e.key === 'ArrowRight') va(n() + 1); else if (e.key === 'ArrowLeft') va(n() - 1); };
    o.addEventListener('click', e => { if (e.target.closest('[data-x]') || e.target.parentNode === r) cierra(); else if (e.target.closest('[data-s]')) va(n() + 1); else if (e.target.closest('[data-a]')) va(n() - 1); });
    r.addEventListener('scroll', pinta, { passive: true }); document.addEventListener('keydown', tecla, true); document.body.appendChild(o); r.scrollLeft = i * r.clientWidth; pinta(); o.querySelector('[data-x]').focus();
  }
  /* Eventos del plan: el que lo muestra dice qué pasa al aprobar */
  function eventos(el, cb) {
    cb = cb || {}; const suave = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-pl-ver],[data-pl-ir],[data-pl-ok],[data-pl-ca],[data-pl-todo],[data-pl-gr],[data-pl-hi]'); if (!t || !el.contains(t)) return; const x = t.dataset;
      if (x.plVer !== undefined) { const id = idOk(x.plVer), c = t.closest('.pz') && t.closest('.pz').querySelector('.vis'); if (!id || !c) return; el.querySelectorAll('iframe[data-pl-f]').forEach(f => f.remove()); const f = document.createElement('iframe'); f.dataset.plF = '1'; f.src = 'https://drive.google.com/file/d/' + id + '/preview'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true; f.title = 'Video'; c.appendChild(f); if (t.classList.contains('ve')) { const q = c.getBoundingClientRect(); if (q.top < 0 || q.bottom > innerHeight) c.scrollIntoView({ behavior: suave(), block: 'center' }); } return; }
      if (x.plGr !== undefined) { const p = t.closest('.pz'), xs = [...p.querySelectorAll('[data-pl-gr] img')].map(m => ({ id: (m.src.match(/[?&]id=([\w-]+)/) || [])[1], t: m.alt })).filter(m => idOk(m.id)); if (xs.length) grande(xs, Math.min(+x.plGr || 0, xs.length - 1)); return; }
      if (x.plHi !== undefined) { const L = String(x.plGs || '').split(',').map(z => z.split('|')).filter(z => idOk(z[0])).map(z => ({ id: z[0], v: z[1] === '1' })); if (idOk(x.plHi)) grande(L.length ? L : [{ id: x.plHi, v: x.v === '1' }], Math.max(0, L.findIndex(z => z.id === x.plHi))); return; }
      if (x.plIr !== undefined) { e.preventDefault(); const d = document.getElementById('plz-' + x.plIr); if (d) d.scrollIntoView({ behavior: suave(), block: 'start' }); return; }
      if (x.plOk !== undefined && cb.ok) return cb.ok(x.plOk, t);
      if (x.plCa !== undefined && cb.cambio) return cb.cambio(x.plCa, t);
      if (x.plTodo !== undefined && cb.todo) return cb.todo(t);
    });
  }
  const esc = s => window.CSS && window.CSS.escape ? window.CSS.escape(s) : String(s).replace(/["\\]/g, '');
  function marca(el, id, st) { const b = el.querySelector('[data-pl-bo="' + esc(id) + '"]'); if (b) b.innerHTML = estado({ id, st }, 'cliente'); }
  window.PLAN = { html, eventos, marca, estilos };
})();
