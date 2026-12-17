import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

process.env.DATA_FILE = ':memory:';

describe('Samples API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(() => app.close());

  const payload = {
    title: 'Cristal',
    description: 'Cristal pulsante',
    properties: ['Crystalline'],
    collectedAt: '2026-12-10T08:30:00.000Z',
    sector: 'SubsueloAlpha',
  };

  it('REST: full CRUD cycle', async () => {
    const created = await request(app.getHttpServer()).post('/api/samples').send(payload).expect(201);
    const id = created.body.id;
    expect(created.body.status).toBe('Quarantined');

    await request(app.getHttpServer()).get(`/api/samples/${id}`).expect(200);
    const edited = await request(app.getHttpServer())
      .patch(`/api/samples/${id}`)
      .send({ status: 'Cataloged' })
      .expect(200);
    expect(edited.body.status).toBe('Cataloged');

    const list = await request(app.getHttpServer()).get('/api/samples?status=Cataloged').expect(200);
    expect(list.body).toHaveLength(1);

    await request(app.getHttpServer()).delete(`/api/samples/${id}`).expect(200);
    await request(app.getHttpServer()).get(`/api/samples/${id}`).expect(404);
  });

  it('REST: rejects invalid payloads', async () => {
    await request(app.getHttpServer())
      .post('/api/samples')
      .send({ ...payload, sector: 'Marte' })
      .expect(400);
  });

  it('GraphQL: create, query, update and delete', async () => {
    const gql = (query: string, variables?: object) =>
      request(app.getHttpServer()).post('/graphql').send({ query, variables });

    const created = await gql(
      `mutation($input: CreateSampleDto!) { createSample(input: $input) { id status sector } }`,
      { input: payload },
    ).expect(200);
    const { id } = created.body.data.createSample;
    expect(created.body.data.createSample.sector).toBe('SubsueloAlpha');

    const list = await gql(`{ samples(filter: { sector: SubsueloAlpha }) { id title } }`);
    expect(list.body.data.samples.some((s: { id: string }) => s.id === id)).toBe(true);

    const updated = await gql(
      `mutation($id: ID!) { updateSample(id: $id, input: { status: Scanning }) { status } }`,
      { id },
    );
    expect(updated.body.data.updateSample.status).toBe('Scanning');

    await gql(`mutation($id: ID!) { removeSample(id: $id) { id } }`, { id }).expect(200);
    const missing = await gql(`query($id: ID!) { sample(id: $id) { id } }`, { id });
    expect(missing.body.errors).toBeDefined();
  });
});
