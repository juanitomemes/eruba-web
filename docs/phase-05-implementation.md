# Arquitectura Narrativa del Capítulo Servicios - Fase 05
**Proyecto:** Eru-BA Drilling Consulting  
**Tarea:** `ERUBA-WEB-S05-01`  
**Rama:** `feature/scroll-experience`  
**Fase:** 05 - Servicios (Sprint 05.1)

---

## 1. Resumen Ejecutivo

El Sprint 05.1 integra el **Capítulo 05 (Nuestros servicios)** al timeline continuo de la experiencia inmersiva y a la alternativa documental estática, preservando intacta la coreografía aprobada de los capítulos 01 a 04 y manteniendo un único `<Canvas>` persistente sin nuevos activos 3D ni dependencias de runtime.

### Componentes y Módulos Incorporados:
1. **`src/lib/servicesTimeline.ts`:** Progresión secuencial determinista y reversible para las cinco líneas de servicio en el dominio local $p_{\text{services}} \in [0, 1]$.
2. **`src/components/home/ServicesChapter.tsx`:** Capa narrativa HTML semántica (`<h2>`, `<ol>`, `<h3>`) que presenta de forma secuencial una línea de servicio a la vez con transición suave controlada por scroll.
3. **`docs/responsive-backlog.md`:** Registro formal de la deuda técnica responsive observada en revisión móvil, diferida al sprint integral posterior al Capítulo 06.

---

## 2. Arquitectura Actualizada del Timeline

El progreso global normalizado de `ScrollTrigger` ($p_{\text{global}} \in [0, 1]$) se descompone en dos segmentos primarios calibrados por perfil de experiencia ($B = \text{getPreviousTimelineEnd}(\text{profile})$) para preservar la distancia física de scroll de las Fases 01 a 04:

```mermaid
flowchart LR
    Scroll["ScrollTrigger (p_global: 0 -> 1)"] --> Prev["getPreviousTimelineProgress(p_global, profile)"]
    Scroll --> Serv["getServicesProgress(p_global, profile)"]
    Scroll --> Active["getActiveChapter(p_global, profile)"]
    Scroll --> Vis["getChapterVisibility(p_global, profile)"]

    Prev -->|p_prev in 0..0.75| Legacy["getLegacyProgress -> drillingMotion.ts (Cap. 01-03)"]
    Prev -->|p_prev in 0.75..1.00| Eng["getEngineeringProgress -> EngineeringOverlay (Cap. 04)"]
    Serv -->|p_services in 0..1.00| ServTimeline["servicesTimeline.ts -> ServicesChapter (Cap. 05)"]
```

### Ecuaciones de Remapeo:

1. **Frontera por perfil ($B$):**
   - `desktop`: $B = \frac{450\text{vh}}{600\text{vh}} = 0.7500$
   - `compact`: $B = \frac{380\text{vh}}{510\text{vh}} \approx 0.7451$

2. **Progreso de Timeline Previo (Capítulos 01–04):**
   $$p_{\text{prev}} = \operatorname{clamp}_{0,1}\left(\frac{p_{\text{global}}}{B}\right)$$
   - Se fija estrictamente en $1.0$ para $p_{\text{global}} \ge B$.

3. **Progreso Legado 3D (Capítulos 01–03):**
   $$p_{\text{legacy}} = \operatorname{clamp}_{0,1}\left(\frac{p_{\text{prev}}}{0.75}\right)$$
   - Mantiene idénticos los valores de `bitY`, `terrainY`, `scrollRotation`, `cameraBlend` y `lightingBlend`. Durante los capítulos 04 y 05 permanece congelado en $1.0$.

4. **Progreso de Ingeniería (Capítulo 04):**
   $$p_{\text{eng}} = \operatorname{clamp}_{0,1}\left(\frac{p_{\text{prev}} - 0.75}{0.25}\right)$$
   - Preserva los intervalos de revelado de anotaciones (`[0.20, 0.30]`, `[0.35, 0.45]`, `[0.50, 0.60]`, `[0.65, 0.75]`).
   - Permanece fijado en $1.0$ al entrar a Servicios (no se reinicia bruscamente).

5. **Progreso de Servicios (Capítulo 05):**
   $$p_{\text{services}} = \operatorname{clamp}_{0,1}\left(\frac{p_{\text{global}} - B}{1.0 - B}\right)$$

---

## 3. Alturas del Timeline por Perfil

| Perfil | Altura Anterior (Fase 04) | Altura Actual (Fase 05) | Incremento | Distancia Scrollable Anterior | Distancia Scrollable Actual | Proporción Previa ($B$) |
|---|---|---|---|---|---|---|
| **`desktop`** | `550vh` | `700vh` | `+150vh` | `450vh` | `600vh` | `0.7500` (`450 / 600`) |
| **`compact`** | `480vh` | `610vh` | `+130vh` | `380vh` | `510vh` | `0.7451` (`380 / 510`) |
| **`static`** | `auto` | `auto` | `0vh` | Flujo normal | Flujo normal | N/A |

