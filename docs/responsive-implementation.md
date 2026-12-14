# Arquitectura Responsive de la Experiencia Inmersiva — Sprint R.1

**Proyecto:** Eru-BA Drilling Consulting  
**Tarea:** `ERUBA-WEB-SR-01`  
**Rama:** `feature/scroll-experience`  
**Alcance:** Refactorización estructural responsive transversal a los seis capítulos inmersivos (01 Hero a 06 El acuífero).

---

## 1. Perfiles de Layout Unificados (`src/lib/experienceLayout.ts`)

Para separar la capacidad gráfica GPU (`ExperienceProfile`: `desktop` | `compact` | `static`) de la geometría editorial del viewport, se introdujo `LayoutProfile`:

| Perfil de Layout | Criterio de Activación (Dimensiones Reales) | Región Escénica 3D | Región Editorial | Overlays SVG |
|---|---|---|---|---|
| **`desktop_wide`** | `W >= 1280px` y `H >= 600px` | Viewport completo (`absolute inset-0`) | Columna izquierda (`max-w-lg` / Hero `max-w-2xl`) | Completos (callouts flotantes, Servicios, Acuífero) |
| **`desktop_constrained`** | `W >= 1024px`, `H >= 450px` (fuera de `desktop_wide`) | Viewport completo (`absolute inset-0`) | Columna izquierda ajustada (`max-w-md` / Hero `max-w-xl`) | Completos (escala de movimiento cámara `0.9x`) |
| **`compact_portrait`** | `W < 1024px`, `H >= W`, `H >= 520px`, `W >= 320px` | Banda superior dedicada (`36dvh`–`42dvh` según altura) | Banda inferior dedicada (`flex-1 min-h-0`) | Servicios en escena superior; Ingeniería secuencial en editorial |
| **`compact_landscape`** | `W < 1024px`, `W > H`, `W >= 680px`, `H >= 360px` | Mitad derecha dedicada (`0.96fr`) | Mitad izquierda dedicada (`1.04fr`) | Desactivados para proteger claridad en altura reducida |
| **`document`** | `static` (reduced-motion, sin WebGL2, error GPU, manual), viewport muy corto (`H < 360px` / `667x375`) o desbordamiento editorial medido | Desmontada (0 `<Canvas>`) | Flujo documental completo (`StaticDrillingExperience`) | N/A |

### Alturas Adaptativas de Escena en `compact_portrait` (Calibradas en Sprint R.2):
- `H >= 960px` (p. ej. tablet `768x1024`): `48dvh`
- `H >= 860px` (p. ej. móvil grande `430x932`): `46dvh`
- `H >= 810px` (p. ej. móvil estándar `390x844`): `45dvh`
- `H < 810px` (p. ej. móvil compacto `360x800`): `42dvh`

---

## 2. Arquitectura de Viewport Compartido (`ImmersiveViewport.tsx`)

```mermaid
flowchart TD
    Shell["ImmersiveViewport (sticky 100dvh, árbol JSX fijo único)"] --> Header["headerSlot (Navbar en top-0, h-16 / lg:h-24)"]
    Shell --> SceneRegion["sceneRegion (1 único Canvas persistente + gradiente coordinado)"]
    Shell --> EditorialRegion["editorialRegion (6 capítulos con ChapterEditorialLayout)"]

    SceneRegion --> Canvas["DrillingScene (nunca se desmonta al rotar o redimensionar)"]
    SceneRegion --> Overlays["sceneOverlaySlot (origen de coordenadas 1:1 con Canvas)"]
    EditorialRegion --> Chapters["Hero, Intro, Subsurface, Engineering, Services, Aquifer"]
```

### Garantía de Persistencia de WebGL:
- `ImmersiveViewport` mantiene un único árbol JSX idéntico a través de los cuatro perfiles inmersivos (`desktop_wide`, `desktop_constrained`, `compact_portrait`, `compact_landscape`), variando únicamente las clases CSS del contenedor (`absolute`, `flex-col` o `grid`).
- El `<Canvas>` nunca recibe `chapter` ni `layoutProfile` como `key`, evitando destrucciones/recreaciones del contexto WebGL durante cambios de orientación o redimensionamiento.

---

## 3. Región Editorial Unificada y Pilares Compactos (`ChapterEditorialLayout.tsx`)

