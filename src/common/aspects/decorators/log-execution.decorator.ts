import { Logger } from '@nestjs/common';
import { getAppConfig } from '../../../config/env.config';

/**
 * Opciones de configuración para el decorador de aspecto {@link LogExecution}.
 */
export interface LogExecutionOptions {
  /** Si es `true`, registra los argumentos recibidos por el método. Por defecto `true`. */
  logArgs?: boolean;
  /** Si es `true`, registra un resumen del valor retornado. Por defecto `false`. */
  logResult?: boolean;
}

/**
 * Decorador de método que implementa el aspecto de registro y medición de tiempo (AOP).
 *
 * Actúa como un *around advice* envolviendo el método original sin mezclar lógica
 * de trazabilidad dentro del dominio:
 * 1. Registra la entrada al método (y sus argumentos redactando campos privados).
 * 2. Mide la duración exacta en milisegundos.
 * 3. Registra la salida exitosa o el error lanzado (y vuelve a propagar el error).
 *
 * Compatible con métodos síncronos y asíncronos (`Promise`).
 *
 * @param {LogExecutionOptions} [options={}] Opciones para personalizar qué datos se registran.
 * @returns {MethodDecorator} Decorador de método aplicable sobre clases de servicio.
 * @example
 * ```ts
 * @LogExecution({ logResult: true })
 * findAll(filter: FilterSamplesDto): Sample[] { ... }
 * ```
 */
export function LogExecution(options: LogExecutionOptions = {}): MethodDecorator {
  const { logArgs = true, logResult = false } = options;

  return (target, propertyKey, descriptor: PropertyDescriptor) => {
    const original = descriptor.value as (...args: unknown[]) => unknown;
    const className = target.constructor.name;
    const methodName = String(propertyKey);
    const logger = new Logger(className);

    descriptor.value = function (this: unknown, ...args: unknown[]) {
      const startedAt = Date.now();
      logger.debug(
        `→ ${methodName}${logArgs ? ` args=${safeStringify(args)}` : ''}`,
      );

      /**
       * Registra la finalización exitosa del método y devuelve su resultado original.
       *
       * @param {unknown} result Valor devuelto por el método interceptado.
       * @returns {unknown} El mismo valor sin alterarlo.
       */
      const onSuccess = (result: unknown): unknown => {
        logger.log(
          `✓ ${methodName} (${Date.now() - startedAt}ms)` +
            (logResult ? ` result=${summarize(result)}` : ''),
        );
        return result;
      };

      /**
       * Registra la excepción ocurrida y la relanza para no ocultar errores.
       *
       * @param {unknown} error Excepción lanzada durante la ejecución.
       * @returns {never} Nunca retorna; siempre relanza el error.
       */
      const onError = (error: unknown): never => {
        const message = error instanceof Error ? error.message : String(error);
        logger.warn(`✗ ${methodName} (${Date.now() - startedAt}ms): ${message}`);
        throw error;
      };

      try {
        const result = original.apply(this, args);
        return result instanceof Promise
          ? result.then(onSuccess, onError)
          : onSuccess(result);
      } catch (error) {
        return onError(error);
      }
    };

    return descriptor;
  };
}

/**
 * Serializa cualquier valor a JSON sin lanzar excepciones y enmascarando
 * los campos sensibles definidos en la variable de entorno `SENSITIVE_FIELDS`.
 *
 * @param {unknown} value Valor o lista de argumentos a serializar.
 * @returns {string} Representación en texto seguro para los logs.
 */
function safeStringify(value: unknown): string {
  try {
    const sensitiveFields = getAppConfig().sensitiveFields;
    return JSON.stringify(value, (key, val: unknown) => {
      if (key && sensitiveFields.includes(key.toLowerCase())) {
        return '[REDACTED]';
      }
      return val;
    });
  } catch {
    return '[unserializable]';
  }
}

/**
 * Genera un resumen breve del valor devuelto para mantener los logs legibles.
 *
 * @param {unknown} result Resultado retornado por el método interceptado.
 * @returns {string} Resumen compacto del resultado.
 */
function summarize(result: unknown): string {
  if (Array.isArray(result)) return `Array(${result.length})`;
  if (result && typeof result === 'object') {
    const id = (result as { id?: unknown }).id;
    return id ? `${result.constructor.name}#${String(id)}` : result.constructor.name;
  }
  return safeStringify(result);
}
