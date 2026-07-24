# PRD — AcademIA · Gestor de Tareas Académicas para Maestría

**Versión:** 1.0 · **Estado:** Draft · **Fecha:** Junio 2025
**Owner:** Product · **Stack:** Next.js 15 · TypeScript · Tailwind CSS · shadcn/ui · Supabase · Vercel

---

## 1. Resumen Ejecutivo

AcademIA es una SPA web que ayuda a estudiantes de posgrado a centralizar, priorizar y monitorear sus obligaciones académicas. El MVP elimina la fricción de gestionar tareas dispersas en hojas de cálculo o notas adhesivas, ofreciendo una sola fuente de verdad con contexto de curso, prioridad y estado.

**Propuesta de valor:** Visibilidad total del trabajo académico pendiente + métricas de avance en menos de 60 segundos de uso diario.

**Alcance del MVP:** autenticación, CRUD de cursos, CRUD de tareas, tablero de métricas. Sin modo offline, sin colaboración, sin notificaciones push.

---

## 2. Personas y Casos de Uso

### Persona A — Estudiante Activo
- **Perfil:** 26–35 años · maestría presencial o híbrida · maneja 4–6 cursos simultáneos.
- **Dolor:** pierde plazos, no sabe qué priorizar, sus herramientas actuales no hablan entre sí.
- **Objetivo:** ver de un vistazo qué hacer hoy y cuánto le falta para cerrar el semestre.

### Persona B — Estudiante con Carga Laboral
- **Perfil:** 30–45 años · maestría ejecutiva o a distancia · estudia fuera de horario laboral.
- **Dolor:** tiempo extremadamente limitado; necesita entrar, ver la tarea más urgente y salir.
- **Objetivo:** sesiones de uso de < 2 minutos con máxima información accionable.

### Casos de Uso Principales

| ID | Actor | Acción | Resultado esperado |
|----|-------|--------|-------------------|
| UC-01 | Estudiante | Iniciar sesión | Accede al tablero personal |
| UC-02 | Estudiante | Crear curso | El curso aparece disponible para asignar tareas |
| UC-03 | Estudiante | Agregar tarea con fecha y prioridad | La tarea queda vinculada al curso |
| UC-04 | Estudiante | Cambiar estado de una tarea | El tablero actualiza métricas en tiempo real |
| UC-05 | Estudiante | Ver tablero | Visualiza tareas pendientes, completadas y próximas a vencer |

---

## 3. Historias de Usuario

### Autenticación
- **HU-01:** Como estudiante, quiero registrarme con correo y contraseña, para acceder a mis datos desde cualquier dispositivo.
- **HU-02:** Como estudiante, quiero iniciar sesión de forma segura, para que nadie más vea mis tareas.
- **HU-03:** Como estudiante, quiero cerrar sesión, para proteger mi cuenta en equipos compartidos.

### Gestión de Cursos
- **HU-04:** Como estudiante, quiero crear un curso con nombre, código y color, para distinguirlo visualmente de los demás.
- **HU-05:** Como estudiante, quiero editar los datos de un curso, para corregir errores o actualizar información.
- **HU-06:** Como estudiante, quiero eliminar un curso, para mantener limpia mi lista al terminar el semestre.

### Gestión de Tareas
- **HU-07:** Como estudiante, quiero crear una tarea con título, descripción, prioridad, fecha de entrega, estado y curso asociado, para tener todo el contexto en un solo lugar.
- **HU-08:** Como estudiante, quiero cambiar el estado de una tarea (Pendiente / En progreso / Completada), para reflejar mi avance real.
- **HU-09:** Como estudiante, quiero filtrar tareas por curso o prioridad, para enfocarme en lo más urgente.
- **HU-10:** Como estudiante, quiero eliminar una tarea, para limpiar entregas ya irrelevantes.

### Tablero
- **HU-11:** Como estudiante, quiero ver el total de tareas por estado, para saber cuánto me falta.
- **HU-12:** Como estudiante, quiero ver las tareas que vencen en los próximos 7 días, para planificar mi semana.
- **HU-13:** Como estudiante, quiero ver la distribución de tareas por curso, para detectar cursos con mayor carga.

---

## 4. Modelo de Datos — SQL DDL (Supabase / PostgreSQL)