- Los seis capítulos (`Hero`, `Intro`, `SubsurfaceChapter`, `EngineeringChapter`, `ServicesChapter`, `AquiferChapter`) consumen `ChapterEditorialLayout`, eliminando rellenos arbitrarios (`pb-24`, `min-h-screen` en Hero) y capas absolutas en conflicto.
- **Cambio estructural en Ingeniería compacta (`EngineeringChapter.tsx`):**
  - En `desktop_*`, `EngineeringOverlay` presenta los cuatro pilares como callouts flotantes conectados al 3D (con origen de coordenadas sincronizado mediante `ResizeObserver` sobre `sceneRegion`).
  - En `compact_portrait` y `compact_landscape`, los cuatro pilares se despliegan **secuencialmente** dentro de una sola celda CSS Grid (`col-start-1 row-start-1`) bajo el párrafo introductorio (`[0.15..0.36]`, `[0.36..0.54]`, `[0.54..0.72]`, `[0.72..1.00]`), eliminando la reserva de altura de 4 tarjetas ocultas y garantizando títulos y descripciones completos sin `truncate` ni `line-clamp`.
  - Solo existe un conjunto semántico de pilares en el DOM según el perfil activo (cero duplicación en el árbol de accesibilidad).

---

## 4. Estrategia de Encuadre de Cámara (`SceneCamera.tsx`)

- **Desktop (`desktop_wide`, `desktop_constrained`):** Conserva exactamente la trayectoria aprobada (`[4, 2.2, 6]` Hero, `[3.35, 0.55, 9]` Subsuelo/Servicios/Acuífero).
- **Compact Portrait y Compact Landscape:** Dado que el `<Canvas>` vive ahora en una región visual dedicada sin texto superpuesto, la cámara centra la barrena y la cavidad en `BOREHOLE_X = 2.6` utilizando el `aspect = size.width / size.height` real reportado por R3F (en lugar de asumir un Canvas vertical de pantalla completa). Los offsets de Servicios y Acuífero se escalan por `layoutConfig.cameraMotionScale` (`0.55` en portrait, `0.50` en landscape).

---

## 5. Manejo de Desbordamiento, Viewports Cortos y Resize

- **Detección diferenciada de fallback (`useExperienceMode.ts`):** Separa explícitamente `fallbackReason` (`reduced_motion`, `webgl_unsupported`, `webgl_error`, `manual`, `viewport_constraints`, `content_overflow`) para nunca reportar un fallback de layout como fallo de GPU.
- **Observer de desbordamiento editorial:** En perfiles compactos, un `ResizeObserver` en `editorialRegionRef` compara la altura real del contenido (`scrollHeight`) frente a `clientHeight + 24px`. Si el contenido excede el espacio disponible (p. ej. zoom de navegador al 200% o tipografía del sistema aumentada), activa `triggerOverflowFallback()` hacia `StaticDrillingExperience` y se restablece automáticamente si el viewport vuelve a un perfil amplio sin oscilar.
- **Integridad de ScrollTrigger:** Existe un único `ScrollTrigger` vivo durante todo el modo inmersivo. Los cambios de `layoutProfile` disparan un único `ScrollTrigger.refresh()` sincronizado en `requestAnimationFrame` sin reiniciar el progreso al Hero.

---

## 6. Garantías de Accesibilidad

- Un único landmark `<main>` (`src/app/page.tsx`) y un único `<h1>` accesible (`Hero` / `StaticDrillingExperience`).
- `aria-hidden`, `inert` y reconciliación `focusout` cubren los seis capítulos más el contenedor de `Navbar` (`heroHeaderRef`) y `EngineeringOverlay`.
- El botón de salto accesible (`"Cambiar a versión de lectura estática (accesible)"`) utiliza `focus:fixed` en `z-[60]` para permanecer siempre visible y alcanzable por teclado.
- `prefers-reduced-motion` y el fallo de WebGL continúan montando `StaticDrillingExperience` con cero `<Canvas>` y cero descargas de GLB/HDRI.

---

## 7. Calibración Visual Multidispositivo (Sprint R.2)

### 7.1. Correcciones de Seguridad de Layout Residuales
- **Eliminación de conflicto `sticky` + `relative`:** Se retiró `relative` de las clases del shell en `ImmersiveViewport.tsx` para asegurar que `position: sticky` sea determinista en todos los navegadores.
- **Histeresis en recuperación de overflow (`useExperienceMode.ts`):** El fallback `content_overflow` exige ahora un crecimiento real del viewport (`>= 72px` en ancho o alto) antes de reintentar modo inmersivo, evitando oscilaciones provocadas por barras dinámicas móviles.
- **Tolerancia estricta y cobertura `desktop_constrained`:** El `ResizeObserver` editorial utiliza tolerancia de `8px`, cubre `compact_portrait`, `compact_landscape` y `desktop_constrained`, y revalida tras `document.fonts.ready`.
- **Preservación de progreso narrativo en resize:** Cuando un redimensionamiento cruza la frontera `720vh <-> 830vh`, `DrillingExperience` restaura proporcionalmente el desplazamiento lógico del capítulo activo tras `ScrollTrigger.refresh()`.
- **Reconciliación en remontaje:** Al alternar `useDesktopCallouts`, los atributos `aria-hidden` e `inert` de `engineeringOverlayWrapRef` se sincronizan de inmediato con el capítulo activo.

