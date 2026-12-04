# Backlog de Deuda Técnica Responsive — Experiencia Inmersiva Eru-BA

**Proyecto:** Eru-BA Drilling Consulting  
**Rama:** `feature/scroll-experience`  
**Última actualización:** Sprint R.1 (`ERUBA-WEB-SR-01`)

---

## 1. Estado de Hallazgos Estructurales (Sprint R.1)

| Hallazgo | Tipo | Estado | Notas |
|---|---|---|---|
| Canvas ocupando el 100% del viewport sticky en móvil | Estructural | **Resuelto en código (R.1)** | Separado en regiones dedicadas mediante `ImmersiveViewport.tsx` (`compact_portrait` vertical y `compact_landscape` horizontal). Pendiente validación visual en navegador real. |
| Capas narrativas absolutas independientes compitiendo entre sí | Estructural | **Resuelto en código (R.1)** | Unificadas dentro de `editorialRegion` y `ChapterEditorialLayout.tsx` en los 6 capítulos. |
| Hero text superpuesto sobre la barrena en móvil | Visual / Estructural | **Causa estructural resuelta en código (R.1)** | `Hero` ya no usa `min-h-screen` sobre el Canvas; reside en la banda editorial inferior dedicada. Pendiente verificación visual. |
| Subsuelo cubriendo parcialmente la escena en móvil | Visual / Estructural | **Causa estructural resuelta en código (R.1)** | Separación física entre banda escénica superior y banda editorial inferior. Pendiente verificación visual. |
| Tarjetas compactas ocultas de Ingeniería reservando altura | Estructural | **Resuelto en código (R.1)** | Reemplazado por presentación secuencial en celda única CSS Grid (`col-start-1 row-start-1`) en `EngineeringChapter.tsx` sin duplicación accesible. |
| Encuadre de cámara desacoplado de límites editoriales | Estructural | **Resuelto en código (R.1)** | `SceneCamera.tsx` encuadra según `layoutProfile` y el `aspect` real del Canvas R3F. Calibración visual fina pendiente de navegador real. |
| `overflow-hidden` recortando contenido en viewports cortos / zoom | Estructural | **Mitigado en código (R.1)** | Perfiles `document` automáticos para viewports ultra-restringidos (`667x375`, `H < 360px`) + `ResizeObserver` de overflow hacia `StaticDrillingExperience`. Pendiente validación con zoom 200%. |
| Balance vertical del viewport móvil | Visual / Estructural | **Estructura implementada (R.1) / Calibración pendiente** | Alturas de banda escénica adaptativas (`36dvh`–`42dvh`); ajuste fino visual tras revisión en dispositivo real. |

---

## 2. Hallazgos Visuales y de Calibración Diferidos a Sprint R.2

Los siguientes puntos son estrictamente de calibración visual/estética y permanecen abiertos para **Sprint R.2**:

1. **Dimensiones medidas de callouts desktop:** `computeDesktopAnnotationLayout` aún utiliza constantes estimadas (`CARD_WIDTH = 230`, `CARD_HEIGHT = 100`) y manejo limitado de colisiones cruzadas entre columnas en `1024px–1440px`.
2. **Contraste de SVG en Servicios:** Refinar contraste visual y legibilidad de las gráficas decorativas de `ServicesVisualOverlay.tsx`.
3. **Alineación de gráficos de Servicios con el modelo 3D:** Evaluar anclaje/alineación visual respecto a la barrena en desktop.
4. **Visibilidad de marcas de agua conceptuales del Acuífero:** Calibrar intensidad visual de poros `#83b7c7` tras pruebas en pantalla real.
5. **Tamaño de etiqueta `"Zona acuífera"`:** Evaluar legibilidad y proporción en monitores desktop Full HD y 1440p.
6. **Uniformidad material del terreno:** Evaluar contraste y variación visual del corte litológico en inspección directa.

---

## 3. Matriz de Viewports Pendiente de Validación Física en Navegador

| Categoría | Viewport | Perfil de Layout Esperado (R.1) | Estado |
|---|---|---|---|
| Monitor Full HD | `1920x1080` | `desktop_wide` | Pendiente revisión visual |
| Monitor 1440p | `1440x900` | `desktop_wide` | Pendiente revisión visual |
| Laptop estándar | `1280x720` | `desktop_wide` | Pendiente revisión visual |
| Desktop ajustado / Tablet landscape | `1024x768` | `desktop_constrained` | Pendiente revisión visual |
| Tablet vertical | `768x1024` | `compact_portrait` (`42dvh` escena) | Pendiente revisión visual |
| Móvil grande | `430x932` | `compact_portrait` (`40dvh` escena) | Pendiente revisión visual |
| Móvil estándar | `390x844` | `compact_portrait` (`38dvh` escena) | Pendiente revisión visual |
| Móvil pequeño | `360x800` | `compact_portrait` (`36dvh` escena) | Pendiente revisión visual |
| Móvil horizontal moderno | `844x390` | `compact_landscape` (50/50 horizontal) | Pendiente revisión visual |
| Móvil horizontal ultra-corto | `667x375` | `document` (fallback automático sin recortes) | Pendiente revisión visual |
