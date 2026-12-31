# Directrices del Proyecto facundogrowth.com

## Contexto del Proyecto

**IMPORTANTE**: Antes de cualquier acción, lee el archivo `CONTEXTO-PROYECTO.md` para entender:
- La estrategia SEO y Topical Map del sitio
- Los topical borders (qué contenido crear y cuál NO)
- Las reglas de internal linking
- La guía de estilo y tono
- Las keywords por página
- La priorización de contenido

---

## Flujos de Trabajo Obligatorios

### 1. Crear Página Nueva de Blog (Pipeline Completo)

Cuando el usuario solicite crear un nuevo artículo de blog, seguir estos 6 pasos **en orden secuencial**:

#### Paso 1: Selección de keyword
- Elegir del listado pendiente en `CONTEXTO-PROYECTO.md`
- Confirmar con el usuario antes de avanzar

#### Paso 2: Research con DataForSEO
**Tools MCP** `dfs-kwr` (ejecutar en paralelo):
- `KeywordSuggestions` → Keywords relacionadas y long-tail
- `KwsRelacionadas` → Co-ocurrencia semántica
- `SerpResultados` → SERP features, AI Overview, tipos de resultado, URLs que rankean

**Objetivo**: Tener el mapa completo de keywords y entender el landscape de la SERP.

#### Paso 3: Análisis de competidores con Chrome DevTools
**Tools MCP** `chrome-devtools`:
- `navigate_page` → Entrar a los top 3-5 resultados orgánicos que arrojó SerpResultados
- `take_snapshot` → Extraer contenido, estructura de H2s, formato, profundidad, FAQs, CTAs
- Analizar qué tienen en común los que rankean y qué les falta

**Objetivo**: Ver el contenido real que Google premia para esa keyword.

#### Paso 4: Search Intent Analyzer
**Skill**: `search-intent-analyzer`
- Usar con **toda la data de los pasos 2 y 3** como input
- Clasifica intent (TOFU/MOFU/BOFU), content type ganador, estructura ideal
- Define el brief del artículo

#### Paso 5: Escritura del artículo
**Agente**: `blog-post-publisher` + **Skill**: `voice-cloning-framework`
- Crea `.md` en `src/content/blog/`
- Redactado con la voz de Facundo (voice cloning)
- Basado en toda la inteligencia de pasos 2-4
- Los `consensus_terms` del analisis de entropia (Paso 3.5 del search-intent-analyzer) son **obligatorios** en el contenido
- Internal links (mín. 2 a Core Section), microsemántica, tono de marca
- Valida contra sección 1.7 de `CONTEXTO-PROYECTO.md`
- Ejecuta `npm run build`

#### Paso 6: Generación de imágenes (condicional)
**Script**: `scripts/image-gen/generate.py`
- **Solo si** la intención de búsqueda requiere imágenes explicativas (diagramas, infografías, procesos visuales)
- Confirmar con el usuario antes de generar
- Si no aporta valor visual al contenido, **saltar este paso**
- Ruta: `public/assets/blog/{slug}/nombre.webp`
- En markdown: `![alt](/assets/blog/{slug}/nombre.webp)`

### 2. Crear Página Nueva (Core Section)
**Skill requerido**: `search-intent-analyzer`

Cuando el usuario solicite crear una nueva página de servicio:
1. **PRIMERO** usar el skill `search-intent-analyzer` para analizar la intención de búsqueda
2. Crear la página en `src/pages/` siguiendo la estructura existente
3. Asegurar que cumple con las directrices de CONTEXTO-PROYECTO.md

### 3. Verificar Estructura del Proyecto
**Agente**: `astro-project-navigator`

Cuando necesites:
- Ubicar dónde crear archivos nuevos
- Entender la organización del código
- Verificar la estructura de componentes, páginas o layouts

Usar el agente `astro-project-navigator` para obtener guía sobre la ubicación correcta.

### 4. Analizar Competidores
**Herramienta**: MCP de Chrome DevTools

Cuando el usuario necesite:
- Ver cómo están estructuradas las páginas de competidores
- Analizar el contenido de la competencia
- Capturar screenshots de sitios competidores
- Inspeccionar elementos de UI/UX de otros sitios

