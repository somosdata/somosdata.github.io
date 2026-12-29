{
const $ = s => document.querySelector(s), V = $('#vista'), D = $('#dlg');
let ses, L = [], cfg = {}, filtro = 'curso', q = '', tToast, reloj;
const aviso = t => { const e = $('#toast'); e.textContent = t; (D.open ? D : document.body).append(e); e.hidden = false; clearTimeout(tToast); tToast = setTimeout(() => e.hidden = true, 5000); };
const ls = (v) => { try { v === undefined ? 0 : v ? localStorage.setItem('altas-sesion', JSON.stringify(v)) : localStorage.removeItem('altas-sesion'); return JSON.parse(localStorage.getItem('altas-sesion')); } catch { return ses; } };

// Sesión
async function auth(tipo, cuerpo) {
  const x = await fetch(API + '/auth/v1/token?grant_type=' + tipo, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  const j = await x.json().catch(() => ({}));
  if (!x.ok) throw Object.assign(new Error(j.error_code || j.msg || 'Error'), { estado: x.status });
  ses = { a: j.access_token, r: j.refresh_token, v: Date.now() + (j.expires_in - 60) * 1000, email: j.user?.email }; ls(ses);
}
let renovando;
async function api(ruta, o = {}) {
  if (Date.now() > ses.v) {
    renovando ||= (async () => { const otra = ls(); if (otra && otra.v > Date.now()) ses = otra; else await auth('refresh_token', { refresh_token: ses.r }); })().finally(() => renovando = 0);
    try { await renovando; } catch (e) { if (e.estado) { salir(); } throw e; }
  }
  const x = await fetch(API + ruta, { ...o, headers: { apikey: CLAVE, Authorization: 'Bearer ' + ses.a, 'Content-Type': 'application/json', ...o.headers }, body: o.body && JSON.stringify(o.body) });
  if (x.status === 401) { salir(); throw new Error('La sesión venció'); }
  if (!x.ok) throw new Error((await x.json().catch(() => ({}))).message || 'No se pudo guardar');
  return x.status === 204 ? null : x.json();
}
const RT = '/rest/v1/alta_clientes';
async function cambiar(c, datos) { const [n] = await api(`${RT}?id=eq.${c.id}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: datos }); if (!n) throw new Error('Ese cliente ya no está'); return poner(n); }
const poner = n => { n.llamada_hora = n.llamada_hora?.slice(0, 5) || null; const i = L.findIndex(x => x.id === n.id); i < 0 ? L.push(n) : L[i] = n; return n; };
async function cargar() {
  const [l, k, e] = await Promise.all([api(RT + '?select=*&order=creado.desc'), api('/rest/v1/alta_config?select=datos'), api('/rest/v1/alta_equipo?select=email&limit=1')]);
  if (!e.length) { ls(null); ses = null; return ingreso('Ese usuario no tiene permiso para ver las altas.'); }
  L = []; l.forEach(poner); cfg = k[0]?.datos || {}; return true;
}
function salir() { const s = ses; ses = null; ls(null); clearInterval(reloj); if (D.open) D.close(); if (s) fetch(API + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: CLAVE, Authorization: 'Bearer ' + s.a } }).catch(() => {}); ingreso(); }
function ingreso(error) {
  $('#menu').hidden = $('#avisos').hidden = true;
  V.innerHTML = `<form class="ing" id="ing"><h1>Altas de clientes</h1><label>Email<input id="email" type="email" autocomplete="username" required></label><label>Contraseña<input id="clave" type="password" autocomplete="current-password" required></label><button class="pri">Entrar</button><p class="err" role="alert">${esc(error || '')}</p></form>`;
}
async function entrar() {
  if (!await cargar()) return;
  $('#menu').hidden = false; ver(); clearInterval(reloj);
  reloj = setInterval(refrescar, 30000);
}
async function refrescar() { if (!ses || document.hidden || D.open || V.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; try { if (await cargar()) ver(true); } catch {} }
document.addEventListener('visibilitychange', refrescar);

// Mensajes
const url = c => new URL('../#' + c.token, location.href.split('#')[0]).href;
const nombre = c => (c.contacto || '').trim().split(/\s+/)[0], hola = c => `¡Hola${nombre(c) ? ', ' + nombre(c) : ''}!`;
const llamada = c => c.llamada_fecha ? `${dia(c.llamada_fecha)}${c.llamada_hora ? ' a las ' + c.llamada_hora : ''}` : '';
const msgBienvenida = c => `${hola(c)} Ya está todo listo para arrancar con ${c.marca}, y nos pone muy contentos.\n\nEn este enlace tenés los pasos de las primeras dos semanas y el formulario para conocer bien la marca:\n${url(c)}\n\nLleva unos 20 minutos, se guarda solo y lo podés hacer por partes. Si algo no lo tenés a mano, marcá «Lo vemos en la llamada»${c.llamada_fecha ? ` y lo charlamos el ${llamada(c)}` : ''}.`;
function msgRecordatorio(c) {
  const a = avance(c), p = a.l.filter(x => x.e === 'pendiente'), ay = p.filter(x => x.ayuda), f = p.filter(x => !x.ayuda), ll = a.l.filter(x => x.e === 'llamada'), i = x => x.it.t;
  const lista = l => l.map(x => '• ' + i(x) + (x.nota === 'A medias' ? ' (quedó a medias)' : '')).join('\n'), t = [];
  if (!a.hechos) t.push(`${hola(c)} ¿Cómo va? Para preparar bien el arranque de ${c.marca} necesitamos que completes el formulario. Lleva unos 20 minutos y lo podés hacer por partes.`);
  else if (!f.length && !ay.length) t.push(`${hola(c)} Ya tenemos todo lo que necesitábamos de ${c.marca}. ¡Gracias!`);
  else t.push(`${hola(c)} ¿Cómo va? Ya recibimos ${a.hechos} de las ${a.total} cosas que necesitamos para ${c.marca}, ¡gracias!${f.length ? (f.length === 1 ? ' Nos falta solo esto:' : ' Nos falta:') : ''}`);
  if (a.hechos && f.length) t.push(lista(f));
  if (ay.length) t.push(`Vimos que pediste una mano con esto, así que lo hacemos juntos:\n${lista(ay)}\n¿Qué día te queda cómodo? Son unos minutos.`);
  if (f.length) t.push(`Lo completás desde acá y queda guardado lo que ya cargaste:\n${url(c)}`);
  if (f.length) t.push(`Si algo no lo tenés a mano, marcá «Lo vemos en la llamada»${c.llamada_fecha && c.llamada_fecha >= hoy() ? ` y lo charlamos el ${llamada(c)}` : ''}.`);
  else if (c.llamada_fecha && c.llamada_fecha >= hoy()) t.push(`Nos vemos en la llamada del ${llamada(c)}${ll.length ? ', donde repasamos lo que dejaste marcado' : ''}.`);
  return t.join('\n\n');
}

// Lista
const cuando = s => { const n = Math.round((aFecha(s) - aFecha(hoy())) / 864e5); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : n < 0 ? `hace ${-n} días` : n < 8 ? `en ${n} días` : ''; };
const fechaDe = t => { const d = aTexto(new Date(t)); return cuando(d) || dia(d, { day: 'numeric', month: 'long' }); };
const barra = a => `<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a.pct}" aria-label="Avance"><i style="width:${a.pct}%"></i></div>`;
const situacion = (c, a) => c.archivado ? 'Archivado' : a.hechos === a.total ? 'Completo' : c.actualizado ? `Último cambio ${fechaDe(c.actualizado)}` : c.abierto ? 'Abrió el enlace, todavía no cargó nada' : 'Todavía no abrió el enlace';
function lista() {
  const t = q.trim().toLowerCase(), l = L.map(c => ({ c, a: avance(c) })).filter(({ c, a }) => (filtro === 'archivo') === c.archivado && (filtro !== 'completo' || a.hechos === a.total) && (filtro !== 'curso' || a.hechos < a.total) && (!t || (c.marca + ' ' + c.contacto + ' ' + c.responsable).toLowerCase().includes(t)))
    .sort((x, y) => (x.c.llamada_fecha || '9999').localeCompare(y.c.llamada_fecha || '9999'));
  return l.map(({ c, a }) => { const p = a.l.filter(x => x.e !== 'recibido'); return `<article class="cl"><div><h2><a href="#${c.id}">${esc(c.marca)}</a></h2><p class="soft chico">${esc([c.contacto, c.responsable && 'a cargo de ' + c.responsable].filter(Boolean).join(', '))}</p><p class="soft chico">${situacion(c, a)}</p></div>
    <div>${barra(a)}<p class="chico"><b>${a.hechos} de ${a.total}</b>${p.length ? `<span class="soft">. Falta ${esc(p.slice(0, 3).map(x => x.it.t.toLowerCase()).join(', '))}${p.length > 3 ? ` y ${p.length - 3} más` : ''}</span>` : ''}</p></div>
    <div><p class="soft chico">Llamada de arranque</p><p>${c.llamada_fecha ? `${esc(dia(c.llamada_fecha, { weekday: 'short', day: 'numeric', month: 'short' }))}${c.llamada_hora ? ', ' + esc(c.llamada_hora) : ''}` : '<span style="color:var(--mal)">Sin fecha</span>'}</p></div>
    <div>${a.hechos < a.total && !c.archivado ? `<button data-a="recordar" data-id="${c.id}">Preparar recordatorio</button>` : `<a class="btn" href="#${c.id}">Ver ficha</a>`}</div></article>`; }).join('') || `<p class="soft" style="padding-block:24px">${t ? 'No hay clientes con ese nombre.' : { curso: 'No hay altas en curso.', completo: 'Todavía no hay altas completas.', archivo: 'No hay altas archivadas.' }[filtro]}</p>`;
}
function inicio() {
  if (!L.length) { V.innerHTML = '<div class="pag"><div class="vacio"><h1>Cargá tu primer cliente</h1><p>Elegís los servicios que contrató y te queda un enlace para mandarle por WhatsApp. Lo que complete aparece acá.</p><button class="pri" data-a="nuevo">Nuevo cliente</button></div></div>'; return; }
  V.innerHTML = `<div class="pag"><h1 class="sr">Altas de clientes</h1><div class="filtros"><label><span class="sr">Buscar</span><input id="q" type="search" placeholder="Buscar cliente" value="${esc(q)}"></label><label><span class="sr">Mostrar</span><select id="fil">${[['curso', 'En curso'], ['completo', 'Completos'], ['archivo', 'Archivados']].map(([v, t]) => `<option value="${v}" ${v === filtro ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div><div id="lista">${lista()}</div></div>`;
}
function avisos() {
  const h = L.filter(c => !c.archivado && c.llamada_fecha && ['hoy', 'mañana'].includes(cuando(c.llamada_fecha)));
  $('#avisos').hidden = !h.length;
  $('#avisos').innerHTML = `<p class="band">${h.map(c => `Llamada con <a href="#${c.id}">${esc(c.marca)}</a> ${cuando(c.llamada_fecha)}${c.llamada_hora ? ' a las ' + esc(c.llamada_hora) : ''}`).join('. ')}.</p>`;
}

// Ficha
const NOM = { lun: 'Lunes', mar: 'Martes', mie: 'Miércoles', jue: 'Jueves', vie: 'Viernes', sab: 'Sábado', dom: 'Domingo' };
function texto(f, c) { // respuesta como texto plano
  const v = c.respuestas[f.k];
  if (f.t === 'archivos') return c.archivos.filter(a => a.campo === f.k).map(a => a.nombre).join('\n');
  if (vacio(v)) return '';
  if (f.t === 'filas') return v.filter(r => !vacio(r)).map(r => r.filter(x => !vacio(x)).join(f.c.length === 2 ? '\n' : ' · ')).join(f.c.length === 2 ? '\n\n' : '\n');
  if (f.t === 'horario') return Object.keys(NOM).filter(d => v[d]?.t).map(d => `${NOM[d]}: ${v[d].t === 'cerrado' ? 'cerrado' : v[d].t === '24' ? '24 horas' : [[v[d].h[0], v[d].h[1]], [v[d].h[2], v[d].h[3]]].filter(p => p[0] || p[1]).map(p => `${p[0] || '?'} a ${p[1] || '?'}`).join(' y ')}`).join('\n');
  return Array.isArray(v) ? v.filter(x => !vacio(x)).join(', ') : String(v);
}
function valor(f, c) {
  if (f.t === 'archivos') return c.archivos.filter(a => a.campo === f.k).map(a => `<button class="txt" data-a="abrir" data-r="${esc(a.ruta)}">${esc(a.nombre)}</button>`).join('<br>');
  if (f.t === 'colores') return (c.respuestas[f.k] || []).filter(x => !vacio(x)).map(x => `<span style="margin-right:14px;white-space:nowrap">${/^#[0-9a-f]{6}$/i.test(x) ? `<i class="mu" style="background:${x}"></i>` : ''}${esc(x)}</span>`).join('');
  const t = texto(f, c); return enlace(t) && !/\s/.test(t) ? `<a href="${esc(t)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t);
}
const datos = (it, c) => { const h = it.campos.filter(f => visible(f, c.respuestas)).map(f => [f, valor(f, c)]).filter(x => x[1]); return h.length ? `<dl>${h.map(([f, v]) => `<div><dt>${esc(f.l)}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''; };
function ficha(c) {
  const a = avance(c), todos = secciones(c.servicios).flatMap(s => s.items), P = a.l.filter(x => x.e === 'pendiente'), LL = a.l.filter(x => x.e === 'llamada'), R = a.l.filter(x => x.e === 'recibido'), N = todos.filter(i => estado(i, c).e === 'no');
  const man = (it, v, t) => `<button class="txt" data-a="marcar" data-it="${it.id}" data-v="${v}">${t}</button>`, D10 = habiles(c.inicio, 10), link = enlace(c.llamada_link), cal = gcal(c);
  const pend = x => `<div class="it"><div><b>${esc(x.it.t)}</b>${x.nota && x.e !== 'llamada' ? `<span class="et ${x.ayuda ? 'av' : ''}">${x.nota}</span>` : ''}</div><div class="m">${man(x.it, 'ok', 'Ya lo tengo')}${man(x.it, 'no', 'No corresponde')}</div>${datos(x.it, c)}</div>`;
  const rec = x => { const m = c.manual[x.it.id] === 'ok'; return `<div class="it"><div><b>${esc(x.it.t)}</b>${x.nota ? `<span class="et av">${x.nota}</span>` : ''}${m ? '<span class="et">Marcado por el equipo</span>' : ''}</div><div class="m">${m ? man(x.it, '', 'Deshacer') : x.rev || x.nota ? man(x.it, 'ok', x.rev ? 'Comprobado' : 'Resuelto') : ''}</div>${datos(x.it, c)}</div>`; };
  V.innerHTML = `<div class="pag"><p style="margin-bottom:10px"><a href="#">Todos los clientes</a></p><div class="cabe"><div><h1>${esc(c.marca)}</h1><p class="soft">${situacion(c, a)}${c.recordado ? `. Último recordatorio ${fechaDe(c.recordado)}` : ''}${c.enviado ? `. Envió el formulario ${fechaDe(c.enviado)}` : ''}</p></div><div class="acc"><button data-a="copiar" data-id="${c.id}">Copiar enlace</button><a class="btn" href="${esc(url(c))}" target="_blank" rel="noopener">Ver como el cliente</a>${P.length ? `<button class="pri" data-a="recordar" data-id="${c.id}">Preparar recordatorio</button>` : ''}</div></div>
    ${barra(a)}<p style="margin-top:8px"><b>${a.pct} %</b> <span class="soft">${a.hechos} de ${a.total} recibidos</span></p>
    <div class="det"><div>
      ${P.length ? `<section><h2>Pendiente <span class="num">${P.length}</span></h2>${P.map(pend).join('')}</section>` : ''}
      ${LL.length ? `<section><h2>Para ver en la llamada <span class="num">${LL.length}</span></h2>${LL.map(pend).join('')}</section>` : ''}
      <section><div class="fila"><h2>Recibido <span class="num">${R.length}</span></h2>${R.length ? `<button class="txt" data-a="respuestas" data-id="${c.id}">Copiar todas las respuestas</button>` : ''}</div>${R.map(rec).join('') || '<p class="soft">Lo que complete el cliente aparece acá.</p>'}</section>
      ${N.length ? `<section><h2>No corresponde <span class="num">${N.length}</span></h2>${N.map(it => `<div class="it"><div>${esc(it.t)}</div><div class="m">${man(it, '', 'Volver a pedirlo')}</div></div>`).join('')}</section>` : ''}</div>
    <aside><div class="lla"><p>Llamada de arranque</p>${c.llamada_fecha ? `<span class="num">${esc(dia(c.llamada_fecha))}${c.llamada_hora ? '<br>' + esc(c.llamada_hora) + ' h' : ''}</span>${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">Entrar a la llamada</a><br>` : c.llamada_link ? `<p>${esc(c.llamada_link)}</p>` : ''}${cal ? `<a href="${esc(cal)}" target="_blank" rel="noopener">Sumar a Google Calendar</a>` : ''}` : `<span class="num">Sin fecha</span><p>Lo ideal es entre el ${esc(dia(D10[2]))} y el ${esc(dia(D10[4]))}.</p>`}<br><button data-a="llamada" data-id="${c.id}" style="margin-top:8px">${c.llamada_fecha ? 'Cambiar fecha' : 'Poner fecha'}</button></div>
      <div><dl><div><dt>Contacto</dt><dd>${esc(c.contacto || 'Sin cargar')}${c.whatsapp ? `<br>${wa(c.whatsapp) ? `<a href="https://wa.me/${wa(c.whatsapp)}" target="_blank" rel="noopener">${esc(c.whatsapp)}</a>` : esc(c.whatsapp)}` : ''}</dd></div><div><dt>Servicios</dt><dd>${esc(c.servicios.map(s => SERVICIOS[s]).filter(Boolean).join(', '))}</dd></div><div><dt>Las dos semanas</dt><dd>Del ${esc(dia(D10[0], { day: 'numeric', month: 'long' }))} al ${esc(dia(D10[9], { day: 'numeric', month: 'long' }))}</dd></div>${c.responsable ? `<div><dt>A cargo</dt><dd>${esc(c.responsable)}</dd></div>` : ''}${enlace(c.carpeta) ? `<div><dt>Carpeta</dt><dd><a href="${esc(c.carpeta)}" target="_blank" rel="noopener">Abrir en Drive</a></dd></div>` : ''}${c.notas ? `<div><dt>Notas internas</dt><dd style="white-space:pre-line">${esc(c.notas)}</dd></div>` : ''}</dl><button data-a="editar" data-id="${c.id}" style="margin-top:10px">Editar datos</button></div></aside></div></div>`;
}
function ver(suave) {
  if (!ses) return; const y = scrollY, c = L.find(x => x.id === location.hash.slice(1));
  avisos(); c ? ficha(c) : inicio(); scrollTo(0, suave ? y : 0);
}

// Diálogos
const abrirD = (t, cuerpo, pie, form) => { document.body.append($('#toast')); D.innerHTML = `<form method="dialog" data-f="${form}"><h2 id="dt">${esc(t)}</h2>${cuerpo}<p class="err" role="alert"></p><div class="fin">${pie}</div></form>`; if (!D.open) D.showModal(); };
const ent = (k, l, v, o = '', nota = '', w = '') => `<label class="${w}"><span>${l}</span><input id="d-${k}" name="${k}" value="${esc(v)}" ${o}>${nota ? `<small>${nota}</small>` : ''}</label>`;
const cerrar = '<button type="button" data-a="cerrar">Cancelar</button>';
function dCliente(c) {
  const n = !c; c ||= { marca: '', contacto: '', whatsapp: '', responsable: '', servicios: ['redes', 'grabacion', 'meta'], inicio: hoy(), carpeta: '', notas: '' };
  abrirD(n ? 'Nuevo cliente' : 'Editar datos', `<div class="g">${ent('marca', 'Marca', c.marca, 'required maxlength="120"')}${ent('contacto', 'Nombre del contacto', c.contacto, 'maxlength="120"')}${ent('whatsapp', 'WhatsApp del contacto', c.whatsapp, 'type="tel" placeholder="343 555 0123"')}<label><span>A cargo</span><input id="d-responsable" name="responsable" list="socios" value="${esc(c.responsable)}" maxlength="60"><datalist id="socios"><option>Lucho<option>Nico<option>Arman</datalist></label>
    <fieldset class="w"><legend>Servicios contratados</legend><div class="chips">${Object.entries(SERVICIOS).map(([k, t]) => `<label><input type="checkbox" name="servicios" value="${k}" id="s-${k}" ${c.servicios.includes(k) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div><small>El formulario le pide solo lo que hace falta para estos servicios.</small></fieldset>
    ${ent('inicio', 'Primer día', c.inicio, 'type="date" required', 'Desde acá se cuentan las dos semanas.')}${n ? ent('llamada_fecha', 'Llamada de arranque', '', 'type="date"') + ent('llamada_hora', 'Hora', '', 'type="time"') + ent('llamada_link', 'Lugar o enlace', '', 'placeholder="https://meet.google.com/…"') : ''}
    ${ent('carpeta', 'Carpeta compartida de Drive', c.carpeta, 'placeholder="https://drive.google.com/…"', 'La que ve el cliente (00).', 'w')}<label class="w"><span>Notas internas</span><textarea name="notas" id="d-notas">${esc(c.notas)}</textarea><small>El cliente no las ve.</small></label></div>`,
    `${n ? '' : `<button type="button" class="txt izq" data-a="archivar" data-id="${c.id}">${c.archivado ? 'Reactivar' : 'Archivar'}</button><button type="button" class="txt borr izq" data-a="borrar" data-id="${c.id}">Eliminar</button>`}${cerrar}<button class="pri">${n ? 'Crear y preparar mensaje' : 'Guardar'}</button>`, 'cliente'); D.dataset.id = c.id || '';
  if (n) $('#d-marca').focus();
}
function dLlamada(c) { abrirD('Llamada de arranque', `<p class="soft" style="margin-top:6px">El cliente la ve en su pantalla de bienvenida.</p><div class="g">${ent('llamada_fecha', 'Fecha', c.llamada_fecha || habiles(c.inicio, 5)[3], 'type="date" required')}${ent('llamada_hora', 'Hora', c.llamada_hora, 'type="time" required')}${ent('llamada_link', 'Lugar o enlace', c.llamada_link, 'placeholder="https://meet.google.com/… o la dirección"', '', 'w')}</div>`, `${c.llamada_fecha ? '<button type="button" class="txt izq" data-a="sinllamada">Quitar la fecha</button>' : ''}${cerrar}<button class="pri">Guardar</button>`, 'llamada'); D.dataset.id = c.id; }
function dMensaje(c, tipo) {
  const n = wa(c.whatsapp); D.dataset.id = c.id; D.dataset.tipo = tipo;
  abrirD(tipo === 'recordatorio' ? `Recordatorio para ${c.marca}` : `Mensaje de bienvenida para ${c.marca}`, `<p class="soft" style="margin:6px 0 12px">${n ? 'Podés cambiarlo antes de mandarlo.' : 'Sin un WhatsApp válido cargado, copialo y mandalo a mano.'}</p><label><span class="sr">Mensaje</span><textarea id="msj" rows="15">${esc(tipo === 'recordatorio' ? msgRecordatorio(c) : msgBienvenida(c))}</textarea></label>`,
    `<button type="button" data-a="cerrar">Cerrar</button><button type="button" ${n ? '' : 'class="pri"'} data-a="copiarmsj">Copiar</button>${n ? '<button type="button" class="pri" data-a="mandar">Abrir en WhatsApp</button>' : ''}`, 'mensaje');
}
function dConfig() { abrirD('Datos de la agencia', `<p class="soft" style="margin-top:6px">Aparecen en las instrucciones que ve el cliente.</p><div class="g">${ent('portafolio', 'Identificador del portafolio de Meta', cfg.portafolio, 'inputmode="numeric"', 'En Meta Business: Configuración, Información del negocio.', 'w')}${ent('email', 'Email para recibir accesos', cfg.email, 'type="email"', 'Para Google, calendarios y webs. Conviene que sea el de la agencia.', 'w')}${ent('whatsapp', 'WhatsApp de la agencia', cfg.whatsapp, 'type="tel"')}${ent('horario', 'Horario de atención', cfg.horario, 'placeholder="Lunes a viernes de 9 a 18"')}</div>`, `${cerrar}<button class="pri">Guardar</button>`, 'config'); }
async function copiar(t, ok) { try { await navigator.clipboard.writeText(t); aviso(ok); return true; } catch { aviso('El navegador no dejó copiar. Seleccioná el texto y copialo a mano.'); } }
const recordado = async c => { if (D.dataset.tipo === 'recordatorio') { try { await cambiar(c, { recordado: new Date().toISOString() }); ver(true); } catch {} } };

document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('.pri'), x = Object.fromEntries(new FormData(f)), err = f.querySelector('.err');
  if (b.disabled) return; b.disabled = true; err.textContent = '';
  try {
    if (f.id === 'ing') {
      try { await auth('password', { email: $('#email').value.trim(), password: $('#clave').value }); } catch (z) { throw new Error(z.estado === 400 ? 'El email o la contraseña no coinciden.' : z.estado === 429 ? 'Hubo muchos intentos. Esperá unos minutos.' : 'No pudimos conectarnos. Probá de nuevo.'); }
      return await entrar();
    }
    const c = L.find(z => z.id === D.dataset.id);
    if (f.dataset.f === 'cliente') {
      x.servicios = [...f.querySelectorAll('[name=servicios]:checked')].map(i => i.value);
      if (!x.marca.trim()) throw new Error('Falta el nombre de la marca.');
      if (!x.servicios.length) throw new Error('Elegí al menos un servicio.');
      if (x.carpeta && !enlace(x.carpeta)) throw new Error('El enlace de la carpeta tiene que empezar con https://');
      for (const k of ['llamada_fecha', 'llamada_hora']) if (x[k] === '') x[k] = null;
      if (c) { await cambiar(c, x); D.close(); } else { const [n] = await api(RT, { method: 'POST', headers: { Prefer: 'return=representation' }, body: x }); poner(n); location.hash = n.id; dMensaje(n, 'bienvenida'); }
    } else if (f.dataset.f === 'llamada') { await cambiar(c, x); D.close(); }
    else if (f.dataset.f === 'config') { const [n] = await api('/rest/v1/alta_config?id=eq.1', { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { datos: { ...cfg, ...x } } }); cfg = n.datos; D.close(); aviso('Guardado'); }
    ver(true);
  } catch (z) { err.textContent = z.message === 'Failed to fetch' ? 'Sin conexión. Probá de nuevo.' : z.message; } finally { b.disabled = false; }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const { a } = b.dataset, c = L.find(x => x.id === (b.dataset.id || (D.open ? D.dataset.id : location.hash.slice(1))));
  try {
    if (a === 'nuevo') dCliente(); if (a === 'editar') dCliente(c); if (a === 'llamada') dLlamada(c); if (a === 'config') dConfig(); if (a === 'salir') salir(); if (a === 'cerrar') D.close();
    if (a === 'recordar') dMensaje(c, 'recordatorio'); if (a === 'copiar') await copiar(url(c), 'Enlace copiado');
    if (a === 'copiarmsj') { if (await copiar($('#msj').value, 'Mensaje copiado')) await recordado(c); }
    if (a === 'mandar') { open(`https://wa.me/${wa(c.whatsapp)}?text=${encodeURIComponent($('#msj').value)}`, '_blank', 'noopener'); await recordado(c); }
    if (a === 'marcar') { b.disabled = true; const m = { ...c.manual }; b.dataset.v ? m[b.dataset.it] = b.dataset.v : delete m[b.dataset.it]; await cambiar(c, { manual: m }); ver(true); }
    if (a === 'sinllamada') { await cambiar(c, { llamada_fecha: null, llamada_hora: null }); D.close(); ver(true); }
    if (a === 'archivar') { await cambiar(c, { archivado: !c.archivado }); D.close(); ver(true); aviso(c.archivado ? 'Reactivado: el enlace vuelve a funcionar' : 'Archivado: el enlace del cliente ya no abre'); }
    if (a === 'borrar') { if (b.dataset.si) { b.disabled = true; const l = await api('/storage/v1/object/list/altas', { method: 'POST', body: { prefix: c.token, limit: 100 } }); if (l.length) await api('/storage/v1/object/altas', { method: 'DELETE', body: { prefixes: l.map(o => c.token + '/' + o.name) } }); await api(`${RT}?id=eq.${c.id}`, { method: 'DELETE' }); L = L.filter(x => x !== c); D.close(); location.hash = ''; ver(); aviso('Eliminado'); } else { b.dataset.si = 1; b.textContent = 'Sí, eliminar todo'; D.querySelector('.err').textContent = 'Se borran las respuestas y los archivos, y no se pueden recuperar.'; } }
    if (a === 'abrir') { const w = open('', '_blank'); try { const r = await api('/storage/v1/object/sign/altas/' + b.dataset.r, { method: 'POST', body: { expiresIn: 300 } }); if (w) { w.opener = null; w.location = API + '/storage/v1' + r.signedURL; } } catch (z) { w?.close(); throw z; } }
    if (a === 'respuestas') await copiar(`${c.marca}\nServicios: ${c.servicios.map(s => SERVICIOS[s]).join(', ')}\n\n` + secciones(c.servicios).map(s => { const t = s.items.map(it => { const l = it.campos.filter(f => visible(f, c.respuestas)).map(f => [f.l, texto(f, c)]).filter(x => x[1]); return l.length ? `${it.t}\n${l.map(([k, v]) => `- ${k}: ${v}`).join('\n')}` : ''; }).filter(Boolean).join('\n\n'); return t && `## ${s.t}\n${t}`; }).filter(Boolean).join('\n\n'), 'Respuestas copiadas');
  } catch (z) { b.disabled = false; aviso(z.message === 'Failed to fetch' ? 'Sin conexión. Probá de nuevo.' : z.message); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; $('#lista').innerHTML = lista(); } });
document.addEventListener('change', e => { if (e.target.id === 'fil') { filtro = e.target.value; $('#lista').innerHTML = lista(); } });
addEventListener('hashchange', () => ver());
$('#logo').innerHTML = LOGO; ses = ls(); ses ? entrar().catch(() => { if (ses) V.innerHTML = '<p class="pag">No pudimos conectarnos. <button class="txt" onclick="location.reload()">Probar de nuevo</button></p>'; }) : ingreso();
}
