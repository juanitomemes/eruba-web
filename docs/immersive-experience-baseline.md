# Línea Base Técnica Final — Bloque Inmersivo de Perforación (Capítulos 01–06)

**Proyecto:** Eru-BA Drilling Consulting  
**Rama:** `feature/scroll-experience`  
**Cierre de Auditoría:** Sprint R.3 (`ERUBA-WEB-SR-03`)  
**Estado de Cierre:** Condicionalmente aprobado (código, build de producción, pruebas unitarias sobre módulos compilados y verificación HTTP de producción en PASS; validación automatizada/física en dispositivos reales pendiente de ejecución directa en navegador).

---

## 1. Inventario Narrativo de los Seis Capítulos

| # | Capítulo | ID | Componente Principal | Modo Desktop | Modo Compacto / Móvil |
|---|---|---|---|---|---|
| 01 | **Hero** | `hero` | `Hero.tsx` + `Navbar.tsx` (`headerSlot`) | Columna izquierda (`max-w-2xl`) + barrena derecha | Banda escénica superior (`42–48dvh`) + editorial inferior centrado |
| 02 | **Inicio del pozo** | `intro` | `DrillingExperience.tsx` (`ChapterEditorialLayout`) | Titular + remate rojo progresivo + aproximación 3D | Banda escénica superior + titular/remate centrados |
| 03 | **El subsuelo** | `subsurface` | `SubsurfaceChapter.tsx` | Corte litológico procedural + nota conceptual | Banda escénica superior + texto/nota centrados |
| 04 | **Ingeniería aplicada** | `engineering` | `EngineeringChapter.tsx` + `EngineeringOverlay.tsx` | 4 callouts flotantes medidos con conectores SVG (`SceneAnnotationBridge`) | 4 pilares secuenciales en celda única CSS Grid (sin duplicación DOM) |
| 05 | **Servicios** | `services` | `ServicesChapter.tsx` + `ServicesVisualOverlay.tsx` | Tarjeta única secuencial (01–05) + SVG alineado al modelo 3D + coreografía cámara/barrena/luz | Tarjeta única secuencial + SVG ligero superior (portrait) / sin SVG (landscape) |
| 06 | **El acuífero** | `aquifer` | `AquiferChapter.tsx` + `AquiferFormation.tsx` + `AquiferVisualOverlay.tsx` | Extensión mineral porosa + agua conceptual `#8ec8db` + atmósfera fría reversible + placa `"Zona acuífera"` | Extensión mineral porosa + editorial centrado sin placa flotante |

---

## 2. Dirección Visual Aprobada (Congelada)

Aprobada mediante revisión de videos del usuario (escritorio `18.19s`, emulación móvil `19.70s`):
- Estilo técnico industrial sobrio, identidad corporativa rojo/blanco/negro (`#dc2626`, `#ffffff`, `#090909`).
- Separación física escena/editorial en móvil, barrena protagonista en Hero móvil, pilares secuenciales en Ingeniería móvil, tarjeta única en Servicios, alineación y contraste de gráficos SVG en Servicios, diferenciación conceptual del Acuífero en matriz rocosa sólida y materiales actuales del terreno (`groundMaterials.ts`) preservados.

---

## 3. Arquitectura del Timeline y Dominios de Progreso (`src/lib/drillingTimeline.ts`)

| Perfil | Altura Total | Distancia Scrollable | Frontera Pres. 01–05 ($B_5$) | Frontera 01–04 ($B_4$ en pres.) | Distribución Física |
|---|---|---|---|---|---|
| **`desktop`** | `830vh` | `730vh` | `600 / 730` (`0.8219`) | `450 / 600` (`0.7500`) | 01–03: `337.5vh`, 04: `112.5vh`, 05: `150vh`, 06: `130vh` |
| **`compact`** | `720vh` | `620vh` | `510 / 620` (`0.8226`) | `380 / 510` (`0.7451`) | 01–03: `285.0vh`, 04: `95.0vh`, 05: `130vh`, 06: `110vh` |
| **`static`** | `auto` | Flujo documental | N/A | N/A | 6 secciones semánticas en flujo estándar |

- **Un único `ScrollTrigger`** en `DrillingExperience.tsx` gobierna todos los dominios locales (`getLegacyProgress`, `getEngineeringProgress`, `getServicesProgress`, `getAquiferProgress`) con reversibilidad exacta y cero actualizaciones de estado React por frame.

---

## 4. Perfiles Responsive de Layout (`src/lib/experienceLayout.ts`)

