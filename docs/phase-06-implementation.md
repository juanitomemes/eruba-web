# Arquitectura Narrativa del Capítulo El Acuífero - Fase 06
**Proyecto:** Eru-BA Drilling Consulting  
**Tarea:** `ERUBA-WEB-S06-01`  
**Rama:** `feature/scroll-experience`  
**Fase:** 06 - El acuífero (Sprint 06.1)

---

## 1. Resumen Ejecutivo

El Sprint 06.1 integra el **sexto y último capítulo inmersivo (06 / El acuífero)** al timeline continuo de la experiencia interactiva y al flujo documental estático (`StaticDrillingExperience`), preservando íntegra la coreografía de los cinco capítulos anteriores, la pose final de Servicios y un único `<Canvas>` persistente sin nuevos activos 3D ni dependencias de runtime.

### Componentes y Módulos Incorporados:
1. **`src/components/home/AquiferChapter.tsx`:** Capa narrativa HTML semántica (`<h2>`, `<p>`, nota conceptual y soporte condicional para CTA futuro sin enlaces rotos).
2. **`src/lib/drillingTimeline.ts`:** Extensión limpia a seis capítulos con dominios explícitos (`getPreservedTimelineProgress`, `getAquiferProgress`) y salida sincronizada de Servicios (`AQUIFER_TRANSITION_RANGES`).
3. **`src/lib/drillingContent.ts`:** Configuración editorial compartida (`DRILLING_CONTENT.aquifer`) con metadatos de CTA preservados (`isDestinationReady: false`).

---

## 2. Arquitectura del Timeline de Seis Capítulos

El progreso global normalizado de `ScrollTrigger` ($p_{\text{global}} \in [0, 1]$) se desacopla en dos dominios primarios calibrados independientemente por perfil ($B_5 = \text{getPreservedTimelineEnd}(\text{profile})$) para preservar la distancia física de scroll de las Fases 01 a 05:

```mermaid
flowchart LR
    Scroll["ScrollTrigger (p_global: 0 -> 1)"] --> Preserved["getPreservedTimelineProgress(p_global, profile)"]
    Scroll --> Aquifer["getAquiferProgress(p_global, profile)"]
    Scroll --> Active["getActiveChapter(p_global, profile)"]
    Scroll --> Vis["getChapterVisibility(p_global, profile)"]

    Preserved -->|p_preserved in 0..B4| Prev4["getPreviousTimelineProgress (Cap. 01-04)"]
    Preserved -->|p_preserved in B4..1.00| Services["getServicesProgress (Cap. 05, clamped en 1.0 durante Cap. 06)"]
    Prev4 -->|0..0.75| Legacy["getLegacyProgress -> drillingMotion.ts (Cap. 01-03)"]
    Prev4 -->|0.75..1.00| Eng["getEngineeringProgress -> EngineeringOverlay (Cap. 04)"]
    Aquifer -->|p_aquifer in 0..1.00| AquiferCh["AquiferChapter (Cap. 06) + preparación Sprint 06.2"]
```

### Ecuaciones de Remapeo:

1. **Frontera del dominio preservado de cinco capítulos ($B_5$):**
   - `desktop`: $B_5 = \frac{600\text{vh}}{730\text{vh}} \approx 0.821918$
   - `compact`: $B_5 = \frac{510\text{vh}}{620\text{vh}} \approx 0.822581$

2. **Progreso Preservado (Capítulos 01–05):**
   $$p_{\text{preserved}} = \operatorname{clamp}_{0,1}\left(\frac{p_{\text{global}}}{B_5}\right)$$
   - Se fija estrictamente en $1.0$ para $p_{\text{global}} \ge B_5$, conservando inalterados `getLegacyProgress`, `getEngineeringProgress` y `getServicesProgress` en `1.0` durante El acuífero.

3. **Progreso de Acuífero (Capítulo 06):**
   $$p_{\text{aquifer}} = \operatorname{clamp}_{0,1}\left(\frac{p_{\text{global}} - B_5}{1.0 - B_5}\right)$$
   - Estrictamente `0` para $p_{\text{global}} \le B_5$; interpola linealmente $0 \to 1$ hasta el cierre de la experiencia inmersiva.

---

## 3. Duraciones del Timeline por Perfil

