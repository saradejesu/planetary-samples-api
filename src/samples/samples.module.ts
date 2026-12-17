import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesRepository } from './samples.repository';
import { SamplesService } from './samples.service';

/**
 * Módulo funcional del catálogo de muestras planetarias (capa REST).
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService, SamplesRepository],
  exports: [SamplesService],
})
export class SamplesModule {}
