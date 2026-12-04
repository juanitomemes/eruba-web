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

### Alturas Adaptativas de Escena en `compact_portrait`:
- `H >= 960px` (p. ej. tablet `768x1024`): `42dvh`
- `H >= 860px` (p. ej. móvil grande `430x932`): `40dvh`
- `H >= 810px` (p. ej. móvil estándar `390x844`): `38dvh`
- `H < 810px` (p. ej. móvil compacto `360x800`): `36dvh`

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

## 7. Trabajo Visual Diferido a Sprint R.2

Los ajustes estrictamente visuales y de calibración fina (contraste de SVG de Servicios, alineación fina de gráficos de Servicios con el modelo, visibilidad de poros del Acuífero, tamaño de etiqueta `"Zona acuífera"`, uniformidad material del terreno y calibración fina de callouts flotantes en desktop) permanecen diferidos a **Sprint R.2**.