---

## 4. Estrategia de Salida de Ingeniería y Entrada de Servicios

Para preservar íntegramente el cierre de los cuatro pilares de Ingeniería ($p_{\text{eng}} \in [0.75, 1.0]$) y evitar superposición textual o conectores SVG huérfanos:

1. **Salida de Ingeniería (`engineeringExit`):** $p_{\text{services}} \in [0.00, 0.06]$ ($p_{\text{global}} \in [0.750, 0.765]$ en desktop). El contenedor `engineeringRef` desvanece en conjunto el titular, el párrafo, las tarjetas y el overlay SVG. Cuando `engineeringOpacity <= 0.005`, `EngineeringOverlay` fuerza `visibility: hidden` y `pointer-events: none` en todos sus nodos hijos y conectores SVG.
2. **Cambio de Capítulo Accesible:** En $p_{\text{services}} = 0.06$, `getActiveChapter` transita de `"engineering"` a `"services"`, aplicando `aria-hidden="true"` e `inert` a Ingeniería y activando Servicios.
3. **Entrada de Servicios (`servicesEnter`):** $p_{\text{services}} \in [0.06, 0.12]$ ($p_{\text{global}} \in [0.765, 0.780]$ en desktop). El encabezado y párrafo introductorio de Servicios emergen sin competir visualmente con Ingeniería.

---

## 5. Contenido Editorial y Progresión Secuencial de Servicios

Fuente única de verdad: `DRILLING_CONTENT.services` en `src/lib/drillingContent.ts` (contenido conceptual preliminar sujeto a validación editorial; sin especificaciones técnicas inventadas, certificaciones ni promesas de rendimiento).

| Prioridad | ID | Número | Servicio | Rango Local ($p_{\text{services}}$) | Ventana de Transición |
|---|---|---|---|---|---|
| — | `chapterIntro` | — | Introducción del capítulo | `0.00 – 0.12` | Salida Ing. `0.00–0.06`, Entrada Serv. `0.06–0.12` |
| 1 | `drilling` | `01` | Perforación | `0.12 – 0.36` | Fade in/out `0.035` |
| 2 | `maintenance` | `02` | Mantenimiento | `0.36 – 0.52` | Fade in/out `0.035` |
| 3 | `consulting` | `03` | Consultoría e ingeniería | `0.52 – 0.68` | Fade in/out `0.035` |
| 4 | `drilling_training` | `04` | Entrenamientos en perforación | `0.68 – 0.84` | Fade in/out `0.035` |
| 5 | `safety_training` | `05` | Entrenamientos en seguridad | `0.84 – 1.00` | Fade in `0.035`, permanece visible en `1.00` |

---

## 6. Alternativa Estática Accesible (`StaticDrillingExperience.tsx`)

- Renderiza el Capítulo 05 (`<section id="servicios" aria-labelledby="services-heading">`) en flujo documental estándar con encabezado `<h2>` y lista ordenada `<ol>` de las cinco líneas de servicio (`<h3>` + `<p>`) en orden de prioridad.
- Cero dependencia de WebGL, Canvas, GSAP o animaciones.
- Mantiene un único `<main>` (en `src/app/page.tsx`) y un único `<h1>` (Hero).
- El enlace `#servicios` de `Navbar.tsx` resuelve al destino semántico en modo estático sin duplicar IDs (otros enlaces corporativos futuros continúan pendientes fuera de este alcance).

---

## 7. Limitaciones Responsive y Puntos de Extensión

### Limitaciones Responsive Registradas:
- La deuda técnica responsive de capítulos previos (Hero, Subsuelo, Ingeniería) está documentada en `docs/responsive-backlog.md` y diferida a un sprint responsive integral posterior al Capítulo 06.
- En `ServicesChapter.tsx`, las cinco tarjetas comparten una única celda CSS Grid (`col-start-1 row-start-1`) para mostrar únicamente un servicio activo a la vez y evitar apilamiento simultáneo de cinco tarjetas en móvil.

### Puntos de Extensión para Sprint 05.2:
- **Integración Visual con Escena 3D:** Conectar `servicesProgressRef` y `getActiveServiceId(servicesProgress)` para modular encuadres sutiles, iluminación o indicadores visuales sobrios asociados a cada servicio sin introducir nuevos modelos 3D ni Canvas adicionales.
- **Preparación para Capítulo 06 (El acuífero):** Al extender el timeline en Fase 06, el rango actual `[0, 1]` pasará a ser el dominio previo remapeado de cinco capítulos, agregando `servicesExit` de manera simétrica a `engineeringExit`.
