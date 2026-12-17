import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesRepository } from './samples.repository';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

/**
 * Módulo funcional del catálogo de muestras planetarias.
 * Agrupa el controlador REST, el resolver GraphQL, el servicio de negocio y el repositorio.
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService, SamplesRepository, SamplesResolver],
  exports: [SamplesService],
})
export class SamplesModule {}
