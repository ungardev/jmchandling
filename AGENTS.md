# AGENTS.md — JMC Handling Site Conventions

This file documents conventions and constraints for any AI agent working on this codebase.
Last updated: 2026-11-05

---

## Brand Tokens

All design decisions MUST use these tokens. Never hardcode hex values.

| Token | Hex | Usage |
|---|---|---|
| `cargo-deep` | `#0F3E51` | Primary brand, hero background, nav glass |
| `cargo-light` | `#A0DDF5` | Light accent, mint-blue |
| `cargo-emerald` | `#5BA8C7` | CTAs, action color, badges (brandboard aqua, WCAG AA on deep) |
| `cargo-ink` | `#0A1F2B` | Body text on light surfaces |
| `cargo-mist` | `#F5F8FA` | Light surface backgrounds |
| `cargo-white` | `#FFFFFF` | Inverse text |

Tailwind classes: `bg-cargo-deep`, `text-cargo-emerald`, `border-cargo-light`, etc.

---

## Typography

- UI font: **Inter** (weights 300–800). Loaded via Google Fonts in `Layout.astro`.
- Mono font: **JetBrains Mono** (AWB numbers). Same loading strategy.
- DO NOT use Poppins, Roboto, or any other font unless explicitly approved.
- Font scale: `text-xs` (12px) · `text-sm` (14px) · `text-base` (16px) · `text-lg` (18px) · `text-xl` (20px) · `text-2xl`–`text-6xl`

---

## i18n Rules

### Dictionary files
- `src/i18n/es.json` — Spanish (default locale, PRIMARY)
- `src/i18n/en.json` — English (secondary locale)
- Both files MUST have identical key trees. Never add a key to only one file.

### Key naming
Dot-notation, lowercase: `services.gseTitle`, `awb.track`, `nav.home`

Top-level namespaces: `nav`, `hero`, `services`, `allies`, `about`, `equipment`, `safety`, `habilitations`, `quote`, `contact`, `company`, `stations`, `footer`, `form`, `common`, `meta`, `home`, `media`

- `home.*` — copy de las secciones de la portada
- `media.alt.*` — texto alternativo de cada imagen (obligatorio: una clave por medio)
- `company.*` — **fuente única de los datos de identidad**: razón social,
  correo, teléfonos, horario, RIF y códigos de certificación. Ningún otro
  namespace repite estos valores. Los valores técnicos que no son copy
  (endpoint del formulario, `_cc`) viven en `src/data/company.ts`.
- `stations.*` — dirección y estación por aeropuerto. La estructura (códigos
  IATA/ICAO, estación principal) vive en `src/data/stations.ts`; el copy en
  `stations.*`. Una estación sin dirección confirmada **no la publica**: el
  bloque se omite, no se inventa.
- `habilitations.*` — las cinco categorías de la RAV 111 (equipos de apoyo en
  plataforma, almacenes de carga y correo, suministro de alimentos y bebidas,
  operador de base fija y AVSEC). La estructura vive en
  `src/data/habilitations.ts`, con el icono de cada categoría.
  **Como las declara el sitio lo decide `habilitationClaim`**:
  - `framework` (por defecto) — el sitio presenta las cinco categorías como el
    marco legal en el que opera y cita su certificado CESEA-021. Es lo que se
    publica mientras el cliente no entregue el anexo "Especificaciones para
    las Operaciones" del certificado.
  - `held` — el sitio afirma que JMC tiene las cinco. **Solo con esa
    confirmación en mano**: es una declaración legal, no una línea de copy.
  Las secciones acreditadas que constan en el folleto del cliente (GSE: 1–8;
  OBF: 1, 4, 6 y 7) viven en las descripciones de esos servicios
  (`services.gseDesc`, `services.obfDesc`), pegadas al servicio que amparan.

### Translation function
```ts
import { useTranslations } from '../i18n/utils';
const t = useTranslations('es' | 'en');
t('services.gseTitle'); // returns string
```

### Adding new copy
1. Add key to BOTH `es.json` AND `en.json`
2. If adding a new page section, add meta keys to `meta.homeTitle`, `meta.homeDesc`, etc.
3. Do NOT hardcode Spanish or English strings in Astro components — always use `t()`.

### Locale routing
- Default route prefix: `/es/` (Spanish)
- Secondary: `/en/`
- Root `/` → `/es/` (302 en `vercel.json`); `src/pages/index.astro` es el fallback
  para otros hostings y detecta `Accept-Language`
- `switchLocalePath(path, target)` in `utils.ts` swaps the locale prefix

### Validation
`npm run i18n:check` verifica: árboles ES/EN idénticos, que cada `t('...')`
resuelva en ambos diccionarios, que cada `altKey` del mapa de medios exista, y
reporta claves huérfanas. **Falla el build.**

---

## Section Anchors

