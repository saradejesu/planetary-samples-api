import { ConflictException, NotFoundException } from '@nestjs/common';
import { SampleProperty, ExplorationSector, SampleStatus } from './enums/sample.enums';
import { SamplesRepository } from './samples.repository';
import { SamplesService } from './samples.service';

process.env.DATA_FILE = ':memory:';

describe('SamplesService', () => {
  let service: SamplesService;

  const base = {
    title: 'Roca volcánica',
    description: 'Basalto con trazas radiactivas',
    properties: [SampleProperty.Radioactive],
    collectedAt: new Date('2026-12-10T10:00:00Z'),
    sector: ExplorationSector.CraterNorte,
  };

  beforeEach(() => {
    service = new SamplesService(new SamplesRepository());
  });

  it('creates samples as Quarantined by default', () => {
    const sample = service.create(base);
    expect(sample.id).toBeDefined();
    expect(sample.status).toBe(SampleStatus.Quarantined);
  });

  it('finds, filters and searches samples', () => {
    service.create(base);
    service.create({
      ...base,
      title: 'Alga abisal',
      description: 'Organismo bioluminiscente',
      properties: [SampleProperty.Organic],
      sector: ExplorationSector.ZonaAbisal,
    });

    expect(service.findAll()).toHaveLength(2);
    expect(service.findAll({ sector: ExplorationSector.ZonaAbisal })).toHaveLength(1);
    expect(service.findAll({ property: SampleProperty.Radioactive })).toHaveLength(1);
    expect(service.findAll({ search: 'BIOLUMIN' })).toHaveLength(1);
  });

  it('updates only the provided fields', () => {
    const { id } = service.create(base);
    const updated = service.update(id, { status: SampleStatus.Scanning });
    expect(updated.status).toBe(SampleStatus.Scanning);
    expect(updated.title).toBe(base.title);
  });

  it('does not allow editing a Decommissioned sample', () => {
    const { id } = service.create({ ...base, status: SampleStatus.Decommissioned });
    expect(() => service.update(id, { title: 'x' })).toThrow(ConflictException);
  });

  it('removes samples and fails for unknown ids', () => {
    const { id } = service.create(base);
    expect(service.remove(id).id).toBe(id);
    expect(() => service.findOne(id)).toThrow(NotFoundException);
    expect(() => service.remove(id)).toThrow(NotFoundException);
  });
});
