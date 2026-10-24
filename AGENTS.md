# Instrucciones para agentes — repositorio `plataforma`

Código de la **Guía Latinoamericana de Seguros** (seguros.la). El contexto, el brief y las decisiones están en [`Seguros-la/conocimiento`](https://github.com/Seguros-la/conocimiento); leé su `AGENTS.md` y `docs/` antes de trabajar acá.

## Estado: sin código

La arquitectura todavía no está aprobada. Hasta que exista un ADR aprobado en `conocimiento/docs/adr/`:

- No se escribe código, no se instalan dependencias, no se crea la estructura del proyecto y no se despliega nada.
- El único cambio admitido en este repositorio es documentación.

## Reglas que regirán la implementación (ya acordadas)

- **HTML-first (obligatorio):** toda página pública indexable devuelve título, contenido principal, enlaces internos, canonical y metadatos en la respuesta HTTP inicial, sin JavaScript. Lo demuestra una prueba automatizada con cliente HTTP sin JS que corre en CI.
- **Flujo:** rama + Pull Request + revisión cruzada Claude ↔ Codex + tests en verde antes del merge. Nada directo a `main`.
- **Secretos** sólo en el gestor de secretos del hosting o de GitHub; nunca en el repositorio.
- Las reglas de seguridad, verificación y fuentes de `conocimiento/AGENTS.md` aplican también acá.
