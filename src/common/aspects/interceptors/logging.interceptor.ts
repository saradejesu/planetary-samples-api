import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { describeOperation } from '../utils/operation.util';

/**
 * Aspecto global que registra cada petición REST y operación GraphQL entrante,
 * midiendo su tiempo de respuesta y anotando si finalizó con éxito o con error.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Request');

  /**
   * Intercepta la ejecución de cualquier controlador REST o resolver GraphQL.
   *
   * @param {ExecutionContext} context Contexto de ejecución de la petición actual.
   * @param {CallHandler} next Manejador que invoca el siguiente paso de la cadena.
   * @returns {Observable<unknown>} Flujo reactivo con la respuesta original sin modificar.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { transport, name } = describeOperation(context);
    const startedAt = Date.now();
    this.logger.log(`[${transport}] ⇢ ${name}`);

    return next.handle().pipe(
      tap({
        next: () =>
          this.logger.log(`[${transport}] ⇠ ${name} OK ${Date.now() - startedAt}ms`),
        error: (error: Error) =>
          this.logger.warn(
            `[${transport}] ⇠ ${name} FAILED ${Date.now() - startedAt}ms: ${error.message}`,
          ),
      }),
    );
  }
}
