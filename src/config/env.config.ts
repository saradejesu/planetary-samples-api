import { LogLevel } from '@nestjs/common';
import { existsSync } from 'fs';

/**
 * Niveles de log admitidos por NestJS ordenados de mayor a menor severidad.
 * @type {LogLevel[]}
 */
const ALLOWED_LOG_LEVELS: LogLevel[] = [
  'fatal',
  'error',
  'warn',
  'log',
  'debug',
  'verbose',
];

/**
 * Estructura tipada de la configuración de la aplicación cargada desde variables de entorno.
 */
export interface AppConfig {
  /** Entorno de ejecución actual (`development`, `production` o `test`). */
  nodeEnv: string;
  /** Host donde escucha el servidor HTTP. */
  host: string;
  /** Puerto HTTP donde se expone el servidor. */
  port: number;
  /** Orígenes permitidos para CORS (configuración de privacidad). */
  corsOrigin: string;
  /** Ruta relativa donde se publica la interfaz de Swagger. */
  swaggerPath: string;
  /** Ruta donde se expone el endpoint de GraphQL. */
  graphqlPath: string;
  /** Indica si se habilita la introspección del esquema GraphQL. */
  graphqlIntrospection: boolean;
  /** Niveles de log activos según `LOG_LEVEL`. */
  logLevels: LogLevel[];
  /** Carpeta local donde se guardan los archivos de log. */
  logDir: string;
  /** Lista de nombres de campos sensibles que se enmascaran en los logs. */
  sensitiveFields: string[];
  /** Ruta del archivo JSON de persistencia o `:memory:`. */
  dataFile: string;
}

let envLoaded = false;

/**
 * Carga las variables definidas en el archivo local `.env` si existe.
 * El archivo `.env` está excluido en `.gitignore` para proteger datos privados.
 *
 * @returns {void}
 */
export function loadEnvironmentFile(): void {
  if (envLoaded) return;
  if (existsSync('.env')) {
    process.loadEnvFile('.env');
  }
  envLoaded = true;
}

/**
 * Resuelve los niveles de log habilitados a partir del nivel configurado.
 *
 * @param {string} level Nivel máximo deseado (por ejemplo `debug` o `warn`).
 * @returns {LogLevel[]} Lista de niveles activos ordenados por severidad.
 */
export function resolveLogLevels(level: string): LogLevel[] {
  const index = ALLOWED_LOG_LEVELS.indexOf(level as LogLevel);
  const safeIndex = index === -1 ? ALLOWED_LOG_LEVELS.indexOf('debug') : index;
  return ALLOWED_LOG_LEVELS.slice(0, safeIndex + 1);
}

/**
 * Obtiene la configuración completa de la aplicación leyendo `process.env`.
 * Centraliza todas las variables de entorno y parámetros de privacidad.
 *
 * @returns {AppConfig} Objeto de configuración listo para usar en el servidor.
 */
export function getAppConfig(): AppConfig {
  loadEnvironmentFile();

  const sensitiveRaw =
    process.env.SENSITIVE_FIELDS ?? 'password,token,secret,authorization,apiKey';

  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    host: process.env.HOST ?? 'localhost',
    port: Number(process.env.PORT ?? 3000),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    swaggerPath: process.env.SWAGGER_PATH ?? 'docs',
    graphqlPath: process.env.GRAPHQL_PATH ?? '/graphql',
    graphqlIntrospection:
      (process.env.GRAPHQL_INTROSPECTION ?? 'true').toLowerCase() !== 'false',
    logLevels: resolveLogLevels(process.env.LOG_LEVEL ?? 'debug'),
    logDir: process.env.LOG_DIR ?? 'logs',
    sensitiveFields: sensitiveRaw
      .split(',')
      .map((field) => field.trim().toLowerCase())
      .filter(Boolean),
    dataFile: process.env.DATA_FILE ?? 'data/samples.json',
  };
}