```sql
-- Extensión de tipos personalizados
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE task_status   AS ENUM ('pending', 'in_progress', 'completed');

-- Tabla: courses
CREATE TABLE public.courses (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        VARCHAR(120)  NOT NULL,
  code        VARCHAR(20)   NOT NULL,
  color       VARCHAR(7)    NOT NULL DEFAULT '#6366F1',  -- hex color
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Tabla: tasks
CREATE TABLE public.tasks (
  id           UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID           NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id    UUID           REFERENCES public.courses(id) ON DELETE SET NULL,
  title        VARCHAR(200)   NOT NULL,
  description  TEXT,
  priority     task_priority  NOT NULL DEFAULT 'medium',
  status       task_status    NOT NULL DEFAULT 'pending',
  due_date     DATE,
  created_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ    NOT NULL DEFAULT now()
);

-- Tabla: teachers
CREATE TABLE public.teachers (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   VARCHAR(150)  NOT NULL,
  email       VARCHAR(150),
  phone       VARCHAR(30),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Tabla: teacher_courses (cabecera-detalle: cursos que dicta cada docente)
CREATE TABLE public.teacher_courses (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  teacher_id  UUID          NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  course_id   UUID          NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
  UNIQUE (teacher_id, course_id)
);

-- Índices de rendimiento
CREATE INDEX idx_tasks_user_id            ON public.tasks(user_id);
CREATE INDEX idx_tasks_course_id          ON public.tasks(course_id);
CREATE INDEX idx_tasks_due_date           ON public.tasks(due_date);
CREATE INDEX idx_courses_user_id          ON public.courses(user_id);
CREATE INDEX idx_teachers_user_id         ON public.teachers(user_id);
CREATE INDEX idx_teacher_courses_teacher  ON public.teacher_courses(teacher_id);
CREATE INDEX idx_teacher_courses_course   ON public.teacher_courses(course_id);

-- Trigger: actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_teachers_updated_at
  BEFORE UPDATE ON public.teachers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### Diagrama de relaciones (texto)

```
auth.users (Supabase)
    │ 1
    ├─────────────────────────────────┐
    │ N                               │ N
 courses                           tasks
  ─ id (PK)                         ─ id (PK)
  ─ user_id (FK → auth.users)       ─ user_id (FK → auth.users)
  ─ name                            ─ course_id (FK → courses, nullable)
  ─ code                            ─ title
  ─ color                           ─ description
  ─ created_at                      ─ priority (ENUM)
  ─ updated_at                      ─ status (ENUM)
                                    ─ due_date
                                    ─ created_at / updated_at
```

---

## 5. Políticas RLS (Row Level Security)

```sql
-- Habilitar RLS en todas las tablas
ALTER TABLE public.courses         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_courses ENABLE ROW LEVEL SECURITY;

-- ══════════════════════════════
-- COURSES
-- ══════════════════════════════

CREATE POLICY "courses: select own"
  ON public.courses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "courses: insert own"
  ON public.courses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "courses: update own"
  ON public.courses FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "courses: delete own"
  ON public.courses FOR DELETE
  USING (auth.uid() = user_id);

-- ══════════════════════════════
-- TASKS
-- ══════════════════════════════

CREATE POLICY "tasks: select own"
  ON public.tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "tasks: insert own"
  ON public.tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tasks: update own"
  ON public.tasks FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tasks: delete own"
  ON public.tasks FOR DELETE
  USING (auth.uid() = user_id);

-- ══════════════════════════════
-- TEACHERS
-- ══════════════════════════════

CREATE POLICY "teachers: select own"
  ON public.teachers FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "teachers: insert own"
  ON public.teachers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "teachers: update own"
  ON public.teachers FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "teachers: delete own"
  ON public.teachers FOR DELETE
  USING (auth.uid() = user_id);

-- ══════════════════════════════
-- TEACHER_COURSES
-- ══════════════════════════════

CREATE POLICY "teacher_courses: select own"
  ON public.teacher_courses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "teacher_courses: insert own"
  ON public.teacher_courses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "teacher_courses: update own"
  ON public.teacher_courses FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "teacher_courses: delete own"
  ON public.teacher_courses FOR DELETE
  USING (auth.uid() = user_id);
