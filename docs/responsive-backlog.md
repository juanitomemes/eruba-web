# Backlog de Deuda Técnica Responsive y Visual — Eru-BA

**Proyecto:** Eru-BA Drilling Consulting  
**Rama:** `feature/scroll-experience`  
**Última actualización:** Sprint R.2 (`ERUBA-WEB-SR-02`)

---

## 1. Estado de Hallazgos Estructurales y de Calibración (Sprints R.1 y R.2)

| Hallazgo | Tipo | Estado | Notas |
|---|---|---|---|
| Canvas ocupando 100% del viewport sticky en móvil | Estructural | **Resuelto en código (R.1)** | Separado mediante `ImmersiveViewport.tsx`. Verificado en emulación móvil por usuario. |
| Superposición principal de Hero y Subsuelo en móvil | Estructural / Visual | **Resuelto (R.1)** | Confirmado en video de emulación móvil del usuario. |
| Conflicto de clases `sticky` + `relative` en `ImmersiveViewport` | Estructural | **Resuelto en código (R.2)** | Se eliminó `relative`; posicionamiento exclusivamente `sticky top-0`. |
| Tolerancia de overflow `24px`, ausencia en `desktop_constrained` y posible oscilación | Estructural | **Resuelto en código (R.2)** | Tolerancia reducida a `8px`, cobertura extendida a `desktop_constrained`, revalidación tras `document.fonts.ready` e histéresis de crecimiento mínimo `72px`. |
| Barrena Hero pequeña y espacio negro inferior excesivo en móvil | Visual / Encuadre | **Calibrado en código (R.2) — Pendiente revisión visual** | Banda escénica elevada a `42dvh–48dvh`, editorial centrado verticalmente y cámara Hero móvil aproximada (`z: 5.15 * heroComp`). |
| Encuadre final del Acuífero en móvil | Visual / Encuadre | **Calibrado en código (R.2) — Pendiente revisión visual** | Escala de cámara compacta ajustada (`0.68x`) con mayor altura escénica superior. |
| Dimensiones estimadas y colisiones entre columnas en callouts de Ingeniería | Estructural / Visual | **Resuelto en código (R.2) — Pendiente revisión visual** | `ResizeObserver` sobre tarjetas reales + límite derecho editorial medido + resolución de colisiones entre columnas. |
| Contraste y desplazamiento de SVG de Servicios | Visual / Alineación | **Calibrado en código (R.2) — Pendiente revisión visual** | Alineado al centro 3D proyectado de la barrena vía `SceneAnnotationBridge` y contraste moderadamente elevado. |
| Visibilidad de agua conceptual y etiqueta `"Zona acuífera"` | Visual / Material | **Calibrado en código (R.2) — Pendiente revisión visual** | Poros conceptuales `#8ec8db` más legibles dentro de roca sólida, placa técnica `"Zona acuífera"` reforzada y disclaimers elevados a `text-neutral-400`. |
| Uniformidad material del terreno (`groundMaterials.ts`) | Artístico | **Diferido a revisión visual / R.3** | Conservado intacto para evitar reescritura ciega sin inspección en navegador real. |

---

## 2. Trabajo Pendiente para Sprint R.3 / Validación Física

1. **Validación en navegador real y dispositivos físicos** sobre build de producción en los 10 viewports de la matriz (`1920x1080` a `667x375`) y zoom al 200%.
2. **Evaluación visual directa de `groundMaterials.ts`:** Decidir con evidencia visual en pantalla si requiere variación granular adicional.
3. **Secciones corporativas futuras (fuera de bloque inmersivo):** Destinos `#proyectos`, `#equipo`, `#conocimiento`, `#contacto` y cajón de navegación móvil completo.
