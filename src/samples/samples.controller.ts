import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Audit } from '../common/aspects/decorators/audit.decorator';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSamplesDto } from './dto/filter-samples.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * Controlador de la API REST para el catálogo de muestras planetarias (`/api/samples`).
 * Documentado completamente mediante decoradores de Swagger (`@nestjs/swagger`).
 */
@ApiTags('Muestras Planetarias (REST)')
@Controller('api/samples')
export class SamplesController {
  /**
   * Inicializa el controlador REST inyectando el servicio de negocio.
   *
   * @param {SamplesService} samplesService Servicio que gestiona el catálogo de muestras.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Lista todas las muestras registradas aplicando filtros opcionales por *query string*.
   *
   * @param {FilterSamplesDto} filter Parámetros opcionales de filtrado (`status`, `sector`, `property`, `search`).
   * @returns {Sample[]} Arreglo de muestras que coinciden con los filtros.
   */
  @Get()
  @ApiOperation({
    summary: 'Listar muestras planetarias',
    description: 'Devuelve todas las muestras registradas, con soporte para filtros opcionales.',
  })
  @ApiOkResponse({
    description: 'Lista de muestras encontrada correctamente.',
    type: Sample,
    isArray: true,
  })
  @ApiBadRequestResponse({ description: 'Alguno de los filtros enviados no es válido.' })
  findAll(@Query() filter: FilterSamplesDto): Sample[] {
    return this.samplesService.findAll(filter);
  }

  /**
   * Obtiene el detalle de una única muestra por su identificador UUID.
   *
   * @param {string} id Identificador único (UUID) de la muestra.
   * @returns {Sample} Muestra correspondiente al identificador consultado.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Obtener una muestra por ID',
    description: 'Busca y devuelve una muestra específica a partir de su UUID.',
  })
  @ApiParam({
    name: 'id',
    format: 'uuid',
    description: 'Identificador único (UUID) de la muestra',
  })
  @ApiOkResponse({ description: 'Muestra encontrada.', type: Sample })
  @ApiBadRequestResponse({ description: 'El identificador enviado no es un UUID válido.' })
  @ApiNotFoundResponse({ description: 'No se encontró ninguna muestra con ese ID.' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Crea y registra una nueva muestra geológica o anomalía biológica.
   *
   * @param {CreateSampleDto} dto Datos validados de la nueva muestra.
   * @returns {Sample} La muestra recién creada con su identificador generado.
   */
  @Post()
  @Audit('SAMPLE_CREATE')
  @ApiOperation({
    summary: 'Crear una nueva muestra',
    description: 'Registra una nueva muestra geológica o anomalía biológica en el catálogo.',
  })
  @ApiCreatedResponse({ description: 'Muestra creada exitosamente.', type: Sample })
  @ApiBadRequestResponse({ description: 'El cuerpo de la petición contiene datos inválidos.' })
  create(@Body() dto: CreateSampleDto): Sample {
    return this.samplesService.create(dto);
  }

  /**
   * Edita parcialmente una muestra existente mediante `PATCH`.
   *
   * @param {string} id Identificador único (UUID) de la muestra a modificar.
   * @param {UpdateSampleDto} dto Campos parciales que se desean actualizar.
   * @returns {Sample} La muestra actualizada.
   */
  @Patch(':id')
  @Audit('SAMPLE_UPDATE')
  @ApiOperation({
    summary: 'Editar una muestra (PATCH)',
    description: 'Actualiza parcialmente los campos indicados de una muestra existente.',
  })
  @ApiParam({
    name: 'id',
    format: 'uuid',
    description: 'Identificador único (UUID) de la muestra a editar',
  })
  @ApiOkResponse({ description: 'Muestra actualizada exitosamente.', type: Sample })
  @ApiBadRequestResponse({ description: 'UUID o datos de actualización inválidos.' })
  @ApiNotFoundResponse({ description: 'Muestra no encontrada.' })
  @ApiConflictResponse({ description: 'La muestra está en estado Decommissioned y no puede editarse.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, dto);
  }

  /**
   * Edita una muestra existente mediante `PUT` (comportamiento equivalente a `PATCH`).
   *
   * @param {string} id Identificador único (UUID) de la muestra a modificar.
   * @param {UpdateSampleDto} dto Campos que se desean actualizar.
   * @returns {Sample} La muestra actualizada.
   */
  @Put(':id')
  @Audit('SAMPLE_UPDATE')
  @ApiOperation({
    summary: 'Editar una muestra (PUT)',
    description: 'Alternativa a PATCH para clientes que envían actualizaciones mediante PUT.',
  })
  @ApiParam({
    name: 'id',
    format: 'uuid',
    description: 'Identificador único (UUID) de la muestra a editar',
  })
  @ApiOkResponse({ description: 'Muestra actualizada exitosamente.', type: Sample })
  @ApiBadRequestResponse({ description: 'UUID o datos de actualización inválidos.' })
  @ApiNotFoundResponse({ description: 'Muestra no encontrada.' })
  @ApiConflictResponse({ description: 'La muestra está en estado Decommissioned y no puede editarse.' })
  replace(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, dto);
  }

  /**
   * Elimina una muestra del catálogo y devuelve el registro eliminado.
   *
   * @param {string} id Identificador único (UUID) de la muestra a eliminar.
   * @returns {Sample} Copia de la muestra que fue eliminada.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Audit('SAMPLE_DELETE')
  @ApiOperation({
    summary: 'Eliminar una muestra',
    description: 'Elimina permanentemente la muestra indicada y devuelve el registro borrado.',
  })
  @ApiParam({
    name: 'id',
    format: 'uuid',
    description: 'Identificador único (UUID) de la muestra a eliminar',
  })
  @ApiOkResponse({ description: 'Muestra eliminada correctamente.', type: Sample })
  @ApiBadRequestResponse({ description: 'El identificador enviado no es un UUID válido.' })
  @ApiNotFoundResponse({ description: 'Muestra no encontrada.' })
  remove(@Param('id', ParseUUIDPipe) id: string): Sample {
    return this.samplesService.remove(id);
  }
}