| Perfil | Altura Anterior (Fase 05) | Altura Actual (Fase 06) | Incremento | Scrollable Anterior | Scrollable Actual | Proporción Preservada ($B_5$) | Distancia Cap. 06 |
|---|---|---|---|---|---|---|---|
| **`desktop`** | `700vh` | `830vh` | `+130vh` | `600vh` | `730vh` | `600 / 730` ($\approx 0.8219$) | `130vh` ($17.81\%$) |
| **`compact`** | `610vh` | `720vh` | `+110vh` | `510vh` | `620vh` | `510 / 620` ($\approx 0.8226$) | `110vh` ($17.74\%$) |
| **`static`** | `auto` | `auto` | `0vh` | Flujo normal | Flujo normal | N/A | Flujo documental |

### Distribución Física Resultante (Desktop `730vh` scrollables):
- **Cap. 01–03 (Hero, Inicio del pozo, Subsuelo):** `337.5vh` ($0.000 \to 0.462$) — idéntico a Fase 04 y Fase 05.
- **Cap. 04 (Ingeniería aplicada):** `112.5vh` ($0.462 \to 0.616$) — idéntico a Fase 04 y Fase 05.
- **Cap. 05 (Servicios):** `150.0vh` ($0.616 \to 0.822$) — idéntico a Fase 05.
- **Cap. 06 (El acuífero):** `130.0vh` ($0.822 \to 1.000$).

---

## 4. Estrategia de Salida de Servicios y Entrada de El Acuífero

Definida en el dominio local $p_{\text{aquifer}} \in [0, 1]$ (`AQUIFER_TRANSITION_RANGES`):

1. **Salida de Servicios (`servicesExit: [0.00, 0.10]`):**
   - Preserva íntegramente el endpoint de Servicios 05 (`safety_training`) en $p_{\text{preserved}} = 1.0$.
   - Desvanece en conjunto el titular, tarjeta secuencial e indicador de `ServicesChapter` junto con el escudo SVG de `ServicesVisualOverlay` (que limpia su visibilidad a `hidden` cuando `servicesOpacity <= 0.005`).
2. **Cambio de Capítulo Accesible (`p_aquifer >= 0.10`):**
   - `getActiveChapter` transita de `"services"` a `"aquifer"`, aplicando `aria-hidden="true"` e `inert` a Servicios y habilitando El acuífero, manteniendo reconciliación `focusout`.
3. **Entrada de El Acuífero (`aquiferEnter: [0.10, 0.25]`):**
   - Revelado suave con desplazamiento vertical mínimo (`20 * (1 - opacity)`) y cero traslape textual con Servicios.
4. **Lectura y Cierre Estable (`aquiferReading: [0.25, 1.00]`):**
   - El capítulo 06 permanece completamente visible (`opacity: 1.0`) en $p_{\text{global}} = 1.0$. No se desvanece a pantalla vacía, no fuerza *scroll snapping* ni secuestra el scroll, permitiendo una liberación natural del contenedor sticky al añadir futuras secciones corporativas (Capítulo 07: *Experiencia real*).

---

## 5. Contenido Editorial Compartido (`DRILLING_CONTENT.aquifer`)

- **Eyebrow:** `06 / El acuífero`
- **Titular (`<h2>`):** `Nuestro objetivo: maximizar la capacidad de aportación del acuífero.`
- **Párrafo:** `Ingeniería, experiencia y criterio técnico aplicados al desarrollo de pozos de agua, considerando las condiciones particulares de cada proyecto.`
- **Nota conceptual:** `Visualización conceptual. No representa una formación geológica ni un proyecto específico.`
- **Política de CTA:** `primaryCta` (`"Hablemos de tu proyecto"`, destino `"#contacto"`) se almacena en la configuración compartida con `isDestinationReady: false` para no renderizar enlaces rotos hasta que exista la sección de contacto real.

---

## 6. Preservación del Estado de Escena 3D (Endpoint de Servicios)

