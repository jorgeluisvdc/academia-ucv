# AcademIA — Design System
> **Fuente de verdad visual · v2.0**
> Basado en las referencias de diseño `stitch/` (login, dashboard, listado y detalle de tareas, logo, paleta) · Última revisión: 2026-07-21

---

## 1. Identidad visual

**AcademIA** es una plataforma de gestión académica para estudiantes de maestría. Su personalidad visual combina la claridad funcional de Linear con la calidez estructurada de Notion, pero con una voz propia: **rigurosa sin ser fría, moderna sin ser frívola**.

El estudiante de posgrado vive entre deadlines, lecturas y la carga cognitiva de múltiples proyectos. El diseño debe reducir esa fricción, no añadirla.

**Principio rector:** *Cada píxel justifica su presencia.*

### 1.1 Logo

El isotipo de AcademIA es un escudo/hexágono en azul marino (`#1F4E79`) con un acento en forma de "chevron" en teal (`#2EC4B6`) y un punto navy debajo, evocando un birrete/libro abierto estilizado. El wordmark "AcademIA" acompaña siempre al isotipo (horizontal en el sidebar, apilado en pantallas de autenticación). Archivo fuente: `public/logo.png`.

---

## 2. Paleta de colores

Paleta tomada directamente de `stitch/paleta_colores.png`: azul marino, teal y naranja sobre un fondo cálido crema (no gris frío).

### 2.1 Tokens primitivos — Fondo cálido

| Token | Hex | Uso |
|---|---|---|
| `--color-cream-000` | `#FFFFFF` | Card background (light) |
| `--color-cream-050` | `#FCF3EC` | Superficie base (light) |
| `--color-cream-100` | `#F3E9E0` | Muted background, hover sutil |
| `--color-cream-200` | `#EBDFD3` | Border sutil (light) |
| `--color-navy-950`  | `#0C1A24` | Texto principal / superficie base (dark) |
| `--color-navy-900`  | `#16232E` | Superficie base (dark) |
| `--color-navy-800`  | `#1D2C39` | Card background (dark) |
| `--color-navy-700`  | `#2C3F4E` | Border sutil (dark) |

### 2.2 Color primario — Navy académico

El primario es el azul marino de biblioteca/birrete del logo: serio, institucional, cálido en contraste con el fondo crema.

| Token | Hex | Descripción |
|---|---|---|
| `--color-primary-700` | `#163C5C` | Hover sobre superficies oscuras |
| `--color-primary-600` | `#1F4E79` | Acción principal, botón primario, marca |
| `--color-primary-400` | `#5B93C4` | Accent sobre fondos oscuros (dark mode) |
| `--color-primary-100` | `#DCE7F0` | Tinted background, badge |
| `--color-primary-050` | `#EEF4F9` | Hover row, selección |

### 2.3 Color secundario — Teal

Acento vivo para estados positivos ("completada"), el panel decorativo de login y elementos interactivos secundarios.

| Token | Hex | Descripción |
|---|---|---|
| `--color-secondary-600` | `#1F8A80` | Texto sobre tinte teal |
| `--color-secondary-500` | `#2EC4B6` | Acento principal, panel decorativo |
| `--color-secondary-100` | `#D6F5F1` | Tinted background, badge "baja prioridad" |

### 2.4 Color terciario — Naranja cálido

Contrapunto cálido: prioridad media, hitos próximos a vencer.

| Token | Hex | Uso |
|---|---|---|
| `--color-tertiary-600` | `#C97830` | Texto sobre tinte naranja |
| `--color-tertiary-500` | `#F4A261` | Destacado, prioridad media |
| `--color-tertiary-100` | `#FDEBDA` | Tinted badge |

### 2.5 Neutral cálido

| Token | Hex | Descripción |
|---|---|---|
| `--color-neutral-700` | `#4A4542` | Texto body, labels |
| `--color-neutral-500` | `#726D6A` | Texto de apoyo, metadatos |
| `--color-neutral-300` | `#ACA7A3` | Dividers, placeholders |

### 2.6 Semáforo de prioridad

