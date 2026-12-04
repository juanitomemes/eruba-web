# Backlog de Deuda Técnica Responsive — Experiencia Inmersiva Eru-BA

**Proyecto:** Eru-BA Drilling Consulting  
**Rama:** `feature/scroll-experience`  
**Registro inicial:** Sprint 05.1 (`ERUBA-WEB-S05-01`)  
**Política de resolución:** Diferir rediseño responsive coordinado a un sprint integral posterior a la implementación del **Capítulo 06 (El acuífero)**. No recalibrar capítulos anteriores de forma aislada durante las fases 05 y 06, salvo corrección de recortes críticos introducidos por trabajo nuevo.

---

## 1. Hallazgos Visuales Confirmados (Grabación de Revisión del Usuario)

Los siguientes problemas fueron observados directamente durante la revisión visual en dispositivo móvil de las Fases 01 a 04:

1. **Superposición en Hero móvil:** El bloque de texto principal del Hero (`Hero.tsx`) se superpone sobre la barrena tricono en viewports móviles verticales.
2. **Cobertura parcial en El subsuelo:** El bloque editorial de `SubsurfaceChapter.tsx` cubre parcialmente la escena tridimensional del corte litológico en móvil.
3. **Competencia visual en Ingeniería aplicada:** Las tarjetas de pilares de ingeniería compiten por el espacio visual con la escena 3D en pantallas compactas.
4. **Uso desbalanceado del viewport vertical:** La distribución vertical entre escena 3D y contenido textual deja zonas desaprovechadas o congestionadas según la relación de aspecto del dispositivo.

---

## 2. Riesgos y Hallazgos Inferidos del Código

Los siguientes factores estructurales fueron identificados mediante auditoría de código (distintos de las observaciones visuales directas):

1. **Canvas a pantalla completa (`100dvh`):** El `<Canvas>` ocupa el 100% del viewport sticky mientras las capas narrativas se superponen encima en lugar de operar con zonas escénicas y editoriales coordinadas para móvil.
2. **Capas narrativas absolutas independientes:** Cada capítulo (`heroRef`, `introRef`, `subsurfaceRef`, `engineeringRef`) se monta como capa `position: absolute; inset: 0` con alineaciones independientes (`items-end pb-24 sm:items-center sm:pb-0`), dificultando una coordinación vertical uniforme con el encuadre de cámara.
3. **Tarjetas compactas ocultas que conservan espacio de layout:** En `EngineeringChapter.tsx`, las tarjetas compactas de los cuatro pilares utilizan `opacity: 0; visibility: hidden` antes de su revelado progresivo, por lo que reservan su altura completa en el flujo desde el inicio del capítulo y desplazan verticalmente el bloque de texto.
4. **Contenedor sticky con `overflow-hidden`:** El viewport fijo (`sticky top-0 h-screen h-[100dvh] overflow-hidden`) puede recortar contenido si la altura combinada de encabezado y bloques de capítulo excede el viewport en pantallas cortas (por ejemplo, móvil apaisado `844x390`).
5. **Dimensiones estimadas fijas en desktop (`computeDesktopAnnotationLayout`):** La colocación de tarjetas flotantes de Ingeniería en escritorio utiliza constantes estimadas (`CARD_WIDTH = 230`, `CARD_HEIGHT = 100`) en lugar de mediciones reales del DOM (`ResizeObserver` / `getBoundingClientRect`).
6. **Manejo limitado de colisiones entre columnas en desktop:** El algoritmo actual separa verticalmente tarjetas dentro de la misma columna (`planning`/`analysis` y `control`/`supervision`), pero no resuelve colisiones cruzadas entre columnas en resoluciones intermedias (por ejemplo, `1024x768`).

---

## 3. Solución Arquitectónica Pendiente (Sprint Responsive Integral Post-Capítulo 06)

Una vez completados los seis capítulos narrativos (01 Hero a 06 El acuífero), se ejecutará un sprint dedicado de integración responsive que abordará de forma unificada:

- **Partición escénica móvil coordinada:** Definir una relación explícita entre la banda visual 3D superior y la banda editorial inferior en `SceneCamera.tsx` y las capas HTML para todos los capítulos en portrait.
- **Gestión adaptativa de altura en viewports cortos (`landscape`):** Ajustar tipografía, espaciados y distribución horizontal en dispositivos con altura reducida (`<= 450px`) para prevenir recortes dentro del contenedor sticky.
- **Medición real de tarjetas desktop:** Incorporar medición de dimensiones efectivas de callouts (sin lecturas por frame) y resolución completa de colisiones entre columnas en el rango `1024px–1440px`.
- **Revisión unificada de gradientes de contraste:** Calibrar las máscaras de contraste por capítulo para asegurar legibilidad sin oscurecer en exceso la escena 3D.

---

## 4. Matriz de Viewports para Validación Final

El sprint responsive integral deberá validar todos los capítulos (01 a 06) en el siguiente conjunto de viewports y orientaciones:

| Categoría | Viewport | Orientación / Perfil |
|---|---|---|
| Móvil pequeño | `360x800` | Portrait (`compact`) |
| Móvil estándar | `390x844` | Portrait (`compact`) |
| Móvil grande | `430x932` | Portrait (`compact`) |
| Tablet vertical | `768x1024` | Portrait (`compact`) |
| Móvil horizontal | `844x390` | Landscape corto (`compact`) |
| Laptop estándar | `1280x720` | Landscape (`desktop`) |
| Monitor Full HD | `1920x1080` | Landscape (`desktop`) |

---

## 5. Actualización de Seguimiento (Fase 06 — El acuífero, Sprints 06.1 y 06.2)

- El Capítulo 06 (`AquiferChapter.tsx`) utiliza un bloque editorial único y ligero (`pb-16 sm:items-center sm:pb-0`) sin tarjetas densas ni overlays intrusivos.
- En Sprint 06.2, `AquiferVisualOverlay.tsx` (`"Zona acuífera"`) se restringe exclusivamente a desktop (`hidden lg:flex`) y los offsets de cámara del acuífero se reducen al `50%` en `compact` (`useCompactFraming`) para no agravar la deuda responsive móvil.
- Con los seis capítulos inmersivos (01 Hero a 06 El acuífero) estructuralmente concluidos, la aplicación queda lista para ejecutar el **sprint responsive transversal** sobre la matriz de viewports de la Sección 4.
