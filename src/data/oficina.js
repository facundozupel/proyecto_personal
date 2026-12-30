// Textos de la oficina. Es la única fuente: la página los escribe como HTML
// (lo que leen Google y las personas) y el monitor 3D dibuja los mismos.

// Puntos de la escena para los cuadros del panel de método (PZ) y la libreta (LB).
const PZ = (x, y) => [4.15, 2.38 - (x / 1950 - 0.5) * 1.32, 1.58 - (y / 1350 - 0.5) * 0.92];
const LB = (x, y) => {
  const a = (x / 1500 - 0.5) * 0.384, b = (0.5 - y / 1000) * 0.254, c = Math.cos(-0.14), s = Math.sin(-0.14);
  return [-0.5 + a * c - b * s, 0.63 + a * s + b * c, 0.783];
};

export const WHATSAPP =
  'https://api.whatsapp.com/send/?phone=56954225275&text=Hola%20Facundo%2C%20vi%20tu%20sitio%20y%20quiero%20conversar%20sobre%20la%20operaci%C3%B3n%20de%20mi%20empresa';
export const LINKEDIN = 'https://www.linkedin.com/in/facundo-zupel-b7513916a/';

// q: problema, s: pasos, c: criterio, d: duda frecuente
export const PROBLEMAS = [
  { q: 'Mis herramientas no se conversan', s: ['Veo qué usas y dónde se corta', 'Conecto ERP, CRM y planillas', 'El dato se ingresa una sola vez', 'Medimos si está aportando'], c: ['Primero lo que ya tienes', 'Antes de proponer software nuevo, busco cómo sacarle más provecho a tus herramientas actuales.'], d: ['¿Tengo que cambiar mis sistemas?', 'No necesariamente. Solo propongo algo nuevo si el problema lo pide.'] },
  { q: 'Mucho trabajo sigue siendo manual', s: ['Reviso el proceso con quienes lo hacen', 'Aprovecho lo que tu software ya permite', 'Automatizo lo repetitivo', 'Tu equipo ve solo las excepciones'], c: ['Visión de escalabilidad', 'Cada solución se piensa para crecer con tu operación, no solo para resolver el problema de hoy.'], d: ['¿Cuánto cuesta?', 'Depende del alcance. La consultoría inicial sirve para definirlo antes de comprometer un proyecto.'] },
  { q: 'Dependo de un proveedor para cada cambio', s: ['Identifico qué cambia seguido', 'Dejo esas reglas a la vista', 'Tu equipo las ajusta', 'Queda documentado'], c: ['Soluciones que tu equipo pueda modificar', 'Prefiero soluciones cercanas a los usuarios.'], d: ['¿Y si después necesito cambiar algo?', 'Busco que tu equipo pueda ajustarlo sin depender siempre de un desarrollador.'] },
  { q: 'No sé dónde me sirve la IA', s: ['Busco dónde se pierde más tiempo', 'Pruebo en un caso acotado', 'Medimos si aporta', 'Si funciona, se escala'], c: ['Tecnología a la medida del problema', 'A veces basta una automatización simple y otras veces hace falta desarrollo.'], d: ['¿Qué tecnología usas?', 'La que pida el problema: desde una automatización simple hasta infraestructura propia.'] },
];

// f: [x, y, z, radio x, radio y, zoom] del objeto que se ilumina al elegir el texto
export const ENFOQUE = [
  { f: [-2.52, 2.56, 0.78, 6.2, 5, 40], b: 'Primero lo que ya tienes', t: 'Antes de proponer software nuevo, busco cómo sacarle más provecho a tus herramientas actuales.' },
  { f: [-2.305, 2.54, 0.78, 2.6, 4.6, 30], b: 'Soluciones que tu equipo pueda modificar', t: 'Prefiero soluciones cercanas a los usuarios, que se puedan ajustar sin depender siempre de un desarrollador.' },
  { f: [-0.64, 1.09, 0.79, 4.6, 2, 30], b: 'Tecnología a la medida del problema', t: 'A veces basta una automatización simple y otras veces hace falta desarrollo o infraestructura propia. Lo decide el problema.' },
  { f: [-3.72, 2.05, 0.95, 6.5, 10.5, 46], b: 'Visión de escalabilidad', t: 'Cada solución se piensa para crecer con tu operación, no solo para resolver el problema de hoy.' },
];

export const METODO = [
  { f: [...PZ(270, 370), 1.6, 1.15, 19], b: 'Entendimiento', t: 'Conozco tu negocio, tus procesos y las herramientas que ya usas, junto a las personas que los operan cada día.' },
  { f: [...PZ(740, 470), 1.6, 1.15, 19], b: 'Propuesta de solución', t: 'Identifico dónde se puede escalar o automatizar y te propongo opciones, priorizando el software que ya tienes.' },
  { f: [...PZ(1210, 370), 1.6, 1.15, 19], b: 'Implementación técnica', t: 'Construyo la solución y la conecto con lo que ya usas.' },
  { f: [...PZ(1680, 470), 1.6, 1.15, 19], b: 'Medición', t: 'Definimos juntos qué medir, para saber si la solución está aportando y dónde ajustar.' },
];

export const PARA_TI = [
  { f: [...LB(380, 260), 2, 0.42, 17], t: 'Ya tienes una operación en marcha y herramientas en uso.' },
  { f: [...LB(380, 495), 2, 0.42, 17], t: 'Quieres escalar sin sumar más complejidad ni más carga manual.' },
  { f: [...LB(380, 700), 2, 0.42, 17], t: 'Tu equipo está dispuesto a participar en entender y mejorar sus procesos.' },
];
export const NO_PARA_TI = [
  { f: [...LB(1130, 260), 2, 0.42, 17], t: 'Buscas un software listo para instalar sin adaptarlo a tu operación.' },
  { f: [...LB(1130, 495), 2, 0.42, 17], t: 'Esperas una solución sin que tu equipo se involucre.' },
];

// a: lo que hace el robot mientras contesta
export const PREGUNTAS = [
  { q: '¿Tengo que cambiar mis sistemas?', a: 'sistemas', r: 'No necesariamente. Parto por lo que ya tienes y solo propongo algo nuevo si el problema lo pide.' },
  { q: '¿Qué pasa si después necesito cambiar algo?', a: 'cambiar', r: 'Busco que tu equipo pueda ajustar la solución sin depender siempre de un desarrollador.', robot: ' Pruébalo conmigo.' },
  { q: '¿Qué tecnología usas?', a: 'tecnologia', r: 'La que pida el problema: desde una automatización simple hasta desarrollo o infraestructura propia.' },
  { q: '¿Cuánto cuesta?', a: 'costo', r: 'Depende del alcance. La consultoría inicial sirve para definirlo antes de comprometer un proyecto.' },
  { q: '¿Qué pasa si no hay match?', a: 'nomatch', r: 'Igual te llevas una mirada externa de tus procesos.' },
];

// Libros de la repisa, en orden. El título y la descripción salen de cada artículo del blog.
export const LIBROS = ['automatizacion-ia-empresas', 'ia-para-vender-mas', 'agentes-ia-guia', 'como-crear-agentes-ia', 'n8n-seo-automatizacion', 'claude-code-routines', 'karpathy-obsidian-claude-code-wiki', 'regulacion-digital-chile-seo'];