Section IDs are **English and stable in both locales**: `#services`, `#equipment`,
`#allies`, `#safety`. Each section keeps a legacy Spanish alias as a
hidden span (`<span id="capacidades" class="sr-only" aria-hidden="true"></span>`).
**Never delete the aliases** — external links use them.

Legacy aliases in use: `capacidades` (services), `equipos` (equipment),
`seguridad` (safety).

`#about` and `#empresa` no longer point to a home section: the company block
was consolidated into `/es/sobre-jmc` (`/en/about-jmc`). Both ids are still
present on the home as hidden spans so legacy deep links keep resolving, and
`vercel.json` redirects `/es/empresa` → `/es/sobre-jmc` and
`/en/company` → `/en/about-jmc`.

`#operations` is a **retired** section id. The "Operación en plataforma" band
was removed from the home (2026-10-26), but the id survives as a hidden span
between Equipos and Seguridad so old external deep links still resolve.

**No dupliques contenido entre la home y una pagina interna.** Si un bloque
corporativo aparece completo en una pagina dedicada, la home lo enlaza, no lo
repite. La home es: Hero → Capacidades → Allies → Servicios → Equipos →
Seguridad → CTA.

### Banda de habilitaciones (bajo el hero)

`src/components/home/HeroCards.astro` — las cinco categorias de habilitacion
de la RAV 111 con icono y una linea de texto, entre el hero y la cinta de
aliados.

- **Es un campo continuo con el hero, no una losa aparte**: la banda esta en
  `cargo-deep`, el color de la cabecera, y el hero termina en un velo del
  mismo tono. Sin bloques, sin radio y sin sombra: la estructura la da el
  filete (`border-cargo-light/20`), como en la banda de credenciales.
- **El campo es solido hasta su borde inferior**: contra la cinta blanca de
  aliados hay una arista limpia, no un difuminado. Por eso la cabecera, al
  hacer scroll, se funde con la banda (mismo color) en vez de recortarse
  contra ella.
- **Icono arriba, texto abajo**: asi el titulo y el resumen ocupan todo el
  ancho de la columna. Con el icono al lado, el texto se parte en tres lineas
  cortas y la franja se ve apretada.
- **Colores con el criterio de la banda de credenciales**: sobre ink, titulo
  `cargo-white` (16,88:1), resumen `cargo-white/75` (10,13:1) e icono
  `cargo-light` (11,38:1). Nunca `cargo-emerald` como texto.
- **Sin padding superior**: los filetes de las tarjetas caen en el borde
  inferior del hero, que es donde la foto termina de disolverse en ink. La
  banda no arranca con un margen, arranca con una linea.
- **Sin cabecera**: ni titulo, ni parrafo, ni cita de la Gaceta Oficial. La
  banda es una franja, no un bloque de texto. El marco legal vive donde tiene
  respaldo: las credenciales con su vigencia en la banda de seguridad y el
  alcance integro de cada categoria en `/es/sobre-jmc#habilitaciones`. El
  nombre accesible va en `aria-label`.
- **Iconos SVG inline** en `src/components/ui/icons/`, adapted de Lucide
  (ISC License). Sin dependencia npm y sin fuente de iconos: 0 kB de JavaScript.
  Los iconos son decorativos (`aria-hidden`): el texto ya dice lo mismo.
- **El icono es parte del dato** (`src/data/habilitations.ts`), no una decision
  del componente. Cambiar de concepto es una linea.
- **Una linea aqui, el alcance completo alla**: la banda lleva el resumen
  (`habilitations.<clave>.summary`) y la pagina de la empresa las viñetas
  completas (`habilitations.<clave>.bullets`). Nunca el mismo texto dos veces.
- **Etiqueta corta en la banda, nombre oficial en el registro**: la banda usa
  `habilitations.<clave>.label` (dos lineas como maximo) y la pagina de la
  empresa `habilitations.<clave>.title` (la denominacion de la RAV 111). El
  nombre oficial no se pierde: cambia de sitio segun el espacio disponible.
- **`min-h-14` en el titulo** reserva dos lineas: aunque una etiqueta ocupe
  una y otra dos, los cinco resumenes arrancan en la misma linea base. Sin
  esa reserva la franja queda despareja.
- **La banda usa `.reveal-static`, no `.reveal`**: es el unico elemento alto
  que revela. En movil (cinco tarjetas apiladas) y en tableta (tres filas) la
  linea de tiempo de vista reparte el encendido a lo largo de todo el
  desplazamiento y el texto se ve atenuado —ademas desplazado— mientras se
  scrollea. Con `.reveal-static` el contenido se muestra siempre a pleno
  brillo por debajo de `lg`; el revelado se queda para las pantallas grandes,
  donde la banda es una sola fila y el encendido ocurre de inmediato.

### Margenes del hero y de la banda (una sola escala)

El margen del hero y el de la banda **no se suman**: son el mismo numero, y
ese numero es el del aire sobre y bajo las tarjetas.

