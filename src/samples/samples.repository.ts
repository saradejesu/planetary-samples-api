import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname } from 'path';
import { getAppConfig } from '../config/env.config';
import { Sample } from './entities/sample.entity';

/**
 * Capa de persistencia de muestras. Mantiene el catálogo en memoria y lo
 * sincroniza con un archivo JSON configurable mediante la variable `DATA_FILE`
 * para conservar los registros entre reinicios sin requerir base de datos externa.
 */
@Injectable()
export class SamplesRepository implements OnModuleInit {
  private readonly logger = new Logger(SamplesRepository.name);
  private readonly samples = new Map<string, Sample>();
  private readonly file = getAppConfig().dataFile;

  /**
   * Hook de ciclo de vida de NestJS que carga las muestras persistidas en disco
   * al inicializarse el módulo.
   *
   * @returns {void}
   */
  onModuleInit(): void {
    if (this.file === ':memory:' || !existsSync(this.file)) return;
    try {
      const rows = JSON.parse(readFileSync(this.file, 'utf8')) as Sample[];
      rows.forEach((row) =>
        this.samples.set(row.id, {
          ...row,
          collectedAt: new Date(row.collectedAt),
          createdAt: new Date(row.createdAt),
          updatedAt: new Date(row.updatedAt),
        }),
      );
      this.logger.log(`Cargadas ${rows.length} muestras desde ${this.file}`);
    } catch (error) {
      this.logger.error(
        `No se pudo leer el archivo ${this.file}`,
        (error as Error).stack,
      );
    }
  }

  /**
   * Obtiene todas las muestras almacenadas en el repositorio.
   *
   * @returns {Sample[]} Arreglo completo de muestras registradas.
   */
  findAll(): Sample[] {
    return [...this.samples.values()];
  }

  /**
   * Busca una muestra por su identificador único.
   *
   * @param {string} id Identificador único (UUID) de la muestra.
   * @returns {Sample | undefined} La muestra encontrada o `undefined` si no existe.
   */
  findById(id: string): Sample | undefined {
    return this.samples.get(id);
  }

  /**
   * Almacena una nueva muestra asignándole identificador único y marcas de tiempo.
   *
   * @param {Omit<Sample, 'id' | 'createdAt' | 'updatedAt'>} data Datos de dominio de la muestra.
   * @returns {Sample} La muestra recién creada y persistida.
   */
  create(data: Omit<Sample, 'id' | 'createdAt' | 'updatedAt'>): Sample {
    const now = new Date();
    const sample: Sample = {
      ...data,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    this.samples.set(sample.id, sample);
    this.flush();
    return sample;
  }

  /**
   * Guarda una muestra modificada actualizando su fecha `updatedAt`.
   *
   * @param {Sample} sample Entidad completa con los cambios aplicados.
   * @returns {Sample} La muestra actualizada y persistida.
   */
  save(sample: Sample): Sample {
    const updated: Sample = { ...sample, updatedAt: new Date() };
    this.samples.set(updated.id, updated);
    this.flush();
    return updated;
  }

  /**
   * Elimina una muestra del repositorio por su identificador.
   *
   * @param {string} id Identificador único (UUID) de la muestra a eliminar.
   * @returns {boolean} `true` si existía y fue eliminada; `false` en caso contrario.
   */
  delete(id: string): boolean {
    const removed = this.samples.delete(id);
    if (removed) this.flush();
    return removed;
  }

  /**
   * Persiste el estado actual del mapa en memoria dentro del archivo JSON en disco.
   *
   * @returns {void}
   */
  private flush(): void {
    if (this.file === ':memory:') return;
    try {
      mkdirSync(dirname(this.file), { recursive: true });
      writeFileSync(this.file, JSON.stringify(this.findAll(), null, 2));
    } catch (error) {
      this.logger.error(
        `No se pudo escribir el archivo ${this.file}`,
        (error as Error).stack,
      );
    }
  }
}