Durante Sprint 06.1, `progressRef` (`1.0`), `engineeringProgressRef` (`1.0`) y `servicesProgressRef` (`1.0`) se mantienen estrictamente congelados en sus endpoints durante todo el Capítulo 06:
- **Posición de barrena y terreno:** `bitY = -0.45`, `terrainY = 2.50`.
- **Rotación acumulada de barrena:** `6π` (legado) `+ 2π` (Servicios) `= 8π` rad estables.
- **Offsets de cámara:** posición `[0.0, 0.05, 0.25]`, enfoque `[0.0, -0.04, 0.0]` (pose `safety_training`).
- **Iluminación:** `{ ambient: 0.98, key: 0.96, fill: 1.02, spot: 0.94, grazing: 1.0 }`.

---

## 7. Alternativa Estática Accesible (`StaticDrillingExperience.tsx`)

- Incorpora `<section id="acuifero" aria-labelledby="aquifer-heading">` inmediatamente después de Servicios (`#servicios`).
- Reutiliza `DRILLING_CONTENT.aquifer`, preserva un único `<main>` y un único `<h1>`, incluye la nota técnica conceptual y omite el botón CTA mientras `isDestinationReady` sea `false`.
- Cero `<Canvas>`, cero WebGL y cero descargas de GLB o HDRI.

---

## 8. Limitaciones Responsive y Puntos de Extensión

### Limitaciones Diferidas:
- La calibración responsive integral de los seis capítulos se mantiene registrada en `docs/responsive-backlog.md` para su ejecución transversal tras concluir la Fase 06.

### Puntos de Extensión Ejecutados en Sprint 06.2 y Continuidad a Secciones Corporativas:
- **Sprint 06.2 (Completado):** Se integró la visualización conceptual del acuífero, extensión mineral procedural, representación porosa de agua, transición atmosférica y cierre inmersivo estable (ver Sección 9).
- **Integración de Capítulo 07 (*Experiencia real*):** Al finalizar `DrillingExperience` en `p = 1.0`, el bloque `sticky top-0 h-[100dvh]` se libera de manera natural para dar paso al flujo de secciones corporativas posteriores dentro de `src/app/page.tsx`.

---

## 9. Visualización Conceptual del Acuífero y Cierre Inmersivo (Sprint 06.2)

### 9.1. Arquitectura de Movimiento (`src/lib/aquiferMotion.ts`)
- **Dominio local:** $a \in [0, 1]$ (`aquiferProgressRef`).
- **Continuidad en frontera Servicios $\to$ Acuífero ($a \in [0.00, 0.10]$):** Todos los desplazamientos y revelados son estrictamente `0` y los modificadores de iluminación son identidad `1.0`, garantizando cero discontinuidades mientras Servicios concluye su salida.
- **Rangos de coreografía implementados:**
  - `continuity`: `[0.00, 0.10]`
  - `descent`: `[0.10, 0.45]` (`terrainOffset: 0 -> +1.15`, `bitOffset: 0 -> -0.14`, `bitRotationOffset: 0 -> +0.5π rad`)
  - `formationReveal`: `[0.10, 0.40]` (opacidad de la extensión mineral inferior)
  - `cameraShift`: `[0.22, 0.68]` (offset desktop `pos: [+0.18, -0.32, +0.55]`, `focus: [-0.05, -0.42, 0.0]`; escala `0.5x` en `compact`)
  - `atmosphere`: `[0.28, 0.72]` (modificadores de luz y enfriamiento sutil de `fill` y `grazing`)
  - `waterReveal`: `[0.42, 0.75]` (revelado de marcas porosas de agua conceptual `#83b7c7`, rugosidad húmeda `0.92 -> 0.78`, líneas de estrato y etiqueta discreta desktop)
  - `finalComposition`: `[0.75, 1.00]` (estado completamente estable sin animaciones infinitas)

### 9.2. Geometría de Extensión Mineral y Costura Compartida (`src/lib/aquiferGeometry.ts`)
- **Sistema de coordenadas compartido:** `AquiferFormation.tsx` se monta como hijo directo del `<group ref={groupRef}>` de `Ground.tsx`, por lo que el terreno original y la extensión acuífera se desplazan en bloque rígido (`terrainY + terrainOffset`), eliminando cualquier posibilidad de separación durante el scroll.
- **Derivación exacta desde `groundGeometry.ts`:**
  - `AQUIFER_TOP_Y = SURFACE_Y - LAYER_COLORS.length * LAYER_HEIGHT = -5.06` (unión exacta con el borde inferior de la Capa 3 `#333d3e`).
  - `AQUIFER_HEIGHT = 2.15`, `AQUIFER_BOTTOM_Y = -7.21`.
  - Límites espaciales verificados: `X ∈ [-0.65, 5.85]`, `Z ∈ [-2.10, -0.25]`, cavidad curva `SHAFT_RADIUS = 1.35`, `WALL_DEPTH = 1.50`.