| Elemento | Valor |
|---|---|
| Hero · padding inferior (el aire bajo el CTA) | `pb-12 md:pb-14 lg:pb-16` |
| Banda · padding superior | **0** — sus filetes caen en el borde inferior del hero, que es donde la foto termina de disolverse en ink |
| Banda · padding inferior | `pb-12 md:pb-14 lg:pb-16` |

Consecuencias que no se deben deshacer:
- El unico aire entre el CTA y los filetes es el padding del hero. La banda
  no "empieza con un margen": empieza con una linea.
- El aire bajo las tarjetas tiene la misma medida que el de arriba: el campo
  oscuro queda simétrico.
- El padding inferior de la banda tiene la misma medida que el del hero: el
  campo oscuro queda simetrico, el mismo aire sobre las tarjetas que bajo
  ellas.
- Como el `<ul>` de las tarjetas empieza en el pliegue, su linea de tiempo de
  vista arranca en `entry 0%`: el texto nunca se ve atenuado en el primer
  pintado.

### Transiciones de la home (velos, no cortes)

La home no pega secciones: las disuelve. Los dos velos son el mecanismo y
**no se quitan** (no es "optimizacion", es el diseño de las transiciones):

| Velo | Donde | Que hace |
|---|---|---|
| Hero → banda | `Hero.astro`, capa inferior `h-40 bg-gradient-to-t from-cargo-deep to-transparent` | Disuelve la foto en `cargo-deep`, el mismo tono de la banda: hero y banda son un unico campo continuo, sin costura. Sin el, el borde inferior del hero es ink a la izquierda pero foto a la derecha (el velo horizontal llega a `ink/25`) y el corte contra la banda queda irregular |

**La banda no difumina hacia blanco.** Termina en un campo `cargo-deep` solido y
contra la cinta blanca de aliados hay una arista limpia, como en las otras
separaciones de la home. El sitio no difumina hacia blanco en ningun punto, y
un degradado largo entre ink y blanco estira los tonos medios desaturados: una
franja gris sucia sobre muchisima pantalla.

### Acordeon de servicios (catalogo de la home)

`src/components/home/ServiceAccordion.astro` — el catalogo de servicios vive
aqui, no en `/es/servicios` (que redirige con 301 a `/#services`).

- **La fila colapsada es una fila de la retícula de 12 columnas**: numero (1) ·
  titulo (4) · descripcion (6) · chevron (1). Con la retícula las cinco
  descripciones alinean en columna; con el flujo libre cada una arrancaba donde
  acababa su titulo y el bloque se leia como un zigzag. La fila va de **70 px**,
  no de 170.
- **En movil la fila es solo numero + titulo** (~60 px): las descripciones
  miden 75 a 135 caracteres y en 330 px de ancho ocupaban de tres a cinco
  lineas de texto pequeño. El detalle aparece al abrir.
- **El chevron** (`ui/icons/ChevronDown.astro`) gira 180° al abrir y es
  decorativo (`aria-hidden`): el `<summary>` ya anuncia el estado abierto o
  cerrado. La fila cambia de `mist` a `white` al hover, para que se vea que es
  clicable; el foco conserva el anillo global.
- **La foto del panel es `lg:sticky lg:top-24` y NO lleva `parallax`**: el
  parallax tambien anima la posicion vertical y se pelea con el sticky. Con el
  sticky la foto acompana la lectura del alcance y desaparece el hueco que
  dejaba bajo la imagen.
- **Las viñetas del alcance son una lista vertical**, no un `flex-wrap`: en
  fila se leen como un parrafo corrido.
- **El CTA por familia ("Cotizar GSE") vive dentro del panel, nunca dentro
  del `<summary>`**: el contenido de un `<summary>` solo admite *phrasing
  content*, el clic de un enlace dentro alterna el panel, y MDN advierte que
  algunos navegadores le asignan al `<summary>` un rol de boton, lo que
  **elimina todos los roles de sus hijos**. Ademas, cinco CTAs en las filas
  colapsadas convierten el catalogo en un muro de botones.
- Por lo mismo, `ui/IndexLabel.astro` es un `<span>` y no un `<p>`.
- **Las descripciones de familia caben en una linea**: maximo ~80 caracteres.
  Si una crece, se recorta el copy, no se rompe el ritmo de la retícula.

### Slider de servicios (catalogo de la home)

`src/components/home/ServicesSlider.astro` — el catalogo de servicios: una
imagen y su alcance a la vez, con paginador numerado. Sustituye al acordeon de
filas que habia antes (su patron se documento en la version anterior de este
archivo).

- **La piel es nuestra, no la del componente de referencia**: campo opaco
  `cargo-deep` con `border-cargo-light/20`, sin `backdrop-filter`, sin radio y
  sin color de marca ajeno. El panel se solapa sobre la imagen 64 px
  (`lg:-ml-16`), como en la referencia.