Usar las herramientas del MCP `chrome-devtools` para navegar e inspeccionar sitios.

### 5. Generar Landing Geolocalizada
**Skill**: `geo-landing-generator`

Cuando el usuario solicite crear una landing de "Consultor SEO en [Ciudad]":
1. Ejecutar `/geo-landing [ciudad]` o usar el skill `geo-landing-generator`
2. El skill lee el template `src/pages/consultor-seo-chile.astro` y la metadata de `cities-data.json`
3. Genera un archivo `.astro` en `src/pages/consultor-seo-{slug}.astro` con contenido reescrito
4. Ejecuta build del proyecto

**NO** es un find-and-replace. Cada landing tiene redaccion unica con contexto local.

### 6. Limpiar Código Innecesario
**Agente**: `code-cleanup-analyzer`

Cuando detectes o el usuario solicite:
- Identificar archivos .md sin usar
- Encontrar código muerto
- Detectar dependencias no utilizadas
- Limpiar imports innecesarios

Usar el agente `code-cleanup-analyzer` para análisis conservador con backup antes de eliminar.

### 7. Generar Imagenes con IA
**Script**: `scripts/image-gen/generate.py`

Cuando necesites generar imagenes para cualquier parte del sitio:

```bash
# Generacion basica (flash, rapido)
/opt/anaconda3/envs/env_prueba/bin/python scripts/image-gen/generate.py \
  --prompt "descripcion" --output public/assets/ruta/nombre.webp

# Pro + 4K
/opt/anaconda3/envs/env_prueba/bin/python scripts/image-gen/generate.py \
  --prompt "descripcion" --model pro --image-size 4K --aspect-ratio 16:9

# Editar imagen existente
/opt/anaconda3/envs/env_prueba/bin/python scripts/image-gen/generate.py \
  --prompt "instrucciones de edicion" --edit ruta/original.webp
```

Convenciones de ruta:
- Blog: `public/assets/blog/{slug}/nombre.webp`
- OG images: `public/assets/og/nombre.webp`
- En markdown: `/assets/blog/{slug}/nombre.webp`

Requiere: `GEMINI_API_KEY` en `.env`

### 8. Analizar Entropia SEO (Shannon)
**Script**: `scripts/seo-entropy/analyze.py`

Cuando necesites identificar terminos obligatorios vs diferenciadores entre competidores:

```bash
# Analisis completo con output visual
/opt/anaconda3/envs/env_prueba/bin/python scripts/seo-entropy/analyze.py \
  --input /tmp/competitors_keyword.json --output results.json --top 20

# Solo JSON (para integracion con otros pasos)
/opt/anaconda3/envs/env_prueba/bin/python scripts/seo-entropy/analyze.py \
  --input /tmp/competitors_keyword.json --quiet
```

**Input JSON**: Requiere `keyword` y `competitors[]` con `url`, `headers[]`, `body_text`.
**Output**: Clasifica terminos en `consensus_terms` (obligatorios, H_norm < 0.3) y `specialist_terms` (diferenciacion, H_norm > 0.7).

Se integra automaticamente en el pipeline de blog (Paso 3→3.5 del search-intent-analyzer) y los `consensus_terms` son **obligatorios** en el contenido final.

### 9. Extraer Datos de Google Search Console
**Script**: `scripts/gsc-extract/extract.py`

Extrae datos de GSC para `sc-domain:facundogrowth.com` usando cuenta de servicio.

```bash
# Por página
/opt/anaconda3/envs/env_prueba/bin/python scripts/gsc-extract/extract.py --dims page --start 2026-02-01 --end 2026-02-25

# Por keywords
/opt/anaconda3/envs/env_prueba/bin/python scripts/gsc-extract/extract.py --dims query --start 2026-02-01 --end 2026-02-25

# Completo (date + page + query)
/opt/anaconda3/envs/env_prueba/bin/python scripts/gsc-extract/extract.py --dims date,page,query --start 2026-02-01 --end 2026-02-25

# Con filtro
/opt/anaconda3/envs/env_prueba/bin/python scripts/gsc-extract/extract.py --dims page --start 2026-02-01 --end 2026-02-25 --filter page /blog contains

# Exportar a CSV
/opt/anaconda3/envs/env_prueba/bin/python scripts/gsc-extract/extract.py --dims date,page,query --start 2026-01-01 --end 2026-02-25 --output /tmp/gsc.csv
```

