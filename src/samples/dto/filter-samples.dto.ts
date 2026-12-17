import { Field, InputType } from '@nestjs/graphql';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * DTO de filtros opcionales para consultar muestras.
 * En REST se recibe mediante *query params* y en GraphQL mediante el argumento `filter`.
 */
@InputType({ description: 'Filtros opcionales para consultar muestras' })
export class FilterSamplesDto {
  /** Filtra muestras por su estado actual. */
  @Field(() => SampleStatus, {
    nullable: true,
    description: 'Filtrar por estado actual',
  })
  @ApiPropertyOptional({
    enum: SampleStatus,
    description: 'Filtrar por estado actual de la muestra',
  })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Filtra muestras por sector o bioma de recolección. */
  @Field(() => ExplorationSector, {
    nullable: true,
    description: 'Filtrar por sector o bioma',
  })
  @ApiPropertyOptional({
    enum: ExplorationSector,
    description: 'Filtrar por sector o bioma de exploración',
  })
  @IsOptional()
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;

  /** Filtra muestras que contengan una propiedad específica. */
  @Field(() => SampleProperty, {
    nullable: true,
    description: 'Filtrar por una propiedad detectada',
  })
  @ApiPropertyOptional({
    enum: SampleProperty,
    description: 'Filtrar muestras que posean esta propiedad',
  })
  @IsOptional()
  @IsEnum(SampleProperty)
  property?: SampleProperty;

  /** Texto libre buscado en el título y la descripción (sin distinguir mayúsculas). */
  @Field({
    nullable: true,
    description: 'Texto libre buscado en título y descripción',
  })
  @ApiPropertyOptional({
    description: 'Texto buscado en el título o descripción de la muestra',
    example: 'cristal',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