- **Alto de fila fijo** (`lg:h-[560px]`): asi la imagen no cambia de recorte
  al cambiar de diapositiva y el paginador no salta. El panel es lo unico que
  puede desbordar, y entonces se desplaza dentro de el
  (`overflow-y-auto overscroll-contain`).
- **El hash se LEE, nunca se escribe**: al cargar se lee `location.hash` y se
  abre la diapositiva correspondiente; cambiar de diapositiva no reescribe la
  URL (escribirla la meteria en el historial y el omnibox completaria la URL
  al teclear el dominio).
- **El script va `is:inline`**: el sitio sigue sin un solo `.js` en `dist/`
  (los ~700 bytes del carrusel van dentro del HTML).
- **La foto de cada familia es dato, no codigo**: `src/data/serviceMedia.ts`
  mapea familia a foto. Cambiar una foto es una linea. Las fotos actuales
  son de la operacion real de JMC, pero **no todas depictan su familia**
  (no hay imagen de limpieza ni de servicio a pasajeros): hay que pedirselas
  al cliente.
- A11y: `aria-roledescription="carrusel"`, cada diapositiva con
  `aria-roledescription="diapositiva"` y `inert` cuando no esta activa, el
  paginador con `aria-current`, las imagenes inactivas con `aria-hidden`, y
  las flechas izquierda/derecha sobre la region.

Deep-link targets that must keep resolving:
- Service families on the home page: `#ramp-gse`, `#aircraft-care`,
  `#fbo-operations`, `#passenger-services`, `#gse-maintenance`
  (each slide of `ServicesSlider.astro` carries `data-id={family.key}` and the
  slider reads the hash on load).
- Equipment cards: `#equipment-carrucha`, `#equipment-tractor`,
  `#equipment-tractorService`, `#equipment-water`, `#equipment-belt`,
  `#equipment-gpu`.

These deep links are **read**, never **written**. `ServicesSlider.astro` opens
the slide that matches `location.hash` on load, but it does not put the fragment
back into the URL when the slide is changed. If it did, that
URL would land in the browser history and the omnibox would complete it when
the user types the domain — entering the site would always open a panel
instead of the home.

---

## Component Conventions

### File naming
- Astro components: `PascalCase.astro` (e.g. `ServiceDetail.astro`)
- UI primitives: `PascalCase.astro` (e.g. `Button.astro`)

### No framework JS
React was removed on purpose. There are **no `client:*` islands** and no framework
integrations in `astro.config.mjs`. Budget: **≤10 kB gzip of JS per page** — the
site currently ships **0 kB**. Use CSS-first or small vanilla `<script>` blocks.

### Props typing
Every Astro component MUST export an `interface Props` and destructure from `Astro.props`:

```astro
---
import type { Locale } from '../../i18n/utils';

export interface Props {
  locale: Locale;
  variant?: 'primary' | 'secondary';
  class?: string;
}

const { locale, variant = 'primary', class: className = '' } = Astro.props;
---
```

### HTML lang attribute
Layout sets `<html lang={locale}>` automatically. Pages pass `locale` to Layout.

### Header / Navigation

`src/components/global/Header.astro` — the header is a **3-column grid**:

```
grid-cols-[1fr_auto]                              (movil: logo | boton de menu)
lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]  (escritorio)
```

- Cell 1: logo (`justify-self-start`). Cell 2: nav links (`justify-self-center`).
  Cell 3: CTA + ES/EN (`justify-self-end`).
- The nav is centered **on the page axis**, not inside the remaining space: the
  two `1fr` side columns are equal by construction, so the `auto` center column
  lands exactly on the page axis. Do not replace the grid with `flex justify-between`
  — that centers the nav in the leftover space, not on the page axis.
- Below `lg` the nav group is `display:none`, so it is not a grid item: the logo
  falls in column 1 and the menu button in column 2. One DOM serves both layouts.
- **Primary nav = Inicio · Capacidades · Sobre JMC.** "Contacto" is the button on
  the right, not a nav link. The button reuses the `nav.contact` key; `quote.submit`
  ("Enviar solicitud") belongs to the in-page CTAs and the form submit.
- Only one item may be current at a time. An in-page anchor (`/#services`) is
  **not** a current page: the home is already marked by "Inicio". The current
  page is marked by the source color alone (`aria-current="page"` too).
- The header is `bg-cargo-deep`, so the global focus ring (`cargo-deep`) would be
  invisible on it. `.header-nav :focus-visible` overrides it with `cargo-light`
  (7.74:1 on `cargo-deep`).
- The header never rewrites the URL. The nav does not write the fragment of a
  service family when a panel is opened (see "Section Anchors"): a rewritten
  URL would sit in the browser history and the omnibox would complete it when
  the user types the domain.

---

## CSS / Tailwind Conventions