Inspirado en los deadlines académicos: urgencia sin alarmismo.

| Nivel | Token | Hex | Ícono sugerido |
|---|---|---|---|
| Alta | `--color-priority-high` | `#E5484D` | `circle-alert` |
| Media | `--color-priority-mid` | `#F4A261` (terciario) | `clock` |
| Baja | `--color-priority-low` | `#2EC4B6` (secundario) | `check-circle` |
| Sin prioridad | `--color-priority-none` | `#ACA7A3` | `minus-circle` |

### 2.7 Tokens semánticos

```css
/* Modo claro */
:root {
  --bg-base:        var(--color-cream-050);
  --bg-surface:     var(--color-cream-000);
  --bg-overlay:     rgba(0, 0, 0, 0.04);
  --border-default: var(--color-cream-200);
  --border-strong:  var(--color-neutral-300);
  --text-primary:   var(--color-neutral-700);
  --text-secondary: var(--color-neutral-500);
  --text-inverse:   var(--color-cream-000);
  --interactive:    var(--color-primary-600);
  --interactive-hover: var(--color-primary-700);
  --focus-ring:     var(--color-secondary-500);
}

/* Modo oscuro */
[data-theme="dark"] {
  --bg-base:        var(--color-navy-900);
  --bg-surface:     var(--color-navy-800);
  --bg-overlay:     rgba(255, 255, 255, 0.05);
  --border-default: var(--color-navy-700);
  --border-strong:  #3A4F60;
  --text-primary:   #EDE7DF;
  --text-secondary: #A9B7C2;
  --text-inverse:   var(--color-navy-950);
  --interactive:    var(--color-primary-400);
  --interactive-hover: var(--color-secondary-500);
  --focus-ring:     var(--color-secondary-500);
}
```

---

## 3. Tipografía

### 3.1 Stack tipográfico

| Rol | Fuente | Fallback | Carácter |
|---|---|---|---|
| **Display / Headings** | `Inter` | `system-ui`, `sans-serif` | Neutral, muy legible, coherente con el resto de la interfaz |
| **Body / UI** | `Inter` | `system-ui`, `sans-serif` | Legible en densidades altas |
| **Label / Caps** | `Inter` | `system-ui`, `sans-serif` | Peso semibold + tracking amplio para uppercase labels |

> **Justificación:** la referencia visual de `stitch/paleta_colores.png` usa una sola familia (Inter) tanto para headline como body y label. Se descarta la combinación Geist/Inter/JetBrains Mono de la v1 en favor de una sola familia tipográfica, más simple y fiel a la referencia — la jerarquía se construye con peso y tamaño, no con familias distintas.

### 3.2 Escala de tamaños

Sistema modular con ratio `1.25` (Major Third), base 16 px.

```css
:root {
  /* --- Tamaños --- */
  --text-xs:   0.75rem;   /* 12px — metadatos, timestamps */
  --text-sm:   0.875rem;  /* 14px — labels, helper text */
  --text-base: 1rem;      /* 16px — body por defecto */
  --text-md:   1.125rem;  /* 18px — body destacado */
  --text-lg:   1.25rem;   /* 20px — subtítulos de sección */
  --text-xl:   1.5rem;    /* 24px — título de página (móvil) */
  --text-2xl:  1.875rem;  /* 30px — título de página (desktop) */
  --text-3xl:  2.25rem;   /* 36px — hero, pantallas vacías */

  /* --- Pesos --- */
  --font-normal:   400;
  --font-medium:   500;
  --font-semibold: 600;
  --font-bold:     700;

  /* --- Interlineado --- */
  --leading-tight:  1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.625;

  /* --- Letter spacing --- */
  --tracking-tight:  -0.02em;  /* Headings grandes */
  --tracking-normal:  0em;
  --tracking-wide:    0.06em;  /* Caps, labels */
}
```

### 3.3 Uso adaptable (móvil → escritorio)