**Dimensiones disponibles**: `date,page,query` | `date,page` | `date,query` | `page` | `query`
**Filtros**: `--filter DIMENSION VALOR OPERADOR` (operadores: equals, notEquals, contains, notContains, includingRegex, excludingRegex)
**Sin fechas**: usa últimos 28 días por defecto.

---

## Home: Oficina 3D

La home (`src/pages/index.astro`) es una página HTML completa y, encima, una oficina 3D.

- **Textos**: solo en `src/data/oficina.js` y `index.astro`. El monitor 3D dibuja los mismos. No escribir textos de servicios dentro de los scripts 3D.
- **3D**: `src/scripts/oficina/` (`inicio.js` decide el modo, `oficina.js` es la escena, `libros.js` y `robot.js` los objetos). Imágenes y libros en `public/oficina/`.
- **Regla de rastreo**: todo contenido nuevo debe estar en el HTML de `index.astro` como sección con su `h2`. Sin WebGL o sin JavaScript se muestra la página de texto.
- **Paleta de la home (grafito)**: fondos `#121314`/`#161718`, blanco `#f3f2ef`, grises neutros. Único acento: el coral del robot. Sin marrones ni ámbar.
- **Look de cine**: sin paneles ni cajas. El negro entra difuminado desde los bordes (`#tresd::before/::after`) y el texto se lee sobre él. El menú es solo texto.
- **Objetos propios**: el mate y el termo de Facundo están en la foto del escritorio (mosaico `*-m.webp` a 100 px por grado) y son la vista de "Conversemos". Son la excepción a la paleta.
- **Símbolo de la marca**: `src/components/Logo.astro` (F de líneas de código con cursor, un solo color). Archivos sueltos en `public/marca/`; el favicon y `public/logo.png` usan el mismo dibujo.
- **Imagen al compartir**: `public/oficina/portada.jpg` (1200 x 630), una captura de la oficina sin menús, para todas las páginas. Al cambiarla, subir el `?v=` en `BaseLayout.astro`, `Marco.astro` e `index.astro`.
- **Logo y titular**: el nombre de la pared viene en las fotos renderizadas; el símbolo que va encima se modela en `oficina.js` con el trazo de `Logo.astro`; el titular se dibuja en la caja de luz con el texto del `h1`, así que se cambia solo en `index.astro`.
- **Puerta**: mientras carga se ve cerrada (CSS, `#load`); al terminar la abre `puerta()/paso()` en `oficina.js` con `puerta-muro/luz.webp` y `puerta-giro.webp` (36 cuadros renderizados en Blender, 9 x 4). Lleva un cartel "OPEN", sin el nombre. No aparece con enlace directo a una sección ni con movimiento reducido. El tamaño (`--ph` en el CSS y el `.86` de `paso()`) debe ser el mismo en ambos; `--sombra` funde los bordes a negro y tapa el fin de la foto.
- **Lectura**: todos los textos se leen en la hoja lateral (`#side`; en celular, abajo). Los objetos 3D acompañan: el monitor elige el problema y la hoja muestra solo su contenido (sin repetir el título ni la lista), el robot demuestra la respuesta, y casos y artículos abren su carpeta o libro. No volver a poner textos largos en los objetos.
- **Mi enfoque**: la cámara queda fija en el robot y cada idea tiene su escena (`ESC` en `robot.js`, elegida por el campo `a` de `ENFOQUE`). La idea activa va en blanco y el resto en gris, sin cajas.
- **Recorrido**: `RUTA` en `oficina.js` define el orden de lectura de los botones "Anterior" y "Siguiente". "Toda la oficina" vuelve a la vista completa. Cada sección deja una entrada en el historial: el atrás del navegador recorre las secciones o cierra el libro abierto.
- **Blog en la home**: `VER_BLOG` en `src/data/oficina.js`. Con `false` no hay menú, sección, paso del recorrido ni libros en la repisa; con `true` vuelven. Aparte, `src/data/blog.js` decide qué artículos existen en `/blog`.
- El sistema visual Groth/Bauhaus de abajo aplica al resto de las páginas, no a la home.