### Custom utility classes (defined in `src/styles/global.css`)
- `.btn-primary`, `.btn-secondary`, `.btn-ghost` — button variants
- `.badge-cert` — certification badge pill (fondo claro: texto `cargo-deep`)
- `.nav-link` — nav link: el unico indicador de estado es el color de la fuente
  (`white/75` -> `white`). Nunca dibuja linea, ni en hover ni en la pagina actual
  (`.nav-link.active` = fuente en blanco pleno).
- `.header-nav` — scope del header. Redefine el anillo de foco a `cargo-light`
  (el global `cargo-deep` seria invisible sobre el fondo `cargo-deep`).
- `.field-control` — form input control
- `.skip-to-content` — accessibility skip link
- `.section-pad` — section vertical padding
- `.container-max` — page container (`max-w-7xl`)
- `.eyebrow`, `.eyebrow-on-light`, `.eyebrow-on-dark` — etiqueta superior de seccion
- `.type-h2`, `.type-h3`, `.type-lead`, `.type-body`, `.type-meta`, `.type-figure` — escala tipografica por rol
- `.grid-12` — retícula base: 4 columnas móvil, 8 en `md`, 12 en `lg`
- `.animate-fade-up`, `.animate-fade-in` — entrance animations

> `.glass`, `.glass-dark`, `.text-gradient-emerald` and `.card-service` are **not
> defined** in `global.css`. Create them if you use them, or avoid referencing them.

### DO NOT
- Hardcode hex colors in components (use Tailwind `text-cargo-*`, `bg-cargo-*`)
- Use `@apply` in component-scoped styles (use utility classes)
- Use `!important` except for accessibility overrides
- Use arbitrary values like `bg-[#0F3E51]` (use the token)

---

## Visual Hierarchy

- **Type scale by role.** Every text belongs to exactly one role, and every
  role has exactly one size: `.type-h2` (section heading), `.type-h3` (card
  heading), `.type-lead` (intro paragraph), `.type-body` (reading copy),
  `.type-meta` (supporting text), `.type-figure` (metric), `.eyebrow`
  (informative label). Never invent loose sizes.
- **No `<h3>` may render smaller than the paragraph it accompanies.** If the
  heading sits below the body copy, raise the heading.
- **Canonical section order:** `H2 → lead → content → support`. The `.eyebrow`
  label is **not mandatory** and does not always open: use it only where it
  carries information (content type, standard, station). Repeating it on every
  section is template noise — see the anti-slop list below.
- **One numbering system.** Block numbers (`01`, `02`…) live in the margin via
  `IndexLabel.astro` and follow the same rhythm in services, equipment,
  safety and contact. Never number ad hoc ("01 ·", "1.").
- **Credentials are declared, documents are consulted.** The CESEA-021 and
  CASMS-079 certificate scans must not be displayed on the home page. The home
  shows a **register of three accreditations**: allegorical mark → code →
  title → issuer → validity. The internal pages render the full row through
  `src/components/ui/Credential.astro` (data in `src/data/credentials.ts`);
  the original opens on demand in a new tab.
- **The credential mark is allegorical, never an official seal.**
  `src/components/ui/CredentialMark.astro` draws the *concept* (authorisation,
  managed system, norm). No wreaths, no state arms, no ribbons, no stars —
  nothing that could read as a government or third-party seal. The mark is
  `aria-hidden`; the verifiable fact always travels as text.
- **Facts come from the primary source** (the INAC certificate, the brand
  brochure). Never invent validity dates, codes or issuing authorities —
  report them as pending business validation instead.

### One job per surface

Contact information appears in three places, and each has a **single** job.
Never let two of them render the same block:

| Surface | Job | Renders |
|---|---|---|
| `RequestPrompt` (home CTA) | **Convert.** | headline + lead + button + a one-line contact rail (mono, no labels) |
| `Footer` (every page) | **Locate.** technical reference | station, address, email, phones, hours, RIF, cert codes — in mono, small |
| `ContactInfo` (contact page) | **Operate.** full register | the same facts, labelled, next to the form |

The CTA's rail and the Footer's list do overlap on purpose: the rail is a
shortcut for someone deciding whether to call now, the Footer is the
reference. What is forbidden is the CTA growing a **labelled `<dl>`** of
contact fields — that is what made the two blocks look identical.

The CTA must never restate the hours in prose *and* list them again: one
mention, in the rail.

---

## Anti-slop list (Swiss / editorial technical direction)

The site's visual direction is **Swiss / technical editorial**: asymmetric
12-column grid, horizontal rules, air, strong typography, metadata in mono.
These patterns are forbidden — they are what makes a site look generated by a
template:

- Decorative `.eyebrow` repeated on every section.
- Value chips, pills and walls of metrics (`+30 años · CESEA · 24/7`).
- The universal `↗` arrow on every link — one arrow, only on primary CTAs,
  as an inline SVG (`src/components/ui/icons/`).
