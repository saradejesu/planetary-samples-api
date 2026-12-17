import { Field, InputType } from '@nestjs/graphql';
import { ApiPropertyOptional } from '@nestjs/swagger';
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
 * DTO de entrada para editar una muestra existente (actualización parcial).
 * Todos los campos son opcionales; solo se sobrescriben los atributos enviados.
 */
@InputType({ description: 'Campos opcionales para actualizar una muestra existente' })
export class UpdateSampleDto {
  /** Nuevo título de la muestra. */
  @Field({ nullable: true, description: 'Nuevo título de la muestra' })
  @ApiPropertyOptional({
    description: 'Nuevo título de la muestra',
    maxLength: 120,
    example: 'Cristal de cuarzo catalogado',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title?: string;

  /** Nueva descripción científica. */
  @Field({ nullable: true, description: 'Nueva descripción de la muestra' })
  @ApiPropertyOptional({
    description: 'Nueva descripción detallada de la muestra',
    maxLength: 1000,
    example: 'Emisión estabilizada tras 48 horas en cámara de contención.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description?: string;

  /** Nuevo estado del ciclo de vida. */
  @Field(() => SampleStatus, { nullable: true, description: 'Nuevo estado' })
  @ApiPropertyOptional({
    enum: SampleStatus,
    description: 'Nuevo estado de la muestra',
    example: SampleStatus.Cataloged,
  })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Nueva lista de propiedades detectadas. */
  @Field(() => [SampleProperty], {
    nullable: true,
    description: 'Nueva lista de propiedades detectadas',
  })
  @ApiPropertyOptional({
    enum: SampleProperty,
    isArray: true,
    description: 'Nueva lista completa de propiedades detectadas',
    example: [SampleProperty.Crystalline],
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties?: SampleProperty[];

  /** Nueva fecha de recolección en formato ISO 8601. */
  @Field({ nullable: true, description: 'Nueva fecha de recolección' })
  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    description: 'Nueva fecha de recolección en formato ISO 8601',
    example: '2026-12-11T12:00:00.000Z',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  collectedAt?: Date;

  /** Nuevo sector o bioma de exploración. */
  @Field(() => ExplorationSector, {
    nullable: true,
    description: 'Nuevo sector o bioma de exploración',
  })
  @ApiPropertyOptional({
    enum: ExplorationSector,
    description: 'Nuevo sector o bioma de exploración',
    example: ExplorationSector.CraterNorte,
  })
  @IsOptional()
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;
}