```

> **Nota de seguridad:** Con RLS activo, incluso si un bug expone una query sin filtro de `user_id`, Supabase rechaza filas ajenas a nivel de base de datos.

---

## 6. Wireframes Textuales por Pantalla

### 6.1 Pantalla de Login (`/login`)
```
┌─────────────────────────────────────┐
│          AcademIA                   │
│      [logo / icono]                 │
│                                     │
│  ┌─────────────────────────────┐    │
│  │ Email                       │    │
│  └─────────────────────────────┘    │
│  ┌─────────────────────────────┐    │
│  │ Contraseña              👁  │    │
│  └─────────────────────────────┘    │
│                                     │
│  [ Iniciar sesión ]                 │
│                                     │
│  ¿No tienes cuenta? Regístrate      │
└─────────────────────────────────────┘
```

### 6.2 Tablero / Dashboard (`/dashboard`)
```
┌── Sidebar ──┬──────────────── Main ─────────────────────┐
│  AcademIA   │  Buenos días, [nombre]                     │
│             │                                            │
│ > Dashboard │  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  │
│   Cursos    │  │  12  │  │  4   │  │  6   │  │  2   │  │
│   Tareas    │  │Total │  │Pend. │  │En pr.│  │Comp. │  │
│             │  └──────┘  └──────┘  └──────┘  └──────┘  │
│  [avatar]   │                                            │
│  [cerrar]   │  Vence esta semana                         │
│             │  ┌─────────────────────────────────────┐   │
│             │  │ ● Entrega Tesis Cap.2  ALTA  Vie 14 │   │
│             │  │ ● Examen Finanzas      MED   Jue 13 │   │
│             │  └─────────────────────────────────────┘   │
│             │                                            │
│             │  Carga por curso (barras)                  │
│             │  [Metodología ████████ 5]                  │
│             │  [Finanzas    █████    3]                  │
└─────────────┴────────────────────────────────────────────┘
```

### 6.3 Cursos (`/courses`)
```
┌── Sidebar ──┬───────────────────────────────────────────┐
│             │  Mis Cursos              [+ Nuevo curso]  │
│             │                                           │
│             │  ┌──────────────────────────────────┐    │
│             │  │ 🟣 Metodología Invest. · MET-501  │    │
│             │  │     8 tareas          [✏] [🗑]   │    │
│             │  ├──────────────────────────────────┤    │
│             │  │ 🔵 Finanzas Corp.     · FIN-601   │    │
│             │  │     5 tareas          [✏] [🗑]   │    │
│             │  └──────────────────────────────────┘    │
└─────────────┴───────────────────────────────────────────┘

  [Modal: Nuevo / Editar Curso]
  ┌─────────────────────────────────┐
  │ Nombre del curso                │
  │ [________________________]      │
  │ Código       Color              │
  │ [_______]   [■ #6366F1 ▼]      │
  │                  [Cancelar] [Guardar] │
  └─────────────────────────────────┘
```

### 6.4 Tareas (`/tasks`)
```
┌── Sidebar ──┬───────────────────────────────────────────────┐
│             │  Tareas    [Filtro: Curso ▼] [Prioridad ▼]   │
│             │                              [+ Nueva tarea]  │
│             │                                               │
│             │  ┌─────────────────────────────────────────┐  │
│             │  │ PENDIENTE (4)                           │  │
│             │  │ ○ Entrega Tesis Cap.2                   │  │
│             │  │   MET-501 · ALTA · Vie 14 Jun           │  │
│             │  │                            [✏] [→] [🗑] │  │
│             │  ├─────────────────────────────────────────┤  │
│             │  │ EN PROGRESO (3)                         │  │
│             │  │ ◑ Caso Práctico Valuación               │  │
│             │  │   FIN-601 · MEDIA · Jue 20 Jun          │  │
│             │  │                            [✏] [→] [🗑] │  │
│             │  └─────────────────────────────────────────┘  │
└─────────────┴───────────────────────────────────────────────┘

  [Modal: Nueva / Editar Tarea]
  ┌──────────────────────────────────────┐
  │ Título                               │
  │ [__________________________________] │
  │ Descripción (opcional)               │
  │ [__________________________________] │
  │ [__________________________________] │
  │ Curso         Prioridad   Estado     │
  │ [Selec. ▼]   [Media ▼]  [Pend. ▼]  │
  │ Fecha de entrega                     │
  │ [📅 DD/MM/AAAA]                      │
  │               [Cancelar]  [Guardar]  │
  └──────────────────────────────────────┘
```

---

## 7. Variables de Entorno

```env
# .env.local (Next.js)
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-public-key>

# Solo en servidor / funciones serverless (nunca exponer al cliente)
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

**Configuración en Vercel:**

| Variable | Entorno | Visibilidad |
|----------|---------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Production / Preview / Dev | Pública (cliente) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production / Preview / Dev | Pública (cliente) |
| `SUPABASE_SERVICE_ROLE_KEY` | Production únicamente | Solo servidor |

> **Regla crítica:** `SUPABASE_SERVICE_ROLE_KEY` bypasea RLS. Nunca exponerla con prefijo `NEXT_PUBLIC_`.

---

## 8. Criterios de Aceptación por Funcionalidad

### FA-01 · Autenticación

| # | Criterio | Método de verificación |
|---|----------|----------------------|
| 1 | Registro exitoso redirige al dashboard | Test E2E |
| 2 | Email duplicado muestra error descriptivo | Test unitario |
| 3 | Contraseña < 6 chars es rechazada por Supabase | Test unitario |
| 4 | Token JWT se almacena en cookie httpOnly | Inspección de headers |
| 5 | Ruta `/dashboard` sin sesión redirige a `/login` | Test E2E |
| 6 | Cierre de sesión invalida el token y redirige | Test E2E |

### FA-02 · Gestión de Cursos

| # | Criterio | Método de verificación |
|---|----------|----------------------|
| 1 | Crear curso con los 3 campos obligatorios → aparece en lista | Test E2E |
| 2 | Color persiste y se muestra como badge en la card | Inspección visual |
| 3 | Editar curso actualiza la información sin recargar | Test de integración |
| 4 | Eliminar curso con tareas activas muestra advertencia | Test unitario |
| 5 | Usuario B no puede ver cursos de usuario A (RLS) | Test de seguridad |

### FA-03 · Gestión de Tareas

| # | Criterio | Método de verificación |
|---|----------|----------------------|
| 1 | Crear tarea sin curso asignado es válido (course_id nullable) | Test unitario |
| 2 | Fecha de entrega acepta sólo fechas futuras o hoy | Validación front + DB |
| 3 | Cambio de estado persiste tras recargar la página | Test de integración |
| 4 | Filtro por curso reduce lista correctamente | Test unitario |
| 5 | Filtro por prioridad es acumulable con filtro de curso | Test unitario |
| 6 | Eliminar tarea la remueve de métricas del tablero | Test de integración |

### FA-04 · Tablero de Métricas

| # | Criterio | Método de verificación |
|---|----------|----------------------|
| 1 | Contadores reflejan estado real de la BD al cargar | Test de integración |
| 2 | "Vence esta semana" muestra sólo tareas en ±7 días | Test unitario |
| 3 | Tareas completadas no aparecen en "vence esta semana" | Test unitario |
| 4 | Barras por curso se ordenan de mayor a menor carga | Inspección visual |
| 5 | Dashboard carga en < 1 s en conexión estándar (LCP) | Lighthouse audit |

### FA-05 · Infraestructura / Datos

| # | Criterio | Método de verificación |
|---|----------|----------------------|
| 1 | DDL ejecuta sin errores en Supabase SQL Editor | Ejecución manual |
| 2 | RLS activo: query directa a API con JWT ajeno devuelve 0 filas | Test de seguridad |
| 3 | `updated_at` se actualiza automáticamente en cada UPDATE | Test de integración |
| 4 | Deploy en Vercel pasa sin errores de build (`next build`) | CI/CD log |
| 5 | Variables de entorno disponibles en Preview y Production | Verificación en Vercel |

---

## 9. Estructura de Carpetas Sugerida (Next.js 15 App Router)

```
academIA/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (app)/
│   │   ├── layout.tsx          ← Sidebar + auth guard
│   │   ├── dashboard/page.tsx
│   │   ├── courses/page.tsx
│   │   └── tasks/page.tsx
│   └── layout.tsx              ← Root layout + providers
├── components/
│   ├── ui/                     ← shadcn/ui components
│   ├── courses/
│   └── tasks/
├── lib/
│   ├── supabase/
│   │   ├── client.ts           ← createBrowserClient
│   │   └── server.ts           ← createServerClient (cookies)
│   └── utils.ts
├── types/
│   └── database.ts             ← Tipos generados por Supabase CLI
└── supabase/
    └── migrations/
        └── 001_init.sql        ← DDL completo de sección 4
```

---

*Documento generado para uso interno del equipo de desarrollo. Próxima revisión: al cerrar Sprint 1.*