- Hand-written CTAs — everything goes through `Button.astro` /
  `ActionLink.astro`.
- Effect phrases ("La seguridad no se declara. Se opera.").
- Template imperatives ("Explore nuestras capacidades").
- Cards with shadow + radius + own background — structure comes from rules.
- `text-center` on body copy — operational content aligns left. A lone display
  heading may be centred (the allies tape does), but never a paragraph, a grid
  of content, or a list.
- Text walls joined with `;` — one fact per sentence.
- The same CTA repeated three times on one page.
- Icon + label redundancy.

---

## Accessibility (WCAG 2.1 AA)

- Every `<img>` must have `alt` text (decorative images: `alt=""` + `aria-hidden="true"`)
- Every interactive element must be keyboard reachable
- `focus-visible` must use the deep outline: `outline: 2px solid var(--color-cargo-deep)`.
  `cargo-emerald` is **not** allowed on the focus ring — 2.67:1 on `cargo-white`
  and 2.50:1 on `cargo-mist`, both below the 3:1 that WCAG 1.4.11 requires for
  non-text contrast. `cargo-deep` gives 11.49:1 and 10.77:1.
- `prefers-reduced-motion` media query in `global.css` disables animations globally
- Skip-to-content link in `Layout.astro`
- Form inputs: `label` + `aria-label` on icon-only buttons
- Color contrast: minimum **4.5:1** for normal text, **3:1** for large text
  (>=24px, or >=18.66px bold). Measured ratios for the brand tokens:

  | fg | bg | ratio |
  |---|---|---|
  | `cargo-white` | `cargo-deep` | 11.49:1 |
  | `cargo-white` | `cargo-ink` | 16.88:1 |
  | `cargo-light` | `cargo-deep` | 7.74:1 |
  | `cargo-light` | `cargo-ink` | 11.38:1 |
  | `cargo-deep` | `cargo-white` | 11.49:1 |
  | `cargo-deep` | `cargo-mist` | 10.77:1 |
  | `cargo-deep` | `cargo-light` | 7.74:1 |
  | `cargo-emerald` | `cargo-deep` | **4.31:1 — NO usar como texto pequeno** |
  | `cargo-emerald` | `cargo-white` | **2.67:1 — NO usar como texto** |

  **Regla:** `cargo-emerald` es color de borde, subrayado y decoracion. Para
  texto usar `cargo-deep` (sobre fondos claros) o `cargo-light` (sobre oscuros).
  Para etiquetas de seccion usar siempre el token `.eyebrow` + `.eyebrow-on-light`
  / `.eyebrow-on-dark`, nunca `text-cargo-emerald`.
  `cargo-emerald` tampoco se usa en el anillo de foco (ver arriba).

---

## File Structure

```
src/
├── components/
│   ├── global/     Header.astro, Footer.astro
│   ├── home/       Hero, HeroCards (banda de habilitaciones), AlliesStrip, ServiceAccordion,
│   │               EquipmentGrid, SafetySection, RequestPrompt
│   ├── pages/      AboutPage.astro, ContactPage.astro (compartidos ES/EN)
│   ├── contact/    QuoteForm.astro, ContactInfo.astro, FormStatus.astro
│   └── ui/         Button.astro, ActionLink.astro, Badge.astro, Section.astro,
│                   Credential.astro, CredentialMark.astro, IndexLabel.astro,
│                   Label.astro,
│                   Figure.astro, SpecTable.astro, icons/
├── data/           siteContent.ts, allies.ts, credentials.ts, stations.ts,
│                   habilitations.ts, reasons.ts, serviceMedia.ts,
│                   media.generated.ts (GENERATED)
├── i18n/           es.json, en.json, utils.ts
├── layouts/        Layout.astro
├── pages/
│   ├── index.astro         (root redirect)
│   ├── es/  {index,servicios,contacto,cotizacion,sobre-jmc}.astro
│   └── en/  {index,services,contact,quote,about-jmc}.astro
└── styles/       global.css

media-raw/                 photo masters, NOT tracked by git (504 MB)
├── equipment/  11 Canon R5 photos of GSE
├── services/   40 iPhone photos of ramp and cargo operations
├── allies/     raster logos (sources for the SVG/WebP outputs)
└── _quarantine/ AI-generated images — DO NOT USE

public/assets/
├── photos/{hero,equipment,services,families}/   WebP derivatives (tracked)
├── photos/manifest.json                          full library, 0 kB of JS
├── photos/video/                                 pushback.webm/.mp4 + poster (reservado, sin uso)
├── allies/                                       SVG/WebP, kebab-case
├── brand/                                        isotipo and wordmark
└── og/                                           jmc-og-{es,en}.png

scripts/
├── media-map.json        semantic media map (MASTER — edit this)
├── optimize-assets.mjs   WebP pipeline, video transcode, OG raster
├── check-i18n.mjs        i18n integrity checker
└── check-links.py        internal link + fragment validator

docs/
├── Brochure 2 JMC.pdf            material del cliente (folleto)
├── Funciones_Equipos_Aeropuerto.pdf   manual de equipos del cliente
├── negocio-propuesta-correo-zoho.md   propuesta comercial de correo (cliente)
└── negocio-runbook-email.md           procedimiento operativo de implantación
```

