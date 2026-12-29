// Lo que se le pide a cada cliente nuevo. Lo usan el formulario (/altas/) y el panel (/altas/panel/).
// Para sumar, sacar o cambiar una pregunta, se edita solo este archivo.
const API = ['localhost', '127.0.0.1'].includes(location.hostname) ? location.origin : 'https://ametyjnhlfwurabykdie.supabase.co';
const CLAVE = 'sb_publishable_Il6fpUN0l89wR4YbWOY8WA_dgCrX14E'; // clave pública: los permisos los controla la base

const SERVICIOS = {
  redes: 'Redes y contenido', grabacion: 'Grabaciones y fotos', meta: 'Publicidad en Meta', google: 'Google Ads',
  atencion: 'Mensajes y comunidad', voz: 'Agente de voz o chatbot', web: 'Web o tienda online'
};
const ACCESO = ['Ya di el acceso', 'Necesito ayuda', 'No tengo cuenta'];

// para: servicios que activan el ítem (sin "para", va siempre). op: opcional dentro del ítem. alguno: alcanza con un campo.
// verif: respuestas que el equipo tiene que comprobar. si: [campo, valores] que lo muestran.
const SECCIONES = [
  { id: 'marca', t: 'Tu marca', d: 'Los datos básicos para presentarte bien y para la factura.', items: [
    { id: 'redes', t: 'Redes y web', alguno: 1, campos: [
      { k: 'instagram', l: 'Instagram', ph: '@tumarca' }, { k: 'facebook', l: 'Facebook' },
      { k: 'tiktok', l: 'TikTok' }, { k: 'web', l: 'Web, catálogo o tienda online' }] },
    { id: 'ubicacion', t: 'Dirección y zona', campos: [
      { k: 'direccion', l: 'Dirección', ph: 'Calle, número y ciudad. Si no tenés local, contanos dónde trabajás' },
      { k: 'alcance', l: 'Hasta dónde vendés o hacés envíos', op: 1 }] },
    { id: 'horarios', t: 'Horarios de atención', campos: [{ k: 'horarios', t: 'horario', l: 'Días y horarios' },
      { k: 'horarios_nota', l: 'Feriados o excepciones', op: 1 }] },
    { id: 'factura', t: 'Datos para la factura', campos: [
      { k: 'razon', l: 'Nombre o razón social' }, { k: 'cuit', l: 'CUIT', ph: '30-12345678-9', modo: 'numeric' },
      { k: 'fiscal', t: 'una', l: 'Condición fiscal', o: ['Monotributo', 'Responsable inscripto', 'Exento', 'No necesito factura'] }] },
    { id: 'contactos', t: 'Con quién hablamos', ayuda: 'Puede ser la misma persona para todo.', campos: [
      { k: 'aprueba', l: 'Quién aprueba los contenidos', ph: 'Nombre y WhatsApp' },
      { k: 'paga', l: 'Quién se ocupa de los pagos', ph: 'Nombre y WhatsApp' },
      { k: 'coordina', l: 'Quién coordina las grabaciones', ph: 'Nombre y WhatsApp', op: 1 }] }] },

  { id: 'negocio', t: 'Tu negocio', d: 'Con esto preparamos la estrategia antes de la llamada.', items: [
    { id: 'diferencial', t: 'Qué vendés y qué te diferencia', campos: [{ k: 'diferencial', t: 'area', l: 'Contanos con tus palabras' }] },
    { id: 'ideal', t: 'Tu cliente ideal', campos: [{ k: 'ideal', t: 'area', l: '¿Quién te compra o quién te gustaría que te compre?' }] },
    { id: 'objetivo', t: 'Qué querés lograr', campos: [
      { k: 'objetivo', t: 'varias', l: 'En los próximos 3 meses', o: ['Más ventas', 'Más consultas', 'Que me conozcan', 'Más gente en el local', 'Más seguidores', 'Ordenar la imagen'] },
      { k: 'impulsar', l: '¿Qué producto o servicio querés impulsar primero?' }] },
    { id: 'fechas', t: 'Fechas importantes', campos: [{ k: 'fechas', t: 'area', l: 'Lanzamientos, promos, aniversarios o temporadas de los próximos 3 meses' }] },
    { id: 'referencias', t: 'Cuentas que te gustan', campos: [{ k: 'referencias', t: 'area', l: 'Dos o tres cuentas, y qué te gusta de cada una' }] },
    { id: 'limites', t: 'Qué no publicar', campos: [{ k: 'limites', t: 'area', l: 'Temas, productos o palabras que no quieras usar' }] }] },

  { id: 'catalogo', t: 'Servicios y precios', d: 'Lo que ofrecés y lo que la gente te pregunta siempre.', items: [
    { id: 'lista', t: 'Servicios o productos con precio', alguno: 1, ayuda: 'Cargalos acá, subí la lista que ya tengas o pegá el enlace.', campos: [
      { k: 'lista', t: 'filas', l: 'Cargar uno por uno', c: [['Servicio o producto'], ['Precio'], ['Detalle']], mas: 'Agregar otro' },
      { k: 'lista_archivo', t: 'archivos', l: 'Subir la lista de precios' }, { k: 'lista_link', l: 'Enlace al catálogo', t: 'url' }] },
    { id: 'precios', t: 'Cómo mostramos los precios', campos: [
      { k: 'precios', t: 'una', l: 'En las publicaciones', o: ['Se pueden publicar', 'Solo por mensaje privado', 'Depende del producto'] }] },
    { id: 'pagos', t: 'Medios de pago y envíos', campos: [{ k: 'pagos', t: 'area', l: 'Medios de pago, cuotas, promos bancarias y envíos' }] },
    { id: 'faq', t: 'Preguntas frecuentes', ayuda: 'Copiá las que más te repiten por mensaje y cómo las respondés.', campos: [
      { k: 'faq', t: 'filas', l: 'Preguntas y respuestas', c: [['Pregunta'], ['Respuesta', 1]], mas: 'Agregar otra pregunta' }] }] },

  { id: 'identidad', t: 'Logo y colores', d: 'Para que todo lo que hagamos se vea como tu marca.', items: [
    { id: 'logo', t: 'Logo', verif: ['Lo mando por la carpeta'], campos: [
      { k: 'logo_estado', t: 'una', l: '¿Tenés logo?', o: ['Lo subo acá', 'Lo mando por la carpeta', 'No tengo logo'] },
      { k: 'logo', t: 'archivos', l: 'Logo en buena calidad: PNG con fondo transparente, PDF, SVG o AI', si: ['logo_estado', ['Lo subo acá']] }] },
    { id: 'colores', t: 'Colores y tipografías', alguno: 1, campos: [
      { k: 'colores', t: 'colores', l: 'Colores de la marca' }, { k: 'tipografias', l: 'Tipografías, si las sabés' },
      { k: 'manual', t: 'archivos', l: 'Manual de marca, si tenés' },
      { k: 'colores_no', t: 'varias', l: '¿No están definidos?', o: ['No los tengo definidos'] }] },
    { id: 'tono', t: 'Cómo habla tu marca', campos: [
      { k: 'tono', t: 'varias', l: 'Elegí las que más te representen', o: ['Cercana', 'Divertida', 'Profesional', 'Elegante', 'Directa', 'Joven', 'Familiar', 'Experta'] },
      { k: 'trato', t: 'una', l: 'Le hablamos a tu cliente de', o: ['Vos', 'Usted'] }] },
    { id: 'fotos', t: 'Fotos y videos que ya tengas', verif: ['Lo mando por la carpeta'], campos: [
      { k: 'fotos_estado', t: 'una', l: 'Material del local, los productos o el equipo', o: ['Lo subo acá', 'Lo mando por la carpeta', 'No tengo material'] },
      { k: 'fotos', t: 'archivos', l: 'Hasta 15 MB por archivo. Los videos, mejor por la carpeta', si: ['fotos_estado', ['Lo subo acá']] }] },
    { id: 'resenas', t: 'Reseñas de clientes', campos: [{ k: 'resenas', t: 'area', l: 'Pegá comentarios que podamos mostrar, o el enlace a tus reseñas' }] }] },

  { id: 'accesos', t: 'Accesos', d: 'Nunca te vamos a pedir una contraseña. Los accesos se dan desde cada plataforma y los podés quitar cuando quieras.', items: [
    { id: 'meta_paginas', t: 'Instagram y Facebook', para: ['redes', 'meta', 'atencion'], verif: ['Ya di el acceso'], guia: 'meta', campos: [
      { k: 'meta_paginas', t: 'una', l: '¿Cómo venís con esto?', o: ACCESO }] },
    { id: 'meta_ads', t: 'Cuenta de anuncios de Meta', para: ['meta'], verif: ['Ya di el acceso'], guia: 'ads', campos: [
      { k: 'meta_ads', t: 'una', l: '¿Cómo venís con esto?', o: ACCESO },
      { k: 'ads_presupuesto', l: 'Cuánto pensás invertir por mes en anuncios', ph: 'Va aparte de nuestros honorarios' },
      { k: 'ads_pago', t: 'una', l: 'Medio de pago de los anuncios', o: ['Ya está cargado', 'Lo cargo yo en Meta', 'Lo vemos juntos'] }] },
    { id: 'whatsapp', t: 'WhatsApp Business', verif: ['Sí, lo vinculamos juntos'], guia: 'wa', campos: [
      { k: 'wa_numero', t: 'tel', l: 'Número para las consultas', ph: '343 555 0123' },
      { k: 'wa_app', t: 'una', l: '¿Qué usás hoy?', o: ['WhatsApp Business', 'WhatsApp común', 'API u otra plataforma'] },
      { k: 'wa_acceso', t: 'una', l: '¿Nos das acceso para responder o configurarlo?', o: ['Sí, lo vinculamos juntos', 'No, respondemos nosotros', 'Lo quiero charlar'] }] },
    { id: 'google_perfil', t: 'Perfil de tu negocio en Google', verif: ['Ya di el acceso'], guia: 'google', campos: [
      { k: 'google_perfil', t: 'una', l: '¿Cómo venís con esto?', o: ACCESO }] },
    { id: 'google_ads', t: 'Google Ads', para: ['google'], verif: ['Ya di el acceso'], guia: 'gads', campos: [
      { k: 'google_ads', t: 'una', l: '¿Cómo venís con esto?', o: ACCESO },
      { k: 'google_ads_id', l: 'Número de cliente de Google Ads', ph: '123-456-7890', si: ['google_ads', ['Ya di el acceso', 'Necesito ayuda']] }] },
    { id: 'web_acceso', t: 'Web o tienda online', para: ['web'], verif: ['Ya di el acceso'], guia: 'web', campos: [
      { k: 'web_plataforma', l: 'Plataforma y dominio', ph: 'Tiendanube, WordPress, no tengo todavía…' },
      { k: 'web_acceso', t: 'una', l: '¿Cómo venís con el acceso?', o: ACCESO }] }] },

  { id: 'turnos', t: 'Turnos y atención', d: 'Para que nadie se quede sin respuesta.', items: [
    { id: 'calendario', t: 'Calendario de citas', verif: ['Google Calendar'], guia: 'calendario', campos: [
      { k: 'cal', t: 'una', l: '¿Dónde llevás los turnos?', o: ['Google Calendar', 'Otra app', 'En papel o por WhatsApp', 'No trabajo con turnos'] },
      { k: 'cal_link', l: 'Enlace para reservar, o el nombre de la app', si: ['cal', ['Google Calendar', 'Otra app']], op: 1 },
      { k: 'cal_reglas', t: 'area', l: 'Cuánto dura cada turno, con cuánta anticipación se pide y cómo se cancela', si: ['cal', ['Google Calendar', 'Otra app', 'En papel o por WhatsApp']] }] },
    { id: 'mensajes', t: 'Cómo respondemos los mensajes', para: ['atencion', 'voz'], campos: [
      { k: 'derivar', l: 'A quién le pasamos una consulta que no podemos resolver', ph: 'Nombre y WhatsApp' },
      { k: 'mensajes', t: 'area', l: 'Qué se puede prometer y qué no', ph: 'Descuentos, plazos, reservas, señas…' }] },
    { id: 'voz', t: 'Número para el agente de voz', para: ['voz'], campos: [
      { k: 'voz_numero', t: 'tel', l: 'Número que va a atender el agente' },
      { k: 'voz_linea', t: 'una', l: 'Esa línea es', o: ['Celular', 'Fijo', 'Hay que sacar una nueva'] },
      { k: 'voz_cuando', t: 'una', l: '¿Cuándo atiende?', o: ['Siempre', 'Fuera de horario', 'Cuando no llegamos a atender'] },
      { k: 'voz_tareas', t: 'varias', l: '¿Qué tiene que hacer?', o: ['Responder preguntas', 'Dar turnos', 'Tomar pedidos', 'Tomar datos y avisar', 'Pasar la llamada'] }] }] },

  { id: 'grabaciones', t: 'Grabaciones', d: 'Para llegar con todo listo a la primera jornada.', items: [
    { id: 'aparecen', t: 'Quién puede aparecer', para: ['grabacion'], campos: [{ k: 'aparecen', t: 'area', l: 'Nombres y si se animan a hablar a cámara' }] },
    { id: 'dias_grabar', t: 'Días y horarios para grabar', para: ['grabacion'], campos: [{ k: 'dias_grabar', t: 'area', l: '¿Cuándo hay menos movimiento o mejor luz?' }] },
    { id: 'no_mostrar', t: 'Qué no se puede mostrar', para: ['grabacion'], campos: [{ k: 'no_mostrar', t: 'area', l: 'Lugares, personas, marcas o procesos' }] }] }
];

