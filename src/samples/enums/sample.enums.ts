import { registerEnumType } from '@nestjs/graphql';

/**
 * Estado actual del ciclo de vida de una muestra geológica o anomalía biológica.
 * @enum {string}
 */
export enum SampleStatus {
  /** Muestra recién recolectada en aislamiento preventivo. */
  Quarantined = 'Quarantined',
  /** Muestra sometida a análisis de laboratorio y escaneo. */
  Scanning = 'Scanning',
  /** Muestra analizada y registrada definitivamente en el catálogo. */
  Cataloged = 'Cataloged',
  /** Muestra dada de baja; estado final no editable. */
  Decommissioned = 'Decommissioned',
}

/**
 * Propiedades físicas o biológicas detectadas en una muestra (puede tener varias).
 * @enum {string}
 */
export enum SampleProperty {
  /** Emite radiación ionizante o trazas radiactivas. */
  Radioactive = 'Radioactive',
  /** Contiene materia o actividad orgánica/biológica. */
  Organic = 'Organic',
  /** Presenta estructura cristalina definida. */
  Crystalline = 'Crystalline',
  /** Reacciona o se evapora fácilmente ante cambios ambientales. */
  Volatile = 'Volatile',
}

/**
 * Sector o bioma de exploración planetaria donde se recolectó la muestra.
 * - `CraterNorte`: Cráter Norte
 * - `SubsueloAlpha`: Subsuelo Alpha
 * - `ZonaAbisal`: Zona Abisal
 * @enum {string}
 */
export enum ExplorationSector {
  /** Bioma volcánico y de impacto: Cráter Norte. */
  CraterNorte = 'CraterNorte',
  /** Cavernas subterráneas profundas: Subsuelo Alpha. */
  SubsueloAlpha = 'SubsueloAlpha',
  /** Fosas oceánicas extremas: Zona Abisal. */
  ZonaAbisal = 'ZonaAbisal',
}

registerEnumType(SampleStatus, {
  name: 'SampleStatus',
  description: 'Estado actual de la muestra dentro del ciclo de análisis',
});

registerEnumType(SampleProperty, {
  name: 'SampleProperty',
  description: 'Propiedad física o biológica detectada en una muestra',
});

registerEnumType(ExplorationSector, {
  name: 'ExplorationSector',
  description: 'Sector o bioma de exploración planetaria de recolección',
});