- **`desktop_wide`** (`W >= 1280`, `H >= 600`): Viewport completo con callouts y overlays.
- **`desktop_constrained`** (`W >= 1024`, `H >= 450`): Medidas ajustadas + vigilancia de overflow.
- **`compact_portrait`** (`W < 1024`, `H >= W`, `H >= 520`, `W >= 320`): Banda escénica superior estable (`42dvh–48dvh`) + banda editorial inferior centrada.
- **`compact_landscape`** (`W < 1024`, `W > H`, `W >= 680`, `H >= 360`): Grid horizontal (`1.04fr` editorial / `0.96fr` escena) sin overlays decorativos.
- **`document`**: Modo documental accesible (`StaticDrillingExperience`) para `reduced_motion`, `webgl_unsupported`, `webgl_error`, `manual`, `viewport_constraints` (p. ej. `667x375`) y `content_overflow` (tolerancia `2px` + histéresis de crecimiento mínimo `72px`).

---

## 5. Arquitectura del Canvas y Ciclo de Vida de Escena (`DrillingScene.tsx`)

- **Único `<Canvas>` persistente:** Cargado mediante `next/dynamic` (`ssr: false`) dentro del árbol JSX fijo de `ImmersiveViewport.tsx` (sin `key` por capítulo ni perfil), evitando recreación de contexto WebGL durante redimensionamiento u orientación.
- **Suspensión combinada (`frameloop={isDocumentVisible && isInViewport ? "always" : "never"}`):**
  1. `visibilitychange`: suspende el bucle de render al ocultar la pestaña.
  2. `IntersectionObserver` (`rootMargin: "120px 0px"`, `threshold: 0`): suspende automáticamente el bucle de render cuando el usuario desciende a las futuras secciones corporativas (07–12) y lo reanuda al volver a la experiencia inmersiva, sin desmontar el `<Canvas>` ni perder el estado de movimiento acumulado.
- **Manejo determinista de errores:** `SceneErrorBoundary` y `WebGLContextWatcher` (`webglcontextlost`) transfieren limpiamente a `StaticDrillingExperience`.

---

## 6. Inventario de Recursos Protegidos y Recursos Procedurales

### Activos Estáticos Protegidos (Verificados SHA-256):
| Recurso | Ruta | Bytes | SHA-256 | Uso en Runtime |
|---|---|---|---|---|
| **GLB Maestro** | `public/models/tricone-bit.glb` | `10,036,392` | `8791c48da4e09f57476029b3b63a0bfcf449b19596f6e9ae2d73fc87ee8218ae` | Protegido (NO cargado en flujo normal) |
| **GLB Optimizado** | `public/models/tricone-bit.optimized.glb` | `1,750,072` | `6b800a3644f801b48fd53fa896c33988299946d7c309c0c70109a005de73fbcd` | Modo inmersivo (decodificador local `three-stdlib`, 0 CDN) |
| **Entorno HDRI** | `public/environments/studio.hdr` | `1,680,234` | `29267a4aa8c10de26cae758e4e3c4daadde88673798666ad657724bab7224a35` | Modo inmersivo únicamente |
| **Logotipo** | `public/images/Logotipo_Eru-BA.png` | Original | Intacto | `Navbar.tsx` |

### Recursos Procedurales en Memoria (Propiedad y Liberación):
- **`Ground.tsx` (`groundGeometry.ts` + `groundMaterials.ts`):** Geometría de corte + estrías + 2 `CanvasTexture` (`512x512`). Creados una vez en `useMemo`, liberados vía `dispose()` en `useEffect` cleanup.
- **`AquiferFormation.tsx` (`aquiferGeometry.ts` + `aquiferMaterials.ts`):** `3,246` vértices (`1,082` triángulos) + `144` vértices de estrías + 3 `CanvasTexture` (`512x512`). Creados una vez en `useMemo`, liberados vía `dispose()` en `useEffect` cleanup.
- **`TriconeBit.tsx`:** `steelMaterial` propio liberado vía `dispose()` sin afectar geometrías cacheadas por `useGLTF`.
- **Oportunidad futura de optimización (diferida a fase final del sitio):** Diferir la generación de las texturas `512x512` del Acuífero hasta la cercanía del Capítulo 06 si mediciones reales de LCP en dispositivos móviles de gama baja muestran beneficio.

---

## 7. Estrategia de Accesibilidad y Alternativa Estática

