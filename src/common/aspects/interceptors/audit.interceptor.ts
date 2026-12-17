import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AUDIT_ACTION_KEY } from '../decorators/audit.decorator';
import { describeOperation } from '../utils/operation.util';

/**
 * Aspecto de auditoría que registra una traza estructurada únicamente para los
 * manejadores decorados con `@Audit()`. Los métodos sin dicho decorador continúan sin cambios.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Audit');

  /**
   * Crea una instancia del interceptor de auditoría.
   *
   * @param {Reflector} reflector Utilidad de NestJS para leer metadatos de los decoradores.
   */
  constructor(private readonly reflector: Reflector) {}

  /**
   * Evalúa si el manejador posee la metadata de auditoría y registra su resultado.
   *
   * @param {ExecutionContext} context Contexto de ejecución de la petición actual.
   * @param {CallHandler} next Manejador que continúa la ejecución del endpoint o resolver.
   * @returns {Observable<unknown>} Flujo reactivo con el resultado de la operación.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const action = this.reflector.get<string | undefined>(
      AUDIT_ACTION_KEY,
      context.getHandler(),
    );
    if (!action) return next.handle();

    const { transport, name } = describeOperation(context);
    return next.handle().pipe(
      tap({
        next: () =>
          this.logger.log(
            `action=${action} via=${transport} op="${name}" result=SUCCESS`,
          ),
        error: (error: Error) =>
          this.logger.warn(
            `action=${action} via=${transport} op="${name}" result=FAILURE reason="${error.message}"`,
          ),
      }),
    );
  }
}
