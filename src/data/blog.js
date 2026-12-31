// Qué artículos se ven en el sitio. Los demás siguen guardados en src/content/blog/, pero no se publican:
// su dirección lleva a /blog de forma temporal (302). Para volver a mostrar uno, agrega aquí su nombre de archivo.
export const ARTICULOS = ['automatizacion-ia-empresas', 'ia-para-vender-mas', 'agentes-ia-guia', 'n8n-seo-automatizacion'];

// Casos completos que enlaza la home. Se abren por su enlace, pero no aparecen en la lista del blog.
export const CASOS = ['caso-exit-seo-recambios-auto', 'caso-exito-seo-moda-argentina'];

const nombre = (p) => p.id.replace(/\.md$/, '');
export const enLista = (p) => !p.data.draft && ARTICULOS.includes(nombre(p));
export const publicado = (p) => enLista(p) || (!p.data.draft && CASOS.includes(nombre(p)));