- **Transición mineral en costura:** El color por vértice interpola suavemente desde `#333d3e` en `y = -5.06` hacia `#304b55` y `#243942` en profundidad, evitando un corte artificial.

### 9.3. Representación Conceptual del Agua (`src/lib/aquiferMaterials.ts`)
- **Enfoque:** Tres texturas procedurales deterministas en memoria (`512x512`, Mulberry32 seed `91427`, cero solicitudes de red):
  1. `mineralAlbedoTexture` (`SRGBColorSpace`): matriz rocosa clástica/porosa sólida predominante.
  2. `bumpTexture` (`NoColorSpace`): relieve mineral granular con cavidades porosas empotradas.
  3. `waterPoreEmissiveTexture` (`SRGBColorSpace`): marcas irregulares pequeñas y controladas en tono `#83b7c7` concentradas por debajo de la banda seca de transición, moduladas progresivamente por `emissiveIntensity = waterReveal * 0.68`.
- **Integridad técnica:** El estrato permanece sólido y mineral (sin cavernas huecas, sin burbujas flotantes, sin transparencia submarina, sin simulación de fluidos y sin afirmaciones cuantitativas de porosidad o caudal).

### 9.4. Transición Atmosférica y Restauración Reversible (`SceneLighting.tsx`)
- Las intensidades de las cinco luces existentes se multiplican por `aquiferMotion.lightingModifiers` sin agregar luces nuevas ni modificar shadow maps o `studio.hdr`.
- Los colores de `fillLight` (`#ffffff -> #d0e5ee`) y `grazingLight` (`#ffffff -> #c4e0ec`) se calculan en cada frame copiando primero `BASE_LIGHT_COLOR (#ffffff)` e interpolando según `atmosphereBlend`, garantizando restauración exacta a `#ffffff` al invertir el scroll sin mutaciones acumuladas.
- Un acento radial CSS discreto (`opacity <= 0.22`) en la banda derecha refuerza la profundidad atmosférica sin oscurecer el texto editorial.

### 9.5. Referencia Conceptual Discreta (`AquiferVisualOverlay.tsx`)
- Etiqueta neutra única `"Zona acuífera"` con línea fina y marcador discreto en la zona inferior derecha exclusivamente en desktop (`hidden lg:flex`, `aria-hidden="true"`, `pointer-events-none`), sincronizada con `waterReveal`. Sin coordenadas, profundidades ni métricas ficticias.

### 9.6. Métricas de Geometría y Propiedad de Recursos
- **Geometría `makeAquiferFormationGeometry()`:** `3,246` vértices, `1,082` triángulos.
- **Líneas `makeAquiferStriations()`:** `144` vértices (`72` segmentos).
- **Texturas procedurales:** 3 `CanvasTexture` en memoria de `512x512` px.
- **Ciclo de vida:** Geometrías y texturas creadas una sola vez vía `useMemo` y liberadas explícitamente en `useEffect` cleanup (`dispose()`); materiales declarativos JSX administrados por el reconciliador de R3F.

### 9.7. Estado Final de Escena en Endpoint (`p_global = 1.0`, `p_aquifer = 1.0`)
- `bitY = -0.59` (`-0.45 - 0.14`), `terrainY = 3.65` (`2.50 + 1.15`).
- Rotación acumulada total de barrena: `8.5π` rad (`6π` legado + `2π` Servicios + `0.5π` Acuífero) + ángulo ambiental Hero preservado.
- Cámara desktop: pose final de Servicios + `pos [+0.18, -0.32, +0.55]`, `focus [-0.05, -0.42, 0.0]`.
- Encabezado, párrafo, nota conceptual, formación mineral y representación porosa del agua permanecen 100% visibles y estables, listos para la liberación natural del contenedor sticky hacia el futuro Capítulo 07 (*Experiencia real*).
