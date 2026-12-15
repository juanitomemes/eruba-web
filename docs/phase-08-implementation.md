# Implementación de Fase 08 — Página Institucional Nosotros (`/nosotros`)

**Tarea:** `ERUBA-WEB-S08-01`  
**Proyecto:** Eru-BA Drilling Consulting  
**Versión:** V1.0  
**Rama:** `feature/web-v1` (base preservada: `feature/scroll-experience`)  
**Idioma:** `es-MX`

---

## 1. Fuente Editorial Aprobada y Gobierno de Contenido

El contenido institucional de `/nosotros` proviene de los textos adaptados aprobados por el usuario y se centraliza en [aboutContent.ts](file:///c:/Users/coron/Documents/eruba-web/src/lib/aboutContent.ts):

- **Textos aprobados preservados literalmente** (acentos, puntuación y énfasis semántico mediante segmentos estructurados `EditorialTextSegment`, sin `dangerouslySetInnerHTML`).
- **Encabezados/subtítulos complementarios propuestos para estructura editorial:**
  - Eyebrow de valores: `"Principios institucionales"`
  - Eyebrow de equipo: `"Especialización técnica"`
  - Subtítulo de equipo: `"Diferentes especialidades. Una visión compartida de ingeniería aplicada."`
  - Resumen neutral temporal de equipo (mientras la publicación de perfiles individuales esté pendiente de autorización).
  - Encabezado de cierre: `"Conoce nuestras disciplinas."`
- **Integridad técnica:** Sin afirmaciones de cumplimiento API/NOM, sin certificaciones implícitas, sin garantías de aforo o vida útil, y sin estadísticas inventadas.

---

## 2. Arquitectura de `/nosotros` y Responsabilidades de Componentes

Todos los componentes de la ruta son **Server Components** puros (sin `"use client"`, sin estado de cliente, sin `ScrollTrigger`, sin `<Canvas>`):

| Archivo | Responsabilidad |
|---|---|
| `src/lib/aboutContent.ts` | Tipos TypeScript explícitos, contenido institucional aprobado, metadatos de ruta y borrador interno `DRAFT_TEAM_PROFILES` protegido por `TEAM_PUBLICATION_AUTHORIZED = false`. |
| `src/app/nosotros/page.tsx` | Metadatos específicos de ruta (`noindex` temporal), único landmark `<main>` y composición secuencial de los 5 bloques editoriales. |
| `src/components/about/AboutIntro.tsx` | **Sección 01 (Quiénes somos):** único `<h1>`, acento rojo corporativo, 3 párrafos institucionales aprobados y panel lateral con 2 indicadores verificados (`+10 años` de experiencia y `México` cobertura nacional). |
| `src/components/about/MissionVision.tsx` | **Secciones 02 y 03 (Misión y Visión):** dos composiciones editoriales complementarias sobre `#181818` con énfasis semántico `<strong>` en *seguridad*, *confianza* y *Prevenir*. |
| `src/components/about/CorporateValues.tsx` | **Sección 04 (Valores):** lista ordenada `<ol>` liderada por tipografía con numeración discreta (`01`–`07`), divisores neutros y acentos en rojo corporativo, sin descripciones inventadas. |
| `src/components/about/MultidisciplinaryTeam.tsx` | **Sección 05 (Equipo multidisciplinario):** encabezado, subtítulo y bloque institucional neutral mientras `TEAM_PUBLICATION_AUTHORIZED === false`. No importa ni serializa `DRAFT_TEAM_PROFILES` al HTML ni al payload del cliente. |
| `src/components/about/AboutClosing.tsx` | **Sección 06 (Cierre institucional):** cierre compacto con enlace primario a `/disciplinas` (`Explorar disciplinas`) y secundario a `/contacto` (`Contacto`) usando `next/link`. |

---

## 3. Orden Oficial de los Siete Valores Institucionales

Preservado exactamente sin alterar verbos ni añadir definiciones inventadas:

1. **Seguridad**
2. **Enseñar** *(preservado; no reemplazado por "Enseñanza")*
3. **Colaboración**
4. **Motivar** *(preservado; no reemplazado por "Motivación")*
5. **Confianza**
6. **Objetividad**
7. **Prevención**

---

## 4. Borrador de Equipo Multidisciplinario y Puerta de Autorización

En `src/lib/aboutContent.ts` se conserva como borrador interno tipado (`DRAFT_TEAM_PROFILES`) la información suministrada por el usuario:

1. Alberto Bautista — Pozos de hidrocarburos desviados
2. Eruviel Moreno — Pozos de agua verticales
3. Alejandro Flores — Perforación en aguas profundas
4. Rito García — Pozos geotérmicos
5. Mario Santos — Pozos de hidrocarburos horizontales

**Requisitos pendientes antes de habilitar su publicación pública (`S08-02`):**
- Confirmar la pertenencia actual de cada integrante al equipo.
- Confirmar autorización explícita de publicación pública de nombre y especialidad.
- Confirmar identidad y autorización de cada retrato auténtico.
- Mantener la precisión de que las especialidades reflejan formación/trayectoria del equipo y no implican oferta comercial de servicios fuera del alcance de pozos de agua.

---

## 5. Inventario Fotográfico y Activos Auténticos Faltantes

### Inventario actual en `public/images/`
- `public/images/Logotipo_Eru-BA.png` (`37,352` bytes, `320×320` PNG) — Activo corporativo autorizado, utilizado en `SiteHeader` y `SiteFooter`.

### Activos auténticos faltantes (requeridos para `S08-02`)
- **Fotografía institucional de campo/operación (`public/images/about/`):** No existe actualmente en el repositorio. Se omitió el contenedor de imagen en `AboutIntro` en favor de una composición tipográfica equilibrada (sin cajas vacías, sin fotos de stock y sin imágenes generadas por IA).
- **Retratos auténticos del equipo (`public/images/team/`):** No existen actualmente en el repositorio. Se requieren retratos originales confirmados y autorizados de los integrantes confirmados para activar el grid de retratos en `S08-02`.

---

## 6. Decisiones de Diseño Responsive, Accesibilidad y SEO

- **Paleta y tipografía:** Fondo `#0a0a0a`, superficies editoriales `#181818`, texto principal `#f5f5f5`, grises neutros accesibles (`neutral-300`/`neutral-400`), rojo corporativo (`red-600`/`red-500`) y tipografía existente `Geist` / `Geist Mono`.
- **Flujo convencional:** Sin secciones *sticky*, sin scroll anidado, sin animaciones de entrada obligatorias ni contenido oculto a la espera de JavaScript; compatible con zoom 200% y `prefers-reduced-motion`.
- **Metadatos y `noindex` temporal:**
  - `title`: `"Nosotros | Eru-BA Drilling Consulting"`
  - `description`: `"Conoce a Eru-BA Drilling Consulting, nuestra misión, visión, valores y enfoque de ingeniería aplicada a la perforación de pozos de agua en México."`
  - `robots`: `{ index: false, follow: false }` preservado temporalmente hasta aprobación visual final, cierre de activos fotográficos y activación de indexación previa al lanzamiento (Fase 11).

---

## 7. Evidencia Real de Validación (`ERUBA-WEB-S08-01`)

### Verificaciones Ejecutadas (PASS)
- **ESLint (`C:\nvm4w\nodejs\npm.cmd run lint`):** PASS (0 errores, 0 advertencias).
- **TypeScript (`tsc --noEmit`):** PASS (código 0).
- **Build de Producción (`next build` — Next.js 16.3.5 Turbopack):** PASS; prerender estático de `/`, `/nosotros`, `/disciplinas`, `/contacto` y `/_not-found`.
- **Integridad de Diff (`git diff --check`):** PASS (código 0).
- **Auditoría HTTP y SSR en producción (`next start`):**
  - `/`, `/nosotros`, `/disciplinas`, `/contacto`: HTTP `200`, `header=1`, `main=1`, `h1=1`, `primaryNav=1`, `footer=1`, `dupIds=0`.
  - `/nosotros`: `noindex=True`, 7 valores en orden exacto (`valuesOrderOk=True`), `0` fugas de `DRAFT_TEAM_PROFILES` en HTML ni en los `8` *chunks* JS servidos, `0` `<canvas>` y `0` referencias a `tricone-bit`, `studio.hdr`, `ScrollTrigger`, `DrillingScene` o `@react-three`.
- **Integridad SHA-256 de Activos Protegidos:**
  - `public/models/tricone-bit.glb`: `8791C48DA4E09F57476029B3B63A0BFCF449B19596F6E9AE2D73FC87EE8218AE` (sin cambios)
  - `public/models/tricone-bit.optimized.glb`: `6B800A3644F801B48FD53FA896C33988299946D7C309C0C70109A005DE73FBCD` (sin cambios)
  - `public/environments/studio.hdr`: `29267A4AA8C10DE26CAE758E4E3C4DAADDE88673798666AD657724BAB7224A35` (sin cambios)
  - `public/images/Logotipo_Eru-BA.png`: `9ECA8AC72816C9401881C29A1FBBBC16C77DF6BC45EB1A7BB2C21D90F7A60625` (sin cambios)
- **Dependencias:** `package.json` y `package-lock.json` sin modificaciones (`0` nuevas dependencias).

### Validación Interactiva en Navegador (`NOT_TESTED`)
Chrome remote debugging no estuvo disponible (`DevToolsActivePort` ausente). Lista breve de verificación manual sobre `/nosotros` en `1920×1080`, `1440×900`, `1280×720`, `1024×768`, `768×1024`, `430×932`, `390×844` y `360×800`:
1. Confirmar legibilidad de `AboutIntro`, párrafos completos y panel de indicadores (`+10 años`, `México`).
2. Confirmar composición de 2 columnas en `MissionVision` (escritorio) y apilamiento vertical (móvil) con énfasis en *seguridad*, *confianza* y *Prevenir*.
3. Confirmar visibilidad y orden de los 7 valores (`01 Seguridad` a `07 Prevención`) sin scroll horizontal.
4. Confirmar bloque neutral de `Equipo multidisciplinario` y cierre `AboutClosing` con enlaces funcionales a `/disciplinas` y `/contacto`.
5. Confirmar zoom de navegador al 200%, navegación por teclado y ausencia de solicitudes `.glb`/`.hdr` en DevTools Network al entrar directo a `/nosotros`.

---

## 8. Tareas Restantes para Sprint `S08-02`

- Revisión visual y aprobación de `/nosotros` por el usuario.
- Confirmación de pertenencia actual y autorización de publicación del equipo multidisciplinario.
- Integración de fotografía institucional auténtica en `public/images/about/` y retratos auténticos confirmados en `public/images/team/` con `next/image` optimizado.
- Activación de la grilla de retratos en `MultidisciplinaryTeam.tsx` una vez aprobada la autorización.
- Retiro del `noindex` temporal de `/nosotros` en la fase de preparación de lanzamiento (Fase 11).
