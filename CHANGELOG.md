# Changelog

## 1.0.0 — 2026-12-17

### Added
- Configuración centralizada de variables de entorno y privacidad (`src/config/env.config.ts` y `.env.example`).
- API REST (`/api/samples`) documentada completamente con Swagger UI (`/docs`).
- API GraphQL (`/graphql`) con esquema *code-first* (Queries y Mutations) y Apollo Sandbox.
- Interfaz web (`/`) para consumir ambas APIs.
- Aspectos AOP: `@LogExecution` (con enmascaramiento de campos sensibles), `@Audit`, interceptores de logging y auditoría, filtro global de excepciones y pipe de validación.
- Logger en consola y archivos en disco (`logs/app.log`, `logs/error.log`).
- Documentación JSDoc completa en español en todo el proyecto.
- Pruebas unitarias y e2e para REST y GraphQL.