const vacio = v => v == null || (typeof v === 'string' ? !v.trim() : Array.isArray(v) ? !v.some(x => !vacio(x)) : typeof v === 'object' ? !Object.values(v).some(x => !vacio(x)) : false);
const visible = (f, r) => !f.si || f.si[1].includes(r[f.si[0]]);
const secciones = servicios => SECCIONES.map(s => ({ ...s, items: s.items.filter(i => !i.para || i.para.some(p => servicios.includes(p))) })).filter(s => s.items.length);
const tiene = (f, c) => f.t === 'archivos' ? (c.archivos || []).some(a => a.campo === f.k) : f.t === 'horario' ? (d => d.length > 0 && d.every(x => (x.h || []).every(Boolean)))(Object.values(c.respuestas[f.k] || {}).filter(x => x && x.t))
  : f.t === 'filas' ? (c.respuestas[f.k] || []).some(x => !vacio(x[0]) && !vacio(x[1])) : !vacio(c.respuestas[f.k]);

// recibido · pendiente · llamada (lo quiere ver en la llamada) · no (no corresponde)
function estado(it, c) {
  const r = c.respuestas || {}, m = (c.manual || {})[it.id], fs = it.campos.filter(f => visible(f, r));
  if (m === 'no') return { e: 'no' };
  if (m === 'ok') return { e: 'recibido' };
  const ayuda = it.campos.some(f => r[f.k] === 'Necesito ayuda' || r[f.k] === 'Lo quiero charlar');
  const llenos = fs.filter(f => tiene(f, c)), req = fs.filter(f => !f.op);
  const completo = it.alguno ? llenos.length > 0 : req.every(f => llenos.includes(f));
  if (ayuda) return { e: 'pendiente', nota: 'Pidió ayuda', ayuda: 1 };
  if (completo) {
    const rev = it.verif && it.campos.some(f => it.verif.includes(r[f.k])), crear = it.campos.some(f => r[f.k] === 'No tengo cuenta');
    return { e: 'recibido', nota: rev ? 'Falta comprobarlo' : crear ? 'Hay que crearla' : '', rev };
  }
  if (r['ll_' + it.id]) return { e: 'llamada', nota: 'Para la llamada' };
  return { e: 'pendiente', nota: llenos.length ? 'A medias' : '' };
}
function avance(c) {
  const l = secciones(c.servicios || []).flatMap(s => s.items.map(it => ({ it, s, ...estado(it, c) }))).filter(x => x.e !== 'no');
  const hechos = l.filter(x => x.e === 'recibido').length;
  return { l, hechos, total: l.length, pct: l.length ? Math.floor(hechos / l.length * 100) : 0 };
}

