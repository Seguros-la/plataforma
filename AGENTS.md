# Instrucciones para agentes — repositorio `plataforma`

Código de la **Guía Latinoamericana de Seguros** (seguros.la). El contexto, el brief y las decisiones están en [`Seguros-la/conocimiento`](https://github.com/Seguros-la/conocimiento); leé su `AGENTS.md`, `docs/decisiones.md` y `docs/03-evaluacion-arquitectura.md` antes de trabajar acá.

## Estado: implementación de E0 a E7

La arquitectura está aprobada (D-003, ADR-001 a ADR-008). El contrato normativo es `conocimiento/docs/03-evaluacion-arquitectura.md` v2.

- Se implementan los entregables E0 a E7 de §11.1, en orden. Cada PR indica qué entregable y qué criterios de aceptación cubre.
- **E8 (lanzamiento e indexación) no está autorizado.** Ningún deploy se indexa: todo staging lleva `noindex`.
- No se gasta inferencia hasta que Rik fije el tope (bloquea E3). No se crean cuentas ni se contratan servicios.
- Si un contrato de la v2 no se puede cumplir, se detiene la tarea y se abre un issue; no se relaja el contrato en el código.

## Este repositorio es público

- **Nada privado acá:** ni secretos, ni datos de `datos`, ni propuestas, ni snapshots, ni umbrales antiabuso. Los workflows de este repo sólo corren CI de código con fixtures sintéticos (§5.2).
- Los jobs que procesan contenido corren en `datos` y traen el código de este repo **fijado por SHA aprobado**. Un cambio en validadores, controlador, publicador o plantillas es un cambio de código confiable: revisión cruzada obligatoria.
- Acciones de terceros fijadas por SHA. `permissions: {}` por defecto en los workflows.

## Reglas de implementación

- **HTML-first (obligatorio):** toda página pública de contenido devuelve título, contenido principal, enlaces internos, canonical y metadatos en la respuesta HTTP inicial, sin JavaScript. Lo demuestra una prueba automatizada con cliente HTTP sin JS que corre en CI (§8.5).
- **Contrato de evidencia E1–E6 y niveles de riesgo** (§7) son obligatorios; relajarlos requiere D-000.
- **Flujo:** rama + Pull Request + revisión cruzada Claude ↔ Codex + CI en verde. El merge lo hace el revisor. Nada directo a `main`.
- **Secretos** sólo en el gestor de secretos de `datos` o de Cloudflare; nunca en el repositorio.
- Las reglas de seguridad, verificación y fuentes de `conocimiento/AGENTS.md` aplican también acá.
