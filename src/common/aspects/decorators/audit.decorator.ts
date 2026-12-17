import { CustomDecorator, SetMetadata } from '@nestjs/common';

/**
 * Clave de metadatos usada para almacenar el nombre de la acción auditada.
 * @type {string}
 */
export const AUDIT_ACTION_KEY = 'audit:action';

/**
 * Marca un endpoint REST o una operación GraphQL como auditable (punto de corte AOP).
 * El interceptor {@link AuditInterceptor} lee esta metadata y registra el resultado
 * de cada ejecución en el canal de auditoría.
 *
 * @param {string} action Nombre de negocio de la acción auditada (ej. `SAMPLE_CREATE`).
 * @returns {CustomDecorator<string>} Decorador de metadatos aplicable a métodos.
 * @example
 * ```ts
 * @Audit('SAMPLE_CREATE')
 * create(@Body() dto: CreateSampleDto): Sample { ... }
 * ```
 */
export const Audit = (action: string): CustomDecorator<string> =>
  SetMetadata(AUDIT_ACTION_KEY, action);
