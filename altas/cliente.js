{
const $ = s => document.querySelector(s), V = $('#vista'), DIAS = [['lun', 'Lunes'], ['mar', 'Martes'], ['mie', 'Miércoles'], ['jue', 'Jueves'], ['vie', 'Viernes'], ['sab', 'Sábado'], ['dom', 'Domingo']];
let c, token = '', pend = {}, timer, enviando = false, tToast;
const guardadoLocal = (k, v) => { try { v === undefined ? 0 : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; } };
const aviso = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tToast); tToast = setTimeout(() => e.hidden = true, 5000); };
async function rpc(f, cuerpo, extra) {
  const x = await fetch(API + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, ...cuerpo }), ...extra });
  if (!x.ok) throw Object.assign(new Error((await x.json().catch(() => ({}))).message || 'Error'), { estado: x.status });
  return x.json();
}

// Guardado automático: lo que no llegó a la base queda en este dispositivo y se reintenta
const borrador = () => 'alta-' + token;
function cambiar(k, v) { c.respuestas[k] = v; pend[k] = v; guardadoLocal(borrador(), JSON.stringify(pend)); estadoG('Guardando…'); clearTimeout(timer); timer = setTimeout(guardar, 700); }
function estadoG(t, mal) { const g = $('#guardado'); g.textContent = t; g.className = mal ? 'mal' : ''; }
async function guardar(extra) {
  clearTimeout(timer);
  if (enviando || !Object.keys(pend).length) return !enviando;
  const lote = pend; pend = {}; enviando = true;
  try { await rpc('alta_guardar', { r: lote }, extra); enviando = false; }
  catch (e) {
    enviando = false; pend = { ...lote, ...pend };
    if (e.estado && e.estado < 500) estadoG(e.message, 1); else { estadoG('Sin conexión. Lo guardamos apenas vuelva', 1); timer = setTimeout(guardar, 6000); }
    return false;
  }
  if (Object.keys(pend).length) return guardar();
  guardadoLocal(borrador(), null); estadoG('Guardado'); return true;
}
async function vaciar() { for (let i = 0; i < 40 && enviando; i++) await new Promise(r => setTimeout(r, 100)); return guardar(); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardar({ keepalive: true }); });

const nombre = () => (c.contacto || '').trim().split(/\s+/)[0];
const contacto = t => { const n = wa(c.config.whatsapp); return n ? `https://wa.me/${n}?text=${encodeURIComponent(t)}` : ''; };