```css
/* Clamp para escalar sin media queries explícitas */
h1 { font-size: clamp(var(--text-xl), 4vw, var(--text-3xl)); }
h2 { font-size: clamp(var(--text-lg), 3vw, var(--text-2xl)); }
h3 { font-size: clamp(var(--text-base), 2vw, var(--text-xl)); }
p  { font-size: var(--text-base); line-height: var(--leading-relaxed); }
```

---

## 4. Espaciado

Sistema base de **4 px**. Todos los valores son múltiplos.

```css
:root {
  --space-1:  0.25rem;   /*  4px */
  --space-2:  0.5rem;    /*  8px */
  --space-3:  0.75rem;   /* 12px */
  --space-4:  1rem;      /* 16px — unidad estándar */
  --space-5:  1.25rem;   /* 20px */
  --space-6:  1.5rem;    /* 24px */
  --space-8:  2rem;      /* 32px */
  --space-10: 2.5rem;    /* 40px */
  --space-12: 3rem;      /* 48px */
  --space-16: 4rem;      /* 64px */
  --space-20: 5rem;      /* 80px */
  --space-24: 6rem;      /* 96px */
}
```

**Regla práctica:**
- Elementos dentro de un componente: `--space-2` a `--space-4`
- Entre componentes dentro de una sección: `--space-6` a `--space-8`
- Entre secciones de página: `--space-12` a `--space-20`

---

## 5. Radio de bordes y sombras

```css
:root {
  --radius-sm:  4px;    /* inputs, badges pequeños */
  --radius-md:  8px;    /* cards, botones */
  --radius-lg:  12px;   /* modales, panels */
  --radius-xl:  16px;   /* sidebar, drawers */
  --radius-full: 9999px; /* pills, avatars */

  /* Sombras — modo claro */
  --shadow-sm:  0 1px 2px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.1);
  --shadow-md:  0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -1px rgba(0,0,0,0.06);
  --shadow-lg:  0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.05);
  --shadow-xl:  0 20px 25px -5px rgba(0,0,0,0.1),  0 10px 10px -5px rgba(0,0,0,0.04);

  /* Sombras — modo oscuro (usar con opacidad reducida) */
  --shadow-dark-md: 0 4px 6px -1px rgba(0,0,0,0.3), 0 2px 4px -1px rgba(0,0,0,0.2);
  --shadow-dark-lg: 0 10px 15px -3px rgba(0,0,0,0.4), 0 4px 6px -2px rgba(0,0,0,0.25);
}
```

---

## 6. Componentes

### 6.1 Button

```
Variantes: primary | secondary | ghost | danger | link
Tamaños:   sm | md | lg
Estados:   default | hover | active | disabled | loading
```

```css
/* Anatomía base */
.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  border-radius: var(--radius-md);
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
  padding: var(--space-2) var(--space-4);
  transition: background 120ms ease, box-shadow 120ms ease;
  cursor: pointer;
  border: 1px solid transparent;
}

/* primary */
.btn--primary {
  background: var(--interactive);
  color: var(--text-inverse);
}
.btn--primary:hover { background: var(--interactive-hover); }

/* secondary */
.btn--secondary {
  background: transparent;
  border-color: var(--border-strong);
  color: var(--text-primary);
}

/* ghost */
.btn--ghost {
  background: transparent;
  color: var(--text-secondary);
}
.btn--ghost:hover { background: var(--bg-overlay); }

/* danger */
.btn--danger {
  background: var(--color-priority-high);
  color: white;
}

/* loading — deshabilitar interacción, mostrar spinner Lucide <Loader2 /> */
.btn[aria-busy="true"] { opacity: 0.75; pointer-events: none; }
```

**Tokens de tamaño:**

| Tamaño | Padding | Font size | Height |
|---|---|---|---|
| `sm` | `space-1 / space-3` | `text-xs` | 28px |
| `md` | `space-2 / space-4` | `text-sm` | 36px |
| `lg` | `space-3 / space-6` | `text-base` | 44px |

---

### 6.2 Card

```
Variantes: default | flat | elevated | interactive
```

