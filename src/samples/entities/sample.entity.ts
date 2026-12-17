import { Field, ID, ObjectType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * Entidad principal que representa una muestra geológica o anomalía biológica.
 * Funciona simultáneamente como esquema de respuesta en Swagger (REST) y como
 * `ObjectType` en el esquema GraphQL.
 */
@ObjectType({
  description: 'Muestra geológica o anomalía biológica catalogada por la base científica',
})
export class Sample {
  /** Identificador único universal (UUID v4) generado automáticamente. */
  @Field(() => ID, { description: 'Identificador único de la muestra' })
  @ApiProperty({
    format: 'uuid',
    description: 'Identificador único universal (UUID)',
    example: '9a2f7e44-2c18-4d0e-9b1f-8f42b6c2c8e1',
  })
  id: string;

  /** Título descriptivo de la muestra o anomalía. */
  @Field({ description: 'Título de la muestra' })
  @ApiProperty({
    description: 'Título corto y descriptivo de la muestra',
    example: 'Cristal de cuarzo bioluminiscente',
  })
  title: string;

  /** Descripción detallada de las observaciones de campo. */
  @Field({ description: 'Descripción detallada de la muestra' })
  @ApiProperty({
    description: 'Descripción científica de las características halladas',
    example: 'Formación cristalina con emisión de luz pulsante en baja temperatura.',
  })
  description: string;

  /** Estado actual dentro del protocolo de laboratorio. */
  @Field(() => SampleStatus, { description: 'Estado actual de la muestra' })
  @ApiProperty({
    enum: SampleStatus,
    description: 'Estado actual de la muestra',
    example: SampleStatus.Quarantined,
  })
  status: SampleStatus;

  /** Lista de propiedades detectadas en la muestra. */
  @Field(() => [SampleProperty], { description: 'Propiedades detectadas' })
  @ApiProperty({
    enum: SampleProperty,
    isArray: true,
    description: 'Propiedades físicas o biológicas detectadas',
    example: [SampleProperty.Crystalline, SampleProperty.Radioactive],
  })
  properties: SampleProperty[];

  /** Fecha y hora exacta en la que se recolectó la muestra en el planeta. */
  @Field({ description: 'Fecha de recolección de la muestra' })
  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Fecha y hora de recolección en formato ISO 8601',
    example: '2026-12-10T08:30:00.000Z',
  })
  collectedAt: Date;

  /** Sector o bioma de exploración planetaria donde fue encontrada. */
  @Field(() => ExplorationSector, { description: 'Sector o bioma de exploración' })
  @ApiProperty({
    enum: ExplorationSector,
    description: 'Sector o bioma de exploración donde se recolectó',
    example: ExplorationSector.SubsueloAlpha,
  })
  sector: ExplorationSector;

  /** Fecha de creación del registro en el servidor. */
  @Field({ description: 'Fecha de creación del registro' })
  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Marca de tiempo de creación del registro',
  })
  createdAt: Date;

  /** Fecha de la última modificación del registro en el servidor. */
  @Field({ description: 'Fecha de última actualización del registro' })
  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Marca de tiempo de la última actualización',
  })
  updatedAt: Date;
}
