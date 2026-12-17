import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LogExecution } from '../common/aspects/decorators/log-execution.decorator';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSamplesDto } from './dto/filter-samples.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SampleStatus } from './enums/sample.enums';
import { SamplesRepository } from './samples.repository';

/**
 * Servicio de lógica de negocio del catálogo de muestras planetarias.
 * El registro y medición de tiempos se delegan al aspecto `@LogExecution()`,
 * manteniendo cada método enfocado únicamente en las reglas de dominio.
 */
@Injectable()
export class SamplesService {
  /**
   * Inicializa el servicio inyectando el repositorio de muestras.
   *
   * @param {SamplesRepository} repository Repositorio encargado de la persistencia.
   */
  constructor(private readonly repository: SamplesRepository) {}

  /**
   * Lista las muestras registradas aplicando opcionalmente filtros por estado,
   * sector, propiedad detectada o búsqueda de texto.
   *
   * @param {FilterSamplesDto} [filter={}] Criterios opcionales de filtrado.
   * @returns {Sample[]} Lista de muestras que cumplen todos los filtros indicados.
   */
  @LogExecution({ logResult: true })
  findAll(filter: FilterSamplesDto = {}): Sample[] {
    const text = filter.search?.trim().toLowerCase();
    return this.repository.findAll().filter(
      (sample) =>
        (!filter.status || sample.status === filter.status) &&
        (!filter.sector || sample.sector === filter.sector) &&
        (!filter.property || sample.properties.includes(filter.property)) &&
        (!text ||
          sample.title.toLowerCase().includes(text) ||
          sample.description.toLowerCase().includes(text)),
    );
  }

  /**
   * Consulta una única muestra por su identificador único.
   *
   * @param {string} id Identificador único (UUID) de la muestra.
   * @returns {Sample} La muestra correspondiente al identificador.
   * @throws {NotFoundException} Si no existe ninguna muestra con ese `id`.
   */
  @LogExecution({ logResult: true })
  findOne(id: string): Sample {
    const sample = this.repository.findById(id);
    if (!sample) throw new NotFoundException(`Sample ${id} not found`);
    return sample;
  }

  /**
   * Registra una nueva muestra en el catálogo. Si no se envía estado inicial,
   * se asigna `Quarantined` por defecto.
   *
   * @param {CreateSampleDto} dto Datos validados de la nueva muestra.
   * @returns {Sample} La muestra creada con su UUID y fechas de control.
   */
  @LogExecution({ logResult: true })
  create(dto: CreateSampleDto): Sample {
    return this.repository.create({
      ...dto,
      status: dto.status ?? SampleStatus.Quarantined,
      properties: dto.properties ?? [],
    });
  }

  /**
   * Actualiza parcialmente una muestra existente.
   * Regla de negocio: una muestra en estado `Decommissioned` es definitiva y no puede editarse.
   *
   * @param {string} id Identificador único (UUID) de la muestra a modificar.
   * @param {UpdateSampleDto} dto Campos parciales que se desean actualizar.
   * @returns {Sample} La muestra actualizada.
   * @throws {NotFoundException} Si la muestra no existe.
   * @throws {ConflictException} Si la muestra se encuentra en estado `Decommissioned`.
   */
  @LogExecution({ logResult: true })
  update(id: string, dto: UpdateSampleDto): Sample {
    const current = this.findOne(id);
    if (current.status === SampleStatus.Decommissioned) {
      throw new ConflictException(
        `Sample ${id} is Decommissioned and can no longer be edited`,
      );
    }
    return this.repository.save({ ...current, ...this.withoutUndefined(dto) });
  }

  /**
   * Elimina permanentemente una muestra del catálogo.
   *
   * @param {string} id Identificador único (UUID) de la muestra a eliminar.
   * @returns {Sample} Copia de la muestra eliminada.
   * @throws {NotFoundException} Si la muestra no existe.
   */
  @LogExecution({ logResult: true })
  remove(id: string): Sample {
    const sample = this.findOne(id);
    this.repository.delete(id);
    return sample;
  }

  /**
   * Elimina las propiedades `undefined` o `null` de un DTO para evitar
   * sobrescribir valores almacenados durante una actualización parcial.
   *
   * @template T Tipo del DTO de entrada.
   * @param {T} dto Objeto con posibles propiedades indefinidas.
   * @returns {Partial<T>} Objeto filtrado que conserva únicamente valores definidos.
   */
  private withoutUndefined<T extends object>(dto: T): Partial<T> {
    return Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined && value !== null),
    ) as Partial<T>;
  }
}