- **Semántica:** Exactamente un landmark `<main>` (`src/app/page.tsx`) y un único `<h1>` accesible en cada modo (`Hero` / `StaticDrillingExperience`).
- **Aislamiento de capítulos inactivos:** `aria-hidden="true"`, `inert` y reconciliación `focusout` en los seis capítulos, `heroHeaderRef` (`Navbar`) y `engineeringOverlayWrapRef`.
- **Control manual accesible:** Botón `sr-only focus:not-sr-only focus:fixed z-[60]` al inicio de `DrillingExperience` que activa `StaticDrillingExperience` con `autoFocusHeading`.
- **Alternativa documental completa (`StaticDrillingExperience.tsx`):** Renderiza los seis capítulos completos (incluyendo los 4 pilares de Ingeniería, las 5 líneas de Servicios en orden de prioridad y la nota conceptual del Acuífero) sin `<Canvas>`, sin WebGL y sin solicitudes iniciales de GLB/HDRI.
- **Inventario de anclas de navegación (`Navbar.tsx`):**
  - Destinos existentes en modo estático: `#experiencia`, `#servicios`, `#acuifero`.
  - Destinos corporativos aún pendientes (Capítulos 07–12): `#proyectos`, `#equipo`, `#conocimiento`, `#contacto` (CTA del Acuífero permanece con `isDestinationReady: false` para no generar enlaces rotos).
  - Política de visibilidad actual: `Navbar` acompaña al Hero en el inicio de la experiencia inmersiva y se desvanece al iniciar el descenso.

---

## 8. Pruebas Verificadas vs. Pruebas Pendientes

### Verificadas (PASS):
- `npm run lint` (0 errores, 0 advertencias).
- `npx tsc --noEmit` (código 0).
- `npm run build` (Next.js 16.3.5 Turbopack, prerender estático de `/`).
- `git diff --check` (código 0).
- Pruebas unitarias sobre módulos TypeScript compilados (`SR-02` matriz de 10 viewports + AABB cero colisiones, `S06-01` timeline 6 capítulos, `S06-02` movimiento y costura de geometría `-5.06`).
- Verificación HTTP sobre servidor de producción (`npm run start`): `/`, `/models/tricone-bit.optimized.glb`, `/environments/studio.hdr`, `/images/Logotipo_Eru-BA.png`.
- Integridad SHA-256 de los tres recursos protegidos.

### Pendientes de Ejecución Directa en Navegador / Dispositivos Físicos (`NOT_TESTED`):
- Recorrido interactivo completo en los 10 viewports (`1920x1080` a `667x375`), zoom 200%, orientación móvil física, pérdida de contexto WebGL simulada, pestaña oculta/reanudada, liberación natural del sticky con secciones posteriores y métricas Core Web Vitals (LCP, CLS, draw calls). *(Los videos de escritorio y emulación móvil del usuario en Sprint R.2 constituyen evidencia visual previa pero no sustituyen auditoría automatizada completa).*

---

## 9. Guía de Integración para Secciones Corporativas (Capítulos 07–12)

El bloque inmersivo está listo para coexistir con las secciones corporativas futuras:
1. **Ubicación en el DOM (`src/app/page.tsx`):** Añadir las secciones `07 Experiencia real`, `08 Proyectos y clientes`, `09 Equipo multidisciplinario`, `10 Seguridad`, `11 Conocimiento` y `12 Contacto` como hermanos `<section>` dentro de `<main>` inmediatamente debajo de `<DrillingExperience />`.
2. **Liberación natural del viewport sticky:** Al llegar a `p = 1.0` al pie de `<section style={{ height: config.timelineHeight }}>`, `ImmersiveViewport` (`sticky top-0 h-[100dvh]`) se despega de forma natural mientras `El acuífero` permanece visible; el flujo vertical continúa sin *scroll hijacking* ni *snapping*.
3. **Suspensión automática del Canvas:** Al desplazarse hacia el Capítulo 07 (`> 120px` fuera del viewport), el `IntersectionObserver` de `DrillingScene.tsx` suspende `frameloop` a `"never"` automáticamente y lo reactiva si el usuario sube de nuevo al bloque inmersivo.
4. **Compatibilidad de modo estático:** `StaticDrillingExperience` no fija alturas máximas ni captura scroll, por lo que las secciones 07–12 fluyen de manera idéntica tanto tras la experiencia inmersiva como tras el modo documental.
5. **Activación del CTA de El acuífero:** Una vez implementada la sección `#contacto`, cambiar `isDestinationReady: true` en `src/lib/drillingContent.ts` activará automáticamente el CTA tanto en `AquiferChapter.tsx` como en `StaticDrillingExperience.tsx`.