> `docs/negocio-*` son documentos **de negocio**, no de sitio: no los publica
> Astro, no llevan i18n y no se validan con `npm run verify`. Contienen
> procedimientos para terceros (DNS, Zoho, facturación) y cifras comerciales.
> Cuando cambie el estado real del dominio, el formulario o la razón social del
> cliente, hay que actualizarlos en el mismo commit que el cambio.

---

## Media & Assets

- The **master** media map is `scripts/media-map.json`. Edit it, then run
  `npm run optimize:assets`. Never edit `src/data/media.generated.ts` by hand.
- Every image has an `altKey` in `media.alt.*` (es + en) describing **what is
  actually visible**.
- **Alt text must match the photo, not the label.** The 2026 audit found 5 of 7
  GSE photos mis-labelled (a GPU photo captioned as a water cart, etc). Before
  assigning an image to a slot, open the master and look at it. Never caption a
  photo as equipment it does not show.
- The photo library covers **ramp, cargo and GSE**. There are no photos of
  aircraft interior cleaning, passenger service or the workshop — those families
  use the legacy photos assigned to them (`family-aircraft-care`,
  `family-passenger-services`, `family-gse-maintenance`). **Never reuse a ramp
  photo to depict another activity.**
- Never use AI-generated images (`media-raw/_quarantine/`). Never use placeholders.
- Photo masters are never committed. Only the WebP derivatives are.
- **The 15 `gallery-*` photos are a curated library, not dead code.** None of
  them is rendered by a component today: the home band that used six of them
  ("Operación en plataforma") was removed on 2026-10-26, and nine had already
  been retired before that. They stay in `scripts/media-map.json` with their
  `altKey` in `media.alt.*` **on purpose** — `check-i18n.mjs` errors out if a
  mapped image loses its `altKey`, and the library is the ready source for a
  future band. Reusing a `gallery-*` photo does **not** require touching
  `media-map.json`. The same applies to `public/assets/photos/video/`
  (`pushback.webm` / `.mp4` + poster): it is unreferenced but kept in the repo.
  Delete any of these only with the client's approval — `media-raw/` is not
  tracked by git, so the master is not recoverable from the repository.

### Art-directed crops (`sets`)

An item in `media-map.json` may declare `sets` instead of `widths` to get
art-directed variants (one per breakpoint):

```json
{ "name": "wide", "aspect": "16:9", "position": "attention", "widths": [1280, 1920] }
```

- `position`: `"attention"` (sharp picks the most informative region — use this
  for hero shots), `"entropy"`, a gravity (`"top" | "centre" | "bottom" | …`)
  or `{ top, left }` pixel offsets.
- Files are emitted as `<id>-<set>-<width>.webp`; `media.generated.ts` exports
  them as `ArtDirectedAsset` with `sets: { wide, tall }`.
- Consume them with `<picture>` + `<source media="...">` (see `Hero.astro`).
- Always read back the generated WebP to confirm the crop still shows the
  subject — `attention` can pick an unexpected region.

### Hero

- **Single photo, no carousel.** The hero uses `hero-gse-ramp` (art-directed:
  `wide` 16:9 for desktop, `tall` 4:5 for mobile).
- Text sits over the **left** third; the overlay combines a vertical and a
  horizontal `cargo-ink` gradient. Verify contrast stays ≥ 4.5:1 in the
  worst-case pixel of each text zone (measured ≥ 5.69:1 after the 2026
  legibility pass; the caption bar carries its own `bg-cargo-ink/85`).

### Ally logos (`public/assets/allies/`)

- The SVG viewBox must be **cropped to the ink**. Several originals were
  exports of a full web page and carried 70-85% empty canvas, which made the
  logo render at a fraction of its box. Crop the viewBox (and any `width` /
  `height` attributes that must stay in sync) so the content fills the box.
- `src/data/allies.ts` carries `width`, `height` (intrinsic, for CLS),
  `displayHeight` (render size) and `capOffset` (vertical offset).
  `displayHeight` is set by **optical weight**, not by a uniform height:
  lockups with a symbol (Copa, Laser) need more height for their wordmark to
  match the single-line wordmarks. The value is derived from the **cap
  height** of each logo, normalised to a common target:
  `displayHeight = 40 * (box height / cap height)`.
  Because the six boxes have different compositions (Copa stacks a script
  wordmark over "Airlines", Laser and Iberia are horizontal lockups with a
  symbol, Estelar and Aerotur carry a tagline or a stroke), the boxes do
  **not** share a cap position. Each logo therefore declares a `capOffset`
  in px so every wordmark sits on the same cap line:
  `capOffset = max(capTop) - capTop`.
  The CSS utility `.ally-logo` reads `--ally-h` and `--ally-cap`; the scale
  factor is 1 on desktop, 0.82 between 640px and 1024px and 0.58 below
  640px — it applies to the offset too, so the alignment holds at every scale.