```css
.card {
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
}

.card--elevated {
  box-shadow: var(--shadow-md);
}

.card--interactive {
  cursor: pointer;
  transition: box-shadow 150ms ease, border-color 150ms ease;
}
.card--interactive:hover {
  border-color: var(--interactive);
  box-shadow: var(--shadow-md);
}

/* Anatomía interna recomendada */
/* .card__header / .card__body / .card__footer */
/* Header: título + acción opcional (top-right) */
/* Footer: metadata, timestamps, badges */
```

---

### 6.3 Modal

```
Tamaños: sm (400px) | md (560px) | lg (720px) | full
```

```css
/* Overlay */
.modal-backdrop {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(4px);
  z-index: 50;
  display: flex; align-items: center; justify-content: center;
}

/* Panel */
.modal {
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  padding: var(--space-8);
  width: 90vw;
  max-width: 560px; /* md por defecto */
  max-height: 85vh;
  overflow-y: auto;
}

/* Anatomía: .modal__header / .modal__body / .modal__footer */
/* Header: título + botón cerrar (<X /> Lucide, top-right) */
/* Footer: acciones alineadas a la derecha */

/* Animación */
/* Entrada: fade + translateY(8px → 0), 200ms ease-out */
/* Salida:  fade + translateY(0 → 8px), 150ms ease-in */
```

**Accesibilidad:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, foco inicial en primer elemento interactivo, cierre con `Escape`.

---

### 6.4 Toast (Notificación)

```
Tipos:   success | error | warning | info
Posición: bottom-right (desktop) | bottom-center (móvil)
Duración: 4 s por defecto; error = persiste hasta dismiss
```

```css
.toast-container {
  position: fixed;
  bottom: var(--space-6);
  right: var(--space-6);
  display: flex; flex-direction: column;
  gap: var(--space-3);
  z-index: 60;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  min-width: 300px;
  max-width: 420px;
}

/* Borde izquierdo de color por tipo */
.toast--success { border-left: 4px solid var(--color-priority-low); }
.toast--error   { border-left: 4px solid var(--color-priority-high); }
.toast--warning { border-left: 4px solid var(--color-priority-mid); }
.toast--info    { border-left: 4px solid var(--color-primary-500); }
```

**Íconos Lucide por tipo:**
- success → `<CheckCircle2 />`
- error → `<XCircle />`
- warning → `<AlertTriangle />`
- info → `<Info />`

---

### 6.5 Sidebar

```
Ancho: 240px (desktop) | 280px (drawer en móvil)
Comportamiento: colapsable a 60px (solo íconos) en desktop
```

```css
.sidebar {
  width: 240px;
  height: 100vh;
  background: var(--bg-surface);
  border-right: 1px solid var(--border-default);
  display: flex;
  flex-direction: column;
  padding: var(--space-4) 0;
  overflow: hidden;
  transition: width 200ms ease;
}

.sidebar--collapsed { width: 60px; }

/* Item de navegación */
.sidebar__item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  margin: 0 var(--space-2);
  color: var(--text-secondary);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: background 120ms, color 120ms;
}

.sidebar__item:hover {
  background: var(--bg-overlay);
  color: var(--text-primary);
}

.sidebar__item--active {
  background: var(--color-primary-050);
  color: var(--color-primary-600);
}

[data-theme="dark"] .sidebar__item--active {
  background: rgba(91, 147, 196, 0.15);
  color: var(--color-primary-400);
}

/* Secciones */
.sidebar__section-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-secondary);
  padding: var(--space-4) var(--space-6) var(--space-2);
}
```

---

## 7. Iconografía

