# Backlog de Deuda Técnica Responsive y Visual — Eru-BA

**Proyecto:** Eru-BA Drilling Consulting  
**Rama:** `feature/scroll-experience`  
**Última actualización:** Sprint R.3 (`ERUBA-WEB-SR-03` — Cierre del bloque inmersivo)

---

## 1. Hallazgos Confirmados Resueltos en Código (Sprints R.1, R.2 y R.3)

| Hallazgo | Tipo | Estado | Evidencia |
|---|---|---|---|
| Canvas superpuesto sobre texto en móvil | Estructural | **Resuelto** | `ImmersiveViewport.tsx` (confirmado en video móvil del usuario R.1/R.2). |
| Superposición de Hero y Subsuelo en móvil | Estructural / Visual | **Resuelto** | Confirmado en video de emulación móvil del usuario (`19.70s`). |
| Conflicto `sticky` + `relative` en shell inmersivo | Estructural | **Resuelto** | Eliminado en R.2 (`sticky top-0`). |
| Tolerancia de overflow, cobertura `desktop_constrained` y oscilación | Estructural | **Resuelto en código (R.2/R.3)** | Tolerancia `2px`, revalidación tras `document.fonts.ready`, cobertura `desktop_constrained` e histéresis `72px`. |
| Reconciliación `focusout` faltante en `engineeringOverlayWrapRef` | Accesibilidad | **Resuelto en código (R.3)** | Listener agregado y limpiado en `DrillingExperience.tsx`. |
| Suspensión de render 3D al salir del bloque inmersivo | Ciclo de vida | **Resuelto en código (R.3)** | `IntersectionObserver` + `visibilitychange` en `DrillingScene.tsx` sin desmontar `<Canvas>`. |
| Balance vertical móvil, barrena Hero y encuadre Acuífero | Visual | **Aprobado en videos del usuario (R.2)** | Dirección visual congelada para cierre del bloque inmersivo. |
| Callouts de Ingeniería, contraste/alineación SVG de Servicios y agua conceptual del Acuífero | Visual / Estructural | **Aprobado en videos del usuario (R.2)** | Pruebas AABB cero colisiones en PASS; dirección visual congelada. |

---

## 2. Decisiones Artísticas Aceptadas (Congeladas)

- **Materiales actuales del terreno (`src/lib/groundMaterials.ts`):** Aceptados y congelados sin reescrituras especulativas.
- **Dirección visual de los 6 capítulos:** Congelada tras aprobación de videos desktop (`18.19s`) y emulación móvil (`19.70s`).

---

## 3. Pendientes Diferidos a Optimización Final del Sitio y Bloque Corporativo

1. **Validación en dispositivos físicos y pruebas de navegador automatizadas:** Ejecutar matriz completa de 10 viewports, zoom 200%, pérdida de contexto WebGL simulada y métricas Core Web Vitals (LCP, CLS, tiempos de frame) una vez integrado el bloque corporativo completo.
2. **Optimización integral post-corporativo:** Evaluar carga diferida de texturas procedurales del Acuífero si mediciones reales en dispositivos móviles de gama baja muestran impacto en LCP.
3. **Secciones corporativas (Capítulos 07–12):** Implementar `#experiencia-real`, `#proyectos`, `#equipo`, `#seguridad`, `#conocimiento` y `#contacto`, activar `isDestinationReady: true` en el CTA del Acuífero y completar el menú móvil (`Navbar.tsx`).