---

## Sistema Visual — Groth/Bauhaus Design

### Referencia
El diseño del sitio está inspirado en [groth.studio](https://www.groth.studio/): compacto, editorial, con separaciones por líneas negras sólidas y estética Bauhaus.

### Estructura HTML
```
div.page-wrapper > main.main-wrapper > div.page-container
  ├── nav (slot="header") → .nav_wrapper
  ├── sections (slot default) → .section_hp-{nombre} > .padding-block
  └── footer (slot="footer") → .section_footer
```

### Navbar (3 columnas)
Brand | Relojes en vivo (Santiago CLT + Barcelona CET) | Nav links — separados por `border-left: 1px solid #000`. Altura: 68px. Fondo: cream semi-transparente con blur.

### Footer
Fondo olive (#595546). Top row: relojes + links. Bottom row: marca grande + copyright.

### Secciones del Home
Cada sección usa la clase `section_hp-{nombre}` con `border-bottom: 1px solid #000` y padding compacto (~40-48px via `.padding-block`).

| Sección | Clase | Background | Texto |
|---------|-------|-----------|-------|
| Hero | `section_hp-hero` | cream (#FCFAF2) | dark |
| Trust | `section_hp-trust` | cream | dark |
| Cases | `section_hp-cases` | cream | dark |
| Analyzer | `section_hp-analyzer` | cream | dark |
| Painpoints | `section_hp-painpoints` | olive (#595546) | white |
| Services | `section_hp-services` | terracota (#BF551A) | white |
| WhyMe | `section_hp-whyme` | cream | dark |
| Process | `section_hp-process` | black (#1a1a1a) | white |
| Articles | `section_hp-articles` | warm (#F5F2E8) | dark |
| FAQ | `section_hp-faq` | warm (#F5F2E8) | dark |
| SEO Content | `section_hp-seo-content` | olive (#595546) | white |
| CTA | `section_hp-cta` | black (#1a1a1a) | white |

### Decoradores Bauhaus (CSS ::before/::after)
Cada sección tiene formas geométricas: barras, círculos, cuadrados en terracota/negro. Definidos en `global.css` sección "BAUHAUS SECTION STYLES".

### Botones (Global — Groth Pill Style)
Todos los botones del sitio son pill-shaped:
- Font: `SF Mono`, monospace
- Tamaño: 12px, uppercase, letter-spacing 0.08em
- Border: 2px solid, border-radius 999px
- Background: transparent
- Secciones claras: borde negro, texto negro
- Secciones oscuras (painpoints, process, cta, seo-content, services): borde blanco, texto blanco
- Excluidos: navbar buttons, footer buttons

### Paleta de Colores
- **Cream (bg principal)**: #FCFAF2
- **Warm bg**: #F5F2E8
- **Terracota**: #BF551A (accent principal)
- **Terracota hover**: #D4763E
- **Olive**: #595546
- **Negro texto**: #1a1a1a
- **Font**: Switzer (sans-serif)

### Reglas para Nuevas Secciones/Páginas
1. Usar `section_hp-{nombre}` como clase del section wrapper
2. Contenido dentro de `.padding-block` > `Container`
3. Si es sección oscura: agregar overrides de color en `global.css` para `.text-black/*` y `.card`
4. Agregar decoradores geométricos via `::before`/`::after` si corresponde
5. Los botones heredan el estilo pill automáticamente

---

## Deploy y Infraestructura

### Vercel
- **Adapter**: `@astrojs/vercel` en `astro.config.mjs`
- **Output**: `server` (SSR por defecto, páginas pueden optar por `prerender`)
- **Site URL**: `https://facundogrowth.com`
- **Build**: `npm run build` genera en `dist/` y `.vercel/output/`
- Push a `main` despliega automáticamente en Vercel

### Variables de Entorno (.env)
- `OPENAI_API_KEY` — API key de OpenAI (para el analizador SEO)
- `CRAWL4AI_URL` — Endpoint de Crawl4AI (default: `https://crawl4ai.facundo.click/crawl`)
- `GEMINI_API_KEY` — API key de Google Gemini (para generacion de imagenes)

### Webhook de Leads
- Configurado en `src/config/api.ts`
- Endpoint: `https://hooksnochon.facundo.click/webhook/contacto-perso`
- Recibe: nombre, email, URL analizada, objetivo SEO del usuario

---

## Analizador SEO (Feature Principal)

Herramienta interactiva en `/analizador-seo` que analiza cualquier URL y genera un diagnóstico SEO con IA.

### Flujo del Usuario
1. Ingresa URL → Crawl4AI extrae HTML, markdown, metadata
2. Se envía a OpenAI (`gpt-4o-mini`) para generar diagnóstico
3. **Popup obligatorio** aparece antes de ver el resultado: nombre + email + objetivo SEO
4. Usuario ve diagnóstico y puede hacer hasta **3 preguntas** de follow-up
5. Email gate adicional aparece en pregunta 2 si no completó el mandatory

### Arquitectura de Archivos

**API Routes** (server-side, `export const prerender = false`):
- `src/pages/api/crawl.ts` — Recibe URL, llama a Crawl4AI, devuelve `SeoExtractedData`
- `src/pages/api/chat.ts` — Recibe seoData + messages, llama a OpenAI, streama respuesta SSE
- `src/pages/api/lead.ts` — Captura lead (nombre, email, objetivo) y envía al webhook

**Componentes React** (`src/components/seo-analyzer/`):
- `SeoAnalyzer.tsx` — Orquestador principal: maneja estados, límites, flujo completo
- `UrlInput.tsx` — Input de URL
- `CrawlProgress.tsx` — Loading state durante crawl/análisis
- `ChatInterface.tsx` — Chat con streaming de markdown
- `EmailGateModal.tsx` — Popup de captura de leads (mandatory + follow-up)
- `CtaScheduleCall.tsx` — Banner CTA post-email-gate

**Utils**:
- `src/utils/seo-extractor.ts` — Parsea respuesta de Crawl4AI a `SeoExtractedData`
- `src/utils/system-prompt.ts` — Construye el system prompt con datos SEO + markdown (max 6000 chars)

**Tipos**: `src/types/seo-analyzer.ts`
**Config**: `src/config/api.ts` (webhook URL, Crawl4AI URL)

### Constantes Clave
- **Modelo**: `gpt-4o-mini` (`chat.ts:99`)
- **Max tokens**: 1500 (`chat.ts:103`)
- **Max preguntas por sesión**: 3 (`SeoAnalyzer.tsx:10`)
- **Email gate follow-up**: después de 2 preguntas (`SeoAnalyzer.tsx:9`)
- **Max markdown en prompt**: 6000 chars (`system-prompt.ts:3`)
- **Max largo mensaje usuario**: 500 chars (`chat.ts:9`)

### Reglas del Analizador
- El popup de leads es **obligatorio** — no se puede cerrar ni skipear
- El diagnóstico ya está generado pero oculto detrás del popup
- Si OpenAI falla, el error detallado (status + message) se muestra al usuario
- Crawl4AI corre en servidor externo (`crawl4ai.facundo.click`)
- Prompt injection: mensajes del usuario se sanitizan y filtran contra patrones conocidos

---

## Reglas Generales

### Antes de Crear Contenido
1. Verificar en `CONTEXTO-PROYECTO.md` que el tema está DENTRO del scope (topical borders)
2. Identificar si es Core Section o Author Section
3. Analizar la intención de búsqueda con `search-intent-analyzer`
4. Asegurar que el contenido incluye los internal links requeridos

### Estructura del Proyecto Astro
- **Páginas**: `src/pages/`
- **Blog posts**: `src/content/blog/` (archivos .md)
- **Componentes**: `src/components/`
- **Layouts**: `src/layouts/`
- **Estilos**: `src/styles/`

### Redirects 301
- Configurados en `astro.config.mjs` → objeto `redirects`
- Usar cuando se elimina una URL para consolidar contenido (keyword cannibalization)
- Actualizar también `CONTEXTO-PROYECTO.md` al eliminar/absorber un blog post

Redirects activos (ver `astro.config.mjs`):
- `/blog/caso-exito-endado-seo` → `/blog/caso-exit-seo-recambios-auto` (renombrado)
- `/blog/consultor-seo-para-pymes` → `/` (absorbido en homepage)
- `/consultor-seo-chile` → `/` (consolidado en homepage)
- `/seo-ecommerce` → `/` (consolidado en homepage)

### Sitemap y RSS
- El sitemap se genera **automáticamente** con `@astrojs/sitemap` en cada `npm run build`
- RSS feed disponible en `/rss.xml` (generado con `@astrojs/rss`, prerendered)
- Todas las páginas (blog, servicios, landings geo) se incluyen sin configuración adicional
- El `robots.txt` en `public/` ya referencia `sitemap-index.xml`
- **No es necesario editar el sitemap manualmente** — solo hacer build después de crear/eliminar páginas

### Artículos visibles y hoja de lectura
- **`src/data/blog.js`**: `ARTICULOS` son los publicados y `CASOS` los que solo se abren desde la home. El resto queda guardado en `src/content/blog/` y su dirección redirige a `/blog` con un 302 temporal. Los enlaces a un artículo guardado se muestran como texto simple (`sinEnlacesOcultos` en `astro.config.mjs`).
- **Hoja de lectura**: `src/layouts/Lectura.astro` + `src/styles/lectura.css`, en la paleta de la home. La usan artículos y casos. `BlogPostLayout.astro` (diseño anterior) ya no se usa; no importarlo junto a esta, porque arrastra `global.css`.
- **Cómo se escribe un artículo**: 4 a 6 minutos de lectura, `resumen` de 3 frases en el frontmatter, un `h2` por pregunta del lector, párrafos de hasta 3 líneas, tabla solo para comparar y tuteo como en la home. Sin cifras ni casos que no se puedan respaldar.
- **Libros de la repisa**: `src/pages/oficina/libros/[slug].json.ts` arma su texto desde el mismo `.md`. Al publicar un artículo nuevo, darle título de lomo y color en `D.blog` de `libros.js`. En `public/oficina/libros/` quedan solo los casos.

### Features del Blog (diseño anterior)
- **Blog index** (`/blog`): featured posts (top 5 por GSC+Clarity), filtro por categoría (IA en SEO / Todo sobre SEO), búsqueda por texto
- **Blog posts**: copy-to-clipboard en bloques de código, CTA inline contextual inyectado después del 3er H2, related posts con score por tags/categoría
- **RSS CTA**: en blog index y footer de cada post, promoviendo suscripción via RSS

### NO Editar Directamente
- Nunca editar archivos en `dist/` - siempre trabajar en source y hacer build
- Nunca crear contenido fuera del topical border definido

---

## Skills y Agentes Disponibles

| Necesidad | Herramienta |
|-----------|-------------|
| Crear artículo de blog | `blog-post-publisher` + `search-intent-analyzer` |
| Crear página de servicio | `search-intent-analyzer` + edición manual |
| Verificar estructura proyecto | `astro-project-navigator` |
| Analizar competidores | MCP `chrome-devtools` |
| Limpiar código/archivos | `code-cleanup-analyzer` |
| Analizar intención de búsqueda | `search-intent-analyzer` |
| Generar landing geolocalizada | `geo-landing-generator` (`/geo-landing [ciudad]`) |
| Generar imagenes con IA | `scripts/image-gen/generate.py` |
| Keyword research aislado | `keyword-analysis-fz` (agente) |
| Analisis de entropia SEO | `scripts/seo-entropy/analyze.py` |
| Extraer datos GSC | `scripts/gsc-extract/extract.py` |

---

## Referencias

- **Contexto SEO completo**: `CONTEXTO-PROYECTO.md`
- **Agente navegador Astro**: `.claude/agents/astro-project-navigator.md`
- **Agente publicador blog**: `.claude/agents/blog-post-publisher.md`
- **Skill geo-landing**: `.claude/skills/geo-landing-generator/skill.md`
