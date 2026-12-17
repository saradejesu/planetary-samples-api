import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import { AppModule } from './app.module';
import { FileLogger } from './common/logger/file-logger';
import { getAppConfig } from './config/env.config';

/**
 * Punto de entrada principal del servidor NestJS.
 * Carga las variables de entorno, inicializa el logger en disco, configura CORS,
 * publica la interfaz web estática y genera la documentación interactiva con Swagger.
 *
 * @returns {Promise<void>} Promesa resuelta cuando el servidor comienza a escuchar peticiones.
 */
async function bootstrap(): Promise<void> {
  const config = getAppConfig();
  const logger = new FileLogger(config.logDir, config.logLevels);

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger,
  });

  // Privacidad de orígenes permitidos tomada desde variables de entorno (.env)
  app.enableCors({ origin: config.corsOrigin });

  // Interfaz web estática servida desde la carpeta /public
  app.useStaticAssets(join(__dirname, '..', 'public'));

  // Documentación interactiva OpenAPI / Swagger para la API REST
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Planetary Samples API')
    .setDescription(
      'Catálogo de muestras geológicas y anomalías biológicas de la base científica de exploración planetaria (REST + GraphQL).',
    )
    .setVersion('1.0.0')
    .addTag(
      'Muestras Planetarias (REST)',
      'Operaciones CRUD y filtrado sobre muestras geológicas y anomalías biológicas',
    )
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(config.swaggerPath, app, swaggerDocument);

  await app.listen(config.port);
  logger.log(`Interfaz web: http://${config.host}:${config.port}/`, 'Bootstrap');
  logger.log(
    `API REST:     http://${config.host}:${config.port}/api/samples`,
    'Bootstrap',
  );
  logger.log(
    `Swagger UI:   http://${config.host}:${config.port}/${config.swaggerPath}`,
    'Bootstrap',
  );
  logger.log(
    `API GraphQL:  http://${config.host}:${config.port}${config.graphqlPath}`,
    'Bootstrap',
  );
}

void bootstrap();
