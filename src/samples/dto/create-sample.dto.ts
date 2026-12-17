import { Field, InputType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * DTO de entrada para crear una nueva muestra geológica o anomalía biológica.
 * Se reutiliza tanto en el cuerpo de peticiones REST (`POST /api/samples`)
 * como en el argumento `input` de la mutación GraphQL `createSample`.
 */
@InputType({ description: 'Datos requeridos para registrar una nueva muestra' })
export class CreateSampleDto {
  /** Título de la muestra (máximo 120 caracteres). */
  @Field({ description: 'Título de la muestra' })
  @ApiProperty({
    description: 'Título de la muestra (máximo 120 caracteres)',
    maxLength: 120,
    example: 'Cristal de cuarzo bioluminiscente',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  /** Descripción detallada del hallazgo (máximo 1000 caracteres). */
  @Field({ description: 'Descripción de la muestra' })
  @ApiProperty({
    description: 'Descripción detallada de la muestra (máximo 1000 caracteres)',
    maxLength: 1000,
    example: 'Formación cristalina con emisión de luz pulsante.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description: string;

  /** Estado inicial opcional; si se omite, el servidor asigna `Quarantined`. */
  @Field(() => SampleStatus, {
    nullable: true,
    defaultValue: SampleStatus.Quarantined,
    description: 'Estado inicial (por defecto Quarantined)',
  })
  @ApiProperty({
    enum: SampleStatus,
    default: SampleStatus.Quarantined,
    required: false,
    description: 'Estado inicial de la muestra (por defecto Quarantined)',
  })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Lista de propiedades detectadas sin elementos repetidos. */
  @Field(() => [SampleProperty], {
    defaultValue: [],
    description: 'Lista de propiedades detectadas',
  })
  @ApiProperty({
    enum: SampleProperty,
    isArray: true,
    description: 'Propiedades detectadas en la muestra (sin duplicados)',
    example: [SampleProperty.Crystalline, SampleProperty.Radioactive],
  })
  @IsArray()
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties: SampleProperty[];

  /** Fecha y hora de recolección en formato ISO 8601. */
  @Field({ description: 'Fecha de recolección en formato ISO 8601' })
  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Fecha y hora de recolección en formato ISO 8601',
    example: '2026-12-10T08:30:00.000Z',
  })
  @Type(() => Date)
  @IsDate()
  collectedAt: Date;

  /** Sector o bioma de exploración planetaria de origen. */
  @Field(() => ExplorationSector, { description: 'Sector o bioma de exploración' })
  @ApiProperty({
    enum: ExplorationSector,
    description: 'Sector o bioma de exploración donde se recolectó',
    example: ExplorationSector.SubsueloAlpha,
  })
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}