- The allies band is a **moving tape**, not a full-screen section and not a
  carousel. It is sized by its content (no `100svh`) so it reads as a
  deliberate band in the home rhythm.
- The tape's single heading is **centred on the page axis**
  (`mx-auto max-w-4xl text-center`). It is a lone display heading, not body
  copy, and the symmetry against the full-bleed tape is the point. Do not
  "fix" it back to left.
- **The tape is CSS-only. Keep it at 0 kB of JS.** The DOM holds two
  identical lists; both run the same keyframe, so the second always sits one
  lap ahead and the loop has no seam. The final translate is
  `-(100% + gap)` — the list's own width plus the gap that separates it from
  the next one.
- The **pause on `:hover` and `:focus-within` is mandatory**. Anyone using
  the keyboard or the pointer has to be able to stop the motion to read.
- The duplicated list carries `aria-hidden="true"` so screen readers announce
  six logos, not twelve. Because of that, **never put a link inside the
  tape** — it would be unreachable for them.
- The tape is `role="group"` with `tabindex="0"`: a scrollable region must be
  keyboard reachable (WCAG 2.1.1). Under `prefers-reduced-motion` the
  animation is cancelled and the tape becomes a swipeable row with
  `scroll-snap`.
- `.ally-marquee-track` uses **`align-items: flex-start`**, never `center`:
  with `center` the browser centres the logo's *margin box*, so the cap
  offset would only be applied by half and the cap lines would drift apart.
- A **raster** logo must not ship with a solid colour box baked in. Estelar
  arrived as white-on-navy in a flat PNG; `scripts/optimize-assets.mjs`
  applies a **knockout** (declared per ally in `ALLY_KNOCKOUTS`) that turns
  the solid background transparent, keeps the antialiasing and retones the
  ink to `cargo-deep`. Never ship the boxed original.
- A wordmark rendered via `<text>` with a web font is unreliable — an SVG in
  an `<img>` is an isolated context and cannot load Google Fonts. Convert the
  text to paths instead (the Aerotur wordmark is Inter SemiBold as paths).

---

## Commands

```bash
npm install           # Install dependencies
npm run dev          # Dev server :4321
npm run check        # astro check — 0 errors
npm run build        # Static build → dist/
npm run preview      # Preview dist/
npm run format       # Prettier format
npm run lint         # ESLint
npm run i18n:check   # ES/EN tree parity + referenced keys + altKeys
npm run check:links  # internal links + #fragment targets
npm run optimize:assets  # media-raw/ → public/assets/photos/ (WebP + video + OG)
npm run verify       # i18n:check + check + build + check:links  ← gate before every commit
```

### sharp on Linux/WSL

If `sharp` fails to load libvips:

```bash
export LD_LIBRARY_PATH="$PWD/node_modules/@img/sharp-linux-x64/node_modules/@img/sharp-libvips-linux-x64/lib"
```

---

## Deployment

See `DEPLOYMENT.md` for detailed steps (Vercel + HostGator).

Key constraint: `output: 'static'` in `astro.config.mjs`. Never switch to `server` or `hybrid` without updating deployment docs.

---

## Known Integration Points

### Contact Form
`src/components/contact/QuoteForm.astro` — FormSubmit.co. No backend. To change recipients: update `action`, `_cc`, and `_subject` hidden inputs.

---

## DO's and DON'Ts

### DO
- Use Tailwind utility classes for all styling
- Use the `cargo-*` design tokens consistently
- Add new i18n keys to both `es.json` AND `en.json`
- Use `aria-label` on icon-only buttons
- Use `loading="lazy"` on non-hero images
- Test keyboard navigation after adding interactive components
- Add `width`/`height` to every `<img>` (no layout shift)
- Run `npm run verify` before committing
- Use real photography; never placeholders, never AI-generated imagery

### DON'T
- Hardcode hex colors in HTML/Tailwind
- Add Spanish/English strings directly in Astro templates
- Use `var(--color-cargo-*)` in Tailwind classes (use `cargo-*` directly)
- Create new pages without adding them to the sitemap
- Use `<script>` tags without `is:inline` unless the script needs bundling
- Remove `prefers-reduced-motion` from `global.css`
- Reintroduce React/Vue/Svelte or any `client:*` island
- Commit the photo masters in `media-raw/`
- Invent copy in a single dictionary only
- Delete the legacy section anchors (`capacidades`, `equipos`, `empresa`, `seguridad`)
- Use Poppins, Roboto, Montserrat or any font outside Inter + JetBrains Mono