// Fechas, siempre como 'AAAA-MM-DD' en hora local
const aFecha = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const aTexto = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hoy = () => aTexto(new Date());
const dia = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => aFecha(s).toLocaleDateString('es-AR', o).replace(',', '');
function feriado(d) {
  const a = d.getFullYear(), md = aTexto(d).slice(5);
  if (['01-01', '03-24', '04-02', '05-01', '05-25', '06-20', '07-09', '12-08', '12-25'].includes(md)) return true;
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30,
    i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7,
    l = i - j, mes = 3 + Math.floor((l + 40) / 44), pascua = new Date(a, mes - 1, l + 28 - 31 * Math.floor(mes / 4));
  return [-48, -47, -2].some(n => aTexto(new Date(pascua.getFullYear(), pascua.getMonth(), pascua.getDate() + n)) === aTexto(d));
}
const habil = d => d.getDay() % 6 !== 0 && !feriado(d);
function habiles(desde, n) { // los n primeros días hábiles, contando el de inicio
  const l = [], d = aFecha(desde);
  while (l.length < n) { if (habil(d)) l.push(aTexto(d)); d.setDate(d.getDate() + 1); }
  return l;
}
function wa(num) { // a formato internacional de Argentina para wa.me
  let d = String(num || '').replace(/\D/g, '').replace(/^00/, '');
  if (d.startsWith('549')) return d;
  if (d.startsWith('54')) d = d.slice(2);
  else if (d.length > 13 || (d.length > 10 && !/^0|15/.test(d))) return d; // otro país
  d = d.replace(/^0/, '');
  if (d.length === 12) d = d.replace(/^(\d{2,4})15(\d{6,8})$/, (m, a, b) => a.length + b.length === 10 ? a + b : m);
  return d.length === 10 ? '549' + d : '';
}
function gcal(c) {
  if (!c.llamada_fecha || !c.llamada_hora) return '';
  const f = c.llamada_fecha.replace(/-/g, ''), [h, m] = c.llamada_hora.split(':').map(Number), fin = new Date(2000, 0, 1, h, m + 45), z = n => String(n).padStart(2, '0');
  const f2 = h * 60 + m + 45 >= 1440 ? aTexto(new Date(aFecha(c.llamada_fecha).getTime() + 90000000)).replace(/-/g, '') : f;
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Llamada de arranque: ' + c.marca + ' y Data Marketing',
    dates: `${f}T${z(h)}${z(m)}00/${f2}T${z(fin.getHours())}${z(fin.getMinutes())}00`, ctz: 'America/Argentina/Buenos_Aires', details: c.llamada_link || '', location: c.llamada_link || '' });
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const enlace = u => /^https:\/\//i.test(u || '') ? u : '';
const LOGO = `<svg viewBox="30 153 114 92" aria-hidden="true"><defs><linearGradient id="g1" gradientUnits="userSpaceOnUse" x1="50" y1="165" x2="128" y2="226"><stop stop-color="#6ACDCE"/><stop offset=".55" stop-color="#449ea5"/><stop offset="1" stop-color="#2b678a"/></linearGradient><linearGradient id="g2" gradientUnits="userSpaceOnUse" x1="106" y1="194" x2="146" y2="225"><stop stop-color="#6ACDCE"/><stop offset=".5" stop-color="#439da4"/><stop offset="1" stop-color="#2b678a"/></linearGradient></defs><path fill="url(#g2)" d="M122.31 191.42C124.88 196.7 126.3 202.6 126.3 208.84C126.3 212.34 125.86 215.74 125.02 218.98L109.89 203.85L99.01 214.73L128.83 244.55C132.75 239.88 135.91 234.56 138.13 228.79C140.52 222.59 141.83 215.87 141.83 208.84C141.83 198.29 138.88 188.4 133.75 179.98Z"/><path fill="url(#g1)" d="M30.49 208.84C30.49 214.76 31.41 220.46 33.14 225.81C34.8 231.02 37.22 235.88 40.26 240.3L69.71 210.85L69.71 239.75L135.91 173.55L143.14 180.79L143.14 155.31L117.67 155.31L125.11 162.76L84.99 202.86L84.99 173.96L46.21 212.74C46.08 211.46 46.02 210.16 46.02 208.84C46.02 186.71 64.03 168.7 86.16 168.7C94.32 168.7 101.91 171.14 108.23 175.33L119.37 164.19C110.09 157.27 98.6 153.17 86.16 153.17C55.46 153.17 30.49 178.14 30.49 208.84Z"/></svg><span>Data<i>Marketing</i></span>`;