function bienvenida() {
  const a = avance(c), D = habiles(c.inicio, 10), S = c.servicios, L = c.llamada_fecha, cal = gcal(c), link = enlace(c.llamada_link);
  const corto = s => dia(s, { weekday: 'short' }).replace('.', ''), num = s => aFecha(s).getDate() + '/' + (aFecha(s).getMonth() + 1);
  const semana = (n, i) => `<ol class="dias" aria-label="Días de la semana ${n}">${D.slice(i, i + 5).map(d => `<li class="${d === hoy() ? 'hoy' : ''}">${corto(d)}<b>${num(d)}</b></li>`).join('')}</ol>`;
  const paso = (d, n, cl, t, vos, nos) => { const f = D[d - 1], g = D[d + n - 2]; return `<li class="paso ${cl}" style="--d:${(d - 1) % 5 + 1};--n:${n}"><span class="cu">${n === 1 ? 'Día ' + d : `Del ${num(f)} al ${num(g)}`}</span><h4>${t}</h4><p><b>Vos:</b> ${vos}</p><p><b>Nosotros:</b> ${nos}</p></li>`; };
  V.innerHTML = `<section class="hero"><div class="band"><div><h1>¡Hola${nombre() ? ', ' + esc(nombre()) : ''}! Arrancamos con ${esc(c.marca)}</h1>
    <p>${a.hechos === a.total ? 'Ya tenemos todo lo que necesitábamos. Si algo cambia, lo podés corregir desde acá.' : a.hechos ? `Ya recibimos ${a.hechos} de las ${a.total} cosas que necesitamos. Podés seguir cuando quieras: queda todo guardado.` : 'Para empezar necesitamos conocer tu marca. El formulario lleva unos 20 minutos, se guarda solo y podés hacerlo por partes.'}</p>
    <div class="acc"><a class="btn pri" href="#${token}/${siguiente()}">${a.hechos === a.total ? 'Revisar mis respuestas' : a.hechos ? 'Seguir con el formulario' : 'Completar el formulario'}</a>${enlace(c.carpeta) ? `<a style="color:#6ACDCE" href="${esc(enlace(c.carpeta))}" target="_blank" rel="noopener">Abrir la carpeta compartida</a>` : ''}</div></div>
    <div class="llamada"><p>Llamada de arranque</p>${L ? `<span class="num">${esc(dia(L))}${c.llamada_hora ? '<br>' + esc(c.llamada_hora) + ' h' : ''}</span>${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">Entrar a la llamada</a>` : c.llamada_link ? `<p>${esc(c.llamada_link)}</p>` : ''}${cal ? `<a href="${esc(cal)}" target="_blank" rel="noopener">Sumarla a Google Calendar</a>` : ''}` : `<span class="num">A coordinar</span><p>La hacemos entre el ${esc(dia(D[2]))} y el ${esc(dia(D[4]))}. Te escribimos para elegir el horario.</p>`}</div></div></section>
  <section class="plan band"><h2>Tus primeras dos semanas</h2><p class="soft">En 10 días hábiles tenés la estrategia y el calendario del primer mes.</p>
    <div class="sem"><h3>Semana 1: nos conocemos</h3>${semana(1, 0)}<ol class="pasos">
      ${paso(1, 1, '', 'Bienvenida', 'abrís este enlace.', 'creamos el grupo de WhatsApp y tu carpeta.')}
      ${paso(1, 3, 'b', 'Formulario y accesos', 'completás el formulario y nos das los accesos.', 'comprobamos los accesos y revisamos cómo están hoy tus redes.')}
      ${paso(3, 3, 'c', 'Llamada de arranque' + (L ? ': ' + esc(dia(L)) + (c.llamada_hora ? ', ' + esc(c.llamada_hora) + ' h' : '') : ''), 'traés tus dudas y lo que haya quedado sin responder.', `repasamos objetivos, cómo se aprueban las piezas${S.includes('grabacion') ? ' y las fechas de grabación' : ''}.`)}</ol></div>
    <div class="sem"><h3>Semana 2: queda armado el primer mes</h3>${semana(2, 5)}<ol class="pasos">
      ${paso(6, 3, 'b', 'Estrategia y calendario', 'los mirás con calma y nos decís qué cambiarías.', `te presentamos la estrategia, el calendario del primer mes${S.includes('redes') || S.includes('grabacion') ? ' y los guiones' : ''}.`)}
      ${paso(9, 2, 'c', 'Aprobación', 'nos das el visto bueno.', S.includes('grabacion') ? 'ajustamos lo que haga falta y agendamos la primera jornada de grabación.' : 'ajustamos lo que haga falta y empezamos a producir.')}</ol></div></section>
  <section class="reglas"><ul class="band"><li><b>48 horas hábiles para aprobar</b>Así no se atrasan las publicaciones.</li><li><b>Hasta 2 rondas de cambios</b>Es lo que incluye cada pieza.</li>${c.config.horario ? `<li><b>Te respondemos</b>${esc(c.config.horario)}</li>` : ''}${contacto('') ? `<li><b>¿Alguna duda?</b><a href="${contacto('¡Hola! Tengo una duda sobre el arranque de ' + c.marca)}" target="_blank" rel="noopener">Escribinos por WhatsApp</a></li>` : ''}</ul></section>`;
}
const siguiente = () => (secciones(c.servicios).find(s => s.items.some(i => estado(i, c).e === 'pendiente')) || secciones(c.servicios)[0]).id;

function guia(g) {
  const { email, portafolio } = c.config, cod = (v, q) => v ? `<code>${esc(v)}</code>` : q;
  const id = cod(portafolio, 'el identificador que te pasamos por WhatsApp'), mail = cod(email, 'el email que te pasamos por WhatsApp');
  const T = {
    meta: ['Entrá desde la compu a <a href="https://business.facebook.com/settings" target="_blank" rel="noopener">la configuración de Meta Business</a>.', 'Andá a Usuarios, Socios, y tocá Agregar. Elegí dar acceso a un socio a tus activos.', `Pegá nuestro identificador: ${id}.`, 'Marcá tu página de Facebook y tu cuenta de Instagram, con permiso para contenido, mensajes, anuncios y estadísticas.'],
    ads: ['Es el mismo camino que el de Instagram y Facebook: Usuarios, Socios, Agregar.', `Con nuestro identificador (${id}), marcá también tu cuenta publicitaria, con permiso para administrar campañas.`, 'La cuenta y la tarjeta siguen siendo tuyas: solo nos das permiso para trabajar.'],
    wa: ['Lo hacemos juntos en la llamada, no hace falta que prepares nada.', 'Desde tu teléfono abrís WhatsApp, entrás a Dispositivos vinculados y escaneás el código que te mostramos.', 'Desde ese mismo lugar podés desvincularnos cuando quieras.'],
    google: ['Buscá tu negocio en Google con la sesión iniciada.', 'Abrí el menú de los tres puntos, Configuración del Perfil de Negocio, Personas y acceso.', `Agregá a ${mail} como Administrador.`],
    gads: ['Pasanos el número de 10 dígitos que aparece arriba en tu cuenta de Google Ads.', 'Te va a llegar un pedido de vínculo de nuestra cuenta: lo aceptás y listo.'],
    web: [`Desde el panel de tu web, sumá a ${mail} como usuario o colaborador.`, 'Si tu plataforma no lo permite, marcá «Necesito ayuda» y lo vemos juntos. No nos mandes la contraseña por acá.'],
    calendario: ['Si usás Google Calendar: abrí la configuración del calendario y buscá Compartir con determinadas personas.', `Agregá a ${mail} con permiso para hacer cambios en los eventos.`]
  }[g];
  return `<details class="guia" open><summary>Cómo se hace</summary><ol>${T.map(x => `<li>${x}</li>`).join('')}</ol></details>`;
}

const chips = (f, tipo, v) => `<div class="chips">${f.o.map((o, i) => `<label><input type="${tipo}" name="${f.k}" id="${f.k}-${i}" value="${esc(o)}" ${(tipo === 'radio' ? v === o : (v || []).includes(o)) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>`;
function campo(f) {
  const v = c.respuestas[f.k], l = `<span class="l">${esc(f.l)}${f.op ? ' <small>(opcional)</small>' : ''}</span>`, id = `id="${f.k}" data-k="${f.k}"`;
  const grupo = h => `<fieldset class="campo" data-c="${f.k}"><legend class="l">${esc(f.l)}${f.op ? ' <small>(opcional)</small>' : ''}</legend>${h}</fieldset>`;
  if (f.t === 'area') return `<label class="campo">${l}<textarea ${id} maxlength="6000" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea></label>`;
  if (f.t === 'una') return grupo(chips(f, 'radio', v));
  if (f.t === 'varias') return grupo(chips(f, 'checkbox', v));
  if (f.t === 'filas') {
    const fs = v && v.length ? v : [f.c.map(() => '')];
    return grupo(fs.map((r, i) => `<div class="reg ${f.c.length === 2 ? 'q' : ''}">${f.c.map(([t, area], j) => area ? `<textarea id="${f.k}-${i}-${j}" data-f="${f.k}" data-i="${i}" data-j="${j}" aria-label="${t} ${i + 1}" placeholder="${t}" maxlength="2000">${esc(r[j])}</textarea>` : `<input id="${f.k}-${i}-${j}" data-f="${f.k}" data-i="${i}" data-j="${j}" aria-label="${t} ${i + 1}" placeholder="${t}" maxlength="300" value="${esc(r[j])}">`).join('')}<button type="button" data-a="menos" data-x="${f.k}" data-i="${i}" aria-label="Quitar ${i + 1}">Quitar</button></div>`).join('') + `<button type="button" class="txt" style="margin-top:8px" data-a="mas" data-x="${f.k}">${f.mas}</button>`);
  }
  if (f.t === 'horario') {
    const h = v || {};
    return grupo(DIAS.map(([d, n]) => { const x = h[d] || {}; return `<div class="hor"><span>${n}</span><select id="h-${d}" data-h="${d}" aria-label="${n}">${[['', 'Elegir'], ['corrido', 'Corrido'], ['cortado', 'Cortado'], ['24', '24 horas'], ['cerrado', 'Cerrado']].map(([a, b]) => `<option value="${a}" ${(x.t || '') === a ? 'selected' : ''}>${b}</option>`).join('')}</select><div class="hs">${(x.h || []).map((t, i) => `${i % 2 ? 'a' : i ? 'y de' : ''}<input type="time" id="h-${d}-${i}" data-hd="${d}" data-i="${i}" aria-label="${n}, ${i % 2 ? 'hasta' : 'desde'}" value="${esc(t)}">`).join('')}</div></div>`; }).join('') + '<button type="button" class="txt" style="margin-top:8px" data-a="copiarh">Repetir el lunes de martes a viernes</button>');
  }
  if (f.t === 'colores') return grupo(`<div class="cols">${(v || []).map((x, i) => `<span><input type="color" id="${f.k}-c${i}" data-col="${i}" aria-label="Elegir color ${i + 1}" value="${/^#[0-9a-f]{6}$/i.test(x) ? x : '#cccccc'}"><input id="${f.k}-t${i}" data-col="${i}" aria-label="Código del color ${i + 1}" placeholder="#6ACDCE" maxlength="20" value="${esc(x)}"><button type="button" data-a="menoscol" data-i="${i}" aria-label="Quitar color ${i + 1}">Quitar</button></span>`).join('')}<button type="button" data-a="mascol">Agregar color</button></div>`);
  if (f.t === 'archivos') return grupo(`<ul class="arch">${c.archivos.filter(a => a.campo === f.k).map(a => `<li><span>${esc(a.nombre)} <span class="soft chico">${peso(a.tam)}</span></span><button type="button" class="txt" data-a="quitar" data-r="${esc(a.ruta)}">Quitar</button></li>`).join('')}</ul><label class="subir" style="margin-top:8px"><span>Elegir archivos</span><input type="file" id="${f.k}" data-sube="${f.k}" multiple></label>`);
  return `<label class="campo">${l}<input ${id} type="${f.t === 'tel' ? 'tel' : 'text'}" ${f.t === 'url' ? 'inputmode="url"' : f.modo ? `inputmode="${f.modo}"` : ''} maxlength="500" placeholder="${esc(f.ph || '')}" value="${esc(v)}"></label>`;
}
const peso = b => b > 1e6 ? (b / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const ETQ = { recibido: ['ok', 'Listo'], pendiente: ['', 'Pendiente'], llamada: ['', 'Para la llamada'] };
const etiqueta = it => { const x = estado(it, c), [k, t] = ETQ[x.e] || ['ok', 'No hace falta']; return `<span class="et ${k}">${x.ayuda ? 'Te ayudamos' : x.nota === 'A medias' ? 'A medias' : t}</span>`; };
const item = it => { const r = c.respuestas; return `<section class="item" data-it="${it.id}"><div class="fila"><div><h3>${esc(it.t)}</h3>${it.ayuda ? `<p class="soft">${esc(it.ayuda)}</p>` : ''}</div><span data-et>${etiqueta(it)}</span></div>${it.guia ? guia(it.guia) : ''}${it.campos.filter(f => visible(f, r)).map(campo).join('')}<label class="ll"><input type="checkbox" id="ll_${it.id}" data-ll="${it.id}" ${r['ll_' + it.id] ? 'checked' : ''}>Lo vemos en la llamada</label></section>`; };
let sec;
function formulario(id) {
  const S = secciones(c.servicios), n = S.findIndex(s => s.id === id); sec = S[n];
  V.innerHTML = `<div class="band form"><nav aria-label="Secciones">${S.map(s => `<a href="#${token}/${s.id}" data-s="${s.id}" ${s === sec ? 'aria-current="page"' : ''}></a>`).join('')}</nav>
    <form autocomplete="on" novalidate><h2 tabindex="-1">${esc(sec.t)}</h2><p class="soft" style="margin:6px 0 20px;max-width:60ch">${esc(sec.d)}</p>${sec.items.map(item).join('')}
    <div class="pie">${n ? `<a class="btn" href="#${token}/${S[n - 1].id}">Anterior</a>` : `<a class="btn" href="#${token}">Volver al inicio</a>`}${S[n + 1] ? `<a class="btn pri" href="#${token}/${S[n + 1].id}">Seguir: ${esc(S[n + 1].t)}</a>` : '<button type="button" class="pri" data-a="enviar">Enviar formulario</button>'}</div></form></div>`;
  numeros();
  const act = V.querySelector('nav [aria-current]'); act.parentNode.scrollLeft = act.offsetLeft - 60;
}
function numeros() {
  const a = avance(c);
  V.querySelectorAll('nav [data-s]').forEach(e => { const l = a.l.filter(x => x.s.id === e.dataset.s), h = l.filter(x => x.e === 'recibido').length; e.className = h === l.length ? 'ok' : ''; e.innerHTML = `<span>${esc((l[0] || { s: { t: '' } }).s.t)}</span><span class="num">${h}/${l.length}</span>`; });
  $('#ptxt').textContent = `${a.hechos} de ${a.total} listos`; const b = $('#prog .barra'); b.firstChild.style.width = a.pct + '%'; b.setAttribute('aria-valuenow', a.pct);
}
function refrescar(nodo, todo) { // actualiza la etiqueta, o vuelve a dibujar el ítem si cambió su forma
  const s = nodo.closest('.item'), it = sec.items.find(i => i.id === s.dataset.it);
  if (todo) { const f = document.activeElement?.id, abierta = s.querySelector('details')?.open; s.outerHTML = item(it); const nuevo = V.querySelector(`[data-it="${it.id}"]`); if (abierta === false) nuevo.querySelector('details').open = false; if (f) document.getElementById(f)?.focus(); }
  else s.querySelector('[data-et]').innerHTML = etiqueta(it);
  numeros();
}
function listo() {
  const a = avance(c), f = a.l.filter(x => x.e !== 'recibido'), w = contacto(`¡Hola! Ya envié el formulario de ${c.marca}.` + (f.length ? ` Me quedaron ${f.length} cosas por ver con ustedes.` : ''));
  V.innerHTML = `<div class="band"><div class="centro"><h1>¡Gracias! Ya lo recibimos</h1><p style="font-size:18px">${f.length ? `Tenemos ${a.hechos} de ${a.total}. Lo que sigue lo podés completar más adelante con este mismo enlace, o lo vemos en la llamada:` : 'Está completo. Con esto preparamos la llamada de arranque.'}</p>${f.length ? `<ul>${f.map(x => `<li><a href="#${token}/${x.s.id}">${esc(x.it.t)}</a></li>`).join('')}</ul>` : ''}<div class="acc">${w ? `<a class="btn pri" href="${esc(w)}" target="_blank" rel="noopener">Avisar por WhatsApp</a>` : ''}<a class="btn" href="#${token}">Ver mis dos semanas</a></div></div></div>`;
}

V.addEventListener('submit', e => e.preventDefault());
V.addEventListener('input', e => {
  const e1 = e.target, d = e1.dataset, r = c.respuestas;
  if (d.k) cambiar(d.k, e1.value);
  else if (d.f) { const def = sec.items.flatMap(i => i.campos).find(f => f.k === d.f), v = structuredClone(r[d.f] && r[d.f].length ? r[d.f] : [def.c.map(() => '')]); v[d.i][d.j] = e1.value; cambiar(d.f, v); }
  else if (d.hd) { const v = structuredClone(r.horarios); v[d.hd].h[d.i] = e1.value; cambiar('horarios', v); }
  else if (d.col) { const v = [...r.colores]; v[d.col] = e1.value; cambiar('colores', v); const o = e1.parentNode.querySelector(e1.type === 'color' ? 'input:not([type=color])' : '[type=color]'); if (e1.type === 'color') o.value = e1.value; else if (/^#[0-9a-f]{6}$/i.test(e1.value)) o.value = e1.value; }
  else return;
  refrescar(e1);
});
V.addEventListener('change', async e => {
  const x = e.target, d = x.dataset, r = c.respuestas;
  if (x.type === 'radio') { cambiar(x.name, x.value); refrescar(x, true); }
  else if (d.ll) { cambiar('ll_' + d.ll, x.checked); refrescar(x); }
  else if (x.type === 'checkbox') { cambiar(x.name, [...V.querySelectorAll(`[name="${x.name}"]:checked`)].map(i => i.value)); refrescar(x); }
  else if (d.h) { const v = structuredClone(r.horarios || {}), n = { corrido: 2, cortado: 4 }[x.value]; if (x.value) v[d.h] = { t: x.value, ...(n && { h: Array.from({ length: n }, (_, i) => (v[d.h]?.h || [])[i] || '') }) }; else delete v[d.h]; cambiar('horarios', v); refrescar(x, true); }
  else if (d.sube) subir(x, d.sube);
});
async function subir(inp, k) {
  const caja = inp.closest('.subir'), fs = [...inp.files];
  for (const [i, f] of fs.entries()) {
    if (f.size > 15 * 1024 * 1024) { aviso(`${f.name} pesa más de 15 MB. Mandalo por la carpeta compartida.`); continue; }
    if (!f.size) { aviso(`${f.name} está vacío.`); continue; }
    caja.firstChild.textContent = `Subiendo ${i + 1} de ${fs.length}: ${f.name}`; inp.disabled = true;
    const ext = (f.name.match(/\.([a-z0-9]{1,8})$/i) || [])[1], ruta = `${token}/${crypto.randomUUID()}${ext ? '.' + ext.toLowerCase() : ''}`;
    try {
      const x = await fetch(`${API}/storage/v1/object/altas/${ruta}`, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': f.type || 'application/octet-stream' }, body: f });
      if (!x.ok) throw new Error();
      c.archivos = await rpc('alta_archivo', { campo: k, ruta, nombre: f.name, tam: f.size });
    } catch { aviso(`No pudimos subir ${f.name}. Probá de nuevo o mandalo por la carpeta.`); }
  }
  const s = V.querySelector(`[data-sube="${k}"]`); if (s) refrescar(s, true);
}
V.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const { a, x, i, r: ruta } = b.dataset, r = c.respuestas;
  if (a === 'mas' || a === 'menos') { const def = sec.items.flatMap(q => q.campos).find(f => f.k === x), v = structuredClone(r[x] && r[x].length ? r[x] : [def.c.map(() => '')]); a === 'mas' ? v.push(def.c.map(() => '')) : v.splice(i, 1); cambiar(x, v); refrescar(b, true); if (a === 'mas') $(`#${x}-${v.length - 1}-0`).focus(); }
  if (a === 'mascol') { cambiar('colores', [...(r.colores || []), '']); refrescar(b, true); $('#colores-t' + (r.colores.length - 1)).focus(); }
  if (a === 'menoscol') { cambiar('colores', r.colores.filter((_, j) => j != i)); refrescar(b, true); }
  if (a === 'copiarh') { const v = structuredClone(r.horarios || {}); if (!v.lun) return aviso('Primero elegí el horario del lunes.'); for (const d of ['mar', 'mie', 'jue', 'vie']) v[d] = structuredClone(v.lun); cambiar('horarios', v); refrescar(b, true); }
  if (a === 'quitar') { b.disabled = true; try { c.archivos = await rpc('alta_quitar_archivo', { ruta }); refrescar(b, true); } catch { b.disabled = false; aviso('No pudimos quitarlo. Probá de nuevo.'); } }
  if (a === 'enviar') { b.disabled = true; b.textContent = 'Enviando…'; try { if (!await vaciar()) throw 0; c.enviado = await rpc('alta_enviar', {}); location.hash = token + '/listo'; } catch { b.disabled = false; b.textContent = 'Enviar formulario'; aviso('No pudimos enviarlo. Revisá la conexión y probá de nuevo.'); } }
});

function ruta(foco) {
  const [t, s] = location.hash.slice(1).split('/');
  if (t !== token) return abrir();
  const enForm = secciones(c.servicios).some(x => x.id === s);
  $('#prog').hidden = !enForm; $('#guardado').hidden = !enForm;
  enForm ? formulario(s) : s === 'listo' ? listo() : bienvenida();
  scrollTo(0, 0); if (foco) V.querySelector('h1,h2')?.focus({ preventScroll: true });
}
const mensaje = (t, p, boton) => { $('#prog').hidden = true; V.innerHTML = `<div class="band"><div class="centro"><h1>${t}</h1><p style="font-size:18px">${p}</p>${boton || ''}</div></div>`; };
async function abrir() {
  token = location.hash.slice(1).split('/')[0]; pend = {}; $('#volver').href = $('#arriba').href = '#' + token;
  if (!/^[0-9a-f]{32}$/.test(token)) return mensaje('Falta una parte del enlace', 'Abrilo tal como te lo mandamos por WhatsApp. Si no funciona, pedinos uno nuevo.');
  try { c = await rpc('alta_ver', {}); } catch { return mensaje('No pudimos abrir tu alta', 'Puede ser la conexión. Esperá un momento y probá de nuevo.', '<div class="acc"><button class="pri" onclick="location.reload()">Probar de nuevo</button></div>'); }
  if (!c) return mensaje('Este enlace ya no está activo', 'Escribinos por el grupo de WhatsApp y te mandamos uno nuevo.');
  try { const b = JSON.parse(guardadoLocal(borrador())); if (b) { pend = b; Object.assign(c.respuestas, b); guardar(); } } catch {}
  ruta();
}
$('#arriba').innerHTML = LOGO; addEventListener('hashchange', () => ruta(true)); abrir();
}
