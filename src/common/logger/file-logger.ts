import { ConsoleLogger, LogLevel } from '@nestjs/common';
import { appendFile, mkdirSync } from 'fs';
import { join } from 'path';

/**
 * Logger personalizado de la aplicación. Extiende el logger de consola de NestJS
 * y persiste simultáneamente cada evento en disco:
 * - `logs/app.log`: historial completo de todos los niveles habilitados.
 * - `logs/error.log`: únicamente eventos de nivel `ERROR` con su traza.
 */
export class FileLogger extends ConsoleLogger {
  private readonly appLog: string;
  private readonly errorLog: string;

  /**
   * Inicializa el logger creando el directorio destino si todavía no existe.
   *
   * @param {string} directory Ruta de la carpeta donde se guardarán los archivos de log.
   * @param {LogLevel[]} levels Lista de niveles de severidad habilitados.
   */
  constructor(directory: string, levels: LogLevel[]) {
    super('App', { logLevels: levels });
    mkdirSync(directory, { recursive: true });
    this.appLog = join(directory, 'app.log');
    this.errorLog = join(directory, 'error.log');
  }

  /**
   * Registra un mensaje informativo (`LOG`).
   *
   * @param {unknown} message Contenido principal del evento.
   * @param {...unknown} optional Parámetros adicionales como el contexto de NestJS.
   * @returns {void}
   */
  log(message: unknown, ...optional: unknown[]): void {
    super.log(message, ...optional);
    this.persist('LOG', message, optional);
  }

  /**
   * Registra un error crítico (`ERROR`) tanto en `app.log` como en `error.log`.
   *
   * @param {unknown} message Descripción del error ocurrido.
   * @param {...unknown} optional Traza (*stack trace*) y contexto del error.
   * @returns {void}
   */
  error(message: unknown, ...optional: unknown[]): void {
    super.error(message, ...optional);
    this.persist('ERROR', message, optional, true);
  }

  /**
   * Registra una advertencia (`WARN`).
   *
   * @param {unknown} message Descripción de la advertencia.
   * @param {...unknown} optional Contexto adicional del evento.
   * @returns {void}
   */
  warn(message: unknown, ...optional: unknown[]): void {
    super.warn(message, ...optional);
    this.persist('WARN', message, optional);
  }

  /**
   * Registra un mensaje de depuración (`DEBUG`).
   *
   * @param {unknown} message Detalle técnico útil en desarrollo.
   * @param {...unknown} optional Contexto adicional del evento.
   * @returns {void}
   */
  debug(message: unknown, ...optional: unknown[]): void {
    super.debug(message, ...optional);
    this.persist('DEBUG', message, optional);
  }

  /**
   * Registra un mensaje detallado (`VERBOSE`).
   *
   * @param {unknown} message Información de diagnóstico detallada.
   * @param {...unknown} optional Contexto adicional del evento.
   * @returns {void}
   */
  verbose(message: unknown, ...optional: unknown[]): void {
    super.verbose(message, ...optional);
    this.persist('VERBOSE', message, optional);
  }

  /**
   * Formatea y agrega una línea de texto plano en los archivos de log en disco.
   *
   * @param {string} level Etiqueta de severidad (`LOG`, `WARN`, `ERROR`, etc.).
   * @param {unknown} message Mensaje principal a escribir.
   * @param {unknown[]} optional Argumentos adicionales enviados por NestJS.
   * @param {boolean} [isError=false] Indica si debe duplicarse en `error.log`.
   * @returns {void}
   */
  private persist(
    level: string,
    message: unknown,
    optional: unknown[],
    isError = false,
  ): void {
    const args = optional.map((item) => String(item));
    const serialized =
      typeof message === 'string' ? message : JSON.stringify(message);
    const line =
      `${new Date().toISOString()} ${level.padEnd(7)} ${serialized}` +
      (args.length ? ` | ${args.join(' | ')}` : '') +
      '\n';

    const ignoreError = (): undefined => undefined;
    appendFile(this.appLog, line, ignoreError);
    if (isError) appendFile(this.errorLog, line, ignoreError);
  }
}
