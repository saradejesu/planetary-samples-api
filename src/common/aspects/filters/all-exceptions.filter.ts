import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

/**
 * Aspecto global de manejo de excepciones (*after-throwing advice*).
 * Registra todos los errores con la severidad adecuada (`warn` para 4xx, `error` para 5xx)
 * y genera respuestas consistentes tanto en REST como en GraphQL.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  /**
   * Captura cualquier excepción no controlada en los controladores REST o resolvers GraphQL.
   *
   * @param {unknown} exception Excepción lanzada durante la ejecución.
   * @param {ArgumentsHost} host Contenedor del contexto de ejecución (HTTP o GraphQL).
   * @returns {unknown} La excepción formateada para GraphQL o `undefined` en HTTP.
   */
  catch(exception: unknown, host: ArgumentsHost): unknown {
    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = isHttpException
      ? exception.message
      : 'Internal server error';

    if (host.getType<string>() === 'graphql') {
      this.report(status, `[graphql] ${message}`, exception);
      return isHttpException ? exception : new InternalServerErrorException();
    }

    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    this.report(
      status,
      `[rest] ${request.method} ${request.originalUrl} → ${status} ${message}`,
      exception,
    );

    const body = isHttpException ? exception.getResponse() : undefined;
    const detail =
      typeof body === 'object' && body !== null && 'message' in body
        ? (body as { message: unknown }).message
        : message;

    response.status(status).json({
      statusCode: status,
      message: detail,
      error: HttpStatus[status] ?? 'Error',
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    });
    return undefined;
  }

  /**
   * Registra el error según su código de estado: `error` (con traza) para 5xx y `warn` para 4xx.
   *
   * @param {number} status Código de estado HTTP asociado al fallo.
   * @param {string} message Descripción legible del error ocurrido.
   * @param {unknown} exception Excepción original para extraer el *stack trace*.
   * @returns {void}
   */
  private report(status: number, message: string, exception: unknown): void {
    if (status >= 500) {
      this.logger.error(
        message,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(message);
    }
  }
}
