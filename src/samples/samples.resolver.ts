import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Audit } from '../common/aspects/decorators/audit.decorator';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSamplesDto } from './dto/filter-samples.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * Resolver de la API GraphQL para el catálogo de muestras planetarias (`/graphql`).
 * Expone las consultas (*Queries*) y mutaciones (*Mutations*) del grafo sobre el
 * mismo servicio de dominio que utiliza el controlador REST.
 */
@Resolver(() => Sample)
export class SamplesResolver {
  /**
   * Inicializa el resolver GraphQL inyectando el servicio de muestras.
   *
   * @param {SamplesService} samplesService Servicio de lógica de negocio del catálogo.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Consulta GraphQL `samples(filter)` que devuelve todas las muestras coincidentes.
   *
   * @param {FilterSamplesDto} [filter] Filtros opcionales por estado, sector, propiedad o texto.
   * @returns {Sample[]} Lista de muestras obtenidas del catálogo.
   */
  @Query(() => [Sample], {
    name: 'samples',
    description: 'Lista todas las muestras planetarias con filtros opcionales',
  })
  findAll(
    @Args('filter', { nullable: true, type: () => FilterSamplesDto })
    filter?: FilterSamplesDto,
  ): Sample[] {
    return this.samplesService.findAll(filter);
  }

  /**
   * Consulta GraphQL `sample(id)` que obtiene una muestra puntual por su UUID.
   *
   * @param {string} id Identificador único (UUID) de la muestra.
   * @returns {Sample} Muestra encontrada en el catálogo.
   */
  @Query(() => Sample, {
    name: 'sample',
    description: 'Obtiene una muestra específica por su identificador único',
  })
  findOne(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Mutación GraphQL `createSample(input)` que registra una nueva muestra.
   *
   * @param {CreateSampleDto} input Datos de la nueva muestra a crear.
   * @returns {Sample} La muestra recién creada.
   */
  @Mutation(() => Sample, {
    description: 'Registra una nueva muestra geológica o anomalía biológica',
  })
  @Audit('SAMPLE_CREATE')
  createSample(@Args('input') input: CreateSampleDto): Sample {
    return this.samplesService.create(input);
  }

  /**
   * Mutación GraphQL `updateSample(id, input)` que edita parcialmente una muestra.
   *
   * @param {string} id Identificador único (UUID) de la muestra a modificar.
   * @param {UpdateSampleDto} input Campos parciales a actualizar.
   * @returns {Sample} La muestra actualizada.
   */
  @Mutation(() => Sample, {
    description: 'Actualiza los datos de una muestra existente',
  })
  @Audit('SAMPLE_UPDATE')
  updateSample(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('input') input: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, input);
  }

  /**
   * Mutación GraphQL `removeSample(id)` que elimina una muestra del catálogo.
   *
   * @param {string} id Identificador único (UUID) de la muestra a eliminar.
   * @returns {Sample} Copia de la muestra eliminada.
   */
  @Mutation(() => Sample, {
    description: 'Elimina una muestra del catálogo y devuelve el registro borrado',
  })
  @Audit('SAMPLE_DELETE')
  removeSample(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Sample {
    return this.samplesService.remove(id);
  }
}
