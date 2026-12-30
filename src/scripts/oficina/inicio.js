// Arranque: decide entre oficina y texto, y baja el 3D solo si hace falta.
const raiz = document.documentElement;
const modo = (v) => { try { v ? localStorage.setItem('modo', v) : localStorage.removeItem('modo'); } catch { /* sin almacenamiento */ } };
document.getElementById('texto').onclick = () => { modo('texto'); location.reload(); };
document.getElementById('entrar').onclick = () => { modo('oficina'); raiz.classList.add('of'); scrollTo(0, 0); abrir(); };
document.getElementById('wa').addEventListener('click', () => window.posthog?.capture?.('whatsapp_clicked', { source: raiz.classList.contains('of') ? 'oficina_3d' : 'home_texto' }));

// Si algo falla, la página de texto sigue ahí.
const falla = (e) => { console.error(e); raiz.classList.remove('of'); raiz.classList.add('nopuede'); document.getElementById('side').hidden = false; };
let abierta = false;
async function abrir() {
  if (abierta) return;
  abierta = true;
  try {
    const [T] = await Promise.all([import('three'), import('./robot.js'), import('./libros.js')]);
    const { iniciar } = await import('./oficina.js');
    await iniciar(T, falla);
  } catch (e) { falla(e); }
}
if (raiz.classList.contains('of')) abrir();