### 7.2. Balance Vertical Móvil y Cámara Compacta
- Las alturas de banda escénica en `compact_portrait` se incrementaron de manera estable (`42dvh–48dvh`, sin redimensionar el `<Canvas>` por capítulo) y el bloque editorial inferior se centra verticalmente (`items-center`) para eliminar el espacio negro excesivo en capítulos breves (*Intro*, *Subsuelo*, *Acuífero*).
- `SceneCamera.tsx` aproxima el encuadre Hero compacto (`z: 5.15 * heroComp`, `y: 0.45`) para dar protagonismo claro a la barrena y calibra el encuadre de Subsuelo/Acuífero (`z: 7.65 * sectionComp`, `cameraMotionScale: 0.68`) manteniendo la formación inferior reconocible.

### 7.3. Callouts de Ingeniería, Gráficos de Servicios y Materialidad del Acuífero
- **Ingeniería (`engineeringAnnotations.ts`, `EngineeringOverlay.tsx`):** `ResizeObserver` mide el ancho y alto reales de cada tarjeta y el límite derecho real del bloque editorial (`reservedEditorialRightRef`); `computeDesktopAnnotationLayout` resuelve colisiones verticales intra-columna y colisiones horizontales/AABB entre columnas, ocultando conectores inválidos cuando un anclaje cae dentro de la tarjeta.
- **Servicios (`SceneAnnotationBridge.tsx`, `ServicesVisualOverlay.tsx`):** El bucle único de proyección proyecta el centro visual conceptual de la barrena (`[2.6, -0.45, 0]`) para centrar el SVG de Servicios directamente sobre el modelo en escritorio (acotado a la zona escénica derecha) con contraste de trazo moderadamente incrementado (`rgba(255,255,255,0.72)` y `#ef4444`).
- **Acuífero (`aquiferMaterials.ts`, `AquiferVisualOverlay.tsx`):** Se aumentó de forma controlada la diferenciación tonal de los poros acuíferos (`#8ec8db`, `emissiveIntensity: 1.05`, rugosidad húmeda `0.72`, preservando roca mineral sólida predominante) y se convirtió `"Zona acuífera"` en una placa técnica sobria de alta legibilidad en escritorio. Se elevó el contraste de los disclaimers conceptuales a `text-neutral-400`.
- **Material del terreno (`groundMaterials.ts`):** Al no contar con validación visual en navegador interactivo dentro de esta sesión, se preservó intacto el generador procedural aprobado sin reescrituras ciegas, documentando su revisión artística para Sprint R.3 / revisión visual directa.

### 7.4. Política de Navegación Actual
- `Navbar` permanece acoplado al encabezado del Hero y se desvanece al iniciar el descenso narrativo según el diseño existente. Los enlaces corporativos pendientes (`#proyectos`, `#equipo`, `#conocimiento`, `#contacto`) y el menú móvil completo pertenecen al bloque de secciones corporativas (Capítulos 07–12), fuera de este alcance.

---

## 8. Auditoría Funcional y Cierre del Bloque Inmersivo (Sprint R.3)

- **Tolerancia de overflow ajustada a `2px`:** `DrillingExperience.tsx` mide `Math.max(ch.scrollHeight, contentBlock.scrollHeight)` contra `availableHeight + 2` para eliminar cualquier recorte de contenido esencial.
- **Reconciliación `focusout` en `engineeringOverlayWrapRef`:** Se incorporó listener dedicado de `focusout` para asegurar limpieza de foco al salir del Capítulo 04 en desktop.
- **Sincronización tras resize de altura de timeline:** Al cruzar la frontera `720vh <-> 830vh`, se ejecuta `ScrollTrigger.update()` inmediatamente después de `window.scrollTo` para mantener `trigger.progress` sincronizado con el desplazamiento restaurado.
- **Suspensión offscreen del Canvas (`DrillingScene.tsx`):** `IntersectionObserver` (`rootMargin: "120px 0px"`) combinado con `document.visibilitychange` suspende el render loop cuando el usuario navega hacia las futuras secciones corporativas (07–12) sin desmontar el `<Canvas>` ni recrear el contexto WebGL.
- **Línea base consolidada:** Ver `docs/immersive-experience-baseline.md` para el cierre completo del bloque inmersivo y guía de integración del Capítulo 07.
