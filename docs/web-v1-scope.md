# Alcance Oficial — Sitio Web Corporativo V1.0

**Proyecto:** Eru-BA Drilling Consulting  
**Versión de Entrega:** V1.0  
**Idioma:** `es-MX`  
**Rama de Desarrollo:** `feature/web-v1` (derivada de `feature/scroll-experience`)  
**Tarea de Origen:** `ERUBA-WEB-S07-01` (Revisión 2)  
**Estado de Aprobación:** Cambio estratégico aprobado por el usuario.

---

## 1. Cambio Estratégico de Arquitectura

La arquitectura previa de una sola página con 12 capítulos narrativos (`01–12`) queda **reemplazada** por una arquitectura multipágina orientada a conversión B2B y mantenibilidad:

- **Inicio (`/`):** Conserva íntegros los **6 capítulos inmersivos aprobados** (`01 Hero` a `06 El acuífero`), seguidos de un cierre compacto mediante el pie de página global (`SiteFooter`). No se añaden secciones corporativas extensas debajo del *scrollytelling*.
- **Páginas corporativas independientes (`/nosotros`, `/disciplinas`, `/contacto`):** Flujo documental convencional renderizado en servidor (*Server Components*), desacoplado de la escena WebGL y de `ScrollTrigger`.

### Justificación
1. Evitar fatiga por desplazamiento excesivo tras el recorrido inmersivo.
2. Facilitar el acceso directo a la información corporativa y canales de contacto.
3. Mejorar la experiencia de navegación B2B.
4. Acotar el alcance de la primera entrega (`V1.0`) a información verificable.
5. Preservar el impacto visual del cierre inmersivo en el Capítulo 06 (*El acuífero*).
6. Facilitar el mantenimiento y la incorporación progresiva de secciones futuras.

---

## 2. Rutas Principales de V1.0

| ID | Ruta | Título | Rol en V1.0 | Estado Actual (S07-01) |
|---|---|---|---|---|
| `home` | `/` | Inicio | Experiencia inmersiva de 6 capítulos (con alternativa documental accesible) + cierre compacto | Activa e indexable |
| `about` | `/nosotros` | Nosotros | Información institucional: quiénes somos, misión, visión, valores y equipo multidisciplinario | En desarrollo interno (`noindex`) |
| `disciplines` | `/disciplinas` | Disciplinas | Especialidades técnicas, áreas de conocimiento y capacidades profesionales *(lista oficial pendiente de validación por fundadores)* | En desarrollo interno (`noindex`) |
| `contact` | `/contacto` | Contacto | Formulario funcional, WhatsApp, canales corporativos oficiales y cobertura nacional | En desarrollo interno (`noindex`) |

> **Política sobre Servicios:** Las cinco líneas de servicio (`Perforación`, `Mantenimiento`, `Consultoría e ingeniería`, `Entrenamientos en perforación` y `Entrenamientos en seguridad`) permanecen integradas en la narrativa principal de `/` (Capítulo 05). No se crea una ruta independiente de servicios en V1.0 ni se equipara *Servicios* con *Disciplinas*.

---

## 3. Exclusión de Capítulos Corporativos 07–12 del Inicio

Los capítulos corporativos `07 Experiencia real`, `08 Proyectos y clientes`, `09 Equipo multidisciplinario`, `10 Seguridad`, `11 Conocimiento` y `12 Contacto` se **excluyen** como secciones secuenciales en `/`:

- La implementación previa de `S07-01` (Sección Experiencia en la página de inicio) queda **superada**.
- La documentación histórica del bloque inmersivo (`docs/immersive-experience-baseline.md`, `docs/responsive-implementation.md`, `docs/responsive-backlog.md`, `docs/phase-03-technical-baseline.md` a `docs/phase-06-implementation.md`) se **preserva intacta** como registro técnico de la línea base aprobada.
- El wireframe maestro original (*Eru-BA Drilling Experience Wireframe.png*) se mantiene como referencia válida **únicamente para los Capítulos 01–06**; su porción corporativa (`07–12`) queda superada por esta arquitectura V1.0.

---

## 4. Funcionalidades Diferidas a Futuras Entregas

Las siguientes capacidades quedan explícitamente fuera del alcance de V1.0:

- Portafolio independiente de proyectos
- Casos de estudio detallados
- Directorio de clientes
- Blog técnico
- Centro de conocimiento
- Páginas de aterrizaje individuales por servicio
- Galerías multimedia extensas
- Experiencias inmersivas adicionales

---

## 5. Nueva Hoja de Ruta (V1.0)

| Fase | Alcance |
|---|---|
| **Fase 07** | Arquitectura multipágina y navegación corporativa (`S07-01` base arquitectónica; `S07-02` calibración visual y navegación inmersiva final) |
| **Fase 08** | Página Nosotros (`/nosotros`) con contenido institucional validado |
| **Fase 09** | Página Disciplinas (`/disciplinas`) con especialidades validadas por fundadores |
| **Fase 10** | Página Contacto (`/contacto`) con formulario funcional, WhatsApp y canales oficiales + activación del CTA final de *El acuífero* |
| **Fase 11** | Auditoría final integral (dispositivos físicos, rendimiento instrumentado, accesibilidad completa y SEO de producción) |
| **Fase 12** | Despliegue y lanzamiento de V1.0 |

---

## 6. Reglas de Gobierno de Contenido e Indexación

- No inventar misión, visión, valores, perfiles de equipo, lista oficial de disciplinas, teléfonos, correos, direcciones ni redes sociales.
- Las rutas corporativas incompletas (`/nosotros`, `/disciplinas`, `/contacto`) permanecen marcadas con `robots: { index: false, follow: false }` durante su desarrollo y no deben desplegarse públicamente como páginas finales hasta completar sus fases correspondientes.
- El CTA principal del Capítulo 06 (*"Hablemos de tu proyecto"*) apunta a `/contacto` en metadatos pero se mantiene inactivo (`isDestinationReady: false`) hasta que `/contacto` cuente con un canal funcional de contacto.