**Librería:** [Lucide Icons](https://lucide.dev/) · Stroke width: `1.5px` · Tamaños estándar: `16px / 20px / 24px`.

### 7.1 Íconos por contexto

| Contexto | Ícono Lucide | Token de tamaño |
|---|---|---|
| Navegación principal | `BookOpen`, `LayoutDashboard`, `Calendar`, `FileText`, `Users` | 20px |
| Acciones primarias | `Plus`, `Edit3`, `Trash2`, `Download`, `Upload` | 20px |
| Estado de tarea | `CheckCircle2`, `Circle`, `Clock`, `AlertTriangle` | 16px |
| Prioridad | `CircleAlert`, `Clock`, `CheckCircle`, `MinusCircle` | 16px |
| UI general | `ChevronDown`, `ChevronRight`, `Search`, `X`, `Menu`, `Settings` | 20px |
| Feedback | `CheckCircle2`, `XCircle`, `AlertTriangle`, `Info`, `Loader2` | 20px |
| Académico específico | `GraduationCap`, `BookMarked`, `FileSearch`, `Microscope`, `Library` | 20px |

**Regla de animación:** Solo `<Loader2 />` lleva `animate-spin`. Resto de íconos son estáticos.

---

## 8. Modo claro y oscuro

### 8.1 Estrategia de implementación

```html
<!-- Atributo en <html> — controlado por JS / preferencia de sistema -->
<html data-theme="light">  <!-- o data-theme="dark" -->
```

```js
// Detectar preferencia del sistema
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.setAttribute(
  'data-theme',
  localStorage.getItem('theme') ?? (prefersDark ? 'dark' : 'light')
);
```

### 8.2 Contraste mínimo

| Combinación | Ratio mínimo | WCAG |
|---|---|---|
| Texto normal sobre fondo | 4.5:1 | AA |
| Texto grande (18px+) | 3:1 | AA |
| Íconos activos | 3:1 | AA |
| Texto placeholder | 3:1 | AA |

### 8.3 Diferencias por modo

| Elemento | Claro | Oscuro |
|---|---|---|
| Card hover | `border-color: primary-600` | `border-color: primary-400` |
| Sombras | `rgba(0,0,0, 0.08-0.1)` | `rgba(0,0,0, 0.3-0.4)` |
| Overlay modal | `rgba(0,0,0,0.45)` | `rgba(0,0,0,0.65)` |
| Sidebar active | `primary-050 bg` | `primary rgba(0.15) bg` |

---

## 9. Estados de interfaz

### 9.1 Estado de carga (Loading)

**Skeleton screens** para contenido principal. Spinner solo para acciones puntuales.

```css
/* Skeleton */
.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-overlay) 25%,
    rgba(0,0,0,0.08) 50%,
    var(--bg-overlay) 75%
  );
  background-size: 200% 100%;
  animation: skeleton-sweep 1.5s infinite ease-in-out;
  border-radius: var(--radius-md);
}

[data-theme="dark"] .skeleton {
  background: linear-gradient(
    90deg,
    rgba(255,255,255,0.04) 25%,
    rgba(255,255,255,0.08) 50%,
    rgba(255,255,255,0.04) 75%
  );
  background-size: 200% 100%;
}

@keyframes skeleton-sweep {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

**Spinner inline:**
```html
<!-- Usar dentro de botones, formularios, mini-loaders -->
<Loader2 size={20} class="animate-spin text-primary" />
```

---

### 9.2 Estado vacío (Empty State)

Principio: **un estado vacío es una invitación a actuar**, no un error.

```
Estructura visual:
┌─────────────────────────────┐
│                             │
│     [Ícono Lucide, 48px]    │
│                             │
│   Título — qué falta (h3)   │
│   Subtexto — qué hacer (p)  │
│                             │
│     [ CTA Principal ]       │
│                             │
└─────────────────────────────┘
```

- Ícono: mínimo detalle, `stroke-width: 1` para suavidad, color `--text-secondary`
- Título: max 6 palabras, activo, sin "No hay..."
- Subtexto: una oración, qué acción tomar
- CTA: botón `primary` siempre presente si hay acción posible

**Ejemplos por pantalla:**

| Contexto | Ícono | Título | Subtexto |
|---|---|---|---|
| Sin tareas | `ClipboardList` | "Todo libre por ahora" | "Crea tu primera tarea para este curso." |
| Sin documentos | `FileSearch` | "Nada guardado aquí" | "Sube un documento o enlaza uno desde Drive." |
| Sin cursos | `GraduationCap` | "Empieza tu semestre" | "Agrega tus materias para organizarte." |
| Sin resultados de búsqueda | `Search` | "Sin resultados" | "Prueba con otras palabras o revisa los filtros." |

---

### 9.3 Estado de error (Error State)

Errores claros, sin jerga técnica, con camino de salida.

```
Tipos:
  - Error de página (404 / 500)    → pantalla completa
  - Error de carga de datos        → componente inline
  - Error de formulario            → campo por campo
  - Error de conexión              → banner top
```

```css
/* Banner de error de conexión */
.error-banner {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: rgba(239, 68, 68, 0.1);
  border-bottom: 1px solid rgba(239, 68, 68, 0.2);
  color: var(--color-priority-high);
  font-size: var(--text-sm);
}
```

**Texto de error por tipo:**

| Tipo | Título | Mensaje | CTA |
|---|---|---|---|
| Sin conexión | "Sin conexión" | "Revisa tu red e intenta de nuevo." | "Reintentar" |
| Error 500 | "Algo salió mal" | "El servidor no respondió. No perdiste tu trabajo." | "Volver al inicio" |
| Error 404 | "Página no encontrada" | "Esta ruta no existe o fue movida." | "Ir al dashboard" |
| Timeout | "Tardó demasiado" | "La solicitud superó el tiempo límite." | "Reintentar" |

---

## 10. Movimiento y transiciones

```css
:root {
  --duration-fast:   100ms;
  --duration-normal: 200ms;
  --duration-slow:   350ms;

  --ease-default: cubic-bezier(0.16, 1, 0.3, 1);   /* spring suave */
  --ease-in:      cubic-bezier(0.4, 0, 1, 1);
  --ease-out:     cubic-bezier(0, 0, 0.2, 1);
}
```

**Reglas:**
- Hover / focus: `--duration-fast`
- Modales, drawers: `--duration-normal` con `--ease-default`
- Sidebar collapse: `--duration-normal`
- Animaciones decorativas: `--duration-slow`
- Respetar `prefers-reduced-motion`: toda animación no esencial → `animation: none`

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 11. Layout y breakpoints

```css
:root {
  --breakpoint-sm:  480px;
  --breakpoint-md:  768px;
  --breakpoint-lg:  1024px;
  --breakpoint-xl:  1280px;
  --breakpoint-2xl: 1536px;

  /* Contenedor de contenido */
  --container-max:  1200px;
  --container-padding: var(--space-4); /* móvil */
}

/* Estructura de página con sidebar */
.app-layout {
  display: grid;
  grid-template-columns: auto 1fr;
  min-height: 100vh;
}

/* Sidebar oculto en móvil → drawer */
@media (max-width: 768px) {
  .sidebar { display: none; }
  .sidebar--open { display: flex; position: fixed; z-index: 40; }
}
```

---

## 12. Tono visual — Resumen

| Dimensión | Descripción |
|---|---|
| **Densidad** | Media. Espaciado generoso sin excesos. Información respirable. |
| **Contraste** | Alto para texto, bajo para elementos decorativos. |
| **Color** | Navy académico dominante sobre fondo crema cálido. Teal y naranja como acentos. Semáforo funcional. |
| **Bordes** | Presentes pero sutiles. `1px solid border-default`. |
| **Sombras** | Conservadoras. Se intensifican en overlays y modales. |
| **Movimiento** | Funcional, no espectacular. Micro-interacciones que confirman sin distraer. |
| **Voz** | Directa, respetuosa, nunca condescendiente. Habla al estudiante como colega. |

---

## 13. Referencia rápida para Stitch MCP / Antigravity

```yaml
# Metadata de integración
design_system: AcademIA v2.0
base_unit: 4px
theme_attribute: data-theme  # valores: light | dark
icon_library: lucide-react@latest
font_primary: Inter
font_body: Inter
color_mode_detection: prefers-color-scheme + localStorage override
token_format: CSS custom properties (--color-*, --space-*, --text-*, --radius-*)
component_states: default | hover | active | disabled | loading | empty | error
motion_preference: prefers-reduced-motion respected
accessibility_target: WCAG 2.1 AA
logo_asset: public/logo.png
```

---

*AcademIA Design System · IESCO Group · Generado 2026-06-14 · Revisado 2026-07-21 según referencias `stitch/`*
